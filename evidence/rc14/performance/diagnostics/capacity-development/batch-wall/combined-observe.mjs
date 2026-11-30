
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
const project=process.cwd();
const {page,launch,openStudio,setSource,waitReady}=await import(pathToFileURL(join(project,'tests/e2e/lib.mjs')).href);
const {generateStress}=await import(pathToFileURL(join(project,'scripts/generate-stress.mjs')).href);
const SIZES=(process.argv[5]||'295,590').split(',').map(Number),repeatCounts=(process.argv[4]||'2').split(',').map(Number),rows=[];
const policy=JSON.parse(readFileSync(join(project,'tests/bench/performance-protocol.json'))).capacity;
const hash=value=>createHash('sha256').update(value).digest('hex');
const dir=resolve(process.argv[2]),pdfDir=resolve(process.argv[3]);mkdirSync(pdfDir,{recursive:true});
const env=await launch({dir,port:4909}),bios=await env.browser.target().createCDPSession();
const save=()=>writeFileSync(join(pdfDir,'diagnostic.json'),JSON.stringify({kind:'private instrumented same-context diagnostic; not formal acceptance',dir,rows},null,2));

function setupViewerProbe(){
 const mark=key=>{const state=window.__perf;if(state?.on && (state.phase==='preview'||state.phase==='reedit'))state.editorMarks.push({key,t:performance.now()-state.epoch,phase:state.phase});};
 const focus=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(...args){if(this.id==='editor')mark('focus.start');const r=focus.apply(this,args);if(this.id==='editor')mark('focus.end');return r;};
 const descriptor=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
 Object.defineProperty(HTMLTextAreaElement.prototype,'value',{...descriptor,get(){if(this.id==='editor')mark('value.get.start');const result=descriptor.get.call(this);if(this.id==='editor')mark('value.get.end');return result;},set(value){if(this.id==='editor')mark('value.set.start');descriptor.set.call(this,value);if(this.id==='editor')mark('value.set.end');}});
 document.addEventListener('input',()=>mark('input.start'),true);
 document.addEventListener('input',()=>mark('input.end'));
 const Native=window.ResizeObserver;const list=[];
 window.__viewerProbe=()=>list.map(x=>({elAlive:!!x.el.deref(),observerAlive:!!x.obs.deref(),connected:!!x.el.deref()?.isConnected,disconnected:x.disconnected}));
 window.ResizeObserver=class extends Native{
  observe(el,...args){if(el.matches?.('#p-pages iframe'))list.push({el:new WeakRef(el),obs:new WeakRef(this),disconnected:false});return super.observe(el,...args);}
  disconnect(){for(const x of list)if(x.obs.deref()===this)x.disconnected=true;return super.disconnect();}
 };
}
try {
  for (const [sizeIndex,sections] of SIZES.entries()) {
    const REPS=repeatCounts[sizeIndex]??repeatCounts[0];
    const src = generateStress(sections);
    writeFileSync(join(pdfDir, sections + '.md'), src);
    const sourceSha256 = hash(src);
    const runs = [];
    const row={sections,runs};rows.push(row);
    let p=await page(env,{lang:'id'}), cdp=await p.createCDPSession(), recoveryContext;
    await p.evaluateOnNewDocument(setupViewerProbe);
    await openStudio(p,env.base);
    const sample = async label => {
      const visibility=await p.evaluate(()=>({visibility:document.visibilityState,focus:document.hasFocus(),currentFrames:document.querySelectorAll('#p-pages iframe').length,pagesSelected:!document.querySelector('#p-pages').hidden,allPrintFrames:document.querySelectorAll('iframe[src*="print.html"]').length,viewers:window.__viewerProbe?.()}));
      const counters=await cdp.send('Memory.getDOMCounters');
      const processes=await bios.send('SystemInfo.getProcessInfo');
      return {label,at:Date.now(),...visibility,...counters,processes:processes.processInfo.filter(x=>['browser','renderer','GPU'].includes(x.type)).map(x=>{
        let rssKiB;try{rssKiB=Number(readFileSync('/proc/'+x.id+'/status','utf8').match(/^VmRSS:\s+(\d+)/m)?.[1])}catch{rssKiB=null;}
        return {id:x.id,type:x.type,cpuTime:x.cpuTime,rssKiB};
      })};
    };
    for (let r = 0; r < REPS; r++) {
      await p.evaluate(()=>{window.__batchDiagnostics=[];});
      const beforeJob=await sample('before input');
      console.log('begin',r+1,JSON.stringify(beforeJob));

      const failedPrevious = runs.at(-1)?.error;
      if (failedPrevious) {
        // The failed scheduled attempt remains in the record. Restart the
        // following scheduled repetition with a new empty context rather than
        // counting stale ready state or an unfinished prior job as a new run.
        await p.close().catch(() => {});
        if (recoveryContext) await recoveryContext.close().catch(() => {});
        recoveryContext = await env.browser.createBrowserContext();
        p = await page({...env, browser:recoveryContext}, {lang:'id'});
        await openStudio(p, env.base);
        cdp = await p.createCDPSession();
      }
      const heapSamples=[],start=performance.now();let sampling=true;
      const sampleHeap=async()=>{
        const requested=performance.now()-start;
        try{const heap=await cdp.send('Runtime.getHeapUsage');heapSamples.push({tMs:Math.round(performance.now()-start),requestedMs:Math.round(requested),bytes:heap.usedSize??null});}
        catch{heapSamples.push({tMs:Math.round(performance.now()-start),requestedMs:Math.round(requested),bytes:null});}
      };
      const polling=(async()=>{while(sampling){await sampleHeap();await new Promise(r=>setTimeout(r,policy.heapIntervalMs));}})();
      await p.evaluate(() => {
        window.__perf = { gap: 0, last: performance.now(), on: true, lt: [], events: [], phase: 'preview', byPhase: {}, editorMarks: [], uiGaps: [], epoch:performance.now() };
        const P = window.__perf;
        const tick = () => { const n = performance.now(); const g = n - P.last; if (g > 250 && (P.phase==='preview'||P.phase==='reedit')) P.uiGaps.push({phase:P.phase,start:P.last-P.epoch,ms:g}); if (g > P.gap) P.gap = g; P.byPhase[P.phase] = Math.max(P.byPhase[P.phase] ?? 0, g); P.last = n; if (P.on) setTimeout(tick, 16); };
        setTimeout(tick, 16);
        P.observer=new MutationObserver(()=>{const text=document.querySelector('#render-state')?.textContent;if(text&&P.phase==='layout'&&P.events.at(-1)?.text!==text)P.events.push({text,ms:Math.round(performance.now()-P.layoutStart)});});
        P.observer.observe(document.querySelector('#render-state'),{childList:true,subtree:true,characterData:true});
        P.longTasks=new PerformanceObserver((l) => { for (const x of l.getEntries()) P.lt.push({ d: Math.round(x.duration), phase: P.phase }); });P.longTasks.observe({type:'longtask'});
      });
      const errorStart = p.log.errors.length;
      const rec = { beforeJob, sections, rep: r + 1, timestamp:new Date().toISOString(), sourceBytes: Buffer.byteLength(src), sourceSha256 };
      if (failedPrevious) rec.freshContextAfterFailedRep = r;
      const editSuffix = '\n\nParagraf tambahan setelah suntingan.';
      let pdfPage;
      try {
        let t = Date.now();
        await setSource(p, src); await waitReady(p, 900000);
        rec.previewMs = Date.now() - t;
        const m = await p.evaluate(() => window.__pf.metrics());
        const last = (ph) => m.filter((x) => x.phase === ph).at(-1)?.ms ?? null;
        Object.assign(rec, { workerParseRenderMs: last('engine-render'), workerCharsMs: last('engine-chars'), workerIntegrityModelMs: last('engine-integrityModel'), workerReferencesMs: last('engine-references'),
          analyzeWallMs: last('analyze-worker') ?? last('analyze-fallback'), mainFinishMs: last('finish'), mainIntegrityMs: last('integrity'), composeMs: last('compose') });
        await p.evaluate(() => { window.__perf.phase='layout';window.__perf.layoutStart=performance.now(); });
        t = Date.now();
        await p.click('#t-checks'); await p.click('#p-checks .layout-btn');
        await p.waitForFunction(() => ['done', 'failed'].includes(window.__pf.state().layout.status), { timeout: 1800000, polling: 500 });
        rec.layoutWallMs = Date.now() - t;
        rec.printReadyMs = rec.previewMs + rec.layoutWallMs;
        const f = await p.evaluate(() => window.__pf.flattened());
        const s = await p.evaluate(() => window.__pf.state());
        rec.layoutStatus = s.layout.status; rec.pages = s.layout.pages; rec.verification = s.layout.verification?.status ?? null;
        rec.blocking = s.issues.filter((i) => i.blocking).map((i) => i.code);
        if (f?.timings) Object.assign(rec, { paginatePassesMs: f.timings.paginatePasses, contentVerifyMs: f.timings.verify, flattenMs: f.timings.flatten, layoutTotalMs: f.timings.total, forcedBreaks: f.timings.forcedBreaks });
        rec.inspectionAfterLayout=await sample('after layout');
        rec.layoutBatches=await p.evaluate(()=>window.__batchDiagnostics.slice());writeFileSync(join(pdfDir,sections+'-rep'+rec.rep+'-layout.json'),JSON.stringify({beforeJob:rec.beforeJob,inspection:rec.inspectionAfterLayout,preview:rec.previewMs,layout:rec.layoutWallMs,batches:rec.layoutBatches}));console.log('layout',rec.rep,rec.previewMs,rec.layoutWallMs,rec.layoutBatches.length);
        // ekspor PDF (jalur A: mesin cetak Chrome atas HTML datar yang sama)
        if (f?.html && rec.verification === 'pass') {
          await p.evaluate(()=>{window.__perf.phase='pdf';});
          const q = pdfPage = await env.browser.newPage();
          t = Date.now(); await q.setContent(f.html, { waitUntil: 'load', timeout: 600000 }); await q.evaluate(() => document.fonts.ready);
          const pdf = await q.pdf({ preferCSSPageSize: true, printBackground: true, timeout: 1200000 });
          rec.pdfExportMs = Date.now() - t; rec.pdfBytes = pdf.length; await q.close();
          rec.pdfSha256 = hash(pdf);
          writeFileSync(join(pdfDir, sections + '-r' + rec.rep + '.pdf'), pdf);
        }
        rec.inspectionAfterPdf=await sample('after PDF');
        // edit ulang setelah siap: waktu pratinjau & paginasi revisi baru
        await p.evaluate(() => { window.__perf.phase = 'reedit'; });
        t = Date.now();
        await p.evaluate(suffix => { const ed = document.querySelector('#editor'); ed.value += suffix; ed.dispatchEvent(new Event('input', { bubbles: true })); }, editSuffix);
        await waitReady(p, 900000);
        rec.reeditPreviewMs = Date.now() - t;
        {
          await p.evaluate(()=>{window.__perf.phase='cancel';});
          // pembatalan paginasi yang sedang berjalan: waktu dari Escape sampai status kembali diam
          await p.click('.ws-actions [data-action=publish]'); await p.waitForSelector('#dlg-publish[open]');
          await p.click('input[name=pub-kind][value=print]'); await p.click('#pub-go');
          await p.waitForFunction(() => !document.querySelector('#publish-progress').hidden, { timeout: 30000 });
          await new Promise((res) => setTimeout(res, Math.min(3000, 300 + sections * 5)));
          t = Date.now(); await p.keyboard.press('Escape');
          await p.waitForFunction(() => { const r = document.querySelector('#publish-result'); return r && !r.hidden && /dibatalkan|cancelled|siap|ready/i.test(r.textContent); }, { timeout: 120000, polling: 50 });
          rec.cancelToIdleMs = Date.now() - t;
          rec.cancelOutcome = await p.$eval('#publish-result', (e) => e.textContent.trim().slice(0, 80));
          rec.printSessionAfterCancel = (await p.evaluate(() => window.__pf.state())).print;
        }
        await cdp.send('HeapProfiler.collectGarbage');
        rec.heapAfterGcBytes=(await cdp.send('Runtime.getHeapUsage')).usedSize??null;
        const perf = await p.evaluate(() => { window.__perf.on = false; const P = window.__perf;P.observer.disconnect();P.longTasks.disconnect();return { gap: Math.round(P.gap), byPhase: Object.fromEntries(Object.entries(P.byPhase).map(([k, v]) => [k, Math.round(v)])), events:P.events, lt: P.lt, editorObservation:{editor:P.editorMarks,gaps:P.uiGaps} }; });
        rec.editorObservation=perf.editorObservation;
        rec.progressEvents=perf.events;
        rec.firstProgressMs=perf.events[0]?.ms??null;
        const eventTimes=[0,...perf.events.map(v=>v.ms),rec.layoutWallMs];
        rec.maxProgressGapMs=Math.max(...eventTimes.slice(1).map((t,i)=>Math.max(0,t-eventTimes[i])));
        rec.maxEventLoopGapMs = perf.byPhase;
        const lt = (ph) => perf.lt.filter((x) => x.phase === ph).map((x) => x.d);
        rec.longTasks = { preview: { count: lt('preview').length, maxMs: Math.max(0, ...lt('preview')) }, layout: { count: lt('layout').length, maxMs: Math.max(0, ...lt('layout')) } };
        rec.engineMode = (await p.evaluate(() => window.__pf.engine())).mode;
        rec.errors = p.log.errors.slice(errorStart);
        rec.editedSourceAfterCancelSha256 = hash(await p.$eval('#editor', editor => editor.value));
        rec.cancelPreservedSource = rec.editedSourceAfterCancelSha256 === hash(src + editSuffix);
        await p.evaluate(()=>{document.querySelector('#dlg-publish')?.close();document.querySelector('[data-action=new]').click();});
        await p.waitForSelector('#dlg-choice[open] button[value=discard]',{timeout:5000});
        await p.click('#dlg-choice button[value=discard]');
        await p.waitForFunction(()=>window.__pf.state().revision===0 && document.querySelector('#editor').value==='',{timeout:15000});
        await waitReady(p);await cdp.send('HeapProfiler.collectGarbage');
        rec.closedProjectHeapAfterGcBytes=(await cdp.send('Runtime.getHeapUsage')).usedSize??null;
      } catch (e) { rec.error = String(e?.message || e).slice(0, 300); }
      finally {
        sampling=false;
        if (rec.error) {
          // Preserve the failed attempt and stop its observers before the next run.
          rec.errors = p.log.errors.slice(errorStart);
          rec.partial = await p.evaluate(() => {
            const monitor=window.__perf;
            if (!monitor) return null;
            monitor.on=false; monitor.observer.disconnect(); monitor.longTasks.disconnect();
            const layout=window.__pf.state().layout;
            return {phase:monitor.phase,progressEvents:monitor.events,observedGaps:monitor.byPhase,
              longTasks:monitor.lt,layoutStatus:layout.status,pages:layout.pages,verification:layout.verification?.status??null};
          }).catch(() => null);
          if (pdfPage && !pdfPage.isClosed()) await pdfPage.close().catch(() => {});
        }
        await polling;await sampleHeap();rec.heapSamples=heapSamples;
        rec.maximumSampledTargetHeapBytes=heapSamples.some(s=>s.bytes===null)?null:Math.max(...heapSamples.map(s=>s.bytes),rec.heapAfterGcBytes??0,rec.closedProjectHeapAfterGcBytes??0);
        rec.SLA={sourceAfterCancel:rec.cancelPreservedSource===true,preview:rec.previewMs<=policy.previewMs,reedit:rec.reeditPreviewMs<=policy.reeditPreviewMs,
          print:rec.printReadyMs<=policy.printReadyMs,firstProgress:rec.firstProgressMs!=null&&rec.firstProgressMs<=policy.firstProgressMs,
          progressGap:rec.maxProgressGapMs<=policy.maxProgressGapMs,cancel:rec.printSessionAfterCancel===null&&rec.cancelToIdleMs<=policy.cancelToIdleMs&&/dibatalkan|cancelled/i.test(rec.cancelOutcome??''),
          responsiveness:['preview','layout','reedit'].every(ph=>rec.maxEventLoopGapMs?.[ph]<=policy.maxEventLoopGapMs),
          observedHeap:rec.maximumSampledTargetHeapBytes>0&&rec.heapAfterGcBytes>0&&rec.closedProjectHeapAfterGcBytes>0};
      }
      rec.inspection = await sample('after close');
      rec.batches = await p.evaluate(() => window.__batchDiagnostics);
      runs.push(rec);save();
      console.log(JSON.stringify({rep:rec.rep,sourceMs:rec.previewMs,layoutMs:rec.layoutWallMs,pdfMs:rec.pdfExportMs,inspection:rec.inspection,first:rec.batches?.[0]}));
      if(r+1<REPS && process.env.NEW_TAB_CONTROL==='1'){
        await p.close(); p=await page(env,{lang:'id'}); cdp=await p.createCDPSession();
        await p.evaluateOnNewDocument(setupViewerProbe);await openStudio(p,env.base);
      }
    }
    await p.close();
  }
} finally {await env.close();}

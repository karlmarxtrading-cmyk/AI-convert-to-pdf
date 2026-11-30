import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {launch,page,openStudio,waitReady,setSource} from '../candidate/tests/e2e/lib.mjs';
import {generateStress} from '../candidate/scripts/generate-stress.mjs';
const dest=new URL('./',import.meta.url).pathname;
const receipt=JSON.parse(await readFile('evidence/rc14/performance/capacity-extended.json'));
const current=JSON.parse(await readFile('evidence/rc14/acceptance/start.json'));
if(!receipt.after||receipt.runId!==current.runId||receipt.rows.reduce((n,r)=>n+r.runs.length,0)!==30)throw Error('Capacity gate not finished');
for(const gate of [7,8])if(JSON.parse(await readFile('evidence/rc14/local-print-capacity/LOC-0'+gate+'.json')).runId!==current.runId)throw Error('Stale independent result');
const src=generateStress(590), sourceHash=createHash('sha256').update(src).digest('hex');
if(!receipt.rows.at(-1).runs.every(r=>r.sourceSha256===sourceHash))throw Error('Wrong fixture');
const env=await launch({dir:'dist-qa',port:4389});
try {
 const p=await page(env,{lang:'id'});await openStudio(p,env.base);
 const browser=await env.browser.version(),context=await p.createCDPSession();
 for (const rep of [1,2]) {
  const raw=dest+'trace-'+rep+'.json';
  await p.tracing.start({path:raw,categories:['-*','devtools.timeline','disabled-by-default-devtools.timeline','blink.user_timing','toplevel','v8','v8.execute','disabled-by-default-v8.gc']});
  await p.evaluate(()=>{
   performance.mark('pf-diag-preview-begin');
   const anchor=performance.getEntriesByName('pf-diag-preview-begin').at(-1).startTime;
   const D=window.__pfDiag={anchor,last:performance.now(),beats:[],tasks:[],marks:[],memoryReads:[],active:true};
   D.tick=()=>{const now=performance.now();D.beats.push([D.last,now]);D.last=now;if(D.active)D.timer=setTimeout(D.tick,16);};D.timer=setTimeout(D.tick,16);
   const frame=document.querySelector('#live-frame');D.load=()=>{const t=performance.now();D.marks.push(['native-iframe-load',t]);performance.mark('pf-diag-iframe-load');};frame.addEventListener('load',D.load);
   D.mo=new MutationObserver(()=>{D.marks.push(['srcdoc-assignment',performance.now()]);performance.mark('pf-diag-srcdoc');});D.mo.observe(frame,{attributes:true,attributeFilter:['srcdoc']});
   D.ob=new PerformanceObserver(list=>{for(const e of list.getEntries())D.tasks.push([e.startTime,e.duration]);});D.ob.observe({type:'longtask'});
  });
  let active=true;
  const heap=(async()=>{while(active){await context.send('Runtime.getHeapUsage').catch(()=>{});if(active)await new Promise(res=>setTimeout(res,200));}})();
  const started=Date.now();await setSource(p,src);await waitReady(p,90000);const wallMs=Date.now()-started;
  const metrics=await p.evaluate(()=>window.__pf.metrics());
  const details=await p.evaluate(()=>{const D=window.__pfDiag;D.active=false;clearTimeout(D.timer);performance.mark('pf-diag-preview-end');const end=performance.getEntriesByName('pf-diag-preview-end').at(-1).startTime;D.ob.disconnect();D.mo.disconnect();document.querySelector('#live-frame').removeEventListener('load',D.load);return {anchor:D.anchor,end,beats:D.beats,tasks:D.tasks,marks:D.marks};});
  active=false;await heap;await p.tracing.stop();
  await writeFile(dest+'capture-'+rep+'.json',JSON.stringify({current,sourceHash,sourceBytes:Buffer.byteLength(src),browser,wallMs,metrics,details,distQaTreeSha256:receipt.distQaTreeSha256,raw}));
  console.log(rep,wallMs,details.beats.length,Math.max(...details.beats.map(([a,b])=>b-a)),raw)
  if(rep===1){await p.evaluate(()=>document.querySelector('[data-action=new]').click());await p.waitForSelector('#dlg-choice[open] button[value=discard]',{timeout:5000});await p.click('#dlg-choice button[value=discard]');await p.waitForFunction(()=>window.__pf.state().revision===0 && document.querySelector('#editor').value==='',{timeout:15000}); await waitReady(p);await context.send('HeapProfiler.collectGarbage');}
 }
} finally {await env.close();}

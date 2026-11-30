import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {launch,page,openStudio,waitReady,setSource}=await import(pathToFileURL(resolve('tests/e2e/lib.mjs')));
const {generateStress}=await import(pathToFileURL(resolve('scripts/generate-stress.mjs')));
const [control,prepared,save]=process.argv.slice(2);
const arg='BHHB';
const text=generateStress(590),sha=s=>createHash('sha256').update(s).digest('hex'),rows=[];
for(const variant of arg) {
 const dir=variant==='B'?control:prepared;
 const env=await launch({dir,port:4943});let sampling=false,pump,client;
 try{
  const p=await page(env);await openStudio(p,env.base);await waitReady(p);client=await p.createCDPSession();
  await p.evaluate(()=>{
   const elapsed=()=>performance.now()-probe.t;
   const probe=window.pfProbe={t:performance.now(),last:performance.now(),gaps:[],tasks:[],marks:[],on:true};
   const mark=name=>probe.marks.push({name,ms:elapsed()});
   const tick=()=>{const t=performance.now(),gap=t-probe.last;if(gap>=32)probe.gaps.push({start:probe.last-probe.t,ms:gap});probe.last=t;if(probe.on)setTimeout(tick,16);};tick();
   const focus=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(...args){if(this.id==='editor')mark('focus-start');const result=focus.apply(this,args);if(this.id==='editor')mark('focus-end');return result;};
   const desc=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');Object.defineProperty(HTMLTextAreaElement.prototype,'value',{...desc,get(){if(this.id==='editor')mark('getter-start');const result=desc.get.call(this);if(this.id==='editor')mark('getter-end');return result;},set(v){if(this.id==='editor')mark('setter-start');desc.set.call(this,v);if(this.id==='editor')mark('setter-end');}});
   document.addEventListener('input',()=>mark('input-start'),true);document.addEventListener('input',()=>mark('input-end'));
   document.querySelector('#live-frame').addEventListener('load',()=>mark('frame-load'));
   probe.lt=new PerformanceObserver(list=>{for(const e of list.getEntries())probe.tasks.push({start:e.startTime-probe.t,ms:e.duration});});probe.lt.observe({type:'longtask'});
   new MutationObserver(()=>mark('status '+document.querySelector('#render-state').textContent)).observe(document.querySelector('#render-state'),{childList:true,subtree:true,characterData:true});
  });
  const start=performance.now(),samples=[];sampling=true;
  pump=(async()=>{while(sampling){const at=performance.now()-start;const data=await client.send('Runtime.getHeapUsage');samples.push({at,ms:performance.now()-start-at,bytes:data.usedSize});await new Promise(r=>setTimeout(r,200));}})();
  await setSource(p,text);await waitReady(p,120000);const preview=performance.now()-start;
  const trace=await p.evaluate(()=>{const q=window.pfProbe;return {gaps:q.gaps,tasks:q.tasks,marks:q.marks,metrics:window.__pf.metrics().filter(m=>m.revision===1)};});
  sampling=false;await pump;pump=null;
  await p.waitForFunction(()=>document.querySelector('#live-frame').contentDocument?.querySelector('article')?.textContent?.includes('END_SECTION_0590'),{timeout:30000});
  const output=await p.evaluate(()=>{const s=window.__pf.state(),article=document.querySelector('#live-frame').contentDocument.querySelector('article');return {source:s.source,html:article.innerHTML,blocks:article.querySelectorAll('[data-block-id]').length,issues:s.issues,engine:window.__pf.engine().mode};});
  if(output.source!==text||!output.html.includes('END_SECTION_0590')||p.log.errors.length)throw Error('Output mismatch '+p.log.errors);
  // Isolate the native incremental edit from disposal of a finished paginated view.
  // The formal matrix additionally covers that live 1,000-page view.
  await p.evaluate(()=>{const q=window.pfProbe;q.gaps=[];q.tasks=[];q.marks=[];q.t=q.last=performance.now();});
  const suffix='\n\nParagraf tambahan setelah suntingan.',reeditStart=performance.now();
  await p.evaluate(v=>{const ed=document.querySelector('#editor');ed.value+=v;ed.dispatchEvent(new Event('input',{bubbles:true}));},suffix);
  await waitReady(p,120000);
  const reeditMs=performance.now()-reeditStart;
  const reedit=await p.evaluate(()=>{const q=window.pfProbe;q.on=false;q.lt.disconnect();return {gaps:q.gaps,tasks:q.tasks,marks:q.marks,source:window.__pf.state().source};});
  if(reedit.source!==text+suffix)throw Error('Incorrect edited source');delete reedit.source;

  const marks=Object.fromEntries(trace.marks.map(i=>[i.name,i.ms]));const input=marks['input-end']-marks['input-start'];
  const row={variant,reeditMs:Math.round(reeditMs),reeditPeak:Math.round(Math.max(...reedit.gaps.map(x=>x.ms))),reedit,preview:Math.round(preview),peak:Math.round(Math.max(...trace.gaps.map(x=>x.ms))),input:Math.round(input),sourceHash:sha(output.source),htmlHash:sha(output.html),blocks:output.blocks,issues:output.issues,engine:output.engine,samples,trace};
  if(rows.length&&(row.sourceHash!==rows[0].sourceHash||row.htmlHash!==rows[0].htmlHash||JSON.stringify(row.issues)!==JSON.stringify(rows[0].issues)))throw Error('Different rendered content, source or issues');
  rows.push(row);fs.writeFileSync(save,JSON.stringify(rows,null,2));console.log(rows.length,variant,row.peak,row.input,row.preview,row.reeditPeak,row.reeditMs,row.htmlHash.slice(0,12));
 }finally{sampling=false;if(pump)await pump;if(client)await client.detach();await env.close();}
}

import { Previewer, registeredHandlers } from './assets/PAGED_ASSET';
const prototype = Previewer.prototype;
const preview = prototype.preview;
const now = () => performance.now();
const rounded = n => Math.round(n * 100) / 100;
const describe = values => {
  if (!values.length) return { n: 0, sum: 0 };
  const a = [...values].sort((x,y)=>x-y);
  return { n:a.length, sum:rounded(a.reduce((x,y)=>x+y,0)), median:rounded(a[Math.floor(a.length/2)]), p95:rounded(a[Math.ceil(a.length*.95)-1]), max:rounded(a.at(-1)) };
};
const css = () => [...document.styleSheets].reduce((a,s)=>{
  let rules; try { rules=s.cssRules.length; } catch {rules=0;}
  a.sheets++;a.rules+=rules;
  if(!s.ownerNode?.hasAttribute('data-pagedjs-inserted-styles')){a.unmarked++;a.unmarkedRules+=rules;}
  return a;
},{sheets:0,rules:0,unmarked:0,unmarkedRules:0});
const hookCount = object => Object.values(object?.hooks??{}).reduce((n,h)=>n+(h?.hooks?.length??0),0);
let batch=0,job=null;
window.addEventListener('message',event=>{const v=event.data;if(v?.type==='pf-print'&&v.payload)job={id:v.payload.jobId,revision:v.payload.snapshot?.revision,hash:v.payload.snapshot?.renderInputHash};});

prototype.preview = async function (...args) {
 const instance=this;const t=now(),queue=[],render=[],c=this.chunker,polisher=this.polisher,visibility=document.visibilityState,visibleStage=!!frameElement.getClientRects().length;
 const root=args[2],parentFrames=parent.document.querySelectorAll('#p-pages iframe').length;
 const oldTick=typeof DIAG_POSTTASK!=='undefined' && DIAG_POSTTASK && window.scheduler?.postTask ? next=>window.scheduler.postTask(next) : c.q.tick; c.q.tick=next=>{const stamp=now();return oldTick.call(window,()=>{queue.push(now()-stamp);next();});};
 const renderAsync=c.renderAsync;
 c.renderAsync=async function(...params){const stamp=now();try{return await renderAsync.apply(this,params);}finally{render.push(now()-stamp);}};
 let cssMs=0,flowMs=0,hooks;const polish=polisher.add,flow=c.flow;
 polisher.add=async function(...args){const stamp=now();try{return await polish.apply(this,args);}finally{cssMs+=now()-stamp;}};
 c.flow=async function(...args){hooks={chunker:hookCount(c),polisher:hookCount(polisher),previewer:hookCount(instance)};const stamp=now();try{return await flow.apply(this,args);}finally{flowMs+=now()-stamp;}};
 const i=++batch, beforeStyles=css(),startTime=performance.timeOrigin+t;
 try{return await preview.apply(this,args);}finally{
   const data={i,job,mountedIn:frameElement?.parentElement?.id ?? null,simultaneousJobs:parent.document.querySelectorAll('iframe[src*="print.html"]').length,pagesSelected:!parent.document.querySelector('#p-pages')?.hidden,iAmVisible:!!root.offsetWidth,iAmConnected:root.isConnected,startTime,elapsed:rounded(now()-t),renderer:describe(render),queueWait:describe(queue),cssMs:rounded(cssMs),flowMs:rounded(flowMs),hooks,registeredHandlers:registeredHandlers.length,
    visibility,focused:document.hasFocus(),parentVisibility:parent.document.visibilityState,visibleStage,parentFrames,renderedPages:c.pages.length,rootPages:root.querySelectorAll('.pagedjs_page').length,beforeStyles,afterStyles:css()};
   (parent.__batchDiagnostics??=[]).push(data);
 }
};
await import('./assets/PRINT_ASSET');

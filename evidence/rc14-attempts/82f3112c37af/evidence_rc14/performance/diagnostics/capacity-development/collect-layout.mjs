import {launch,page,openStudio,setSource,waitReady} from './lib.mjs';
import {generateStress} from '../../scripts/generate-stress.mjs';
import fs from 'node:fs';
const n=+process.argv[2], base='../'+(process.argv[3] || 'chunk')+'-'+n;
const env=await launch({port:4909,dir:process.argv[4] ?? 'dist-qa'});
try {
 const p=await page(env); await openStudio(p,env.base);
 await p.evaluate(()=>{window.pauses=[];let t=performance.now();let phase='preview';const tick=()=>{const n=performance.now();if(n-t>100)window.pauses.push([phase,Math.round(n-t),Math.round(n-t)]);t=n;phase=window.observed?.last??'preview';setTimeout(tick,16);};tick();});
 const t0=Date.now();await setSource(p,generateStress(n));await waitReady(p,900000);const previewMs=Date.now()-t0;
 await p.evaluate(()=>{window.observed={last:'',phases:[],t0:performance.now()};let elem=document.querySelector('#render-state');new MutationObserver(()=>{let text=elem.textContent;if(text!==window.observed.last){window.observed.last=text;window.observed.phases.push([Math.round(performance.now()-window.observed.t0),text]);}}).observe(elem,{subtree:true,characterData:true,childList:true});});
 const t=Date.now();await p.click('#t-checks');await p.click('#p-checks .layout-btn');
 const timer=setInterval(()=>p.evaluate(()=>window.observed?.last).then(x=>console.log(Date.now()-t,x)).catch(()=>{}),18000);timer.unref();
 await p.waitForFunction(()=>['done','failed'].includes(window.__pf.state().layout.status),{timeout:1800000,polling:500});
 clearInterval(timer);
 const out=await p.evaluate(()=>({layout:window.__pf.state().layout,stats:window.__pf.flattened()?.timings,pauses:window.pauses,observed:window.observed,metrics:window.__pf.metrics(),issues:window.__pf.state().issues.filter(i=>i.blocking),verification:window.__pf.flattened()?.verification}));
 Object.assign(out,{previewMs,wallMs:Date.now()-t,n,errors:p.log.errors});fs.writeFileSync(base+'.json',JSON.stringify(out,null,2));console.log('done',n,previewMs,out.wallMs,out.layout.status,out.layout.pages,out.stats);
 if(process.argv[5]!=='layout' && (out.verification?.status==='pass'||out.layout.verification?.status==='pass')){const html=await p.evaluate(()=>window.__pf.flattened().html);fs.writeFileSync(base+'.html',html);const q=await env.browser.newPage();await q.setContent(html,{waitUntil:'load',timeout:600000});await q.evaluate(()=>document.fonts.ready);await q.pdf({path:base+'.pdf',preferCSSPageSize:true,printBackground:true,timeout:1200000});}
} finally {await env.close();}

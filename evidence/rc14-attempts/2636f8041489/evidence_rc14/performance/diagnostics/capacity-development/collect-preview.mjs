import {launch,page,openStudio,setSource,waitReady} from './lib.mjs';
import {generateStress} from '../../scripts/generate-stress.mjs';
import fs from 'node:fs';
const env=await launch({port:4909,dir:'dist-stream'});
try{
 const p=await page(env);await openStudio(p,env.base);await waitReady(p);if(process.argv[2])await p.addStyleTag({content:'#editor{font-kerning:none;font-variant-ligatures:none;text-rendering:optimizeSpeed;font-family:monospace}'});
 await p.evaluate(()=>{const data=window.prof={gaps:[],tasks:[],events:[],t:Date.now()};const mark=label=>data.events.push({label,t:Date.now()-data.t});let last=Date.now();const tick=()=>{let now=Date.now(),ms=now-last;if(ms>=80)data.gaps.push([now-data.t-ms,ms]);last=now;setTimeout(tick,16)};tick();new PerformanceObserver(entries=>{for(const e of entries.getEntries())data.tasks.push({start:Math.round(performance.timeOrigin+e.startTime-data.t),duration:Math.round(e.duration),attribution:e.attribution[0]?.containerId})}).observe({type:'longtask'});document.querySelector('#live-frame').addEventListener('load',()=>mark('load'));
 const prop=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'srcdoc');Object.defineProperty(HTMLIFrameElement.prototype,'srcdoc',{...prop,set(value){if(this.id==='live-frame')mark('assign');return prop.set.call(this,value);}});
 new MutationObserver(()=>mark(document.querySelector('#render-state').textContent)).observe(document.querySelector('#render-state'),{childList:true,subtree:true,characterData:true});});
 await setSource(p,generateStress(590));await waitReady(p,120000);await new Promise(r=>setTimeout(r,1000));
 fs.writeFileSync('../preview-profile'+(process.argv[2]||'')+'.json',JSON.stringify(await p.evaluate(()=>({...window.prof,metrics:window.__pf.metrics().filter(m=>m.revision===1).map(m=>({...m,at:m.at-window.prof.t}))})),null,2));
}finally{await env.close();}

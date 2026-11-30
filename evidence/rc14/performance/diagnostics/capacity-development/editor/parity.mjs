import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {launch,page,openStudio,waitReady,setSource}=await import(pathToFileURL(resolve('tests/e2e/lib.mjs')));
const {generateStress}=await import(pathToFileURL(resolve('scripts/generate-stress.mjs')));
const [a,b,out]=process.argv.slice(2);
const equivalent=process.argv.includes('--equivalent');
const sample='النص العربي — שלום עולם — 日本語 — Καλημέρα — Bahasa Indonesia.';
const long='# Unicode\n\n'+sample+'\n\n'+generateStress(28)+'\n\n'+sample;
const info=async(p)=>p.$eval('#editor',ed=>{const css=getComputedStyle(ed),r=ed.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,innerW:ed.clientWidth,innerH:ed.clientHeight,font:css.fontFamily,direction:css.direction,bidi:css.unicodeBidi,overflow:css.overflow,gutter:css.scrollbarGutter,contain:css.contain,hidden:!!ed.closest('[hidden]')};});
const results=[];
for(const [label,dir] of [['baseline',a],['prepared-empty',b]]){
 const env=await launch({dir,port:4936});
 try{
  for(const width of [390,1366]){
   const p=await page(env,{width,height:900});
   try{
    await openStudio(p,env.base);await waitReady(p);
    if(width===390)await p.click('[data-mtab="left"]');
    const empty=await info(p);await setSource(p,sample);await waitReady(p);
    const short=await info(p);assert.equal(short.hidden,false);assert(short.w>=150&&short.h>=200);
    const select=await p.$eval('#editor',(ed,v)=>{const i=v.indexOf('שלום');ed.focus();ed.setSelectionRange(i,i+4);return ed.value.slice(ed.selectionStart,ed.selectionEnd);},sample);assert.equal(select,'שלום');
    await setSource(p,long);await waitReady(p,120000);const big=await info(p);
    await p.click('#editor');await p.keyboard.down('Control');await p.keyboard.press('a');await p.keyboard.up('Control');
    assert(await p.$eval('#editor',(ed,t)=>document.activeElement===ed&&ed.selectionStart===0&&ed.selectionEnd===t.length&&ed.value===t,long));
    const idx=long.indexOf('END_SECTION_0014');
    await p.$eval('#editor',(ed,i)=>{ed.setSelectionRange(i,i+3);ed.scrollTop=ed.scrollHeight;ed.scrollLeft=ed.scrollWidth;},idx);
    const c=await p.createCDPSession();await c.send('Input.imeSetComposition',{text:'日本語',selectionStart:3,selectionEnd:3});await c.send('Input.insertText',{text:'日本語'});await c.detach();await waitReady(p,120000);
    const mixed=long.slice(0,idx)+'日本語'+long.slice(idx+3);
    const ed=await p.$eval('#editor',(ed,{mixed,idx})=>({fullSource:ed.value===mixed&&window.__pf.state().source===mixed,caret:ed.selectionEnd,expected:idx+3,focus:document.activeElement===ed}),{mixed,idx});assert(ed.fullSource&&ed.focus&&ed.caret===ed.expected);
    const fallback=await p.$eval('#editor',field=>{
      const selector=':is(#main-ws:paperforma-unavailable-pseudo #editor),#editor.long-source';
      const sheet=new CSSStyleSheet();sheet.replaceSync(selector+'{scrollbar-gutter:stable}');
      return {selectorAccepted:sheet.cssRules.length===1,longArmMatches:field.matches(selector)};
    });
    assert(fallback.selectorAccepted&&fallback.longArmMatches);
    results.push({label,width,empty,short,big,unicodeAndNativeSelection:ed,fallback,errors:p.log.errors});assert.deepEqual(p.log.errors,[]);
   }finally{await p.close();}
  }
 }finally{await env.close();}
}
for(const width of [390,1366]){
 const old=results.find(r=>r.label==='baseline'&&r.width===width),next=results.find(r=>r.label==='prepared-empty'&&r.width===width);
 assert.deepEqual(next.short,old.short);assert.deepEqual(next.big,old.big);if(equivalent)assert.deepEqual(next.empty,old.empty);
 for(const prop of ['overflow','gutter','contain','font','direction','bidi'])assert.equal(next.empty[prop],next.big[prop]);
}
writeFileSync(out,JSON.stringify({status:'PASS',baseline:a,variant:b,results},null,2)+'\n');console.log('PASS native selection, IME, RTL, and short/long dimensions at both viewports');

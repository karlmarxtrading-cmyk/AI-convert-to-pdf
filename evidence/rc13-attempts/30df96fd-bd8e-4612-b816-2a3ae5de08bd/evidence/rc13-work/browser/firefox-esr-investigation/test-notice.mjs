import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import {startServer} from '../../../../scripts/serve-dist.mjs';
import {candidateSha256,distTreeSha256} from '../../../../scripts/fingerprint.mjs';
import {setSource} from '../../../../tests/e2e/lib.mjs';

const out=process.argv[2];assert.ok(out,'Supply a path for the result JSON.');
const server=await startServer('dist',4911);
const results={candidate:candidateSha256(),dist:distTreeSha256('dist'),cases:[]};
try{
  for(const [engine,file,affected] of [['firefox',process.env.PF_ESR,true],['firefox',process.env.PF_CURRENT_FIREFOX,false],['chrome',process.env.PF_CHROME,false]]){
    assert.ok(file,'Missing browser executable for qualification.');
    const b=await puppeteer.launch({browser:engine,executablePath:file,headless:true,args:engine==='chrome'?['--no-sandbox']:[]});
    try {
      const p=await b.newPage();await p.setViewport({width:1440,height:1000});
      await p.goto('http://127.0.0.1:4911/#/workspace');
      await p.waitForFunction(()=>document.querySelector('#src-hash')?.textContent?.includes('rev'));
      await setSource(p,'# PDF text\n\nMeaning: 3 = 2 + 1');
      await p.waitForFunction(()=>document.querySelector('#live-frame')?.contentDocument?.querySelector('article')?.textContent.includes('Meaning'));
      for(const lang of ['id','en']){
        await p.select('#pref-lang-w',lang);
        await p.click('[data-action="publish"]');
        await p.waitForSelector('#dlg-publish[open]');
        for(const kind of ['print','print-book','html-standalone','html-zip','html-publication']){
          await p.click('input[name="pub-kind"][value="'+kind+'"]');
          const actual=await p.$eval('#firefox-pdf-text-help',e=>({visible:!!e.getClientRects().length,text:e.textContent}));
          const want=affected&&['print','print-book'].includes(kind);
          results.cases.push({browser:await b.version(),lang,kind,expected:want,...actual});
          assert.equal(actual.visible,want);
          assert.match(actual.text,lang==='id'?/gagal ditemukan lewat pencarian/:/failing to find them in a search/);
        }
        await p.click('#pub-close');
      }
    }finally{await b.close()}
  }
  results.status='pass';
}catch(e){results.status='fail';results.error=String(e.stack||e);process.exitCode=1;}
finally{await new Promise(resolve=>server.close(resolve));await writeFile(out,JSON.stringify(results,null,2)+'\n');}
console.log(results.status,results.cases.length,results.error||'');

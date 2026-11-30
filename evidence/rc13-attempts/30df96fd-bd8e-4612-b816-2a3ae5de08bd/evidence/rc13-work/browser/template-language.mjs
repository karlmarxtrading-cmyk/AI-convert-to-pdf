/** Production UI, source-supplied expectations for every template and both UI/content languages. */
import { writeFileSync } from 'node:fs';
import { launch, page } from '../../../tests/e2e/lib.mjs';
import { candidateSha256, distTreeSha256 } from '../../../scripts/fingerprint.mjs';

const rows = [];
const env = await launch({dir:'dist',port:4359});
let browserVersion;
try {
  browserVersion = await env.browser.version();
  for (const lang of ['id','en']) {
    const p = await page(env, {lang});
    try {
      await p.goto(env.base+'/#/workspace');
      await p.waitForSelector('#t-settings', {visible:true});
      await p.click('#t-settings');
      for (const template of ['EDU-01','BUS-01','EDT-01','CON-01']) {
        const item = {lang, template};
        rows.push(item);
        try {
          await p.click('.goal[data-tpl="'+template+'"]');
          const first = template+'-'+lang+'-START';
          const last = template+'-'+lang+'-END';
          const expectedCode = '\nA\tB  \n\n';
          const source = ['# '+first,'','Math $x^2$.','','| Value |','| --- |','| 22 |','','1. One','2. Two','','```text',expectedCode,'```','','## '+last].join('\n');
          await p.$eval('#editor',(e,s)=>{e.value=s;e.dispatchEvent(new Event('input',{bubbles:true}));},source);
          await p.waitForFunction(({first,last,template})=>{
            const article=document.querySelector('#live-frame')?.contentDocument?.querySelector('article.pf-doc');
            return article?.dataset.template===template && article.textContent.includes(first) && article.textContent.includes(last);
          },{timeout:45000,polling:100},{first,last,template});
          await p.select('#s-lang',lang);
          await p.waitForFunction(({first,last,lang})=>{
            const doc=document.querySelector('#live-frame')?.contentDocument;
            const article=doc?.querySelector('article.pf-doc');
            return doc?.documentElement.lang===lang && article?.textContent.includes(first) && article?.textContent.includes(last);
          },{timeout:45000,polling:100},{first,last,lang});
          const result=await p.evaluate(()=>{
            const doc=document.querySelector('#live-frame').contentDocument;
            const article=doc.querySelector('article.pf-doc');
            return {
              uiLang:document.documentElement.lang, contentLang:doc.documentElement.lang,
              template:document.querySelector('.goal[aria-checked="true"]')?.dataset.tpl,
              code:article.querySelector('pre code')?.textContent, math:article.querySelector('annotation')?.textContent,
              cell:article.querySelector('td')?.textContent.trim(), list:[...article.querySelectorAll('ol li')].filter(e=> !e.closest('nav')).map(e=>e.textContent.trim()),
              heading:[...article.querySelectorAll('h1,h2')].map(e=>e.textContent.trim())
            };
          });
          item.actual=result;
          item.pass=result.uiLang===lang && result.contentLang===lang && result.template===template
            && result.code===expectedCode && result.math==='x^2' && result.cell==='22'
            && result.list.join('|')==='One|Two' && result.heading.includes(first) && result.heading.includes(last);
        } catch (error) {item.pass=false;item.error=String(error);item.diagnostic=await p.evaluate(()=>({ui:document.documentElement.lang,lang:document.querySelector('#s-lang').value,article:document.querySelector('#live-frame')?.contentDocument?.querySelector('article')?.dataset.template,liveLang:document.querySelector('#live-frame')?.contentDocument?.documentElement.lang,last:document.querySelector('#live-frame')?.contentDocument?.querySelector('article h2')?.textContent}));}
      }
    } finally {await p.close();}
  }
} finally {await env.close();}
const report={command:'node evidence/rc13-work/browser/template-language.mjs',candidateSha256:candidateSha256(),
  distTreeSha256:distTreeSha256(),browserVersion,rows,pass:rows.length===8 && rows.every(r=>r.pass)};
writeFileSync('evidence/rc13-work/browser/template-language.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.rows.map(({lang,template,pass,error})=>({lang,template,pass,error}))));
if (!report.pass) process.exitCode=1;

import {launch, setSource} from '../../../../tests/e2e/lib.mjs';
import {treeHash} from '../../../../scripts/fingerprint.mjs';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
const baseline=process.argv[2], out=process.argv[3], corrected=process.argv[4]==='rc13';
const label = corrected ? 'frozen RC13 production dist' : 'original RC12 production dist';
const env = await launch({dir:resolve(baseline,'dist'),port:4901});
const p=await env.browser.newPage(), source='```text\n\nx\n```';
try{
  await p.setViewport({width:1440,height:1000});
  await p.goto(env.base+'/#/workspace');
  await p.waitForSelector('#editor',{visible:true});
  await p.waitForFunction(()=>document.querySelector('#src-hash')?.textContent?.includes('rev'));
  await setSource(p,source);
  await p.waitForFunction(()=>document.querySelector('#live-frame')?.contentDocument?.querySelector('pre code')?.textContent?.includes('x'));
  const actual = await p.evaluate(()=>document.querySelector('#live-frame').contentDocument.querySelector('pre code').textContent);
  await writeFile(out,JSON.stringify({date:new Date().toISOString(),artifact:label,dist:treeHash(['dist'],resolve(baseline)),version:await env.browser.version(),method:'Headless Chromium, public #editor, real live iframe document',source,expected:'\nx',actual},null,2)+'\n');
  const html = '<p>Before</p><pre><code>x\n\n</code></pre><p>After</p>';
  const fixture = out.replace('.json', '-clipboard.html');
  await writeFile(fixture,html);
  const c=await env.browser.createBrowserContext(), tab=await c.newPage();
  await tab.setViewport({width:1440,height:1000});
  await tab.goto(env.base+'/#/workspace');
  await (await tab.waitForSelector('#file-open')).uploadFile(resolve(fixture));
  await tab.waitForSelector('#dlg-diff[open]');
  await tab.click('#dlg-diff button[value=apply]');
  await tab.waitForFunction(()=>document.querySelector('#live-frame')?.contentDocument?.querySelector('article pre')?.textContent?.includes('x'));
  const projected=await tab.evaluate(raw=>({
    expected:new DOMParser().parseFromString(raw,'text/html').querySelector('pre').textContent,
    converted:document.querySelector('#editor').value,
    actual:document.querySelector('#live-frame').contentDocument.querySelector('article pre').textContent,
  }),html);
  await writeFile(out.replace('.json','-clipboard.json'),JSON.stringify({date:new Date().toISOString(),artifact:label,dist:treeHash(['dist'],resolve(baseline)),version:await env.browser.version(),method:'Public HTML file import, conversion accepted in diff dialog, live iframe document. Synthetic input rather than a Windows clipboard provider.',html,...projected},null,2)+'\n');
  await c.close();
  if(projected.actual!==(corrected?'x\n\n':'x')) throw Error('Unexpected clipboard observation: '+JSON.stringify(projected.actual));
  if(actual!==(corrected?'\nx':'x')) throw Error('Unexpected result in original baseline: '+JSON.stringify(actual));
}finally{await env.close();}

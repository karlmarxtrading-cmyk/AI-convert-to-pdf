// @vitest-environment jsdom
import {writeFileSync} from 'node:fs';
import {expect, it} from 'vitest';
import {htmlToMarkdown} from '../../../src/core/clipboard';
import {parseMarkdown} from '../../../src/core/markdown';
import {exportHtml} from '../../../src/render/exports';
import {buildPrintPayload} from '../../../src/render/print-payload';
import {composeBook} from '../../../src/render/flow-book';
import {realDoc, nodeFontSource} from '../../../tests/unit/render/helpers';

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html').querySelector('pre')?.textContent;
const observations = [];
for (const [name,input] of [['plain','x'],['one-trailing','x\n'],['two-trailing','x\n\n'],['one-leading','\nx'],['two-leading','\n\nx'],['inside','x\n\n  y']]) {
  it(name,async () => {
    const html = '<p>Before</p><pre><code>' + input + '</code></pre><p>After</p>';
    const expected = parse(html);
    const converted = htmlToMarkdown(html);
    if (!converted.ok) throw new Error(converted.message);
    const {markdown, issues:conversionIssues} = converted;
    const ast = parseMarkdown(markdown).tree.children.find(n=>n.type==='code');
    const doc = await realDoc(markdown,'EDU-01',{cover:false,toc:false});
    const published = await exportHtml({...doc,profile:'standalone',fontSource:nodeFontSource});
    const print = await buildPrintPayload(doc.snapshot,doc.body,{fontSource:nodeFontSource});
    const actual = {ast:ast?.value, preview:parse(doc.body.html), standalone:parse(published.html!),
      print:parse(print.bodyInner), book:parse(await composeBook(print))};
    observations.push({name,html,expected,markdown,conversionIssues,actual,exportStatus:published.status});
    writeFileSync('evidence/rc13-work/doc02/after.json',JSON.stringify(observations,null,2)+'\n');
    expect(published.status).toBe('pass');
    for (const value of Object.values(actual)) expect(value).toBe(expected);
  });
}

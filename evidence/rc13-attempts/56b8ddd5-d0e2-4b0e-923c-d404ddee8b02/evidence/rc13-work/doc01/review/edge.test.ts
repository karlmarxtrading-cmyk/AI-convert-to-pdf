// @vitest-environment jsdom
import {it,expect} from 'vitest';
import {htmlToMarkdown} from '../../../../src/core/clipboard';
import {checkRenderIntegrity} from '../../../../src/core/integrity';
import {realDoc, nodeFontSource} from '../../../../tests/unit/render/helpers';
import {exportHtml} from '../../../../src/render/exports';
import {buildPrintPayload} from '../../../../src/render/print-payload';
import {composeBook} from '../../../../src/render/flow-book';
import {writeFileSync} from 'node:fs';
const P = new DOMParser();
const get = (html:string) => [...P.parseFromString(html,'text/html').querySelectorAll('pre')].map(x=>x.textContent);
const records:any[]=[];
const inputs = [
 ['annotated source','<pre><code><span data-tex="x">x</span>\n\n</code></pre>'],
 ['dollar + backticks','<pre><code>\n\t$$ \u0024x\u0024 `a`\n```\n~~~~\n\\(z\\)\n</code></pre>'],
 ['CRLF from source','<pre><code>\r\n0\r\n</code></pre>'],
 ['literal CR reference','<pre><code>0&#13;&#10;1</code></pre>'],
 ['line break','<pre>A<br>B</pre>'],
 ['nested block','<blockquote><pre><code>\n\nx\n\n</code></pre></blockquote>'],
 ['inside list','<ol reversed><li><pre>\n\nx\n\n</pre></li></ol>'],
 ['decorated raw','<pre>\n\n<em>A</em>\n\n<span>B\t</span> <strong>C</strong>\n</pre>'],
 ['nested table','<table><tr><td><pre><code>\n\na\n\n</code></pre></td></tr></table>'],
 ['code literal html','<pre><code>&lt;html&gt; &amp; &lt;pre&gt; &amp;amp; &lt;/pre&gt;\n\n</code></pre>'],
 ['nonbreaking and ZWJ','<pre><code>x\u00a0a 👩‍💻\n\n</code></pre>'],
 ['paragraph mixture','<p>before</p><pre><code>\n\n</code></pre><p>after<br>next</p>'],
 ['annotated literal','<pre><code data-pf-formula="inline">x+1\n\n</code></pre>'],
];
for(const [name, html] of inputs) it(name!,async()=>{
 const expected=get(html!);
 const clip=htmlToMarkdown(html!);
 const row:any={name,html,expected,ok:clip.ok};records.push(row);
 try{
 if(!clip.ok){row.reason=clip.code; return;}
 const doc=await realDoc(clip.markdown,'EDU-01',{cover:false,toc:false});
 row.markdown=clip.markdown; row.render=get(doc.body.html);row.integrity=checkRenderIntegrity(clip.markdown,doc.body).ok;
 const pub=await exportHtml({...doc,profile:'standalone',fontSource:nodeFontSource});
 const print=await buildPrintPayload(doc.snapshot,doc.body,{fontSource:nodeFontSource});
 row.published=[pub.html!,print.bodyInner,await composeBook(print)].map(get);
 expect(row.render).toEqual(expected);
 for(const v of row.published)expect(v).toEqual(expected);
 }catch(e){row.error=''+e;throw e;}finally{writeFileSync('evidence/rc13-work/doc01/review/actual.json',JSON.stringify(records,null,2));}
});

// Development-only mutations of a real E04 navigation/export. Run from ./candidate.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import * as native from './candidate/tests/e2e/lib.mjs';
import {SCENARIOS} from './candidate/tests/e2e/scenarios.mjs';
import {candidateSha256, distTreeSha256} from './candidate/scripts/fingerprint.mjs';

const scenario = SCENARIOS.find(s => s.id === 'E04');
const env = await native.launch({dir: 'dist-qa', port: 4610});
const report = {scope:'scratch-only E04 controls', candidateSha256: candidateSha256(), distQaTreeSha256: distTreeSha256('dist-qa'),
  browser: await env.browser.version(), cases: []};
const save = () => writeFileSync('../trial/negative-controls.json', JSON.stringify(report, null, 2));
try {
  const archive = await env.browser.createBrowserContext();
  const a = await native.page({...env,browser:archive},{lang:'id'});
  await native.openStudio(a,env.base);
  await native.setSource(a,'# Uji arsip\n\nDokumen lebih lama.');
  await native.waitReady(a);
  const oldHtml = await a.$eval('#live-frame', f => f.srcdoc);
  assert.ok(oldHtml.includes('Dokumen lebih lama.'));
  await archive.close();

  const checks = [
    ['positive', null], ['old document', /Waiting failed: 20000ms exceeded/],
    ['same bytes in another document', /Waiting failed: 20000ms exceeded/],
    ['metadata changed after load', /Waiting failed: 20000ms exceeded/],
    ['superseding edit', /Waiting failed: 20000ms exceeded/],
    ['corrupt live article', /pratinjau kehilangan U\+f8ff/],
    ['corrupt downloaded article', /HTML: mata uang berubah/],
  ];
  for (const [mode,expectedError] of checks) {
    const context = await env.browser.createBrowserContext();
    const scoped = {...env, browser: context};
    let target;
    const result = {mode};
    const ctx = {...native,env:scoped,
      async page(env,opts) {
        const p = target = await native.page(env,opts);
        await p.evaluateOnNewDocument(mode => {
          if(window!==top) return;
          const probe = window.e04Probe = {loads:[], mutations:0};
          document.addEventListener('load',ev=>{
            const frame=ev.target;
            if (frame.id !== 'live-frame') return;
            const d=frame.contentDocument, state=window.__pf?.state();
            probe.loads.push({trusted:ev.isTrusted, nativeState:d?.readyState, heading:d?.querySelector('article h1')?.textContent,
              revision:state?.revision, view:state?.view.status, meta:d?.head.querySelector('meta[name=pf-render-input-hash]')?.content});
          },true);
          if(mode==='corrupt live article') {
            const desc=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'srcdoc');
            Object.defineProperty(HTMLIFrameElement.prototype,'srcdoc',{...desc,set(raw) {
              if(this.id==='live-frame' && raw.includes('Harga $5 dan $10')) {
                const boundary=raw.indexOf('<body');
                const body=raw.slice(boundary).replaceAll('\uF8FF','x');
                if(raw.slice(boundary)!==body){probe.mutations++; raw=raw.slice(0,boundary)+body;}
              }
              desc.set.call(this,raw);
            }});
          }
          if(mode==='corrupt downloaded article') {
            const NativeBlob=window.Blob;
            window.Blob=class extends NativeBlob {
              constructor(parts,opts) {
                if(opts?.type?.startsWith('text/html') && parts?.length===1 && ArrayBuffer.isView(parts[0])) {
                  const raw=new TextDecoder().decode(parts[0]);
                  const changed=raw.replace('Harga $5 dan $10','Harga 5 dan 10');
                  if(changed!==raw){probe.mutations++;parts=[new TextEncoder().encode(changed)];}
                }
                super(parts,opts);
              }
            };
          }
        },mode);
        return p;
      },
      async waitReady(p) {
        await native.waitReady(p);
        const before=await p.evaluate(()=> {
          const f=document.querySelector('#live-frame'); window.e04Accepted=f.contentDocument;
          return {hash:window.__pf.state().view.hash, revision:window.__pf.state().revision, status:window.__pf.state().view.status};
        });
        result.before=before;
        if(mode==='old document'||mode==='same bytes in another document') {
          await p.evaluate(async ({mode,oldHtml})=>{
            const f=document.querySelector('#live-frame');
            const finished=new Promise(resolve=>f.addEventListener('load',resolve,{once:true}));
            f.srcdoc=mode==='old document'?oldHtml:f.srcdoc;
            await finished;
            window.e04Probe.mutations++;
          },{mode,oldHtml});
        }
        if(mode==='metadata changed after load') await p.evaluate(()=>{
          const m=document.querySelector('#live-frame').contentDocument.head.querySelector('meta[name=pf-render-input-hash]');
          m.content='0'.repeat(64);window.e04Probe.mutations++;
        });
        if(mode==='superseding edit') {
          await native.setSource(p,'# Uji revisi berikutnya\n\nTeks pengganti.');
          await native.waitReady(p);
          await p.evaluate(()=>window.e04Probe.mutations++);
        }
        result.after=await p.evaluate(()=>{
          const d=document.querySelector('#live-frame').contentDocument, s=window.__pf.state();
          return {sameDocument:d===window.e04Accepted,readyState:d.readyState,heading:d.querySelector('article h1')?.textContent,
            meta:d.head.querySelector('meta[name=pf-render-input-hash]')?.content, view:s.view, revision:s.revision, events:window.e04Probe.loads};
        });
      }
    };
    try {
      let error;
      try { result.output=await scenario.run(ctx); } catch(err) { error=err;result.error=String(err); }
      if(expectedError) {
        assert.match(String(error), expectedError);
        const probe=await target.evaluate(()=>window.e04Probe);
        result.mutations=probe.mutations;
        assert.equal(probe.mutations,1);
      } else assert.ifError(error);
      const current=result.after, original=result.before;
      const actualLoad=current.events.find(e=>e.heading?.startsWith('Uji') && e.revision===original.revision && e.meta===original.hash);
      assert.equal(actualLoad?.trusted,true);
      assert.equal(actualLoad.nativeState,'complete');
      assert.equal(original.status,'ready');
      if(mode==='old document'){assert.equal(current.sameDocument,false);assert.equal(current.heading,'Uji arsip');assert.notEqual(current.meta,original.hash);}
      if(mode==='same bytes in another document'){assert.equal(current.sameDocument,false);assert.equal(current.meta,original.hash);}
      if(mode==='superseding edit'){assert.notEqual(current.revision,original.revision);assert.equal(current.view.revision,current.revision);assert.equal(current.view.status,'ready');}
      if(mode==='metadata changed after load'){assert.equal(current.sameDocument,true);assert.notEqual(current.meta,original.hash);}
      result.pass=true;
    } catch(err){result.pass=false;result.controlError=String(err);}
    finally {await context.close();report.cases.push(result);save();console.log(mode,result.pass,result.error||'',result.controlError||'');}
  }
} finally {await env.close();}
report.pass=report.cases.length===7 && report.cases.every(c=>c.pass);save();
assert.ok(report.pass);

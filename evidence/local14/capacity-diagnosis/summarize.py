from pathlib import Path
import json, hashlib, heapq
from collections import Counter
from datetime import datetime, timezone
r=Path(__file__).resolve().parent
project=r.parent/'candidate'
def sha(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def get(p):return json.loads(p.read_text())
def pct(x):return round(x/1000,2)
state=get(project/'evidence/rc14/acceptance/start.json')
extended=project/'evidence/rc14/performance/capacity-extended.json'
report={'schema':1,'diagnosticOnly':True,'decisionAuthority':False,'at':datetime.now(timezone.utc).isoformat(),'runId':state['runId'],'candidateSha256':state['identity']['candidateSha256'],'distTreeSha256':state['identity']['distTreeSha256'],'officialExtendedSha256':sha(extended),'fixture':{'generator':'scripts/generate-stress.mjs','sections':590,'officialPhysicalPages':1000},'affinity':'4-5','harness':'External scratch wrapper; original setSource, waitReady, QA static dist and browser launcher; 200 ms heap reads; 16 ms main-page heartbeat. Trace categories include devtools.timeline, blink.user_timing, toplevel and V8/GC. Trial 1 fresh state, trial 2 after new-project/discard and collection on same page. No private source.','diagnosticWrapperSha256':sha(r/'capture.mjs'),'limitations':'Two CPU-affined, instrumented initial previews, without the preceding complete multi-size/pagination/export lifecycle. Absolute diagnostic timings are not contractual measurements. Main thread trace shows recorded slices only; scheduler delay, observer delivery, and unsampled work cannot be inferred from uncovered time. Exclusive slice names count their innermost active timeline event; generic runs and unattributed time are retained. No raw trace or user document included.','official1000':[{'rep':x['rep'],'pages':x.get('pages'),'gapsMs':x['maxEventLoopGapMs'],'responsiveness':x['SLA']['responsiveness']} for x in get(extended)['rows'][-1]['runs']],'trials':[]}
def partition(events,start,end):
    pts=[];incl=Counter()
    for i,e in enumerate(events):
        lo=max(e['ts'],start);hi=min(e['ts']+e['dur'],end)
        if hi<=lo:continue
        pts.extend([(lo,1,i),(hi,0,i)]);incl[e['name']]+=hi-lo
    pts.sort();active=set();stack=[];hist=Counter();prev=start
    for ts,is_start,i in pts+[(end,0,-1)]:
        while stack and stack[0][2] not in active:heapq.heappop(stack)
        dur=ts-prev
        if dur>0:hist[events[stack[0][2]]['name'] if stack else '(outside recorded slices)']+=dur
        if is_start:active.add(i);heapq.heappush(stack,(events[i]['dur'],-events[i]['ts'],i))
        else:active.discard(i)
        prev=ts
    return {'totalMs':pct(end-start),'exclusiveTopMs':{k:pct(v) for k,v in hist.most_common(12)},'allExclusiveMs':pct(sum(hist.values()))}
for f in sorted(r.glob('capture-*.json')):
    cap=get(f);raw=Path(cap['raw']);evts=get(raw)['traceEvents']
    begin=[e for e in evts if e.get('name')=='pf-diag-preview-begin'][-1]
    end=[e for e in evts if e.get('name')=='pf-diag-preview-end'][-1]['ts']
    evs=[e for e in evts if e.get('pid')==begin['pid'] and e.get('tid')==begin['tid'] and e.get('ph')=='X' and e.get('dur',0)>0 and e['ts']<end and e['ts']+e['dur']>begin['ts']]
    d=cap['details'];a,b=max(d['beats'],key=lambda p:p[1]-p[0]);origin=begin['ts']-d['anchor']*1000
    gLo=origin+a*1000;gHi=origin+b*1000
    def rounding(v):return round(v,2)
    longest=sorted((e for e in evs if e['ts']<gHi and e['ts']+e['dur']>gLo and e['name'] in ['UpdateLayoutTree','Layout','PrePaint','Paint','FunctionCall','EvaluateScript','MajorGC','MinorGC','V8.GC_SCAVENGER','RunTask','ThreadControllerImpl::RunTask','AnimationFrame::Render']),key=lambda e:e['dur'],reverse=True)
    report['fixture'].update({'sourceSha256':cap['sourceHash'],'sourceBytes':cap['sourceBytes']});report['distQaTreeSha256']=cap['distQaTreeSha256'];report['browser']=cap['browser']
    covered=[(n,t) for n,t in d['marks']]
    report['trials'].append({'trial':int(f.stem.split('-')[-1]),'traceFile':raw.name,'traceBytes':raw.stat().st_size,'traceSha256':sha(raw),'fullTraceEvents':len(evts),'mainThreadEvents':len(evs),'heartbeatSamples':len(d['beats']),'previewWallMs':cap['wallMs'],'maxHeartbeatMs':rounding(b-a),'heartbeatOver1000':b-a>1000,'largestGapWindowMsAfterBegin':[rounding(a-d['anchor']),rounding(b-d['anchor'])],'nativeMarkersMsAfterBegin':[[n,rounding(t-d['anchor'])] for n,t in covered],'intersectingPageLongTasks':[{'startMsAfterBegin':rounding(t-d['anchor']),'durationMs':rounding(l)} for t,l in d['tasks'] if t<b and t+l>a],'mainDuringLargestGap':partition(evs,gLo,gHi),'mainAcrossPreview':partition(evs,begin['ts'],end),'largestSelectedOverlappingSlices':[{'name':e['name'],'startMsAfterBegin':pct(e['ts']-begin['ts']),'fullSliceMs':pct(e['dur'])} for e in longest[:10]],'engineMetricsMs':{e['phase']:round(e['ms'],2) for e in cap['metrics'] if e['phase'] in ['engine-render','analyze-worker','compose','finish','integrity']}})
assert report['trials']
report['thresholdCrossedInDiagnostic']=any(x['heartbeatOver1000'] for x in report['trials'])
report['interpretation']='A threshold crossing is a fresh diagnostic observation if present; it does not identify the cause of an earlier contractual failure. The trace findings refer to each specific diagnostic interval.'
out=project/'evidence/local14/capacity-diagnosis/summary.json';out.parent.mkdir(parents=True,exist_ok=True);tmp=out.with_suffix('.tmp');tmp.write_text(json.dumps(report,indent=2)+'\n');tmp.replace(out);
for t in report['trials']:print(t['trial'],t['previewWallMs'],t['maxHeartbeatMs'],t['mainDuringLargestGap']['exclusiveTopMs'],t['nativeMarkersMsAfterBegin'])

from pathlib import Path
from hashlib import sha256
import json,sys
from datetime import datetime,timezone
nargs=sys.argv[1:]
out=Path(nargs.pop(0))
def digest(path):
 return sha256(path.read_bytes()).hexdigest()
def reports(name,folder):
 p=Path(folder); f=p/'diagnostic.json';d=json.loads(f.read_text())
 summary=[]
 for row in d['rows']:
  for r in row['runs']:
   target=r.get('pages',0)
   blocks=[];count=0
   if target:
    for b in r['layoutBatches']:
     if b.get('mountedIn')!='p-pages' or not b['renderedPages'] or not b.get('job'):continue
     blocks.append(b);count+=b['renderedPages']
     if count>=target:break
   assert count==target
   def total(key,sub=None):
    return round(sum(b[key][sub] if sub else b[key] for b in blocks),2)
   def group(key):
    return [round(sum(b[key]['sum'] for b in blocks[x:x+10])/sum(b[key]['n'] for b in blocks[x:x+10]),2) for x in range(0,len(blocks),10)]
   keys=['sourceSha256','sourceBytes','rep','sections','pages','previewMs','printReadyMs','layoutWallMs','pdfBytes','pdfSha256','verification','paginatePassesMs','contentVerifyMs','flattenMs','layoutTotalMs','firstProgressMs','maxProgressGapMs','longTasks','maxEventLoopGapMs','cancelToIdleMs','cancelPreservedSource','reeditPreviewMs','closedProjectHeapAfterGcBytes','SLA','error']
   s={k:r[k] for k in keys if k in r}
   s.update(rawManifest=f.name,firstPassPhysicalBatchCount=len(blocks),firstPassPhysicalPages=count,
    rendererWorkMs=total('renderer','sum'),scheduleToCallbackMs=total('queueWait','sum'),engineWallMs=total('elapsed'),cssPrepareMs=total('cssMs'),
    rendererMsPerPageBy10Batches=group('renderer'),queueDelayMsPerCallbackBy10Batches=group('queueWait'),
    maxPerPageRendererMs=max((b['renderer'].get('max',0) for b in blocks),default=None),
    maxPerPageScheduleDelayMs=max((b['queueWait'].get('max',0) for b in blocks),default=None),
    milestonePreview=r.get('progressEvents',[])[:4],
    visibility=sorted(set((b['visibility'],b['parentVisibility'],b['focused']) for b in blocks)),
    simultaneousFrameCounts=sorted(set(b['simultaneousJobs'] for b in blocks)),
    handlerCounts=sorted(set((b['registeredHandlers'],b['hooks']['chunker'],b['hooks']['polisher']) for b in blocks)),
    startingStyles=blocks[0].get('beforeStyles') if blocks else None, endingStyles=blocks[-1].get('afterStyles') if blocks else None,
    priorObservedFrames=r['beforeJob']['viewers'],closedObservedFrames=r['inspection']['viewers'])
   summary.append(s)
 return {'variant':name,'manifestSha256':digest(f),'cases':summary}
result={'kind':'Diagnostic instrumented same-studio repetition, independent of formal release qualification','fixedFixture':'generateStress','timeUnit':'milliseconds','evidence':[reports(*v.split('=',1)) for v in nargs]}
out.write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')

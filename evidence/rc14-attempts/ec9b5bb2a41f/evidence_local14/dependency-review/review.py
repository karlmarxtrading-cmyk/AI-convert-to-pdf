"""Offline PaperForma dependency comparison. Run from the package root with Python 3.11+.
The optional --original-archive re-extracts the archived lock from the previously sealed ZIP.
Without that argument, uses the retained lockfile bytes and the archived acceptance digest.
No subprocess, package execution, or network operation is performed.
"""
import argparse
from collections import Counter
from datetime import datetime, timezone
import gzip
import hashlib
import json
from pathlib import Path
import platform
import sys
import zipfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--original-archive', type=Path)
args = parser.parse_args()
root = Path.cwd()
out = Path('evidence/local14/dependency-review')
old = Path('evidence/rc14-attempts/2636f8041489')
start = Path('evidence/rc14/acceptance/start.json')
old_start = old/'evidence_rc14/acceptance/start.json'
manifest = Path('dist.build-manifest.json')
lock = Path('package-lock.json')
installed_lock = Path('node_modules/.package-lock.json')
retained = out/'archived-package-lock.json.gz'

def read(p): return json.loads(p.read_bytes())
def digest(b): return hashlib.sha256(b).hexdigest()
def sha(p):
    with p.open('rb') as stream: return hashlib.file_digest(stream,'sha256').hexdigest()
def ref(p): return {'path':p.as_posix(),'sha256':sha(p)}
def dump(p,data): p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def records(data):
    return {p:{'name':v.get('name',p.rsplit('node_modules/',1)[-1]),'version':v['version'],'integrity':v['integrity']}
            for p,v in data['packages'].items() if p}
def npm_packages(folder):
    for entry in sorted(folder.iterdir()):
        if entry.name.startswith('.') or not entry.is_dir(): continue
        pkgs=sorted(entry.iterdir()) if entry.name.startswith('@') else [entry]
        for pkg in pkgs:
            p=pkg/'package.json'
            if not p.is_file(): raise ValueError('Missing installed manifest: '+str(pkg))
            yield pkg,p
            nested=pkg/'node_modules'
            if nested.is_dir(): yield from npm_packages(nested)
def allowed(items,actual):
    denied={item[1:] for item in items if item.startswith('!')}
    included={item for item in items if not item.startswith('!')}
    return actual not in denied and (not included or actual in included)

current=read(manifest)
identity={k:current[k] for k in ['version','candidateSha256','distTreeSha256']}
current_start=read(start)
assert all(current_start['identity'][k]==v for k,v in identity.items())
previous=read(old/'README.json')
prior_identity=read(old_start)
assert prior_identity['runId']==previous['runId']
assert all(prior_identity['identity'][k]==previous['manifest'][k] for k in identity)
recorded_lock=prior_identity['identity']['lockfileSha256']
if args.original_archive:
    assert sha(args.original_archive)==previous['detachedSha256']
    with zipfile.ZipFile(args.original_archive) as archive:
        assert archive.namelist().count('package-lock.json')==1
        previous_bytes=archive.read('package-lock.json')
    assert digest(previous_bytes)==recorded_lock
    retained.write_bytes(gzip.compress(previous_bytes,mtime=0))
prior_bytes=gzip.decompress(retained.read_bytes())
locked_bytes=lock.read_bytes()
assert digest(prior_bytes)==recorded_lock==current_start['identity']['lockfileSha256']==digest(locked_bytes)
assert locked_bytes==prior_bytes
active=read(lock); indexed=read(installed_lock)
full=records(active); prior=records(json.loads(prior_bytes)); disk_index=records(indexed)
assert full==prior
actual={str(pkg):read(p) for pkg,p in npm_packages(Path('node_modules'))}
assert actual.keys()==disk_index.keys()
linux=sys.platform
arch={'x86_64':'x64','aarch64':'arm64','AMD64':'x64'}.get(platform.machine(),platform.machine())
libc=platform.libc_ver()[0]
target={'os':linux,'cpu':arch,'libc':libc}
entries=[]
for path,expected in sorted(full.items()):
    record=active['packages'][path]
    if path in actual:
        pkg=actual[path]
        assert disk_index[path]==expected and all(pkg[field]==expected[field] for field in ['name','version'])
        state='installed'
    else:
        assert record.get('optional') is True
        assert any(not allowed(record.get(field,[]),label) for field,label in target.items())
        state='optional-other-platform'
    entries.append({'path':path,**expected,'state':state})
table=out/'inventory.json'
dump(table,{'scope':'One row per dependency lock placement, including nested placements. Root project omitted.',
            'count':len(full),'target':target,'packages':entries})
audits={}
for profile,suffix in [('production','prod'),('all','all')]:
    p=old/f'evidence_local14/commands/audit-{suffix}.json'
    command=read(p); log=p.with_suffix('.log'); raw=log.read_text()
    results=json.loads(raw[raw.index('{'):])
    assert sha(log)==command['logSha256']
    assert all(command[k]==previous['manifest'][k] for k in identity)
    assert command['exitCode']==0 and command['identityUnchanged'] is True
    counts=results['metadata']['vulnerabilities']
    assert counts['total']==len(results['vulnerabilities'])
    audits[profile]={'command':command['command'],'started':command['started'],'finished':command['finished'],
                     'exitCode':command['exitCode'],'logHashVerified':True,'vulnerabilitiesBySeverity':counts,
                     'dependencyCountsAsReportedByNpm':results['metadata']['dependencies'],'receipt':ref(p),'log':ref(log)}
report={**identity,'runId':current_start['runId'],'generatedAt':datetime.now(timezone.utc).isoformat(),
        'localComparison':'PASS','currentOnlineRefresh':{'status':'BLOCKED','scanPerformed':False,
        'reason':'Automatic approval rejected a fresh connection to the npm advisory endpoint. This local comparison did not access any remote service.'},
        'archivedAudit':{'version':previous['manifest']['version'],'candidateSha256':previous['manifest']['candidateSha256'],
                         'distTreeSha256':previous['manifest']['distTreeSha256'],'runId':previous['runId'],
                         'sourceArchiveName':previous['detachedZip'],'sourceArchiveSha256':previous['detachedSha256'],
                         'records':audits},
        'locks':{'previousAcceptanceSha256':recorded_lock,'currentAcceptanceSha256':current_start['identity']['lockfileSha256'],
                 'finalFileSha256':sha(lock),'archivedFileSha256':digest(prior_bytes),'byteIdentical':True,'archivedCopy':ref(retained)},
        'inventory':{'lockPlacements':len(full),'uniqueNamesAndVersions':len({(r['name'],r['version']) for r in full.values()}),
                     'currentAndArchivedNameVersionIntegrityMatch':full==prior,'installedManifestCount':len(actual),
                     'installedIndexCount':len(disk_index),'allInstalledNamesAndVersionsMatch':True,
                     'installedIndexIntegrityMatchesLock':True,'unexpectedPhysicalPackages':len(actual.keys()-full.keys()),
                     'currentAndArchivedLockDifferences':0,'optionalPlacementsForOtherPlatforms':len(full.keys()-actual.keys()),
                     'physicalScope':'Traversed all npm installation directories and read package manifests. Registry integrity is the SRI of a package archive recorded in npm locks. The extracted files were not hashed as an archive.',
                     'installedIndexRootVersion':indexed.get('version'),'packageRootVersion':active['version'],
                     'indexRootNote':'The installed npm index retains the earlier root release label. Its root label is metadata, excluded from dependency counts. All package records and present manifests were compared.',
                     'target':target,'list':ref(table)},
        'support':[ref(path) for path in [manifest,start,old/'README.json',old_start,retained,table,out/'review.py']],
        'interpretation':'The locked inventory and installed platform subset are verified locally. The advisory counts below apply at their archived acquisition times. New or changed advisories since then are unverified.'}
dump(Path('evidence/local14/dependency-review.json'),report)
print(json.dumps({'identity':identity,'lockSha256':recorded_lock,'lockPlacements':len(full),'installed':len(actual),
                  'optionalOtherPlatform':len(full.keys()-actual.keys()),'vulnerabilities':{k:v['vulnerabilitiesBySeverity']['total'] for k,v in audits.items()},
                  'currentOnlineRefresh':report['currentOnlineRefresh']['status']}))

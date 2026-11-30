"""Offline inspection of already-recorded hashes. Requires lxml."""
from hashlib import sha256
from pathlib import Path
import json
import sys
from lxml import html

reference_path, cohort_path = map(Path,sys.argv[1:3])
cohort = json.loads(cohort_path.read_bytes())
cases = [r for r in cohort['runs'] if r['label']=='candidate' and r['task']=='trig' and
         'math differs from accepted reference:' in r.get('error','')]
wanted = {r['error'].split('reference: ')[1].splitlines()[0] for r in cases}
passing = next(r for r in cohort['runs'] if r['label']=='candidate' and r['task']=='trig' and r['oracle'].get('pass'))
expected = passing['oracle']['projection']['preview']['math']
encode = lambda x: json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
def children(node):
    result = [node.text] if node.text is not None else []
    for e in node:
        attrs = [[{'viewbox':'viewBox','preserveaspectratio':'preserveAspectRatio'}.get(k,k),v]
                 for k,v in e.attrib.items() if k!='id' and not k.startswith('data-')]
        result.append([e.tag,attrs,children(e)])
        if e.tail is not None: result.append(e.tail)
    return result
def by_class(node,cls):
    return node.xpath('.//*[contains(concat(" ",normalize-space(@class)," "), " '+cls+' ")]')
def formula(node):
    math = by_class(node,'katex-mathml')[0].xpath('.//math')[0]
    visual = by_class(node,'katex-html')[0]
    return [node.get('data-source-tex'),node.get('data-tex'),'pf-math-display' in node.get('class','').split(),
            math.xpath('.//annotation')[0].text,children(visual),children(math)]
def partial(tree,result):
    for entry in tree:
        if isinstance(entry,str):
            for i in range(1,len(entry)+1):
                if i==1:result.append(entry[:i])
                else:result[-1]=entry[:i]
                yield 0,'text'
        else:
            children_so_far=[]
            result.append([entry[0],entry[1],children_so_far])
            yield 1,[entry[0],entry[1]]
            yield from partial(entry[2],children_so_far)
doc=html.fromstring(reference_path.read_text()); formulas=by_class(doc,'pf-math')
tuples=[formula(f) for f in formulas]; full=encode(tuples)
assert len(tuples)==231 and sha256(full).hexdigest()==expected
prefix=sha256(b'['+b','.join(map(encode,tuples[:-1]))+b',['+b','.join(map(encode,tuples[-1][:4]))+b',')
suffix=b','+encode(tuples[-1][5])+b']]'
part=[];count=0;matches={}
for event,(inc,node) in enumerate(partial(tuples[-1][4],part),1):
    count+=inc;h=prefix.copy();h.update(encode(part));h.update(suffix)
    value=h.hexdigest()
    if value in wanted:
        matches[value]={'matchedLastVisualElements':count,'prefixEvent':event,'lastAcceptedNode':node}
    if set(matches)==wanted:break
final=[]
for row in cases:
    value=row['error'].split('reference: ')[1].splitlines()[0]
    final.append({'round':row['round'],'warmup':row['warmup'],'timestamp':row['timestamp'],'actualSha256':value,
                  'prefixMatch':matches.get(value)})
print(json.dumps({'cohortRunId':cohort['runId'],'cohort':cohort['cohort'],'candidateSha256':cohort['before']['candidate'].get('candidateSha256',cohort['before']['candidate'].get('sourceSha256')),
      'expectedSha256':expected,'canonicalBytes':len(full),'completeFormulas':len(tuples)-1,'lastMathmlComplete':True,
      'lastVisualFullElements':sum(1 for _ in by_class(formulas[-1],'katex-html')[0].iter())-1,'cases':final},indent=2))

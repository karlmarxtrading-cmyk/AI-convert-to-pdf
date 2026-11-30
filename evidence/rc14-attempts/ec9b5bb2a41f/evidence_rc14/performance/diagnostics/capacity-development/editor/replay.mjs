import {cp,mkdir,mkdtemp,readFile,readdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const {writeOfflineRelease}=await import(pathToFileURL(resolve('scripts/offline/release.mjs')));
const [qaDir,parent]=process.argv.slice(2);
if(!qaDir||!parent)throw Error('Usage: node replay.mjs <built QA directory> <results directory>');
const source=resolve(qaDir);
await mkdir(resolve(parent),{recursive:true});
const work=await mkdtemp(join(resolve(parent),'editor-comparison-'));
const version=JSON.parse(await readFile(resolve('package.json'),'utf8')).version;
const cssFiles=(await readdir(join(source,'assets'))).filter(f=>f.endsWith('.css'));
let file,original;
for(const name of cssFiles){
 const body=await readFile(join(source,'assets',name),'utf8');
 if(body.includes('#editor.long-source')){if(file)throw Error('Multiple source editor stylesheets');file=name;original=body;}
}
if(!file)throw Error('Missing compiled source editor rule');
const empty='#main-ws:has(#empty-state:not([hidden])) #editor',large='#editor.long-source';
const preparedSelector=':is('+empty+')';
let controlRule=original;
for(const selector of [preparedSelector,empty]){
 controlRule=controlRule.replace(selector+','+large+'{',large+'{').replace(large+','+selector+'{',large+'{');
}
if(controlRule.includes(empty)||controlRule.split(large+'{').length!==2)throw Error('Unexpected editor selector layout');
const styles=[controlRule,controlRule.replace(large+'{',preparedSelector+','+large+'{')];
const dirs=[];
for(const [i,label] of ['control','prepared'].entries()){
 const dir=join(work,label);await cp(source,dir,{recursive:true});
 await writeFile(join(dir,'assets',file),styles[i]);await writeOfflineRelease(dir,version);dirs.push(dir);
}
for(const [name,output] of [['compare.mjs','timing.json'],['parity.mjs','fidelity.json']]){
 const child=spawnSync(process.execPath,[fileURLToPath(new URL(name,import.meta.url)),...dirs,join(work,output)],{stdio:'inherit'});
 if(child.status!==0)throw Error(name+' failed ('+child.status+')');
}
console.log(work);

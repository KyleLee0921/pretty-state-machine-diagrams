import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,mkdtemp,readdir} from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
const site=resolve(import.meta.dirname,'..');
const evidence=join(site,'.group','local','browser-evidence');
await mkdir(evidence,{recursive:true});
const downloads=await mkdtemp(join(evidence,'downloads-'));
const profile=await mkdtemp(join(evidence,'chrome-'));
const requests=[];
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const name=path==='/'?'index.html':path.slice(1);
  const types={'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript'};
  try {
    if(!/^(index\.html|styles\.css|src\/[\w-]+\.mjs)$/.test(name)) throw Error();
    const body=await readFile(join(site,name));
    requests.push([path,200]); res.writeHead(200,{'Content-Type':types[extname(name)]}).end(body);
  } catch {requests.push([path,404]); res.writeHead(404).end();}
});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
const url='http://127.0.0.1:'+server.address().port+'/';
const chrome=spawn(process.env.T23_CHROME || (process.platform==='win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome'),
 ['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
 '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true});
let log='';chrome.stderr.on('data',d=>log+=d);chrome.on('error',e=>log+=e.message);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn){for(let i=0;i<100;i++){try{const x=await fn();if(x)return x}catch{}await pause(100)}throw Error('Timed out: '+log);}
let ws;
try{
 const port=(await until(()=>readFile(join(profile,'DevToolsActivePort'),'utf8'))).split(/\r?\n/)[0];
 const base='http://127.0.0.1:'+port;
 const version=await (await fetch(base+'/json/version')).json();
 const target=(await (await fetch(base+'/json/list')).json()).find(t=>t.type==='page');
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail});
 let id=0;const pending=new Map(),errors=[];
 ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){const [ok,fail]=pending.get(m.id);pending.delete(m.id);m.error?fail(Error(m.error.message)):ok(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails)};
 function cmd(method,params={}){return new Promise((ok,fail)=>{pending.set(++id,[ok,fail]);ws.send(JSON.stringify({id,method,params}))})}
 async function run(fn,...args){const r=await cmd('Runtime.evaluate',{expression:'('+fn.toString()+')(...'+JSON.stringify(args)+')',returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
 await cmd('Runtime.enable'); await cmd('Page.enable');
 await cmd('Emulation.setDeviceMetricsOverride',{width:1500,height:1100,deviceScaleFactor:1,mobile:false});
 await cmd('Page.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
 await cmd('Page.navigate',{url});
 await until(()=>run(()=>!!document.querySelector('#diagram svg')));
 await run(()=>document.fonts.ready.then(()=>true));
 const nested=JSON.parse(await readFile(join(import.meta.dirname,'nested-orthogonal.json'),'utf8'));
 const comprehensive=JSON.parse(await readFile(join(site,'docs','comprehensive-layout.json'),'utf8'));
 const branching=JSON.parse(await readFile(join(import.meta.dirname,'branching-pseudostates.json'),'utf8'));
 const rows=[];
 const cases=[
 ['01','hierarchical-example','HTTP load; PA -> named hierarchy with two regions, split dividers, labels; black on white'],
 ['02','pa-example','Shared alternative source, no synthesized choice; full edge label'],
 ['03','orthogonal-example','Nested composite; unnamed state and region blank; self-loop'],
 ['04','symbols-example','Twelve symbol types with distinct SVG primitives'],
 ['05','boundary-example','Boundary entry/exit and internal transition shown in compartment'],
 ['06','parallel-example','Fork 1 in/2 out, join 2 in/1 out; two orthogonal regions'],
 ['07','syntax-example','Hierarchy retained in AST; graph and exports disabled'],
 ['08','syntax-example','Malformed mixed operators: readable error, cleared outputs'],
 ['09','hierarchical-example','Missing preview profile: readable error, cleared outputs'],
 ['10','pa-example','Malformed metadata JSON: readable error, cleared outputs'],
 ['11','orthogonal-example','Long CJK region label fits divider gap or produces spacing warning'],
 ['12','orthogonal-example','Long CJK state name stays within box or produces sizing warning'],
 ['13','boundary-example','Dangling endpoint: readable error, cleared outputs'],
 ['14','hierarchical-example','Nested PA yields two explicit levels of composite ownership'],
 ['15','pa-example','Long CJK transition label fits canvas or produces sizing warning'],
 ['16','hierarchical-example','Malformed PA parentheses diagnosed, cleared outputs'],['19','hierarchical-example','Nested orthogonal regions, preserved names and boundary transitions'],['20','hierarchical-example','Comprehensive external layout with all symbol shapes, behaviors, safe divider gap, and anchored self-loop'],['21','orthogonal-example','A slanted divider leaves room for actual mixed-script text'],['22','orthogonal-example','Connected choice and junction retain distinct boundaries and guards'],['23','orthogonal-example','Source and target endpoints off boundary identify transition and vertex']
 ];
 for(const [key,button,expected] of cases){
   const result=await run((key,button,nested,comprehensive,branching)=>{
     const $=id=>document.getElementById(id);
     const examples=$('examples');
     examples.value=button;
     examples.dispatchEvent(new Event('change'));
     if(examples.value!=='')throw Error('Example picker must allow reloading the same example');
     const source=$('source'), meta=$('metadata');
     if(key==='08') source.value='i1 . C par i2 . C alt i3 . C';
     if(key==='09') meta.value='{}';
     if(key==='10') meta.value='{';
     if(['11','12','13','21'].includes(key)){
       const d=JSON.parse(source.value);
       if(key==='11'){
         d.model.regions.find(r=>r.id==='monitor').name='狀態監控與緊急故障處置控制區域';
       }
       if(key==='21'){
         d.model.regions.find(r=>r.id==='monitor').name='WWW Status 監控與緊急故障處置';
         Object.assign(d.layout.regions.monitor.separator,{y1:248,y2:288,labelY:268});
       }
       if(key==='12')d.model.vertices.find(v=>v.id==='active').name='長中文狀態名稱測試'.repeat(3);
       if(key==='13')d.model.transitions[0].target='missing';
       source.value=JSON.stringify(d);
     }
     if(key==='14'){
       source.value='(["Outer"]: (["Inner"]: pseudo(initial: i1 . i3 . C)))';
       const m=JSON.parse(meta.value);m.preview.namedGroup='composite';meta.value=JSON.stringify(m);
     }
     if(key==='15'){
       const m=JSON.parse(meta.value);m.interactions.i2.trigger='超長中文轉移標籤測試'.repeat(6);meta.value=JSON.stringify(m);
     }
     if(['19','20'].includes(key)){ mode.value='json'; mode.dispatchEvent(new Event('change')); source.value=JSON.stringify(key==='19'?nested:comprehensive); }
     if(['22','23'].includes(key)){
       if(key==='23') branching.layout.transitions.evaluate.path='M 115 120 L 216 120';
       source.value=JSON.stringify(branching);
     }
     if(key==='16')source.value='(i1 . C';
     if(Number(key)>=8)$('render').click();
     const svg=$('diagram').querySelector('svg'), diag=$('diagnostic').textContent;
     const texts=svg?[...svg.querySelectorAll('text')]:[];
     const labels=texts.map(t=>t.textContent);
     const d=$('model-details').hidden?null:JSON.parse($('model-output').textContent);
     const m=d?.model, vertices=m?.vertices??[], regions=m?.regions??[], transitions=m?.transitions??[];
     const g=id=>svg?.querySelector('[data-vertex="'+id+'"]');
     const count=(id,tag)=>g(id)?.querySelectorAll(tag).length??0;
     const kind=k=>svg?.querySelector('[data-kind="'+k+'"]');
     const box=el=>{const b=el.getBBox();return {x:b.x,y:b.y,width:b.width,height:b.height}};
     const clear=!svg&&$('download').disabled&&$('export-model').disabled&&$('model-details').hidden&&$('diagnostic').className==='error';
     let pass=false, detail={};
     switch(key){
       case '01': {
         const dividers=[...svg.querySelectorAll('[stroke-dasharray]')];
         detail={url:location.href,regions,labels,dividers:dividers.map(l=>box(l)),white:svg.querySelector('rect[fill="white"]')!==null,stroke:getComputedStyle(svg.querySelector('[data-transition] path')).stroke,ink:getComputedStyle(texts[0]).fill};
         pass=location.protocol==='http:'&&regions.length===2&&regions.every(r=>r.parent===regions[0].parent)&&dividers.length===4&&labels.includes('Operating')&&labels.includes('ok [valid]')&&labels.includes('entry / initialize()')&&detail.white&&detail.stroke==='rgb(0, 0, 0)'&&detail.ink==='rgb(0, 0, 0)';
         break;
       }
       case '02':detail={labels,transitions};pass=transitions.length===3&&transitions[1].source===transitions[2].source&&!kind('choice')&&labels.includes('success [ready] / record()')&&labels.includes('retry');break;
       case '03': {
         const unnamed=[...g('unnamed').querySelectorAll('text')].map(n=>n.textContent);
         const loop=transitions.find(t=>t.id==='self');
         detail={unnamed,regions,nested:vertices.find(v=>v.id==='nested'),loop,path:d.layout.transitions.self.path,labels};
         pass=unnamed.length===0&&regions.find(r=>r.id==='motor').name===undefined&&!labels.includes('motor')&&!labels.includes('unnamed')&&detail.nested.region==='monitor'&&regions.some(r=>r.parent==='nested')&&loop.source===loop.target&&detail.path.includes(' C ');
         break;
       }
       case '04': {
         detail=Object.fromEntries(vertices.map(v=>[v.kind,[...g(v.id).children].map(n=>[n.localName,n.textContent,n.getAttribute('fill')])]));
         pass=vertices.length===12&&count('symbol-final','circle')===2&&count('symbol-initial','circle')===1&&count('symbol-junction','circle')===1&&Number(g('symbol-junction').querySelector('circle').getAttribute('r'))<Number(g('symbol-initial').querySelector('circle').getAttribute('r'))&&count('symbol-choice','polygon,path')===1&&labels.includes('H')&&labels.includes('H*')&&count('symbol-exitP','circle')===1&&count('symbol-terminate','circle')===0&&count('symbol-entryP','circle')===1&&count('symbol-fork','rect')===1&&count('symbol-join','rect')===1;
         break;
       }
       case '05':detail={labels,transitions,boundary:vertices.filter(v=>v.boundaryOwner)};pass=detail.boundary.length===2&&detail.boundary.every(v=>v.boundaryOwner==='controller'&&[260,660].includes(d.layout.vertices[v.id].x+d.layout.vertices[v.id].width/2))&&texts.some(t=>t.textContent==='refresh / update()'&&box(t).x>=325&&box(t).x+box(t).width<=575&&box(t).y>=139&&box(t).y+box(t).height<=239)&&!transitions.some(t=>t.source===t.target)&&transitions.length===5;break;
       case '06':detail={regions,transitions};pass=regions.length===2&&!!kind('fork')&&!!kind('join')&&transitions.filter(t=>t.target==='split').length===1&&transitions.filter(t=>t.source==='split').length===2&&transitions.filter(t=>t.target==='combine').length===2&&transitions.filter(t=>t.source==='combine').length===1;break;
       case '07':detail={ast:JSON.parse($('ast').textContent)};pass=!$('ast').hidden&&!svg&&$('download').disabled&&$('export-model').disabled&&$('ast').textContent.includes('"operator": "par"');break;
       case '08':pass=clear&&/mixed operators/i.test(diag);break;
       case '09':pass=clear&&/profile/i.test(diag);break;
       case '10':pass=clear&&/JSON|property name/i.test(diag);break;
       case '13':pass=clear&&/invalid endpoint/i.test(diag);break;
       case '14':detail={vertices,regions};pass=vertices.filter(v=>v.kind==='composite').length===2&&regions.some(r=>r.parent===vertices.find(v=>v.name==='Outer')?.id&&r.id===vertices.find(v=>v.name==='Inner')?.region);break;
       case '22':
         detail={labels,transitions,diagnostics:diag};
         pass=count('choice','path')===1&&count('junction','circle')===1&&labels.includes('[ready]')&&labels.includes('[else]')&&labels.includes('/ log()')&&transitions.filter(t=>t.source==='choice').length===2&&transitions.some(t=>t.source==='junction')&&!diag.includes('off boundary');
         break;
       case '23':
         detail={diagnostics:diag,geometry:d.layout.transitions.evaluate};
         pass=diag.includes('transition evaluate source endpoint off boundary: start')&&diag.includes('transition evaluate target endpoint off boundary: choice')&&diag.split('endpoint off boundary').length===3&&!!svg;
         break;
       case '21': {
         const s=d.layout.regions.monitor.separator;
         const lines=[...svg.querySelectorAll('[stroke-dasharray]')];
         const actual=box(svg.querySelector('[data-region-label="monitor"]'));
         const length=Math.hypot(s.x2-s.x1,s.y2-s.y1);
         const ux=(s.x2-s.x1)/length, uy=(s.y2-s.y1)/length;
         const project=(x,y)=>(x-s.x1)*ux+(y-s.y1)*uy;
         const start=project(Number(lines[0].getAttribute('x2')),Number(lines[0].getAttribute('y2')));
         const end=project(Number(lines[1].getAttribute('x1')),Number(lines[1].getAttribute('y1')));
         const textStart=project(actual.x,actual.y), textEnd=project(actual.x+actual.width,actual.y+actual.height);
         detail={start,end,textStart,textEnd,actual};
         pass=start<=textStart-5.99&&end>=textEnd+5.99&&!s.labelBounds;
         break;
       }
       case '20': {
         const view=svg.viewBox.baseVal;
         const nodes=[...svg.querySelectorAll('[data-vertex], [data-transition], text')];
         const outside=nodes.filter(n=>{const b=box(n);return b.x<0||b.y<0||b.x+b.width>view.width||b.y+b.height>view.height}).map(n=>n.textContent);
         const title=texts.find(t=>t.textContent===regions.find(r=>r.id==='lower').name);
         const b=box(title);
         const divider=[...svg.querySelectorAll('[stroke-dasharray]')].filter(l=>l.getAttribute('y1')==='245');
         const gap=[Number(divider[0]?.getAttribute('x2')),Number(divider[1]?.getAttribute('x1'))];
         const loop=svg.querySelector('[data-transition=poll] path');
         const start=loop.getPointAtLength(0), end=loop.getPointAtLength(loop.getTotalLength());
         const marker=svg.querySelector('marker');
         detail={outside,gap,labelBounds:b,loop:[start.x,start.y,end.x,end.y],symbolCount:vertices.filter(v=>v.id.startsWith('symbol-')).length,diagnostics:diag};
         pass=outside.length===0&&b.x>=gap[0]&&b.x+b.width<=gap[1]&&start.x===655&&end.x===655&&loop.getAttribute('marker-end')==='url(#'+marker.id+')'&&marker.getAttribute('orient')==='auto'&&detail.symbolCount===12&&labels.includes('refresh [ready] / update()')&&labels.includes('{ready}')&&labels.includes('timeout / defer')&&!labels.includes('blank');
         break;
       }
       case '19': detail={vertices,regions,labels,transitions,diagnostics:diag}; pass=regions.filter(r=>r.parent==='outer').length===2&&regions.filter(r=>r.parent==='inner').length===2&&vertices.find(v=>v.id==='inner').region==='top'&&vertices.filter(v=>v.boundaryOwner==='inner').length===2&&!labels.includes('blank')&&labels.includes('start [ready] / log()')&&transitions.every(t=>{const p=svg.querySelector('[data-transition='+t.id+'] path');return p.getAttribute('marker-end').startsWith('url(#')})&&!/outside|detached|overlap/i.test(diag); break;
       case '16':pass=clear&&/expected/i.test(diag);break;
       case '11':case '12':case '15':{
         const bounds=box(texts.find(t=>/[\u4e00-\u9fff]/u.test(t.textContent)));
         let left,right;
         if(key==='11'){const s=d.layout.regions.monitor.separator;const lines=[...svg.querySelectorAll('[stroke-dasharray]')].filter(l=>Number(l.getAttribute('y1'))===s.y1); left=Number(lines[0]?.getAttribute('x2'));right=Number(lines[1]?.getAttribute('x1'))}
         if(key==='12'){const s=d.layout.vertices.active;left=s.x;right=s.x+s.width}
         if(key==='15'){left=0;right=d.layout.width}
         const fits=bounds.x>=left&&bounds.x+bounds.width<=right;
         const warning=(key==='11'?/region name may need more space: monitor/:key==='12'?/active: name\/reference may exceed available width/i:/measured transition label outside canvas/i).test(diag);
         pass=key==='11'?fits:fits||warning;detail={bounds,left,right,fits,warning};break;
       }
     }
     return {input:{mode:$('mode').value,source:source.value,metadata:$('metadata-label').hidden?null:meta.value},diagnostic:diag,pass,detail,svg:svg?.outerHTML};
   },key,button,nested,comprehensive,branching);
   const {svg,...record}=result; rows.push({key,button,expected,...record});
   if(svg)await writeFile(join(evidence,key+'.svg'),svg);
   if(['01','02','03','04','05','06','11','12','15','19','20','21','22','23'].includes(key)){
     await run(()=>document.querySelector('#diagram').scrollIntoView({block:'center'}));
     const capture=await cmd('Page.captureScreenshot',{format:'png'});
     await writeFile(join(evidence,key+'.png'),Buffer.from(capture.data,'base64'));
   }
   console.log(key,record.pass?'PASS':'FAIL',record.diagnostic.split('\n')[0]);
 }
 await run(()=>{const examples=document.querySelector('#examples');examples.value='hierarchical-example';examples.dispatchEvent(new Event('change'));document.querySelector('#download').click();document.querySelector('#export-model').click()});
 const [exportedSvg,exportedModel]=await until(async()=>{
   const items=await readdir(downloads);
   if(items.includes('state-machine.svg')&&items.includes('state-machine-model.json'))return Promise.all(['state-machine.svg','state-machine-model.json'].map(n=>readFile(join(downloads,n),'utf8')));
 });
 const exportCheck=await run((svg,json)=>{
   const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
   const live=document.querySelector('#diagram svg'); const before=live.outerHTML;
   const displayed=JSON.parse(document.querySelector('#model-output').textContent);
   const data=JSON.parse(json), mode=document.querySelector('#mode');
   mode.value='json';mode.dispatchEvent(new Event('change'));
   document.querySelector('#source').value=json;document.querySelector('#render').click();
   return {validSvg:!doc.querySelector('parsererror')&&doc.documentElement.localName==='svg',
     svgMatches:doc.documentElement.isEqualNode(live),modelMatches:JSON.stringify(data)===JSON.stringify(displayed),
     roundTrip:(()=>{const normalizeMarkerIds=value=>value.replace(/arrow-[a-z0-9]+/g,'arrow-id');return normalizeMarkerIds(before)===normalizeMarkerIds(document.querySelector('#diagram svg')?.outerHTML)})()};
 },exportedSvg,exportedModel);
 rows.push({key:'17',input:'01 hierarchical example; click both exports; paste downloaded JSON in JSON mode',expected:'Downloaded SVG matches displayed diagram; JSON matches displayed model and reproduces diagram',pass:Object.values(exportCheck).every(Boolean),detail:exportCheck});
 rows.push({key:'18',input:'All previous browser cases over '+url,expected:'No uncaught browser JS exceptions. HTTP loaded index, CSS and main module',pass:errors.length===0&&['/','/styles.css','/src/main.mjs'].every(path=>requests.some(([p,s])=>p===path&&s===200)),detail:{errors,requests}});
 await writeFile(join(evidence,'browser-results.json'),JSON.stringify({url,version,node:process.version,downloads,rows},null,2));
 if(rows.some(row=>!row.pass))process.exitCode=1;
 console.log(rows.map(({key,pass})=>key+' '+(pass?'PASS':'FAIL')).join('\n'));
} finally {ws?.close();chrome.kill();server.closeAllConnections();server.close();}

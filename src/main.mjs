import {transitionEndpointDiagnostics} from './transition-geometry.mjs';
import {inspectPA} from './syntax.mjs';
import {parse,build} from './pa.mjs';
import {compilePA} from './hierarchical.mjs';
import {render} from './renderer.mjs';
import {audit} from './audit.mjs';
import {isSchema1Model,adaptSchema1} from './schema1-adapter.mjs';
import {isGroupFModel,adaptGroupF} from './groupf-adapter.mjs';
import {hierarchicalSource,hierarchicalMetadata} from './extended-example.mjs';
import {paExample,metadataExample,orthogonalExample,symbolsExample,boundaryExample,parallelExample} from './examples.mjs';
const $=id=>document.getElementById(id),source=$('source'),metadata=$('metadata'),mode=$('mode'),diagram=$('diagram'),diagnostic=$('diagnostic');let svg='',modelData=null,zoom=1;
function switchMode(){const pa=['pa','extended'].includes(mode.value);$('source-label').firstChild.textContent=mode.value==='json'?'SMD Model + Layout JSON':'Process Algebra';$('metadata-label').hidden=!pa;}
// 將 SVG 放入可量測的畫面，回傳 SVG 元素供查詢標籤的實際邊界。
function showSvg(markup) {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  if (doc.querySelector('parsererror')) throw Error('SVG generation error');
  diagram.replaceChildren(document.importNode(doc.documentElement, true));
  return diagram.firstElementChild;
}

// 回傳畫面與匯出共用的 SVG。上游指定的 labelBounds 優先於瀏覽器量測。
function renderDiagram({model, layout}) {
  let output = render(model, layout);
  const firstSvg = showSvg(output.svg);
  const regionLabelBounds = new Map();
  for (const label of firstSvg.querySelectorAll('[data-region-label]')) {
    const id = label.getAttribute('data-region-label');
    if (layout.regions[id].separator.labelBounds !== undefined) continue;
    const {x, y, width, height} = label.getBBox();
    if (width > 0 && height > 0) regionLabelBounds.set(id, {x, y, width, height});
  }
  if (regionLabelBounds.size) {
    output = render(model, layout, {regionLabelBounds});
    showSvg(output.svg);
  }
  for (const label of diagram.querySelectorAll('[data-transition-label]')) {
    const {x, y, width, height} = label.getBBox();
    if (x < 0 || y < 0 || x + width > layout.width || y + height > layout.height) {
      output.diagnostics.push(`Layout: measured transition label outside canvas: ${label.getAttribute('data-transition-label')}`);
    }
  }
  output.diagnostics.push(...transitionEndpointDiagnostics(diagram.firstElementChild, model));
  return output;
}
function applyZoom(){
  const el=diagram.firstElementChild;
  if(!el||el.localName!=='svg')return;
  if(Math.abs(zoom-1)<1e-6){
    el.style.removeProperty('width');
    el.style.removeProperty('min-width');
    el.style.removeProperty('height');
    if(!el.getAttribute('style'))el.removeAttribute('style');
  }else{
    const vb=el.viewBox?.baseVal;
    if(vb&&vb.width>0&&vb.height>0){
      el.style.minWidth='0';
      el.style.width=Math.round(vb.width*zoom)+'px';
      el.style.height=Math.round(vb.height*zoom)+'px';
    }
  }
  $('zoom-reset').textContent=Math.round(zoom*100)+'%';
}
function applySearchHighlight(){
  const root=diagram.firstElementChild;
  if(!root||root.localName!=='svg')return;
  const q=($('search-diagram')?.value??'').trim().toLowerCase();
  for(const t of root.querySelectorAll('text')){
    if(!q)t.classList.remove('search-hit');
    else t.classList.toggle('search-hit',t.textContent.toLowerCase().includes(q));
  }
}
function generate(){svg='';modelData=null;diagram.replaceChildren();$('download').disabled=true;$('download-png').disabled=true;$('export-model').disabled=true;$('model-details').hidden=true;$('ast').hidden=true;$('ast').textContent='';diagram.hidden=false;
 try{if(mode.value==='syntax'){const ast=inspectPA(source.value,{opaqueConditions:true});$('ast').textContent=JSON.stringify(ast,null,2);$('ast').hidden=false;diagram.hidden=true;diagnostic.className='';diagnostic.textContent='語法檢查：暫定詞法；condition 只保留文字，不推導 UML 語意。';return;}
 let data;
 if(mode.value==='pa'){data=build(parse(source.value),JSON.parse(metadata.value));}
 else if(mode.value==='extended'){data=compilePA(source.value,JSON.parse(metadata.value));}
 else{const raw=JSON.parse(source.value);data=isSchema1Model(raw)?adaptSchema1(raw):isGroupFModel(raw)?adaptGroupF(raw):raw;}
 const output=renderDiagram(data);svg=output.svg;modelData={model:data.model,layout:data.layout};applyZoom();applySearchHighlight();$('download').disabled=false;$('download-png').disabled=false;$('export-model').disabled=false;$('model-output').textContent=JSON.stringify(modelData,null,2);$('model-details').hidden=false;diagnostic.className='';const messages=[...(data.diagnostics??[]),...output.diagnostics,...($('audit').checked?audit(data.model,data.layout):[])];diagnostic.textContent=(mode.value==='pa'?'基本 PA 預覽：外部 continuation、暫定布局。':mode.value==='extended'?'階層 PA 預覽：使用明確選定的暫定規則，非核定語意。':'明確的 Model + Layout 輸入。')+(messages.length?'\n'+messages.join('\n'):'\n未發現基本渲染問題（非完整 UML 驗證）。');
 }catch(e){diagnostic.className='error';diagnostic.textContent=e.message;}}
function loadPA(extended=false){mode.value=extended?'extended':'pa';source.value=extended?hierarchicalSource:paExample;metadata.value=JSON.stringify(extended?hierarchicalMetadata:metadataExample,null,2);switchMode();generate();}
function loadFixture(f){mode.value='json';source.value=JSON.stringify(f(),null,2);switchMode();generate();}
const exampleLoaders = {
  'hierarchical-example': () => loadPA(true),
  'pa-example': () => loadPA(),
  'orthogonal-example': () => loadFixture(orthogonalExample),
  'symbols-example': () => loadFixture(symbolsExample),
  'boundary-example': () => loadFixture(boundaryExample),
  'parallel-example': () => loadFixture(parallelExample),
  'syntax-example': () => {
    mode.value = 'syntax';
    source.value = '(["Operating"]: (i1 . C) par (pseudo(initial: i2 . C)))';
    switchMode();
    generate();
  }
};
$('examples').onchange = ({currentTarget}) => {
  const load = exampleLoaders[currentTarget.value];
  // 回到提示選項，讓使用者也能再次載入同一範例。
  currentTarget.value = '';
  load?.();
};
mode.onchange=switchMode;$('render').onclick=generate;$('audit').onchange=generate;
$('zoom-in').onclick=()=>{zoom=Math.min(zoom*1.2,3);applyZoom();};
$('zoom-out').onclick=()=>{zoom=Math.max(zoom/1.2,0.25);applyZoom();};
$('zoom-reset').onclick=()=>{zoom=1;applyZoom();};
$('zoom-fit').onclick=()=>{
  const el=diagram.firstElementChild;
  if(!el||el.localName!=='svg')return;
  const vb=el.viewBox?.baseVal;
  if(vb&&vb.width>0&&vb.height>0){
    const w=Math.max(100,diagram.clientWidth-24);
    zoom=Math.min(w/vb.width,1.5);
    applyZoom();
  }
};
$('file-input').onchange=async e=>{
  const file=e.target.files?.[0];
  if(!file)return;
  mode.value='json';
  switchMode();
  source.value=await file.text();
  generate();
  e.target.value='';
};
$('copy-input').onclick=async()=>{
  try{await navigator.clipboard.writeText(source.value);diagnostic.className='';diagnostic.textContent='已複製目前輸入內容。';}
  catch{diagnostic.className='error';diagnostic.textContent='無法存取剪貼簿，請直接選取文字複製。';}
};
$('search-diagram').oninput=applySearchHighlight;
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('download').onclick=()=>{if(svg)download(svg,'image/svg+xml','state-machine.svg');};
$('download-png').onclick=()=>{
  if(!svg||!modelData?.layout)return;
  const {width,height}=modelData.layout;
  const scale=2,url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  const img=new Image();
  img.onload=()=>{
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(blob=>{
      if(!blob)return;
      const pngUrl=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=pngUrl;a.download='state-machine.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(pngUrl),1000);
    },'image/png');
  };
  img.onerror=()=>{URL.revokeObjectURL(url);diagnostic.className='error';diagnostic.textContent='PNG 匯出失敗。';};
  img.src=url;
};
$('export-model').onclick=()=>{if(modelData)download(JSON.stringify(modelData,null,2),'application/json','state-machine-model.json');};loadPA(true);

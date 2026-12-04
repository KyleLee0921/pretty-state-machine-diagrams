import {transitionEndpointDiagnostics} from './transition-geometry.mjs';
import {inspectPA} from './syntax.mjs';
import {parse,build} from './pa.mjs';
import {compilePA} from './hierarchical.mjs';
import {render} from './renderer.mjs';
import {audit} from './audit.mjs';
import {hierarchicalSource,hierarchicalMetadata} from './extended-example.mjs';
import {paExample,metadataExample,orthogonalExample,symbolsExample,boundaryExample,parallelExample} from './examples.mjs';
const $=id=>document.getElementById(id),source=$('source'),metadata=$('metadata'),mode=$('mode'),diagram=$('diagram'),diagnostic=$('diagnostic');let svg='',modelData=null;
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
function generate(){svg='';modelData=null;diagram.replaceChildren();$('download').disabled=true;$('export-model').disabled=true;$('model-details').hidden=true;$('ast').hidden=true;$('ast').textContent='';diagram.hidden=false;
 try{if(mode.value==='syntax'){const ast=inspectPA(source.value,{opaqueConditions:true});$('ast').textContent=JSON.stringify(ast,null,2);$('ast').hidden=false;diagram.hidden=true;diagnostic.className='';diagnostic.textContent='語法檢查：暫定詞法；condition 只保留文字，不推導 UML 語意。';return;}
 const data=mode.value==='pa'?build(parse(source.value),JSON.parse(metadata.value)):mode.value==='extended'?compilePA(source.value,JSON.parse(metadata.value)):JSON.parse(source.value);
 const output=renderDiagram(data);svg=output.svg;modelData={model:data.model,layout:data.layout};$('download').disabled=false;$('export-model').disabled=false;$('model-output').textContent=JSON.stringify(modelData,null,2);$('model-details').hidden=false;diagnostic.className='';const messages=[...(data.diagnostics??[]),...output.diagnostics,...($('audit').checked?audit(data.model,data.layout):[])];diagnostic.textContent=(mode.value==='pa'?'基本 PA 預覽：外部 continuation、暫定布局。':mode.value==='extended'?'階層 PA 預覽：使用明確選定的暫定規則，非核定語意。':'明確的 Model + Layout 輸入。')+(messages.length?'\n'+messages.join('\n'):'\n未發現基本渲染問題（非完整 UML 驗證）。');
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
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('download').onclick=()=>{if(svg)download(svg,'image/svg+xml','state-machine.svg');};$('export-model').onclick=()=>{if(modelData)download(JSON.stringify(modelData,null,2),'application/json','state-machine-model.json');};loadPA(true);

import {test} from 'node:test';import assert from 'node:assert/strict';import {parse,build,tokenize} from '../src/pa.mjs';import {render,formatLabel} from '../src/renderer.mjs';import {paExample,metadataExample,orthogonalExample,symbolsExample} from '../src/examples.mjs';
test('prefix and alternatives preserve shared source without inserted choice',()=>{const ast=parse(paExample);assert.equal(ast.kind,'prefix');assert.equal(ast.next.kind,'alt');const {model,layout}=build(ast,metadataExample);assert.equal(model.vertices.length,3);assert.equal(model.transitions.length,3);assert.equal(model.transitions[1].source,model.transitions[2].source);assert.equal(model.transitions[1].target,model.transitions[2].target);assert.ok(model.vertices.every(v=>v.kind==='simple'));assert.match(render(model,layout).svg,/success \[ready\] \/ record\(\)/);});
test('explicit C continuation and labels required',()=>{assert.throws(()=>build(parse('i1 . C'),{}),/continuation/);assert.throws(()=>build(parse('i1 . C'),{continuation:{}}),/missing interaction/);});
test('unsupported grammar and malformed input are diagnosed',()=>{for(const s of ['i1 . (','i1 . C par i2 . C','0','◉','©','pseudo(initial)','i1 strict C','i1 . C >> i2 . C'])assert.throws(()=>parse(s));assert.deepEqual(tokenize('0 ◉ C ©').slice(0,-1).map(t=>t.value),['0','◉','C','©']);});
test('label combinations and invalid preformatted guard',()=>{assert.equal(formatLabel({trigger:'start',guard:'ready',effect:'init()'}),'start [ready] / init()');assert.equal(formatLabel({guard:'ready'}),'[ready]');assert.equal(formatLabel({effect:'init()'}),'/ init()');assert.equal(formatLabel({}),'');assert.throws(()=>formatLabel({guard:'[ready]'}));});
test('orthogonal fixture: nesting, region gap, unnamed node and deterministic SVG with explicit markerId',()=>{const {model,layout}=orthogonalExample();const a=render(model,layout,{markerId:'orthogonal-fixture'});assert.equal(a.svg,render(model,layout,{markerId:'orthogonal-fixture'}).svg);assert.equal(a.diagnostics.length,0);assert.match(a.svg,/>Monitoring<\/text>/);assert.equal((a.svg.match(/stroke-dasharray/g)||[]).length,2);assert.doesNotMatch(a.svg,/>unnamed<\/text>/);assert.match(a.svg,/data-vertex="nested"/);assert.match(a.svg,/data-transition="self"/);});
test('all explicit UML symbol kinds',()=>{const {model,layout}=symbolsExample();const a=render(model,layout);for(const v of model.vertices)assert.ok(a.svg.includes(`data-kind="${v.kind}"`));assert.match(a.svg,/>H\*<\/text>/);assert.ok(a.diagnostics.some(d=>d.includes('O15')));});
test('unknown kind, missing geometry, invalid endpoint, cyclic ownership reject',()=>{let f=orthogonalExample();f.model.vertices[0].kind='bad';assert.throws(()=>render(f.model,f.layout),/unknown vertex kind/);f=orthogonalExample();delete f.layout.vertices.active;assert.throws(()=>render(f.model,f.layout),/missing\/invalid/);f=orthogonalExample();f.model.transitions[0].target='missing';assert.throws(()=>render(f.model,f.layout),/invalid endpoint/);f=orthogonalExample();f.model.vertices.find(v=>v.id==='operating').region='motor';assert.throws(()=>render(f.model,f.layout),/cycle/);});
test('escape user strings rather than injecting markup',()=>{const f=orthogonalExample();f.model.vertices[0].kind='simple';f.model.vertices[0].name='<script>alert(1)</script>';const s=render(f.model,f.layout).svg;assert.ok(s.includes('&lt;script&gt;'));assert.ok(!s.includes('<script>'));});

import {inspectPA} from '../src/syntax.mjs';import {boundaryExample,parallelExample} from '../src/examples.mjs';
test('syntax-only AST retains hierarchy, name lexeme, par and span',()=>{const s='(["Operating"]: (i1 . C) par (pseudo(initial: i2 . C)))';const a=inspectPA(s);assert.equal(a.kind,'group');assert.deepEqual(a.names,['"Operating"']);assert.equal(a.child.operator,'par');assert.deepEqual(a.span,[0,s.length]);assert.equal(a.child.children[1].child.type,'initial');});
test('syntax distinguishes all terminal tokens without assigning semantics',()=>{for(const v of ['0','◉','C','©'])assert.deepEqual(inspectPA(v),{kind:'literal',span:[0,v.length],value:v});});
test('syntax supports strict, seq, >>, pseudo branches and behavior structures',()=>{assert.equal(inspectPA('i1 seq i2 strict C').operator,'strict');assert.equal(inspectPA('(i1 . C) >> (i2 . C)').operator,'>>');assert.equal(inspectPA('pseudo(fork: i1 . C, i2 . C)').children.length,2);assert.equal(inspectPA('entry(i1: i2 . C)').action.kind,'interaction');assert.equal(inspectPA('raise["done"]').event,'"done"');assert.equal(inspectPA('ref A').reference,'A');});
test('syntax rejects mixed chains, malformed pseudo and unconfirmed condition grammar',()=>{for(const s of ['C alt C par C','pseudo(fork: C)','pseudo(terminate: C)','pseudo(initial: C, C)','C alt [x,y] C','C trailing','C >>'])assert.throws(()=>inspectPA(s),/Syntax:/);});
test('boundary example supports explicit boundary ownership and internal transition text only',()=>{const f=boundaryExample();const r=render(f.model,f.layout);assert.deepEqual(r.diagnostics,[]);assert.match(r.svg,/>refresh \/ update\(\)<\/text>/);assert.equal((r.svg.match(/data-transition=/g)||[]).length,5);assert.match(r.svg,/data-kind="entryP"/);assert.match(r.svg,/data-kind="exitP"/);});
test('fork and join fixture preserves explicit orthogonal regions and edges',()=>{const f=parallelExample();assert.deepEqual(render(f.model,f.layout).diagnostics,[]);assert.equal(f.model.transitions.filter(t=>t.source==='split').length,2);assert.equal(f.model.transitions.filter(t=>t.target==='combine').length,2);});
test('geometry flags out-of-region vertices, overlap, and detached boundary points',()=>{let f=orthogonalExample();f.layout.vertices.active.y=290;assert.match(render(f.model,f.layout).diagnostics.join(),/outside parent region active/);f=parallelExample();f.layout.regions.lower.y=150;assert.match(render(f.model,f.layout).diagnostics.join(),/sibling regions overlap/);f=boundaryExample();f.layout.vertices.enter.x+=30;assert.match(render(f.model,f.layout).diagnostics.join(),/boundary point not on owner boundary/);f.model.vertices.find(v=>v.id==='enter').boundaryOwner='missing';assert.throws(()=>render(f.model,f.layout),/invalid boundary owner/);});
test('geometry warns of outside canvas and text sizing',()=>{const f=boundaryExample();f.layout.vertices.complete.x=950;f.model.vertices.find(v=>v.id==='process').behaviors.push('very long '.repeat(20));const d=render(f.model,f.layout).diagnostics.join();assert.match(d,/vertex outside canvas complete/);assert.match(d,/behavior text may exceed width/);});

import {compilePA} from '../src/hierarchical.mjs';
import {hierarchicalSource,hierarchicalMetadata} from '../src/extended-example.mjs';
import {audit} from '../src/audit.mjs';
const extended=(s,changes={})=>compilePA(s,{...hierarchicalMetadata,...changes,preview:{...hierarchicalMetadata.preview,...changes.preview}});
test('extended PA produces an actual hierarchical SMD with two named regions, no flattened product',()=>{const d=extended(hierarchicalSource);assert.equal(d.model.regions.length,2);const composite=d.model.vertices.find(v=>v.name==='Operating');assert.ok(composite);assert.equal(composite.kind,'composite');assert.deepEqual(d.model.regions.map(r=>r.name),['Motor Control','Monitoring']);assert.ok(d.model.regions.every(r=>r.parent===composite.id));assert.equal(d.model.vertices.filter(v=>v.kind==='final').length,2);assert.equal(d.model.vertices.find(v=>v.name==='Active').behaviors[0],'entry / initialize()');assert.equal(d.model.vertices.filter(v=>v.kind==='choice').length,0);assert.deepEqual(render(d.model,d.layout).diagnostics,[]);assert.deepEqual(audit(d.model,d.layout),[]);assert.ok(d.diagnostics[0].includes('PREVIEW ONLY'));});
test('extended PA refuses implicit profile and undeclared semantics',()=>{assert.throws(()=>compilePA('i1 . C',{}),/profile/);assert.throws(()=>extended('i1 . ©'),/O01/);assert.throws(()=>extended('i1 . ◉'),/O01/);assert.throws(()=>extended('i1 . C par i3 . C',{preview:{parallel:undefined}}),/parallel=orthogonal/);});
test('sequence connects C to next entry, not directly to final',()=>{const d=extended('(i1 . C) >> (i3 . C)');assert.equal(d.model.transitions.length,2);const a=d.model.transitions.find(t=>!t.label.trigger),b=d.model.transitions.find(t=>t.label.trigger==='stop');assert.equal(a.target,b.source);assert.equal(d.model.vertices.find(v=>v.id===b.target).name,'Ready');});
test('non-completing sequence prefix is rejected rather than drawing disconnected continuation',()=>assert.throws(()=>extended('0 >> (i3 . C)'),/non-completing/));
test('0 preview is an unnamed dead end and never implicitly final',()=>{const d=extended('i3 . 0');assert.equal(d.model.vertices.length,2);assert.ok(d.model.vertices.every(v=>v.kind==='simple'&&!v.name));});
test('explicit pseudostates render without synthesized symbols',()=>{const d=extended('pseudo(initial: i1 . pseudo(choice: i5 . C, i6 . C))',{interactions:{i1:{},i5:{guard:'ready'},i6:{guard:'else'}}});assert.equal(d.model.vertices.filter(v=>v.kind==='initial').length,1);assert.equal(d.model.vertices.filter(v=>v.kind==='choice').length,1);assert.equal(d.model.transitions.length,3);assert.deepEqual(audit(d.model,d.layout),[]);});
test('initial trigger and topology-dependent pseudo are rejected in PA mode',()=>{assert.throws(()=>extended('pseudo(initial: i3 . C)'),/trigger or guard/);assert.throws(()=>extended('pseudo(entryP)'),/ownership/);assert.throws(()=>extended('pseudo(fork: i1 . C, i3 . C)'),/ownership/);});
test('opaque guarded alt keeps raw conditions and requires opt-in binding',()=>{const s='(i1 . C) alt [x > 0, ready(a, b)] (i3 . C)';const a=inspectPA(s,{opaqueConditions:true});assert.deepEqual(a.guards,['x > 0','ready(a, b)']);const d=extended(s);assert.deepEqual(d.model.transitions.map(t=>t.label.guard),a.guards);assert.throws(()=>extended(s,{preview:{guardedAlt:undefined}}),/ordered-pair/);assert.throws(()=>extended(s,{interactions:{i1:{guard:'different'},i3:{}}}),/conflicts/);});
test('defer/invariant attributes keep explicit display text on state, not edges',()=>{const d=extended('(["Waiting", defer[timeout, cancel], invariant[count > 0]]: i3 . C)');const v=d.model.vertices.find(v=>v.name==='Waiting');assert.deepEqual(v.behaviors,['timeout / defer','cancel / defer','{count > 0}']);assert.equal(d.model.transitions[0].label.trigger,'stop');});
test('reference requires explicit submachine classification',()=>{assert.throws(()=>extended('ref A'),/classification/);const d=extended('ref A',{references:{A:{kind:'submachine',submachine:'Controller',name:'Use',completeToContinuation:true}}});assert.equal(d.model.vertices.find(v=>v.name==='Use').submachine,'Controller');assert.equal(d.model.transitions.length,1);});
test('entry-state name must not overwrite root continuation',()=>assert.throws(()=>extended('(["Wrong"]: C)'),/rename continuation/));
test('multiple explicit hierarchy levels survive rendering',()=>{const d=extended('(["Outer"]: (["Inner"]: pseudo(initial: i1 . i3 . C)))',{preview:{namedGroup:'composite'}});assert.equal(d.model.vertices.filter(v=>v.kind==='composite').length,2);assert.equal(d.model.regions.length,2);assert.deepEqual(render(d.model,d.layout).diagnostics,[]);});
test('external layout is accepted without rearrangement and rendered round-trip',()=>{const d=extended(hierarchicalSource);const again=extended(hierarchicalSource,{layout:d.layout});assert.equal(again.layout,d.layout);assert.equal(render(d.model,d.layout,{markerId:'roundtrip'}).svg,render(again.model,again.layout,{markerId:'roundtrip'}).svg);});
test('audit reports invalid initial trigger and disconnected pseudostates',()=>{const a=audit(...(()=>{const f=orthogonalExample();return [f.model,f.layout];})());assert.ok(a.some(s=>s.includes('initial outgoing transition has trigger/guard')));const f=symbolsExample();assert.ok(audit(f.model,f.layout).some(s=>s.includes('fork expects')));});
test('render has opaque white SVG background and rejects array labels',()=>{const f=boundaryExample();assert.match(render(f.model,f.layout).svg,/<rect width="100%" height="100%" fill="white"\/>/);assert.throws(()=>formatLabel([]),/invalid/);});
test('strict single-prefix is opt-in; seq remains syntax-only',()=>{assert.throws(()=>extended('i3 strict C'),/strict\/seq/);assert.equal(extended('i3 strict C',{preview:{strict:'single-prefix'}}).model.transitions.length,1);assert.throws(()=>extended('i1 seq i3 strict C',{preview:{strict:'single-prefix'}}),/strict\/seq/);});
test('named first region separator is separated from composite solid header',()=>{const d=extended(hierarchicalSource),r=d.model.regions[0],g=d.layout.vertices[r.parent];assert.ok(d.layout.regions[r.id].separator.y1>g.y+45);assert.ok(d.diagnostics.some(s=>s.includes('O06')));});
test('malformed SVG path is rejected; supported curves and arcs retain syntax',()=>{const f=boundaryExample();f.layout.transitions.a.path='M 53 162 L 85';assert.throws(()=>render(f.model,f.layout),/invalid path/);f.layout.transitions.a.path='M 53 162 A 16 16 0 0 1 85 162';assert.ok(render(f.model,f.layout).svg.includes('A 16 16'));});


test('Unicode region name width warns when a CJK label exceeds its separator gap',()=>{const f=orthogonalExample();f.model.regions.find(r=>r.id==='monitor').name='\u76e3\u63a7\u7cfb\u7d71\u904b\u4f5c\u5340\u57df\u7ba1\u7406';assert.ok(render(f.model,f.layout).diagnostics.some(d=>d.includes('region name may need more space: monitor')));});
test('empty internal transitions and non-state behaviors are diagnosed without blank rows',()=>{const f=boundaryExample();f.model.vertices.find(v=>v.id==='process').internalTransitions.push({});f.model.vertices.find(v=>v.id==='begin').behaviors=['entry / ignored()'];const r=render(f.model,f.layout);assert.ok(r.diagnostics.some(d=>d.includes('empty internal transition ignored on process')));assert.ok(r.diagnostics.some(d=>d.includes('behaviors/internalTransitions ignored on non-state vertex begin')));assert.doesNotMatch(r.svg,/><\/text>/);});
test('renderer generates unique marker IDs per render, including identical diagrams',()=>{const a=orthogonalExample(),same=orthogonalExample(),b=boundaryExample();const svgA=render(a.model,a.layout).svg,svgSame=render(same.model,same.layout).svg,svgB=render(b.model,b.layout).svg;const idA=svgA.match(/<marker id="([^"]+)"/)?.[1],idSame=svgSame.match(/<marker id="([^"]+)"/)?.[1],idB=svgB.match(/<marker id="([^"]+)"/)?.[1];assert.ok(idA&&idSame&&idB);assert.equal(new Set([idA,idSame,idB]).size,3);assert.ok(svgA.includes(`url(#${idA})`));assert.ok(svgSame.includes(`url(#${idSame})`));const custom=render(a.model,a.layout,{markerId:'custom_arrow'}).svg;assert.ok(custom.includes('<marker id="custom_arrow"')&&custom.includes('url(#custom_arrow)'));assert.equal(custom,render(a.model,a.layout,{markerId:'custom_arrow'}).svg);});
test('parallel branch name combined with attributes is rejected without guessing their binding',()=>{assert.throws(()=>extended('(["Motor", defer[timeout]]: i1 . C) par (i3 . C)'),/O04\/O05/);});
test('opaque condition lists preserve nested braces and commas inside quoted strings',()=>{const s="(i1 . C) alt [x in {1, 2}, msg == 'a, b'] (i3 . C)";assert.deepEqual(inspectPA(s,{opaqueConditions:true}).guards,['x in {1, 2}',"msg == 'a, b'"]);assert.throws(()=>inspectPA("(i1 . C) alt ['a, b] (i3 . C)",{opaqueConditions:true}),/unterminated quoted string/);});
test('audit reports partial geometry instead of throwing',()=>{const f=boundaryExample();const warnings=audit(f.model,{width:900,height:330,vertices:{},transitions:{}});assert.ok(warnings.some(w=>w.includes('missing vertex geometry')));assert.ok(warnings.some(w=>w.includes('missing transition geometry')));});
test('renderer accepts valid lowercase relative moveto paths and rejects invalid starts',()=>{const f=boundaryExample();f.layout.transitions.a.path='m 53 162 l 32 0';assert.ok(render(f.model,f.layout).svg.includes('d="m 53 162 l 32 0"'));f.layout.transitions.a.path='L 53 162';assert.throws(()=>render(f.model,f.layout),/invalid path/);});

test('external label bounds widen a vertical divider without moving its anchor or input geometry', () => {
  const {model, layout} = orthogonalExample();
  const separator = {
    x1: 450, y1: 110, x2: 450, y2: 410, gapStart: 145, gapEnd: 155,
    labelX: 450, labelY: 260,
    labelBounds: {x: 370, y: 240, width: 160, height: 40},
    labelPadding: 10
  };
  layout.regions.monitor.separator = separator;
  const input = structuredClone(layout);
  const output = render(model, layout).svg;
  assert.match(output, /x1="450" y1="110" x2="450" y2="230" stroke-dasharray/);
  assert.match(output, /x1="450" y1="290" x2="450" y2="410" stroke-dasharray/);
  assert.match(output, /<text x="450" y="260"[^>]*>Monitoring/);
  assert.deepEqual(layout, input);
  separator.labelPadding = -1;
  assert.throws(() => render(model, layout), /invalid region label padding/);
});

test('a long composite behavior expands default preview geometry', () => {
  const {model} = orthogonalExample();
  const state = model.vertices.find(vertex => vertex.id === 'operating');
  state.behaviors = ['entry / '+ '長中文行為名稱'.repeat(8)];
  model.transitions = [];
  const layout = previewLayout(model);
  assert.ok(layout.vertices.operating.width >= state.behaviors[0].length * 13);
  assert.ok(!render(model, layout).diagnostics.some(item => item.includes('behavior text may exceed')));
});

test('preview semantic adapter returns model and AST without layout', () => {
  const data = buildPreviewModel(hierarchicalSource, hierarchicalMetadata);
  assert.equal(data.ast.kind, 'group');
  assert.ok(data.model.regions.length >= 2);
  assert.equal(Object.hasOwn(data, 'layout'), false);
});

import {previewLayout} from '../src/preview-layout.mjs';
import {buildPreviewModel} from '../src/hierarchical.mjs';
import {isSchema1Model,adaptSchema1} from '../src/schema1-adapter.mjs';
import {isGroupFModel,adaptGroupF} from '../src/groupf-adapter.mjs';

test('schema1 adapter converts nested orthogonal Schema 1.0 JSON, disambiguates IDs, and renders cleanly', () => {
  const schema1 = {
    schemaVersion: '1.0',
    title: 'Controller lifecycle',
    width: 1100,
    height: 690,
    states: [
      { id: 'boot', kind: 'simple', name: 'Booting', x: 105, y: 285, width: 145, height: 64 },
      {
        id: 'operating', kind: 'composite', name: 'Operating', x: 365, y: 105, width: 560, height: 440,
        regionDirection: 'horizontal',
        regions: [
          {
            id: 'motor', name: 'Motor Control',
            states: [{ id: 'running', kind: 'simple', name: 'Running', x: 405, y: 205, width: 150, height: 68 }],
            pseudostates: [{ id: 'motor-init', type: 'initial', x: 385, y: 239 }],
            transitions: [{ id: 'mi', path: [{ x: 385, y: 239 }, { x: 405, y: 239 }], trigger: 'powerOn' }]
          },
          {
            id: 'monitor', name: 'Monitoring',
            states: [{ id: 'ready', kind: 'simple', name: 'Ready', x: 675, y: 205, width: 165, height: 68 }],
            transitions: [{ id: 'ready', path: [{ x: 405, y: 239 }, { x: 675, y: 239 }], trigger: 'sync', guard: 'ok' }]
          }
        ]
      }
    ],
    pseudostates: [
      { id: 'initial', type: 'initial', x: 55, y: 317 },
      { id: 'final', type: 'final', x: 1000, y: 320 }
    ],
    transitions: [
      { id: 'start', path: [{ x: 64, y: 317 }, { x: 105, y: 317 }], trigger: 'start' },
      { id: 'enter', path: [{ x: 250, y: 317 }, { x: 365, y: 325 }], trigger: 'bootComplete', labelX: 300, labelY: 300 }
    ]
  };
  assert.equal(isSchema1Model(schema1), true);
  const adapted = adaptSchema1(schema1);
  assert.equal(adapted.model.regions.length, 2);
  const out = render(adapted.model, adapted.layout);
  assert.match(out.svg, />Motor Control<\/text>/);
  assert.match(out.svg, />Monitoring<\/text>/);
  assert.match(out.svg, />sync \[ok\]<\/text>/);
  assert.equal(out.diagnostics.some((d) => d.includes('outside parent region')), false);
});

test('schema1 adapter preserves unnamed elements, behaviors, deepHistory, and draws junction as circle not diamond', () => {
  const schema1 = {
    schemaVersion: '1.0',
    width: 900,
    height: 520,
    states: [
      { id: 'unnamed-state', kind: 'simple', x: 120, y: 190, width: 150, height: 70 },
      {
        id: 'processing', kind: 'composite', name: 'Processing', x: 420, y: 100, width: 340, height: 300,
        behaviors: [
          { kind: 'entry', expression: 'initialize()' },
          { kind: 'defer', event: 'timeout' },
          { kind: 'invariant', expression: 'count >= 0' }
        ],
        regions: [{
          id: 'region-unnamed',
          states: [{ id: 'working', kind: 'simple', name: 'Working', x: 470, y: 230, width: 130, height: 60 }],
          pseudostates: [{ id: 'hist', type: 'deepHistory', x: 450, y: 260 }],
          transitions: [{ path: [{ x: 450, y: 260 }, { x: 470, y: 260 }], trigger: 'resume' }]
        }]
      }
    ],
    pseudostates: [
      { id: 'junc', type: 'junction', x: 340, y: 225 },
      { id: 'ch', type: 'choice', x: 340, y: 320 }
    ],
    transitions: [
      { path: [{ x: 270, y: 225 }, { x: 340, y: 225 }], label: 'go [valid] / act()' }
    ]
  };
  const { model, layout } = adaptSchema1(schema1);
  const out = render(model, layout);
  assert.doesNotMatch(out.svg, />unnamed-state<\/text>/);
  assert.doesNotMatch(out.svg, />region-unnamed<\/text>/);
  assert.match(out.svg, />entry \/ initialize\(\)<\/text>/);
  assert.match(out.svg, />timeout \/ defer<\/text>/);
  assert.match(out.svg, />\{count &gt;= 0\}<\/text>/);
  assert.match(out.svg, />H\*<\/text>/);
  assert.match(out.svg, />go \[valid\] \/ act\(\)<\/text>/);
  assert.match(out.svg, /data-vertex="junc" data-kind="junction"><circle/);
  assert.match(out.svg, /data-vertex="ch" data-kind="choice"><path/);
});

test('schema1 adapter fixes vertical region overlap with header/behaviors and honors vertical fork/join orientation', () => {
  const schema1 = {
    schemaVersion: '1.0',
    width: 800,
    height: 500,
    states: [
      {
        id: 'comp', kind: 'composite', name: 'Comp', x: 100, y: 50, width: 400, height: 320,
        regionDirection: 'vertical',
        behaviors: [{ kind: 'entry', expression: 'setup()' }],
        regions: [
          { id: 'r1', name: 'Top', states: [{ id: 's1', kind: 'simple', name: 'S1', x: 140, y: 150, width: 120, height: 50 }] },
          { id: 'r2', name: 'Bottom', states: [{ id: 's2', kind: 'simple', name: 'S2', x: 140, y: 270, width: 120, height: 50 }] }
        ]
      }
    ],
    pseudostates: [
      { id: 'fk', type: 'fork', x: 50, y: 200, orientation: 'vertical' },
      { id: 'jn', type: 'join', x: 560, y: 200, orientation: 'horizontal' }
    ],
    transitions: []
  };
  const { model, layout } = adaptSchema1(schema1);
  assert.ok(layout.regions.r1.y >= 110);
  assert.ok(layout.regions.r2.y >= layout.regions.r1.y + layout.regions.r1.height - 0.01);
  assert.ok(layout.vertices.fk.height > layout.vertices.fk.width);
  assert.ok(layout.vertices.jn.width > layout.vertices.jn.height);
  assert.equal(render(model, layout).diagnostics.some((d) => d.includes('overlap')), false);
});

test('schema1 adapter rejects invalid schemaVersion and missing geometry', () => {
  assert.equal(isSchema1Model({ schemaVersion: '2.0' }), false);
  assert.throws(() => adaptSchema1({ schemaVersion: '2.0' }), /schemaVersion/);
  assert.throws(() => adaptSchema1({ schemaVersion: '1.0', width: 0, height: 100, states: [], transitions: [] }), /positive numeric/);
  assert.throws(() => adaptSchema1({ schemaVersion: '1.0', width: 100, height: 100, states: [{ kind: 'simple', x: 0, y: 0, width: 10 }], transitions: [] }), /positive numeric geometry/);
});

test('groupf adapter converts paired 0.1.0-draft model and layout with separatorSegments and Unicode names', () => {
  const modelDoc = {
    schemaVersion: '0.1.0-draft',
    id: 'nested',
    regions: [{
      id: 'root',
      vertices: [
        { id: 'start', kind: 'pseudostate', pseudostateKind: 'initial' },
        {
          id: 'operating', kind: 'composite', displayName: 'Operating',
          behaviors: { entry: ['prepare()'], exit: ['release()'], invariant: 'active == true' },
          regions: [
            { id: 'r1', vertices: [{ id: 's1', kind: 'state', displayName: '待機', behaviors: { do: ['step()'], defer: ['pause'] } }], transitions: [] },
            { id: 'r2', displayName: 'Monitoring', vertices: [{ id: 's2', kind: 'state' }, { id: 'end2', kind: 'final' }], transitions: [{ id: 't2', sourceId: 's2', targetId: 'end2', triggers: ['done'], guard: 'ok', effect: 'flush()' }] }
          ]
        }
      ],
      transitions: [{ id: 'begin', sourceId: 'start', targetId: 'operating', sourceText: 'boot [ready] / init()' }]
    }]
  };
  const layoutDoc = {
    schemaVersion: '0.1.0-draft',
    modelId: 'nested',
    viewport: { x: 0, y: 0, width: 720, height: 440 },
    nodes: {
      start: { bounds: { x: 24, y: 214, width: 12, height: 12 } },
      operating: { bounds: { x: 66, y: 25, width: 570, height: 384 } },
      s1: { bounds: { x: 100, y: 120, width: 140, height: 70 } },
      s2: { bounds: { x: 100, y: 315, width: 140, height: 45 } },
      end2: { bounds: { x: 420, y: 330, width: 16, height: 16 } }
    },
    regions: {
      root: { bounds: { x: 10, y: 10, width: 700, height: 420 } },
      r1: { bounds: { x: 66, y: 95, width: 570, height: 180 } },
      r2: {
        bounds: { x: 66, y: 275, width: 570, height: 134 },
        labelBounds: { x: 264, y: 266, width: 88, height: 18 },
        separatorSegments: [
          [{ x: 66, y: 275 }, { x: 258, y: 275 }],
          [{ x: 358, y: 275 }, { x: 636, y: 275 }]
        ]
      }
    },
    edges: {
      begin: { points: [{ x: 36, y: 220 }, { x: 66, y: 220 }], labelBounds: { x: 36, y: 196, width: 30, height: 16 } },
      t2: { points: [{ x: 240, y: 338 }, { x: 420, y: 338 }], labelBounds: { x: 260, y: 318, width: 140, height: 16 } }
    }
  };
  assert.equal(isGroupFModel({ model: modelDoc, layout: layoutDoc }), true);
  const adapted = adaptGroupF({ model: modelDoc, layout: layoutDoc });
  const out = render(adapted.model, adapted.layout);
  assert.match(out.svg, />待機<\/text>/);
  assert.doesNotMatch(out.svg, />s2<\/text>/);
  assert.match(out.svg, />Monitoring<\/text>/);
  assert.match(out.svg, />done \[ok\] \/ flush\(\)<\/text>/);
  assert.match(out.svg, />boot \[ready\] \/ init\(\)<\/text>/);
  assert.match(out.svg, />\{active == true\}<\/text>/);
  assert.match(out.svg, />pause \/ defer<\/text>/);
});

test('groupf adapter accepts standalone SMD model without layout via previewLayout', () => {
  const modelOnly = {
    schemaVersion: '0.1.0-draft',
    id: 'basic',
    regions: [{
      id: 'root',
      vertices: [
        { id: 'start', kind: 'pseudostate', pseudostateKind: 'initial' },
        { id: 'idle', kind: 'state', displayName: 'Idle' },
        { id: 'end', kind: 'final' }
      ],
      transitions: [
        { id: 'begin', sourceId: 'start', targetId: 'idle' },
        { id: 'finish', sourceId: 'idle', targetId: 'end', triggers: ['done'] }
      ]
    }]
  };
  const adapted = adaptGroupF(modelOnly);
  assert.ok(adapted.diagnostics.some((d) => d.includes('previewLayout')));
  const out = render(adapted.model, adapted.layout);
  assert.match(out.svg, />Idle<\/text>/);
  assert.match(out.svg, />done<\/text>/);
});

test('groupf adapter maps all pseudostates, boundary entry/exit points, and rejects mismatched modelId', () => {
  const modelDoc = {
    schemaVersion: '0.1.0-draft',
    id: 'm1',
    regions: [{
      id: 'root',
      vertices: [
        {
          id: 'comp', kind: 'composite', displayName: 'Box',
          regions: [{
            id: 'inner',
            vertices: [
              { id: 'ep', kind: 'pseudostate', pseudostateKind: 'entryPoint' },
              { id: 'xp', kind: 'pseudostate', pseudostateKind: 'exitPoint' },
              { id: 'sh', kind: 'pseudostate', pseudostateKind: 'shallowHistory' },
              { id: 'term', kind: 'pseudostate', pseudostateKind: 'terminate' }
            ],
            transitions: []
          }]
        }
      ],
      transitions: []
    }]
  };
  const layoutDoc = {
    schemaVersion: '0.1.0-draft',
    modelId: 'm1',
    viewport: { x: 0, y: 0, width: 500, height: 300 },
    nodes: {
      comp: { bounds: { x: 100, y: 50, width: 300, height: 200 } },
      ep: { bounds: { x: 92, y: 140, width: 16, height: 16 } },
      xp: { bounds: { x: 392, y: 140, width: 16, height: 16 } },
      sh: { bounds: { x: 150, y: 140, width: 20, height: 20 } },
      term: { bounds: { x: 250, y: 140, width: 16, height: 16 } }
    },
    regions: {
      root: { bounds: { x: 0, y: 0, width: 500, height: 300 } },
      inner: { bounds: { x: 101, y: 85, width: 298, height: 164 } }
    },
    edges: {}
  };
  const adapted = adaptGroupF({ model: modelDoc, layout: layoutDoc });
  assert.equal(adapted.model.vertices.find((v) => v.id === 'ep').boundaryOwner, 'comp');
  assert.equal(adapted.model.vertices.find((v) => v.id === 'xp').boundaryOwner, 'comp');
  const out = render(adapted.model, adapted.layout);
  assert.match(out.svg, />H<\/text>/);
  assert.match(out.svg, /data-kind="terminate"/);
  assert.throws(() => adaptGroupF({ model: modelDoc, layout: { ...layoutDoc, modelId: 'other' } }), /modelId/);
});

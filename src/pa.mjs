// Limited, explicitly provisional PA adapter. C is an externally supplied continuation.
export function tokenize(source) {
  const tokens=[]; let pos=0;
  while(pos<source.length) {
    const m=/^(?:\s+|[A-Za-z_][A-Za-z0-9_]*|>>|[.(),\[\]:]|0|◉|©)/u.exec(source.slice(pos));
    if(!m) throw Error(`Lexer: unsupported character at ${pos+1}: ${source[pos]}`);
    if(!/^\s+$/.test(m[0])) tokens.push({value:m[0],pos}); pos+=m[0].length;
  }
  return [...tokens,{value:'<EOF>',pos}];
}
export function parse(source) {
  const ts=tokenize(source); let k=0; const peek=()=>ts[k].value;
  const take=(v)=>{if(peek()!==v) throw Error(`Parser: expected ${v} at ${ts[k].pos+1}, got ${peek()}`);return ts[k++];};
  const fail=()=>{throw Error(`Parser: unsupported or incomplete construct ${peek()} at ${ts[k].pos+1}; prototype accepts i . s, alt, grouping and C only`);};
  function s(){const t=ts[k]; if(peek()==='('){k++; const a=expr();take(')');return a;}
    if(peek()==='C'){k++;return {kind:'continuation',pos:t.pos};}
    if(/^i[0-9]+$/.test(peek())){k++;take('.');return {kind:'prefix',interaction:t.value,next:s(),pos:t.pos};} return fail();}
  function expr(){const items=[s()];while(peek()==='alt'){k++;items.push(s());}return items.length===1?items[0]:{kind:'alt',children:items,pos:items[0].pos};}
  const result=expr(); if(peek()!=='<EOF>') fail();return result;
}
export function build(ast, metadata) {
  if(!metadata || typeof metadata!=='object' || !metadata.continuation || typeof metadata.continuation!=='object') throw Error('Model: explicit continuation object required (C semantics outside this adapter)');
  const model={vertices:[],regions:[],transitions:[]};let n=0,e=0;
  const add=(props={})=>{const id=`v${++n}`;model.vertices.push({id,kind:'simple',...props});return id;};
  const end=add(typeof metadata.continuation.name==='string'?{name:metadata.continuation.name}:{});
  function emit(a,from){if(a.kind==='continuation') throw Error('Model: bare C alternative or root not supported');
    if(a.kind==='alt'){a.children.forEach(c=>emit(c,from));return;}
    if(a.kind!=='prefix') throw Error('Model: unsupported AST');
    if(!Object.hasOwn(metadata.interactions??{},a.interaction)) throw Error(`Model: missing interaction metadata for ${a.interaction} at ${a.pos+1}`);
    const label=metadata.interactions[a.interaction];
    if(!label||typeof label!=='object'||Array.isArray(label)||!['trigger','guard','effect'].every(k=>!Object.hasOwn(label,k)||typeof label[k]==='string')) throw Error(`Model: invalid label for ${a.interaction}`);
    const to=a.next.kind==='continuation'?end:add();
    model.transitions.push({id:`t${++e}`,source:from,target:to,label});
    if(to!==end)emit(a.next,to);
  }
  const start=add();emit(ast,start);return {model,layout:previewLayout(model,start,end)};
}
// Small acyclic deterministic preview only; not an optimal layout engine.
function previewLayout(model,start,end){
  const depth=new Map([[start,0]]);for(let i=0;i<model.vertices.length;i++)for(const t of model.transitions)if(depth.has(t.source))depth.set(t.target,Math.max(depth.get(t.target)??0,depth.get(t.source)+1));
  const columns=new Map();for(const v of model.vertices){const d=depth.get(v.id);if(!columns.has(d))columns.set(d,[]);columns.get(d).push(v.id);}
  const vertices={},transitions={};let maxY=0,maxX=0;
  for(const [d,ids] of columns) ids.forEach((id,i)=>{const x=50+d*365,y=85+i*155;vertices[id]={x,y,width:145,height:56};maxY=Math.max(maxY,y+56);maxX=Math.max(maxX,x+145);});
  const pairs=new Map();for(const t of model.transitions){const key=t.source+':'+t.target;const siblings=pairs.get(key)??[];siblings.push(t.id);pairs.set(key,siblings);}
  for(const t of model.transitions){const s=vertices[t.source],a=vertices[t.target],siblings=pairs.get(t.source+':'+t.target),offset=(siblings.indexOf(t.id)-(siblings.length-1)/2)*32; const x1=s.x+s.width,y1=s.y+s.height/2+offset*.22,x2=a.x,y2=a.y+a.height/2+offset*.22,mid=(x1+x2)/2;
    transitions[t.id]={path:`M ${x1} ${y1} C ${mid} ${y1+offset*2}, ${mid} ${y2+offset*2}, ${x2} ${y2}`,labelX:mid,labelY:(y1+y2)/2+offset*1.5+(offset>0?12:-12)};}
  return {width:maxX+55,height:Math.max(220,maxY+90),vertices,regions:{},transitions};
}

// Syntax inspection only. Provisional lexical subset; never infers UML semantics.
export function inspectPA(source) {
  const tokens=[]; let pos=0;
  while(pos<source.length){
    const m=/^(?:\s+|"(?:[^"\\\r\n]|\\["\\])*"|[A-Za-z_][A-Za-z0-9_]*|>>|[.(),\[\]:]|0|◉|©)/u.exec(source.slice(pos));
    if(!m)throw Error(`Syntax: unsupported lexeme at ${pos+1}`);
    if(!/^\s+$/.test(m[0]))tokens.push({value:m[0],start:pos,end:pos+m[0].length});pos+=m[0].length;
  }
  tokens.push({value:'<EOF>',start:pos,end:pos});let k=0;
  const peek=()=>tokens[k].value;
  const fail=message=>{throw Error(`Syntax: ${message} at ${tokens[k].start+1} (${peek()})`);};
  const take=v=>{if(peek()!==v)fail(`expected ${v}`);return tokens[k++];};
  const node=(kind,start,fields={})=>({kind,span:[start,tokens[k-1].end],...fields});
  const chains=new Set(['alt','par','>>']);
  const atoms=new Set(['0','◉','C','©']);
  const single=new Set(['initial','shallowH','deepH','join','entryP','exitP']);
  function expression(){const start=tokens[k].start;const children=[state()];const op=peek();if(!chains.has(op))return children[0];while(peek()===op){k++;if(peek()==='[')fail('guarded alt requires confirmed condition grammar (O08/O12)');children.push(state());}if(chains.has(peek()))fail('mixed operators require explicit parentheses');return node('chain',start,{operator:op,children});}
  function name(){if(!peek().startsWith('"'))fail('expected quoted name');return tokens[k++].value;}
  function state(){const start=tokens[k].start;const v=peek();
    if(atoms.has(v)){k++;return node('literal',start,{value:v});}
    if(v==='('){k++;const names=[];if(peek()==='['){k++;if(peek()!==']'){names.push(name());while(peek()===','){k++;names.push(name());}}take(']');take(':');}const child=expression();take(')');return node('group',start,{names,child});}
    if(v==='pseudo'){k++;take('(');const type=peek();if(!single.has(type)&&!['terminate','choice','junction','fork'].includes(type))fail('unknown pseudostate');k++;const children=[];if(peek()===':'){if(type==='terminate')fail('terminate takes no continuation');k++;children.push(expression());while(peek()===','){if(single.has(type))fail('only one continuation allowed');k++;children.push(expression());}}if(['choice','junction','fork'].includes(type)&&children.length<(type==='fork'?2:1))fail(`missing ${type} branches`);take(')');return node('pseudo',start,{type,children});}
    if(v==='ref'){k++;if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(peek()))fail('expected provisional reference identifier');const reference=tokens[k++].value;return node('ref',start,{reference});}
    if(v==='raise'){k++;take('[');const event=name();take(']');return node('raise',start,{event});}
    if(['entry','exit','do'].includes(v)){k++;take('(');let action;if(/^i\d+$/.test(peek())&&tokens[k+1].value===':'){action=node('interaction',tokens[k].start,{value:tokens[k++].value});}else action=expression();take(':');const next=expression();take(')');return node('behavior',start,{type:v,action,next});}
    if(/^i\d+$/.test(v)){const interactions=[tokens[k++].value];while(peek()==='seq'){k++;if(!/^i\d+$/.test(peek()))fail('expected provisional interaction identifier');interactions.push(tokens[k++].value);}const operator=peek();if(!['.','strict'].includes(operator))fail('expected . or strict');k++;const next=state();return node('prefix',start,{interactions,operator,next});}
    return fail('unsupported construct or incomplete expression (O12)');
  }
  const ast=expression();take('<EOF>');return ast;
}

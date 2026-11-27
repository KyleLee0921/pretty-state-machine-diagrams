// Optional inspection of explicit models. Warnings are not a UML conformance proof.
import {formatLabel} from './renderer.mjs';
const estimate=s=>Array.from(s??'').reduce((n,c)=>n+(/[\u0000-\u007f]/.test(c)?7:14),0);
export function audit(model,layout){
 const vertices=model?.vertices??[],regions=model?.regions??[],edges=model?.transitions??[],geo=layout?.vertices??{},tgeo=layout?.transitions??{},d=[],vs=new Map(vertices.map(v=>[v.id,v]));
 const warn=(v,m)=>d.push(`Review ${v.id}: ${m}`);
 for(const v of vertices){const ins=edges.filter(t=>t.target===v.id),outs=edges.filter(t=>t.source===v.id),g=geo[v.id];
  if(v.kind==='initial'){if(ins.length||outs.length!==1)warn(v,'initial expects no incoming and one outgoing transition');if(outs.some(t=>t.label?.trigger||t.label?.guard))warn(v,'initial outgoing transition has trigger/guard');}
  if(['final','terminate'].includes(v.kind)&&outs.length)warn(v,'terminal symbol has outgoing transitions');
  if(v.kind==='fork'&&(ins.length!==1||outs.length<2))warn(v,'fork expects one incoming and multiple outgoing');
  if(v.kind==='join'&&(ins.length<2||outs.length!==1))warn(v,'join expects multiple incoming and one outgoing');
  if(['choice','junction'].includes(v.kind)&&(!ins.length||!outs.length))warn(v,'branch pseudostate missing incoming/outgoing connection');
  if(['entryP','exitP'].includes(v.kind)&&!v.boundaryOwner)warn(v,'boundary ownership not supplied');
  if(v.kind==='composite'&&!regions.some(r=>r.parent===v.id))warn(v,'composite has no supplied region');
  if(!g||typeof g.width!=='number')warn(v,'missing vertex geometry');
  else if(['simple','composite','submachine'].includes(v.kind)&&estimate(v.name)+(v.submachine?estimate(v.submachine)+12:0)>g.width-16)warn(v,'name/reference may exceed available width');
 }
 for(const r of regions){const members=vertices.filter(v=>v.region===r.id);if(members.filter(v=>v.kind==='initial').length>1)warn(r,'multiple initial pseudostates in one region');}
 for(const t of edges){const g=tgeo[t.id],l=formatLabel(t.label);
  if(!g)warn(t,'missing transition geometry');
  else{if(l&&typeof g.labelX==='number'&&typeof g.labelY==='number'&&typeof layout?.width==='number'&&typeof layout?.height==='number'&&(g.labelX-estimate(l)/2<0||g.labelX+estimate(l)/2>layout.width||g.labelY<8||g.labelY>layout.height-8))warn(t,'label may exceed canvas');if(typeof g.path==='string'&&edges.some(e=>e.id!==t.id&&tgeo[e.id]?.path===g.path))warn(t,'identical transition geometry; routes may overlap');}
  if(!vs.has(t.source)||!vs.has(t.target))warn(t,'missing endpoint');
 }
 return [...new Set(d)];
}

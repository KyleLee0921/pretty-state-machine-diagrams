export const paExample='i1 . ((i2 . C) alt (i3 . C))';
export const metadataExample={continuation:{name:'Ready'},interactions:{i1:{trigger:'start'},i2:{trigger:'success',guard:'ready',effect:'record()'},i3:{trigger:'retry'}}};
export function orthogonalExample(){
 const model={vertices:[],regions:[],transitions:[]},layout={width:950,height:555,vertices:{},regions:{},transitions:{}};
 const v=(id,kind,x,y,width,height,props={})=>{model.vertices.push({id,kind,...props});layout.vertices[id]={x,y,width,height};};
 const t=(id,source,target,path,label={},labelX=0,labelY=0)=>{model.transitions.push({id,source,target,label});layout.transitions[id]={path,labelX,labelY};};
 v('initial','initial',30,91,18,18);v('operating','composite',125,45,650,435,{name:'Operating'});v('final','final',855,90,24,24);
 model.regions.push({id:'motor',parent:'operating'},{id:'monitor',parent:'operating',name:'Monitoring'});
 layout.regions.motor={x:126,y:78,width:648,height:190};layout.regions.monitor={x:126,y:268,width:648,height:211,separator:{x1:125,y1:268,x2:775,y2:268,gapStart:260,gapEnd:390,labelX:450,labelY:268}};
 v('motorInitial','initial',150,148,14,14,{region:'motor'});v('active','simple',205,113,180,104,{region:'motor',name:'Active',behaviors:['entry / initialize()','do / work()','exit / stop()']});v('choice','choice',450,145,30,30,{region:'motor'});v('running','simple',580,113,150,55,{region:'motor',name:'Running'});v('unnamed','simple',580,190,150,55,{region:'motor'});
 v('monInitial','initial',150,343,14,14,{region:'monitor'});v('watch','simple',205,320,150,60,{region:'monitor',name:'Watch'});v('nested','composite',430,300,300,145,{region:'monitor',name:'Diagnostics'});model.regions.push({id:'nestedRegion',parent:'nested'});layout.regions.nestedRegion={x:431,y:333,width:298,height:111};v('check','simple',490,357,175,55,{region:'nestedRegion',name:'Check'});
 t('start','initial','operating','M 48 100 L 125 100',{trigger:'start'},85,86);t('end','operating','final','M 775 102 L 855 102',{trigger:'stop'},815,89);
 t('m0','motorInitial','active','M 164 155 L 205 155');t('m1','active','choice','M 385 160 L 450 160',{trigger:'done'},417,143);t('m2','choice','running','M 480 160 L 520 160 L 520 140 L 580 140',{guard:'ready'},545,126);t('m3','choice','unnamed','M 465 175 L 465 218 L 580 218',{guard:'else'},523,203);
 t('w0','monInitial','watch','M 164 350 L 205 350');t('w1','watch','nested','M 355 350 L 430 350',{trigger:'check'},392,335);t('self','check','check','M 600 412 C 600 441, 550 441, 550 412',{trigger:'retry'},635,428);
 return {model,layout};}
export function symbolsExample(){const kinds=['initial','final','terminate','choice','junction','shallowH','deepH','fork','join','entryP','exitP','submachine'];const model={vertices:[],regions:[],transitions:[]},layout={width:800,height:370,vertices:{},regions:{},transitions:{}};for(const [i,kind] of kinds.entries()){const x=55+i%4*190,y=30+Math.floor(i/4)*115,id=`symbol-${kind}`;const [width,height]=kind==='submachine'?[150,56]:['fork','join'].includes(kind)?[86,8]:kind==='junction'?[10,10]:[30,30];model.vertices.push({id,kind,...(kind==='submachine'?{name:'Controller',submachine:'Control'}:{})});layout.vertices[id]={x:x+(150-width)/2,y:y+(60-height)/2,width,height};}return {model,layout};}

// Explicit model + layout fixture; not a PA semantic mapping.
export function boundaryExample(){
 const model={vertices:[],regions:[{id:'inside',parent:'controller'}],transitions:[]},layout={width:900,height:330,vertices:{},regions:{inside:{x:261,y:83,width:398,height:188}},transitions:{}};
 const v=(id,kind,x,y,width,height,props={})=>{model.vertices.push({id,kind,...props});layout.vertices[id]={x,y,width,height};};
 const t=(id,source,target,path,label={},labelX=0,labelY=0)=>{model.transitions.push({id,source,target,label});layout.transitions[id]={path,labelX,labelY};};
 v('begin','initial',35,153,18,18);v('idle','simple',85,135,115,54,{name:'Idle'});
 v('controller','composite',260,50,400,222,{name:'Controller'});
 v('enter','entryP',250,152,20,20,{boundaryOwner:'controller'});v('leave','exitP',650,152,20,20,{boundaryOwner:'controller'});
 v('process','simple',325,107,250,132,{region:'inside',name:'Processing',behaviors:['entry / initialize()','do / work()','exit / cleanUp()'],internalTransitions:[{trigger:'refresh',effect:'update()'}]});
 v('complete','final',790,150,24,24);
 t('a','begin','idle','M 53 162 L 85 162');t('b','idle','enter','M 200 162 L 250 162',{trigger:'start'},225,147);
 t('c','enter','process','M 270 162 L 325 162');t('d','process','leave','M 575 162 L 650 162',{trigger:'done'},612,146);
 t('e','leave','complete','M 670 162 L 790 162',{trigger:'finish'},730,147);
 return {model,layout};
}
export function parallelExample(){
 const model={vertices:[],regions:[{id:'upper',parent:'parallel'},{id:'lower',parent:'parallel',name:'Monitoring'}],transitions:[]},layout={width:900,height:370,vertices:{},regions:{upper:{x:241,y:78,width:418,height:117},lower:{x:241,y:195,width:418,height:139,separator:{x1:240,y1:195,x2:660,y2:195,gapStart:152,gapEnd:268,labelX:450,labelY:195}}},transitions:{}};
 const v=(id,kind,x,y,width,height,props={})=>{model.vertices.push({id,kind,...props});layout.vertices[id]={x,y,width,height};};
 const t=(id,source,target,path,label={},labelX=0,labelY=0)=>{model.transitions.push({id,source,target,label});layout.transitions[id]={path,labelX,labelY};};
 v('start','initial',35,176,18,18);v('split','fork',145,105,8,160);v('parallel','composite',240,45,420,290,{name:'Operating'});
 v('motor','simple',365,112,170,56,{region:'upper',name:'Motor'});v('monitor','simple',365,247,170,56,{region:'lower',name:'Monitor'});
 v('combine','join',745,105,8,200);v('end','final',835,173,24,24);
 t('startSplit','start','split','M 53 185 L 145 185');t('splitMotor','split','motor','M 153 140 L 365 140');t('splitMonitor','split','monitor','M 153 250 L 300 250 L 300 275 L 365 275');
 t('motorJoin','motor','combine','M 535 140 L 745 140');t('monitorJoin','monitor','combine','M 535 275 L 745 275');t('finish','combine','end','M 753 185 L 835 185');
 return {model,layout};
}

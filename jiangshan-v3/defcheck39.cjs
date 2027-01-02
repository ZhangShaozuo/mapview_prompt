// Inspect the packed scripts. Reachability here is a conservative terrain
// screen, not a claim that a human could never climb or ford a particular site.
const fs=require('fs'),src=fs.readFileSync(process.argv[2]||'evidence/v39/three/三道整肃试游.html','utf8');
const js=Array.from(src.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
const result=new Function(js.slice(0,8).join('\n')+'\nreturn ('+check.toString()+')()')();
result.sha=require('crypto').createHash('sha256').update(src).digest('hex');
fs.writeFileSync('evidence/v39/three/ground.json',JSON.stringify(result,null,1));
console.log(result.reaches.map(t=>[t.name,t.passage,t.easy,t.steep,t.path?.length]),result.bad);
function check(){
 const bad=[],reaches=[],returns=[],walk=[];
 const list=log39.passes;
 for(const t of list){
  const {name,x,z,a,reach,ends}=t;
  // One twelfth of a world unit. Try 8 neighbours. Check cross slope as
  // well as forward slope, to avoid travelling sideways on a sheer cliff.
  const s=12,m=name==='潼关'?86:40,w=m*2+1,n=w*w;
  const cells=[];
  for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
   const u=i/s,v=j/s,X=x+u*cos(a)-v*sin(a),Z=z+u*sin(a)+v*cos(a);
   const h=ground(X,Z),steep=hypot(ground(X+.093,Z)-ground(X-.093,Z),ground(X,Z+.093)-ground(X,Z-.093))/.186;
   const dry=h>head(X,Z)+.007&&sample(water,X,Z)>.052;
   const block=abs(v)<=.163&&u>=-ends[0][4]-.044&&u<=ends[1][4]+.044;
   cells.push({u,v,h,steep,dry,block})
  }
  const offset=(u,v)=>m+round(u*s)+(m+round(v*s))*w;
  const from=offset(0,-.917),to=offset(0,.917);
  function flood(shut,limit){
   const queue=[from],prev=new Int32Array(n).fill(-1);
   prev[from]=from;
   for(let i=0;i<queue.length;i++){
    const j=queue[i];
    if(j===to){
     const path=[];
     for(let k=j;k!==from;k=prev[k])path.push([cells[k].u,cells[k].v,cells[k].h]);
     return path
    }
    for(let k of [-w-1,-w,-w+1,-1,1,w-1,w,w+1]){
     const l=j+k,c=cells[l];
     if(!c||prev[l]>=0||abs(c.u-cells[j].u)>.09||!c.dry||c.steep>limit||c.block&&(shut||abs(c.u)>.165))continue;
     prev[l]=j;queue.push(l)
    }
   }
   return null
  }
  const bed=[];
  for(let i=-5;i<=5;i++)for(let k of [-.164,0,.164]){
   const u=x-sin(a)*i*.045+cos(a)*k,v=z+cos(a)*i*.045+sin(a)*k;
   bed.push(ground(u,v)-t.y)
  }
  const open=flood(false,.64),path=flood(true,.42),hard=flood(true,.64);
  reaches.push({name,floor:[min(...bed),max(...bed)],passage:!!open,easy:!!path,steep:!!hard,path:path||hard,angle:a,ends});
  if(path)bad.push(name+' easy bypass');
  if(!open)bad.push(name+' test endpoints blocked')
 }
 for(const c of circuits){
  const ports=c.ports.filter(Boolean);
  if(ports.length<2)bad.push(c.id+' gates');
  for(const [j,k] of c.edges.entries()){
   const edge=wallRecords[k];
   const next=wallRecords[c.edges[(j+1)%c.edges.length]][0];
   const [x,z]=edge.at(-1),gap=hypot(x-next[0],z-next[1]);
   const door=c.ports[(j+1)%c.edges.length],width=door?door.half*2:0;
   if(abs(width-gap)>.003)bad.push(c.id+' return '+j);
   returns.push({id:c.id,j,gap,width})
  }
 }
 for(const p of log39.portals){
  const {id,side,clearWidth,clearHeight,a,x,z,datum}=p;
  let gap=1,pitch=0;
  for(let j=-12;j<=12;j++)for(const lane of [-.164,0,.164]){
   const u=x+cos(a)*lane-sin(a)*j*.022,v=z+sin(a)*lane+cos(a)*j*.022;
   const y=floorAt(u,v);
   pitch=max(pitch,abs(y-datum));
   for(let k of [.08,.161,.23,.286])gap=min(gap,clearance([u,y+k,v]))
  }
  walk.push({id,side,gap,pitch,clearWidth,clearHeight});
  if(gap<.012||clearWidth<.328*1.2||clearHeight<.286*1.15||pitch>.043)bad.push([id,side,gap,pitch])
 }
 for(const {id,gap} of log39.stairs)if(gap<=0)bad.push(id+' stair overlaps');
 return {reaches,returns,walk,bad}
}

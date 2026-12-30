// Inspect the V3.5 southern corridor choices. This never overwrites the map.
// Git is used only to recover the sparse pre-V3.5 waypoints.
const {execFileSync}=require('node:child_process');
const prior=execFileSync('git',['show','28a4084:jiangshan-v3/south.js'],{encoding:'utf8'});
const start=Object.fromEntries(Array.from(prior.matchAll(/way\('([^']+)',[^,]+,(\[.*\])\);/g),m=>[m[1],m[2]]));
const source=require('./editions.cjs').source('south');
const candidate=source.replace(/way\('([^']+)',([^,]+),(\[.*\])\);/g,(line,key,width,points)=>{
 if(!start[key])return line;
 return line.replace(points,start[key])
});
const table=Function(candidate+'\n;return ('+search.toString()+')()')();
console.log(JSON.stringify(table,null,1));
function search(){
  // Least cost alignments in a corridor around the existing transport line.
  function surveyRoute(a,b){
   const x0=floor(min(a[0],b[0])-4),z0=floor(min(a[1],b[1])-4);
   const scale=4,w=ceil(max(a[0],b[0])+4-x0)*scale,h=ceil(max(a[1],b[1])+4-z0)*scale;
   const key=v=>round((v[0]-x0)*scale)+w*round((v[1]-z0)*scale);
   const start=key(a),end=key(b),prev=new Int32Array(w*h),d=new Float64Array(w*h).fill(Infinity),queue=[[0,start]];
   const atp=i=>i===start?a:i===end?b:[x0+i%w/scale,z0+floor(i/w)/scale];
   const dem=Array.from(d,(_,i)=>sample(natural,...atp(i)));
   const wet=Array.from(d,(_,i)=>sample(water,...atp(i)));
   d[start]=0;
   while(queue.length){
     const [cost,i]=queue.shift();
     if(i===end)break;
     if(cost>d[i])continue;
     for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
       const j=i+u+v*w;
       if(!u&&!v||abs(u)*abs(v)===4||j<0||j>=d.length||abs(i%w-j%w)>2)continue;
       const l=hypot(u,v)/scale,r=abs(dem[j]-dem[i])/l;
       let next=d[i]+l*(1+.47*r*r+34*max(0,r-.52)**2+max(0,.26-wet[j])*14);
       if(next>=d[j])continue;
       prev[j]=i;d[j]=next;
       let lo=0,hi=queue.length;while(lo<hi){const m=(lo+hi)>>1;if(queue[m][0]<next)lo=m+1;else hi=m}
       queue.splice(lo,0,[next,j])
     }
   }
   let out=[b];for(let node=end;node!==start;){
     node=prev[node];const p=atp(node);
     if(node!==start&&hypot(p[0]-a[0],p[1]-a[1])<.53)continue;
     if(node===start||hypot(p[0]-out.at(-1)[0],p[1]-out.at(-1)[1])>.64)out.push(p)
   }
   return out.reverse().slice(1)
  }
  const result={};
  for(const r of roads){
   if(!['东道','西道','安上','旄牛北','旄牛南','僰道','越岭','登高'].includes(r.name))continue;
   const pts=r.pts;let path=[pts[0]];
   for(let j=1;j<pts.length;j++){
    let p=pts[j-1],q=pts[j];
    const l=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(l*4);
    let y=sample(natural,...p),steep=0;
    for(let k=1;k<=n;k++){const x=mix(p[0],q[0],k/n),z=mix(p[1],q[1],k/n),b=sample(natural,x,z);if(sample(water,x,z)>.5)steep=max(steep,abs(b-y)*n/l);y=b}
    if(steep>1&&l>=1.65&&!(r.name==='登高'&&q[1]<35))path.push(...surveyRoute(p,q));
    else path.push(q)
   }
   result[r.name]=path
  }
  return result
}

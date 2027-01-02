// Bank toes follow the actual wet boundary, rather than a line of props.
// Save the scatter stream so a change in the stonework cannot move a village.
function weir39(){
 const oldSeed=seed,oldLayer=layer;seed=230404;layer='always';
 const result={stone:0,basket:[],tip:[],sill:[]};
 const colors=[0x817d6a,0x949078,0x747568,0x8b8877,0x989681,0x9e9481,0xa69b83];
 function cobble(x,z,r,h=.67){
  const y=fine39(x,z);
  if(y<head(x,z)-r*h-.04||y>head(x,z)+.25)return;
  base(x,y-r*h*.24,z,range(0,PI));
  const color=pick(colors),w=r*range(.66,.94),L=6;
  const p=(k,t)=>[r*cos(k*2*PI/L)*cos(t),r*h*sin(t),w*sin(k*2*PI/L)*cos(t)];
  for(let i=0;i<L;i++)for(const [a,b] of [[-.83,.16],[.16,.875],[.875,1.56]])
   quad(p(i,a),p(i,b),p(i+1,b),p(i+1,a),color,5.14);
  quad(p(0,1.56),p(4,1.56),p(3,1.56),p(2,1.56),color,5.14);
  result.stone++
 }
 function gabion(a,b,r){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
  if(len<.144||len>.49)return;
  const y=fine39(...a),h=fine39(...b);
  if(abs(y-h)>.042)return;
  let sink=.007;
  for(let i=0;i<=12;i++){
   const s=i/12;
   sink=max(sink,mix(y,h,s)-fine39(a[0]+s*dx,a[1]+s*dz)-.36*r)
  }
  if(sink>r*.48)return;
  base(a[0],y-sink,a[1],atan2(dz,dx));
  const p=(u,t,d=0)=>{
   const radius=(r+d)*(.78+.22*sin(u*PI)+.043*sin(3*t+u));
   return [u*len,(h-y)*u+radius*.89*sin(t),radius*cos(t)]
  };
  const N=10,L=7;
  for(let i=0;i<N;i++){
   const t=i*2*PI/N,q=t+2*PI/N;
   for(let j=0;j<L;j++){
    const u=j/L,v=(j+1)/L;
    quad(p(u,t),p(v,t),p(v,q),p(u,q),pick(colors),5.14);
    for(const side of [-1,1]){
     const l=t+side*j*.402,m=l+side*.402,d=.003+side*(j%2-.5)*.0012;
     quad(p(u,l,d),p(v,m,d),p(v,m+.094,d),p(u,l+.094,d),side>0?0xb19e67:0x94804d,1)
    }
   }
   for(const u of [.028,.51,.95])
    quad(p(u,t,.004),p(u+.028,t,.004),p(u+.028,q,.004),p(u,q,.004),0x877244,1);
   for(const u of [0,1])quad(p(u,t),[u*len,(h-y)*u,0],p(u,q),p(u,q),0x857d62,5.14)
  }
  result.basket.push({a,b,r,sink})
 }
 const spine=(s,t)=>[-47.8+.59*s-.807*t,53.1+.807*s+.59*t];
 for(let side of [-1,1]){
  const edge=[];
  for(let s=.68;s<4.69;s+=.038){
   let t=0;
   const dry=t=>{const p=spine(s,t);return fine39(...p)>head(...p)+.009};
   if(!dry(0))continue;
   while(abs(t)<.96&&dry(t))t+=side*.008;
   if(abs(t)>.9)continue;
   const p=spine(s,t);
   if(edge.length&&hypot(edge.at(-1)[0]-p[0],edge.at(-1)[1]-p[1])>.16)continue;
   edge.push(p);
   for(let j=0;j<2;j++)cobble(...spine(s+range(-.023,.023),t+side*range(-.088,.029)),range(.019,.048));
   if(rand()<.45)cobble(...spine(s,t-side*range(.035,.17)),range(.009,.031))
  }
  result.tip.push([edge[0],edge.at(-1),edge.length]);
  for(let j of [1,9,18,36,55,78])if(edge[j+8])gabion(edge[j],edge[j+8],range(.043,.057))
 }
 const cross=(u,v)=>[-44.73+.77*u-.638*v,56.97+.638*u+.77*v];
 for(let i=0;i<178;i++){
  const p=cross(range(-.424,.405),range(-.239,.236));
  if(fine39(...p)-head(...p)>.079)continue;
  cobble(...p,range(.014,.047),.51);
  result.sill.push(p)
 }
 for(const a of [-.316,-.027])gabion(cross(a,.142),cross(a+.266,.142),.033);
 for(let i=0;i<133;i++){
  const s=range(-.87,1.12),p=[-43.41+.662*s,57.45+.75*s],sign=i%2?1:-1;
  for(let u=.18;u<.68;u+=.013){
   const a=p[0]+.75*u*sign,b=p[1]-.662*u*sign;
   if(fine39(a,b)>head(a,b)-.009){
    cobble(a,b,range(.014,.054));break
   }
  }
 }
 seed=oldSeed;layer=oldLayer;
 return result
}
const works39=weir39();

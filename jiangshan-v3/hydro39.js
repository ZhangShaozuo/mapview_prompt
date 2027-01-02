// Local hydraulic design. The two main channels share a node only at
// the upstream fork. The transverse crest belongs to a separate reach.
const arc39=new Uint8Array(168*150*4);
const minSystem39={
 outer:[[-58,42,.37],[-49,52,.48],[-47.8,53.1,.605],[-47.37,54.34,.516],[-46.67,56.13,.534],[-45.29,57.96,.618],[-43.45,60.43,.562],[-41.34,63.2,.611],[-40.38,65.82,.634],[-39.38,69,.624],[-38,73,.77],[-37.9,79,.96],[-38,99,1.12]],
 inner:[[-47.8,53.1,.47],[-46.74,53.89,.435],[-45.71,54.83,.422],[-44.69,55.48,.471],[-44.08,56.43,.458],[-43.41,57.45,.26],[-42.49,58.57,.354],[-41.1,61.55,.332],[-39,64.4,.325],[-37.6,67.8,.322],[-37.12,71,.36],[-37.46,75,.324],[-36.55,77.16,.37],[-34,77.86,.41],[-31,78.13,.49],[-26,79.2,.5],[-18.48,82,.51]],
 spill:[[-44.08,56.43,.226],[-44.73,56.97,.319],[-45.29,57.96,.292]],
 north:[[-41.1,61.55,.213],[-38,62.5,.212],[-34.8,64.5,.206],[-32.6,66,.187],[-29.35,70,.21],[-28.6,76,.22],[-26,79.2,.22]],
 south:[[-37.6,67.8,.219],[-35,68.9,.21],[-32.25,70,.21],[-29.35,70,.21]],
 middle:[[-39,64.4,.211],[-36.6,65.2,.191],[-35,67.1,.187],[-35,68.9,.202]],
 drain:[[-32.25,70,.18],[-30.4,72.5,.17],[-30.1,75.6,.18],[-31,78.13,.19]],
 eastField:[[-38,62.5,.171],[-37.25,63.62,.161],[-36.05,64.45,.156],[-34.91,65.49,.157],[-34.89,66.17,.162],[-35,67.1,.166]],
 westField:[[-36.6,65.2,.156],[-36.76,66.32,.152],[-36.46,67.46,.162],[-35,68.9,.168]]
};
// Local gauge has a continuous downstream fall to the old zero datum.
// Outside the fan the original head function remains authoritative.
function stage39(x,z){
 return .0039*max(0,71-z)*ease(38,41,z)*ease(-63,-59,x)*ease(-24,-28,x)
}
// Extra samples cover only 8 x 9 world units. At the boundary the
// values exactly interpolate the unmodified coarse edge vertices.
const throat39={x:-49,z:52,w:8,h:9,k:5};
let throatBed39;
function fine39(x,z){
 const t=throat39,U=t.w*t.k*S,V=t.h*t.k*S;
 const u=(x-t.x)*t.k*S,v=(z-t.z)*t.k*S;
 if(!throatBed39||u<0||v<0||u>=U||v>=V)return sample(height,x,z);
 const a=floor(u),b=floor(v),i=b*(U+1)+a,dx=u-a,dz=v-b,r=throatBed39;
 return dx+dz<=1?r[i]*(1-dx-dz)+dx*r[i+1]+dz*r[i+U+1]:
   r[i+U+2]*(dx+dz-1)+(1-dz)*r[i+1]+(1-dx)*r[i+U+1]
}
function carve39(){
 const system=minSystem39;
 const oldHead=head;
 head=(x,z)=>oldHead(x,z)+stage39(x,z);
 const box=[-39,61,13.8,11.5];
 // Erase the abandoned trunk's influence only within the reconstruction area.
 const blend=(x,z)=>ease(50,51.75,z)*ease(72.5,70.79,z)*ease(-52,-50,x)*ease(-26.1,-28.1,x);
 const cells=new Map();
 area(...box,(i,u,v)=>{
  const x=u+box[0],z=v+box[1];
  if(blend(x,z)>0)cells.set(i,{x,z,d:8,spill:8})
 });
 const {x:X0,z:Z0,w,h,k}=throat39,R=k*S,U=w*R,V=h*R;
 const offset=(i,j)=>-1-i-j*(U+1);
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
  const x=X0+i/R,z=Z0+j/R;
  cells.set(offset(i,j),{x,z,d:8,spill:8,old:sample(height,x,z),w0:sample(water,x,z)})
 }
 let j=0;
 for(const [id,reach] of Object.entries(system)){
  rivers[j===0?11:13+j]=reach;
  let arc=0;
  curve(reach,.085,(a,b)=>{
   const length=hypot(b[0]-a[0],b[1]-a[1]);
   const consider=(i,r,t,u,v)=>{
    const c=cells.get(i);if(!c)return;
    const width=mix(a[2],b[2],t),m=r-width;
    if(id==='spill')c.spill=min(c.spill,m);
    if(m>=c.d)return;
    Object.assign(c,{d:m,width,u,v,id,arc:arc+t*length})
   };
   strip(a,b,max(a[2],b[2]),2.56,consider);
   const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
   const u=(a[0]-X0)*R,v=(a[1]-Z0)*R,L=1.23*R;
   for(let j=max(0,ceil(v-L));j<=min(V,v+L);j++)for(let i=max(0,ceil(u-L));i<=min(U,u+L);i++){
    const p=(i-u)/R,q=(j-v)/R,r=min(length,max(0,p*dx+q*dz));
    consider(offset(i,j),hypot(p-r*dx,q-r*dz),r/length,dx,dz)
   }
   arc+=length
  });
  j++
 }
 // Build one continuous spur, then excavate the intake through it. Both
 // shoulders use the same folded geologic surface and bedding perturbation.
 throatBed39=new Float32Array((U+1)*(V+1));
 let changed=0,maxDelta=0,depth=0;
 for(const [i,c] of cells){
  const {x,z,d,id,width,u,v,arc}=c,f=blend(x,z),old=c.old??height[i],w0=c.w0??water[i];
  const fan=hypot((x+45.4)*.79,z-55.6),spurZone=hypot(x+43.29,z-57.21);
  if(i>=0&&d>1.28&&w0>1.16&&fan>3.19&&spurZone>2.63)continue;
  const bed=head(x,z),q=.58*fb(x*.82,z*.88)+.42*n(x*3.26,z*3.26);
  const ridge=(x+43.41)*.69+(z-57.45)*.724,along=-(x+43.41)*.724+(z-57.45)*.69;
  const joint=.11*fb(x*3.2,z*2.85)+.067*q;
  const prominence=mix(1.26,.556,ease(-.57,.387,along));
  const rock=prominence*ease(1.38,.182,abs(ridge+.061*along+.141*q+joint))*ease(1.567,.542,along+joint)*ease(-3.47,-.522,along)
    +.156*ease(.77,.08,hypot(ridge-.36,along-.68)+joint)
    +.94*ease(2.31,.016,hypot(x+42.16,z-56.01));
  const arable=.248+.064*fb(x,z)+.021*n(x*3,z*3);
  let relief=mix(old,arable,ease(1.19,.238,w0));
  const under=arable+rock*(1+.24*q+.073*sin(12*ridge+1.83*q+5*along)+.061*n(x*6,z*6));
  relief=mix(relief,under,ease(2.54,1.11,spurZone));
  // The inside of the fork has a long tapered crest, a broad heel and
  // rough shoulders. The channel banks are cut after building this core.
  const line=(x+47.8)*.59+(z-53.1)*.807;
  const cross=-(x+47.8)*.807+(z-53.1)*.59;
  if(line>.0&&line<4.95&&abs(cross)<1.52){
   const top=.109+.083*ease(.55,2.6,line)+.022*q;
   relief=mix(relief,bed+top,ease(1.48,.68,abs(cross))*ease(4.95,4.39,line))
  }
  const isField=id==='westField'||id==='eastField';
  const baseDepth=id==='outer'?.263:id==='inner'?.196:isField?.105:.133;
  const bank=max(.084,bed+.093)+q*.038;
  let y=relief;
  if(d<.62){
   const toe=d+.044*fb(3.31*x,3.51*z)+.019*n(9*x,9*z);
   const wet=bed-baseDepth*(.93+.18*q)*ease(.055,-width*.895,toe);
   const shore=mix(wet,bank,ease(-.077,.162,toe));
   y=mix(shore,relief,ease(.024,.424+.119*ease(0,.31,rock)+joint,toe));
   if(rock>.22)depth=max(depth,under-y)
  }
  // A broad transverse sill on the spill channel, NOT across either river.
  if(c.spill<.14){
   const t=(z-56.97)*.77-(x+44.73)*.638;
   const sill=bed+.014+.003*n(x*8,z*8);
   y=mix(y,max(y,sill),ease(.363,.112,abs(t)))
  }
  if(i<0){
   const fade=ease(0,.42,min(x-X0,X0+w-x,z-Z0,Z0+h-z))*ease(.78,.485,d);
   const grain=(.011+.046*min(1,rock))*fb(x*8,z*8)*ease(.02,.13,d);
   throatBed39[-i-1]=mix(sample(height,x,z),y+grain,fade);
   continue
  }
  if(id&&d<.28&&z<70.9)fields[4*i+3]=0;
  if(d>0&&road[i]<.16&&rock<.1)y=mix(y,max(y,old),ease(.14,.03,road[i])*ease(0,.16,d));
  height[i]=mix(old,y,f);
  water[i]=mix(w0,d,f);
  hydro[4*i]=round(255*sat(.5+water[i]/12));
  if(id&&f>.45&&d<1){
   const speed=id==='outer'?.98:id==='inner'?.81:id==='spill'?.89:isField?.297:.47;
   hydro[4*i+1]=round(127.5*(1+speed*u));hydro[4*i+2]=round(127.5*(1+speed*v));
   hydro[4*i+3]=id==='outer'?11:isField?33:17;
   const q=4*(round((x+53)*S)+168*round((z-49)*S));
   arc39[q]=round(127.5*(1+cos(arc*5.26)));
   arc39[q+1]=round(127.5*(1+sin(arc*5.26)));
   arc39[q+2]=round(255*speed);arc39[q+3]=id==='spill'?255:0
  }
  if(abs(height[i]-old)>1e-6){changed++;maxDelta=max(maxDelta,abs(height[i]-old))}
 }
 // Cut each small inlet into the same height field as its supply ditch.
 // Contour bunds keep the flooded plots off the higher dry strips.
 const paddies=[];
 for(const [x,z,side,rx,rz,turn] of [[-37.41,66.34,-1,.275,.375,.29],[-34.126,66.295,1,.39,.336,.131]]){
  const inlet=side<0?[-36.76,66.32]:[-34.89,66.17],cells=[];
  area(x,z,1.14,1,(i,u,v)=>{
   const X=x+u,Z=z+v;
   if(road[i]<.18||pad[i]<.25)return;
   const am=u+turn*v+.056*fb(X*2,Z*2),bm=v-.15*u;
   const edge=max(abs(am)-rx,abs(bm)-rz);
   const throat=max(abs(v-(side>0?.16:-.04)*u)-.128,-side*u-.819,side*u+.16);
   const m=min(edge,throat);
   if(m>.3||water[i]<-.035)return;
   const level=head(X,Z),f=ease(.308,.078,m);
   const h=level+mix(-.036,.113,ease(-.034,.098,m))+.006*n(X*5,Z*5);
   height[i]=mix(height[i],h,f);
   water[i]=min(water[i],m);
   if(m<0&&edge<=throat)arc39[4*(round((X+53)*S)+168*round((Z-49)*S))+2]=17;
   const k=i*4;
   if(m<.14){
    fields[k+3]=0;
    hydro[k]=round(255*sat(.5+water[i]/12));hydro[k+1]=127+side*15;hydro[k+2]=132;hydro[k+3]=57
   }
   cells.push(i)
  });
  paddies.push({x,z,inlet,size:cells.length})
 }
 return {changed,maxDelta,depth,paddies}
}

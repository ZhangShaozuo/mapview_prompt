// Stringers and rails are sloped prisms. Pile feet use the riverbed, not
// the water plane. Do not stretch a boat across the mouth of a ferry.
function beam39(a,b,w,h,color,kind=6.12){
 const [x,y,z]=a,[u,v,t]=b;
 const l=hypot(u-x,t-z)||1,dx=(t-z)*w*.5/l,dz=(x-u)*w*.5/l;
 const end=([X,Y,Z])=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,j])=>[X+s*dx,Y+j*h*.5,Z+s*dz]);
 const p=end(a),q=end(b);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(p[i],q[i],q[j],p[j],color,kind)}
 quad(...p,color,kind);quad(...q.reverse(),color,kind)
}
function bridge(p,q,w,trestle=false){
 const dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz),a=atan2(dz,dx);
 const width=w*2.6+.038,steps=ceil(len/.087),bays=ceil(steps/5);
 base((p[0]+q[0])/2,0,(p[1]+q[1])/2,a);
 const y0=p[1]===-13?head(...p)+.357:ground(...p),y1=ground(...q);
 const y=t=>mix(y0,y1,t)+(trestle?.035:p[1]>76?.118:.18)*sin(t*PI);
 const x=t=>len*(t-.5);
 for(let j=0;j<steps;j++){
  const l=j/steps,r=(j+1)/steps;
  beam39([x(l),y(l)-.011,0],[x(r),y(r)-.011,0],width,.038,[0xa8916d,0x968367,0xaa9679,0x998165,0xae9979][j%5])
 }
 for(let i=0;i<=bays;i++){
  const l=i/bays,r=(i+1)/bays,cap=y(l)-.079;
  for(let s of [-1,1]){
   const u=width*s*.381,v=width*s*.469;
   const foot=ground(mix(p[0],q[0],l)-sin(a)*u,mix(p[1],q[1],l)+cos(a)*u)-.099;
   box(x(l),foot,u,.047,max(.039,cap-foot),.046,0x897457,6.21);
   if(!trestle)box(x(l),cap,v,.031,.196,.03,0x866b50,6.21);
   if(i===bays)continue;
   beam39([x(l),y(l)-.049,u],[x(r),y(r)-.049,u],.053,.058,0x846b4f);
   if(!trestle)beam39([x(l),y(l)+.092,v],[x(r),y(r)+.092,v],.022,.024,0xa08a67)
  }
  box(x(l),cap-.024,0,.071,.042,width+.034,0x866f54,6.12);
  for(const s of [-1,1])box(x(l),cap-.015,s*width*.507,.024,.032,.014,0xb29a77,6.21)
 }
}
function boat(x,z,turn,l,level=0){
 base(x,level,z,turn);
 const ribs=[[-.48,.039,.131],[-.393,.093,.092],[-.263,.122,.082],[.09,.134,.077],[.261,.114,.09],[.412,.074,.117],[.523,.006,.184]];
 const p=(i,s,t)=>{const [u,w,h]=ribs[i];return [u*l,mix(-.072,h,t)*l,w*l*s*mix(.513,1,t)]};
 const boards=[0x695d4c,0x89745a,0x9b8766,0x75624c,0xac966e];
 for(let i=1;i<ribs.length;i++){
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    const a=j/5,b=(j+1)/5;
    quad(p(i-1,s,a),p(i,s,a),p(i,s,b),p(i-1,s,b),boards[j],6.12)
   }
   beam39(p(i-1,s,1),p(i,s,1),.019*l,.021*l,0x967c59)
  }
  quad(p(i-1,-1,.759),p(i-1,1,.759),p(i,1,.759),p(i,-1,.759),0x8b765a,6.12)
 }
 for(const i of [0,ribs.length-1])quad(p(i,-1,0),p(i,1,0),p(i,1,1),p(i,-1,1),0x7c684e,6.12);
 for(let i=-5;i<=4;i++)box(i*.056*l,.043*l,0,.054*l,.014*l,(.193-.002*i*i)*l,i%2?0xb19b75:0xa78e6b,6.12);
 const beam=(a,b,w,c)=>beam39(a.map(q=>q*l),b.map(q=>q*l),w*l,w*l,c);
 beam([-.41,.103,.072],[-.592,-.032,.142],.022,0x876e50);
 beam([-.532,.006,.118],[-.624,-.059,.156],.041,0x8e7755);
 for(const s of [-1,1])beam([-.148,.101,.105*s],[-.295,-.019,.327*s],.014,0xab9168);
 if(l<.8){
  for(const q of [-.212,0,.21])box(q*l,.074*l,0,.051*l,.018*l,.208*l,0x9e8763,6.12);
  return
 }
 box(.066*l,.043*l,0,.021*l,.622*l,.021*l,0x836c4e,6.21);
 const sail=(i,j)=>{const f=i/6,t=j/4;return [(.066+(t-.5)*(.398-.119*f))*l,(.205+.398*f)*l,(.013+.096*t*(1-t)+.034*sin(f*PI))*l]};
 for(let i=0;i<6;i++){
  for(let j=0;j<4;j++){
   const row=[sail(i,j),sail(i,j+1),sail(i+1,j+1),sail(i+1,j)];
   quad(...row,i%2?0xc1b38d:0xcbbd9b,5);quad(...row.reverse(),0xb9ab89,5)
  }
  if(i%2===0)beam39(sail(i,0),sail(i,4),.014*l,.011*l,0x987d59)
 }
 beam39(sail(6,0),sail(6,4),.013*l,.013*l,0xa28d68)
}

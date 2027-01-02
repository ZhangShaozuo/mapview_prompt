function ascent39(x,z,y,a,gate){
 const floor=(u,v)=>ground(x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v)-y;
 const options=[];
 for(const side of [-1,1])for(const sign of [-1,1]){
  const u=side*.326,run=.384,v=sign*(gate.d*.5+run),low=floor(u,v);
  let loss=abs(low);
  for(let j=1;j<=10;j++)loss+=max(0,floor(u,sign*(gate.d*.5+run*j/10))-mix(gate.H,low,j/10));
  options.push({u,v,sign,run,low,loss:loss+(sign===1?.025:0)})
 }
 const step=options.sort((a,b)=>a.loss-b.loss)[0];
 base(x,y,z,a);
 for(let j=0;j<10;j++){
  const {u,sign,run,low}=step,v=sign*(gate.d*.5+run*(j+.5)/10);
  const h=mix(gate.H+.036,low,j/10);
  box(u,h-.038,v,.111,.038,run*.101,0x98816a,5.31);
  for(const s of [-1,1])box(u+s*.043,h-.079,v,.019,.047,.041,0x806348,6.12);
  if(j%4===0)box(u,floor(u,v)-.078,v,.08,max(.048,h-floor(u,v)+.05),.041,0x856648,6.21)
 }
 return step
}

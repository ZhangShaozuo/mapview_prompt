// Southern mouth of the gully. The wall circuit is the archaeological
// guard station. A separate traffic control at the pinch is conjectural.
function jilu39(){
 const X=-55.36,Z=-26.64,b=.578,top=.762,clay=0x988b73;
 const level=ground(X,Z);
 const p=(x,z)=>[X+x,Z+z,top];
 const approach=[[X,Z+b],[X,Z+1.12],[X+.424,Z+1.39],[X+1.292,Z+1.351],[X+2.41,Z+1.11]];
 const course=(x,z,u,v)=>{
  const count=ceil(hypot(x-u,z-v)/.093);
  const line=Array.from({length:count+1},(_,i)=>p(mix(x,u,i/count),mix(z,v,i/count)));
  battered(line,.136,0,clay,true);
  for(let j=1;j<count;j+=2){
   const [a,c]=line[j],angle=atan2(v-z,u-x);
   base(a,top,c,angle);box(0,0,-.054,.091,.068,.025,clay,3.25)
  }
 };
 block37('鸡鹿塞石障',()=>{
  course(-b,-b,b,-b);course(b,-b,b,b);course(b,b,.383,b);
  course(-.383,b,-b,b);course(-b,b,-b,-b);
  const spec=gateTypes39.剑阁.slice();spec[4]=clay;
  gate39('剑阁',X,Z+b,0,top-spec[0],shut39,0,spec);
  for(const s of [-1,1])for(const t of [-1,1]){
   const x=X+s*b,z=Z+t*b,y=ground(x,z);
   base(x,y-.173,z);box(0,0,0,.276,top-y+.189,.27,clay,3.25);
   box(.098*s,top-y+.189,0,.026,.06,.217,clay,3.25);
   box(0,top-y+.189,.098*t,.217,.06,.026,clay,3.25)
  }
  // Stone stair against the inner west face. A low turn at the south
  // leads from the cart lane into the court.
  for(let j=0;j<12;j++){
   const z=Z+.37-.055*j,x=X-.381,y=ground(x,z);
   base(x,y-.063,z);
   box(0,0,0,.136,top-y+.063-(top-level)*j/12,.056,0x9b9077,5.31)
  }
  base(X-.453,top-.056,Z+.358);box(0,0,0,.278,.056,.144,0x958770,5.31);
  const hut=district37('鸡鹿塞石障',X,Z);
  hut.room(.085,-.298,.542,.168,.148,'barrack');
  hut.stack(.262,.004,2);
  const turn=[[-.415,.72],[-.415,1.053],[-.279,1.286],[.04,1.37],[.358,1.368]];
  const row=turn.map(([x,z])=>[X+x,Z+z,ground(X+x,Z+z)+.211]);
  battered(row,.093,0,clay,true)
 });
 for(let j=1;j<approach.length;j++){
  const a=approach[j-1],c=approach[j];
  strip(a,c,.115,.098,(i,d)=>{
   maps[i*4+1]=max(maps[i*4+1],round(255*ease(.147,.04,d)));
   fields[i*4+3]=0;
  })
 }
}
function jiluBench39(){
 area(-55.36,-26.64,1.26,1.26,(i,u,v)=>{
  const f=ease(1.173,.61,max(abs(u),abs(v)));
  if(!f||road[i]<.142)return;
  height[i]=mix(height[i],.329+.013*fb(u*3,v*3),f);
  if(f>.48){fields[4*i+3]=0;pad[i]=0}
 })
}

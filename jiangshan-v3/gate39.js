// Local +z faces OUT. The wall walk and landing have the same datum.
// Widths refer to the throat before linings. Dimensions are game units.
const gateTypes39={
 南郑:[.451,.269,.464,'hall',0xb49c76,0x81503a],
 汉城:[.407,.261,.414,'deck',0xa5916f,0x77583d],
 滇池县:[.419,.261,.426,'gallery',0xb4976c,0x886648],
 江陵:[.453,.265,.481,'port',0xa99774,0x73573e],
 洛阳:[.501,.304,.521,'imperial',0xb6a37c,0x854637],
 剑阁:[.433,.261,.466,'stone',0x96917e,0x73593f],
 祁山堡:[.409,.261,.401,'deck',0xa99876,0x866b50],
 县门:[.413,.261,.401,'plain',0xb1a07c,0x83684b]
};
function gate39(id,x,z,a,y,closed=false,stair=1,spec=gateTypes39[id]){
 const [H,g,d,style,clay,woodgrain]=spec;
 const imperial=style==='imperial',pass=(style==='stone'||style==='guard'),port=style==='port';
 const hall=style==='hall'||imperial,open=style==='deck'||style==='stone'||style==='plain';
 const width=g+.137,beam=0x74553d,foot=0x918873,tile=port?0x535752:0x4b5050;
 const h=H-.059,axis=d*.5-.066,throat=g-.024;
 const pos=(u,v,b=0)=>base(x+cos(a)*u-sin(a)*v,y,z+sin(a)*u+cos(a)*v,a+b);
 pos(0,0);
 // A continuous timber sill, dressed corner stones and recessed jamb posts.
 box(0,-.035,axis,2*g+.08,.045,.052,0x968364,5.31);
 for(const s of [-1,1]){
  box(s*(g+.0685),-.105,0,.137,H+.094,d,clay,3.25);
  box(s*(g+.068),-.087,0,.162,.145,d+.025,foot,5.31);
  for(const t of [-1,1]){
   box(s*(g+.015),.043,t*(d/2+.003),.049,h-.024,.034,woodgrain,6.21);
   box(s*(g+.018),h-.036,t*(d/2+.012),.078,.035,.058,beam,6.21);
   box(s*(g+.025),.005,t*d*.5,.082,.05,.072,foot,5.31)
  }
  box(s*(g+.012),.003,axis,.043,h,.046,beam,6.21);
  box(s*throat,h-.013,axis,.052,.026,.066,woodgrain,6.21)
 }
 for(let j=-2;j<=2;j++)box(0,h,j*d*.219,width*2,.038,.059,beam,6.12);
 for(const s of [-1,1])box(0,h-.006,s*(d/2+.017),width*2+.025,.041,.046,hall?woodgrain:beam,6.12);
 box(0,H-.025,0,width*2+.006,.025,d+.075,0x9b835c,6.12);
 // The pivot is identical in both states. Only the leaf and its braces rotate.
 const currentLayer=layer;
 for(const mode of spec[6]&&!closed?['gate-open','gate-shut']:[layer]){
 layer=mode;
 for(const s of [-1,1]){
  pos(s*throat,axis,closed||mode==='gate-shut'?0:s*PI*.5);
  const L=throat-.001;
  box(0,.006,0,.028,h-.009,.028,0x544333,6.21);
  for(let i=0;i<5;i++)box(-s*(i+.5)*L/5,.017,0,L/5+.0001,h-.037,.018,[0x906b49,0x977351,0x856344][i%3],6.21);
  for(let j=0;j<3;j++){
   box(-s*L*.5,.046+j*(h-.101)*.5,-.014,L,.026,.016,beam,6.12);
   for(let i=1;i<=3;i++)box(-s*L*i*.25,.053+j*(h-.101)*.5,.01,.011,.011,.007,0x4c493c)
  }
  box(-s*(L-.014),h*.407,-.029,.025,.051,.023,0x514538,6.21)
 }
 }
 layer=currentLayer;pos(0,0);
 const edge=d/2+.019;
 for(const side of [1,-1]){
  box(0,H,side*edge,width*2,.038,.028,clay,3.25);
  if(side>0||pass||open){
   for(let i=-2;i<=2;i++)box(i*width*.384,H+.037,side*edge,width*.209,.044,.027,clay,3.25)
  }
 }
 let ridge=H+.081;
 if(!open){
  // Two side walkways meet behind the room. The gallery has an open veranda.
  const gallery=style==='gallery',f=width-(imperial?.081:gallery?.137:.104),b=port?.136:hall?.117:.091;
  const high=imperial?.227:hall?.207:port?.194:.177,peak=imperial?.131:hall?.102:port?.09:.087;
  const timber=hall?woodgrain:beam;
  for(const s of [-1,1]){
   for(let j=-2;j<=2;j++){
    box(j*f*.482,H,s*b,.019,high,.019,timber,6.21);
    if(j%2===0)box(j*f*.482,H+high-.035,s*b,.043,.026,.055,woodgrain);
   }
   box(0,H+high-.026,s*b,2*f+.054,.029,.03,timber,6.12);
   // Planked gables. The rear door faces the clear inner walk.
   box(s*f,H,0,.019,high-.019,b*2,port?0x9b7959:0xbca277,port?6.12:5);
   if(!gallery||s<0){
    for(const q of [-1,1]){
     box(q*f*.618,H,s*(b-.009),f*.724,high*.342,.012,hall?0xc8b28b:0xab8760,5);
     box(q*f*.618,H+high*.34,s*(b-.01),f*.724,high*.493,.012,0x433b32,5);
     for(let j=0;j<5;j++)box(q*f*(.327+.147*j),H+high*.337,s*b,.009,high*.51,.011,woodgrain)
    }
    if(s===1)box(0,H,b-.014,.523*f,high-.023,.019,0xa48059,6.21)
   }
   for(const q of [-1,1])box(q*f*.251,H,s*b,.018,high-.012,.02,timber,6.21)
  }
  if(port){
   // Projected rain cover for the landing watch, supported by cantilevers.
   for(let j=-2;j<=2;j++)box(f*j*.482,H+high-.058,b+.053,.024,.028,.158,woodgrain,6.21);
   quad([-f-.047,H+high-.071,b+.134],[f+.047,H+high-.071,b+.134],[f+.047,H+high-.02,b],[-f-.047,H+high-.02,b],tile,2)
  }
  if(gallery){
   for(const s of [-1,1]){
    box(s*f*.655,H+.028,b,.168,.026,.026,beam);
    for(let j=0;j<4;j++)box(s*f*(.36+.17*j),H+.038,b,.013,.073,.015,woodgrain)
   }
   box(0,H+.099,b,f*2,.017,.019,woodgrain)
  }
  const roofW=f+(imperial?.11:gallery?.115:.078),roofD=b+(gallery?.113:hall?.066:.077);
  ridge=H+high+peak+.019;
  for(const s of [-1,1]){
   const line=t=>[-1,-.67,.67,1].map(k=>[k*roofW*(1-(hall?.26:.055)*t),H+high+peak*(.78*t*t+.22*t)+.011*abs(k)**6,s*roofD*(1-t)]);
   for(const [p,q] of [[0,.42],[.42,1]]){
    const lo=line(p),hi=line(q);
    for(let i=0;i<3;i++){
     const row=[lo[i],lo[i+1],hi[i+1],hi[i]];
     quad(...(s===1?row:row.reverse()),style==='gallery'?0x877457:tile,2)
    }
   }
   const verge=roofW*(hall?.74:.945);
   quad([roofW*s,H+high,roofD*s],[roofW*s,H+high,-roofD*s],[verge*s,H+high+peak+.011,0],[verge*s,H+high+peak+.011,0],hall?tile:woodgrain,hall?2:6.21);
   box(0,H+high-.013,s*roofD,roofW*2,.016,.019,timber,6.12);
   for(let j=-3;j<=3;j++)box(j*roofW*.279,H+high-.019,s*(roofD-.031),.014,.017,.078,woodgrain)
  }
  box(0,ridge-.019,0,roofW*(hall?1.58:1.989),.021,.029,0x766c56,6.12)
 }
 // Stone footing, paired stringers, full-width treads, flush landing.
 // The flight climbs parallel to the rear face. Leave the carriage lane clear.
 if(stair){
  const n=ceil(H/.04),step=.039,run=n*step,u=width+.086,v=-.19;
  for(let j=0;j<n;j++){
   const level=H*(1-j/n),m=stair*(u+.087+(j+.5)*step);
   box(m,level-.031,v,step+.001,.031,.134,0xb09570,6.12);
   for(const s of [-1,1])box(m,level-.077,v+s*.054,step+.002,.055,.018,beam)
  }
  for(const s of [-1,1]){
   const across=u+.087+run*.49;
   box(stair*across,-.07,v+.051*s,.025,H*.63,.021,beam);
   const edge=(t,q)=>[stair*(u+.087+run*t),H*(1-t)+q,v+.056*s];
   for(const face of [1,-1]){
    const beamFace=[edge(0,-.013),edge(1,-.013),edge(1,-.058),edge(0,-.058)];
    quad(...(face<0?beamFace.reverse():beamFace),beam,6.12)
   }
  }
  for(const s of [-1,1])box(stair*(u+s*.06),-.07,v-.051,.029,H+.053,.025,beam);
  box(stair*u,H-.027,-.137,.176,.027,.247,0xa98a5f,6.12)
 }
 return {id,H,g,width,d,style,h,clearWidth:2*(throat-.036),clearHeight:h-.023,ridge,ratio:ridge/H,stair,closed}
}

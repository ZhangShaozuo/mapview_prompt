// A common, unbroken defensive circuit. The contrast comes from working
// yards, different systems of storage and the orientation of the quarters.
const west=id==='汉城',oldLayer=layer;layer='han229';
block37(id,()=>{
 const sill=.275;
 const peg=(u,v,a=0)=>base(x+u,sill,z+v,a);
 function bundle(u,v,tier){
  peg(u,v);
  // Tied bales on two sleepers, with enough space for the porters.
  for(let end of [-1,1])box(end*.066,.003,0,.024,.026,.133,0x836241,6.12);
  for(let j=0;j<tier;j++){
   box(0,.029+j*.055,0,.175,.054,.116,j?0xb49a66:0xb19562,6.12);
   for(let s of [-1,1])box(s*.047,.028+j*.055,0,.009,.056,.119,0x695737,6.21)
  }
 }
 L(-.87,0,.87,0,.36);
 if(west){
  // Two grain sheds over a raised floor and open handling platforms.
  for(const s of [-1,1]){
   const u=.401*s;
   R(u,-.416,.498,.191,.17,'barn');
   peg(u,-.416);
   for(let j=0;j<4;j++)box(0,.024*j,.213-.026*j,.159,.025,.03,0x957853,6.12);
   for(let j of [-1,1]){
    box(j*.181,.005,.133,.018,.279,.019,0x805d3c,6.21);
    box(j*.181,.079,.126,.128,.019,.115,0x9e835b,6.12)
   }
   box(0,.248,.132,.413,.022,.022,0x855e40,6.12);
   box(0,.269,.126,.445,.012,.106,0x95794f,6.12)
  }
  R(-.284,.436,.777,.194,.216,'barrack',2);
  R(.519,.442,.303,.173,.218,'porch',2);
  bundle(.525,.257,2);bundle(.234,.44,1);
  L(0,-.57,0,0,.184);
  L(.219,.03,.219,.368,.147)
 }else{
  // Paired barracks open onto a north alley. Two racks are accessible
  // from the south drill yard without having to cross the main road.
  for(const s of [-1,1])R(.316*s,-.457,.431,.182,.218,'barrack');
  R(.382,.442,.319,.186,.185,'barn',2);
  L(-.112,.158,-.112,.547,.409,0xb49a70);
  for(let i=0;i<2;i++){
   const u=-.42+i*.368;
   peg(u,.435);
   for(let s of [-1,1]){
    box(.122*s,.006,0,.022,.172,.037,0x856542,6.21);
    box(.122*s,.002,0,.034,.021,.143,0x786040,6.12)
   }
   box(0,.021,0,.294,.022,.052,0x86643e,6.12);
   box(0,.146,0,.289,.027,.034,0x86643e,6.12);
   if(!i)for(let j=-2;j<=2;j++){
    const p=j*.046;
    box(p,.028,-.016,.009,.276,.01,0x735438,6.21);
    for(let s of [-1,1])quad([p-.011,.30,-.016],[p,.303,-.016+s*.009],[p+.011,.30,-.016],[p,.354,-.016],0x837d6a,5.31)
   }else for(let j=-1;j<=1;j++){
    const p=j*.083;
    box(p,.035,-.027,.073,.119,.016,0x874f32,6.21);
    box(p,.047,-.038,.012,.104,.01,0xa88554,6.21);
    for(let v of [.04,.142])box(p,v,-.038,.071,.011,.009,0x654c37,6.12)
   }
   buildings37.push([id,x+u,z+.435,.15,.074,'兵架',sill])
  }
 }
});
// Reserve the 228 settlement layer and the original roads. The wider axes
// stay inside the existing level ground without changing the DEM or river.
circuit37(id,{...site,r:west?1.036:.935,b:west?.891:.923},.407,Array(4).fill('field'),[.143,.154,.137,.158]);

// Fit the lake, valley and hill markets to their individual pads. Only
// the broad lakeside opening gets a full veranda. Keep the dry-season
// route and the two historical layers distinct.
module.exports=s=>s
 .replace("id:'邛都',x:-55.23","id:'邛都',x:-55.036")
 .replace("restoreOverlap();restoreOverlap=null;", `$&
 // Compact the threshold and feather the road back to its former grade.
 // No edits in the river, nor on the inherited Chengdu strip.
 const seats39=[];
 for(const {id,x,z,r,b,side} of compounds){
   const y=ground(x,z);
   for(const d of side){
    const a='NESW'.indexOf(d)*PI/2,dx=sin(a),dz=-cos(a);
    let delta=0,cells=0,wet=0;
    area(x+r*dx,z+b*dz,.94,.94,(i,u,v)=>{
     const f=ease(.89,.393,abs(u*dx+v*dz))*ease(.644,.299,abs(u*dz-v*dx));
     if(!f)return;
     if(water[i]<.024){wet++;return}
     const h=height[i];
     height[i]=mix(h,y,f*ease(.024,.142,water[i]));
     cells++;delta=max(delta,abs(h-height[i]))
    });
    seats39.push({id,d,delta,cells,wet})
   }
 }`)
 .replace("const datum=id==='祁山堡'?ground(x,z):.275;","const datum=site.datum??(id==='祁山堡'?ground(x,z):.275);")
 .replace("const clay=fort?", "const clay=site.clay??(fort?")
 .replace('0xb5a176:0xb29d7b;', '0xb5a176:0xb29d7b);')
 .replace('const gate=gate39(code,',`if(site.forms){
     spec[3]=site.forms[side];spec[2]=spec[3]==='plain'?.39:.426;
     spec[5]=id==='滇池县'?0x896749:0x99754f
   }
   const gate=gate39(code,`)
 .replace('const timber=hall?woodgrain:beam;', 'const timber=hall||gallery?woodgrain:beam;')
 .replace(/ const datum=ground\(x,z\),ports=\[\][\s\S]*?circuits.push\(\{id,x,z,r,b,rise,datum,ports,edges,phase:layer\}\);/, `
 const datum=ground(x,z);
 layer=t.phase||'always';
 area(x,z,r+.115,b+.115,i=>{pad[i]=0;fields[4*i+3]=0});`)
 .replace(' // Footpaths follow',` const forms={
  邛都:{W:'plain',E:'gallery'},朱提:{S:'low',E:'plain'},
  味县:{S:'gallery',W:'plain'},滇池县:{W:'gallery',E:'plain'}
 }[id];
 const clay=({邛都:0xb29775,朱提:0xad9073,味县:0xb29267,滇池县:0xb69a72})[id];
 const routes=Object.fromEntries([...side].map(d=>[d,id==='滇池县'&&d==='E'?'湖仓巷':t.to]));
 postern39(id,{x,z,r,b,datum,clay,gates:new Set(side),forms,routes},
   id==='滇池县'?.419:.416,Array(4).fill('tile'),[.154,.181,.17,.179]);
 const rec=circuits.at(-1),ports=rec.ports;
 rec.phase=layer;
 // Footpaths follow`)
 .replace("edition.life();",()=> "edition.life();\n"+require('fs').readFileSync('bank39.js','utf8'))
 .replace("0x986b42,6","i%2?0xa58668:0x998467,6.12")
 .replace("if(d<-.24||d>.26","if(hypot(u+56.45,v+8.24)<.68||d<-.24||d>.26")
 .replace("id==='滇池县'&&d==='E'?'湖仓巷':t.to","id==='邛都'&&d==='W'?'西岸装卸栈':id==='滇池县'&&d==='E'?'湖仓巷':t.to")
 .replace('0x59321e,6','j%2?0x84684a:0x957758,6.12')
 .replace('0x844524,6','0xa08964,6.12')
 .replace('0x986a43:0x795238,6','0xae946b:0x9c815e,6.12')
 .replace('0x55321f','0x76573b');

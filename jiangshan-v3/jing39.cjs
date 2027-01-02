module.exports=s=>require('./basin39.cjs').craft(s)
 .replace(/\/\/ A low, battered bank[\s\S]*? block37\(id,\(\)=>\{\n  const \{room:R,lane:L,stack:S\}/,`// Gong'an: the three working entrances face the quay, relief road and oil river.
function oilCamp37(){
 const id='公安',x=53.19,z=46.24,r=.93,b=.902;
 block37(id,()=>{
  const {room:R,lane:L,stack:S}`)
 .replace("standard(53.392,45.477,shu,.742)\n })",`standard(53.392,45.477,shu,.742)
 });
 circuit37(id,{x,z,r,b,gates:new Set('NSW'),routes:{N:'江埠',S:'南岸援道',W:'油水小埠'}},.417,
  ['tile','','store','watch'],[.172,.184,.24,.183]);`)
 .replace(/ (circuit37\('江陵'.*?;)\n( drawing37='江陵';[\s\S]*?drawing37='';)/,'$2\n $1')
 .replaceAll('[53,45.59','[53.19,46.24')
 .replace(/function tent\(x,z,a=0\)\{[\s\S]*?\n\}/,text=>text+'\n'+text.replace('function tent','function shelter39').replaceAll('s*.25','s*.194').replaceAll('s*.26','s*.204').replaceAll('.348','.309').replaceAll('.352','.313').replace('0,.34,0','0,.301,0'))
 .replace('tent(53.748,z+t*.371','shelter39(x+.433,z+t*.405')
 .replace('standard(53.392,45.477','standard(x+.246,z-.013')
 .replace('S(.362,.461,3,PI/2)','S(.465,0,3,0)')
 .replace('-.674,-.471,.637','-.484,-.471,.477')
 .replace('-.711,.474,.539','-.498,.474,.418')
 .replace('jetty(53,44.49,-PI/2);jetty(51.83,45.59,PI)','jetty(53.19,44.49,-PI/2);jetty(51.768,46.24,PI)')
 .replace('R(-.542,.403,.377,.232','R(-.542,.353,.347,.186')
 .replace('const gate=gate39(code,',`const plan={
    江陵:{N:'hall',E:'low',S:'port',W:'gallery'},
    公安:{N:'guard',S:'deck',W:'plain'},
    麦城:{N:'guard',S:'plain',W:'deck'},夷陵:{W:'plain',E:'low',S:'gallery'}
   }[id];
   if(plan){
    spec[3]=plan[side];
    if(id==='江陵'&&side==='S'){spec[1]=.278;spec[2]=.483;spec[5]=0x825538}
    if(id==='公安'||id==='麦城')spec[5]=0x786045;
   }
   const gate=gate39(code,`)
 .replace('const clay=fort?', "const clay=id==='公安'?0xa28d67:id==='麦城'?0x998868:fort?")
 .replace('0x9a663a:0xac7d43,6','0xa08961:0xb49b73,6.12')
 .replace('0x92653d,6','0xa4865e,6.12');
// Run from this directory with Node, Playwright and Chrome. All geometry comes from land.js.
const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const page=await browser.newPage();
 await page.setContent('<meta charset=utf-8><canvas width=1540 height=1384></canvas>');
 await page.addScriptTag({content:fs.readFileSync('land.js','utf8')+'\nconnectPlains();'});
 for(let year of [0,228,234,263]){
 const png=await page.evaluate(year=>{
 const cv=document.querySelector('canvas'),g=cv.getContext('2d');
 // 8 px per scene unit in all four sheets.
 const west=-52,north=-87,w=1184,h=1384;
 const Xp=x=>(x-west)*8,Yp=z=>(z-north)*8;
 const ink='#203938',cream='#f8edcf',ridge='#496657',flat='#dfcb99',blue='#398396',red='#bb4425',navy='#263e67',gold='#f3b043';
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 rect(0,0,1540,h,'#f7f1de');
 let data=g.createImageData(w,h);
 const palette=[ridge,flat,blue].map(c=>parseInt(c.slice(1),16));
 for(let j=0;j<h;j++)for(let k=0;k<w;k++){
   let i=at(west+k/8,north+j/8),m=(j*w+k)*4;
   let c=palette[water[i]<0?2:height[i]>.91?0:1];
   data.data[m]=c>>16;data.data[m+1]=c>>8&255;data.data[m+2]=c&255;data.data[m+3]=255;
 }
 g.putImageData(data,0,0);
 g.lineCap='round';g.lineJoin='round';
 function type(t,x,y,size,color=ink,align='left',outline=null,bold=500){
   g.font=bold+' '+size+'px "Microsoft YaHei",sans-serif';g.textAlign=align;g.textBaseline='middle';
   if(outline){g.strokeStyle=outline;g.lineWidth=4;g.strokeText(t,x,y)}
   g.fillStyle=color;g.fillText(t,x,y);
 }
 function line(path,c,width,dash=[]){
   g.beginPath();for(let [x,z] of path)g.lineTo(Xp(x),Yp(z));
   g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=c;g.stroke();g.setLineDash([]);
 }
 function arrow(p,q,c,size){
   g.save();g.translate(Xp(q[0]),Yp(q[1]));g.rotate(atan2(q[1]-p[1],q[0]-p[0]));
   g.beginPath();g.moveTo(size*.74,0);g.lineTo(-size*.65,size*.69);g.lineTo(-size*.33,0);g.lineTo(-size*.65,-size*.69);g.closePath();
   g.strokeStyle=cream;g.lineWidth=1.8;g.stroke();g.fillStyle=c;g.fill();g.restore();
 }
 function ring(x,z,a,b,c=cream){
   g.setLineDash([6,5]);g.beginPath();g.ellipse(Xp(x),Yp(z),8*a,8*b,0,0,2*PI);g.strokeStyle=c;g.lineWidth=2.3;g.stroke();g.setLineDash([]);
 }
 function label(t,x,z,size=18,c=ink,halo=cream){
   type(t,Xp(x),Yp(z),size,c,'center',halo,650);
 }
 function mark(t,x,z,u=0,v=2.8,uncertain=false){
   if(uncertain)ring(x,z,3.4,2.1,gold);
   else{rect(Xp(x)-6,Yp(z)-6,12,12,cream);rect(Xp(x)-4,Yp(z)-4,8,8,ink)}
   label(t,x+u,z+v,18);
 }
 const route=(name,c,steps,dash=[])=>{
   let path=roads.find(r=>r.name===name).path;
   line(path,cream,7.8);line(path,c,4.7,dash);
   for(let f of steps){let i=floor(f*(path.length-1));arrow(path[max(0,i-7)],path[i],c,13)}
 };
 if(year){
   for(let r of roads)if(!['阴平','汲道','营田','乡路','仓场'].includes(r.name)){
     line(r.path,'#f1e5bf88',3.3);line(r.path,'#6c5d42aa',1.45);
   }
   if(year===228){
     for(let [t,x,z,a,b] of [['南安',-23,-44,9,7],['天水',-4,-43,10,10],['安定',36,-74,14,8]]){
       ring(x,z,a,b,gold);label(t+'郡',x,z-3,21,gold,ink);
     }
     route('祁山',red,[.36,.84]);route('陇右',red,[.41,.88],[7,7]);
     route('来援',navy,[.23,.52,.82]);
     line([[33,1],[32,-7],[32,-11]],'#efe5ca',3,[5,5]);
     label('箕谷疑军方向',43,-9,16,cream,ink);
     ring(9,-49,6.7,5,gold);label('街亭候选区',9,-56,20,gold,ink);
     label('张郃来援',50,-43,19,navy);
     label('主力',3,-12,18,red);
   }
   if(year===234){
     route('褒谷',red,[.64]);route('栈',red,[.49]);route('斜谷',red,[.46,.89]);
     ring(32,-8,3.6,2.4,gold);label('断栈示意',23,-8);
     label('分水地带',29,-20,17,cream,ink);
     mark('五丈原',38,-29.6,-5,3.5,true);
     label('褒水 ↓',39,-11.7,16,blue);
     label('斜水 ↑',45,-23,16,blue);
     label('傥骆',57,-12,17,cream,ink);label('子午',71,-15,17,cream,ink);
     label('陈仓一线',12,-13,16,cream,ink);
   }
   if(year===263){
     const p=roads.find(r=>r.name==='金牛').path.filter(([x,z])=>z<=29.84);
     line(p,cream,8);line(p,navy,5);
     for(let f of [.31,.7,.94]){let i=floor(p.length*f);arrow(p[i-6],p[i],navy,14)}
     route('阴平',red,[.24,.55,.83],[7,6]);route('涪水',red,[.47,.86]);
     const q=roads.find(r=>r.name==='成都').path.filter(([x,z])=>x<=-17&&z<=58);
     line(q,cream,8);line(q,red,5);arrow(q[6],q[11],red,14);
     mark('阴平',-19,8,-1,-3.7,true);label('白水',-7,10,17,blue);
     label('开道架桥',-28,18,17,cream,ink);label('金牛道',19,15,17,cream,ink);
     label('汉中守点',37,8.4,17,cream,ink);
   }
   for(let [t,dx,dz] of [['长安',0,3],['武功',1,3],['陈仓',0,-3],['南郑',0,3],['沔阳',-1,3],['成固',1,3],['上邽',3.7,1],['梓潼',4.9,.3],['涪',2.5,2.4],['绵竹',-4.6,.3],['成都',4.5,0],['江由',-4.9,0]]){
     let [x,z]=places[t];mark(t,x,z,dx,dz);
   }
   mark(year===263?'汉寿（葭萌一带）':'葭萌一带',4,24,year===263?11:8,0);
   mark('剑阁',0,30,5,1.4,true);
   mark('祁山',-12,-28,-1,3.6,true);
   for(let [t,x,z] of [['渭水 →',66,-39],['汉水 →',59,7],['嘉陵江 ↓',18,43],['涪水 ↓',-27,41]])label(t,x,z,17,blue);
   for(let [t,x,z] of [['陇 右',-30,-59],['陇 山',20,-61],['关 中',71,-49],['秦   岭',82,-15],['汉 中 盆 地',56,-4],['川 北 山 地',31,30],['成 都 平 原',-25,69]])label(t,x,z,23,cream,ink);
 }
 const left=w+27;
 let title={0:'山川底图',228:'陇右与街亭',234:'褒斜运粮',263:'剑阁与阴平'}[year];
 const panel=(t,y,size=19,c=ink,bold=500)=>type(t,left,y,size,c,'left',null,bold);
 panel('江 山 行    /    区 域 对 读',56,18,ridge,700);
 panel(year?(year+' 年'+(year===228?' 春':'')):'地 形',128,37,red,700);
 panel(title,196,36,ink,700);
 rect(left,245,300,2,ink);
 const notes={
  0:['先找三片平地','北面的渭河谷地','秦岭南面的汉中盆地','西南方的成都平原','','由北向南看山势怎样','切断直路，再找河谷缺口。'],
  228:['朱线    主力向祁山','朱虚线    前军联系示意','靛线    魏援由东而来','','黄圈概括三郡响应区域，','不表示郡界或全部归附。','街亭取秦安陇城候选地。','箕谷只示牵制方向。'],
  234:['朱线    北运至渭南','沿褒水逆流入山，','越岭后沿斜水北出。','','先看五丈原下的屯田，','再回看退军时的断栈。','圈中只演示一处断点。'],
  263:['靛线    钟会沿正面逼近','朱线    邓艾绕向江由','朱虚线    山中推测段','','关前的队伍仍在等待，','西面的队伍已越过山地，','沿涪水方向逼近绵竹。']
 }[year];
 notes.forEach((t,i)=>panel(t,301+39*i,19,i===0&&year===263||i===2&&year===228?navy:i===0&&year||i===1&&year===263?red:ink,i===0?700:500));
 rect(left,641,300,1,ridge);
 [[ridge,'山脊与高地'],[flat,'低平地与谷底'],[blue,'河流与水面']].forEach(([c,t],i)=>{
   rect(left,686+44*i,43,22,c);type(t,left+59,697+44*i,19);
 });
 if(year){
   panel('■    城聚示意       ◌    约略范围',844,17);
   panel('细线为通道，水名箭头示下游。',889,17);
   panel('史据见各景核对页，路线示意。',923,17);
 }
 panel('北',999,19,ink,700);
 rect(left+8,1039,3,47,ink);
 g.fillStyle=ink;g.beginPath();g.moveTo(left+9,1018);g.lineTo(left,1048);g.lineTo(left+18,1048);g.fill();
 type('四图同向、同一取景范围',left+49,1052,18);
 rect(left,1128,300,1,ridge);
 ['全域距离均有非等比压缩。','谷口、城郭和水面局部放大。','图上位置不可直接换算里程。','','汉中 · 关中 · 陇右 · 川北'].forEach((t,i)=>panel(t,1174+i*35,17,ridge));
 return cv.toDataURL().split(',')[1];
 },year);
 fs.writeFileSync('maps/'+(year||'relief')+'.png',Buffer.from(png,'base64'));
 }
 }finally{await browser.close()}
})()

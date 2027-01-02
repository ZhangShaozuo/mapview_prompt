// Build an isolated design bench from the same offline WebGL pipeline.
// No gate placement on a production map is changed by this build.
const fs=require('node:fs'),read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const root='evidence/v39/samples/';
fs.mkdirSync(root,{recursive:true});
function exhibit(){
 chunks.clear();height.fill(.275);water.fill(80);layer='always';drawing37='test';
 const samples39=[];
 for(const [i,id] of Object.keys(gateTypes39).entries()){
  for(let row=0;row<4;row++){
   const x=i*8,z=row*8;
   const y=.275,white=row<2;
   white39=white;layer='bench'+samples39.length;
   const gate=gate39(id,x,z,0,y,Boolean(row%2));
   const {H,g,width,d,style}=gate,stone=style==='stone';
   const T=stone?.417:.351,earth=gateTypes39[id][4],radius=1.564;
   for(const s of [-1,1]){
    const a=x+s*width,b=x+s*radius;
    const path=[[a,z,y],[b,z,y]];
    battered(path,T/2,H,earth,stone);
    base(x,y,z);
    const l=radius-width,m=(radius+width)*.5;
    for(const face of stone?[-1,1]:[1]){
     box(s*m,H-.002,face*(T*.26-.016),l,.033,.028,earth,3.25);
     for(let n=0;n<7;n++)box(s*(width+(n+.5)*l/7),H+.031,face*(T*.26-.016),.094,.057,.028,earth,3.25)
    }
   }
   base(x,.275,z);
   box(0,-.121,0,4.15,.119,3.75,0xb3a887,5);
   box(0,-.018,0,.441,.023,3.74,0xc6b691,5);
   wagon(x,z+.753,PI);animal(x,z+1.267,y,PI,0x94724c);
   figure(x-.456,z+.513,0x7b6949,-.25);
   figure(x-.608,z,0x657168,-PI,y+H);
   samples39.push({...gate,T,x,z,y,white,stepWidth:.134,vehicle:[.328,.286]});
  }
 }
 white39=false;drawing37='';layer='always';
 window.samples39=samples39
}
function ui(){
 const menu=document.createElement('nav');menu.id='bench';document.body.append(menu);
 document.getElementById('ui').hidden=true;
 const state={i:0,white:false,closed:false,view:0};
 const views=[[.295,.234,2.18],[2.63,.433,2.69],[.73,.789,4.39],[0,.071,1.599]];
 function redraw(){
  const key=4*state.i+Number(state.closed)+(state.white?0:2);window.benchLayer='bench'+key;dirtyShadow=true;const g=window.samples39[key];
  const [a,b,d]=views[state.view];
  setView([g.x,g.z,d,a,b,g.y+(state.view===3?.147:.32)]);
  menu.querySelector('output').textContent='墙高 '+g.H.toFixed(3)+'　总高比 '+g.ratio.toFixed(2)+'　净宽 '+g.clearWidth.toFixed(3);
  menu.querySelectorAll('button').forEach((e,i)=>e.ariaPressed=String(i<8?i===state.i:i===8?state.white:i===9?state.closed:false))
 }
 for(const [i,n] of [...Object.keys(gateTypes39),'白模','闭门','换视角'].entries()){
  const b=document.createElement('button');b.textContent=n;
  b.onclick=()=>{if(i<8)state.i=i;else if(i===8)state.white=!state.white;else if(i===9)state.closed=!state.closed;else state.view=(state.view+1)%views.length;redraw()};
  menu.append(b)
 }
 menu.append(document.createElement('output'));
 window.addEventListener('keydown',e=>{
  if(e.code==='KeyG'){menu.hidden=!menu.hidden;e.stopImmediatePropagation()}
  if(e.code==='Home'){redraw();e.stopImmediatePropagation()}
  if(['KeyX','KeyZ','KeyC','Space','KeyO','KeyT','KeyH','ArrowRight','ArrowLeft'].includes(e.code))e.stopImmediatePropagation()
 },true);
 redraw()
}
const source=read('index.html').replace(/<title>.*?<\/title>/,'<title>江山行 · 门墙试作</title>')
 .replace('views/autumn.jpg','data:,')
 .replace('</head>',`<style>#ui{display:none!important}#bench{position:fixed;top:12px;left:14px;right:14px}#bench button,#bench output{color:#fff6db;background:#293932ef;border:0;border-radius:2px;padding:9px;margin:2px;font:15px serif}#bench [aria-pressed="true"]{background:#965036}#bench output{display:inline-block}</style></head>`)
 .replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,name)=>{
   let s=name==='guide.js'? '('+ui.toString()+')()':read(name);
   if(name==='stories.js')s=s.replace('function active(tag){','function active(tag){if(tag.startsWith(\'bench\'))return tag===window.benchLayer;');
   if(name==='model.js')s='let white39=false;\n'+s.replace('0x646966:k===4?0x939893','0x857459:k===4?0x9c906f').replace('tint,3)','tint,stonework?5.31:3.25)').replace(/const reviewMode=.*?;/,"const reviewMode='forms';")
     .replace('if(reviewMode==="forms"&&(!drawing37||drawing37==="wall"||drawing37==="street"))return;','if(drawing37!=="test")return;if(white39){color=0xd4d0c3;kind=5}');
   if(name==='detail.js')s+='\n'+read('gate39.js')+'\n;('+exhibit.toString()+')();';
   if(name==='shaders.js')s=s.replace('if(info.x>5.5)base*=',read('surface39.glsl')+'\n else if(info.x>5.5)base*=');
   return '<script>\n'+s+'\n</script>'
 });
fs.writeFileSync(root+'门墙试作.html',source)

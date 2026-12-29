'use strict';
const stats={device,software,ready:0,frames:0};
function resize(){
 width=innerWidth;height=innerHeight;dpr=min(2,devicePixelRatio);
 paper.width=width*dpr;paper.height=height*dpr;ctx.scale(dpr,dpr);glyphs.clear();
 invalidate()
}
function sizeMap(){
 let w=software?(quick?728:1890):(quick?1820:2940),f=min(dpr*margin,w/width);
 map.style.width=(100*margin)+'%';map.style.height=(100*margin)+'%';
 map.style.top=map.style.left=(50-50*margin)+'%';map.style.willChange='transform';
 let u=round(width*f),v=round(height*f);
 if(map.width!==u||map.height!==v){map.width=u;map.height=v}
}
let lastTime=0,paused=false,drawn=null;
function refresh(moving){
 const {x,z,span,tilt,yaw}=cam;
 let reuse=false;
 if(drawn&&drawn.tilt===tilt&&drawn.yaw===yaw&&drawn.w===width&&drawn.h===height&&(!drawn.quick||moving)){
  let ratio=drawn.span/span,dx=x-drawn.x,dz=z-drawn.z;
  let u=-(cos(yaw)*dx-sin(yaw)*dz)*unit(),v=((focus()-drawn.focus)*cos(tilt)-(sin(yaw)*dx+cos(yaw)*dz)*sin(tilt))*unit();
  if((ratio===1||software&&moving&&ratio>.80&&ratio<1.36)&&
     max(abs(u)/width,abs(v)/height)<(margin*ratio-1)*.49){
   map.style.transform='translate3d('+u+'px,'+v+'px,0) scale('+ratio+')';
   reuse=true
  }
 }
 if(!reuse){
   quick=moving;sizeMap();map.style.transform='none';render();
   drawn={x,z,span,tilt,yaw,w:width,h:height,quick,focus:focus()};
 }
 labels();stats.frames++;dirty=false;
}
function animate(ms){
 requestAnimationFrame(animate);
 if(!ready||paused||document.hidden)return;
 let dt=min(.07,(ms-lastTime)*.001);lastTime=ms;
 let key=c=>Number(held.has('Key'+c));
 if(!drag&&!guide.open){
  let dx=key('A')-key('D'),dy=key('W')-key('S'),da=key('E')-key('Q');
  if(dx||dy||da){cam.yaw+=da*dt;pan(dx*dt*height*.72,dy*dt*height*.72);motion=ms}
  if(anchor&&abs(zoomGoal-cam.span)>.00001){
   let s=mix(cam.span,zoomGoal,1-exp(-dt*16));
   if(abs(s-zoomGoal)<zoomGoal*.001)s=zoomGoal;
   changeZoom(s,...anchor);motion=ms
  }
 }
 let moving=(ms-motion<338&&motion>0)||!!drag;
 if(!moving&&(drawn?.quick||drawn?.span!==cam.span))dirty=true;
 if(!dirty)return;
 refresh(moving);
}
function readImage(path){
 const a=new Image();a.src=path;return a.decode().then(()=>a)
}
async function start(){
 const [chart,elev]=await Promise.all([readImage('relief.webp'),readImage('elevation.png')]);
 textures4(chart,elev);prepareDetails();resize();home();
 window.addEventListener('resize',resize);
 ready=true;refresh(false);stats.ready=performance.now();$('boot').remove();
 requestAnimationFrame(animate)
}
start().catch(e=>{$('boot').textContent=e.message;console.error(e)})

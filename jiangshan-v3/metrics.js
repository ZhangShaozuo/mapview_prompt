'use strict';
// Bounded rAF timeline. Keep submission cost distinct from frame intervals.
const metrics=(()=>{
  const panel=document.querySelector('#metrics'),out=panel.querySelector('output');
  const rows=new Array(3600);
  let count=0,stamp=0,last=0,start=0,release=null,settled=null;
  function report(){
    const frames=Array.from({length:min(count,rows.length)},(_,i)=>rows[(max(0,count-rows.length)+i)%rows.length]);
    const moving=frames.filter(f=>f.moving),sample=moving.length?moving:frames;
    let ms=sample.map(f=>f.ms).sort((a,b)=>a-b);
    return {renderer:gpuInfo?gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL):'WebGL 2',
      browser:navigator.userAgent,viewport:[innerWidth,innerHeight],size:[canvas.width,canvas.height],render:[viewWidth,viewHeight],
      year:[234,228,263][chapter],season,phase,dusk,labels:atlas.enabled,cam:[...cam,cameraY],
      frameCount:ms.length,scope:moving.length?'movement':'idle',
      fps:1000*ms.length/(ms.reduce((a,b)=>a+b,0)||1),p95:ms[ceil(.95*ms.length)-1]||0,
      over100:ms.filter(m=>m>100).length,settled,heapMiB:performance.memory?.usedJSHeapSize/1048576||null,frames}
  }
  function update(){
    const r=report();
    out.textContent=[r.renderer,r.viewport.join(' × ')+' → '+r.render.join(' × '),
      (r.scope==='movement'?'运动':'空闲')+' '+r.frameCount+' 帧　'+r.fps.toFixed(1)+' FPS',
      'P95 '+r.p95.toFixed(1)+' ms　>100 ms '+r.over100+' 次',
      '停稳 '+(settled==null?'—':settled.toFixed(0)+' ms')+'　堆 '+(r.heapMiB?.toFixed(1)||'—')+' MiB'].join('\n')
  }
  function reset(){last=count=stamp=0;settled=release=null;update()}
  panel.querySelector('#save').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(report())],{type:'application/json'}));
    link.download='江山行-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  };
  panel.querySelector('#reset').onclick=reset;
  window.addEventListener('keydown',e=>{
    if(e.code!=='F3'||e.repeat)return;
    e.preventDefault();panel.hidden=!panel.hidden;
    if(!panel.hidden)reset()
  });
  for(let ev of ['wheel','pointerup','keyup'])window.addEventListener(ev,()=>{
    if(!panel.hidden)release=performance.now()
  });
  document.addEventListener('visibilitychange',()=>{last=0});
  return {
    begin(){if(!panel.hidden)start=performance.now()},
    end(t,drawn,changed){
      if(panel.hidden)return;
      if(last)rows[count++%rows.length]={t,ms:t-last,moving:changed,width:viewWidth,height:viewHeight,drawn,submitMs:performance.now()-start};
      last=t;
      if(release!==null&&!movingView&&!anchor&&!held.size&&!pointers.size){
        settled=performance.now()-release;release=null
      }
      if(t-stamp>400){update();stamp=t}
    }
  }
})();

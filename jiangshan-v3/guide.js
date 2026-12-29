'use strict';
// Labels use the same camera basis as the terrain. No separate navigation coordinates.
const atlas=window.mapGuide=(()=>{
  const el=id=>document.getElementById(id);
  const ui=el('ui'),overlay=el('labels'),ring=el('areaRing'),card=el('note');
  const modal=el('guide'),query=el('query'),results=el('results');
  let enabled=true,picked=null,boxes=[],stamp='';
  const points=[];
  function add(name,[x,z],kind,rank,description,alias='',view=null,y=ground(x,z)){
    const node=document.createElement('span');
    node.textContent=name;node.hidden=true;overlay.appendChild(node);
    points.push({name,x,z,y,kind,rank,description,alias,view,node,slot:0})
  }
  const cities={
   长安:['关中东部重镇。向西沿渭南可到武功、陈仓，向南接子午道。','漢長安'],
   武功:['渭水南侧的道路节点，向西可望斜谷北口。'],
   陈仓:['渭谷与越岭古道相接，从这里向南可入汉中。','陈仓城'],
   南郑:['汉中盆地城邑。向西北接褒谷换载场，向东去成固。','汉中郡治'],
   沔阳:['沿沔水东往南郑，向西南转入金牛道。','沔陽'],
   成固:['汉中东部的分路处，傥骆与子午两路从这里北上。'],
   上邽:['渭水上游，向北接街亭一带的谷道。','上圭'],
   冀城:['上邽西面的谷地城点。沿路可向东返回陇右。','冀县'],
   街亭候选:['取陇城一带的山前谷地。北侧有水，南面有高地。城址、营位和取水道均未定，虚线只提示候选范围。','街亭、陇城、秦安'],
   汉寿:['通往剑阁的北路节点。这里指蜀地的汉寿。','葭萌、漢壽'],
   梓潼:['金牛道由此向北入山，西南通往涪。'],
   成都:['平原上的城郭。向北可循道路经绵竹、涪回到梓潼。','蜀郡治'],
   涪:['沿路向北接江由，向东经梓潼入山。','涪县、涪城'],
   绵竹:['成都平原北面的通道，连接涪和成都。','綿竹'],
   江由:['阴平山路的南端，出山沿涪水一线可向南行。','江油']
  };
  for(let [name,pos] of Object.entries(places)){
    let primary=['长安','成都','南郑','上邽','汉寿','陈仓','街亭候选'].includes(name);
    add(name,pos,'city',primary?0:1,...cities[name])
  }
  for(let [name,i,j,desc,alias] of [
    ['渭水',0,11,'沿秦岭北麓东流，串联关中诸城。','渭河'],
    ['汉水',2,7,'横贯汉中盆地。南郑西面接纳褒水。','沔水、汉江'],
    ['褒水',3,12,'沿褒谷向南，木栈贴近一侧岩壁。','褒河'],
    ['斜水',4,2,'从分水地带北下入渭，谷路沿水折行。','斜谷水'],
    ['涪水',9,6,'阴平山路南下后，沿河谷可通往涪。','涪江']
  ]){
    const p=rivers[i][j];add(name,p,'river',i===0||i===2?0:2,desc,alias,null,head(...p)+.08);
  }
  add('秦岭',[48,-19],'ridge',0,'隔开渭谷与汉中。可比较陈仓、褒斜、傥骆和子午四条谷道。');
  add('陇山',[21,-45],'ridge',0,'关中与陇右之间的山地。');
  add('汉中',[34,6],'ridge',1,'汉水横穿的盆地。越秦岭可抵关中，向西南经剑阁入蜀。','汉中盆地');
  add('成都平原',[-24,70],'ridge',0,'北面的山路在绵竹以南逐渐开阔。');
  add('剑阁',ways['金牛'][20],'pass',0,'金牛道穿过相夹的岩壁。按 C 查看 263 年的关防与绕行路线。','剑门、剑门关、劍閣',[2,1]);
  add('阴平',ways['阴平'][0],'pass',1,'向南沿山路可绕开剑阁正面，通往江由。','阴平道、陰平');
  add('五丈原',[37.7,-29.1],'pass',1,'斜谷以北的渭南台地，近处可见营田。','渭南营田',[0,7]);
  add('褒谷',ways['褒谷'][5],'pass',1,'从汉中入山的南口。驮队在谷口接替车运。','褒谷口、褒斜道、褒口',[0,1]);
  add('褒谷栈道',[deckX(-7.6),-7.6],'pass',2,'沿崖借木梁通行，转过河弯才能看清去路。位置与构造为示意。','栈道、石门、阁道',[0,2],deckY(-7.6));
  add('褒水桥',ways['汉中'][2],'way',3,'从桥头和河埠可以看到车道怎样转入谷口。','桥头、换载场',[0,1]);
  add('斜谷',ways['斜谷'][6],'way',1,'越过分水岭后，沿北坡下到渭南。','斜谷口');
  add('南山',[12,-44.1],'pass',2,'街亭的一处候选高地。坡下的路通向北侧水源。','街亭南山',[1,2]);
  for(let [key,i] of [['陈仓',5],['傥骆',4],['子午',4],['金牛',9],['祁山',7],['汲道',4]]){
    add(key==='汲道'?key:key+'道',ways[key][i],'way',key==='汲道'?3:2,'沿地面浅色道路追踪走向。道迹按通行关系示意，具体路段待考。')
  }
  for(let {p,q,name,type} of crossings){
    if(name==='汉中'&&abs((p[0]+q[0])/2-31.9)<1){const b=points.find(s=>s.name==='褒水桥');b.x=(p[0]+q[0])/2;b.z=(p[1]+q[1])/2;b.y=max(ground(...p),ground(...q));continue}
    let x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;
    const term=name+(type==='beam'?'桥':type==='ford'?'浅涉':'渡口');
    const same=points.filter(s=>s.name.startsWith(term));
    if(same.length===1){same[0].name=term+' ①';same[0].node.textContent=same[0].name}
    add(same.length?term+' '+'①②③④'[same.length]:term,[x,z],'way',3,'沿'+name+'段道路过水。按地形示意，名称用于寻路。','',null,max(ground(...p),ground(...q)))
  }
  function at(x,y){return boxes.find(b=>x>=b.l&&x<b.r&&y>=b.t&&y<b.b)?.s}
  function draw(){
    el('date').textContent=[234,228,263][chapter]+' 年 · '+'春夏秋冬'[season]+(dusk?'暮':'');
    const sig=[...cam,cameraY,...eye,innerWidth,innerHeight,enabled,ui.hidden,picked?.name].join('/');
    if(stamp===sig)return;
    stamp=sig;boxes=[];ring.hidden=true;
    const w=innerWidth,h=innerHeight;
    let options=[],keep=new Set();
    if(enabled&&!ui.hidden)for(let s of points){
      let {x,z,y,rank}=s;
      let dx=x-eye[0],dz=z-eye[2],dy=y-eye[1];
      let dot=v=>v[0]*dx+v[1]*dy+v[2]*dz;
      let d=dot(front),limit=[Infinity,125,46,15][rank];
      if(d<=.15||d>span*2.55+4||s!==picked&&d>limit*(s.node.hidden?.94:1.05))continue;
      const u=w*.5*(1+dot(right)*lens[0]/d),v=h*.5*(1-dot(up)*lens[1]/d);
      if(u<0||v<0||u>w||v>h)continue;
      if(s!==picked&&span<32&&d>span*1.14){
        let obscured=false;
        for(let k=1;k<14;k++)if(ground(eye[0]+dx*k/14,eye[2]+dz*k/14)>eye[1]+dy*k/14+.28){obscured=true;break}
        if(obscured)continue
      }
      const priority=(s===picked?1000:0)+(s.kind==='pass'?50:0)+(s.kind==='city'?25:0)+(s.node.hidden?0:4)-rank*16-d/span;
      options.push({s,u,v,d,priority})
    }
    const avoid=[{l:0,r:169,t:0,b:70},{l:w-263,r:w,t:0,b:70}];
    if(picked)avoid.push({l:0,r:min(w,380),t:h-207,b:h});
    for(let {s,u,v,d} of options.sort((a,b)=>b.priority-a.priority)){
      let size=(w<760?13:15)+(s.rank===0?3:0)+(s===picked?2:0);
      let ww=size*s.name.length*(s.kind==='ridge'?1.31:1.13)+9,hh=size*1.48;
      let gap=s.kind==='city'?min(h*.16,11+h*.85/d):s.kind==='pass'||s.kind==='way'?min(66,11+h*.19/d):0;
      let shifts=[[0,-gap-hh/2],[0,gap+hh/2],[ww*.5+gap,0],[-ww*.5-gap,0]];
      let order=[s.slot,...[0,1,2,3].filter(k=>k!==s.slot)];
      for(let slot of order){
        let [a,b]=shifts[slot],l=round(u+a-ww*.5),t=round(v+b-hh*.5),r=l+ww,bottom=t+hh;
        if(l<4||t<4||r>w-4||bottom>h-4||avoid.some(o=>l<o.r+6&&r>o.l-6&&t<o.b+4&&bottom>o.t-4))continue;
        let box={s,l,r,t,b:bottom};boxes.push(box);avoid.push(box);keep.add(s);
        s.slot=slot;
        let node=s.node;node.hidden=false;
        if(node.className!==s.kind+(s===picked?' marked':''))node.className=s.kind+(s===picked?' marked':'');
        node.style.fontSize=size+'px';node.style.width=ww+'px';node.style.transform='translate3d('+l+'px,'+t+'px,0)';
        if(s.name==='街亭候选'&&d>5){
          let a=min(w*.19,h*5.8/d),b=a*max(.23,sin(cam[4]))*.62;
          ring.hidden=false;ring.style.cssText='left:'+(u-a)+'px;top:'+(v-b)+'px;width:'+a*2+'px;height:'+b*2+'px'
        }
        break
      }
    }
    for(const s of points)if(!keep.has(s)&&!s.node.hidden)s.node.hidden=true
  }
  function clear(){picked=null;card.hidden=true;stamp='';if(eye)draw()}
  function describe(s){
    picked=s;card.hidden=false;
    card.querySelector('h2').textContent=s.name;
    card.querySelector('small').textContent=[234,228,263][chapter]+' 年'+(s.alias?' · '+s.alias:'');
    card.querySelector('p').textContent=s.description;
    draw()
  }
  function show(value){if(value)ui.hidden=false;enabled=value;el('names').setAttribute('aria-pressed',String(value));clear()}
  function hit(x,y){let s=at(x,y);if(s)describe(s);else clear()}
  function visit(s){
    modal.close();
    if(s.view)setView(sequences[s.view[0]][s.view[1]]);
    else setView([s.x,s.z,s.kind==='ridge'?45:s.kind==='river'?26:s.kind==='city'?13:8,0,1.06,s.y+.15]);
    camera();show(true);describe(s)
  }
  function list(){
    let q=query.value.trim();
    let found=q?points.filter(s=>s.name.includes(q)||s.alias.includes(q)).sort((a,b)=>(b.name===q)-(a.name===q)):
      ['褒谷','褒谷栈道','街亭候选','剑阁','阴平','南郑','长安','成都'].map(n=>points.find(s=>s.name===n));
    results.replaceChildren();
    for(let s of found){
      let b=document.createElement('button');b.textContent=s.name;b.onclick=()=>visit(s);results.appendChild(b)
    }
    if(!found.length)results.textContent='本区域暂无此地名'
  }
  function search(){ui.hidden=false;draw();held.clear();stopZoom();query.value='';list();modal.showModal();query.focus()}
  query.oninput=list;query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.firstElementChild?.click()};
  modal.querySelector('button').onclick=()=>modal.close();card.querySelector('button').onclick=clear;
  el('names').onclick=()=>show(!enabled);el('home').onclick=overview;el('find').onclick=el('help').onclick=search;
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyG'&&!modal.open&&!e.repeat&&!e.ctrlKey&&!e.altKey){ui.hidden=!ui.hidden;clear()}
  });
  return {draw,at,hit,show,search,clear,toggle:()=>show(!enabled),points,get boxes(){return boxes},get open(){return modal.open},get enabled(){return enabled}}
})();

// In the packed file the first animation frame can precede this inline script.
if(eye)atlas.draw();

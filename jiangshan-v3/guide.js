'use strict';
// Labels use the same camera basis as the terrain. No separate navigation coordinates.
const atlas=window.mapGuide=(()=>{
  const el=id=>document.getElementById(id);
  const ui=el('ui'),overlay=el('labels'),card=el('note');
  const modal=el('guide'),query=el('query'),results=el('results');
  let enabled=true,picked=null,boxes=[],stamp='';
  const points=[];
  function add(name,[x,z],kind,rank,description,alias='',view=null,y=ground(x,z)){
    const node=document.createElement('span');
    node.textContent=name;node.hidden=true;overlay.appendChild(node);
    points.push({name,x,z,y,kind,rank,description,alias,view,node,slot:0})
  }
  const cities={
   郿:['斜谷道通向渭南的县邑。向东往武功，出西门转入五丈原一带。','郿县、眉县'],
   槐里:['右扶风旧治，渭南驿道上的仓市。沿平原向东可至长安。汉末城址与城郭范围为示意。','槐里县'],
   汉城:['汉中西部军粮据点。263 年蒋斌守城。取沔阳方向，未据此判定与县城同址或异址。','漢城、蒋斌'],
   乐城:['263 年王含守城。取成固方向，军堡与县郭的相对位置有争议。','樂城、王含'],
   祁山堡:['西汉水上游通往陇右的粮道。以小堡与储粮场表示山地防务，具体城墙为推定。','祁山、祁山城'],
   长安:['渭水以南的汉城旧址。228 年魏明帝至此。西南台基指示未央宫方向，北出渡渭，西向武功。门位与遗构存废为推定。','漢長安'],
   武功:['渭水南侧的道路节点，向西可望斜谷北口。'],
   陈仓:['渭谷与越岭古道相接，从这里向南可入汉中。','陈仓城'],
   南郑:['汉中盆地城邑。向西北接褒谷换载场，向东去成固。','汉中郡治、漢中郡'],
   沔阳:['沿沔水东往南郑，向西南转入金牛道。','沔陽'],
   成固:['汉中东部的分路处，傥骆与子午两路从这里北上。'],
   上邽:['渭水上游，向北接街亭一带的谷道。','上圭'],
   冀城:['上邽西面的谷地城点。沿路可向东返回陇右。','冀县'],
   街亭:['北侧有水，南面有高地。城址、营位和取水道均未定，按陇城一带复原，具体地望有争议。','街亭、陇城、秦安'],
   汉寿:['蜀汉改葭萌为汉寿。东门连水埠，西北向白水，南行入剑阁。','葭萌、漢壽'],
   梓潼:['金牛道由此向北入山，西南通往涪。'],
   成都:['西侧桥市连少城，出南门过水可见织锦作坊，北路通绵竹。按旧志的水陆关系示意，三国时具体街坊与门位待考。','蜀郡治'],
   涪:['沿路向北接江由，向东经梓潼入山。','涪县、涪城'],
   绵竹:['成都平原北面的通道，连接涪和成都。','綿竹'],
   江由:['阴平山路的南端，出山沿涪水一线可向南行。','江油']
  };
  for(let [name,pos] of Object.entries(places)){
    let primary=['长安','成都','南郑','上邽','汉寿','陈仓','街亭'].includes(name);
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
  add('岷江',[-48.7,52.28],'river',1,'出山后分流。面向下游，左侧引水入平原，右侧主流继续南下。','汶江');
  add('都江堰',[-45.52,55.85],'pass',0,'古堰引岷江水灌成都平原。沿分水长堤向下看，东汊穿山口，西汊承洪。堰体、排沙口与役作均为功能推定，沿用今名便于检索。','湔堋、都安堰、鱼嘴、都江堰渠首');
  add('溢流口',[-44.76,56.89],'way',3,'低口让余水携沙退回西汊。借后世名称指示功能，三国时期的结构与位置待核。','飞沙堰、排沙');
  add('引水口',[-43.41,57.45],'way',2,'沿山脚收束的东汊穿过石脊，下行沿渠可追至田畴与成都。','宝瓶口、离堆、内江');
  add('灌渠',[-37.6,67.8],'river',2,'干渠向东南分流，小渠沿田畦分水。西门外汇入城南水网。河渠比降压缩，支线均为示意。','郫江、稻田、成都灌区');
  add('锦里',[-35.09,78.84],'way',2,'桥南道西设临水织锦作坊，彩经张在木架上。取《华阳国志》记载的方位，桥位与作坊布局为推定。','锦官城、蜀锦、织锦');
  add('未央宫址',[78.83,-29.07],'way',2,'汉城西南的夯土台基。借残柱与基址提示宫区，不确定当时还沿用哪些建筑。','未央宫、宫址');
  add('散关',[28.44,-29.03],'pass',1,'陈仓南出的山口。沿清姜河方向翻入嘉陵水系，关防形制推定。','大散关');
  add('阳平关',[22,1.13],'pass',1,'取沔阳以西、今勉县武侯镇一带的旧关形势。非后世宁强关址。','阳平、陽平關');
  add('白水关',[-7.11,13],'pass',1,'由阴平来路临水设障，顺谷下行可达汉寿。蜀汉驻防规模未详。','白水、白水關');
  add('潼关',[103,-27.75],'pass',0,'取黄河南岸、塬上旧关及上塬道路的形势，汉魏故址有争议，临河设障为推定。向北可寻蒲坂津。','潼關');
  add('蒲坂津',[99,-47],'river',1,'建安十六年，徐晃、朱灵等由此方向渡河。图示绕行方向，渡面随河势变动。','蒲阪津、蒲津');
  add('黄河',[100,-42],'river',0,'自北向南，近潼关折向东。支汊、岸线均为示意。','黃河');
  add('秦岭',[48,-19],'ridge',0,'隔开渭谷与汉中。可比较陈仓、褒斜、傥骆和子午四条谷道。');
  add('陇山',[21,-45],'ridge',0,'关中与陇右之间的山地。');
  add('汉中',[34,6],'ridge',1,'汉水横穿的盆地。越秦岭可抵关中，向西南经剑阁入蜀。','汉中盆地');
  add('成都平原',[-24,70],'ridge',0,'北面的山路在绵竹以南逐渐开阔。');
  add('剑阁',[0,30],'pass',0,'金牛道穿过相夹的岩壁。按 C 查看 263 年的关防与绕行路线。','剑门、剑门关、劍閣',[2,1]);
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
    if(name==='蒲坂津'){
      const ferry=points.find(s=>s.name===name);
      if(!ferry.banks||abs(z+47)<abs(ferry.z+47)){
        ferry.banks=x>0?[p,q].sort((a,b)=>a[0]-b[0]):[p,q];
        Object.assign(ferry,{x,z,y:max(ground(...p),ground(...q))})
      }
      continue
    }
    add(term,[x,z],'way',3,'沿'+name+'段道路过水。按地形示意，名称用于寻路。','',null,max(ground(...p),ground(...q)))
  }
  function at(x,y){return boxes.find(b=>x>=b.l&&x<b.r&&y>=b.t&&y<b.b)?.s}
  const titles=[
    ['褒斜全览','褒谷桥头','峡中木栈','回望崖弯','断栈','山口','秦岭分水','五丈原'],
    ['陇右全览','街亭','南山','谷道','断水','撤兵','山上','汲道','断路'],
    ['蜀道全览','剑阁','关前','关后','金牛道','阴平全览','越岭','渡水','险径','江由','绵竹','回望剑阁','成都']
  ];
  el('next').onclick=()=>advance(1);
  function draw(){
    const hint='空格 › '+[234,228,263][chapter]+' · '+titles[chapter][nextStop()];
    if(el('next').textContent!==hint)el('next').textContent=hint;
    el('date').textContent=[234,228,263][chapter]+' 年 · '+'春夏秋冬'[season]+(dusk?'暮':'');
    const sig=[...cam,cameraY,...eye,innerWidth,innerHeight,enabled,ui.hidden,picked?.name].join('/');
    if(stamp===sig)return;
    stamp=sig;boxes=[];
    const w=innerWidth,h=innerHeight;
    let options=[],keep=new Set();
    if(enabled&&!ui.hidden)for(let s of points){
      if(s.kind==='event')continue;
      let {x,z,y,rank}=s;
      if(s.name==='汉中'){
        const alpha=ease(17,30,span);if(!alpha)continue;s.node.style.opacity=alpha
      }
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
    avoid.push({l:w-225,r:w,t:h-65,b:h});
    if(picked)avoid.push({l:0,r:min(w,380),t:h-278,b:h});
    for(let {s,u,v,d} of options.sort((a,b)=>b.priority-a.priority)){
      if(boxes.some(b=>b.s.name===s.name))continue;
      let size=(w<760?13:15)+(s.rank===0?3:0)+(s===picked?2:0);
      let ww=(s.name==='汉中'?5:0)*size+size*s.name.length*(s.kind==='ridge'?1.31:1.13)+9,hh=size*1.48;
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
        if(s.name==='汉中'){node.style.letterSpacing='2em';node.style.paddingLeft='1em'}
        node.style.fontSize=size+'px';node.style.width=ww+'px';node.style.transform='translate3d('+l+'px,'+t+'px,0)';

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
    const trip=s.view||({街亭:[1,1],阴平:[2,5],江由:[2,9],绵竹:[2,10],成都:[2,12],斜谷:[0,6]})[s.name];
    const enter=el('enter');enter.hidden=!trip;
    if(trip){
      const [a,b]=trip;
      enter.textContent='进入 '+[234,228,263][a]+' 年行程 · '+titles[a][b]+' ›';
      enter.onclick=()=>{changeSeason([1,0,2][a]);select(a,b)}
    }
    draw()
  }
  function show(value){if(value)ui.hidden=false;enabled=value;el('names').setAttribute('aria-pressed',String(value));clear()}
  function hit(x,y){let s=at(x,y);if(s)describe(s);else clear()}
  function visit(s){
    modal.close();
    if(s.view)setView(sequences[s.view[0]][s.view[1]]);
    else if(s.name==='都江堰')setView([-45.52,55.85,7.47,-.56,.89,.12]);
    else if(s.name==='锦里')setView([-35.09,78.84,1.51,3.36,.328,.345]);
    else if(s.name==='引水口')setView([-43.58,57.51,4.77,-1.74,.472,.14]);
    else if(s.name==='灌渠')setView([-37,68,14.9,-2.53,.756,.3]);
    else setView([s.x,s.z,s.kind==='ridge'?45:s.kind==='river'?26:s.kind==='city'?13:8,0,1.06,s.y+.15]);
    camera();show(true);describe(s)
  }
  function list(){
    let q=query.value.trim();
    let found=q?points.filter(s=>s.name.includes(q)||s.alias.includes(q)).sort((a,b)=>(b.name===q)-(a.name===q)):
      ['褒谷','褒谷栈道','街亭','剑阁','阴平','南郑','长安','成都','都江堰','灌渠','锦里'].map(n=>points.find(s=>s.name===n));
    results.replaceChildren();
    for(let s of found){
      const result=(label,point)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>visit(point);results.appendChild(b)};
      result(s.name,s);
      s.banks?.forEach(([x,z],i)=>result(s.name+(i?' · 东岸':' · 西岸'),{...s,x,z,y:ground(x,z)}))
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

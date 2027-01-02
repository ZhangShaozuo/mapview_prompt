// Export observation sets from a single release. Share ONLY the exam/ folder.
const fs=require('fs'),{run,plate}=require('./plates37.cjs'),random=require('crypto').randomInt;
const key=process.argv[2]||'three',data=require('./evidence/v37/base/'+key+'/survey.json');
const root=(process.env.RESULT_DIR||'evidence/v37/')+key+'/',dir=root+'review/',album=dir+'exam/';
const groups={
 three:{
 南郑:['汉中','郡治','官署分院、里巷、仓运'],沔阳:['汉中','县邑','汉水埠、岔路、市井'],成固:['汉中','县邑','通往谷地的分路、市井'],
 汉城:['汉中','军堡','粮储、营房'],乐城:['汉中','军堡','守备、兵器架'],长安:['关中','旧都重镇','台基、官署和宽街'],成都:['巴蜀','都城','桥市、织作和渠田'],
 'hamlet--33-68':['巴蜀','村落','渠田与农家'],街亭:['陇右','县邑尺度驿路点','驮运与取水问题，地望争议'],梓潼:['巴蜀','县邑','转运、织作']},
 south:{滇池县:['南中','县邑与湖畔村落','架高仓舍、陶器和湖运'],味县:['南中','郡治','桥市与官署'],邛都:['南中','郡治','安宁河谷、沿河院落'],朱提:['南中','郡治推定','山路和生产']},
 north:{渡仓:['北疆','渡口','换载与储粮'],鸡鹿塞:['北疆','边塞','山口守望'],牧地:['北疆','牧营','畜群和帐舍'],九原:['北疆','旧垣内的北河聚落','院落、转运、牧地']},
 heluo:{洛阳:['河洛','东汉盛时都城推想','宫院、坊里和市场'],弘农:['河洛','郡治','仓运'],陕县:['河洛','县邑','崤函车路']},
 han:{西城:['汉沔','山郡县邑','转运'],上庸:['汉沔','山郡治所','谷道'],襄阳:['荆襄','重镇','隔汉、仓运'],樊城:['荆襄','军镇','堤岸与守备']},
 jing:{江陵:['荆江','郡治','仓街和水陆换载'],公安:['荆江','军镇','供给'],麦城:['荆江','城垒','两水之间']}
};
const detail={
 jing:{江津入城:[47,37.432,2.02,.08,.187,.456],江陵出港:[47,37.361,2.37,3.15,.213,.52],西仓巷:[46.263,35.042,1.298,.016,.221,.469],江陵官院:[48,34.973,1.531,.076,.246,.461],港街:[47.23,36.523,1.509,1.565,.139,.431],公安侧埠:[51.773,45.59,1.845,-1.42,.249,.437],油水北门:[53,44.664,1.815,3.09,.251,.433],麦城列旗:[22.64,.137,2.571,2.976,.283,.557],夷陵西街:[-29.995,5.072,1.869,-1.47,.166,.431],夷陵回望:[-29,5.961,2.394,.147,.23,.47],秭归山口:[-82,-15.381,2.426,.14,.286,.491],当阳路口:[12,-13,2.901,.543,.281,.403],江汊渔家:[68,24.262,3.49,.372,.273,.431]},
 han:{上庸临埠:[-16.417,22.514,.925,2.85,.36,.423],上庸岸侧:[-16.44,22.613,1.83,2.252,.524,.48],房陵前院:[6.567,30.771,1.38,.112,.231,.441],房陵赶集:[5.512,31.368,1.673,-1.391,.438,.49],隔汉北望:[72.29,23.265,6.55,0,.317,.624],襄阳入港:[71,26.11,1.956,.09,.223,.407],襄阳望樊:[71,26.14,2.762,3.16,.185,.782],西仓阁:[70,27.05,1.78,.238,.256,.523],织巷:[70.04,28.91,1.201,-1.543,.188,.441],襄阳郡院:[72,27.23,1.35,-.126,.211,.468],樊城面汉:[74,21.4,1.951,.258,.205,.536],樊城北岸:[74,19.537,2.55,3.16,.229,.451],上庸卸埠:[-16.411,22.71,1.49,3.081,.212,.432],上庸东市:[-15.31,23.29,1.85,1.79,.221,.456],西城南埠:[-55,-38.78,1.885,.211,.181,.437],房陵晒场:[6,31.08,2.761,1.96,.285,.437],偃城屯守:[77,5,2.411,.43,.253,.537]},
 heluo:{旧垣南段:[71.42,-6.49,2.81,.23,.24,.405],旧宫台:[71.47,-13.37,2.76,-.38,.324,.56],故都东市:[74.34,-9.37,1.32,1.54,.16,.459],洛阳南街:[73,-10.12,3.22,0,.139,.542],洛津回望:[73,-6.29,2.21,.39,.177,.481],弘农郡院:[-65,-30.364,1.22,3.14,.247,.499],孟津渡仓:[63,-36.54,2.65,3.11,.205,.44],汉关东侧:[38,-19,2.78,1.48,.229,.628],汉关北翼:[38,-19.67,3.38,-1.37,.49,.627],汉关南翼:[38,-18.16,2.86,1.83,.302,.464]},
 north:{渡仓卸场:[-22.4,-19.18,1.764,.18,.291,.463],渡口回看:[-21,-17.62,3.48,.218,.227,.59],鸡鹿塞南:[-54.9,-30,1.749,-.041,.129,.898],鸡鹿塞北:[-54.9,-30,1.868,3.19,.168,.857],九原院市:[59.44,-13.28,2.74,.132,.31,.486],季营:[-14,-48.7,3.32,.34,.254,1.429],毡庐:[-12.87,-48.7,1.56,1.48,.271,1.454]},

 south:{湖仓门街:[-31.956,72,.83,-1.566,.104,3.727],西埠内望:[-32.93,72,1.61,-1.65,.18,3.647],滇池东仓:[-29.57,71.99,1.88,1.81,.33,3.88],味县南门:[3.36,54.46,1.59,.034,.174,3.761],味县廊下:[3.36,53.45,.684,-.077,.196,3.81],朱提出市:[-6,12.764,1.19,3.19,.189,1.902],邛都院内:[-55.27,-8.62,.725,.04,.22,.411],邛都谷道:[-54,-8,2.39,-2.92,.19,.597],湖畔木构:[-31.11,69.63,1.47,-.43,.237,3.838]},

 three:{'卸载坡':[26,2.698,2.1,.522,.368,.235],'渡仓':[26,1.79,1.227,-.26,.163,.456],'南郑里巷':[36.178,2.781,.636,1.567,.134,.442],'郡署':[37,1.216,1.73,.285,.27,.44],'兵舍':[44.21,-.08,.606,-.89,.255,.423],'汉城储粮':[29.32,.394,.496,1.061,.259,.434],'分路':[48,.135,.635,3.11,.174,.447],'锦坊':[-32.89,75.789,.714,-1.399,.119,.444],'桥市':[-35.45,75,.679,1.558,.109,.423],'宫基':[78.838,-29.11,2.074,-.438,.452,.484],'长安干道':[79.941,-30.01,2.363,1.558,.121,.44],'驮运':[6.538,-49.253,.653,-1.787,.208,.448]}
};
run(async browser=>{
 fs.mkdirSync(album,{recursive:true});
 const answer=[],places=Object.entries(groups[key]).map(([id,a])=>{
  const row=data.rows.find(r=>r.name===id||r.id===key+'/'+id);
  if(!row)throw Error('no survey for '+id);
  const [x,z]=({滇池县:[-32,72],渡仓:[-22.397,-19.27],牧地:[-14,-48.7]})[id]||row.pos;
  return {id,x,z,a}
 });
 const shuffle=arr=>{for(let j=arr.length-1;j>0;j--){const k=random(j+1);[arr[j],arr[k]]=[arr[k],arr[j]]}return arr};
 if(!process.env.REPLATE){
 for(const mode of ['forms','quiet']){
  await plate(browser,key,mode,dir,async(p,shot,log)=>{
   for(const {id,x,z,a} of shuffle(places.slice())){
    if(key==='south'&&id==='味县')await p.evaluate(()=>select(2,6));
    const v=await p.evaluate(([x,z])=>[x,z,6.3,.295,.79,ground(x,z)+.14],[x,z]);
    const code=(mode==='forms'?'A':'B')+('00'+(answer.length+1)).slice(-2);
    await shot('exam/'+code,v);
    answer.push({code,id,answers:a,v,sha:log.sha});
   }
  })
 }
 fs.writeFileSync(dir+'key.json',JSON.stringify(answer,null,1));
 fs.writeFileSync(album+'index.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>观察记录</title><style>body{margin:auto;max-width:1152px;background:#1d211d;color:#f0e7d9;font:18px/1.65 serif}img{display:block;width:100%}section{margin:32px 0 72px}textarea{background:#eee8da;color:#172621;padding:14px;width:92%;font-size:17px}button{font:inherit}small{color:#c8bc9d}</style><h1>观察记录</h1><p>请先完成 A 再看 B。每图写下大致地域、聚落等级、主要生计或功能，以及你依据的画面细节。不确定可以留空，不需要姓名。B 组再说明水陆关系。</p>${answer.map(({code})=>'<section><h2>'+code+'</h2><img loading="lazy" src="'+code+'.jpg"><textarea rows=3 aria-label="'+code+'"></textarea></section>').join('')}<button id="save">保存我的记录</button><small>　输入只保留在本页，刷新前请保存。</small><script>document.getElementById('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Array.from(document.querySelectorAll('textarea'),e=>[e.getAttribute('aria-label'),e.value]),null,2)],{type:'application/json'}));a.download='观察记录.json';a.click()}</script>`);
 }
 await plate(browser,key,'detail',root+'streets',async(p,shot,log)=>{
  log.units=await p.evaluate(()=>buildings37);
  for(const [n,v] of Object.entries(detail[key]||{})){
   const next=await p.evaluate(v=>{
    const a=v.slice();
    for(let j=0;j<14&&clearance(eyeAt(a,a[5]))<.088;j++)a[4]+=.073;
    return a
   },v);
   await shot(n,next)
  }
  for(const [i,r] of data.rows.entries()){
   if(!r.pos)continue;
   const [x,z]=r.pos;
   if(key==='south'&&r.name==='味县')await p.evaluate(()=>select(2,6));
   const v=await p.evaluate(([x,z,l])=>{
    const v=[x,z,l,.416,.749,ground(x,z)+.135];
    for(let j=0;j<10&&clearance(eyeAt(v,v[5]))<.09;j++)v[4]+=.068;
    return v
   },[x,z,r.defense?.r?2.18+2.31*r.defense.r:3.66]);
   await shot('site'+i,v)
  }
 })
 if(process.env.STUDY39)return;
 const previous=require('./'+root+'streets/'+key+'-detail.json');
 await plate(browser,key,'base',root+'reference',async(p,shot,log)=>{
   for(const [id,{pose}] of Object.entries(previous.shots))await shot(id,pose)
 },true)
}).catch(e=>{console.error(e.stack.slice(0,560));process.exitCode=1})

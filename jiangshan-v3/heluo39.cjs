// The journey remains in 211. The occupied city is an explicitly separate
// reconstruction, visible in place to avoid a temporal jump in terrain.
const period='东汉盛时原貌·推想复原（非211年实景）';
exports.guide=s=>s.replace('  function draw(){',`  const era=document.createElement('div');
  era.id='luoyang-era';era.hidden=true;
  era.textContent='${period}';
  era.style.cssText='position:fixed;top:clamp(68px,10vh,93px);left:50%;transform:translateX(-50%);max-width:88vw;background:#242518eb;border:1px solid #aa956a;color:#ffe9bc;font:clamp(13px,1.12vw,17px)/1.6 serif;letter-spacing:.05em;padding:4px 14px;pointer-events:none;text-align:center;border-radius:2px;z-index:4';
  ui.appendChild(era);
  function draw(){
    era.hidden=!(cam[2]<=26&&hypot(cam[0]-73,cam[1]+11)<8.6);
`);
exports.scene=s=>s
 .replace('[-72,-62,-40','[-70.65,-62,-40')
 .replace(/^ +\['秦函谷关'.*$/m,'')
 .replace("layer='pass';keep38('秦函谷关',-73,-29,1.56,true);layer='always';",'')
 .replace("W:'秦关'","W:'崤函旧道'").replace("'旧关'","'崤函旧道'")
 .replace('此处展示东汉盛时宫城与街市的推想复原。',period+'。')
 .replace("t=>({...t,x:t.x-dxEast})","t=>({...t,x:t.x-dxEast,ends:t.ends.map(([u,...v])=>[u-dxEast,...v]),points:t.points.map(([u,...v])=>[u-dxEast,...v])})")
 .replace("if(name==='剑阁')spec[6]=true;",`if(name==='汉函谷关'){spec[3]='guard';spec[4]=0xb39b74;spec[5]=0x875739}`)
 .replace("capital=id==='长安'||id==='成都'","capital=id==='洛阳'||id==='长安'||id==='成都'")
 .replace('const gate=gate39(code,',`if(id==='洛阳'){
     // Palace approach, granary road, ceremonial axis, market entrance.
     spec[3]=['hall','low','imperial','gallery'][i];
     spec[1]=[.284,.263,.307,.275][i];spec[2]=[.475,.432,.521,.444][i];
     spec[4]=0xb59c74;spec[5]=i===2?0x874833:0x865c43;
   }
   const gate=gate39(code,`)
 .replace('palace38(74.71,-13.78,2.16,1.21,.209);', `// Northeast granaries and armoury. Raised stores on either side of a paved yard.
  for(let u of [1.282,2.319]){
   R(u,-3.541,.847,.446,.241,'barn');
   R(u,-2.095,.817,.378,.206,u<2?'barrack':'barn',2)
  }
  L(.77,-2.816,2.91,-2.816,.178);
  F(.812,-3.98,2.82,-3.98,.135);
  F(2.81,-3.98,2.81,-3.012,.133);F(2.81,-2.624,2.81,-1.739,.133);
  S(.981,-3.069,3);S(2.379,-2.452,4);`)
 .replace('0xbeb7a6,3','0xb6a07a,3.25').replace('0x9ba19c,3','0xa49478,5.31')
 .replace(/ house\(0,h,0,w\*\.74[\s\S]*?shade\(x,z,w\*\.72/, ` if(z< -12&&x<73){
  house(0,h,-.12,w*.615,d*.466,.418,1);
  for(const s of [-1,1])house(w*.406*s,h,.04,w*.12,d*.693,.214,1);
  // Shaded audience terrace. Keep the central flight open.
  for(let j=-3;j<=3;j++)if(j)box(.196*j,h,.467,.028,.237,.03,0x844833,6.21);
  box(0,h+.211,.467,1.294,.033,.043,0x784e36,6.12);
  roof(0,h+.239,.413,1.399,.307,.089,0x505450,false)
 }else{
  house(0,h,-.161,w*.68,d*.473,.326,1);
  for(let s of [-1,1])house(w*.341*s,h,.372,w*.156,d*.221,.202,1);
 }
 shade(x,z,w*.72`)
 .replace(/ (circuit37\(id,\{x,z,r,b,gates:new Set\('NESW'\).*?;)\n([\s\S]*?\n \}\);)\n eastMarket/,' $2\n $1\n eastMarket')
 .replace(/  (circuit37\(id,\{x,z,r,b,routes,gates:new Set\(Object.keys.*?;)\n([\s\S]*?\n  \}\))\n \}\n eastMarket/,'$2;\n  $1\n }\n eastMarket');

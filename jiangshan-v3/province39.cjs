// Per-edition workbench. No implicit loop over the other maps.
const fs=require('node:fs'),read=n=>fs.readFileSync(n,'utf8').replaceAll('\r\n','\n');
const {model}=require('./town39.cjs'),{lod39,blend39}=require('./lod39.cjs');
const key=process.argv[2],root='evidence/v39/'+key+'/';
const file=root+require('./'+key+'.cjs').name+'整肃试游.html';
function cleaned(s){
 return model(s,false)
 .replace(/function enclosure\(site,plan\)\{[\s\S]*?\n\}\n/,'')
 .replace(/function tower38\([\s\S]*?\n\}\nfunction portal\([\s\S]*?\n\}\n/,'')
 .replace(/(return gorge39\(name,x,z,a\);)[\s\S]*?\n\}/,'$1\n}')
 .replace(/(return postern39\(id,site,rise,styles,cuts\);)[\s\S]*?\n\}\nfunction county37/,'$1\n}\nfunction county37')
}
function scene(s){
 if(key==='jing')return require('./jing39.cjs')(cleaned(s));
 if(key==='han')return require('./basin39.cjs').han(cleaned(s));
 if(key==='heluo')return require('./heluo39.cjs').scene(cleaned(s));
 if(key==='south')return require('./south39.cjs')(model(s,false));
 if(key!=='north')throw Error('pending regional review');
 s=model(s,false)
 .replace('function oldThroat(){',read('north39.js')+'\nfunction oldThroat(){')
 .replace("keep38('鸡鹿塞',-54.9,-30,.12)",`const axis=roads.find(r=>r.name==='旧塞').path;
 const [u,v]=axis.reduce((a,b)=>abs(a[1]+30)<abs(b[1]+30)?a:b);
 keep38('鸡鹿塞',u,v,.12) ;
 jilu39()`)
 .replace('hypot(u+54.9,w+30)<1.67','hypot(u+54.9,w+30)<1.67||hypot(u+55.36,w+26.45)<1.75||keeps38.some(k=>hypot(k.x-u,k.z-w)<2.25)')
 .replace('[-53.8,-26.42]','[-52.34,-25.74]')
 .replace("const tint=k===0?0x938872:k===4?0xb19b77:color;", "const tint=k===0?0x938872:k===4?0xb19b77:color; ")
 .replace('if(kind===3&&drawing37==="wall")kind=3.25;', 'if(kind===3&&drawing37==="wall")kind=3.25; if(ox< -52&&ox> -57&&oz> -32&&oz< -25&&kind>=3&&kind<3.3)kind=3.36;')
 .replace('const u=side*.326','const u=side*(gate.g+.065)')
 .replace('edition.life();','jiluBench39();edition.life();')
 .replace("if(name==='剑阁')spec[6]=true;",`if(name==='鸡鹿塞'){spec[1]=.297;spec[2]=.488;spec[4]=0x998f77;spec[5]=0x886849}
 if(name==='高阙'){spec[4]=0xb2936c;spec[5]=0x866546}
 if(name==='稒阳'){spec[3]='guard';spec[4]=0xa69371;spec[5]=0x8c684b}`)
 .replace('const west=ease(1.54,4.06,abs(x+20.8-.49*sin(z*.93)));',`// Widen the two dry washes into their fans; retain sloping spurs.
   const w=x+20.91-.45*sin(z*1.17+.54)+.137*n(z*.69,6.);
   const apronW=ease(-31,-26,z);
   const west=ease(.451+.54*apronW,3.25+.56*sin(z*.724),abs(w));
   const e=x-61.18+.71*sin(z*.624-.28)-.26*n(z*.72,1);
   const east=ease(.418+.341*ease(-31,-26,z),3.22+.463*sin(z*.69),abs(e));`)
 .replace('ease(1.44,4.12,abs(x-61+sin(z*.53)))','east')
 .replace("['塞道',-29],['稒阳',-30]","['塞道',-35.49],['稒阳',-32.82]")
 .replace('[-20.7,-29,6.2,.12,.46,.81]','[-20.96,-35.49,5.25,.121,.63,.934]')
 .replace('[-21,-30,10,3.06,.33,1.66]','[-20.95,-35.49,10,3.06,.519,1.66]')
 .replace('五原郡属县，包头西南一带。','五原郡属县。北河聚落沿用旧垣内院，')
 .replace('按哈隆格乃沟口石障遗存推演。汉末实守未明，以完整石障示意关防。','南口西台方障取遗址格局，谷中关卡为推想。汉末实守未明。')
 .replace('if(span<18)','if(span<22)');
 return s
}
function finish(render,shaders,guide){
 render=lod39(render);
 shaders=blend39(shaders).replace('float lit=softShade(p,slope)','float lit=softShade(p+normal*(.047*(1.-abs(normal.y))),slope)')
  .replace('base*=(.904+.105*tex.r)*(.83+.17*smoothstep(.04,.54,P.y));',read('earth39.glsl'))
  .replace('tex.g=.5;',`tex.g=.5;
    if(info.x>3.32){
      float row=lift*10.8;
      float grainX=section.x*4.8+floor(row)*.63+.17*(grain.g-.5);
      float joint=min(abs(fract(row)-.5),abs(fract(grainX)-.5));
      base=mix(base,vec3(.607,.57,.477),.48);
      base+=.104*(texture(noiseTex,floor(vec2(grainX,row)+.5)*.017).r-.5);
      base*=1.-.127*(1.-smoothstep(.0,.075,joint))*(1.-smoothstep(.035,.128,fwidth(row)));
    }`)
  .replace('if(info.x>5.5)base*=',read('surface39.glsl')+'\n else if(info.x>5.5)base*=');
 guide=guide.replace('for(const point of edition.points)add(...point);',`for(const point of edition.points){
   const pass=keeps38.find(t=>t.name===point[0]);
   if(pass)point[1]=[pass.x,pass.z];
   add(...point)
  }`);
 if(key==='heluo')guide=require('./heluo39.cjs').guide(guide);
 if(key==='han')({render,shaders}=require('./basin39.cjs').rise(render,shaders));
 return {render,shaders,guide}
}
fs.mkdirSync(root,{recursive:true});require('./editions.cjs').build(key,{scene,finish,file})
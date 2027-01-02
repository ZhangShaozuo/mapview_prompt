// Pack the Three Roads workbench. Shared files remain usable by all five
// neighbours. National promotion is deliberately not part of this builder.
const fs=require('fs'),read=name=>fs.readFileSync(name,'utf8').replaceAll('\r\n','\n');
const {adjust,gauge,detail,contact,channel,arc}=require('./du39.cjs');
const root='evidence/v39/three/',study=process.argv[2]!=='map';
const files={pilot:'门墙实地试作',map:'三道整肃试游'};
const file=root+files[study?'pilot':'map']+'.html';
module.exports={root,file,files};
function model(s){
 s=s.replace('const keeps38=[];',read('gate39.js')+'\n'+read('steps39.js')+'\n'+read('defense39.js')+'\nconst keeps38=[];')
 .replace('function keep38(name,x,z,a,taper=false){',"$&\n "+(study?"if(name==='剑阁') ":"")+"return gorge39(name,x,z,a);")
 .replace('function circuit37(id,site,rise,styles,cuts=[.198,.213,.172,.22]){',"$&\n "+(study?"if(['南郑','汉城','乐城','祁山堡'].includes(id)) ":"")+"return postern39(id,site,rise,styles,cuts);")
 .replace('k===0?0x646966:k===4?0x939893:color','k===0?0x938872:k===4?0xb19b77:color')
 .replace(/const west=id==='汉城';[\s\S]*?return true/, `const west=id==='汉城',oldLayer=layer;layer='han229';
  block37(id,()=>{
   // Facing stores and bunks flank a cart-width drill street. The two
   // garrisons reverse their supply yards and have different subdivisions.
   const side=west?1:-1;
   for(const s of [-1,1]){
    R(s*.257,.376*side,.408,.137,.151,west?'barrack':'barn',side>0?2:0);
    if(west)R(s*.236,-.358,.366,.133,.149,'barn');
   }
   if(!west){
    R(.115,.338,.625,.156,.181,'barrack',2);
    S(-.331,.337,2)
   }
   L(-.694,0,.694,0,.339);L(-.237,-.22,.274,-.22,.096);
   S(.315,.211*side,2)
  });
  circuit37(id,{...site,r:.791,b:west?.831:.797},.407,Array(4).fill('field'),[.143,.154,.137,.158]);
  layer=oldLayer;return true`)
 .replace("R(.399*s,-.169,.521,.184,.18","R(.387*s,-.075,.379,.139,.159")
 .replace("S(.404*s,.26,3","S(.395*s,.222,2");
 return s
}
function build(name){
 let s=read(name);
 if(name==='land.js')s=adjust(s);
 if(name==='model.js')s=model(s);
 if(name==='stories.js')s=s.replace("function active(tag){","$&\n  if(tag==='han229')return chapter!==1; if(tag==='gate-open')return chapter!==2&&!hideFort; if(tag==='gate-shut')return chapter===2&&!hideFort;")
  .replace(/layer='barrier';base\(0,ground\(0,30\),30\);[\s\S]*?layer='263';/,"layer='263';");
 if(name==='motion.js')s=contact(s);
 if(name==='detail.js')s+='\n'+read('weir39.js');
 if(name==='guide.js')s=s.replace('for(let s of points){','for(let s of points){\n      if(chapter===1&&(s.name==="汉城"||s.name==="乐城"))continue;')
  .replace('const sig=[...cam','const sig=[chapter,...cam')
  .replace('沿用今名便于检索。','渠首、竹笼及田渠按秦汉水利原理推想，沿用今名。')
  .replace('汉中西部军粮据点。','建兴七年筑城之说见后世记载，旧址待考。汉中西部军粮据点。')
  .replace("263 年王含守城。","后世文献系筑城于建兴七年，早期城址待考。263 年王含守城。");
 if(name==='shaders.js')s=channel(gauge(s)).replace('if(info.x>5.5)base*=',read('surface39.glsl')+'\n else if(info.x>5.5)base*=');
 if(name==='shaders.js')s=s.replace('base*=(.904+.105*tex.r)*(.83+.17*smoothstep(.04,.54,P.y));',read('earth39.glsl')).replace('float lit=softShade(p,slope)','float lit=softShade(p+normal*(.047*(1.-abs(normal.y))),slope)');
 if(name==='render.js')s=arc(detail(s));
 return s
}
if(require.main===module){
 const page=read('index.html').replace('views/autumn.jpg','data:image/jpeg;base64,'+fs.readFileSync('views/autumn.jpg').toString('base64'))
 .replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,n)=>'<script>\n'+build(n)+'\n</script>');
 fs.mkdirSync(root,{recursive:true});fs.writeFileSync(file,page)
}

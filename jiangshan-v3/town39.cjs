// Pack the Three Roads workbench. Shared files remain usable by all five
// neighbours. National promotion is deliberately not part of this builder.
const fs=require('fs'),read=name=>fs.readFileSync(name,'utf8').replaceAll('\r\n','\n');
const {adjust,gauge,detail,contact,channel,arc}=require('./du39.cjs');
const root='evidence/v39/three/',study=process.argv[2]!=='map';
const files={pilot:'门墙实地试作',map:'三道整肃试游'};
const file=root+files[study?'pilot':'map']+'.html';
module.exports={root,file,files,model,build};
function model(s,onlyPilot=process.argv[2]!=='map'){
 const study=onlyPilot;
 if(!study)s=s.replace(/function bridge\([\s\S]*?const crossings=\[\];/,read('craft39.js')+'\nconst crossings=[];')
  .replace(/function boat\(x,z,turn,scale[\s\S]*?boat\(31\.43/,'boat(31.43')
  .replace('0x829597,6','j%2?0x9d8967:0xac9779,6.12').replace('0x374e58','0x816d50')
  .replace('.11,.04,.49,0xad7945','.11,.04,.49,j%2?0x9e896a:0xafa180,6.12')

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
  layer='precinct228';block37(id+'里',()=>{const d=district37(id+'里',x,z);d.room(-.29,.352,.373,.218,.189,'home',2);d.room(.165,.36,.313,.164,.146,'shed',2);d.stack(.465,.32,2);d.well(-.407,-.35)});
  layer=oldLayer;return true`)
 .replace("R(.399*s,-.169,.521,.184,.18","R(.387*s,-.075,.379,.139,.159")
 .replace("S(.404*s,.26,3","S(.395*s,.222,2");
 return s.replace("R((id==='上邽'?.429:.513)*r*c,.521*b,(id==='上邽'?.37:.508)*r,.244*b","R((id==='上邽'?.429:small?.433:.513)*r*c,(small?.495:.521)*b,(id==='上邽'?.37:small?.421:.508)*r,.244*b")
  .replace("R(-.67*r*c,.496*b,.251*r,.289*b","R(-(small?.585:.67)*r*c,(small?.477:.496)*b,(small?.201:.251)*r,(small?.195:.289)*b")
  .replace("R(-.291*r*c,.501*b,.282*r,.276*b","R(-.291*r*c,(small?.462:.501)*b,(small?.229:.282)*r,(small?.196:.276)*b")
  .replace('R(-.319*r,.562*b,.269*r','R(-.362*r,.503*b,.213*r')
  .replace('R(-.668*r,.558*b,.278*r','R(-.668*r,.491*b,.248*r')
  .replace('R(-.505*r,-.557*b','R(-(small?.424:.505)*r,-(small?.548:.557)*b').replace('R(.544*r,-.546*b','R((small?.44:.544)*r,-(small?.54:.546)*b')
  .replace('R(-.518,-.483,.51','R(-.518,-.424,.51').replace('R(.544,-.463,.48','R(.544,-.427,.48')
  .replace('R(.461,-.459,.596','R(.461,-.415,.596').replace('R(-.554,-.492,.534','R(-.554,-.438,.534')
  .replace('R(.387*s,-.075,.379,.139', 'R(.361*s,-.075,.379,.122')
  .replace('R(-.554,-.438', 'R(-.554,-.429')
}
function build(name){
 let s=read(name);
 if(name==='land.js')s=adjust(s).replace('const target=mix(.275,y,ease(.475,.83,pad[i]));',`const s=floor(i/W)/S-Z-30;
    // Distribute the change of grade over the trail on both sides of the
    // saddle. The cut/fill cap still applies to the entire road pass.
    const pitch=name==='金牛'?.344*max(-.222,min(.222,s))*ease(1.518,.275,abs(s))*ease(.377,.164,d):0;
    const target=mix(.275,y+pitch,ease(.475,.83,pad[i]));`).replace('f*=ease(.14,1.12,abs(floor(i/W)/S-Z-30))','f*=mix(1,ease(.14,1.12,abs(floor(i/W)/S-Z-30)),ease(.234,.493,d))');
 if(name==='model.js'){
  s=model(s);
  if(process.argv.includes('--garrison'))s=s.replace(/const west=id==='汉城';?[\s\S]*?(?=layer='precinct228';)/,()=>read('garrison40.js')+'\n  ')
 }
 if(name==='plains.js'&&process.argv.includes('--garrison'))s=s
  .replace("['汉城',.32,-.358,1.37,false],","")
  .replace('figure(43.907,.424,iron,.37);', `{
    const prior=layer;
    layer='han229';
    figure(43.764,.533,iron,.17);
    figure(29.2,.321,iron,-2.75);
    layer=prior
   }`);
 if(name==='stories.js')s=s.replace("function active(tag){","$&\n  if(tag==='precinct228')return chapter===1; if(tag==='han229')return chapter!==1; if(tag==='gate-open')return chapter!==2&&!hideFort; if(tag==='gate-shut')return chapter===2&&!hideFort;")
  .replace(/layer='barrier';base\(0,ground\(0,30\),30\);[\s\S]*?layer='263';/,"layer='263';");
 if(!study&&name==='passes.js')s=s.replace("22,1.13,-1.718","22.42,1.08,-1.718").replace("-7.1,13,.282","-9.55,11.32,.282").replace("28.44,-29.03,-2.463","31.54,-30.81,-2.463").replace("5.47,18.92,.98","6,18.43,.98");
 if(!study&&name==='guide.js')s=s.replace(/add\('(葭萌关|散关|阳平关|白水关)',\[[^\]]+\]/g,(_,id)=>"add('"+id+"',keeps38.filter(k=>k.name==='"+id+"').map(k=>[k.x,k.z])[0]");
 if(name==='motion.js')s=contact(s);
 if(name==='detail.js')s+='\n'+read('weir39.js');
 if(name==='guide.js')s=s.replace('for(let s of points){','for(let s of points){\n      if(chapter===1&&(s.name==="汉城"||s.name==="乐城"))continue;')
  .replace('const sig=[...cam','const sig=[chapter,...cam')
  .replace('沿用今名便于检索。','渠首、竹笼及田渠按秦汉水利原理推想，沿用今名。')
  .replace('汉中西部军粮据点。','建兴七年筑城之说见后世记载，旧址待考。汉中西部军粮据点。')
  .replace("263 年王含守城。","后世文献系筑城于建兴七年，早期城址待考。263 年王含守城。");
 if(name==='shaders.js')s=channel(gauge(s)).replace('if(info.x>5.5)base*=',read('surface39.glsl')+'\n else if(info.x>5.5)base*=');
 if(name==='shaders.js')s=s.replace('base*=(.904+.105*tex.r)*(.83+.17*smoothstep(.04,.54,P.y));',read('earth39.glsl')).replace('float lit=softShade(p,slope)','float lit=softShade(p+normal*(.047*(1.-abs(normal.y))),slope)');
 if(name==='render.js')s=require('./lod39.cjs').lod39(arc(detail(s)));
 if(name==='shaders.js')s=require('./lod39.cjs').blend39(s);
 if(name==='detail.js')s=s.replace('if(span<18)','if(span<22)')
  .replace('if(sample(road,u,v)<.042', 'if(keeps38.some(t=>abs(u-t.x)<2&&abs(v-t.z)<2&&abs((u-t.x)*cos(t.a)+(v-t.z)*sin(t.a))<t.reach+.12&&abs((v-t.z)*cos(t.a)-(u-t.x)*sin(t.a))<.35+h*.146))continue;\n     if(sample(road,u,v)<.042');
 return s
}
if(require.main===module){
 const page=read('index.html').replace('views/autumn.jpg','data:image/jpeg;base64,'+fs.readFileSync('views/autumn.jpg').toString('base64'))
 .replace(/<script defer src="([a-z]+\.js)"><\/script>/g,(_,n)=>'<script>\n'+build(n)+'\n</script>');
 fs.mkdirSync(root,{recursive:true});
 const variant=process.argv.includes('--garrison')?'garrison':process.argv.includes('--prior')?'prior':null;
 if(variant&&study)throw Error('Use map with --'+variant);
 if(variant)fs.mkdirSync(root+'../speed',{recursive:true});
 fs.writeFileSync(variant?root+'../speed/'+variant+'.html':file,page)
}

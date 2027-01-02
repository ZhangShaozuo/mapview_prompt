// Build independent regional pages from the shared generators. Only the
// packer visits every parent stand for the clipped north and east strips.
const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
function swap(src,needle,to){
 const result=src.replace(needle,()=>to);
 if(result===src)throw Error('source anchor changed '+needle);
 return result
}
function source(key){
 const src=fullSource(key);
 if(key==='heluo'||key==='north')return require('./regional37.cjs').compileStrip(src,key==='heluo');
 return src
}
function fullSource(key){
 if(require('./'+key+'.cjs').join)return require('./basin.cjs').source(read,key);
 if(key==='heluo')return require('./east.cjs').source(read);
 if(!['north','south'].includes(key))throw Error(key);
 const north=key==='north';
 let land=read('land.js');
 // The southern bank profile extends beyond the five-unit strip of the
 // parent river. Keep the source grid unchanged until the regional layout.
 if(!north)land=swap(land,'max(a[2],b[2]),5,','max(a[2],b[2]),newPlots===160?12:5,');
 // Advance the same stream even outside the shared band. Omit the separate
 // rock scatter pass, which follows the last parent tree draw.
 let model=swap(read('model.js'),/scattering=true;[\s\S]*?connectPlains\(\);/,
   north?'seed=2853643414; connectPlains();':'seed=1756753699; connectPlains();');
 model='var newPlots;\n'+model.replace('wet=z>7||z>0&&x<47&&x>22','wet=newPlots?newPlots>0:z>7||z>0&&x<47&&x>22').replace('height[i]>(x>34','!newPlots&&height[i]>(x>34').replace('if((x+u>8','if(!newPlots&&((x+u>8').replace('abs(z+v-30)<5))','abs(z+v-30)<5)))');
 model=model.replace("name==='蒲坂津'||","['塬梁','津道'].includes(name)||name==='蒲坂津'||");
 if(!north)model=swap(model,"let type=['塬梁','津道'].includes(name)||",
   "let type=(newPlots&&head(...p)<.1&&hypot(p[0]-q[0],p[1]-q[1])>1.95)||");
 let story=read('stories.js').split('const granite=')[0];
 if(!north)story=story.replace("if(tag==='always')","if(tag==='settled')return chapter!==1; if(tag==='may')return chapter===1; if(tag==='always')");
 // Keep the released northern page byte-reproducible. It has a single
 // elevation for open water. Only the southern lake needs a raised plane.
 let region=read('region.js');
 if(!north)region=swap(region,'if(water[k]<.54||road[k]<.24','if(pad[k]<.28||water[k]<.54||road[k]<.24');
 if(north)region=region.replace('edition.datum||(()=>0)','()=>0').replace('mix(y+head(x,z),','mix(y,');
 return [land,model,story,north?'':read('plains.js').split('// The low upstream nose')[0]+'seed=saved;}',read(key+'.js'),'const standHistory='+read('trees-'+key+'.json')+';',region,read('detail.js')].join('\n')
}
function build(key,trial){
 const local=require('./'+key+'.cjs').join,north=key==='north'||key==='heluo'||local;
 let src=source(key);
 if(trial)src=trial.scene(src);
 const {edition,chunks}=Function(src+';return {edition,chunks}')();
 const {name,title,year,keys,shader,query}=edition;
 let page=read('index.html').replaceAll('三道',name).replace('V3.7 试用 · 城郭山河','V3.7 试用 · '+title)
   .replace('234 年',year+' 年').replace('葭萌、石门',query)
   .replace(/Z 褒斜.*?1–4/,'Z '+keys[0]+' · X '+keys[1]+' · C '+keys[2]+'　空格或方向键换镜<br>1–4');
 if(key==='han')page=page.replace('点击右上方位针','樊北常水视角按空格涨水，按左方向键退水。点击右上方位针');
 const cover=local?'evidence/v36/'+key+'/front.jpg':key==='heluo'?'evidence/v36/heluo/front.jpg':'evidence/'+key+'/first.jpg';
 page=page.replace('views/autumn.jpg',fs.existsSync(cover)?'data:image/jpeg;base64,'+fs.readFileSync(cover).toString('base64'):'data:,');
 let render=swap(read('render.js'),/const sequences=\[[\s\S]*?\n\];/,'const sequences=edition.trips;');
 render=swap(render,/const order=.*?;/,'const order=sequences.map(row=>row.map((_,i)=>i));');
 render=swap(render,/if\(cut!==[\s\S]*?\n  }/,'');
 render=render.replace('changeSeason([1,0,2][k])','changeSeason(edition.seasons[k])').replace('if(chapter!==a)changeSeason([1,0,2][a]);','if(chapter!==a)changeSeason(edition.seasons[a]);')
   .replace('x< -76||x>119||z< -86||z>83','x< -121||x>121||z< -91||z>91')
   .replace('setView([8,10,distance','setView([0,0,Math.max(196,distance)')
   .replace(/  if\(e.code==='Key[VHT]'\).*\n/g,'');
 let motion=read('motion.js').replace('-76,119','-121,121').replace('-86,83','-91,91');
 let guide=swap(read('guide.js'),/  const cities=[\s\S]*?  function at\(x,y\)/,'  for(const point of edition.points)add(...point);\n  function at(x,y)');
 guide=swap(guide,/const titles=\[[\s\S]*?\n  \];/,'const titles=edition.names;');
 guide=guide.replaceAll('[234,228,263][chapter]','edition.year').replaceAll('[234,228,263][a]','edition.year')
    .replace('[1,0,2][a]','edition.seasons[a]').replace(/const trip=s.view.*;/,'const trip=s.view;')
    .replace(/\[.褒谷.,.褒谷栈道.*?\.map\(n=>points/,'edition.menu.map(n=>points')
    .replace(/else if\(s.name==='都江堰'[\s\S]*?else setView/,'else setView');
 if(edition.when)guide=guide.replace("+' 年 · '+'春夏秋冬'","+' 年 · '+(edition.when?.[chapter]||'')+'春夏秋冬'");
 let shaders=swap(read('shaders.js'),/return 1\.48\*smoothstep[\s\S]*?;/,edition.glslDatum||'return 0.;')
    .replace('vec3(.812,.643,.416),smoothstep(.14,.81,path)',north?'vec3(.812,.643,.416),smoothstep(.14,.81,path)':'vec3(.92,.722,.475),smoothstep(.12,.74,path)').replace('vec2 flow=dir*.347;',edition.flow||'vec2 flow=dir*.347;')
   .replace('c+=vec3(.21,.234,.218)*foam',north?'c+=vec3(.21,.234,.218)*foam':'foam+=smoothstep(.68,.86,swell.g+.7*micro.y)*smoothstep(1.5,3.25,abs(P.x+47.))*(1.-smoothstep(3.,6.,abs(P.z-26.)));c+=vec3(.41,.424,.398)*foam').replace('f=max(f,smoothstep','f*=1.-.42*smoothstep(90.,180.,span); f=max(f,smoothstep')
   .replace('float rock=1.',shader+'\n  float rock=1.');
 if(!north)shaders=swap(shaders,'if(info.x>.5&&info.x<1.5)base=',`if(info.x<.5&&season>1.5&&season<2.5){
    float wetSlope=smoothstep(-68.,-53.,P.z)*smoothstep(.24,2.6,P.y);
    vec3 laurel=mix(vec3(.10,.224,.115),vec3(.392,.507,.156),t);
    base=mix(base,laurel,wetSlope*(.59+.34*smoothstep(.32,.61,t)));
  }
  if(info.x>.5&&info.x<1.5)base=`);
 if(local&&edition.start)render=swap(render,'else{select(0,1);changeSeason(2)','else{select('+edition.start.join(',')+');changeSeason(2)');
 if(key==='north'||key==='heluo')({src,render,motion}=require('./regional37.cjs').prepare(read,src,chunks,render,motion));
 if(trial)({render,shaders,guide}=trial.finish(render,shaders,guide));
 const scripts=[src,shaders,motion,read('metrics.js'),render,guide];
 page=swap(page,/<script defer[\s\S]*?<\/body>/,scripts.map(s=>'<script>\n'+s+'\n</script>').join('\n')+'\n</body>');
 fs.writeFileSync(trial?.file||'江山行-'+name+'.html',page.replace(/[ \t]+$/gm,'').trimEnd()+'\n')
}
module.exports={source,build}

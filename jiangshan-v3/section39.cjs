// Draw engine coordinates (north up) directly from the packed page.
const fs=require('fs'),folder='evidence/v39/three/',src=fs.readFileSync(folder+'三道整肃试游.html','utf8');
const js=Array.from(src.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
new Function('fs','folder',js.slice(0,8).join('\n')+'\n('+plan.toString()+')()')(fs,folder);
function plan(){
 const svg=(w,h,content)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="#f5f1e5"/>'+content+'</svg>';
 let paper='';
 for(const [i,t] of log39.passes.entries()){
  const {x,z,name,a,ends,route}=t,f=67;
  const uv=(p,q)=>[(245+(p-x)*f).toFixed(2),(236+(q-z)*f).toFixed(2)];
  let rows='';
  for(let j=-40;j<=40;j++)for(let k=-45;k<=45;k++){
   const X=x+k*.076,Z=z+j*.076,[u,v]=uv(X,Z);
   const h=ground(X,Z),dry=h>=head(X,Z),grade=hypot(ground(X+.06,Z)-ground(X-.06,Z),ground(X,Z+.06)-ground(X,Z-.06))/.12;
   const color=dry?'hsl(42,23%,'+round(88-26*sat(grade)-23*sat((h-t.y)*.72))+ '%)':'#668f95';
   rows+='<rect x="'+u+'" y="'+v+'" width="5.4" height="5.4" fill="'+color+'"/>'
  }
  const road=roads.find(r=>r.name===route).path.filter(([X,Z])=>hypot(X-x,Z-z)<3.4).map(p=>uv(...p).join(','));
  rows+='<polyline stroke="#fef1ca" stroke-width="10" fill="none" points="'+road.join(' ')+'"/>';
  const u=cos(a),v=sin(a),pair=(dx,dz)=>uv(x+dx,z+dz).join(',');
  const path=(color,coords,w)=>'<polyline stroke="'+color+'" fill="none" stroke-width="'+w+'" points="'+coords.join(' ')+'"/>';
  rows+=path('#ae4326',[pair(v*1.3,-u*1.3),pair(-v*1.32,u*1.32)],3);
  rows+=path('#ae4326',[pair(-v*1.12+u*.121,u*1.12+v*.121),pair(-v*1.32,u*1.32),pair(-v*1.12-u*.121,u*1.12-v*.121)],4);
  for(let k=0;k<2;k++){
   const d=(k?1:-1)*.269;
   rows+=path('#3e483d',[pair(u*d,v*d),uv(...ends[k]).join(',')],9)
  }
  paper+='<g transform="translate('+i%3*500+' '+floor(i/3)*481+')">'+rows+'<text x="18" y="468" font-size="19" fill="#564734">'+name+'　'+route+'道　'+(a*180/PI).toFixed(1)+'°</text></g>'
 }
 fs.writeFileSync(folder+'axes.svg',svg(1500,968,paper));
 const reach=log39.passes.find(t=>t.name==='潼关'),slope=[];
 for(let j=0;j<=120;j++){
  const z=-34+j/12,h=ground(reach.x,z),g=sample(water,reach.x,z);
  slope.push({z,h,depth:head(reach.x,z)-h,water:g,road:sample(road,reach.x,z),slope:hypot(ground(reach.x+.1,z)-ground(reach.x-.1,z),ground(reach.x,z+.1)-ground(reach.x,z-.1))/.2})
 }
 fs.writeFileSync(folder+'terrace.json',JSON.stringify(slope,null,1))
}

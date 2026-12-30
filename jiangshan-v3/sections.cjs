// Run after pack. Cross-sections normal to the path at the greatest dry cut.
const fs=require('node:fs'),key=process.argv[2],dir='evidence/v35/'+key+'/';
const src=key==='three'?['land','model','stories','plains','passes','detail','motion'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n'):require('./editions.cjs').source(key);
const data=Function(src+';return ('+survey.toString()+')()')();
function survey(){
 let rows=[];
 for(const {name,path,w} of roads){
   if(name==='栈')continue;
   let maxCut=-Infinity,fill=0,worst=0,center;
   for(let i=1;i<path.length;i++){
     const [x,z]=path[i],[u,v]=path[i-1],l=hypot(x-u,z-v);
     if(l<.001||min(sample(water,x,z),sample(water,u,v))<.3)continue;
     const cut=sample(natural,x,z)-ground(x,z);
     if(cut>maxCut){center=[x,z,(v-z)/l,(x-u)/l];maxCut=cut}
     fill=max(-cut,fill);worst=max(worst,abs(ground(x,z)-ground(u,v))/l)
   }
   if(!center)continue;
   const [x,z,a,b]=center;
   const section=Array.from({length:81},(_,j)=>{
     const t=(j-40)*.05,u=x+a*t,v=z+b*t;
     return [t,sample(natural,u,v),ground(u,v)]
   });
   rows.push({name,w,center,maxCut,fill,worst,section})
 }
 const walls=typeof passChecks==='undefined'?[]:passChecks.map(({route,sign,run})=>({route,sign,start:run[0],end:run.at(-1),sections:run.length}));
 return {rows,walls}
}
fs.writeFileSync(dir+'sections.json',JSON.stringify(data,(_,v)=>typeof v==='number'?+v.toFixed(4):v));
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="850" height="'+(65+135*data.rows.length)+'" style="background:#fbf7eb;font:16px serif"><text x="20" y="30">道路横断面　绿线为整形前　赭线为整形后　横向 ±2　高程为图内单位</text>';
data.rows.forEach(({name,maxCut,worst,section},i)=>{
 const all=section.flatMap(a=>a.slice(1)),low=Math.min(...all),high=Math.max(...all);
 svg+='<g transform="translate(20 '+(55+i*135)+')"><text y="32">'+name+'</text><text y="58">挖深 '+Math.max(0,maxCut).toFixed(2)+'</text><text y="82">最大坡比 '+worst.toFixed(2)+'</text><path d="M480 0v110" stroke="#ccc"/>';
 for(let k of [1,2])svg+='<polyline fill="none" stroke="'+(k===1?'#38684f':'#b55a2f')+'" stroke-width="2.5" points="'+section.map((a,j)=>(160+j*8)+','+(106-100*(a[k]-low)/Math.max(.3,high-low)).toFixed(2)).join(' ')+'"/>';
 svg+='</g>'
});
fs.writeFileSync(dir+'sections.svg',svg+'</svg>');console.table(data.rows.map(({name,maxCut,worst})=>[name,+maxCut.toFixed(3),+worst.toFixed(3)]))

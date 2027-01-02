// Geometric checks only. A successful run does not validate the ancient sites.
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=new Function('assert','fs',['land','model','stories','plains','passes','detail','motion'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+'\n('+inspect.toString()+')()');
run(assert,fs);
function inspect(){
  let checked=0,largest=-1;
  const widths={},errors=new Set();
  // Check passage against the actual permanent mesh, including both gate leaves.
  // Check each gate against its own terrace datum. Test full route width and 0.310 headroom.
  const checkGate=(x,z,side,w,name)=>{
    const [dx,dz]=({E:[1,0],W:[-1,0],N:[0,-1],S:[0,1]})[side];
    const datum=circuits.find(t=>t.id===name).datum??.275;
    for(let j=-18;j<=10;j++){
      const u=x+dx*j*.035,v=z+dz*j*.035;
      if(ground(u,v)>datum+.032||ground(u,v)<datum-.064)errors.add(name+' '+side+' grade '+ground(u,v));
      for(let k=-4;k<=4;k++){
        const a=u-dz*k*w/4,b=v+dx*k*w/4;
        for(const f of surfaces.get(cellKey(a,b))||[]){
          if(f.layer!=='always'||a<f.x-.001||a>f.X+.001||b<f.z-.001||b>f.Z+.001||f.Y<datum+.027||f.y>datum+.337)continue;
          errors.add([name,side,'blocked',f.x,f.y,f.z,f.X,f.Y,f.Z].join(' '))
        }
      }
    }
  };
  for(let {x,z,r,b,gates} of sites.filter(s=>s.r)){
    area(x,z,r,b,i=>assert(water[i]>0,'wet city floor'));
    const used=new Set();
    for(let {path,name,w} of roads)for(let j=1;j<path.length;j++){
      const [u,v]=path[j-1],[p,q]=path[j];
      for(let [side,a,c,limit,d,e,other] of [
        ['E',u-x,p-x,r,v-z,q-z,b],['W',x-u,x-p,r,v-z,q-z,b],
        ['S',v-z,q-z,b,u-x,p-x,r],['N',z-v,z-q,b,u-x,p-x,r]
      ]){
        if((a<=limit)===(c<=limit))continue;
        const error=abs(mix(d,e,(limit-a)/(c-a)));
        if(error>other)continue;
        assert(gates.has(side)&&error<.135,name+' at '+x+','+z+' '+side);
        const label=Object.keys(places).find(k=>places[k][0]===x&&places[k][1]===z);
        const key=label+' '+side;
        widths[key]=max(widths[key]||0,2*w);
        checkGate(x+(side==='E'?r:side==='W'?-r:0),z+(side==='S'?b:side==='N'?-b:0),side,w,label);
        used.add(side);checked++;largest=max(largest,error);
      }
    }
    assert.deepEqual(used,gates);
  }
  console.log(widths);
  for(const line of errors)console.error(line);
  assert.equal(errors.size,0);
  for(const {name,p,q,type} of crossings){
    const length=hypot(p[0]-q[0],p[1]-q[1]);
    if(length>3.5)console.warn('review long crossing',name,length);
    for(let a of [p,q])if(!(name==='斜谷'&&a[1]===-13))assert(ground(...a)>head(...a),name);
  }
  // Follow each added channel to its confluence. A submerged bed and an
  // identical water datum are required through the entire spline.
  for(const reach of rivers.slice(14)){
    curve(reach,.055,(_,p)=>{
      assert(sample(water,...p)<0,'dry junction '+p);
      assert(ground(...p)<head(...p),'raised bed '+p)
    })
  }
  for(let a=0;a<3;a++)for(let b=0;b<(a===1?3:2);b++){
    chapter=a;phase=b;
    assert.equal(active('span'),a!==0||b===0);
    assert.equal(active('gate'),!hideFort);
    assert.equal(active('2.1'),a===2&&b===1);
    assert.equal(['234','228','263'].filter(active).length,1);
  }
  const climbs={};
  for(const {name,path} of roads){
    const slopes=[];
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i],[a,b]=path[i-1],l=hypot(x-a,z-b);
      if(l<.001||min(sample(water,a,b),sample(water,x,z))<.3||name==='栈')continue;
      slopes.push(abs(ground(x,z)-ground(a,b))/l)
    }
    if(!slopes.length)continue;
    slopes.sort((a,b)=>a-b);
    assert(slopes.at(-1)<1.01,name+' sharp break in dry profile');
    climbs[name]=[slopes.length,+slopes[floor(.95*slopes.length)].toFixed(3),+slopes.at(-1).toFixed(3)]
  }
  for(let {trees:t} of chunks.values())for(let i=0;i<t.length;i+=8){
    const [x,y,z,h]=t.slice(i,i+4),r=.027+.067*h;
    assert(y<=min(ground(x+r,z),ground(x-r,z),ground(x,z-r),ground(x,z+r))+.004,'tree base '+x+','+z)
  }
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({roots,widths,climbs,keeps:keeps38,bridgeCount},null,1));
  console.log({cities:sites.filter(s=>s.r).length,checked,largest,bridgeCount,crossings:crossings.length,treeCount});
}

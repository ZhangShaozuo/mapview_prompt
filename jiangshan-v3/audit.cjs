// Geometric checks only. A successful run does not validate the ancient sites.
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=new Function('assert',['land','model','stories'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+'\n('+inspect.toString()+')()');
run(assert);
function inspect(){
  let checked=0,largest=-1;
  for(let {x,z,r,b,gates} of sites.filter(s=>s.r)){
    area(x,z,r,b,i=>assert(water[i]>0,'wet city floor'));
    const used=new Set();
    for(let {path,name} of roads)for(let j=1;j<path.length;j++){
      const [u,v]=path[j-1],[p,q]=path[j];
      for(let [side,a,c,limit,d,e,other] of [
        ['E',u-x,p-x,r,v-z,q-z,b],['W',x-u,x-p,r,v-z,q-z,b],
        ['S',v-z,q-z,b,u-x,p-x,r],['N',z-v,z-q,b,u-x,p-x,r]
      ]){
        if((a<=limit)===(c<=limit))continue;
        const error=abs(mix(d,e,(limit-a)/(c-a)));
        if(error>other)continue;
        assert(gates.has(side)&&error<.135,name+' at '+x+','+z+' '+side);
        used.add(side);checked++;largest=max(largest,error);
      }
    }
    assert.deepEqual(used,gates);
  }
  for(const {name,p,q,type} of crossings){
    const length=hypot(p[0]-q[0],p[1]-q[1]);
    if(length>3.5)console.warn('review long crossing',name,length);
    for(let a of [p,q])if(!(name==='斜谷'&&a[1]===-13))assert(ground(...a)>head(...a),name);
  }
  for(let a=0;a<3;a++)for(let b=0;b<(a===1?3:2);b++){
    chapter=a;phase=b;
    assert.equal(active('span'),a!==0||b===0);
    assert.equal(active('gate'),a===2);
    assert.equal(active('2.1'),a===2&&b===1);
    assert.equal(['234','228','263'].filter(active).length,1);
  }
  console.log({cities:sites.filter(s=>s.r).length,checked,largest,bridgeCount,crossings:crossings.length,treeCount});
}

// New maps include the common primitives, without the armies, DEM or
// settlements of older maps. Only the overlap is evaluated at pack time.
const fs=require('node:fs');
const between=(s,a,b)=>{
 const n=s.indexOf(a),k=s.indexOf(b,n+1);
 if(n<0||k<0)throw Error('missing primitive '+a+' / '+b);
 return s.slice(n,k)
};
const includes=new Map();
exports.source=(read,key)=>{
 const l=read('land.js'),m=read('model.js'),r=read('region.js'),story=read('stories.js');
 const kernel=[
 l.split('// x east, z south.')[0],
 'const places={},ways={};let treeCount=0,envelope;function head(){return 0}',
 between(l,'function way(','\n'),
 between(l,'function benchRoad','\nfor(const r of roads)'),
 m.split('for(let {x,z,r,kind} of sites)')[0].replace(/    if\(\(x\+u>8.*?return;/,'').replace('height[i]>(x>34&&x<41&&z< -27?1.26:1.05)','height[i]>edition.ceiling').replace('wet=z>7||z>0&&x<47&&x>22','wet=edition.wet(x,z)'),
 between(m,"let layer='always';",'function city(site)'), 'pendingShade37=null;',
 between(m,'function bridge(','\nbuildCrossings(roads);'),
 between(m,'function port(','\nport('),between(m,'function boat(','\n}').concat('\n}'),
 story.split('const granite=')[0],
 between(read('passes.js'),'const passChecks','\nsaddle('),
 between(r,'function farmstead','// The old mask').replace('if(water[k]<.54','if(pad[k]<.37||water[k]<.54'),
 read('riparian.js')
 ];
 const conf=require('./'+key+'.cjs');
 if(!includes.has(key))includes.set(key,require('./bank.cjs').extract(read,conf));
 return kernel.concat(read(key+'.js'),'const inheritedBank='+JSON.stringify(includes.get(key))+';','const standHistory='+read('trees-'+key+'.json')+';',read('basin.js'),read('detail.js').replace('if(sample(road,u,v)', 'if(tie(u,v)>=2||sample(road,u,v)'),'transplant(bankTrees,true);').join('\n')
}

// WIP. Test a downstream extension without changing the published Heluo ABI.
// local (x,z) = world (x-212,z-64). All heights remain in parent units.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=require('./editions.cjs').source('heluo');
const {W,S,at,water,height,road,hydro}=Function(source+';return {W,S,at,water,height,road,hydro}')();
const z0=-48,z1=14,x0=-110,x1=6,cols=(x1-x0)*S+1;
const slice=(array,stride)=>{
 const out=new array.constructor(cols*((z1-z0)*S+1)*stride);
 for(let j=0;j<out.length/(cols*stride);j++){
  const p=at(x0,z0+j/S)+64*S*W;
  out.set(array.subarray(p*stride,(p+cols)*stride),j*cols*stride)
 }
 return out
};
const strip={height:slice(height,1),water:slice(water,1),road:slice(road,1),hydro:slice(hydro,4)};
// Extract actual wet runs, not nominal spline knots. At side branches
// stay in the channel nearest the previous row's predicted thalweg.
const knots=[[-83,23.63],[-69,29],[-59,26],[-44,33],[-38,41],[-25,48],[-17,56],[-8,71]];
const rows=[];
for(let i=0;i<knots.length-1;i++){
 const [x,z]=knots[i],[m,n]=knots[i+1];
 for(let k=0;k<(m-x)*S;k++){
  const u=x+k/S,mid=z-64+(n-z)*k/((m-x)*S);
  const cell=(a,b)=>Math.round((a-x0)*S)+cols*Math.round((b-z0)*S);
  let best=round(mid);
  function round(t){return Math.round(t*S)/S}
  for(let j=-17;j<=17;j++){
   const q=round(mid)+j/S;
   if(strip.water[cell(u,q)]<strip.water[cell(u,best)])best=q
  }
  const p=cell(u,best);
  assert(strip.water[p]<0&&strip.height[p]<0,'dry seam at '+u);
  let a=best,b=best;
  while(strip.water[cell(u,a-1/S)]<0)a-=1/S;
  while(strip.water[cell(u,b+1/S)]<0)b+=1/S;
  assert(a>z0&&b<z1,'bank clipped');
  rows.push([u,a,best,b,strip.height[p]].map(t=>+t.toFixed(5)))
 }
}
fs.writeFileSync('han-profile.json',JSON.stringify({origin:[212,64],extent:[x0,z0,x1,z1],columns:['x','north','centre','south','bed'],rows},null,1)+'\n');
console.log(rows.length,rows[0],rows.at(-1))

// Build once per index pattern, including the transition fans around the
// perimeter. Target heights use the actual coarser triangles. On tile edges
// every sample survives, so even a neighbour at a different LOD still joins.
function transfers39(ids){
 const table=new Float32Array(6*49*49);
 for(let i=0;i<ids.length;i+=3){
  const p=ids[i],q=ids[i+1],r=ids[i+2];
  const x=p%49,y=floor(p/49),a=q%49,b=floor(q/49),u=r%49,v=floor(r/49);
  const det=(a-x)*(v-y)-(u-x)*(b-y);
  for(let t=min(y,b,v);t<=max(y,b,v);t++)for(let s=min(x,a,u);s<=max(x,a,u);s++){
   const j=((s-x)*(v-y)-(t-y)*(u-x))/det,k=((t-y)*(a-x)-(s-x)*(b-y))/det;
   if(j<0||k<0||j+k>1)continue;
   table.set([p*6+1,q*6+1,r*6+1,1-j-k,j,k],(s+t*49)*6)
  }
 }
 return table
}
function transition39(c,v){
 const dest=new Float32Array(2*49*49);
 for(let j=0;j<2;j++){
  const t=levels[j===0?2:4].weights;
  for(let i=0,k=j;i<t.length;i+=6,k+=2)dest[k]=v[t[i]]*t[i+3]+v[t[i+1]]*t[i+4]+v[t[i+2]]*t[i+5]
 }
 gl.bindVertexArray(c.mesh.vao);
 c.morph=buffer(gl.ARRAY_BUFFER,dest);
 gl.enableVertexAttribArray(2);
 gl.vertexAttribPointer(2,2,gl.FLOAT,false,8,0);
 gl.bindVertexArray(null)
}

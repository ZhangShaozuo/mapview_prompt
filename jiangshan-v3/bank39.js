// A small river stair in front of Qiongdu, off the east-west cart road.
// The jetty has no cross-river span. Find the wet bank independently on
// each edge rather than stretching the gate plaza down the river slope.
function landing39(){
 const {x,z,r,datum}=circuits.find(c=>c.id==='邛都');
 const west=x-r;
 const left=west-.368,top=datum-.003;
 let end=left;
 while(end>left-1.28&&sample(water,end,z)>-.235)end-=.04;
 const l=left-end,n=ceil(l/.071);
 const heightAt=t=>mix(top,head(end,z)+.119,ease(.08,.78,t));
 base(left,0,z);
 for(let j=0;j<n;j++){
  const a=j/n,b=(j+1)/n,u=(a+b)/2,H=heightAt(u);
  box(-u*l,H-.027,0,l/n-.001,.027,.476,j%2?0xa78b65:0x98815f,6.12);
  for(let s of [-1,1]){
   const v=.196*s;
   beam39([-a*l,heightAt(a)-.051,v],[-b*l,heightAt(b)-.051,v],.045,.056,0x856b48);
   if(j===n-1||j%4===0&&j<n-2){
    const h=ground(left-u*l,z+v)-.086;
    box(-u*l,h,v,.039,max(.04,H-h+(j===n-1?.148:-.013)),.041,0x806b52,6.21)
   }
  }
 }
}
landing39();
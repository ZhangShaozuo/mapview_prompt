// Developer tool. Input Mapzen Terrarium 7/{92..114}/{43..60}, stored as x-y.png.
const fs=require('node:fs'),sharp=require('sharp');
const {floor,abs,pow,min,max,round,sqrt,hypot,sin,cos,tan,asinh,PI}=Math;
const W=3840,H=3008,rawW=23*256, raw=new Int16Array(rawW*18*256);
const clamp=t=>min(1,max(0,t)),ease=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let state=17;
const ns=Float32Array.from({length:65536},()=>((state=Math.imul(state,1664525)+1013904223|0)/2147483648));
function noise(x,y){
 let X=floor(x),Y=floor(y),k=X&255,l=(X+1)&255,u=(Y&255)*256,v=((Y+1)&255)*256;
 let a=x-X,b=y-Y;a*=a*(3-2*a);b*=b*(3-2*b);
 return (ns[k+u]*(1-a)+ns[l+u]*a)*(1-b)+(ns[k+v]*(1-a)+ns[l+v]*a)*b
}
const shore=[[30.8,121.92],[31,121.42],[31.26,121.1],[31.55,120.81],[31.91,120.43],[32.33,120.93],[32.64,120.68],[33.1,120.33],[33.36,120.15],[33.8,119.72],[34.31,119.61],[34.8,119.54],[35.1,119.55]];
function oldcoast(lat){
 for(let i=1;i<shore.length;i++)if(lat<=shore[i][0]){
   let [a,b]=shore[i-1],[c,d]=shore[i];return b+(d-b)*(lat-a)/(c-a)
 }
 return 180;
}
(async()=>{
 for(let y=43;y<=60;y++){
  await Promise.all(Array.from({length:23},async(_,col)=>{
   let tile=await sharp((process.argv[2]||'../../check/height')+'/'+(92+col)+'-'+y+'.png').removeAlpha().raw().toBuffer();
   for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    let k=(j*256+i)*3;raw[((y-43)*256+j)*rawW+col*256+i]=(tile[k]<<8)+tile[k+1]-32768;
   }
  }))
 }
 let h=new Float32Array(W*H),e=new Uint8Array(W*H),c=Buffer.alloc(W*H*3);
 for(let j=0;j<H;j++){
  let lat=32-((j+.5)/H*4608-2048)/111;
  let y=max(0,min(4606,(1-asinh(tan(lat*PI/180))/PI)*16384-43*256-.5)),v=floor(y),b=y-v;
  for(let i=0;i<W;i++){
   let lon=110+((i+.5)/W*5880-2760)/92,k=j*W+i;
   let x=max(0,min(rawW-2,(lon+180)*32768/360-92*256-.5)),u=floor(x),a=x-u,q=u+v*rawW;
   let t=(raw[q]*(1-a)+raw[q+1]*a)*(1-b)+(raw[q+rawW]*(1-a)+raw[q+rawW+1]*a)*b;
   if(lon<100||lat>42&&lon<128||lon<113&&lat>23.75||lat>25&&lat<38&&lon<117)t=max(5,t);
   if(lon>118.6&&lon<123.5&&lat>30.8&&lat<35.1&&lon>oldcoast(lat)+.035*noise(i*.28,j*.28))t=-5;
   if(lon>118.32&&lon<119.3&&lat>37.2&&lat<38.2&&lat>37.97-(lon-118.32)*.83+.035*noise(i*.26,j*.3))t=-5;
   if(t<.45)t=-1;
   h[k]=t;e[k]=t<0?0:min(255,round(3+sqrt(t)*2.87));
  }
 }
 const dist=new Uint16Array(W*H);
 for(let k=0;k<h.length;k++)dist[k]=h[k]<0?min(10+min(dist[k-1]??2000,dist[k-W]??2000),14+min(dist[k-W-1]??2000,dist[k-W+1]??2000),2048):0;
 for(let k=h.length-1;k>=0;k--)dist[k]=min(dist[k],10+min(dist[k+1]??2048,dist[k+W]??2048),14+min(dist[k+W+1]??2048,dist[k+W-1]??2048));
 const mix=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   let lon=110+((i+.5)/W*5880-2760)/92,lat=32-((j+.5)/H*4608-2048)/111,k=j*W+i,t=h[k];
   let m=noise(i*.008,j*.008),f=noise(i*.053,j*.053),g=noise(i*.187,j*.187),grain=ns[k%65536];
   let a=m*.5+f*.31+g*.19, rgb;
   if(t<0){
    let d=dist[k]/10,v=ease(0,100,d+19*a);
    rgb=blend([64,139,143],[22,61,82],v);
    rgb=blend(rgb,[160,203,172],ease(7,0,d)*.78);
    let q=a*23+grain*3;rgb=rgb.map(val=>val+q);
   }else{
    let dx=((h[k+1]||t)-(h[k-1]||t))*.00234,dy=((h[k+W]||t)-(h[k-W]||t))*.00234;
    let grad=hypot(dx,dy),sl=(.65+.66*dx+.39*dy)/sqrt(1+grad*grad);
    let steep=0,ao=0;
    for(let r=2;r<=24;r*=2){
      let above=h[k-r*W-round(1.42*r)]||0;
      steep=max(steep,(above-t)/r);
      ao+=max(-1,min(1,((h[k+r*W]||t)+(h[k-r*W]||t)+(h[k+r]||t)+(h[k-r]||t)-4*t)*.0015/r));
    }
    let shadow=ease(60,520,steep),dry=ease(34,42,lat-1.9*a)*ease(115,98,lon)+.44*ease(38,47,lat)*ease(122,110,lon);
    let south=ease(36.5,23,lat+a*2),wood=clamp(.13+grad*.8+ease(70,630,t)*.64+.23*south+.47*a);
    let plain=blend([195,160,93],[140,159,83],south);
    let forest=blend([118,113,58],[48,97,64],clamp(south*.76+.21+a*.52));
    rgb=blend(plain,forest,wood);
    rgb=blend(rgb,[161,104,45],ease(.18,.74,g*.52+f*.56+m*.27)*wood*(1-south*.92));
    rgb=blend(rgb,[175,129,80],clamp(dry+.1*m)*.94);
    let high=ease(1750,3950,t+290*a);
    rgb=blend(rgb,[126,114,95],high*.88);
    rgb=blend(rgb,[134,128,111],ease(.74,2.6,grad)*.78);
    rgb=blend(rgb,[219,220,215],ease(4500,5660,t+(lat-32)*91+240*f));
    let light=.53+.78*sl-shadow*.34-ao*.049+.122*g+.12*f+.064*m+.073*grain;
    rgb=rgb.map((v,b)=>v*max(.25,light)+(1-sl)*[4,12,28][b]+[12,8,3][b]*sl);
   }
   for(let b=0;b<3;b++)c[3*k+b]=max(0,min(255,round(rgb[b])));
 }
 await sharp(e,{raw:{width:W,height:H,channels:1}}).toColourspace('b-w').png({compressionLevel:9}).toFile('elevation.png');
 let picture=sharp(c,{raw:{width:W,height:H,channels:3}});
 await picture.clone().webp({quality:85}).toFile('relief.webp');
 if(fs.existsSync('../../check'))await picture.clone().resize(986).png().toFile('../../check/relief.png');
})()

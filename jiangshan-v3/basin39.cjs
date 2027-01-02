// Boat planking and transitions from the main current to shallow backwater.
exports.craft=s=>s
 .replace(/function boat\(x,z,turn,scale[\s\S]*?\n\}/,'')
 .replace('j%3?0x67402b:0x7c4930,6);',`j%3?0x876e52:0x947955,6.21);
   const plank=(i,k)=>{
    const p=point(i,s,0),q=point(i,s,1);
    return [p[0],mix(p[1],q[1],k),mix(p[2],q[2],k)+s*.0015]
   };
   quad(plank(j,.57),plank(j+1,.57),plank(j+1,.89),plank(j,.89),0xaa9069,6.21);`)
 .replace('0x492b1e,4','0x6a573f,6.21')
 .replace('j%2?0xa87642:0x956336,6','j%2?0xaa9778:0xa18c69,6.12')
 .replace('0x68362b,6','0x82583e,6.12')
 .replace('0x604030,false','0x8f775a,false')
 .replace(/ (circuit37\(id,\{x,z,r,b,gates:new Set\(Object.keys\(routes\)\),routes\},rise,styles,cuts\);)\n (block37\(id,\(\)=>build\(district37\(id,x,z\),x,z,id\)\))/, ' $2;\n $1');
exports.han=s=>exports.craft(s)
 // Retreat from the channel, preserve its bed, and lead the road back to Fangling.
 .replace('[71.62,16.84,-.86]','[70.15,18.31,-.86]')
 .replace('[73.87,13.52,1.67],[76.67,19.24,-2.34]','[74.185,13.10,1.67],[76.88,19.135,-2.34]')
 .replace('return max(pool,1.71-top', 'const swale=.139*fb(x*2.75,z*2.46)+.099*fb(x*5.21,z*5.39);return max(pool+swale,1.71-top+swale*.67')
 .replace('.694+.17*c-hypot', '.621+.17*c+swale*.43-hypot')
 .replaceAll('-16.37,23.29','-16.37,24.534')
 .replace('[-16.37,24.534],[-14,23.29]', '[-16.37,24.534],[-15.18,24.534],[-14,23.29]')
 .replace("staple(-15.026,23.758","staple(-14.786,23.59")
 .replace("rack(-15.018,24.15","rack(-14.671,24.69")
 .replace('[-14.9,24.86,6]','[-14.44,25.975,6]')
 .replace('[-17.8,25.81,4]','[-18.46,25.44,4]')
 .replace('jetty(-16.43,22.99','jetty(-16.37,22.99')
 .replace('0x9a663a:0xac7d43,6','0xa08961:0xb49b73,6.12')
 .replace('0x92653d,6','0xa4865e,6.12')
 .replace("const gate=gate39(code,",`const plan={
    襄阳:{N:'port',E:'gallery',S:'hall',W:'plain'},
    樊城:{N:'deck',S:'guard'},西城:{E:'plain',W:'low',S:'port'},
    上庸:{N:'gallery',E:'plain'}
   }[id];
   if(plan){
    spec[3]=plan[side];
    if(spec[3]==='port')spec[2]=.471;
    if(id==='樊城')spec[5]=0x816040;
   }
   const gate=gate39(code,`)
 .replace("const clay=fort?", "const clay=id==='樊城'?0x9e9271:id==='上庸'?0xb39872:fort?");
exports.rise=(render,shaders)=>{
 render=render.replace('v.push(u,0,w,-1,d,0);','v.push(u,sample(water,u,w),w,-1,d,ground(u,w));');
 shaders=shaders
 .replace('P.y=.456*advance-.59*smoothstep(-.66,.28,norm.y);',`P.y=.456*advance*smoothstep(-.317,.289,position.y)-.59*smoothstep(-.614,.423,norm.y);
    info.z=P.y-norm.z;`)
 .replace('if(P.y<=.003||river.r<.497)discard;',`if(P.y<=.003)discard;
    // The sloping water connects to the Han. Do not bisect its natural pools.
    float bed=river.r;
    if(bed<.472)discard;`)
 .replace('river=vec4(.47,.72,.91,.14);',`float deep=smoothstep(.001,.168,info.z);
    float local=smoothstep(.478,.514,bed);
    river=mix(river,vec4(.499-.028*deep,.618,.795,.246-.113*deep),local);`)
 .replace('if(info.w>.5)c=mix(c,vec3(.17,.354,.389)+.087*current+.05*micro.x,.49);',
 `if(info.w>.5){
      float silt=1.-smoothstep(.003,.109,info.z+.03*micro.x);
      vec3 flowHue=mix(vec3(.174,.348,.366),vec3(.405,.415,.302),silt);
      c=mix(c,flowHue+.087*current+.05*micro.x,(.443+.224*silt)*smoothstep(.482,.531,texture(riverTex,mapUV(P.xz)).r));
    }`);
 return {render,shaders}
};

// Moving on a CPU rasterizer: interpolate the broad lighting and aerial
// perspective at vertices. Fine materials are restored once input settles.
function previewVertex(mode){
  return `#version 300 es
precision highp float;
${uniforms}
layout(location=0) in vec3 position;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 extra;
out vec3 tint;
out vec2 st;
out float air;
out vec3 localPoint;
void main(){
  vec3 p=position;
  tint=vec3(1.);
  st=mapUV(p.xz);
  ${mode==='model'?`
  tint=mod(floor(extra.x/vec3(65536.,256.,1.)),256.)/255.;
  tint*=.54+.91*max(.0,dot(norm,normalize(sun)));
  `:mode==='tree'?`
  int k=gl_VertexID%6;
  vec2 q=vec2(k==1||k==2||k==4?1.:0.,k==2||k==4||k==5?1.:0.);
  float pine=step(.5,norm.y);
  float winter=step(2.5,season);
  float tile=pine>.5?2.:winter>.5?3.:floor(norm.z*2.);
  st=vec2((q.x+tile)*.25,1.-q.y);
  p+=norm.x*(right*(q.x-.5)*(1.15-.46*pine)+up*(q.y-.5)+vec3(0.,.49,0.));
  tint=season<1.5?mix(vec3(.126,.24,.082),vec3(.482,.595,.192),extra.x):
    mix(vec3(.373,.104,.027),vec3(.811,.483,.135),extra.x);
  if(winter>.5)tint=vec3(.34,.266,.219);
  if(pine>.5)tint=vec3(.152,.254,.143);
  `:mode==='land'?`
  tint=season<1.5?vec3(.505,.605,.293):vec3(.627,.515,.262);
  tint=mix(vec3(.466,.427,.362),tint,smoothstep(.41,.874,norm.y));
  if(season>2.5)tint=mix(vec3(.36,.393,.435),vec3(.814,.843,.867),norm.y);
  tint*=vec3(.422,.46,.516)+vec3(1.02,.894,.725)*max(.0,dot(norm,normalize(sun)));
  `:`
  if(abs(season-1.)<.5)p.y+=.044;
  `}
  localPoint=p;
  ${mode==='land'?'if(section>0.)p.y=min(p.y,ceilingAt(p.xz));':''}
  vec3 v=p-eye;
  float z=dot(v,front);
  gl_Position=vec4(dot(v,right)*lens.x,dot(v,up)*lens.y,z*1.0002-.145,z);
  air=min(.86,max(.0,z/span-.86)*.453+max(.0,z)*.002);
}`;
}
function previewFragment(mode){
  return `#version 300 es
precision highp float;
${uniforms}
in vec3 tint;
in vec2 st;
in float air;
in vec3 localPoint;
out vec4 result;
void main(){
  ${mode!=='land'?'if(section>0.&&localPoint.y>ceilingAt(localPoint.xz))discard;':''}
  vec3 c=tint;
  ${mode==='land'?`
    vec4 m=texture(landTex,st);
    c=mix(c,vec3(.683,.477,.294),.73*m.b);
    c=mix(c,vec3(.799,.63,.398),m.g);
    c*=.32+.68*m.r;
  `:mode==='water'?`
    vec4 flow=texture(riverTex,st);
    c=mix(vec3(.088,.249,.294),vec3(.639,.476,.233),flow.a)+.083*smoothstep(.43,.5,flow.r);
  `:mode==='tree'?`
    vec4 leaf=texture(leaves,st);
    if(leaf.a<.35)discard;
    c*=.46+leaf.r;
  `:''}
  result=vec4(mix(c*mix(vec3(1.),vec3(1.15,.81,.57),dusk),mix(vec3(.758,.793,.808),vec3(.745,.738,.731),dusk),air),1.);
}`;
}
'use strict';
const uniforms=`
uniform vec3 eye, right, up, front;
uniform vec2 lens;
// A local section around an obstructed eye. Only the view changes: samples,
// navigation, shadows and the archived camera poses keep their original heights.
uniform float mirror, season, clock, dusk, span, quick, section;
float ceilingAt(vec2 p){
  float r=distance(p,eye.xz);
  // A shallow cut face, opening gradually only when the eye is obstructed.
  float run=max(0.,r-.6);
  float slope=.026*run+.16*max(0.,run-min(6.,span*1.75));
  return eye.y-.66+slope+(1.-section)*(.28+2.7*run)+12.*pow(1.-section,24.);
}

uniform sampler2D noiseTex, landTex, fieldTex, riverTex, leaves, reflection;
uniform highp sampler2DShadow shadeTex;
float datum(vec2 p){
 return 1.48*smoothstep(26.,31.,p.x)*(1.-smoothstep(42.4,48.,p.x))*
   (1.-smoothstep(-19.,-1.,p.y))*smoothstep(-31.,-19.,p.y);
}
const vec3 sun=vec3(-.673,.805,-.622);
vec3 shadow(vec3 p){return vec3((p.xz-sun.xz*p.y/sun.y)/vec2(258.,196.),-p.y/24.);}
vec2 mapUV(vec2 p){return (p*6.+vec2(768.5,576.5))/vec2(1537.,1153.);}
`;
function vertex(mode,depth){
return `#version 300 es
precision highp float;
${uniforms}
layout(location=0) in vec3 position;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 extra;
out vec3 P,normal,col;
out vec4 info;
out vec2 uv;
void main(){
  P=position; normal=norm; info=vec4(0.); uv=vec2(0.); col=vec3(1.);
  ${mode==='model'?`
    col=mod(floor(extra.x/vec3(65536.,256.,1.)),256.)/255.;
    info.x=extra.y;
  `:mode==='tree'?`
    float h=norm.x,kind=norm.y,seed=norm.z;
    int k=gl_VertexID%6,part=gl_VertexID/6;
    vec2 q=vec2(k==1||k==2||k==4?1.:0., k==2||k==4||k==5?1.:0.);
    float a=seed*6.283+float(part)*2.094;
    float pine=step(.5,kind)*(1.-step(1.5,kind)), bamboo=step(1.5,kind);
    float bare=step(2.5,season)*(1.-pine)*(1.-bamboo)*step(.14,seed);
    float width=(mix(.993,.63,pine)-bamboo*.52)*(.892+.24*extra.y);
    float tile=0.;
    vec3 side=${depth?'vec3(.5,0.,-.866)':'right'};
    vec3 vertical=${depth?'vec3(.57,.72,.34)':'mix(vec3(0.,1.,0.),up,.65)'};
    if(part==0){
      tile=3.;
      P+=h*(side*(q.x-.5)*.61+vec3(0.,q.y*.87,0.));
    }else{
      float b=float(part-1);
      float t=b==3.?.0:1.;
      vec3 offset=vec3(cos(a),0.,sin(a))*width*.246*t;
      float level=.78-t*(.28-.061*b)+.094*sin(a);
      float w=width*(.74+.139*extra.y-t*.097);
      float size=mix(.564,.57,pine);
      if(pine>.5){offset*=.285;level=.31+b*.197;w=width*(1.22-.215*b);size=.596-b*.041;}
      if(quick>.5){offset=vec3(0.);level=.52;w=width;size=.93;}
      P+=h*(offset+vec3(0.,level,0.)+side*(q.x-.5)*w+vertical*(q.y-.5)*size);
      tile=pine>.5?2.:mod(floor(3.*seed)+b,2.);
      if(bare>.5){if(quick>.5){tile=3.;P=position+h*(side*(q.x-.5)*.67+vec3(0.,q.y*.9,0.));}else P=position;}
      info.w=dot(offset,normalize(sun))*.65+level*.52+.54;
    }
    uv=(vec2(tile,0.)+vec2(q.x,1.-q.y))/vec2(4.,1.);
    info.xyz=vec3(kind,extra.x,tile==3.?1.:0.);
    col=vec3(seed,extra.y,bare);
  `:''}
  ${depth?'gl_Position=vec4(shadow(P)*2.,1.);':`
  if(abs(season-1.)<.5&&${mode==='water'?'true':'false'})P.y+=.044;
  ${mode==='land'?`
  if(section>0.){
    float cap=ceilingAt(P.xz);
    info.w=max(0.,P.y-cap);
    P.y=min(P.y,cap);
    // Keep small variations of the exposed rock without moving the camera.
    P.y-=min(.22,info.w*.09)*(.58+.42*normal.y);
  }`:''}
  vec3 d=vec3(P.x,P.y*mirror+(1.-mirror)*datum(P.xz),P.z)-eye;
  float z=dot(d,front);
  gl_Position=vec4(dot(d,right)*lens.x,dot(d,up)*lens.y,z*1.0002-.145,z);
  `}
}`;
}
const common=`
float softShade(vec3 p,float slope){
  vec3 q=shadow(p)+.5;
  if(any(greaterThan(abs(q.xy-.5),vec2(.498))))return 1.;
  q.z-=.0013+.0022*(1.-slope);
  vec2 d=vec2(.48,.32)/4096.;
  return .25*(texture(shadeTex,q+vec3(d,0.))+texture(shadeTex,q-vec3(d,0.))+
    texture(shadeTex,q+vec3(-d.y,d.x,0.))+texture(shadeTex,q+vec3(d.y,-d.x,0.)));
}
vec3 fog(vec3 c,vec3 p){
  float d=distance(eye,p);
  float mist=smoothstep(.54,2.1,d/(span+1.4));
  float f=1.-exp(-.0024*d-.87*mist*mist);
  float bank=texture(noiseTex,p.xz*.014+clock*.00031).r;
  f+=.32*smoothstep(.54,.812,bank)*exp(-max(.0,p.y)*.6)*smoothstep(.76,1.32,d/span);
  vec3 haze=mix(vec3(.758,.793,.808),vec3(.745,.738,.731),dusk);
  if(season>2.5)haze=mix(haze,vec3(.72,.801,.90),.57);
  f=max(f,smoothstep(.81,1.,max(abs(p.x)/154.,abs(p.z)/119.)));
  return mix(c,haze,clamp(f,0.,1.));
}
vec3 illuminate(vec3 base,vec3 normal,vec3 p,float ao,float direct){
  float slope=clamp(dot(normal,normalize(sun)),0.,1.);
  if(quick>.5)return base*(.55+.65*slope);
  float lit=softShade(p,slope)*direct;
  float cloud=texture(noiseTex,p.xz*.009+vec2(clock*.00036,.3)).r;
  lit*=mix(.59,1.,smoothstep(.22,.53,cloud));
  vec3 sky=vec3(.36,.421,.505)+normal.y*.074;
  vec3 light=mix(vec3(1.103,.986,.812),vec3(1.4,.77,.386),dusk);
  if(season>2.5)light*=vec3(.89,.939,1.04);
  if(season>1.5&&season<2.5)light*=vec3(1.09,.99,.96);
  vec3 c=base*(sky*ao*(1.-.29*dusk)+light*slope*lit*mix(.64,1.,ao));
  c+=vec3(.019,.034,.056)*(1.-slope*lit);
  return c;
}
float snow(vec3 p,vec3 n,float grain){
  float cover=.095-p.z*.0054+p.y*.18-n.z*.24+grain*.585;
  return smoothstep(.48,.93,cover)*smoothstep(.3,.81,n.y);
}
`;
function fragment(mode,depth){
return `#version 300 es
precision highp float;
${uniforms}
in vec3 P,normal,col;
in vec4 info;
in vec2 uv;
out vec4 result;
${depth?'':common}
void main(){
  ${mode==='tree'?'vec4 leaf=texture(leaves,uv,-.92); if(leaf.a<(info.z>.5?.14:.53))discard;':''}
  ${depth?'':`
  ${mode!=='land'?'if(section>0.&&P.y>ceilingAt(P.xz))discard;':''}
  if(mirror<0.&&P.y<datum(P.xz))discard;
  vec3 c=vec3(0.);
  ${chunksGL[mode]}
  result=vec4(fog(c,P),1.);
  `}
}`;}
const chunksGL={
land:`
  vec2 st=mapUV(P.xz);
  vec4 m=texture(landTex,st),field=texture(fieldTex,st);
  float bank=(texture(riverTex,st).r-.5)*12.;
  vec3 N=normalize(normal);
  if(quick>.5){
    vec3 grass=season<1.5?vec3(.47,.58,.27):vec3(.635,.515,.255);
    vec3 base=mix(vec3(.48,.434,.383),grass,smoothstep(.48,.87,N.y));
    base=mix(base,vec3(.81,.66,.42),m.g);
    if(season>2.5)base=mix(base,vec3(.86,.91,.94),snow(P,N,.5));
    result=vec4(fog(base*(.51+.71*max(.0,dot(N,normalize(sun))))*(.6+.4*m.r),P),1.);
    return;
  }
  vec4 a=texture(noiseTex,P.xz*.095);
  vec4 b=texture(noiseTex,P.xz*.72);
  vec4 f=texture(noiseTex,P.xz*2.83);
  float mottled=a.r*.79+b.r*.48+f.r*.27-.77;
  float dry=m.b;
  float greenness=clamp(.43+mottled*1.53+.19*P.y-dry,0.,1.);
  vec3 grass=mix(vec3(.696,.603,.33),vec3(.354,.489,.195),greenness);
  if(season<.5)grass=mix(vec3(.744,.667,.379),vec3(.424,.622,.261),greenness);
  if(season>1.5)grass=mix(vec3(.727,.562,.28),vec3(.398,.461,.219),greenness);
  if(season>2.5)grass=mix(vec3(.566,.489,.382),vec3(.305,.351,.306),greenness);
  grass=mix(grass,vec3(.726,.49,.307),dry*.78);
  grass=mix(grass,vec3(.223,.286,.147),.72*(1.-m.r));
  float rock=1.-smoothstep(.38,.85,N.y+mottled*.5-.018*P.y);
  vec2 cliff=vec2(P.x*.89+P.z*.657,P.y*.415+P.z*.065);
  vec4 stone=texture(noiseTex,cliff*.54+a.r*.009);
  vec4 fissure=texture(noiseTex,cliff*vec2(1.7,.53)+stone.r*.022);
  float crack=1.-smoothstep(.0,.067,abs(stone.r+.126*(fissure.r-.5)-.47));
  float strata=texture(noiseTex,vec2(cliff.x*.19,cliff.y*4.+cliff.x*.08)).r;
  vec3 rockColor=mix(vec3(.385,.321,.256),vec3(.738,.668,.543),stone.r*.82+a.r*.38);
  rockColor=mix(rockColor,vec3(.373,.393,.412),.28);
  rockColor+=.353*(stone.r-.5)+.172*(strata-.5)+.326*(fissure.r-.5)-crack*.187;
  vec2 seamUV=vec2(P.z*.76-P.x*.49,P.y*.104);
  float vein=texture(noiseTex,seamUV+vec2(a.r*.124,b.r*.11)).r;
  float ledge=sin(P.y*12.+P.x*.81+2.8*stone.r+1.4*vein);
  rockColor+=vec3(.24,.204,.149)*(vein-.44)+.035*ledge;
  rockColor*=.81+.23*smoothstep(.02,.26,abs(vein-.52)+.08*strata);
  float moss=smoothstep(.38,.75,N.y+.31*(vein-.5)+.38*(b.r-.5));
  rockColor=mix(rockColor,grass*.71,moss*.68*(1.-dry));
  vec2 scarp=vec2(P.x*.78-P.z*.885+.043*P.y,P.y*.071);
  vec4 flute=texture(noiseTex,scarp*.67+vec2((vein-.5)*.032,.1));
  float joint=1.-smoothstep(.007,.043,abs(flute.r-.50));
  rockColor+=.249*(flute.r-.5)-.111*joint+.084*(flute.b-.5);
  rockColor+=dry*vec3(.17,.054,-.04);
  vec3 base=mix(grass,rockColor,rock);
  base=mix(vec3(.622,.531,.341),base,smoothstep(.03,.65,bank+mottled*.29));
  float grit=texture(noiseTex,P.xz*.24+vec2(.124,.52)).r;
  base*=.89+.222*grit;
  float path=clamp(m.g+.33*(b.r-.5),0.,1.);
  float crop=field.r;
  vec3 plant=mix(vec3(.424,.459,.194),vec3(.82,.66,.304),crop);
  if(season<1.5)plant=mix(vec3(.351,.535,.197),vec3(.76,.745,.325),crop);
  if(season>2.5)plant=mix(vec3(.49,.425,.312),vec3(.718,.615,.439),crop);
  float flooded=smoothstep(.71,.87,field.b);
  float rows=sin((P.z+P.x*.33+.057*a.r)*72.);
  plant+=.036*rows*(1.-smoothstep(10.,38.,distance(P,eye)));
  plant=mix(plant,vec3(.416,.532,.486)+.16*b.r,flooded);
  vec3 bund=mix(vec3(.529,.407,.221),vec3(.684,.565,.319),smoothstep(.08,.28,field.g));
  base=mix(base,mix(bund,plant,smoothstep(.23,.64,field.g)),field.a);
  base=mix(base,vec3(.58,.475,.34),m.a*.94);
  base=mix(base,vec3(.812,.643,.416),smoothstep(.14,.81,path));
  float rut=1.-smoothstep(.0,.23,abs(path-.64));
  base*=1.-rut*(season>2.5?.33:.155)*(1.-smoothstep(6.,23.,distance(eye,P)));
  if(season>2.5)base=mix(base,vec3(.88,.921,.95),snow(P,N,a.r+mottled*.72)*(1.-.94*path));
  base*=.982+.426*mottled+.29*(f.g-.5)+.27*(b.b-.5);
  N=normalize(N+vec3(b.gb-.5,f.b-.5)*(.255+.58*rock)+vec3(fissure.g-.5,stone.g-.5,fissure.b-.5)*rock*.74);
  float recess=1.-rock*.26*smoothstep(.37,.77,1.-vein+.22*crack);
  c=illuminate(base,N,P,(.39+.61*m.r)*recess,1.);
  c*=.888+.137*m.r;
  c+=.086*(f.a-.5);
  if(info.w>0.){
    float weathering=.51+.34*max(.0,N.y)+.27*mottled+.16*ledge+.09*(f.b-.5);
    vec3 face=rockColor*weathering+vec3(.045,.063,.078);
    c=mix(c,face,smoothstep(.0,.17,info.w));
  }
`,
model:`
  vec3 N=normalize(normal);
  if(N.y<-.01)N=-N;
  vec3 base=col;
  vec4 tex=texture(noiseTex,P.xz*2.2+P.y*.4);
  if(info.x>1.5&&info.x<2.5){
    float line=abs(N.x)>abs(N.z)?P.z:P.x;
    float tiles=sin(line*286.)*(1.-smoothstep(.008,.024,fwidth(line)));
    float tileRow=fract(P.y*50.);
    base*=.97+.118*tiles-.16*(1.-smoothstep(.0,.18,tileRow));
    base=mix(base,vec3(.27,.32,.35),.141);
    base+=.071*pow(max(0.,dot(normalize(eye-P),reflect(-normalize(sun),N))),6.);
    if(season>2.5)base=mix(base,vec3(.819,.854,.88),snow(P,N,tex.r)*.89);
  }else if(info.x>2.5&&info.x<3.5){
    vec2 p=vec2((P.x+P.z)*10.,P.y*25.);
    p.x+=.5*mod(floor(p.y),2.);
    float mortar=smoothstep(.0,.106,min(fract(p.x),fract(p.y)));
    base*=.71+.19*mortar+.166*tex.r;
    base*=.79+.21*smoothstep(.28,.59,P.y);
  }else if(info.x>3.5&&info.x<4.5){
    vec2 side=vec2(P.x*.7-P.z*.93,P.y*.34+.058*P.z);
    float seam=texture(noiseTex,side*1.6).r;
    float flake=texture(noiseTex,vec2(side.x*.32,P.y*1.12+P.x*.09)+.03*tex.r).r;
    base*=.42+.54*seam+.56*flake+.44*(tex.r-.5)-.22*(1.-smoothstep(.01,.066,abs(seam+.08*tex.g-.57)));
    base+=.17*(texture(noiseTex,side*4.8).g-.5);
    base*=.74+.26*smoothstep(.02,.32,P.y-datum(P.xz));
  }else if(info.x>4.5&&info.x<5.5){
    base*=.76+.347*tex.r;
  }
  if(info.x>5.5)base*=.83+.29*texture(noiseTex,vec2(P.z*7.+P.y*2.,P.x*.8)).g;
  c=illuminate(base*(.91+tex.g*.225),N,P,.955,1.);
  // Warm bounce from the clay courtyards on timber, plaster and roof edges.
  c+=base*vec3(.154,.107,.058)*(1.-.62*max(0.,dot(N,normalize(sun))));
  if(info.x>1.5&&info.x<2.5)c+=vec3(.018,.024,.031)*max(.0,N.y);
`,
tree:`
  float t=info.y;
  vec3 base=mix(vec3(.111,.221,.129),vec3(.53,.594,.207),t);
  if(season<.5)base=mix(vec3(.193,.369,.217),vec3(.653,.727,.275),t);
  if(season<.5&&col.x>.946)base=vec3(.871,.67,.65);
  if(season>1.5)base=mix(vec3(.404,.105,.054),vec3(.816,.539,.132),smoothstep(.28,.91,t));
  if(season>1.5&&t<.301)base=mix(vec3(.154,.266,.12),vec3(.502,.466,.153),t*3.);
  if(season>2.5)base=vec3(.355,.338,.234);
  if(info.x>.5&&info.x<1.5)base=mix(vec3(.087,.213,.176),vec3(.297,.381,.165),t);
  if(info.x>1.5&&info.x<2.5)base=mix(vec3(.144,.31,.12),vec3(.52,.655,.204),t);
  if(season>2.5)base=mix(base,vec3(.763,.829,.839),smoothstep(.56,.84,leaf.r)*snow(P,vec3(0.,1.,0.),.45));
  base*=.89+.22*col.y;
  if(info.z>.5)base=vec3(.381,.248,.161);
  else {
    float detail=texture(noiseTex,uv*vec2(3.55,1.01),-1.55).r;
    float lambert=clamp(.175+1.43*leaf.r+.675*(detail-.5),.36,1.45);
    float highlights=smoothstep(.68,.91,leaf.r);
    base*=info.w*lambert;
    base+=vec3(.132,.107,.055)*highlights;
  }
  c=illuminate(base,vec3(-.26,.95,-.13),P,.91,1.);
`,
water:`
  vec4 river=texture(riverTex,mapUV(P.xz));
  vec2 dir=river.gb*2.-1.;
  float depth=max(0.,(.5-river.r)*12.+(abs(season-1.)<.5?.09:.0));
  float shallows=1.-smoothstep(.03,.72,depth);
  vec3 view=normalize(eye-P);
  if(quick>.5){
    c=mix(vec3(.097,.293,.329),vec3(.648,.461,.236),river.a)+shallows*.095;
  }else{
    // Two overlapping flow phases keep the bends continuous over long sessions.
    float phase=fract(clock*.13);
    vec2 flow=dir*.347;
    vec2 coord=P.xz*vec2(.089,.26);
    vec2 waveA=texture(noiseTex,coord-flow*phase).gb;
    vec2 waveB=texture(noiseTex,coord-flow*fract(phase+.5)).gb;
    vec2 micro=mix(waveB,waveA,1.-abs(phase*2.-1.))-.5;
    vec2 across=mat2(.8,.6,-.6,.8)*P.xz;
    vec4 swell=texture(noiseTex,across*vec2(.064,.128)+clock*vec2(.006,-.013));
    vec2 slope=(swell.gb-.5)*.257+micro*.36;
    vec3 N=normalize(vec3(slope.x,1.,slope.y));
    vec2 loc=gl_FragCoord.xy/vec2(textureSize(reflection,0))*.5;
    vec2 perturb=slope*(.102-.061*abs(view.y))+.0015*(swell.r-.5);
    vec3 mirrorColor=texture(reflection,clamp(loc+perturb,0.,1.)).rgb;
    float fresnel=.184+.62*pow(1.-clamp(dot(view,N),0.,1.),2.54);
    vec3 blue=mix(vec3(.061,.254,.262),vec3(.021,.137,.201),smoothstep(.00,1.24,depth));
    blue=mix(blue,vec3(.019,.118,.17),smoothstep(1.,5.,depth));
    float shoal=shallows*(.131+.447*swell.r);
    blue=mix(blue,vec3(.367,.509,.367),shoal);
    vec3 gold=mix(vec3(.732,.564,.338),vec3(.527,.392,.216),smoothstep(.06,1.71,depth));
    float sunlit=softShade(P,.81);
    vec3 body=mix(blue,gold,river.a)*(.57+.52*sunlit);
    c=mix(body,mirrorColor,fresnel);
    vec3 L=normalize(mix(sun,vec3(-.39,.65,-.85),dusk));
    float glint=clamp(dot(N,normalize(view+L)),0.,1.);
    float sparkle=pow(glint,348.)+.193*pow(glint,59.);
    vec3 goldLight=mix(vec3(1.,.931,.77),vec3(1.42,.782,.284),dusk);
    float foam=(1.-smoothstep(.0,.124,depth+.085*(swell.g-.5)))*smoothstep(.41,.762,swell.r+.26*micro.y);
    c+=sunlit*(goldLight*.89*sparkle+.295*slope.y+.157*slope.x+.076*(swell.r-.5));
    c+=vec3(.21,.234,.218)*foam*(.51+.49*sunlit);
  }
`};

  vec2 turn=P.xz+vec2(47.8,-53.1);
  float tow=dot(turn,vec2(.59,.807)),across=dot(turn,vec2(-.807,.59));
  float bar=smoothstep(1.4,1.82,tow)*(1.-smoothstep(4.25,4.95,tow))*
    (1.-smoothstep(.36,.89,abs(across)));
  float offset=P.y-datum(P.xz)-(abs(season-1.)<.5?.044:0.);
  float wet=1.-smoothstep(.006,.096,offset+.017*(f.r-.5));
  float towpath=1.-smoothstep(.068,.137,abs(across+.056*sin(tow*3.)));
  vec3 silt=mix(vec3(.417,.395,.326),vec3(.637,.574,.425),towpath);
  silt+=.183*(f.r-.5)+.121*(b.r-.5);
  float apron=1.-smoothstep(.33,.62,length(P.xz-vec2(-44.73,56.97)));
  base=mix(base,silt,max(bar,apron));
  float gouge=1.-smoothstep(.71,1.69,length(P.xz-vec2(-43.41,57.45)));
  vec2 plane=vec2(P.x*.67+P.z*.74,P.y+.063*P.z);
  vec4 rough=texture(noiseTex,plane*vec2(.074,.233)+b.r*.015);
  vec3 face=mix(vec3(.358,.346,.314),vec3(.656,.632,.517),rough.r);
  face+=.133*(strata-.5)+.021*ledge-.058*joint;
  base=mix(base,face,gouge*rock*.82);
  base*=1.-wet*.37*max(max(bar,apron),gouge);

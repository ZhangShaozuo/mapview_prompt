// Honour the grain direction of the new planks, not the camera angle.
if(info.x>6.07&&info.x<6.3){
  vec2 u=vec2(P.x+P.z,P.y);
  if(info.x>6.16)u=u.yx;
  float wav=texture(noiseTex,u*vec2(.48,2.5)).g;
  float fibre=texture(noiseTex,vec2(u.x*.41,u.y*7.4+.06*wav)).r;
  base*=.795+.29*fibre+.13*wav;
}else if(info.x>5.25&&info.x<5.37){
  base*=.77+.28*texture(noiseTex,P.xz*1.2+P.y*1.7).g+.157*tex.r;
}

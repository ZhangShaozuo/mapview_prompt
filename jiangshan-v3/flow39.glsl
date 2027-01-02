    // A unit vector encodes arc modulo one wavelength. The dot product
    // fades at confluences instead of interpolating across the 2pi wrap.
    if(P.x< -26.&&P.x> -52.&&P.z>50.&&P.z<72.5){
      vec4 reach=texture(arcTex,((P.xz-vec2(-53.,49.))*6.+.5)/vec2(168.,150.));
      float speed=reach.b;
      float summer=1.-step(.5,abs(season-1.));
      float spill=reach.a;
      vec2 r=P.xz-vec2(-44.73,56.97);
      float along=dot(r,vec2(-.638,.77));
      float crest=(1.-smoothstep(.225,.429,abs(dot(r,vec2(.77,.638)))))*
        (1.-smoothstep(.129,.44,abs(along-.055)));
      float rapids=summer*max(crest,spill*.5);
      float t=clock*(1.05+speed*3.52)+.69*(swell.r-.5);
      float wave=dot(reach.rg*2.-1.,vec2(cos(t),sin(t)));
      float streak=smoothstep(.47,.96,wave+.46*micro.y);
      float grit=texture(noiseTex,P.xz*.53).g;
      vec3 gravel=mix(vec3(.24,.265,.206),vec3(.536,.523,.39),grit);
      vec3 jade=mix(vec3(.064,.237,.258),vec3(.21,.406,.358),shallows);
      float plot=1.-smoothstep(.07,.27,speed);
      jade=mix(jade,gravel,.38*shallows*shallows);
      jade=mix(jade,vec3(.396,.451,.309)+.115*grit,plot*.79);
      jade+=(.017*wave+.048*streak+.128*micro.y)*(1.-plot*.85);
      jade=mix(jade*(.54+.54*sunlit),mirrorColor,fresnel*(.76-.54*shallows));
      float boil=smoothstep(.34,.85,.49+micro.x*.73+wave*.119+.55*micro.y);
      float race=1.-smoothstep(.11,.83,length(P.xz-vec2(-43.41,57.45)));
      jade+=vec3(.71,.827,.762)*boil*(.094*race+rapids*(.28+.26*streak));
      jade+=goldLight*(.25*sunlit*sparkle);
      float region=smoothstep(50.,52.,P.z)*(1.-smoothstep(70.,72.5,P.z))*
        smoothstep(-52.,-50.,P.x)*(1.-smoothstep(-28.,-26.,P.x));
      c=mix(c,jade,region);
    }

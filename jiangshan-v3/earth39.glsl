    // Project on horizontal chainage and elevation. A plan-only grain
    // texture would smear vertically on the nearly vertical earth face.
    vec2 section=vec2(P.x*.754+P.z*.686,P.y);
    vec3 grain=texture(noiseTex,section*vec2(.29,.158)).rgb;
    float lift=section.y+.024*(grain.r-.5)+.014*sin(section.x*4.);
    float layers=sin(47.*lift+.7*sin(21.*lift))*(1.-smoothstep(.012,.045,fwidth(lift)));
    float grit=texture(noiseTex,section*vec2(1.28,.832)).g;
    base*=.869+.203*grain.r+.046*grit+.022*layers;
    tex.g=.5;

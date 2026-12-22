/* ───────────── GLSL: dünyayı kazıma-gravür olarak çizen gölgelendiriciler ───────────── */
const GL_COMMON = `#version 300 es
precision highp float;
uniform sampler2D uNoise,uShadow,uTrail;
uniform float uT,uTheta,uHalf,uReach,uPow,uPow2,uMoon,uFlash,uDawn,uLinePx,uStorm;
uniform vec2 uMapHalf;
uniform vec3 uLamp;
const vec3 BOARD=vec3(.018,.050,.060);
const vec3 COOL=vec3(.36,.66,.66), WARM=vec3(1.,.91,.70), RED=vec3(1.,.28,.19), MINT=vec3(.55,1.,.80), ROSE=vec3(1.,.70,.58);
float nz(vec2 p){return textureLod(uNoise,p,0.).r;}
float wrapA(float a){return a-6.2831853*floor(a/6.2831853+.5);}
float beamOne(vec2 q,float th,float pw){
  float r=length(q),a=abs(wrapA(atan(q.y,q.x)-th));
  float e=smoothstep(uHalf*1.10,uHalf*.80,a)*(.82+.35*smoothstep(uHalf*.7,0.,a));
  return e*smoothstep(uReach,uReach*.80,r)*mix(1.,.62,clamp(r/uReach,0.,1.))*pw*smoothstep(1.6,4.,r);
}
float beam(vec2 q){return beamOne(q,uTheta,uPow)+(uPow2>.001?beamOne(q,uTheta+3.14159265,uPow2):0.);}
// Tek bir kazıma çizgisi ailesi: kalınlık ışığa, kopukluk gürültüye bağlı
float engS(float c,float along,float f,float L,float s){
  float u=c/s,ic=floor(u+.5),id=ic*s,d=abs(u-ic)*2.;
  float v=nz(vec2(along*.045+id*1.37,id*2.71+.5));
  float w=L*(.50+.95*v)-(.16*(1.-L))*smoothstep(.55,.25,v);
  float aa=max(f/s,.001)*1.15;
  return smoothstep(w+aa,w-aa,d)*smoothstep(.02,.12,w);
}
float eng(float c,float along,float f,float L){
  float lod=log2(max(f*uLinePx,1e-4)),l0=floor(lod),fr=smoothstep(.25,.75,lod-l0),s=exp2(l0);
  return mix(engS(c,along,f,L,s),engS(c,along,f,L,s*2.),fr);
}
vec3 moonTint(){return mix(COOL,ROSE,uDawn);}
`;

const VS_OBJ = `#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;
uniform mat4 uVP,uM;uniform float uWob,uT;
out vec3 vL,vW,vN;out vec2 vT;
void main(){
  vec3 p=aP;
  if(uWob>0.){float k=1.-clamp(p.y/1.9,0.,1.);k*=k;
    p.x+=sin(uT*3.1+p.y*3.+aP.z*5.)*.26*k*uWob;p.z+=cos(uT*2.7+p.y*2.5+aP.x*5.)*.26*k*uWob;
    p.x+=sin(uT*2.+p.y*2.)*.10*uWob*p.y;}
  vec4 w=uM*vec4(p,1.);vL=p;vW=w.xyz;vN=mat3(uM)*aN;vT=aT;gl_Position=uVP*w;
}`;

const FS_OBJ = GL_COMMON + `
in vec3 vL,vW,vN;in vec2 vT;
uniform float uVis,uGlow,uDis,uMoonK,uLit;uniform vec3 uCam;uniform int uMode;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){
  vec3 N=normalize(vN);float tone=vT.x,mat=vT.y;
  if(uDis>.001){float n=nz(vL.xy*.35+vL.z*.21)*.6+nz(vL.zy*.9)*.4;if(n<uDis*1.05)discard;}
  vec3 toL=uLamp-vW;float dl=length(toL);toL/=dl;
  float nl=dot(N,toL),nm=dot(N,normalize(vec3(-.55,.62,-.35)));
  if(mat>2.5&&mat<3.5){nl=.35+.65*abs(nl);nm=.3+.5*abs(nm);}
  float B=beam(vW.xz)*uVis;
  float glow=uGlow*uPow*exp(-dl*.13)*(.3+.7*max(nl,0.));
  float Lw=(B*(.22+.90*max(nl,0.))+glow)*tone;
  float Lm=(uMoon*uMoonK*(.10+.95*max(nm,0.))+uFlash*(.25+.75*max(nm,0.))+uDawn*.25)*tone;
  float L=clamp(Lw+Lm,0.,1.);
  vec3 tint=mix(moonTint(),WARM,clamp(Lw/(L+.0001),0.,1.));
  float code=Lw>Lm*.8?.5:.25;
  // çizgi yönü: silindirde halka, kayada yamaç taraması
  float c,al;
  if(mat>.5&&mat<1.5){vec3 t=normalize(cross(N,vec3(.03,1.,.02)));vec3 b=cross(N,t);
    float a=(nz(floor(N.xz*5.)*.137+.3)-.5)*1.5;vec3 q=t*cos(a)+b*sin(a);c=dot(vL,q);al=dot(vL,b);}
  else if(abs(N.y)>.8){c=vL.z;al=vL.x;}
  else{c=vL.y+vL.x*.06;al=vL.x+vL.z;}
  float f=length(vec2(dFdx(c),dFdy(c)))*1.1;
  vec3 V=normalize(uCam-vW);
  vec3 col;float edge=L;
  if(uMode==1){ // Gölge: ışıkta çözülen kara kukuleta
    float fr=pow(1.-abs(dot(N,V)),2.2);float Lr=clamp(fr*.75+uLit*.55+.06,0.,1.);
    col=BOARD*.25+RED*eng(vL.y+vL.x*.1,vL.x+uT*.4,f,Lr)*(.45+.75*uLit);
    if(uDis>.001){float n=nz(vL.xy*.35+vL.z*.21)*.6+nz(vL.zy*.9)*.4;col+=mix(RED,WARM,.6)*smoothstep(uDis*1.05+.10,uDis*1.05,n);}
    edge=.35+.65*uLit;code=.75;
  }else if(uMode==2){ // Hayalet gemi
    float Lg=clamp(.16+Lw*.8+Lm+.35*pow(1.-abs(dot(N,V)),1.5),0.,1.);
    col=BOARD*.5+MINT*eng(c+sin(uT*2.+vL.x*3.)*.05,al,f,Lg)*(.35+.5*Lg);edge=.45+.4*uLit;code=1.;
  }else if(uMode==3){ // Siren
    float Lr=clamp(L+.22+.5*uLit,0.,1.);col=BOARD*.4+mix(RED,WARM,uLit*.6)*eng(c,al,f,Lr)*(.45+.55*Lr);edge=.6;code=.75;
  }else{
    col=BOARD*(.55+.5*L)+tint*eng(c,al,f,L)*(.30+.72*L);
    if(L>.62)col*=1.-.55*eng(al*.9,c,f*1.3,(L-.62)*.55)*step(mat,2.5);
    edge=clamp(L*1.35+.05*uMoonK,0.,1.);
  }
  if(mat>3.5){float k=mat>4.5?uPow:1.;col=mix(BOARD,WARM*1.05,k*tone);edge=0.;}
  o0=vec4(col,1.);o1=vec4(N.xy*.5+.5,edge,code);
}`;

const VS_SEA = `#version 300 es
layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec2 uExt;out vec2 vP;
void main(){vP=aP*uExt;gl_Position=uVP*vec4(vP.x,0.,vP.y,1.);}`;

const FS_SEA = GL_COMMON + `
in vec2 vP;
uniform vec3 uRocks[20];uniform int uRockN;
uniform vec4 uRing[10];uniform float uRingK[10];uniform int uRingN;
uniform vec4 uSiren[3];uniform int uSirenN;
uniform vec4 uPool[8];uniform int uPoolN;
uniform float uMoonX;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
vec3 wave(vec2 p){
  float A=.55+.75*uStorm;vec4 a=vec4(p.x*.35+p.y*.22+uT*.9,-p.x*.21+p.y*.47+uT*1.1,p.x*.83-p.y*.31+uT*1.7,p.x*1.3+p.y*1.1+uT*2.1);
  vec4 s=sin(a),c=cos(a)*vec4(.5,.35,.2,.12);
  return A*vec3(dot(s,vec4(.5,.35,.2,.12)),dot(c,vec4(.35,-.21,.83,1.3)),dot(c,vec4(.22,.47,-.31,1.1)));
}
void main(){
  vec2 p=vP;vec3 w=wave(p);vec2 g=w.yz;
  float n1=nz(p*.021+vec2(uT*.004,0.)),n2=nz(p*.083-vec2(0.,uT*.011));
  float r=length(p);vec2 dl=-p/max(r,.01);
  vec2 uv=p/uMapHalf*.5+.5;
  float sh=texture(uShadow,uv).r;
  float B=beam(p)*(1.-sh);
  float lampGlow=uPow*exp(-r*.24)*.55;
  float face=clamp(.5-1.05*dot(g,dl),0.,1.);
  float facem=clamp(.5-1.0*dot(g,normalize(vec2(-.5,-.85))),0.,1.);
  // ay yolu: gece ilerledikçe soldan sağa kayar
  float mx=(p.x-uMoonX-(p.y+18.)*.10)/(2.1+(p.y+20.)*.09);
  float path=exp(-mx*mx)*smoothstep(9.,-15.,p.y)*smoothstep(.38,.66,facem*.6+n2*.55);
  float Lm=uMoon*(.10+.55*facem*facem)*(.45+1.1*n1)+path*(uMoon*1.9)*(1.-uStorm*.65);
  Lm+=uFlash*(.25+.55*facem)+uDawn*(.10+.45*facem);
  float ang=atan(p.y,p.x);
  float tr=texture(uTrail,vec2(ang/6.2831853+.5,.5)).r*smoothstep(uReach,uReach*.7,r)*smoothstep(4.,6.,r)*(1.-sh);
  float Lt=tr*.42*(1.-clamp(B*3.,0.,1.))*smoothstep(.45,.75,nz(p*.31+uT*.01));
  float Lw=B*(.30+.95*face)+lampGlow*(.3+.7*face);
  float pool=0.;
  for(int i=0;i<uPoolN;i++){float d=length(p-uPool[i].xy);pool+=uPool[i].w*smoothstep(uPool[i].z,uPool[i].z*.2,d)*smoothstep(.50,.72,nz(p*.27+float(i)*.2+uT*.012));}
  // kenarda levha kazınmamış kalır
  float edge=1.-smoothstep(.84,1.10,length(p/vec2(38.,26.))+(n1-.5)*.30+(nz(vec2(p.x*.01,p.y*.35))-.5)*.10);
  Lm*=edge;Lw*=mix(1.,edge,.6);
  float L=clamp(Lw+Lm+Lt+pool*.8,0.,.84);
  float f=fwidth(vP.y);
  float c=p.y-w.x*.80+(n1-.5)*.8;
  float ink=eng(c,p.x,f,L);
  // kıyıda çizgiler kayayı sarar
  float ds=99.;float ra=0.;
  for(int i=0;i<uRockN;i++){vec2 q=p-uRocks[i].xy;float d=length(q)-uRocks[i].z*(.96+.12*sin(atan(q.y,q.x)*5.+float(i)));if(d<ds){ds=d;ra=atan(q.y,q.x)*uRocks[i].z;}}
  float ks=smoothstep(1.7,.7,ds);
  if(ks>.001){float cs=ds+.30*(n2-.5)-.13*sin(uT*.9+ra*.7);float Ls=clamp(L*1.15+.20*smoothstep(1.2,.1,ds)*(.35+uMoon*2.+Lw),0.,1.);
    ink=mix(ink,eng(cs,ra+uT*.1,f*1.15,Ls),ks);L=mix(L,Ls,ks);}
  float ww=(Lw+pool*.4)/(Lw+Lm+Lt+pool+.0001);
  vec3 tint=mix(moonTint(),WARM,clamp(ww,0.,1.));
  tint=mix(tint,MINT,clamp((Lt+pool*.6)/(L+.001),0.,.75));
  vec3 col=mix(BOARD,vec3(.16,.09,.10),uDawn*.55)*(.70+.5*L)+tint*ink*(.27+.75*L);
  col+=WARM*B*(.05+.09*face);
  for(int i=0;i<uRingN;i++){float d=length(p-uRing[i].xy);float b=smoothstep(.42,.0,abs(d-uRing[i].z))*uRing[i].w;
    b*=.35+.65*step(.35,fract(atan(p.y-uRing[i].y,p.x-uRing[i].x)*9.+uRing[i].z*.4));
    col+=(uRingK[i]<.5?WARM:(uRingK[i]<1.5?RED:MINT))*b*.8;}
  for(int i=0;i<uSirenN;i++){float d=length(p-uSiren[i].xy);float b=pow(.5+.5*sin(d*2.7-uT*4.2+w.x*1.5),9.)*uSiren[i].w*smoothstep(uSiren[i].z,uSiren[i].z*.35,d);
    b*=.45+.55*step(.3,fract(atan(p.y-uSiren[i].y,p.x-uSiren[i].x)*7.+floor(d*.43-uT*.668)*.37));col+=RED*b*.62;}
  o0=vec4(col,1.);o1=vec4(.5,1.,0.,0.);
}`;

const VS_SHADOW = `#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uM;uniform vec3 uLamp;uniform vec2 uMapHalf;
void main(){vec4 w=uM*vec4(aP,1.);float k=uLamp.y/(uLamp.y-clamp(w.y,0.,uLamp.y*.8));
  vec2 g=uLamp.xz+(w.xz-uLamp.xz)*k;gl_Position=vec4(g/uMapHalf,0.,1.);}`;
const FS_SHADOW = `#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.);}`;

const VS_BEAM = `#version 300 es
layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec3 uLamp;uniform float uTheta,uHalf,uReach,uAdd;out vec2 vU;
void main(){vU=aP;float a=uTheta+uAdd+aP.x*uHalf*1.12,r=.35+aP.y*uReach;
  gl_Position=uVP*vec4(uLamp.x+cos(a)*r,uLamp.y*(1.-aP.y*aP.y*.92-aP.y*.08),uLamp.z+sin(a)*r,1.);}`;
const FS_BEAM = `#version 300 es
precision highp float;in vec2 vU;uniform float uPw,uT,uTheta;uniform sampler2D uNoise;out vec4 o;
void main(){float x=vU.x,v=vU.y;float side=pow(max(0.,1.-x*x),1.3);
  float dust=textureLod(uNoise,vec2(x*.10+uTheta*.12,v*.35-uT*.012),0.).r;
  float ray=pow(.5+.5*cos(x*26.+sin(v*5.)*.2),5.)*smoothstep(.15,.7,dust);
  float I=side*pow(1.-v,1.25)*(.17+.26*dust*dust+.30*ray)+.16*side*exp(-v*11.);
  o=vec4(vec3(1.,.91,.70)*I*uPw,0.);}`;

const VS_FX = `#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec2 aU;layout(location=2) in vec4 aC;layout(location=3) in vec2 aK;
uniform mat4 uVP;out vec2 vU;out vec4 vC;flat out vec2 vK;
void main(){vU=aU;vC=aC;vK=aK;gl_Position=uVP*vec4(aP,1.);}`;
const FS_FX = `#version 300 es
precision highp float;in vec2 vU;in vec4 vC;flat in vec2 vK;uniform float uT;uniform sampler2D uNoise;out vec4 o;
float ln(float d,float w){float a=fwidth(d);return smoothstep(w+a,w-a,d);}
void main(){
  int k=int(vK.x+.5);float p=vK.y;vec2 u=vU;float a=0.;vec3 c=vC.rgb;float solid=0.;
  if(k==0){a=(1.-u.y*u.y)*smoothstep(1.,.55,abs(u.x));}
  else if(k==1){float r=length(u);float an=atan(u.y,u.x);float st=pow(.5+.5*cos(an*14.+uT*.15),6.)*textureLod(uNoise,vec2(an*.7+p,uT*.05),0.).r;
    a=exp(-r*r*26.)*1.2+exp(-r*5.)*.42*smoothstep(1.,.5,r)+st*smoothstep(1.,.1,r)*.42*smoothstep(.05,.2,r);}
  else if(k==2){float r=length(u);float an=atan(u.x,-u.y)/6.2831853+.5;float on=step(an,p);
    float band=ln(abs(r-.88),.042);float tick=step(.45,fract(an*36.));a=band*(on+(1.-on)*tick*.28);}
  else if(k==3){float y=abs(u.y)-(1.-u.x*u.x)*.55*p;a=smoothstep(.12,-.12,y)*step(abs(u.x),1.);}
  else if(k==4){ // Uyuyan'ın gözü
    float lid=(1.-u.x*u.x);float op=.05+.62*p;float y=abs(u.y)-lid*op;float in_=smoothstep(fwidth(y),-fwidth(y),y)*step(abs(u.x),1.);
    float rim=ln(abs(y),.035)*step(abs(u.x),1.);float r=length(u*vec2(1.,1.));float an=atan(u.y,u.x);
    float iris=ln(abs(r-.50),.03)+(.35+.65*pow(.5+.5*cos(an*30.),3.))*smoothstep(.50,.46,r)*smoothstep(.10,.28,r);
    float pup=smoothstep(.13,.10,length(u*vec2(2.1,.62)));
    float wr=ln(abs(abs(u.y)-lid*(op+.17)),.018)*step(abs(u.x),.92)+ln(abs(abs(u.y)-lid*(op+.30)),.012)*step(abs(u.x),.8);
    a=rim+in_*iris*(1.-pup)+wr*.55;solid=in_;}
  else if(k==5){float w=abs(u.x)/max(p,.12);float y=u.y;float up=length(vec2((w-.48)*1.5,(y-.24)*1.35)),lo=length(vec2((w-.36)*2.,(y+.38)*1.7));
    float s=min(up,lo);a=smoothstep(.62,.52,s)*(.45+.55*step(.5,fract(s*5.)))+ln(abs(s-.57),.05);a+=ln(abs(u.x),.05)*step(abs(y),.6);a=min(a,1.)*step(abs(u.x),1.);}
  else if(k==6){float r=length(u);a=ln(abs(r-.86),.05)*step(.5,fract((atan(u.y,u.x)+uT*.6)*2.5465));}
  else if(k==7){float r=length(u);a=smoothstep(1.,.0,r);a*=a;}
  o=vec4(c*a*vC.a,solid);
}`;

const VS_QUAD = `#version 300 es
layout(location=0) in vec2 aP;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const FS_BRIGHT = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uTex;uniform vec2 uPx;out vec4 o;
void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*uPx;s+=texture(uTex,vU+d).rgb;}s*=.25;
  float l=max(s.r,max(s.g,s.b));o=vec4(s*smoothstep(.18,.85,l),1.);}`;
const FS_BLUR = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uTex;uniform vec2 uDir;out vec4 o;
void main(){vec3 s=texture(uTex,vU).rgb*.2;s+=(texture(uTex,vU+uDir*1.4).rgb+texture(uTex,vU-uDir*1.4).rgb)*.21;
  s+=(texture(uTex,vU+uDir*3.3).rgb+texture(uTex,vU-uDir*3.3).rgb)*.13;s+=(texture(uTex,vU+uDir*5.2).rgb+texture(uTex,vU-uDir*5.2).rgb)*.06;o=vec4(s,1.);}`;
const FS_POST = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uCol,uG,uDepth,uBloom,uNoise;uniform vec2 uPx;uniform float uT,uFade,uDawn,uFlash,uHurt,uEdgePx,uNear,uFar;
out vec4 o;
float lz(vec2 u){float d=texture(uDepth,u).r;return uNear*uFar/(uFar-d*(uFar-uNear));}
vec3 pal(float a){return a<.375?mix(vec3(.40,.70,.70),vec3(1.,.72,.60),uDawn):a<.625?vec3(1.,.92,.74):a<.875?vec3(1.,.30,.20):vec3(.55,1.,.80);}
void main(){
  vec3 c=texture(uCol,vU).rgb;vec4 g=texture(uG,vU);float z=lz(vU);
  float e=0.,L=g.a>.1?g.b:0.,A=g.a;
  for(int i=0;i<4;i++){vec2 d=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);vec2 q=vU+d*uPx*uEdgePx;
    vec4 h=texture(uG,q);float hz=lz(q);
    if(h.a<.1&&g.a<.1)continue;
    e=max(e,smoothstep(.22,.55,distance(h.xy,g.xy)));e=max(e,smoothstep(.35,.9,abs(hz-z)));
    if((h.a<.1)!=(g.a<.1))e=max(e,.9);
    if(h.a>.1&&h.b>L){L=h.b;A=h.a;}}
  c=max(c,pal(A)*e*L*.92);
  c+=texture(uBloom,vU).rgb*.62;
  vec2 v=vU-.5;float vg=1.-dot(v,v)*.95;c*=vg;
  float gr=texture(uNoise,gl_FragCoord.xy/256.+fract(uT*7.)*.37).g-.5;
  c+=gr*.022;
  c=mix(c,vec3(.55,.08,.05)*(.25+c),uHurt*smoothstep(.10,.55,dot(v,v)*1.6));
  c=mix(c,vec3(.018,.050,.060),uFade);
  o=vec4(c,1.);
}`;

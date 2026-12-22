/* ───────────── Matematik, ağ (mesh) kurucusu, WebGL2 çizici ───────────── */
const TAU=Math.PI*2,{sin,cos,abs,min,max,PI,hypot,atan2,exp,floor,random,sqrt}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a);
const wrapA=a=>a-TAU*floor(a/TAU+.5),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},pick=a=>a[floor(random()*a.length)];
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm:a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const M4={
  persp(f,a,n,r){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},
  look(e,c,u){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  // konum + yön (+x ileri) + baş-kıç yalpası + yan yatış
  model(x,y,z,h=0,pitch=0,roll=0,s=1){const ch=cos(h),sh=sin(h),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
    const X=[ch*cp,sp,sh*cp],Y0=[-ch*sp,cp,-sh*sp],Z0=[-sh,0,ch];
    const Y=[Y0[0]*cr+Z0[0]*sr,Y0[1]*cr+Z0[1]*sr,Y0[2]*cr+Z0[2]*sr],Z=[Z0[0]*cr-Y0[0]*sr,Z0[1]*cr-Y0[1]*sr,Z0[2]*cr-Y0[2]*sr];
    return new Float32Array([X[0]*s,X[1]*s,X[2]*s,0,Y[0]*s,Y[1]*s,Y[2]*s,0,Z[0]*s,Z[1]*s,Z[2]*s,0,x,y,z,1])},
  pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
};
const IDENT=M4.model(0,0,0);

/* mat: 0 halka/plaka çizgisi · 1 kaya taraması · 3 yelken · 4 sabit ışıklı · 5 fener camı */
class Mesh{
  constructor(){this.v=[];this.ref=[0,0,0]}
  tri(a,b,c,tone=1,mat=0,na,nb,nc){
    if(!na){let n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));const m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];
      if(V.dot(n,V.sub(m,this.ref))<0)n=V.mul(n,-1);na=nb=nc=n}
    this.v.push(...a,...na,tone,mat,...b,...nb,tone,mat,...c,...nc,tone,mat);return this}
  quad(a,b,c,d,tone,mat,na,nb,nc,nd){this.tri(a,b,c,tone,mat,na,nb,nc);return this.tri(a,c,d,tone,mat,na,nc,nd)}
  box(x,y,z,sx,sy,sz,tone=1,mat=0,ry=0){const c=cos(ry),s=sin(ry),P=(i,j,k)=>{const u=i*sx/2,w=k*sz/2;return[x+u*c-w*s,y+j*sy/2,z+u*s+w*c]};
    this.ref=[x,y,z];const q=(a,b,c2,d)=>this.quad(P(...a),P(...b),P(...c2),P(...d),tone,mat);
    q([1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]);q([-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]);q([-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]);
    q([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]);q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);q([-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]);return this}
  // profil: [yarıçap, y, ton, mat]
  lathe(prof,seg=20,cx=0,cz=0,tone=1,mat=0,jit){
    for(let i=0;i<prof.length-1;i++){const[p0,y0,t0,m0]=prof[i],[p1,y1]=prof[i+1];const T=t0??tone,Mt=m0??mat;
      const nl=hypot(y1-y0,p0-p1)||1,ny=(p0-p1)/nl,nr=(y1-y0)/nl;
      for(let k=0;k<seg;k++){const a=k/seg*TAU,b=(k+1)/seg*TAU,j=(q,r,y)=>jit?jit(q,r,y):r;
        const P=(q,r,y)=>{const R=j(q%TAU,r,y);return[cx+cos(q)*R,y,cz+sin(q)*R]},N=q=>[cos(q)*nr,ny,sin(q)*nr];
        this.quad(P(a,p0,y0),P(b,p0,y0),P(b,p1,y1),P(a,p1,y1),T,Mt,N(a),N(b),N(b),N(a))}}
    return this}
  tube(pts,rad,seg=7,tone=1,mat=0){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=V.norm(V.sub(b,a));
      const u=V.norm(V.cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),w=V.cross(d,u),ra=typeof rad=='function'?rad(i/(pts.length-1)):rad,rb=typeof rad=='function'?rad((i+1)/(pts.length-1)):rad;
      for(let k=0;k<seg;k++){const A=k/seg*TAU,B=(k+1)/seg*TAU,n=q=>V.add(V.mul(u,cos(q)),V.mul(w,sin(q)));const na=n(A),nb=n(B);
        this.quad(V.add(a,V.mul(na,ra)),V.add(a,V.mul(nb,ra)),V.add(b,V.mul(nb,rb)),V.add(b,V.mul(na,rb)),tone,mat,na,nb,nb,na)}}
    return this}
  // gövde: +x baş, -x kıç
  hull(L,B,D,sheer=.22,tone=.9,n=12){
    const sec=[];for(let i=0;i<=n;i++){const t=i/n*2-1,x=t*L/2;const w=B/2*(t>0?1-Math.pow(t,2.6):1-.35*Math.pow(-t,3)),y=D+sheer*t*t+(t>0?.10*t*t*t:0);
      sec.push([[x+.10*max(0,t),y,w+.015],[x,y*.45,w*.92],[x-.12*max(0,t),-.25,w*.35]])}
    const m=([x,y,z])=>[x,y,-z];
    for(let i=0;i<n;i++){const a=sec[i],b=sec[i+1];for(let j=0;j<2;j++){this.ref=[a[j][0],0,0];this.quad(a[j],b[j],b[j+1],a[j+1],j?tone*.7:tone,0);this.quad(m(a[j]),m(b[j]),m(b[j+1]),m(a[j+1]),j?tone*.7:tone,0)}
      this.ref=[0,-9,0];const h=.07,l=p=>[p[0],p[1]-h,p[2]*.86];this.quad(l(a[0]),l(b[0]),m(l(b[0])),m(l(a[0])),tone*.6,0)}
    const s=sec[0];this.ref=[0,0,0];this.quad(s[0],s[1],m(s[1]),m(s[0]),tone,0);return this}
  // şişkin yelken: dört köşe + karın
  sail(a,b,c,d,belly,tone=1,n=5){const P=(u,v)=>{const p=V.add(V.mul(V.add(V.mul(a,1-u),V.mul(b,u)),1-v),V.mul(V.add(V.mul(d,1-u),V.mul(c,u)),v));const k=sin(u*PI)*sin(min(1,v*1.1+.08)*PI)*.9+.0;return V.add(p,V.mul(belly,k))};
    const N=(u,v)=>{const e=.02;return V.norm(V.cross(V.sub(P(u+e,v),P(u-e,v)),V.sub(P(u,v+e),P(u,v-e))))};
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=i/n,v=j/n,U=(i+1)/n,W=(j+1)/n;this.quad(P(u,v),P(U,v),P(U,W),P(u,W),tone,3,N(u,v),N(U,v),N(U,W),N(u,W))}return this}
}
function addRock(m,x,z,r,h,R,tone=.95){
  const seg=9+floor(R()*3),rings=[[1.22,-.5],[1.02,.08],[.80,.42],[.52,.74],[.20,1]],off=[(R()-.5)*r*.5,(R()-.5)*r*.5];
  const jr=[],jh=[];for(let i=0;i<rings.length;i++){jr.push([]);jh.push([]);for(let k=0;k<seg;k++){jr[i].push(.80+R()*.42);jh[i].push(.72+R()*.5)}}
  const P=(i,k)=>{k%=seg;const[a,b]=rings[i],q=k/seg*TAU+(i%2)*.18,rr=r*a*jr[i][k];return[x+cos(q)*rr+off[0]*max(0,b),b<0?b:h*b*jh[i][k],z+sin(q)*rr+off[1]*max(0,b)]};
  m.ref=[x,-h*.6,z];
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<seg;k++){m.tri(P(i,k),P(i,k+1),P(i+1,k),tone,1);m.tri(P(i,k+1),P(i+1,k+1),P(i+1,k),tone,1)}
  const top=[x+off[0],h*(1+R()*.12),z+off[1]];for(let k=0;k<seg;k++)m.tri(P(4,k),P(4,k+1),top,tone,1);
}

/* ───────────── Modeller ───────────── */
const HARBOR=[2.6,9.0],LAMP=[0,8.62,0],ISLE_R=5.0;
function islandMesh(){
  const m=new Mesh(),R=rng(77),seg=26;
  const prof=[[5.7,-.6],[5.0,.12],[4.3,.62],[3.3,1.02],[2.1,1.28],[0,1.34]];
  const jr=prof.map(()=>Array.from({length:seg},()=>.90+R()*.20)),jh=prof.map(()=>Array.from({length:seg},()=>.80+R()*.42));
  const P=(i,k)=>{k%=seg;const[a,b]=prof[i],q=k/seg*TAU,f=i==0||i>3?1:jh[i][k];return[cos(q)*a*(i>3?1:jr[i][k]),b*f,sin(q)*a*.92*(i>3?1:jr[i][k])]};
  m.ref=[0,-6,0];for(let i=0;i<prof.length-1;i++)for(let k=0;k<seg;k++){m.tri(P(i,k),P(i,k+1),P(i+1,k),.85,1);if(i<prof.length-2)m.tri(P(i,k+1),P(i+1,k+1),P(i+1,k),.85,1)}
  addRock(m,-3.9,1.7,1.0,1.5,R);addRock(m,-4.5,-.9,.8,1.1,R);addRock(m,3.7,-2.7,1.2,1.9,R);addRock(m,.8,-4.3,.9,1.3,R);addRock(m,4.7,.9,.6,.8,R);
  // bekçi evi
  const hx=-2.35,hz=1.35;m.box(hx,1.65,hz,1.7,1.0,1.25,.95,0,.25);
  const c=cos(.25),s=sin(.25),T=(u,y,w)=>[hx+u*c-w*s,y,hz+u*s+w*c];m.ref=[hx,1.6,hz];
  m.quad(T(-.98,2.1,.78),T(.98,2.1,.78),T(.98,2.78,0),T(-.98,2.78,0),.62,0);m.quad(T(-.98,2.1,-.78),T(.98,2.1,-.78),T(.98,2.78,0),T(-.98,2.78,0),.62,0);
  m.tri(T(.85,2.1,.62),T(.85,2.1,-.62),T(.85,2.76,0),.95,0);m.tri(T(-.85,2.1,.62),T(-.85,2.1,-.62),T(-.85,2.76,0),.95,0);
  m.box(...T(.5,2.75,-.25),.24,.62,.24,.8,0,.25);
  m.box(...T(-.38,1.72,.635),.34,.36,.03,.95,4,.25);m.box(...T(.36,1.55,.635),.32,.78,.03,.35,0,.25);
  // iskele
  for(let i=0;i<13;i++)m.box(HARBOR[0],.56,4.0+i*.31,1.0,.07,.25,.80+.2*((i*7)%3)/2,0);
  for(const z of[4.5,5.7,6.9,7.7])for(const x of[-.46,.46])m.box(HARBOR[0]+x,.35,z,.12,1.15,.12,.8,0);
  m.box(HARBOR[0]+.46,1.25,7.7,.07,1.3,.07,.9,0);
  for(let i=0;i<6;i++)m.box(lerp(1.0,2.5,i/5),lerp(1.22,.62,i/5),lerp(1.6,3.9,i/5),.7,.09,.34,.9,0,.5);
  return m}
function towerMesh(){
  const m=new Mesh();const n=6,y0=1.15,y1=7.3,rr=y=>lerp(1.22,.74,Math.pow((y-y0)/(y1-y0),.8));const p=[[1.42,1.0,.9],[1.42,1.3,.9]];
  for(let i=0;i<n;i++)p.push([rr(lerp(y0+.15,y1,i/n)),lerp(y0+.15,y1,i/n),i%2?.32:1.0]);p.push([rr(y1),y1,.9]);m.lathe(p,28);
  m.lathe([[.76,7.2,.9],[1.12,7.45,.9],[1.16,7.62,1],[.6,7.64,.6]],24);
  for(let i=0;i<14;i++){const a=i/14*TAU;m.box(cos(a)*1.08,7.86,sin(a)*1.08,.035,.5,.035,.95,0)}
  m.lathe([[1.10,8.08,1],[1.10,8.13,1]],28);
  m.lathe([[.60,7.64,.8],[.60,7.92,.8]],20);m.lathe([[.54,7.92,1,5],[.54,9.18,1,5]],16);
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;m.box(cos(a)*.57,8.55,sin(a)*.57,.045,1.28,.045,.25,0,-a)}
  m.lathe([[.80,9.15,.75],[.72,9.32,.75],[.40,9.66,.75],[.10,9.82,.75],[.10,9.98,.9],[.03,10.35,.9]],18);
  m.box(0,1.75,1.28,.46,.95,.12,.25,0);for(const[a,y]of[[1.2,3.3],[1.7,5.2]])m.box(cos(a)*(rr(y)+.0),y,sin(a)*(rr(y)+.0),.26,.42,.10,.9,4,a-PI/2);
  return m}
function sloopMesh(){const m=new Mesh();m.hull(2.5,.86,.42,.20);
  m.tube([[.18,.35,0],[.12,2.75,0]],t=>.045-.02*t,5,.9);m.tube([[.15,.72,0],[-1.12,.80,.12]],.025,4,.9);m.tube([[1.18,.62,0],[1.62,.78,0]],.025,4,.9);
  m.sail([.10,.80,0],[-1.08,.88,.1],[-.42,2.30,.12],[.10,2.62,0],[0,0,.24],1);m.sail([1.55,.80,0],[.30,.72,.06],[.16,2.2,0],[.17,2.45,0],[0,0,.18],.92);
  m.box(-.62,.55,0,.5,.26,.44,.8,0);m.tube([[-1.16,.6,0],[-1.16,1.05,0]],.02,4,.9);return m}
function brigMesh(){const m=new Mesh();m.hull(3.3,1.02,.55,.26,.9);
  for(const[x,h]of[[.62,3.1],[-.52,3.25]]){m.tube([[x,.4,0],[x-.06,h,0]],t=>.055-.028*t,5,.9);
    const y=[[.86,1.72,.98],[1.80,2.50,.78],[2.56,h-.12,.52]];for(const[a,b,w]of y){m.sail([x+.02,a,-w],[x+.02,a,w],[x,b,w*.82],[x,b,-w*.82],[.30,0,0],1,4);m.tube([[x,b,-w*.9],[x,b,w*.9]],.024,4,.9)}}
  m.tube([[1.55,.86,0],[2.25,1.15,0]],.03,4,.9);m.sail([2.16,1.12,0],[.85,.95,.05],[.68,2.6,0],[.70,2.8,0],[0,0,.2],.9,4);
  m.sail([-.62,1.0,0],[-1.72,1.08,.1],[-1.28,2.0,.1],[-.62,2.1,0],[0,0,.18],.95,4);
  m.box(-1.22,.82,0,.66,.34,.68,.85,0);m.tube([[-1.62,.9,0],[-1.62,1.42,0]],.022,4,.9);return m}
function steamerMesh(){const m=new Mesh();m.hull(3.7,1.08,.62,.24,.85,14);
  m.box(-.25,.92,0,1.7,.42,.74,1,0);m.box(.30,1.28,0,.62,.36,.62,.95,0);for(let i=0;i<4;i++)m.box(-.95+i*.42,.94,.38,.14,.14,.02,.9,4);for(let i=0;i<2;i++)m.box(.18+i*.26,1.30,.32,.13,.13,.02,.9,4);
  m.lathe([[.21,1.0,.45],[.19,1.75,1],[.19,1.98,.45],[.17,2.22,.45]],12,-.42,0);
  m.tube([[1.05,.6,0],[1.02,2.2,0]],.035,4,.9);m.tube([[-1.35,.7,0],[-1.37,1.95,0]],.03,4,.9);m.tube([[1.02,2.15,0],[-1.37,1.9,0]],.008,3,.7);return m}
function rowMesh(){const m=new Mesh();m.hull(1.75,.68,.27,.13,.95,10);for(const x of[-.4,.12])m.box(x,.27,0,.16,.04,.56,.8,0);
  m.lathe([[.17,.26,.9],[.19,.45,.9],[.15,.68,.9],[.05,.76,.9]],9,-.18,0);m.lathe([[.02,.74,1],[.09,.80,1],[.10,.88,1],[.06,.97,1],[0,1.0,1]],8,-.18,0);
  m.lathe([[.15,.95,.5],[.09,.97,.5],[.08,1.04,.5],[0,1.05,.5]],9,-.18,0);
  m.tube([[-.05,.55,.12],[-.02,.38,.35],[.02,.10,1.0]],.022,4,.9);m.tube([[-.05,.55,-.12],[-.02,.38,-.35],[.02,.10,-1.0]],.022,4,.9);m.tube([[.72,.3,0],[.72,.78,0]],.018,4,.9);return m}
function shadeMesh(){const m=new Mesh();const j=(q,r,y)=>y<.25?r*(1+.20*sin(q*5)+.12*sin(q*3+1)):r;
  m.lathe([[.98,-.10],[.80,.18],[.56,.55],[.42,.92],[.40,1.18],[.37,1.42],[.24,1.66],[.03,1.86]],16,0,0,1,0,j);return m}
function sirenMesh(){const m=new Mesh();
  const tail=[];for(let i=0;i<=9;i++){const t=i/9;tail.push([.05+t*1.15,.30-.34*sin(t*2.4)+(t>.75?(t-.75)*1.6:0),.10+.45*sin(t*3)])}m.tube(tail,t=>.24*(1-t*.82),8,.9);
  const e=tail[9];m.ref=[e[0]-1,e[1],e[2]];m.tri(e,V.add(e,[.42,.30,-.22]),V.add(e,[.22,.10,-.02]),1,0);m.tri(e,V.add(e,[.42,.26,.26]),V.add(e,[.22,.10,.04]),1,0);
  m.lathe([[.22,.22],[.20,.45],[.14,.62],[.19,.84],[.17,.98],[.06,1.06],[.055,1.14]],10,0,.1);m.lathe([[.04,1.12],[.12,1.20],[.135,1.30],[.10,1.42],[0,1.47]],10,0,.1);
  m.tube([[-.05,1.42,.06],[-.18,1.15,.0],[-.26,.75,-.02],[-.24,.35,.05]],t=>.13*(1-t*.55),7,.55);m.tube([[.02,1.44,.02],[.08,1.1,-.10],[.05,.7,-.14]],t=>.11*(1-t*.6),6,.55);
  m.tube([[.14,.95,.14],[.36,.72,.24],[.30,.42,.34]],.05,5,1);m.tube([[-.14,.95,.16],[-.20,.66,.36],[-.02,.44,.42]],.05,5,1);return m}
function leviMesh(){const m=new Mesh(),n=26,seg=16,X=[];
  for(let i=0;i<=n;i++){const t=i/n;const rr=t<.78?Math.pow(sin(min(1,t/.62)*PI*.5),.62)*(1-smooth(.35,.82,t)*.80):lerp(.23,.10,(t-.78)/.22);X.push([6.2-t*12.4,rr])}
  const P=(i,k)=>{const[x,r]=X[i],a=k/seg*TAU,c=cos(a),s=sin(a);const ridge=s>0?1+.10*Math.pow(max(0,s),8):1;return[x,(s*1.45*ridge-.35)*r,c*2.05*r]};
  for(let i=0;i<n;i++)for(let k=0;k<seg;k++){const a=P(i,k),b=P(i,k+1),c=P(i+1,k+1),d=P(i+1,k);const N=(i,k)=>{const a=k/seg*TAU;return V.norm([i<4?.6-i*.13:0.05,sin(a)*2.05,cos(a)*1.45])};m.quad(a,b,c,d,.75,k%2&&i>2?0:0,N(i,k),N(i,k+1),N(i+1,k+1),N(i+1,k))}
  m.ref=[-5,-3,0];m.tri([-5.6,.05,0],[-7.4,.35,2.0],[-6.7,.12,.1],.8,0);m.tri([-5.6,.05,0],[-7.4,.35,-2.0],[-6.7,.12,-.1],.8,0);
  m.ref=[-1,0,0];for(let i=0;i<7;i++){const x=1.2-i*.75,h=.62-.06*i;m.tri([x+.30,1.02-.09*i,0],[x-.34,.96-.09*i,.02],[x-.36,1.02+h-.12*i,0],.9,0)}
  return m}

/* ───────────── WebGL2 ───────────── */
class Renderer{
  constructor(cv){
    const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});this.ok=!!gl;if(!gl)return;this.cv=cv;this.q=1;
    const P=(v,f)=>this.prog(v,f);
    this.pObj=P(VS_OBJ,FS_OBJ);this.pSea=P(VS_SEA,FS_SEA);this.pSh=P(VS_SHADOW,FS_SHADOW);this.pBeam=P(VS_BEAM,FS_BEAM);this.pFx=P(VS_FX,FS_FX);
    this.pBr=P(VS_QUAD,FS_BRIGHT);this.pBl=P(VS_QUAD,FS_BLUR);this.pPost=P(VS_QUAD,FS_POST);
    this.quad=this.vao2(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));
    const b=[],nu=18,nv=22;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=i/nu*2-1,U=(i+1)/nu*2-1,v=j/nv,W=(j+1)/nv;b.push(u,v,U,v,U,W,u,v,U,W,u,W)}this.beamG=this.vao2(new Float32Array(b));
    this.noise=this.mkNoise();this.trail=new Uint8Array(512);this.trailTex=this.tex(512,1,gl.R8,gl.RED,gl.UNSIGNED_BYTE,this.trail,gl.LINEAR,gl.REPEAT);
    this.SW=1536;this.SH=1024;this.half=[37,24.7];this.shTex=this.tex(this.SW,this.SH,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);this.shF=this.fbo([this.shTex]);
    this.fxMax=5200;this.fxD=new Float32Array(this.fxMax*6*11);this.fxN=0;this.fxV=gl.createVertexArray();this.fxB=gl.createBuffer();gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);gl.bufferData(gl.ARRAY_BUFFER,this.fxD.byteLength,gl.DYNAMIC_DRAW);
    [[0,3,0],[1,2,12],[2,4,20],[3,2,36]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o)});gl.bindVertexArray(null);
    this.mesh={isle:this.up(islandMesh()),tower:this.up(towerMesh()),sloop:this.up(sloopMesh()),brig:this.up(brigMesh()),steamer:this.up(steamerMesh()),row:this.up(rowMesh()),shade:this.up(shadeMesh()),siren:this.up(sirenMesh()),levi:this.up(leviMesh())};
    this.w=this.h=0;this.vis=null;
  }
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error('GLSL: '+gl.getShaderInfoLog(o));gl.attachShader(p,o)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('Link: '+gl.getProgramInfoLog(p));
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return{p,u}}
  vao2(d){const gl=this.gl,v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{v,n:d.length/2}}
  up(m){const gl=this.gl,d=new Float32Array(m.v),v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,2,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});gl.bindVertexArray(null);return{v,b,n:d.length/8}}
  free(m){if(!m)return;this.gl.deleteVertexArray(m.v);this.gl.deleteBuffer(m.b)}
  tex(w,h,i,f,t,d,fl,wr){const gl=this.gl,x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr||gl.CLAMP_TO_EDGE);return x}
  fbo(cols,depth){const gl=this.gl,f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);cols.forEach((c,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,c,0));
    if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);gl.drawBuffers(cols.map((_,i)=>gl.COLOR_ATTACHMENT0+i));gl.bindFramebuffer(gl.FRAMEBUFFER,null);return f}
  mkNoise(){const gl=this.gl,S=256,d=new Uint8Array(S*S*4),R=rng(4242),oct=[[8,.5],[16,.27],[32,.15],[64,.08]].map(([n,a])=>({n,a,g:Float32Array.from({length:n*n},()=>R())}));
    const v=new Float32Array(S*S);let lo=9,hi=-9;for(let y=0;y<S;y++)for(let x=0;x<S;x++){let s=0;for(const{n,a,g}of oct){const fx=x/S*n,fy=y/S*n,ix=floor(fx),iy=floor(fy),u=fx-ix,w=fy-iy,uu=u*u*(3-2*u),ww=w*w*(3-2*w),G=(i,j)=>g[(j%n)*n+i%n];
        s+=a*lerp(lerp(G(ix,iy),G(ix+1,iy),uu),lerp(G(ix,iy+1),G(ix+1,iy+1),uu),ww)}v[y*S+x]=s;lo=min(lo,s);hi=max(hi,s)}
    for(let i=0;i<S*S;i++){d[i*4]=clamp(((v[i]-lo)/(hi-lo)-.5)*1.25+.5)*255;d[i*4+1]=R()*255;d[i*4+3]=255}
    return this.tex(S,S,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,d,gl.LINEAR,gl.REPEAT)}
  resize(w,h){const gl=this.gl;w=max(2,floor(w));h=max(2,floor(h));if(w==this.w&&h==this.h)return;this.w=w;this.h=h;this.cv.width=w;this.cv.height=h;
    for(const t of this.rt||[])gl.deleteTexture(t);for(const f of this.rf||[])gl.deleteFramebuffer(f);
    this.cT=this.tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);this.gT=this.tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.NEAREST);
    this.dT=this.tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,gl.NEAREST);this.F=this.fbo([this.cT,this.gT],this.dT);this.FC=this.fbo([this.cT],this.dT);
    const bw=this.bw=max(2,w>>2),bh=this.bh=max(2,h>>2);this.b1=this.tex(bw,bh,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);this.b2=this.tex(bw,bh,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);this.f1=this.fbo([this.b1]);this.f2=this.fbo([this.b2]);
    this.rt=[this.cT,this.gT,this.dT,this.b1,this.b2];this.rf=[this.F,this.FC,this.f1,this.f2]}
  // gecenin kayalarını yükle, gölge haritasını CPU'ya da oku (görünen gölge = oyundaki gölge)
  setRocks(rocks,seed){const gl=this.gl,m=new Mesh();for(const r of rocks){const R=rng(floor(seed*991+r.x*131+r.z*717));addRock(m,r.x,r.z,r.r*.92,r.h,R);
      const n=1+floor(R()*2.4);for(let i=0;i<n;i++){const a=R()*TAU,d=r.r*(.72+R()*.3);addRock(m,r.x+cos(a)*d,r.z+sin(a)*d,r.r*(.24+R()*.2),r.h*(.25+R()*.35),R)}}
    this.free(this.rocks);this.rocks=this.up(m);this.rockArr=new Float32Array(60);this.rockArr.set([0,0,ISLE_R]);this.rockN=1;for(const r of rocks){if(this.rockN>=20)break;this.rockArr.set([r.x,r.z,r.r],this.rockN*3);this.rockN++}
    this.drawShadow([]);const px=new Uint8Array(this.SW*this.SH*4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.readPixels(0,0,this.SW,this.SH,gl.RGBA,gl.UNSIGNED_BYTE,px);
    this.vis=new Uint8Array(this.SW*this.SH);for(let i=0;i<this.vis.length;i++)this.vis[i]=px[i*4]>127?0:1;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  visAt(x,z){if(!this.vis)return 1;let s=0;for(let i=0;i<4;i++){const a=i*PI/2+.4,u=floor(((x+cos(a)*.5)/this.half[0]*.5+.5)*this.SW),v=floor(((z+sin(a)*.5)/this.half[1]*.5+.5)*this.SH);s+=(u<0||v<0||u>=this.SW||v>=this.SH)?1:this.vis[v*this.SW+u]}return s/4}
  drawShadow(casters){const gl=this.gl,p=this.pSh;gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,this.SW,this.SH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.useProgram(p.p);gl.uniform3fv(p.u.uLamp,LAMP);gl.uniform2fv(p.u.uMapHalf,this.half);const d=(m,M)=>{gl.uniformMatrix4fv(p.u.uM,false,M);gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)};
    if(this.rocks)d(this.rocks,IDENT);d(this.mesh.isle,IDENT);for(const c of casters)d(c.mesh,c.M)}
  /* efekt dörtgenleri */
  fxPush(c,r,u,kind,par,col,a){if(this.fxN>=this.fxMax)return;const D=this.fxD;let o=this.fxN*66;for(const[s,t]of FXC){D[o]=c[0]+r[0]*s+u[0]*t;D[o+1]=c[1]+r[1]*s+u[1]*t;D[o+2]=c[2]+r[2]*s+u[2]*t;D[o+3]=s;D[o+4]=t;D[o+5]=col[0];D[o+6]=col[1];D[o+7]=col[2];D[o+8]=a;D[o+9]=kind;D[o+10]=par;o+=11}this.fxN++}
  bill(p,s,kind,par,col,a=1,rot=0,asp=1){const c=cos(rot),n=sin(rot),R=this.cR,U=this.cU;this.fxPush(p,[(R[0]*c+U[0]*n)*s,(R[1]*c+U[1]*n)*s,(R[2]*c+U[2]*n)*s],[(U[0]*c-R[0]*n)*s*asp,(U[1]*c-R[1]*n)*s*asp,(U[2]*c-R[2]*n)*s*asp],kind,par,col,a)}
  flat(x,y,z,s,kind,par,col,a=1){this.fxPush([x,y,z],[s,0,0],[0,0,s],kind,par,col,a)}
  line(a,b,w,col,al=1){const d=V.mul(V.sub(b,a),.5),c=V.mul(V.add(a,b),.5),n=V.norm(V.cross(d,this.cF));this.fxPush(c,d,V.mul(n,w),0,0,col,al)}
  camera(S){const asp=this.w/this.h,fov=.50,pitch=S.pitch,T=Math.tan(fov/2);const D=max(29.0/(T*asp),18.8*sin(pitch)/T)*S.zoom;this.near=6;this.far=260;
    const t=S.target,eye=[t[0]+S.par[0],t[1]+sin(pitch)*D+S.par[1],t[2]+cos(pitch)*D];this.eye=eye;const v=M4.look(eye,t,[0,1,0]);this.cR=[v[0],v[4],v[8]];this.cU=[v[1],v[5],v[9]];this.cF=[-v[2],-v[6],-v[10]];
    this.VP=M4.mul(M4.persp(fov,asp,this.near,this.far),v);this.T=T;this.asp=asp}
  ray(nx,ny,y=0){const d=V.add(this.cF,V.add(V.mul(this.cR,nx*this.T*this.asp),V.mul(this.cU,ny*this.T)));const k=(y-this.eye[1])/d[1];return[this.eye[0]+d[0]*k,this.eye[2]+d[2]*k]}
  project(p){const m=this.VP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w]}
  common(p,S){const gl=this.gl,u=p.u;gl.useProgram(p.p);const f=(n,v)=>u[n]!==undefined&&gl.uniform1f(u[n],v);
    f('uT',S.t);f('uTheta',S.theta);f('uHalf',S.half);f('uReach',S.reach);f('uPow',S.pow);f('uPow2',S.pow2);f('uMoon',S.moon);f('uFlash',S.flash);f('uDawn',S.dawn);f('uStorm',S.storm);f('uLinePx',clamp(this.h/118,5.2,12));
    if(u.uMapHalf)gl.uniform2fv(u.uMapHalf,this.half);if(u.uLamp)gl.uniform3fv(u.uLamp,LAMP);if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,this.VP);
    const t=(n,i,x)=>{if(u[n]!==undefined){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u[n],i)}};t('uNoise',0,this.noise);t('uShadow',1,this.shTex);t('uTrail',2,this.trailTex);return p}
  frame(S,items){
    const gl=this.gl;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.trailTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,512,1,gl.RED,gl.UNSIGNED_BYTE,this.trail);
    this.drawShadow(items.filter(i=>i.cast));
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.F);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,this.w,this.h);gl.clearColor(.018*.7,.05*.7,.06*.7,1);gl.clearDepth(1);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.clearBufferfv(gl.COLOR,1,[0,1,0,0]);
    let p=this.common(this.pObj,S),u=p.u;gl.uniform3fv(u.uCam,this.eye);
    const d=(m,M,o={})=>{gl.uniformMatrix4fv(u.uM,false,M);gl.uniform1f(u.uVis,o.vis??1);gl.uniform1f(u.uGlow,o.glow||0);gl.uniform1f(u.uDis,o.dis||0);gl.uniform1f(u.uMoonK,o.moonK??1);gl.uniform1f(u.uLit,o.lit||0);gl.uniform1f(u.uWob,o.wob||0);gl.uniform1i(u.uMode,o.mode||0);gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)};
    d(this.mesh.tower,IDENT,{vis:0,glow:.55,moonK:3.4});d(this.mesh.isle,IDENT,{vis:.55,glow:.9,moonK:1.8});if(this.rocks)d(this.rocks,IDENT,{moonK:1.25});
    for(const i of items)d(i.mesh,i.M,i);
    p=this.common(this.pSea,S);u=p.u;gl.uniform2f(u.uExt,75,60);gl.uniform1f(u.uMoonX,S.moonX);gl.uniform3fv(u.uRocks,this.rockArr);gl.uniform1i(u.uRockN,this.rockN);
    const R=new Float32Array(40),K=new Float32Array(10);let n=0;for(const r of S.rings){if(n>=10)break;R.set([r.x,r.z,r.r,r.a],n*4);K[n++]=r.k}gl.uniform4fv(u.uRing,R);gl.uniform1fv(u.uRingK,K);gl.uniform1i(u.uRingN,n);
    const Q=new Float32Array(12);n=0;for(const r of S.sirens){if(n>=3)break;Q.set([r.x,r.z,r.r,r.a],n++*4)}gl.uniform4fv(u.uSiren,Q);gl.uniform1i(u.uSirenN,n);
    const O=new Float32Array(32);n=0;for(const r of S.pools){if(n>=8)break;O.set([r.x,r.z,r.r,r.a],n++*4)}gl.uniform4fv(u.uPool,O);gl.uniform1i(u.uPoolN,n);
    gl.bindVertexArray(this.quad.v);gl.drawArrays(gl.TRIANGLES,0,6);
    // toplamalı ışıklar
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.FC);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(S.pow>.01){p=this.common(this.pBeam,S);gl.bindVertexArray(this.beamG.v);gl.uniform1f(p.u.uAdd,0);gl.uniform1f(p.u.uPw,S.pow);gl.drawArrays(gl.TRIANGLES,0,this.beamG.n);if(S.pow2>.01){gl.uniform1f(p.u.uAdd,PI);gl.uniform1f(p.u.uPw,S.pow2);gl.drawArrays(gl.TRIANGLES,0,this.beamG.n)}}
    if(this.fxN){p=this.common(this.pFx,S);gl.bindVertexArray(this.fxV);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxB);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.fxD.subarray(0,this.fxN*66));gl.drawArrays(gl.TRIANGLES,0,this.fxN*6)}this.fxN=0;
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.quad.v);
    const T=(pr,n,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(pr.u[n],i)};
    gl.viewport(0,0,this.bw,this.bh);gl.bindFramebuffer(gl.FRAMEBUFFER,this.f1);gl.useProgram(this.pBr.p);T(this.pBr,'uTex',0,this.cT);gl.uniform2f(this.pBr.u.uPx,1/this.w,1/this.h);gl.drawArrays(gl.TRIANGLES,0,6);
    gl.useProgram(this.pBl.p);for(let i=0;i<2;i++){const s=1+i*1.6;gl.bindFramebuffer(gl.FRAMEBUFFER,this.f2);T(this.pBl,'uTex',0,this.b1);gl.uniform2f(this.pBl.u.uDir,s/this.bw,0);gl.drawArrays(gl.TRIANGLES,0,6);gl.bindFramebuffer(gl.FRAMEBUFFER,this.f1);T(this.pBl,'uTex',0,this.b2);gl.uniform2f(this.pBl.u.uDir,0,s/this.bh);gl.drawArrays(gl.TRIANGLES,0,6)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.w,this.h);p=this.pPost;u=p.u;gl.useProgram(p.p);T(p,'uCol',0,this.cT);T(p,'uG',1,this.gT);T(p,'uDepth',2,this.dT);T(p,'uBloom',3,this.b1);T(p,'uNoise',4,this.noise);
    gl.uniform2f(u.uPx,1/this.w,1/this.h);gl.uniform1f(u.uT,S.t);gl.uniform1f(u.uFade,S.fade);gl.uniform1f(u.uDawn,S.dawn);if(u.uFlash)gl.uniform1f(u.uFlash,S.flash);gl.uniform1f(u.uHurt,S.hurt);gl.uniform1f(u.uEdgePx,this.h>1300?1.6:1);gl.uniform1f(u.uNear,this.near);gl.uniform1f(u.uFar,this.far);gl.drawArrays(gl.TRIANGLES,0,6);
  }
}
const FXC=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
const C={warm:[1,.91,.70],cool:[.45,.76,.76],red:[1,.28,.19],mint:[.55,1,.80],bone:[.93,.90,.80],rose:[1,.70,.58]};

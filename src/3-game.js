/* ───────────── Oyun kuralları ───────────── */
const SHIP={ // hız, gövde, boy
  sloop:{spd:1.22,hp:2,len:2.5,rad:.75},brig:{spd:1.0,hp:3,len:3.3,rad:.95},steamer:{spd:.84,hp:4,len:3.7,rad:1.05},row:{spd:.44,hp:6,len:1.75,rad:.5},
};
const NAMES=[['Selvinaz',1911],['Bahr-i Safa',1874],['Yadigâr',1898],['Gülnihal',1889],['Peyk-i Seher',1881],['Hüdaverdi',1907],['İnayet',1919],['Kısmet',1922],['Tirimüjgân',1893],['Zühre',1901],['Ferahfeza',1886],['Kırlangıç',1908],['Mürüvvet',1896],['Feyz-i Bahri',1869],['Rüzgârgülü',1920],['Suna',1924],['Mahmure',1903],['Ümit',1915],['Şehsuvar',1878],['Nevbahar',1891],['Deniz Yıldızı',1917],['Akpınar',1923],['Leylak',1909],['Seyyah',1872],['Çınar',1913],['Mercan',1899],['Sabah',1905],['Dilrüba',1884],['Turna',1921],['Ayışığı',1912],['Hızır',1876],['Nazlı',1918],['Pervin',1902],['Yakamoz',1925],['Efsun',1894],['Gülizar',1887],['Safiye',1910],['Bozkurt',1890],['Karanfil',1906],['Müjde',1916],['Hayırlı',1882],['Cihannüma',1865],['İpek',1900],['Lodos',1914],['Meryem Ana',1879],['Nilüfer',1904],['Süreyya',1897],['Tahir ile Zühre',1870]];
const BASE={half:.158,reach:23.5,freach:36,turn:2.9,oil:100,burn:25,regen:11,hold:5.2,hull:0,burnK:1,shipK:1,mirror:0,yaka:0,moth:.085,siren:1};
const UPS=[
  {id:'half',n:'Geniş mercek',d:'Işık huzmesi üçte bir genişler.',max:2,f:s=>s.half*=1.33},
  {id:'reach',n:'Kesme cam',d:'Işık denizde daha uzağa düşer.',max:2,f:s=>{s.reach+=5.5;s.freach+=3}},
  {id:'turn',n:'Cıva yatağı',d:'Mercek cıva üstünde yüzer, çok daha çabuk döner.',max:1,f:s=>s.turn*=1.6},
  {id:'oil',n:'Büyük hazne',d:'Işığı iki kat uzun süre odaklarsın.',max:1,f:s=>{s.oil*=2}},
  {id:'regen',n:'İnce gazyağı',d:'Yağ neredeyse iki kat hızlı dolar.',max:2,f:s=>s.regen*=1.8},
  {id:'hold',n:'Sis çanı',d:'Gemiler gördükleri ışığı daha uzun süre unutmaz.',max:2,f:s=>s.hold*=1.5},
  {id:'hull',n:'Meşe omurga',d:'Her gemi bir darbe daha kaldırır.',max:2,f:s=>s.hull+=1},
  {id:'burnK',n:'Kor filtre',d:'Gölgeler ışıkta çok daha çabuk erir.',max:2,f:s=>s.burnK*=1.6},
  {id:'shipK',n:'Poyraz muskası',d:'Gemiler belirgin biçimde hızlanır.',max:2,f:s=>s.shipK*=1.2},
  {id:'mirror',n:'Arka ayna',d:'Huzmenin tam karşısına ikinci, soluk bir ışık vurur.',max:1,f:s=>s.mirror=.5},
  {id:'yaka',n:'Yakamoz',d:'Eriyen gölge suda ışıyan bir leke bırakır. Leke gemilere yol gösterir, gölgeleri yakar.',max:1,f:s=>s.yaka=1},
];
/* Geceler: [saniye, olay, seçenek] */
const seq=(n,from,gap,close=1)=>Array.from({length:n},(_,i)=>[from+gap*i*(1-(1-close)*i/n),'ship']);
const NT=(ships,...ev)=>[...ships,...ev].sort((a,b)=>a[0]-b[0]);
const NIGHTS=[
  {rocks:5,seed:11,lose:2,storm:.0,ev:[[1,'ship',{k:'sloop',a:.35,r:.68}],[14,'ship',{k:'brig',a:2.6}],[25,'ship',{k:'sloop',a:-.5}],[32,'ship',{k:'brig',a:3.6}],[39,'ship',{k:'sloop',a:.9}],[45,'ship',{k:'sloop',a:2.9}]]},
  {rocks:6,seed:27,lose:2,storm:.08,shade:{from:8,every:7.5,max:3},ev:NT(seq(8,1,8.6,.85))},
  {rocks:7,seed:35,lose:3,storm:.12,shade:{from:18,every:7,max:4},ev:NT(seq(10,1,7.2,.8),[10,'siren'],[52,'siren'])},
  {rocks:7,seed:48,lose:3,storm:.2,shade:{from:13,every:5.8,max:4,hp:1.12},ev:NT(seq(12,1,6.8,.8),[9,'moths'],[30,'siren'],[42,'moths'],[66,'moths'])},
  {rocks:8,seed:59,lose:3,storm:.75,shade:{from:12,every:5.5,max:5,hp:1.2},ev:NT(seq(13,1,6.7,.8),[8,'levi'],[30,'moths'],[42,'levi'],[56,'siren'],[70,'moths'])},
  {rocks:8,seed:63,lose:4,storm:.55,shade:{from:10,every:5,max:5,hp:1.3},ev:NT(seq(15,1,6.4,.78),[8,'ghost'],[24,'siren'],[33,'ghost'],[42,'moths'],[54,'levi'],[60,'ghost'],[72,'moths'],[80,'ghost'])},
  {rocks:7,seed:78,lose:0,storm:.9,final:true,shade:{from:5,every:1.75,max:8,hp:4.8},ev:[[1,'row'],[9,'siren'],[14,'moths'],[24,'levi'],[30,'moths'],[37,'siren'],[44,'moths'],[56,'moths']]},
];
const INTRO={shade:['Gölge','Işıkta erir. Gemiye yapışmadan yak.'],siren:['Siren','Şarkısı gemileri kayalara çeker. Işığı üstünde tut, dalıp gider.'],moths:['Pervaneler','Işığa üşüşüp camı karartırlar. Kepengi kapat, dağılsınlar.'],levi:['Uyuyan','Bırak uyusun. Işığı üstünde tutma.'],ghost:['Hayalet gemi','Çanı yok, feneri yeşil. İskeleye varmadan odaklanmış ışıkla yak.']};

const G={mode:'title',night:0,t:0,time:0,theta:.6,omega:0,aim:.6,focus:0,shut:0,shutT:0,oil:100,pow:1,half:BASE.half,reach:BASE.reach,st:{...BASE},ups:[],
  ships:[],shades:[],sirens:[],moths:[],levis:[],rings:[],pools:[],escorts:[],parts:[],rocks:[],saved:[],lost:0,docked:0,total:0,dawn:0,storm:0,flash:0,shake:0,hurt:0,fade:0,moon:.10,input:{focus:false,shut:false,key:0},stats:{burned:0},on:{}};
const emit=(n,...a)=>G.on[n]&&G.on[n](...a);

/* ── harita ve akış alanı ── */
const F={cs:.7,W:104,H:72,x0:-36.4,z0:-25.2,d:null,blk:null};
function buildFlow(){
  const{cs,W,H,x0,z0}=F,N=W*H,d=F.d=new Float64Array(N).fill(1e6),c=new Float32Array(N),b=F.blk=new Uint8Array(N);
  const obs=[[0,0,ISLE_R],[HARBOR[0],5.6,.9],[HARBOR[0],7,.6],...G.rocks.map(r=>[r.x,r.z,r.r])];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=x0+i*cs,z=z0+j*cs;let m=99;for(const[a,e,r]of obs)m=min(m,hypot(x-a,z-e)-r);b[j*W+i]=m<.75?1:0;c[j*W+i]=1+max(0,2.7-m)*2.2}
  const hx=floor((HARBOR[0]-x0)/cs+.5),hz=floor((HARBOR[1]-z0)/cs+.5),q=[[0,hz*W+hx]];d[hz*W+hx]=0;b[hz*W+hx]=0;
  const push=e=>{let i=q.push(e)-1;while(i){const p=(i-1)>>1;if(q[p][0]<=q[i][0])break;[q[p],q[i]]=[q[i],q[p]];i=p}},pop=()=>{const r=q[0],l=q.pop();if(q.length){q[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=q.length)break;if(a+1<q.length&&q[a+1][0]<q[a][0])a++;if(q[a][0]>=q[i][0])break;[q[a],q[i]]=[q[i],q[a]];i=a}}return r};
  while(q.length){const[dd,k]=pop();if(dd>d[k])continue;const i=k%W,j=(k-i)/W;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const I=i+u,J=j+v;if(I<0||J<0||I>=W||J>=H)continue;const n=J*W+I;if(b[n])continue;const nd=dd+hypot(u,v)*cs*c[n];if(nd<d[n]){d[n]=nd;push([nd,n])}}}
}
function flowD(x,z){const{cs,W,H,x0,z0,d}=F,u=clamp((x-x0)/cs,0,W-1.01),v=clamp((z-z0)/cs,0,H-1.01),i=floor(u),j=floor(v),a=u-i,b=v-j;const g=(I,J)=>min(d[J*W+I],400);
  return lerp(lerp(g(i,j),g(i+1,j),a),lerp(g(i,j+1),g(i+1,j+1),a),b)}
function flowDir(x,z){let b=1e9,ba=0;for(let i=0;i<20;i++){const a=i/20*TAU,v=flowD(x+cos(a)*1.3,z+sin(a)*1.3)+flowD(x+cos(a)*.6,z+sin(a)*.6)*.5;if(v<b){b=v;ba=a}}return ba}
function flowPath(x,z,step=.6,n=140){const o=[];for(let i=0;i<n;i++){const a=flowDir(x,z);x+=cos(a)*step;z+=sin(a)*step;o.push([x,z,a]);if(hypot(x-HARBOR[0],z-HARBOR[1])<1.6)break}return o}
function makeRocks(n,seed){
  for(let tr=0;tr<60;tr++){const R=rng(seed+tr*1000),out=[];let g=0;
    while(out.length<n&&g++<900){const x=(R()*2-1)*24.5,z=-14.5+R()*27.5,r=1.0+R()*1.15;if(hypot(x,z)<ISLE_R+4.6+r||hypot(x-HARBOR[0],z-HARBOR[1])<6.2+r||hypot(x/28,z/18)>.93)continue;
      if(out.some(o=>hypot(o.x-x,o.z-z)<o.r+r+3.6))continue;out.push({x,z,r,h:.9+R()*1.0+r*.55})}
    if(out.length<n)continue;G.rocks=out;buildFlow();let ok=true;for(let a=0;a<TAU;a+=.2)if(flowD(cos(a)*28,sin(a)*17)>300)ok=false;if(ok)return}
}
const nearRock=(x,z)=>{let b=null,d=99;for(const r of G.rocks){const e=hypot(x-r.x,z-r.z)-r.r;if(e<d){d=e;b=r}}const e=hypot(x,z)-ISLE_R;if(e<d-3){d=e;b={x:0,z:0,r:ISLE_R}}return[b,d]};

/* ── ışık ── */
function litAt(x,z,pad=0){const r=hypot(x,z);if(r<2.5)return 0;const an=atan2(z,x),v=R3?R3.visAt(x,z):1;if(v<=0)return 0;
  const f=(th,pw)=>{const a=max(0,abs(wrapA(an-th))-pad/r);return smooth(G.half*1.10,G.half*.80,a)*smooth(G.reach,G.reach*.82,r-pad*.6)*pw};
  return max(f(G.theta,G.pow),G.st.mirror?f(G.theta+PI,G.pow*G.st.mirror):0)*v}
let R3=null;

/* ── parçacıklar ── */
function P(o){if(G.parts.length<1500)G.parts.push(Object.assign({x:0,y:.2,z:0,vx:0,vy:0,vz:0,g:0,dr:1,l:1,m:1,w:.03,len:.12,k:0,c:C.warm,a:1},o,{m:o.l||1}))}
function burst(x,y,z,n,o={}){for(let i=0;i<n;i++){const a=rand(TAU),s=rand(.4,1)*(o.s||3),u=rand(.2,1);P({x,y,z,vx:cos(a)*s*(1-u*.4),vz:sin(a)*s*(1-u*.4),vy:u*(o.up??3),g:o.g??5,l:rand(.4,1)*(o.l||1),w:o.w||.028,len:o.len||.10,c:o.c||C.warm,dr:o.dr||1.4,a:o.a||1})}}
const ring=(x,z,k=0,a=1,v=7,r=.4,f=1.1)=>G.rings.push({x,z,r,a,k,v,f});

/* ── gece kurulumu ── */
function resetWorld(){Object.assign(G,{t:0,ships:[],shades:[],sirens:[],moths:[],levis:[],rings:[],pools:[],escorts:[],parts:[],savedNow:[],lostNow:[],lost:0,docked:0,dawn:0,flash:0,shake:0,hurt:0,ei:0,shadeT:0,seen:{},oil:G.st.oil,finale:0,lightT:rand(5,10),failT:0,hintT:0,endT:0,calm:false,row:null,ended:false,mothN:0})}
function applyUps(){G.st={...BASE};for(const id of G.ups)UPS.find(u=>u.id==id).f(G.st)}
function shuffleNames(){const used=new Set(G.saved.map(s=>s.n));G.names=NAMES.filter(n=>!used.has(n[0])).sort(()=>random()-.5);if(G.names.length<12)G.names=NAMES.slice().sort(()=>random()-.5)}
function startNight(i){G.night=i;G.endless=false;const N=NIGHTS[i];G.N=N;makeRocks(N.rocks,N.seed);R3&&R3.setRocks(G.rocks,N.seed);applyUps();resetWorld();shuffleNames();G.storm=N.storm;G.moon=.17-.06*N.storm;G.total=N.ev.filter(e=>e[1]=='ship'||e[1]=='row').length;G.lose=N.lose;G.mode='play';emit('hud')}
function startEndless(){G.endless=true;G.night=-1;const seed=floor(rand(1e5));G.N={ev:[],lose:3,storm:.2};makeRocks(7,seed);R3&&R3.setRocks(G.rocks,seed);G.ups=[];applyUps();resetWorld();G.saved2=G.saved;shuffleNames();G.lose=2;G.total=0;G.nextShip=1;G.nextHaz=22;G.storm=.2;G.moon=.15;G.mode='play';emit('hud')}

// her zaman ekranın içinde kalan kenar noktası
function edgePt(a,ex=1){const z=clamp(sin(a)*18.5,-17,13.5)*ex,m=28.2-.24*max(0,z+4);return[clamp(cos(a)*31,-m,m)*ex,z]}
function spawnShip(o={}){
  const kind=o.k||pick(G.night<2&&!G.endless?['sloop','sloop','brig']:['sloop','sloop','brig','brig','steamer']);let a=o.a,p,best=-1;
  if(a===undefined){for(let i=0;i<14;i++){const q=rand(TAU),e=edgePt(q);let m=99;for(const s of G.ships)m=min(m,hypot(s.x-e[0],s.z-e[1]));for(const r of G.rocks)m=min(m,(hypot(r.x-e[0],r.z-e[1])-r.r)*2.2);if(flowD(...e)>300)m=0;if(m>best){best=m;a=q}}}
  p=edgePt(a,o.r||1);const S=SHIP[kind],nm=kind=='row'?['Sandal',1926]:(G.names.pop()||['Adsız',1900]);const hp=S.hp+(kind=='row'?0:G.st.hull);
  const s={k:kind,x:p[0],z:p[1],h:flowDir(p[0]*.95,p[1]*.95),sp:0,hp,mh:hp,g:kind=='row'?.9:.55,lit:0,vis:1,st:'sail',t:0,n:nm[0],y:nm[1],inv:0,bell:rand(2,4),wob:rand(9),lat:0,sing:0,seed:rand(99),D0:flowD(p[0],p[1])};
  G.ships.push(s);ring(clamp(p[0],-27,27),clamp(p[1],-16,14),0,.8,5,.3,.9);A.bell(kind,p[0]);emit('spawn',s);return s}
function spawnShade(near){let x,z;const tg=G.ships.filter(s=>s.st=='sail');for(let i=0;i<12;i++){const a=rand(TAU);[x,z]=edgePt(a,1.03);if(near&&tg.length){const s=pick(tg);x=s.x+cos(a)*rand(9,12);z=s.z+sin(a)*rand(8,11)}if(hypot(x,z)>8&&nearRock(x,z)[1]>.8&&!litAt(x,z)&&abs(x)<31&&z<16&&z>-19)break}
  G.shades.push({x,z,hp:1,lit:0,st:'hunt',t:0,on:null,ang:rand(TAU),dr:0,wob:rand(99),rise:0,sp:rand(1.4,1.75)});intro('shade');A.shade(x)}
function spawnSiren(){const R=G.rocks.filter(r=>!G.sirens.some(s=>s.r==r));if(!R.length)return;const r=pick(R.filter(r=>hypot(r.x,r.z)<21)||R)||R[0];G.sirens.push({r,x:0,z:0,hp:1,up:0,st:'rise',t:0,lit:0,ph:rand(9)});seatSiren(G.sirens.at(-1),r);intro('siren')}
function seatSiren(s,r){s.r=r;let b=0,bv=-1;for(let i=0;i<16;i++){const a=i/16*TAU,x=r.x+cos(a)*(r.r+.55),z=r.z+sin(a)*(r.r+.55);const v=(R3?R3.visAt(x,z):1)*2+sin(a)*.6-hypot(x,z)*.01;if(v>bv){bv=v;b=a}}s.a=b;s.x=r.x+cos(b)*(r.r+.45);s.z=r.z+sin(b)*(r.r+.45);s.hp=1;s.st='rise';s.t=0;s.up=0}
function spawnMoths(n=8){const a=rand(TAU),[x,z]=edgePt(a,1.05);for(let i=0;i<n;i++)G.moths.push({x:x+rand(-3,3),y:rand(3,8),z:z+rand(-3,3),st:'fly',t:0,ph:rand(9),r:rand(.75,1.35),yy:rand(-.7,.8),w:rand(2.2,4)*(random()<.5?-1:1),a:rand(TAU),al:1});intro('moths');A.moths(x)}
function spawnLevi(){const d=random()<.5?1:-1;let z0,z1,best=-9;for(let i=0;i<50;i++){const up=random()<.6,a=up?-rand(8,15):rand(11.5,14),b=up?-rand(8,15):rand(11.5,14);let m=9;for(const r of G.rocks){const t=(r.x*d+39)/78;m=min(m,abs(lerp(a,b,t)-r.z)-r.r-1.6)}if(m>best){best=m;z0=a;z1=b}}G.levis.push({x:-d*39,z:z0,z0,z1,d,wake:0,t:0,st:'sleep',y:-1.6,lit:0});intro('levi');A.levi(.5)}
function spawnGhost(){const s=spawnShip({k:pick(['sloop','brig'])});G.names.push([s.n,s.y]);s.ghost=true;s.hp=s.mh=1;s.n='Adsız';s.fade=0;s.burn=0;intro('ghost');return s}
function intro(k){if(G.seen[k])return;G.seen[k]=1;emit('intro',INTRO[k],k)}

/* ── adım ── */
function step(dt){
  G.time+=dt;const st=G.st,I=G.input;
  // mercek: hedefe ivmeyle döner
  if(I.key)G.aim=G.theta+I.key*.55;
  const err=wrapA(G.aim-G.theta),turn=st.turn*(G.focusOn?.62:1);const want=clamp(err*9,-turn,turn);G.omega+=(want-G.omega)*min(1,dt*13);G.theta=wrapA(G.theta+G.omega*dt);
  const play=G.mode=='play';
  G.focusOn=(I.focus&&G.oil>0&&!G.dry&&!I.shut&&play);if(G.focusOn){G.oil-=st.burn*dt;if(G.oil<=0){G.oil=0;G.dry=true;A.dry()}}else{G.oil=min(st.oil,G.oil+st.regen*dt);if(G.oil>st.oil*.16)G.dry=false}
  G.focus+=((G.focusOn?1:0)-G.focus)*min(1,dt*10);
  if(play&&I.shut){if(!G.shutOn)A.clack(0);G.shutOn=true;G.shutT+=dt}else{if(G.shutOn)A.clack(1);G.shutOn=false;G.shutT=0}
  const nm=G.moths.filter(m=>m.st=='orbit').length,pw=G.shutOn?0:max(.30,1-st.moth*nm)*(1+.18*G.focus);G.mothN=nm;G.pow+=(pw-G.pow)*min(1,dt*(G.shutOn?16:9));
  G.half=st.half*lerp(1,.50,G.focus);G.reach=lerp(st.reach,st.freach,G.focus);
  G.flash*=exp(-dt*5);G.shake*=exp(-dt*5);G.hurt*=exp(-dt*2.6);
  for(const r of G.rings){r.r+=r.v*dt;r.a-=dt*r.f*.8}G.rings=G.rings.filter(r=>r.a>0);
  for(const p of G.pools){p.t-=dt;p.a=min(1,p.t)*min(1,(p.l-p.t)*3)}G.pools=G.pools.filter(p=>p.t>0);
  for(const p of G.parts){p.l-=dt;const k=exp(-p.dr*dt);p.vx*=k;p.vz*=k;p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02&&p.vy<0){p.y=.02;p.vy=0;p.vx*=.8;p.vz*=.8}}G.parts=G.parts.filter(p=>p.l>0);
  if(play){G.t+=dt;director(dt)}
  if(play||G.mode=='dawn'){ships(dt);shades(dt);sirens(dt);moths(dt);levis(dt);escorts(dt)}
  if(G.mode=='dawn'){G.dawn=min(1,G.dawn+dt/3.2);G.storm=max(0,G.storm-dt*.4);G.endT+=dt;for(const s of G.shades)s.hp-=dt*1.2;for(const s of G.sirens)if(s.st=='sing'){s.st='dive';s.t=0}for(const m of G.moths)if(m.st!='away'){m.st='away';m.t=0}if(G.endT>4.2&&!G.ended){G.ended=true;emit('night',true)}}
  if(G.storm>.3&&play){G.lightT-=dt;if(G.lightT<0){G.lightT=rand(7,15);G.flash=.55;A.thunder()}}
}
function director(dt){
  const N=G.N;
  if(G.endless){const lv=G.t/60;if(G.t>G.nextShip){spawnShip();G.nextShip=G.t+max(4,8.2-lv*1.1)}
    if(G.t>G.nextHaz){const o=['siren','moths','levi','ghost'].slice(0,2+floor(lv));const k=pick(o);if(k=='siren'&&G.sirens.length<2)spawnSiren();else if(k=='moths')spawnMoths(7+floor(lv));else if(k=='levi'&&!G.levis.length)spawnLevi();else spawnGhost();G.nextHaz=G.t+max(7,15-lv*1.6)}
    G.storm=clamp(.1+lv*.13,0,.9);G.shadeT-=dt;if(G.t>10&&G.shadeT<=0){G.shadeT=max(2.8,7.6-lv*.9);if(G.shades.length<3+lv)spawnShade(random()<.5)}
    if(G.lost>G.lose&&!G.failT)G.failT=.01;
  }else{
    while(G.ei<N.ev.length&&N.ev[G.ei][0]<=G.t){const[,k,o]=N.ev[G.ei++];({ship:spawnShip,siren:spawnSiren,moths:()=>spawnMoths(),levi:spawnLevi,ghost:spawnGhost,row:()=>{G.row=spawnShip({k:'row',a:-.52});G.row.g=1}})[k](o)}
    // gecikmesin: denizde kimse kalmadıysa sıradaki gemiyi öne çek
    if(!N.final&&G.ei<N.ev.length&&!G.ships.some(s=>s.st=='sail'&&!s.ghost)){const nx=N.ev.findIndex((e,i)=>i>=G.ei&&e[1]=='ship');if(nx>=0&&N.ev[nx][0]-G.t>2.2)G.t=N.ev[nx][0]-2.2}
    const S=N.shade;if(S&&G.t>S.from&&!G.calm){G.shadeT-=dt;if(G.shadeT<=0){G.shadeT=S.every*rand(.8,1.2);if(G.shades.length<S.max)spawnShade(N.final||random()<.4)}}
    if(G.lost>G.lose&&!G.failT)G.failT=.01;
    const open=G.ships.some(s=>s.st!='gone'&&(s.st!='sail'||!s.ghost)&&!(s.k=='row'&&s.st=='dock'&&s.t>3.4));
    if(!G.failT&&G.ei>=N.ev.length&&!open&&G.docked+G.lost>=G.total){G.mode='dawn';G.endT=0;G.ended=false;for(const s of G.ships)if(s.ghost)s.burn=1.2;A.dawn();emit('dawn')}
    if(N.final)finale(dt);
  }
  if(G.failT){G.failT+=dt;if(G.failT>2.4){G.mode='over';emit('night',false)}}
  if(G.night==0&&!G.endless)emit('tutor');
}
function finale(dt){const b=G.row;if(!b)return;
  if(!G.finale&&b.st=='sail'&&flowD(b.x,b.z)<b.D0*.47){G.finale=1;G.finT=0;G.calm=true;for(const m of G.moths){m.st='away';m.t=0}G.ei=99;const path=flowPath(b.x,b.z,.6);const list=(G.saved.length?G.saved:NAMES.slice(0,14).map(n=>({n:n[0],y:n[1],k:'sloop'}))).slice(-18);const L=list.length;
      list.forEach((s,i)=>{const q=path[floor((i+.5)/L*(path.length-1))];let x,z,ok=false;
      for(let o=2.9;o<13&&!ok;o+=.7)for(const sd of i%2?[1,-1]:[-1,1]){x=q[0]-sin(q[2])*o*sd;z=q[1]+cos(q[2])*o*sd;ok=hypot(x,z)>ISLE_R+1.6&&nearRock(x,z)[1]>1.4&&abs(x-HARBOR[0])+abs(z-7)*.5>2.2&&abs(x)<27&&z<15.5&&z>-17&&!G.escorts.some(e=>hypot(e.x-x,e.z-z)<3.1)&&!path.some(p=>hypot(p[0]-x,p[1]-z)<2.3);if(ok)break}
      if(!ok)return;G.escorts.push({k:s.k||'sloop',n:s.n,y:s.y,x,z,h:q[2],at:.8+G.escorts.length*.42,al:0,on:false,wob:rand(9)})});emit('escort',0)}
  if(G.finale){G.finT+=dt;for(const q of G.sirens)if(q.st=='sing'&&G.finT>2){q.st='dive';q.t=-99}G.storm=max(0,G.storm-dt*.12);G.moon=min(.22,G.moon+dt*.02)}}
function escorts(dt){for(const e of G.escorts){if(G.finT>e.at&&!e.on){e.on=true;A.escort(G.escorts.indexOf(e),e.x);ring(e.x,e.z,0,.8,4,.3,1);emit('escort',e)}if(e.on)e.al=min(1,e.al+dt*1.4)}}

function hurtShip(s,x,z,why){if(s.inv>0||s.st!='sail')return;s.hp--;s.inv=2.2;G.shake=max(G.shake,.5);burst(s.x,.7,s.z,16,{c:C.bone,s:3.2,up:3.6,len:.17,w:.035});A.crack(s.x);if(why!='shade')G.hurt=max(G.hurt,.35);
  if(s.hp<=0){s.st='sink';s.t=0;G.hurt=.9;for(const q of G.shades)if(q.on==s){q.on=null;q.st='hunt'}ring(s.x,s.z,1,1,5,.5,.8);if(!s.ghost){G.lost++;G.lostNow.push(s);A.sink(s.x);emit('lost',s)}}}
function ships(dt){
  for(const s of G.ships){s.t+=dt;s.inv-=dt;
    if(s.st=='sail'){
      const b=litAt(s.x,s.z,s.k=='row'?.7:.9);let pool=0;for(const p of G.pools)if(hypot(p.x-s.x,p.z-s.z)<p.r)pool=1;for(const e of G.escorts)if(e.on&&hypot(e.x-s.x,e.z-s.z)<5)pool=1;
      const on=b>.28||pool;s.lit+=((on?1:0)-s.lit)*min(1,dt*8);s.sing=max(0,s.sing-dt*2);let sg=null;
      for(const q of G.sirens)if(q.st=='sing'){const d=hypot(q.x-s.x,q.z-s.z);if(d<10){s.sing=1;sg=q}}
      if(s.ghost){ // kendi başına iskeleye süzülür; yalnızca güçlü ışık yakar
        s.g=1;if(b>.28)s.burn+=dt*(G.focus>.5?1.05:.16)*st().burnK;else s.burn=max(0,s.burn-dt*.12);
        if(s.burn>1){s.st='gone';burst(s.x,1,s.z,60,{c:C.mint,s:3,up:4,g:-1,l:1.5});ring(s.x,s.z,2,1,6);A.burn(s.x,1);emit('ghost',s);continue}
      }else{
        if(on)s.g=min(1,s.g+dt*2.4);else s.g=max(0,s.g-dt/G.st.hold*(sg?3.2:1));}
      if(s.t<2.5)s.g=max(s.g,.35);
      let want,v=SHIP[s.k].spd*G.st.shipK;
      if(s.g>0){want=flowDir(s.x,s.z);v*=s.ghost?.62:on?1.22:.88}
      else{const[r,d]=nearRock(s.x,s.z);const w=sin(G.time*.23+s.seed)*1.3+s.seed;let ax=cos(w)*.6,az=sin(w)*.6;if(r&&d<13){ax+=(r.x-s.x)/(d+r.r)*1.0;az+=(r.z-s.z)/(d+r.r)*1.0}if(sg){ax=sg.x-s.x;az=sg.z-s.z}if(abs(s.x)>25.5)ax-=Math.sign(s.x)*2;if(s.z>12.5||s.z<-16.5)az-=Math.sign(s.z)*2;want=atan2(az,ax);v*=sg?1:.85}
      if(s.lat)v*=pow(.62,s.lat);if(s.inv>1.4)v*=.2;
      const e=wrapA(want-s.h);s.h+=clamp(e*2.4,-1.5,1.5)*dt*(s.g>0?1:.7);v*=.45+.55*max(0,cos(e));s.sp+=(v-s.sp)*min(1,dt*1.8);
      s.x+=cos(s.h)*s.sp*dt;s.z+=sin(s.h)*s.sp*dt;
      for(const o of G.ships)if(o!=s&&o.st=='sail'){const dx=s.x-o.x,dz=s.z-o.z,d=hypot(dx,dz)||1;if(d<2.6){s.x+=dx/d*(2.6-d)*dt*1.4;s.z+=dz/d*(2.6-d)*dt*1.4}}
      // çarpışma
      const rad=SHIP[s.k].rad;for(const r of [...G.rocks,{x:0,z:0,r:ISLE_R-.3}]){const dx=s.x-r.x,dz=s.z-r.z,d=hypot(dx,dz)||1,o=r.r+rad*.8-d;if(o>0){s.x+=dx/d*o;s.z+=dz/d*o;if(s.g<=.02&&s.inv<=0&&!s.ghost){hurtShip(s,r.x,r.z,'rock');s.sp=-.8;s.h=atan2(dz,dx)+rand(-.4,.4);if(s.k!='row'||1)s.g=max(s.g,.12)}}}
      // iz ve çan
      if(random()<dt*7*s.sp){const bx=s.x-cos(s.h)*SHIP[s.k].len*.45,bz=s.z-sin(s.h)*SHIP[s.k].len*.45,q=random()<.5?1:-1;P({x:bx,y:.05,z:bz,vx:-sin(s.h)*q*.5,vz:cos(s.h)*q*.5,l:1.6,w:.022,len:.22,ax:s.h,c:s.ghost?C.mint:C.cool,a:.22+.5*s.lit,dr:1})}
      if(s.k=='steamer'&&random()<dt*9)P({x:s.x-cos(s.h)*.42,y:2.4,z:s.z-sin(s.h)*.42,vx:rand(.2,.7),vy:rand(.5,.9),vz:rand(-.2,.2),g:-.1,l:2.2,k:7,w:.28,c:C.cool,a:.10+.12*s.lit,dr:.4,grow:.5});
      s.bell-=dt;if(s.bell<0){s.bell=rand(6,9);if(!s.ghost&&s.g<.3)A.bell(s.k,s.x,.35)}
      if(hypot(s.x-HARBOR[0],s.z-HARBOR[1])<1.7){
        if(s.ghost){s.st='gone';G.lost++;G.lostNow.push(s);G.hurt=1;G.shake=.8;burst(s.x,1,s.z,50,{c:C.mint,s:5});ring(s.x,s.z,2,1,9);A.sink(s.x);G.oil=0;G.dry=true;emit('ghostIn',s)}
        else{s.st='dock';s.t=0;G.docked++;const rec={n:s.n,y:s.y,k:s.k,night:G.night,hp:s.hp,mh:s.mh};G.savedNow.push(rec);for(const q of G.shades)if(q.on==s){q.on=null;q.st='flee';q.t=0}ring(HARBOR[0],HARBOR[1]-.6,0,1,6,.5,.8);A.saved(G.docked);emit('saved',s)}}
    }else if(s.st=='dock'){const tx=HARBOR[0]+(s.k=='row'?1.0:0),tz=HARBOR[1]+.3;s.x+=(tx-s.x)*dt*1.2;s.z+=(tz-s.z)*dt*1.2;s.sp*=.97;if(s.k!='row'){if(s.t>.9&&random()<dt*70){const u=rand(-1,1)*SHIP[s.k].len*.5;P({x:s.x+cos(s.h)*u,y:rand(.3,2.4),z:s.z+sin(s.h)*u,vy:rand(.8,2),vx:rand(-.3,.3),g:-.5,l:rand(.8,1.8),len:.10,w:.022,c:C.warm,dr:.4})}if(s.t>2.4)s.st='gone'}}
    else if(s.st=='sink'){if(random()<dt*22)P({x:s.x+rand(-1,1),y:.1,z:s.z+rand(-.6,.6),vy:rand(.5,1.6),g:2,l:.9,len:.08,c:C.cool,a:.7});if(s.t>3.2)s.st='gone'}
    if(s.ghost){s.fade=min(1,(s.fade||0)+dt*.7);if(G.mode=='dawn'){s.burn+=dt;if(s.burn>1.6)s.st='gone'}}
  }
  G.ships=G.ships.filter(s=>s.st!='gone')}
const st=()=>G.st,pow=Math.pow;
function shades(dt){
  for(const q of G.shades){q.t+=dt;q.rise=min(1,q.rise+dt*1.1);const b=litAt(q.x,q.z,.35);let pool=0;for(const p of G.pools)if(hypot(p.x-q.x,p.z-q.z)<p.r)pool=.35;for(const e of G.escorts)if(e.on&&hypot(e.x-q.x,e.z-q.z)<4.6)pool=1.4;
    const pw=(b>.15?b*(1+1.5*G.focus)*G.st.burnK:0)+pool;q.lit+=((pw>0?1:0)-q.lit)*min(1,dt*10);
    if(pw>0){q.hp-=pw*dt*.68/(G.N.shade&&G.N.shade.hp||1);if(random()<dt*34)P({x:q.x+rand(-.4,.4),y:rand(.3,1.6),z:q.z+rand(-.3,.3),vx:rand(-.5,.5),vy:rand(.6,2),g:-.6,l:rand(.4,.9),len:.09,w:.02,c:random()<.5?C.red:C.warm,dr:.6});A.sizzle(q.x)}else q.hp=min(1,q.hp+dt*.10);
    if(q.hp<=0){q.dead=true;if(G.mode=='play')G.stats.burned++;if(q.on)q.on=null;burst(q.x,.9,q.z,26,{c:C.red,s:2.4,up:3,g:-.8,l:1.1});burst(q.x,.9,q.z,12,{c:C.warm,s:3,up:3,g:0});A.burn(q.x);if(G.st.yaka&&G.mode=='play')G.pools.push({x:q.x,z:q.z,r:3.3,t:7,l:7,a:0});continue}
    if(q.st=='flee'){const r=hypot(q.x,q.z)||1;q.x+=q.x/r*2.6*dt;q.z+=q.z/r*2.6*dt;if(q.t>5)q.dead=true;continue}
    if(q.on){const s=q.on;if(s.st!='sail'){q.on=null;continue}q.ang+=dt*.25;const tx=s.x+cos(q.ang)*1.0,tz=s.z+sin(q.ang)*.8;q.x+=(tx-q.x)*min(1,dt*6);q.z+=(tz-q.z)*min(1,dt*6);q.dr+=dt*(1-.7*q.lit)/(s.k=='row'?3.0:2.5);if(q.dr>1){q.dr=0;s.inv=0;hurtShip(s,q.x,q.z,'shade')}continue}
    let tg=null,bd=1e9;for(const s of G.ships)if(s.st=='sail'&&!s.ghost){const d=hypot(s.x-q.x,s.z-q.z)+(s.lat||0)*5+s.lit*2;if(d<bd){bd=d;tg=s}}
    let a;if(tg)a=atan2(tg.z-q.z,tg.x-q.x);else{const r=hypot(q.x,q.z);a=atan2(q.z,q.x)+PI/2+(r>15?.7:-.5)}
    const[r,d]=nearRock(q.x,q.z);if(r&&d<1.3){const n=atan2(q.z-r.z,q.x-r.x);const e=wrapA(a-n);if(abs(e)>PI/2)a=n+Math.sign(e||1)*PI*.48}
    const v=q.sp*(1-.68*q.lit)*q.rise*(tg?1:.6);q.x+=(cos(a)+cos(q.t*1.7+q.wob)*.3)*v*dt;q.z+=(sin(a)+sin(q.t*1.9+q.wob)*.3)*v*dt;q.dir=a;
    for(const o of G.shades)if(o!=q&&!o.on){const dx=q.x-o.x,dz=q.z-o.z,d=hypot(dx,dz)||1;if(d<1.5){q.x+=dx/d*dt;q.z+=dz/d*dt}}
    if(tg&&hypot(tg.x-q.x,tg.z-q.z)<1.25){q.on=tg;q.st='hunt';q.dr=0;q.ang=atan2(q.z-tg.z,q.x-tg.x);A.latch(q.x);emit('latch',tg)}
  }
  G.shades=G.shades.filter(q=>!q.dead);for(const s of G.ships)s.lat=0;for(const q of G.shades)if(q.on)q.on.lat++}
function sirens(dt){for(const s of G.sirens){s.t+=dt;if(s.st=='rise'){s.up=min(1,s.up+dt*.9);if(s.up>=1){s.st='sing';s.t=0}}
    else if(s.st=='sing'){const b=litAt(s.x,s.z,.5);s.lit+=((b>.2?1:0)-s.lit)*min(1,dt*8);if(b>.2)s.hp-=dt*b*(1+G.focus)*.72;else s.hp=min(1,s.hp+dt*.12);A.sing(s,1);if(s.hp<=0){s.st='dive';s.t=0;burst(s.x,.3,s.z,26,{c:C.cool,s:2.4,up:5});ring(s.x,s.z,0,.7,4);A.splash(s.x)}}
    else if(s.st=='dive'){s.up=max(0,s.up-dt*2.4);s.lit*=.9;if(s.t>(G.N.final?13:10)&&G.mode=='play'){const R=G.rocks.filter(r=>r!=s.r&&hypot(r.x,r.z)<22&&!G.sirens.some(o=>o.r==r));seatSiren(s,pick(R.length?R:G.rocks))}}}}
function moths(dt){const at=G.moths.some(m=>m.st=='orbit');if(at)A.flutter(G.mothN);
  for(const m of G.moths){m.t+=dt;m.ph+=dt*22;
    if(m.st=='fly'){const tx=cos(m.a)*m.r,ty=LAMP[1]+m.yy,tz=sin(m.a)*m.r;let dx=tx-m.x,dy=ty-m.y,dz=tz-m.z;const d=hypot(dx,dy,dz)||1,v=G.shutOn?.8:3.5;m.x+=(dx/d*v+sin(m.ph*.13+m.r*9)*1.6)*dt;m.y+=(dy/d*v+sin(m.ph*.17)*1.2)*dt;m.z+=(dz/d*v+cos(m.ph*.11+m.r*5)*1.6)*dt;if(d<1.1&&!G.shutOn){m.st='orbit';m.t=0;m.a=atan2(m.z,m.x);emit('mothOn')}}
    else if(m.st=='orbit'){m.a+=m.w*dt;const k=min(1,dt*7),rr=m.r*(1+.15*sin(m.ph*.2));m.x+=(cos(m.a)*rr-m.x)*k;m.z+=(sin(m.a)*rr-m.z)*k;m.y+=(LAMP[1]+m.yy+sin(m.ph*.15+m.r)*.2-m.y)*k;if(G.shutT>.65+m.r*.35){m.st='away';m.t=0;const a=rand(TAU);m.vx=cos(a)*4;m.vz=sin(a)*4;m.vy=rand(.5,2)}}
    else{m.vx??=rand(-3,3);m.vz??=rand(-3,3);m.vy??=1;m.x+=(m.vx+sin(m.ph*.2)*2)*dt;m.y+=(m.vy+sin(m.ph*.25)*1.4)*dt;m.z+=m.vz*dt;m.al=max(0,1-m.t/2.6);if(m.t>2.6)m.dead=true}}
  G.moths=G.moths.filter(m=>!m.dead)}
function levis(dt){for(const l of G.levis){l.t+=dt;
    if(l.st=='sleep'){l.x+=l.d*1.05*dt;l.z=lerp(l.z0,l.z1,(l.x*l.d+39)/78);l.y+=(-.15-l.y)*dt*.6;let b=0;for(const o of[-3.5,0,3.2])b=max(b,litAt(l.x+o*l.d,l.z,1.1));l.lit+=((b>.2?1:0)-l.lit)*min(1,dt*8);
      if(b>.2)l.wake=min(1,l.wake+dt*b*(1+.8*G.focus)*.62);else l.wake=max(0,l.wake-dt*.07);if(b>.2)A.levi(l.wake);
      if(l.wake>=1){l.st='wake';l.t=0;G.shake=1.6;A.roar();emit('leviWake')}if(l.x*l.d>41)l.dead=true}
    else if(l.st=='wake'){if(l.t>.9&&!l.hit){l.hit=true;G.shake=2;for(let i=0;i<3;i++)G.rings.push({x:l.x,z:l.z,r:1-i*1.6,a:1.6,k:1,v:9,f:.9});burst(l.x,.5,l.z,70,{c:C.bone,s:7,up:8,l:1.6,len:.2});for(const s of G.ships)if(s.st=='sail'&&!s.ghost){const d=hypot(s.x-l.x,s.z-l.z);if(d<15){s.g=min(s.g,.15);s.inv=0;hurtShip(s,l.x,l.z,'wave')}}for(const q of G.shades)if(hypot(q.x-l.x,q.z-l.z)<12)q.hp=0}
      if(l.t>2)l.y-=dt*1.3;if(l.t>5)l.dead=true}}
  G.levis=G.levis.filter(l=>!l.dead)}
const waveY=(x,z)=>{const A=.55+.75*G.storm,t=G.time;return A*(.5*sin(x*.35+z*.22+t*.9)+.35*sin(-x*.21+z*.47+t*1.1)+.2*sin(x*.83-z*.31+t*1.7)+.12*sin(x*1.3+z*1.1+t*2.1))};

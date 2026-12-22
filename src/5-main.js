/* ───────────── Sahneyi oyundan çizime taşıyan katman, arayüz, hikâye ───────────── */
const $=s=>document.querySelector(s),cv=$('#c');
const KEY='kor-deniz-1';let store={night:0,ups:[],saved:[],done:false,best:0,muted:false,fails:0};
try{Object.assign(store,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}};
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused=false,screen='',R=null;
const S={t:0,par:[0,0],target:innerWidth>innerHeight*1.15?[-5.4,3.4,1.2]:[0,-1.5,9.5],pitch:.56,zoom:.72,fade:1,rings:[],sirens:[],pools:[],moonX:-14};
const mouse={nx:0,ny:0,x:10,z:4,seen:false},drops=Array.from({length:190},()=>[rand(-34,34),rand(0,14),rand(-22,20),rand(.8,1.3)]);

/* ── dünya → çizim ── */
function drawWorld(dt){
  const items=[],T=G.time,cR=()=>R.cR;
  S.t=T;S.theta=G.theta;S.half=G.half;S.reach=G.reach;S.pow=G.pow*(1+.02*sin(T*23)+.02*sin(T*37));S.pow2=G.pow*G.st.mirror;S.moon=G.moon;S.flash=G.flash*(calmMotion?.3:1);S.dawn=smooth(0,1,G.dawn);S.storm=G.storm;S.hurt=G.hurt;
  const prog=G.mode=='title'?.32:G.endless?.5+.45*sin(G.t*.02):clamp((G.docked+G.lost+.5)/max(1,G.total));S.moonX+=((-17+34*prog)-S.moonX)*min(1,dt*.35);
  S.rings=G.rings;S.pools=G.pools;S.sirens=G.sirens.filter(s=>s.up>.2).map(s=>({x:s.x,z:s.z,r:10,a:s.st=='sing'?.45+.55*s.hp:.2*s.up}));
  const shk=calmMotion?0:G.shake*.28,ti=S.par;const tx=mouse.nx*.55,ty=-mouse.ny*.35;ti[0]+=(tx-ti[0])*min(1,dt*3);ti[1]+=(ty-ti[1])*min(1,dt*3);
  const wide=innerWidth/innerHeight;const view=G.dbg?G.dbg:wide<=1.15&&(screen=='title'||screen=='journal'||screen=='end')?{z:min(.62,.40+wide*.1),p:.54,t:[0,-1.5,screen=='end'?11:9.5]}:screen=='title'?{z:.60,p:.52,t:[wide>1.15?-5.4:0,wide>1.15?3.4:5.2,1.2]}:screen=='journal'?{z:.80,p:.70,t:[wide>1.15?-4.8:0,1.2,.6]}:screen=='end'?{z:.70,p:.60,t:[wide>1.15?-4:1,1.6,2.6]}:{z:1,p:.86,t:[0,0,.6]};
  const k=min(1,dt*(calmMotion?30:1.9));S.zoom+=(view.z-S.zoom)*k;S.pitch+=(view.p-S.pitch)*k;for(let i=0;i<3;i++)S.target[i]+=(view.t[i]-S.target[i])*k;
  const keep=S.target.slice();S.target[0]+=sin(T*61)*shk;S.target[2]+=cos(T*53)*shk;R.camera(S);S.target=keep;
  if(mouse.seen&&(G.mode=='play'||G.mode=='dawn')&&!G.input.key){const[x,z]=R.ray(mouse.nx,mouse.ny);mouse.x=x;mouse.z=z;if(hypot(x,z)>.6)G.aim=atan2(z,x)}
  // iz: ışığın geçtiği suda kalan parıltı
  const tr=R.trail,f=exp(-dt*1.15);R.tf??=new Float32Array(512);for(let i=0;i<512;i++){const a=(i/512-.5)*TAU;let v=R.tf[i]*f;const q=abs(wrapA(a-G.theta));if(q<G.half)v=max(v,G.pow);R.tf[i]=v;tr[i]=clamp(v)*255}

  for(const s of G.ships){const L=SHIP[s.k];const y=waveY(s.x,s.z)*.30,e=.8,p=(waveY(s.x+cos(s.h)*e,s.z+sin(s.h)*e)-waveY(s.x-cos(s.h)*e,s.z-sin(s.h)*e))*.16,r=(waveY(s.x-sin(s.h)*.5,s.z+cos(s.h)*.5)-waveY(s.x+sin(s.h)*.5,s.z-cos(s.h)*.5))*.22+sin(T*1.3+s.wob)*.05;
    let M,vis=1,dis=0,al=1;if(s.st=='sink'){const q=s.t/3.2;M=M4.model(s.x,y-q*q*4.2,s.z,s.h,-q*.95,q*.6);al=max(0,1-q*1.6)}else{if(s.st=='dock'&&s.k!='row'){dis=smooth(.9,2.3,s.t);al=1-dis}M=M4.model(s.x,y-.02,s.z,s.h,p,r)}
    if(s.ghost)dis=max(1-s.fade,clamp(s.burn)*.8);
    s.vv??=1;s.vv+=(R.visAt(s.x,s.z)-s.vv)*min(1,dt*6);items.push({mesh:R.mesh[s.k],M,vis:s.vv,dis:dis>.01?dis:0,cast:!s.ghost&&s.st=='sail',mode:s.ghost?2:0,lit:s.lit,glow:s.st=='dock'?.6:0,moonK:2.6});
    if(al<=.02)continue;
    // fener
    const lp={sloop:[-1.16,1.12,0],brig:[-1.62,1.5,0],steamer:[1.03,2.25,0],row:[.72,.84,0]}[s.k],q=M4.pt(M,lp),fl=.8+.2*sin(T*9+s.wob*5)*sin(T*13.7+s.wob);const lc=s.ghost?C.mint:C.warm;
    R.bill(V.add(q,V.mul(R.cF,-.4)),s.ghost?.55:.72,1,s.wob,lc,(s.ghost?.55*(1-dis):.85*al)*fl);
    if(s.st=='sail'&&!s.ghost&&G.mode!='title'){const rs={sloop:1.75,brig:2.15,steamer:2.35,row:1.5}[s.k];
      if(s.g>.02)R.flat(s.x,.09,s.z,rs,2,s.g,s.sing?C.red:C.warm,(.30+.45*(1-s.g))*(s.lit>.5?1.25:1));else R.flat(s.x,.09,s.z,rs*(1+.05*sin(T*8)),6,0,C.red,.55+.35*sin(T*8));
      if(s.hp<s.mh||s.lat||s.inv>0){const n=s.mh,w=.30,top=[s.x,{sloop:3.1,brig:3.8,steamer:2.9,row:1.7}[s.k]+y,s.z];for(let i=0;i<n;i++){const c=V.add(top,V.mul(R.cR,(i-(n-1)/2)*w*1.45));R.line(V.add(c,V.mul(R.cR,-w/2)),V.add(c,V.mul(R.cR,w/2)),i<s.hp?.075:.03,i<s.hp?(s.inv>0&&sin(T*24)>0?C.red:C.bone):C.red,i<s.hp?.95:.6)}}}
  }
  for(const e of G.escorts){if(!e.on)continue;const y=waveY(e.x,e.z)*.25;items.push({mesh:R.mesh[e.k],M:M4.model(e.x,y,e.z,e.h,0,sin(T*1.2+e.wob)*.06),dis:1-e.al,glow:0,moonK:3,cast:false,vis:.8});R.bill([e.x,1.5+y,e.z],1.5*e.al,1,e.wob,C.warm,.95*e.al);R.flat(e.x,.08,e.z,3.0*e.al,7,0,C.warm,.30*e.al)}
  for(const q of G.shades){const y=-1.7*(1-smooth(0,1,q.rise))+.05*sin(T*2+q.wob),h=q.on?atan2(q.on.z-q.z,q.on.x-q.x):(q.dir||0);items.push({mesh:R.mesh.shade,M:M4.model(q.x,y,q.z,h,.12,0,1.08),mode:1,wob:1,lit:q.lit,dis:clamp((1-q.hp)*.8),vis:1});
    const o=V.add([q.x,1.40+y,q.z],V.mul(R.cF,-.9)),bl=sin(T*.9+q.wob)>.985?.1:1;for(const d of[-1,1])R.bill(V.add(o,V.mul(R.cR,d*.17)),.135,3,1.2*bl,C.red,.95*q.rise,d*-.38);R.bill(o,.75,7,0,C.red,.16*q.rise)}
  for(const s of G.sirens)if(s.up>.02){const y=-1.3*(1-s.up)+.12;items.push({mesh:R.mesh.siren,M:M4.model(s.x,y,s.z,PI/2-.4+sin(T*.7+s.ph)*.12,0,0,1.25),mode:3,lit:s.lit,vis:1});if(s.st=='sing'){R.bill([s.x,1.75,s.z],1.1,7,0,C.red,.18);R.flat(s.x,.08,s.z,1.2,2,s.hp,C.red,.5)}}
  for(const l of G.levis){const br=sin(T*.55)*.10,up=l.st=='wake'?smooth(0,.9,l.t)*1.1:0;const h=l.d>0?0:PI;items.push({mesh:R.mesh.levi,M:M4.model(l.x,l.y+br+up,l.z,h,l.st=='wake'?.10*smooth(0,.8,l.t):0,0,1),vis:.9,moonK:3,cast:false});
    const op=l.st=='wake'?1:l.wake*.85,ex=l.x+l.d*3.7,c=[ex,l.y+br+up+.98,l.z+1.42];if(c[1]>-.2)R.bill(V.add(c,V.mul(R.cF,-1.3)),1.0,4,op,op>.55?C.red:C.bone,clamp(l.y+1.2)*(.75+.25*op),l.d*-.06,.85);
    if(random()<dt*7&&l.st=='sleep')P({x:l.x-l.d*rand(-6,6),y:.05,z:l.z+rand(1.5,2.4),vx:-l.d*.4,l:1.5,len:.3,w:.02,c:C.cool,a:.35})}
  for(const m of G.moths){const s=.30;R.bill([m.x,m.y,m.z],s,5,.25+.75*abs(sin(m.ph)),C.bone,.9*m.al,sin(m.ph*.12)*.6)}
  // fenerin kendisi
  const tw=pow(max(0,cos(G.theta-PI/2)),10),lp=V.add(LAMP,V.mul(R.cF,-1.2));if(S.pow>.01){R.bill(lp,3.6+2.6*tw+1.2*G.focus,1,G.theta*.2,C.warm,.95*S.pow);R.bill(lp,1.9,7,0,C.warm,.40*S.pow)}
  if(!G.noPier)R.bill([HARBOR[0]+.46,1.98,7.7],.62,1,2,C.warm,.8);
  // mürekkep damlaları, köpük, kor
  for(const p of G.parts){const al=p.a*smooth(0,.45,p.l/p.m);if(p.k==7){const s=p.w*(1+(1-p.l/p.m)*3);R.bill([p.x,p.y,p.z],s,7,0,p.c,al);continue}
    const v=hypot(p.vx,p.vy,p.vz);let d;if(p.ax!==undefined)d=[cos(p.ax),0,sin(p.ax)];else d=v>.05?[p.vx/v,p.vy/v,p.vz/v]:[1,0,0];const h=p.len*(p.ax!==undefined?1:clamp(v*.4,.35,2));R.line([p.x-d[0]*h,p.y-d[1]*h,p.z-d[2]*h],[p.x+d[0]*h,p.y+d[1]*h,p.z+d[2]*h],p.w,p.c,al)}
  if(G.storm>.35){const n=floor(drops.length*smooth(.3,.8,G.storm));for(let i=0;i<n;i++){const d=drops[i];d[1]-=dt*22*d[3];d[0]-=dt*5;if(d[1]<0){if(random()<.4)P({x:d[0],y:.04,z:d[2],l:.25,len:.10,w:.018,c:C.cool,a:.4,ax:0});d[0]=rand(-32,36);d[1]=rand(9,15);d[2]=rand(-22,20)}R.line([d[0],d[1],d[2]],[d[0]+.24,d[1]+1.05,d[2]],.013,C.cool,.30+.6*S.flash)}}
  // nişan ve yağ göstergesi denizin üstünde durur
  if(G.mode=='play'&&!paused&&(mouse.seen||G.kb)){const o=G.oil/G.st.oil,x=mouse.seen?mouse.x:cos(G.theta)*12,z=mouse.seen?mouse.z:sin(G.theta)*12;R.flat(x,.12,z,.95-.18*G.focus,2,o,G.dry?C.red:C.bone,.85);R.flat(x,.12,z,.13,7,0,C.bone,.9)}
  R.frame(S,items);
}

/* ── hikâye ── */
const NIGHT_N=['Birinci gece','İkinci gece','Üçüncü gece','Dördüncü gece','Beşinci gece','Altıncı gece','Son gece'];
const JOURNAL=[
  ()=>['Feneri otuz yıl sonra ilk kez yakıyorum. Fitil kurumuş, camlar is tutmuş, ama mercek hâlâ dönüyor.','Köydekiler boşuna uğraştığımı söylüyor. Kör Deniz’den otuz yıldır gemi geçmezmiş.','Karanlık çöktü. Açıkta bir çan çalıyor.'],
  ()=>['Sabah iskeleye indim. Dün gece yanaşan gemilerin hiçbiri yoktu. Yalnız ıslak halat izleri kalmış.','Adlarını deftere yazdım, silinmesinler diye.','Bu gece suda gemilerden başka bir şey daha var. Gözlerini gördüm.'],
  ()=>{const s=store.saved[0]||{n:'Selvinaz',y:1911};return[`İlk gece gelenlerden birini eski kayıtlarda buldum. ${s.n}, ${s.y} yılında batmış. Ötekileri de aradım. Hepsi batmış.`,'Korkmam gerekirdi. Camı sildim, fitili kestim, akşamı bekledim.','Kayalıktan bir kadın sesi geliyor. Şarkıyı biliyorum sanki.']},
  ()=>['Deniz aldıklarını geri veriyor, ama yalnız ışık varken. Otuz yıl karanlıkta beklemişler.','Işık bir tek onları çağırmıyor. Akşamüstü merceğin üstünde ölü bir pervane buldum. Kanatlarında göz gibi lekeler vardı.'],
  ()=>['Babam da bu fenerin bekçisiydi. Bir de sandalı vardı, sabaha karşı ağ toplamaya çıkardı.','“Körfezin dibinde bir şey uyur,” derdi. “Kötü değildir. Yüzüne ışık tutma, yeter.”','Hava bozuyor.'],
  ()=>['On yaşındaydım. Babam denizdeydi, fener bana emanetti. Yağı doldurdum, fitili yaktım, pencerenin önüne oturdum.','Uyandığımda hava aydınlıktı. Fener sönmüştü.','Bu gece açıkta çanı olmayan bir gemi dolaşıyor. Işık arayan herkes iyi niyetli değil.'],
  ()=>['Defterde bir ad eksik. Altı gecedir onu bekliyorum, kendime bile söylemedim.','Bu gece açıkta tek bir ışık var. Küçük, suya çok yakın.','Bir sandal.'],
];
const ENDING=['Sandal iskeleye yanaştı.','Babam otuz yıl önceki yaşındaydı. Ben ondan yaşlıydım.','“Fener sönmüştü,” dedi.','“Biliyorum,” dedim. “Uyuyakalmışım.”','Başını kaldırıp baktı. Işık hâlâ dönüyordu.','“Şimdi yanıyor ya,” dedi.','Sabah olunca iskeleye indim. Bir sandal bağlıydı. Halatı ıslaktı.'];

/* ── ekranlar ── */
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function show(n){screen=n;document.body.dataset.s=n;for(const e of document.querySelectorAll('.scr'))e.classList.toggle('on',e.id=='s-'+n);const b=document.querySelector(`#s-${n} [data-first]`);if(b)setTimeout(()=>b.focus({preventScroll:true}),60)}
let fadeTo=0;const fade=f=>{fadeTo=1;setTimeout(()=>{f();fadeTo=0},calmMotion?60:520)};
function title(){G.mode='title';paused=false;G.dawn=0;G.storm=.08;G.moon=.18;G.noPier=false;G.rocks.length||makeRocks(6,35);resetWorld();G.st={...BASE};R.setRocks(G.rocks,35);
  for(const[k,x,z]of[['brig',9,9.5],['sloop',-12.5,6.2],['sloop',14,-4]])G.ships.push({k,x,z,h:flowDir(x,z),sp:0,hp:3,mh:3,g:1,lit:1,st:'show',t:0,inv:0,wob:rand(9),lat:0,sing:0,seed:0,bell:9,n:'',y:0});
  const c=store.night>0&&!store.done;$('#b-cont').hidden=!c;$('#b-cont').textContent=c?`Devam et: ${NIGHT_N[store.night].toLocaleLowerCase('tr')}`:'';$('#b-new').className=c?'':'pri';$('#b-new').textContent=c?'Baştan başla':'Feneri yak';if(store.night>=3)store.open=true;$('#b-end').hidden=!(store.done||store.open);$('#b-end').textContent='Sonsuz gece'+(store.best?` (en iyi ${store.best})`:'');$('#b-log').hidden=!store.saved.length;show('title')}
function journal(i){store.night=i;if(i>=3)store.open=true;save();G.saved=store.saved;G.ups=store.ups.slice();startNight(i);G.mode='journal';$('#j-h').textContent=NIGHT_N[i];$('#j-t').innerHTML=JOURNAL[i]().map((p,k)=>`<p style="--i:${k}">${esc(p)}</p>`).join('');show('journal')}
function beginNight(){A.init();resetWorld();shuffleNames();if(store.fails>=2&&!G.endless&&!G.N.final)G.lose=G.N.lose+1;G.mode='play';G.pow=0;tut={k:0,t:0};show('play');hud();ring(0,0,0,1,14,4,.7);A.clack(1);if(G.N.final)say('Sandalı ışıktan çıkarma.','Bu gece gölgeler kalın. Yakmak için ışığı odakla.',7)}
function endless(){A.init();store.ups0=0;startEndless();G.pow=0;tut={k:9,t:0};G.upAt=6;show('play');hud();A.clack(1);say('Sonsuz gece','Üç gemi kaybedersen gece biter. Her altı gemide feneri geliştirirsin.',6)}
function hud(){const el=$('#ships');if(G.endless){el.innerHTML=`<b>${G.docked}</b> gemi kurtuldu<i class="gap"></i>`+Array.from({length:3},(_,i)=>ico(i<G.lost?'lost':'wait')).join('');return}
  if(G.N.final){el.innerHTML='';return}const sail=G.ships.filter(s=>s.st=='sail'&&!s.ghost).length;const n=G.total,a=[];for(let i=0;i<G.docked;i++)a.push('ok');for(let i=0;i<G.lost;i++)a.push('lost');for(let i=0;i<sail;i++)a.push('sail');while(a.length<n)a.push('wait');a.length=max(n,G.docked+G.lost);
  el.innerHTML=a.map(ico).join('')+`<span>${G.lose-G.lost>0?`En çok ${G.lose-G.lost} kayıp daha`:'Bir gemi bile kaybedemezsin'}</span>`}
const ico=k=>`<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16h18l-3 5H6zM11.4 3v11.4H4.6zM13 5.5l6 8.9h-6z"/>${k=='lost'?'<path class="x" d="M3 21 21 3"/>':''}</svg>`;
let sayT=0;function say(h,t,s=5,red){const e=$('#cap');e.innerHTML=(t?`<b>${esc(h)}</b>${esc(t)}`:esc(h));e.classList.toggle('red',!!red);e.classList.add('on');sayT=s}
let tut={k:0,t:0};const touch=()=>document.body.classList.contains('touch');
function tutor(){tut.t+=1/60;const s=G.ships[0];
  if(tut.k==0){if(tut.t<.1)say(touch()?'Parmağını denizde sürükle, ışığı çan çalan gemiye tut.':'Fareyi oynat, ışığı çan çalan gemiye tut.',null,99);if(s&&s.lit>.9){tut.h=(tut.h||0)+1/60;if(tut.h>.8){tut.k=1;tut.t=0;say('Işığı gören gemi iskelenin yolunu bulur. Halkası bitmeden ona geri dön.',null,8)}}}
  else if(tut.k==1&&tut.t>9&&(G.t>14||G.ships.length>1)){tut.k=2;tut.t=0;say(touch()?'Odakla düğmesini basılı tut: ışık daralır, uzağa gider ve yağ harcar.':'Farenin düğmesini basılı tut: ışık daralır, uzağa gider ve yağ harcar.',null,99)}
  else if(tut.k==2&&(G.focus>.9||tut.t>16)){tut.h2=(tut.h2||0)+1/60;if(tut.h2>.7){tut.k=3;tut.t=0;sayT=.6}}
  if(!tut.w&&tut.k!=2&&G.ships.some(s=>s.st=='sail'&&s.g<=0)){tut.w=1;say('Kırmızı halka: gemi yolunu kaybetti, kayalara sürükleniyor.',null,6,true)}}

G.on={hud,spawn:hud,tutor,
  saved(s){hud();if(s.k=='row')return;toast(`${s.n}, ${s.y}`);if(G.endless&&G.docked>=G.upAt){G.upAt+=6;setTimeout(()=>{if(G.mode=='play')cards(true)},900)}},
  lost(s){hud();if(s.k!='row')toast(`${s.n} battı`,1)},latch(){if(!G.seen.lt){G.seen.lt=1;if(G.night<3)say('Gölge gemiye yapıştı. Işığı üstüne tut!',null,4,true)}},
  ghost(){toast('Hayalet dağıldı')},ghostIn(){hud();toast('Hayalet iskeleye yanaştı, bir gemi gitti',1)},leviWake(){say('Uyuyan uyandı!',null,3.5,true)},mothOn(){if(!G.seen.mo){G.seen.mo=1;say(touch()?'Pervaneler camı örtüyor. Kepenk düğmesini biraz basılı tut.':'Pervaneler camı örtüyor. Boşluk tuşunu biraz basılı tut.',null,6,true)}},
  intro(d,k){if(G.endless||NIGHTS.findIndex(n=>k=='shade'?n.shade:n.ev.some(e=>e[1]==k))==G.night)say(d[0],d[1],7.5,true)},
  escort(e){if(!e)say('Gemiler geri geldi.',null,5);else if(e.n)toast(`${e.n}, ${e.y}`)},
  dawn(){$('#cap').classList.remove('on')},
  night(ok){if(ok){if(G.N.final)return ending();store.fails=0;result()}else fail()}};
let toN=0;function toast(t,bad){const e=document.createElement('div');e.textContent=t;if(bad)e.className='bad';const b=$('#toasts');b.append(e);while(b.children.length>4)b.firstChild.remove();setTimeout(()=>e.remove(),4200)}

function result(){const N=G.savedNow;store.saved=store.saved.concat(N);store.night=G.night+1;save();G.mode='result';
  $('#r-h').textContent='Sabah oldu';$('#r-p').textContent=G.lostNow.length?`${N.length} gemi iskeleye yanaştı, ${G.lostNow.length} gemi denizde kaldı.`:`${N.length} geminin hepsi iskeleye yanaştı.`;
  $('#r-l').innerHTML=N.map(s=>`<li>${esc(s.n)} <i>${s.y}</i></li>`).join('')+G.lostNow.map(s=>`<li class="bad">${esc(s.ghost?'Adsız':s.n)} <i>${s.ghost?'':s.y}</i></li>`).join('');cards(false)}
function cards(mid){const have=mid?G.ups:store.ups;const cnt=id=>have.filter(u=>u==id).length;const pool=UPS.filter(u=>cnt(u.id)<u.max).sort(()=>random()-.5).slice(0,3);if(!pool.length)return mid?0:journal(store.night);
  if(mid){paused=true;$('#r-h').textContent='Gece sürüyor';$('#r-p').textContent=`${G.docked} gemi kurtardın.`;$('#r-l').innerHTML=''}
  $('#r-c').innerHTML=pool.map((u,i)=>`<button class="card" data-u="${u.id}" ${i?'':'data-first'}>${GLYPH[u.id]}<b>${u.n}${cnt(u.id)?' II':''}</b><span>${u.d}</span></button>`).join('');
  for(const b of $('#r-c').children)b.onclick=()=>{A.ui();if(mid){G.ups.push(b.dataset.u);applyUps();paused=false;show('play')}else{store.ups.push(b.dataset.u);save();fade(()=>journal(store.night))}};
  show('result')}
function fail(){A.fail();if(G.endless){const b=G.docked>store.best;if(b)store.best=G.docked;save();$('#f-h').textContent='Gece seni yendi';$('#f-p').textContent=`${G.docked} gemi kurtardın.`+(b?' Bu senin en iyi gecen.':` En iyi gecen ${store.best} gemi.`)}
  else{store.fails++;save();$('#f-h').textContent=G.N.final?'Sandal battı':'Işık yetmedi';$('#f-p').textContent=G.N.final?'Karanlık geri geldi. Ama açıkta küçük bir ışık hâlâ yanıyor.':`${G.lostNow.map(s=>s.ghost?'Bir gemi':s.n).join(', ')} geri dönemedi.`+(store.fails>=2?' Bu kez deniz bir gemi daha bağışlayacak.':'')}
  show('fail')}
let endI=0;function ending(){store.done=true;store.fails=0;save();G.mode='end';endI=0;$('#e-t').innerHTML='';$('#e-n').innerHTML='';$('#s-end').classList.remove('names');show('end');nextLine()}
function nextLine(){if(endI<ENDING.length){const p=document.createElement('p');p.textContent=ENDING[endI++];$('#e-t').append(p);$('#b-e').textContent='Devam'}else if(!$('#s-end').classList.contains('names')){$('#s-end').classList.add('names');$('#e-n').innerHTML='<h2>Kör Deniz’den dönenler</h2><ul>'+store.saved.map(s=>`<li>${esc(s.n)} <i>${s.y}</i></li>`).join('')+'<li>Sandal <i>1926</i></li></ul>';$('#b-e').textContent='Bitir';A.dawn()}else fade(title)}
function logbook(){$('#l-t').innerHTML=store.saved.length?NIGHT_N.map((n,i)=>{const a=store.saved.filter(s=>s.night==i);return a.length?`<h3>${n}</h3><ul>${a.map(s=>`<li>${esc(s.n)} <i>${s.y}</i></li>`).join('')}</ul>`:''}).join('')+(store.done?'<h3>Son gece</h3><ul><li>Sandal <i>1926</i></li></ul>':''):'';show('log')}
function pause(v){if(G.mode!='play'||screen=='result')return;paused=v;G.input.focus=G.input.shut=false;G.input.key=0;held.clear();show(v?'pause':'play')}

const g_=(p)=>`<svg viewBox="0 0 64 64" aria-hidden="true">${p}</svg>`;
const GLYPH={half:g_('<path d="M8 32 58 8M8 32 58 56M8 32l50-15M8 32l50 15M8 32l50-7M8 32l50 7M8 32h50"/><circle cx="8" cy="32" r="4" class="f"/>'),reach:g_('<path d="M6 32h54M6 28l54-5M6 36l54 5M22 14v36M27 17v30M32 20v24"/>'),turn:g_('<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="15"/><path d="M32 4v12M32 48v12M4 32h12M48 32h12"/><circle cx="32" cy="32" r="5" class="f"/>'),oil:g_('<path d="M18 24h28v32H18zM26 24V12h12v12M18 34h28M18 38h28M18 42h28M18 46h28M18 50h28"/>'),regen:g_('<path d="M32 6c14 18 18 26 18 34a18 18 0 0 1-36 0c0-8 4-16 18-34zM20 44c1 6 5 9 10 10"/>'),
  hold:g_('<path d="M18 46c2-6 2-12 3-18 1-8 6-12 11-12s10 4 11 12c1 6 1 12 3 18zM12 46h40M32 16V8"/><circle cx="32" cy="52" r="4" class="f"/><path d="M6 24c-2 5-2 11 0 16M58 24c2 5 2 11 0 16"/>'),hull:g_('<path d="M6 26h52L48 48H16zM10 32h44M12 38h40M15 44h34M32 26V8"/>'),burnK:g_('<circle cx="32" cy="32" r="20"/><path d="M14 24h36M12 30h40M12 36h40M15 42h34M22 48h20M20 18h24"/>'),shipK:g_('<path d="M6 22h34c8 0 8-12 0-12M6 32h46c9 0 9 14 0 14M6 42h26c8 0 8 12 0 12"/>'),mirror:g_('<circle cx="32" cy="32" r="6" class="f"/><path d="M38 32 60 20M38 32h22M38 32l22 12M26 32 4 26M26 32 4 38"/>'),
  yaka:g_('<path d="M32 10v6M32 48v6M10 32h6M48 32h6M17 17l4 4M43 43l4 4M47 17l-4 4M21 43l-4 4"/><circle cx="32" cy="32" r="3" class="f"/><circle cx="24" cy="29" r="2" class="f"/><circle cx="39" cy="26" r="2" class="f"/><circle cx="37" cy="39" r="2" class="f"/><circle cx="27" cy="38" r="2" class="f"/>')};

/* ── girdiler ── */
const held=new Set(),point=e=>{mouse.nx=e.clientX/innerWidth*2-1;mouse.ny=1-e.clientY/innerHeight*2;mouse.seen=true};
addEventListener('pointermove',e=>{if(e.pointerType=='touch'&&e.target.closest?.('#pads'))return;point(e)});
cv.addEventListener('pointerdown',e=>{point(e);if(e.pointerType=='touch'){document.body.classList.add('touch');return}if(screen!='play')return;if(e.button==0)G.input.focus=true;if(e.button==2)G.input.shut=true;e.preventDefault()});
addEventListener('pointerup',e=>{if(e.pointerType=='touch')return;if(e.button==0)G.input.focus=false;if(e.button==2)G.input.shut=held.has('Space')});
addEventListener('contextmenu',e=>{if(screen=='play')e.preventDefault()});
for(const[id,k]of[['#p-f','focus'],['#p-s','shut']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);G.input[k]=true;b.classList.add('dn')});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{G.input[k]=false;b.classList.remove('dn')})}
const keys=()=>{const h=c=>held.has(c);G.input.key=(h('ArrowRight')||h('KeyD')?1:0)-(h('ArrowLeft')||h('KeyA')?1:0);if(G.input.key){G.kb=true;mouse.seen=false}else if(G.kb&&!mouse.seen)G.aim=G.theta;if(G.kb)G.input.focus=h('ArrowUp')||h('KeyW')||h('ShiftLeft');G.input.shut=h('Space')};
addEventListener('keydown',e=>{if(e.code=='KeyM'&&!e.repeat){mute();return}if(e.code=='Escape'||e.code=='KeyP'){if(screen=='play')pause(true);else if(screen=='pause')pause(false);else if(screen=='log')title();e.preventDefault();return}if(screen!='play')return;if(/Arrow|Space/.test(e.code))e.preventDefault();held.add(e.code);keys()});
addEventListener('keyup',e=>{if(held.delete(e.code))keys()});
addEventListener('blur',()=>{held.clear();G.input={focus:false,shut:false,key:0};if(screen=='play')pause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen=='play')pause(true)});
function mute(){store.muted=!store.muted;A.mute(store.muted);save();muteUi()}function muteUi(){for(const b of document.querySelectorAll('.snd'))b.textContent=store.muted?'Sesi aç':'Sesi kapat'}
const click=(id,f)=>$(id).addEventListener('click',()=>{A.init();A.ui();f()});
click('#b-new',()=>{if(store.night>0||store.done){store.night=0;store.ups=[];store.saved=[];store.done=false;store.fails=0;save()}fade(()=>journal(0))});click('#b-cont',()=>fade(()=>{if(store.ups.length<store.night&&store.night<7){G.mode='result';$('#r-h').textContent=NIGHT_N[store.night];$('#r-p').textContent='Başlamadan önce feneri hazırla.';$('#r-l').innerHTML='';cards(false)}else journal(store.night)}));click('#b-end',()=>fade(endless));click('#b-log',logbook);click('#b-lx',title);
click('#b-j',beginNight);click('#b-p',()=>pause(true));click('#b-res',()=>pause(false));click('#b-quit',()=>fade(title));click('#b-ret',()=>fade(()=>{if(G.endless)endless();else{G.saved=store.saved;G.ups=store.ups.slice();startNight(G.night);beginNight()}}));click('#b-fq',()=>fade(title));click('#b-e',nextLine);
for(const b of document.querySelectorAll('.snd'))b.addEventListener('click',()=>{A.init();mute()});document.addEventListener('pointerover',e=>{if(e.target.closest?.('button'))A.ui('hover')});
click('#b-full',()=>{const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch?.(()=>{})});

/* ── döngü ── */
let lastT=0,acc=0,ft=[],q=1,intro0=0;
function size(){const d=min(devicePixelRatio||1,1.6),k=min(1,2200/(innerWidth*d));R.resize(innerWidth*d*k*q,innerHeight*d*k*q)}
function loop(t){requestAnimationFrame(loop);const raw=(t-lastT)/1000;lastT=t;const dt=clamp(raw,0,.1);
  if(!paused){acc=min(acc+dt,.1);while(acc>=1/60){tickMode(1/60);step(1/60);acc-=1/60}}
  if(sayT>0&&!paused){sayT-=dt;if(sayT<=0)$('#cap').classList.remove('on')}
  S.fade+=clamp(fadeTo-S.fade,-dt*2.2,dt*2.6);size();drawWorld(paused?0:dt);
  const danger=G.shades.length*.16+G.sirens.filter(s=>s.st=='sing').length*.2+G.levis.length*.3+G.ships.filter(s=>s.st=='sail'&&s.g<=0).length*.12+(G.N&&G.N.final&&!G.finale?.3:0);tense+=((G.mode=='play'&&!paused?clamp(danger):0)-tense)*min(1,dt*.7);
  A.update({storm:G.storm,pow:G.pow,focus:paused?0:G.focus,oil:G.oil/G.st.oil,theta:G.theta,play:G.mode=='play'&&!paused,tense,calm:G.mode!='play'});
  if(raw>.004&&raw<.09){ft.push(raw);if(ft.length>=70){ft.sort((a,b)=>a-b);const m=ft[35];ft=[];tuneQ(m)}}}
// yavaş makinede çözünürlüğü düşür; düşürmek işe yaramıyorsa (30 Hz sınırı gibi) geri al
let qWas=0,qLock=false;function tuneQ(m){if(qLock)return;if(qWas&&m>qWas*.93){q=min(1,q/.8);qLock=true;return}if(m>.0235&&q>.45){qWas=m;q*=.8}else qWas=0}
let tense=0;
function tickMode(dt){if(G.mode=='title'||G.mode=='end'){G.aim=wrapA(G.theta+.34)*1;G.omega=.34;G.theta-=0;G.aim=G.theta+.036;for(const s of G.ships)if(s.st=='show')s.lit=1;if(G.mode=='end')G.moon=.2}
  if(G.mode=='journal'||G.mode=='result')G.pow*=exp(-dt*6)}
function boot(){R=new Renderer(cv);if(!R.ok){$('#nogl').hidden=false;return}R3=R;const l=[];for(let i=0;i<19;i++){const y=1.6+i*5.25,h=lerp(4.6,1.5,i/18);l.push(`<rect y='${y}' width='100' height='${h}'/>`)}document.documentElement.style.setProperty('--hatch',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none' fill='#ffedc4'>${l.join('')}</svg>`)}")`);
  if(store.muted)A.mute(true);muteUi();if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');G.saved=store.saved;title();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});requestAnimationFrame(loop)}
boot();
if(location.hash=='#test')window.KD={G,R,S,A,F,store,mouse,step,startNight,startEndless,beginNight,journal,show,title,ending,cards,litAt,spawnShade,spawnSiren,spawnMoths,spawnLevi,spawnGhost,spawnShip,NIGHTS,UPS,applyUps,flowD,set paused(v){paused=v},get q(){return q}};

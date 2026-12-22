/* ───────────── Ses: her şey anında sentezleniyor, dosya yok ───────────── */
const A=(()=>{
  let c=null,out,rev,sfx,mus,amb,noiseB,vol=1.3,muted=false;const N={},lv={siz:0,sing:0,flut:0,levi:0},last={};
  const HZ=[0,1,4,5,7,8,10,12,13,16,17,19]; // re hicaz
  const note=(d,b=146.83)=>b*Math.pow(2,(HZ[((d%7)+7)%7]+12*floor(d/7))/12);
  const every=(k,s)=>{const t=c?c.currentTime:0;if(last[k]!==undefined&&t-last[k]<s)return false;last[k]=t;return true};
  function init(){
    if(c){c.resume&&c.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{c=new AC()}catch(e){c=null;return}
    out=c.createGain();out.gain.value=muted?0:vol;const cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;out.connect(cp).connect(c.destination);
    sfx=c.createGain();sfx.gain.value=.9;sfx.connect(out);mus=c.createGain();mus.gain.value=.55;mus.connect(out);amb=c.createGain();amb.gain.value=.8;amb.connect(out);
    const L=c.sampleRate*3.2,ib=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ib.getChannelData(ch);for(let i=0;i<L;i++)d[i]=(random()*2-1)*Math.pow(1-i/L,2.6)*(i<400?i/400:1)}
    rev=c.createConvolver();rev.buffer=ib;const rg=c.createGain();rg.gain.value=.55;rev.connect(rg).connect(out);
    noiseB=c.createBuffer(1,c.sampleRate*4,c.sampleRate);{const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
    const loop=(type,f,q,g,dest=amb,rate=1)=>{const s=c.createBufferSource();s.buffer=noiseB;s.loop=true;s.playbackRate.value=rate;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=c.createGain();gn.gain.value=g;s.connect(fl).connect(gn).connect(dest);s.start(0,random()*3);return{f:fl.frequency,g:gn.gain}};
    N.sea=loop('lowpass',360,.4,.20,amb,.55);N.surf=loop('bandpass',900,.5,.02,amb,.8);N.wind=loop('bandpass',420,5,.0,amb,.7);N.rain=loop('highpass',3800,.3,0);N.siz=loop('highpass',2600,.5,0,sfx,1.2);
    const osc=(t,f,g,d=amb)=>{const o=c.createOscillator();o.type=t;o.frequency.value=f;const gn=c.createGain();gn.gain.value=g;o.connect(gn).connect(d);o.start();return{o,f:o.frequency,g:gn.gain}};
    N.hum=osc('triangle',55,.0);N.foc=osc('sine',220,0,sfx);N.foc2=osc('sine',331,0,sfx);N.sub=osc('sine',36,0,sfx);
    // siren: iki dişli dalga + iki formant
    const vg=c.createGain();vg.gain.value=0;const pan=c.createStereoPanner?c.createStereoPanner():c.createGain();for(const[f,q,g]of[[620,7,1],[1150,9,.55],[2700,8,.12]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const gg=c.createGain();gg.gain.value=g;(N.vf??=[]).push(b);b.connect(gg).connect(vg)}
    N.vo=[0,1].map(i=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=293;o.detune.value=i?9:-7;for(const b of N.vf)o.connect(b);o.start();return o});const vib=c.createOscillator();vib.frequency.value=5.1;const vd=c.createGain();vd.gain.value=5;vib.connect(vd);for(const o of N.vo)vd.connect(o.frequency);vib.start();
    vg.connect(pan);pan.connect(sfx);pan.connect(rev);N.vg=vg.gain;N.vp=pan.pan;
    // kanat sesi
    const fs=loop('bandpass',1500,1.2,0,sfx,1.1);N.flut=fs.g;const am=c.createOscillator();am.type='square';am.frequency.value=23;const ag=c.createGain();ag.gain.value=0;am.connect(ag).connect(fs.g);am.start();N.flutA=ag.gain;
    // müzik: pes dem + kanun
    N.pad=[73.42,110,146.83].map((f,i)=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=(i-1)*6;const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=240;const g=c.createGain();g.gain.value=[.10,.055,.035][i];o.connect(l).connect(g).connect(mus);o.start();return{l,g}});
    N.str=pluck(146.83);
  }
  // Karplus-Strong tel
  function pluck(f){const sr=c.sampleRate,n=floor(sr*2.8),b=c.createBuffer(1,n,sr),d=b.getChannelData(0),p=floor(sr/f);const r=new Float32Array(p);for(let i=0;i<p;i++)r[i]=random()*2-1;for(let k=0;k<2;k++)for(let i=1;i<p;i++)r[i]=(r[i]+r[i-1])*.5;let j=0;for(let i=0;i<n;i++){const k=(j+1)%p;d[i]=r[j];r[j]=(r[j]*.5+r[k]*.5)*.9965;j=k}let m=0;for(const v of d)m=max(m,abs(v));for(let i=0;i<n;i++)d[i]/=m;return b}
  const pn=(x,dest)=>{const g=c.createGain();if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(x/30,-.85,.85);g.connect(p);p.connect(dest||sfx);g.o=p}else{g.connect(dest||sfx);g.o=g}return g};
  function str(f,g,t,x=0,w=.5){const s=c.createBufferSource();s.buffer=N.str;s.playbackRate.value=f/146.83;const gn=c.createGain();gn.gain.value=g;s.connect(gn);const p=pn(x,mus);gn.connect(p);const r=c.createGain();r.gain.value=w;gn.connect(r).connect(rev);s.start(t)}
  function fm(f,ratio,idx,g,d,x=0,t=c.currentTime,w=.5,dest){const o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),e=c.createGain();o.frequency.value=f;m.frequency.value=f*ratio;mg.gain.setValueAtTime(f*idx,t);mg.gain.exponentialRampToValueAtTime(f*.02,t+d*.6);m.connect(mg).connect(o.frequency);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.004);e.gain.exponentialRampToValueAtTime(.0004,t+d);const p=pn(x,dest);o.connect(e).connect(p);const r=c.createGain();r.gain.value=w;p.o.connect(r);r.connect(rev);o.start(t);m.start(t);o.stop(t+d);m.stop(t+d)}
  function nb(type,f0,f1,q,g,d,x=0,t=c.currentTime,w=.25){const s=c.createBufferSource();s.buffer=noiseB;const b=c.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(max(20,f1),t+d);const e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.006);e.gain.exponentialRampToValueAtTime(.0004,t+d);const p=pn(x);s.connect(b).connect(e).connect(p);const r=c.createGain();r.gain.value=w;p.o.connect(r);r.connect(rev);s.start(t,random()*3,d+.05)}
  function tone(type,f0,f1,g,d,x=0,t=c.currentTime,w=.2){const o=c.createOscillator(),e=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(15,f1),t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.01);e.gain.exponentialRampToValueAtTime(.0004,t+d);const p=pn(x);o.connect(e).connect(p);const r=c.createGain();r.gain.value=w;p.o.connect(r);r.connect(rev);o.start(t);o.stop(t+d+.02)}
  const on=f=>(...a)=>{if(c&&c.state!='closed')try{f(...a)}catch(e){}};
  const set=(p,v,k=.12)=>p.setTargetAtTime(v,c.currentTime,k);
  let mNext=0,mDeg=4,mLeft=0,dNext=0,lastTick=0,vNext=0;
  function music(S){const t=c.currentTime;
    if(mNext<t)mNext=t+.1;
    while(mNext<t+.25){if(mLeft<=0){mLeft=3+floor(random()*5);mNext+=S.calm?rand(1.6,3.2):rand(1.2,2.6);if(random()<.5)mDeg=pick([0,2,4,7]);continue}
      const goal=mLeft==1?pick([0,4,0]):mDeg+pick([-1,-1,1,1,-2,2,0]);mDeg=clamp(goal,-3,10);const g=(S.calm?.24:.15)*(mLeft==1?1.1:rand(.7,1));str(note(mDeg),g,mNext,rand(-8,8),.7);if(mLeft==1||random()<.25)str(note(mDeg)/2,g*.7,mNext+.01,0,.5);if(random()<.16)str(note(mDeg+1),g*.5,mNext-.0+.085,0,.6);
      mNext+=pick([.32,.32,.64,.64,.96,.48])*(S.calm?1.25:1);mLeft--}
    // bendir: tehlike arttıkça
    if(S.tense>.05){if(dNext<t)dNext=t+.05;while(dNext<t+.2){const b=S.beat=(S.beat|0)+1,k=b%8;const p=[1,0,.0,.55,.9,0,.45,.0][k];if(p&&random()<.55+S.tense*.5){tone('sine',104,48,.30*p*S.tense,.28,0,dNext,.15);nb('bandpass',340,180,1.5,.10*p*S.tense,.09,0,dNext,.1)}else if(k%2&&S.tense>.5)nb('bandpass',1900,1300,3,.035*S.tense,.05,3,dNext,.2);dNext+=.255-.05*S.tense}}
    N.pad.forEach((p,i)=>set(p.l.frequency,220+S.tense*260+(S.calm?60:0),.8));
  }
  const api={init,get ctx(){return c},get out(){return out},
    mute(v){muted=v;if(c)set(out.gain,muted?0:vol,.05)},get muted(){return muted},
    update:on(S=>{const t=c.currentTime;const st=S.storm;
      const sw=.5+.5*sin(t*.42)+.3*sin(t*.23+1);set(N.sea.g,.13+.06*sw+.12*st,.5);set(N.surf.g,.012+.022*max(0,sw-.4)+.03*st,.4);set(N.wind.g,(.02+.12*st)*(.6+.4*sin(t*.31)),.5);set(N.wind.f,360+140*sin(t*.19)+260*st,.6);set(N.rain.g,.05*smooth(.35,.8,st),.5);
      set(N.hum.g,S.play?.022*S.pow:0,.1);const f=S.focus;set(N.foc.g,.05*f,.05);set(N.foc2.g,.022*f,.05);set(N.foc.f,293+90*f+S.oil*40,.08);set(N.foc2.f,440+140*f+S.oil*60,.08);
      if(S.play){const k=floor(S.theta/(TAU/48));if(k!=lastTick){lastTick=k;if(every('tick',.035))nb('bandpass',2600,1800,9,.028,.03,0,t,.02)}}
      set(N.siz.g,.10*lv.siz,.04);lv.siz*=.86;set(N.sub.g,.35*lv.levi,.1);set(N.sub.f,34+22*lv.levi,.1);lv.levi*=.95;set(N.flut,.035*lv.flut,.1);set(N.flutA,.03*lv.flut,.1);lv.flut*=.92;
      set(N.vg,.11*lv.sing,.25);lv.sing*=.95;if(t>vNext){vNext=t+rand(.7,1.9);const n=note(pick([4,5,6,7,8,7,5]));for(const o of N.vo)o.frequency.setTargetAtTime(n,t,.16)}
      music(S)}),
    ui:on(k=>{if(k=='hover'){if(every('h',.05))nb('bandpass',3200,2600,8,.03,.03)}else{str(note(4),.3,c.currentTime);str(note(7),.22,c.currentTime+.07)}}),
    bell:on((k,x,g=1)=>{const f={sloop:880,brig:659,steamer:0,row:1174}[k];if(k=='steamer'){for(const d of[0,3.2])tone('sawtooth',116.5+d,115+d,.05*g,1.5,x,c.currentTime,1);nb('bandpass',240,230,4,.10*g,1.4,x)}else{fm(f,2.76,1.6,.10*g,2.2,x,c.currentTime,.8);fm(f,2.76,1.4,.07*g,1.8,x,c.currentTime+.34,.8)}}),
    saved:on(n=>{const t=c.currentTime;[0,2,4,7].forEach((d,i)=>str(note(d+(n%2?0:0)),.34,t+i*.085,0,.8));fm(587,2.0,1.1,.10,3,4,t+.1,.9);fm(880,2.76,.8,.05,2.4,4,t+.42,.9)}),
    escort:on((i,x)=>{const d=[0,2,4,5,7,9,11,12,14,11,9,7,9,11,12,14,16,14][i%18];str(note(d-2),.4,c.currentTime,x,.9);fm(note(d-2)*4,2.76,.9,.045,2.6,x,c.currentTime,1)}),
    crack:on(x=>{const t=c.currentTime;for(let i=0;i<5;i++)nb('bandpass',rand(700,2200),rand(200,500),2,.30,rand(.05,.14),x,t+i*rand(.015,.05));tone('sine',95,38,.4,.35,x)}),
    sink:on(x=>{const t=c.currentTime;nb('lowpass',900,90,.8,.38,2.4,x,t,.6);tone('triangle',196,73,.13,2.2,x,t+.1,.9);tone('triangle',233,87,.08,2.4,x,t+.2,.9)}),
    burn:on((x,m)=>{const t=c.currentTime;nb('bandpass',500,4200,1.2,.20,.42,x,t,.7);tone('sawtooth',m?420:230,m?1100:60,.05,.5,x,t,.9);if(m)fm(740,1.41,3,.06,1.6,x,t,1)}),
    sizzle:x=>{lv.siz=min(1,lv.siz+.2)},sing:(s,g)=>{lv.sing=min(1,lv.sing+.09);if(c&&N.vp)set(N.vp,clamp(s.x/30,-.8,.8),.2)},flutter:n=>{lv.flut=min(1,n/7)},levi:w=>{lv.levi=max(lv.levi,.25+w*.75)},
    latch:on(x=>{tone('sawtooth',150,58,.09,.5,x,c.currentTime,.7);nb('lowpass',700,120,2,.22,.3,x)}),
    shade:on(x=>{if(every('sh',1.5)){tone('sine',220,155,.05,1.3,x,c.currentTime,1);nb('bandpass',300,900,5,.05,1.1,x,c.currentTime,1)}}),
    moths:on(x=>nb('bandpass',1200,2400,3,.10,1.4,x,c.currentTime,.8)),
    roar:on(()=>{const t=c.currentTime;tone('sawtooth',62,24,.42,2.6,0,t,.8);tone('sawtooth',93,31,.24,2.2,0,t+.05,.8);nb('lowpass',500,60,1.5,.6,2.8,0,t,.7);nb('lowpass',1600,120,.7,.5,1.8,0,t+.9,.8)}),
    splash:on(x=>nb('bandpass',1600,420,.8,.28,.7,x,c.currentTime,.5)),
    clack:on(o=>{const t=c.currentTime;nb('bandpass',o?1500:1100,500,4,.30,.06,0,t);fm(o?320:240,1.41,2.4,.10,.24,0,t+.01,.3)}),
    dry:on(()=>{nb('highpass',3000,900,.6,.10,.5);tone('sine',300,120,.08,.4)}),
    thunder:on(()=>{const t=c.currentTime+rand(.15,.6);nb('lowpass',420,45,.6,.55,3.2,rand(-14,14),t,.8);nb('lowpass',900,100,.6,.25,.7,rand(-14,14),t,.6)}),
    dawn:on(()=>{const t=c.currentTime;[0,4,7,9,11,14].forEach((d,i)=>{str(note(d),.36,t+i*.24,i*2-5,.9);fm(note(d)*2,2,.6,.03,3.6,0,t+i*.24,1)})}),
    fail:on(()=>{const t=c.currentTime;[7,5,4,1,0].forEach((d,i)=>str(note(d-7)*1,.42,t+i*.36,0,.9))}),
  };return api})();

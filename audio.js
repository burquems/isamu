// Original music and effects, all synthesised live.
// Melodies are written as text: one character per eighth note. 0-9 and a-e are steps of the land's own scale, - holds, . rests.
const SCALE={major:[0,2,4,5,7,9,11],mixo:[0,2,4,5,7,9,10],dorian:[0,2,3,5,7,9,10],minor:[0,2,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],phryd:[0,1,4,5,7,8,10],harm:[0,2,3,5,7,8,11],phryg:[0,1,3,5,7,8,10]};
const TUNES={
 // Each land: root, scale, speed, lead voices (one per stretch of the land), and three tunes with their chords
 0:{r:50,s:'major',b:112,sw:.12,ld:['koto','flute','marimba','flute'],pad:'str',dr:'folk',
  A:['4-5-7-5-4-2-4---2-3-4-2-1-----..4-5-7-9-8-7-5---4-5-4-2-0-----..','00340540'],B:['9-9-8-7-8-5-5---7-7-5-4-5-------9-9-8-7-a-9-7---5-7-8-5-7-----..','53045340'],C:['2.4.2.4.5-4-2---3.5.3.5.4-------2.4.7.4.9-8-7---5-4-3-1-0-----..','00340540']},
 1:{r:55,s:'mixo',b:102,sw:.2,ld:['flute','marimba','koto','flute'],pad:'str',dr:'wood',
  A:['7--5--4-5--4--2-4-2-0-2-4------.7--5--4-5--7--9-8-7-5-4-5------.','06300640'],B:['4.4.5.7.9---7---4.4.5.7.5-------3.3.4.5.7---5---4-5-4-1-0------.','04063340'],C:['0-2-4-2-0-2-5-2-0-2-6-2-0-2-5-4-2-4-7-4-2-4-8-4-2-4-9-4-7------.','03630360']},
 2:{r:50,s:'dorian',b:176,m:6,ld:['reed','flute','reed','koto'],pad:'str',dr:'shanty',
  A:['4--4-57--5-42--2-34-----4--4-57--9-87-5-4-4-----','00340640'],B:['9--9-87--5-78--8-75-----9--9-87--5-43-2-1-0-----','20642040'],C:['0-4-4-0-5-5-0-4-4-3-2-1-0-4-4-0-5-7-8-7-5-4-----','03040360']},
 3:{r:45,s:'minor',b:90,ld:['marimba','koto','flute','brass'],pad:'str',dr:'taiko',
  A:['0---2---4---3-2-0---2---1-------0---2---4---5-4-2-1-0-1-0-------','00560340'],B:['7---7-6-5---4---5---5-4-3-------4---4-3-2---4---1-2-3-1-0-------','05330540'],C:['0.0.2.0.3.0.2.0.0.0.4.0.3.2.1.0.4.4.7.4.6.4.5.4.3.3.5.3.4-------','00350634']},
 4:{r:53,s:'lydian',b:98,ld:['box','bell','flute','box'],pad:'str',dr:'air',
  A:['4---7---9---8-7-8---5---4-------3---7---9---a-9-8-7-5-8-7-------','01541540'],B:['b-9-7-9-a-8-5-8-9-7-4-7-8-------b-9-7-9-c-a-8-a-9-8-7-5-7-------','05140150'],C:['0-4-7-4-1-5-8-5-2-6-9-6-1-5-8-5-0-4-7-9-1-5-8-a-9-8-7-8-7-------','01210140']},
 5:{r:52,s:'phryd',b:138,ld:['brass','koto','reed','brass'],pad:'low',dr:'forge',
  A:['0.0.1.0.3-2-1---0.0.1.0.4-------4.4.5.4.3-2-1-2-1-0-1-2-0-------','00100310'],B:['7--7--8-7-5-4---5--5--7-4-------7--7--8-9-8-7---5-4-3-1-0-------','03100310'],C:['0.2.3.4.3.2.1.0.0.2.3.5.4-------4.5.7.8.7.5.4.3.2.1.2.1.0-------','00300610']},
 6:{r:54,s:'harm',b:82,ld:['bell','str','box','flute'],pad:'str',dr:'snow',
  A:['4-----2-3-----1-2-----0-1-------4-----7-6-----5-4-2-1-3-2-------','04050340'],B:['7---9-8-7---4---5---7-6-4-------7---9-8-b---9---8-7-6-8-7-------','05340540'],C:['7.9.b.9.8.a.c.a.7.9.b.9.6.8.a.8.5.7.9.7.4.7.9.7.6-4-3-1-0-------','03045040']},
 7:{r:49,s:'phryg',b:106,ld:['koto','brass','str','koto'],pad:'low',dr:'march',
  A:['0-0-4---3-2-1---0-0-5---4-------7-7-5---4-3-2-1-2-1-0-1-0-------','00510310'],B:['4--4--5-4-3-4---7--7--8-7-------9--8--7-5-4-5---4-3-2-1-0-------','05310510'],C:['0.4.3.4.0.5.4.5.0.7.5.7.4-------7.b.9.b.8.a.7.8.5.4.3.1.0-------','05105310']},
 // The wind's own melody: title, map, and the whole ending
 main:{r:50,s:'major',b:88,ld:['flute','box','flute','str'],pad:'str',dr:'air',
  A:['2-4-7---8-7-5---4-5-4-2-1-------2-4-7---9-8-7---8-5-7---7-------','05340540'],B:['9---b-9-8---7-5-7---8-7-5-------9---b-9-c---b---9-8-7-8-7-------','53045340'],C:['4-4-5-7-5---4---2-2-4-5-4-------4-4-5-7-9---8---7-5-4-1-0-------','03050340']},
 town:{r:55,s:'major',b:120,sw:.22,ld:['marimba','reed','koto','marimba'],pad:'',dr:'wood',
  A:['0.2.4.2.5.4.2---1.3.5.3.4-------0.2.4.7.9.7.5---4.3.1.6.7-------','05140540'],B:['7-.77-5-4-2-4---5-.55-4-3-1-3---4-.44-5-7-9-7---8.7.5.6.7-------','03140340'],C:['4.0.4.0.5.0.5.0.6.0.6.0.7-------7.4.7.4.6.3.6.3.5.4.3.1.0-------','01450440']},
 room:{r:47,s:'dorian',b:116,ld:['marimba','box','marimba','koto'],pad:'',dr:'tip',
  A:['0..0..2.3..2..0.0..0..2.4-------0..0..2.3..5..4.3.2.1.2.0-------','00340340'],B:['7..5..4.3-------5..4..3.1-------7..5..4.3..4..5.4.3.2.1.0-------','05340340'],C:['0.4.0.4.0.3.0.3.0.5.0.4.3.2.1...0.4.0.7.0.5.0.4.3.1.2.1.0-------','03050340']},
 mid:{r:50,s:'dorian',b:146,ld:['koto','reed','marimba','brass'],pad:'',dr:'fight',
  A:['0.04.0533-2-0---0.04.0577-5-4---0.04.0533-2-0---7.75.4320-------','00330040'],B:['7-7-9-7-5-4-5---4-4-5-4-3-2-3---7-7-9-7-a-9-7---5-4-3-1-0-------','05340640'],C:['4.4.3.4.0---....5.5.4.5.1---....6.6.5.6.7.6.5.4.3-2-1---0-------','04150640']},
 boss:{r:45,s:'harm',b:154,ld:['brass','str','koto','brass'],pad:'low',dr:'war',
  A:['0--0--2-3--2--0-1--1--2-1-------0--0--2-3--4--5-4-3-2-1-0-------','00500540'],B:['7---6-5-4---3-2-3---2-1-0-------7---9-8-7---5---6-5-4-6-7-------','05340540'],C:['4.4.4.5.4.3.2.3.4.4.4.7.6-------5.5.5.6.5.4.3.4.4.3.2.1.0-------','04043640']},
 // The Emperor's fight is the wind's melody, turned dark
 final:{r:47,s:'harm',b:158,ld:['str','brass','bell','brass'],pad:'low',dr:'war',
  A:['2-4-7---8-7-5---4-5-4-2-1-------2-4-7---9-8-7---6-5-4-6-7-------','05340540'],B:['9---b-9-8---7-5-7---8-7-5-------9---b-9-c---b---9-8-7-6-7-------','53045340'],C:['0.0.7.0.0.8.0.7.0.0.5.0.4.3.2.1.0.0.7.0.0.9.0.8.7-6-5-4-0-------','00530540']}
};
// Tower floors weave two lands together over tower drums; the roof returns to the wind
const two=(a,b,o)=>({...TUNES[a],A:TUNES[a].A,B:TUNES.main.A,C:TUNES[b].A,...o});
TUNES.t8=two(0,1,{s:'dorian',b:122,dr:'tower',ld:['koto','marimba','flute','brass'],pad:'low'});TUNES.t9=two(4,1,{s:'dorian',r:52,b:126,dr:'tower',ld:['reed','box','flute','str'],pad:'low'});
TUNES.t10=two(5,3,{b:134,dr:'tower',ld:['brass','marimba','koto','brass'],pad:'low'});TUNES.t11=two(6,7,{b:118,dr:'tower',ld:['bell','str','koto','brass'],pad:'low'});TUNES.t12={...TUNES.main,s:'minor',r:47,b:96,dr:'march',ld:['str','flute','bell','str'],pad:'low'};
TUNES.fest={...TUNES.main,b:132,sw:.14,dr:'folk',ld:['flute','reed','marimba','brass']};TUNES.free={...TUNES.main,b:112,dr:'march',ld:['str','brass','flute','str']};
// k drum, s snare or clap, h hat, w wood, t big drum. Sixteen steps of two bars (twelve in six-eight)
const DRUMS={folk:{k:'x.....x.x.......',s:'....x.......x...',h:'..x...x...x...x.',lo:'h'},wood:{w:'x..x..x...x.x...',k:'x.......x.......',lo:'w'},shanty:{k:'x.....x.....',s:'...x.....x..',h:'..x..x..x..x',lo:'k'},taiko:{t:'x...x.x.x.....x.',w:'......x.......xx',lo:'t'},air:{h:'....x.......x...',lo:'h'},forge:{k:'x.x...x.x.x...x.',a:'....x.......x...',t:'x.......x.....x.',lo:'k'},snow:{h:'x.......x.......',lo:'h'},march:{t:'x..xx...x..xx.x.',s:'....x.......x.xx',lo:'t'},tip:{w:'x..x....x..x..x.',k:'x...............',lo:'w'},fight:{k:'x..x..x.x..x..x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',lo:'k'},war:{t:'x..x..x.x..x..xx',k:'x...x...x...x...',s:'....x.......x..x',h:'.x.x.x.x.x.x.x.x',lo:'t'},tower:{t:'x.....x.x..x....',k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.',lo:'t'}};
// How a land's music unfolds. Each stretch of the journey has its own running order, key and weight
const PLAN=[{o:['A','A','B','C'],k:0,v:1},{o:['B','A','C','A','B'],k:0,v:2},{o:['C','A','B','B','A'],k:3,v:2},{o:['A','B','C','B'],k:5,v:3}];
const Snd={ctx:null,on:true,music:true,zone:0,heat:0,dim:0,key:'',pv:1,run:0,
 init(){if(this.ctx){if(this.ctx.state!=='running'&&this.ctx.resume)this.ctx.resume().catch(()=>{});return}try{const A=window.AudioContext||window.webkitAudioContext;this.wire(new A())}catch(e){this.ctx=null}},
 wire(x){this.ctx=x;const g=v=>{const n=x.createGain();n.gain.value=v;return n};this.out=g(.5);const lim=x.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;this.out.connect(lim);lim.connect(x.destination);this.sfx=g(this.on?1:0);this.sfx.connect(this.out);this.mus=g(this.music?.85:0);this.lp=x.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=16000;this.mus.connect(this.lp);this.lp.connect(this.out);
  this.echo=g(.24);const d=x.createDelay(1),fb=g(.34),f=x.createBiquadFilter();d.delayTime.value=.31;f.type='lowpass';f.frequency.value=2400;this.echo.connect(d);d.connect(f);f.connect(fb);fb.connect(d);f.connect(this.mus);
  const n=x.sampleRate*.5|0;this.noise=x.createBuffer(1,n,x.sampleRate);const q=this.noise.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;this.bus=null;if(this.song)this.begin()},
 setSfx(v){this.on=v;if(this.ctx)this.sfx.gain.value=v?1:0},setMusic(v){this.music=v;if(this.ctx)this.mus.gain.value=v?.85:0},
 tone(f,d,ty='triangle',v=.3,to=0,at=0,dst){const c=this.ctx;if(!c)return;const p=dst?1:this.pv,t=(at||c.currentTime),o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f*p,t);if(to)o.frequency.exponentialRampToValueAtTime(to*p,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dst||this.sfx);o.start(t);o.stop(t+d+.02)},
 hiss(d,f,v=.3,at=0,dst,ty='bandpass'){const c=this.ctx;if(!c)return;const t=at||c.currentTime,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;b.type=ty;b.frequency.value=f*(dst?1:this.pv);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(dst||this.sfx);s.start(t,Math.random()*.08);s.stop(t+d)},
 // ---- instruments ----
 osc(ty,f,t,d,env,dst,det=0){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;o.detune.value=det;env(g.gain);o.connect(g);g.connect(dst);o.start(t);o.stop(t+d);return o},
 voice(k,f,len,t,v,dst){const c=this.ctx,pl=(a,d,pk)=>g=>{g.setValueAtTime(0,t);g.linearRampToValueAtTime(pk,t+a);g.exponentialRampToValueAtTime(.0008,t+d)},su=(a,r,pk)=>g=>{const e=Math.max(t+a+.02,t+len-r*.3);g.setValueAtTime(0,t);g.linearRampToValueAtTime(pk,t+a);g.setValueAtTime(pk*.85,e);g.linearRampToValueAtTime(0.0001,e+r)},lp=(fr,to,d)=>{const b=c.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(fr,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.connect(dst);return b};
  if(k==='koto'){const b=lp(Math.min(9000,f*9),f*2,.35);this.osc('sawtooth',f,t,1.1,pl(.004,1,v*.42),b);this.osc('triangle',f*1.003,t,1.3,pl(.003,1.2,v*.7),b)}
  else if(k==='flute'){const o=this.osc('sine',f,t,len+.3,su(.05,.16,v*.75),dst),m=c.createOscillator(),q=c.createGain();m.frequency.value=5.2;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(f*.007,t+Math.min(len,.35));m.connect(q);q.connect(o.frequency);m.start(t);m.stop(t+len+.3);this.osc('triangle',f*2,t,len+.3,su(.06,.14,v*.1),dst);this.hiss(.09,f*2.4,v*.18,t,dst)}
  else if(k==='marimba'){this.osc('sine',f,t,.6,pl(.003,.5,v*.95),dst);this.osc('sine',f*3.93,t,.16,pl(.002,.12,v*.3),dst)}
  else if(k==='bell'){this.osc('sine',f,t,2.1,pl(.003,2,v*.6),dst);this.osc('sine',f*2.76,t,1.2,pl(.002,1,v*.2),dst);this.osc('sine',f*5.4,t,.5,pl(.002,.4,v*.09),dst)}
  else if(k==='box'){this.osc('sine',f*2,t,1,pl(.002,.9,v*.55),dst);this.osc('triangle',f*4,t,.35,pl(.002,.3,v*.12),dst)}
  else if(k==='reed'){const b=lp(1900);this.osc('sawtooth',f,t,len+.2,su(.03,.08,v*.3),b,-7);this.osc('square',f,t,len+.2,su(.03,.08,v*.18),b,7)}
  else if(k==='brass'){const b=c.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(500,t);b.frequency.linearRampToValueAtTime(2600,t+.07);b.frequency.linearRampToValueAtTime(1300,t+.3);b.connect(dst);this.osc('sawtooth',f,t,len+.2,su(.03,.1,v*.36),b,-5);this.osc('sawtooth',f,t,len+.2,su(.03,.1,v*.36),b,6)}
  else if(k==='str'){const b=lp(2100);this.osc('sawtooth',f,t,len+.4,su(.09,.3,v*.3),b,-8);this.osc('sawtooth',f,t,len+.4,su(.09,.3,v*.3),b,8)}
  else{this.osc('triangle',f,t,len+.1,pl(.006,Math.max(.25,len),v),dst);this.osc('sine',f/2,t,len+.1,pl(.006,Math.max(.25,len),v*.5),dst)}},
 drum(k,t,v,dst){if(k==='k')this.tone(130,.18,'sine',.62*v,44,t,dst);else if(k==='t'){this.tone(96,.42,'sine',.72*v,48,t,dst);this.hiss(.07,420,.3*v,t,dst)}else if(k==='s'){this.hiss(.13,1700,.34*v,t,dst);this.tone(210,.08,'triangle',.18*v,130,t,dst)}else if(k==='h')this.hiss(.045,7200,.15*v,t,dst,'highpass');else if(k==='w')this.tone(860,.05,'sine',.3*v,640,t,dst);else if(k==='a'){this.tone(1240,.3,'triangle',.11*v,0,t,dst);this.tone(1870,.2,'sine',.08*v,0,t,dst)}},
 // ---- the band ----
 play(id,boss){if(typeof id==='number')id=id===8?'main':id;const key=id+(boss?'!'+boss:'');if(this.key===key)return;this.key=key;this.song=TUNES[id]||TUNES.main;this.id=id;this.shift=0;if(this.ctx)this.begin()},
 land(i){this.zone=0;this.play(i<8?i:i<13?'t'+i:'t8')},fight(i,mid,last){const id=last?'final':mid?'mid':'boss';this.play(id,i+1);this.shift=[0,2,-2,3,1,4,-1,5][i%8];this.zone=i%4},
 begin(){const c=this.ctx,t=c.currentTime;if(this.bus){const g=this.bus.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.7);const old=this.bus;if(!this.offline)setTimeout(()=>old.disconnect(),1500)}this.bus=c.createGain();this.bus.gain.setValueAtTime(0,t);this.bus.gain.linearRampToValueAtTime(1,t+.35);this.bus.connect(this.mus);this.next=t+.1;this.step=0;this.n=0;this.sec=null;this.run++;this.log=[]},
 stop(){this.song=null;this.key='';if(this.ctx&&this.bus){const t=this.ctx.currentTime,g=this.bus.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.35)}},
 section(){const P=PLAN[this.zone]||PLAN[0],k=P.o[this.n%P.o.length],lap=this.n/P.o.length|0;const s=this.song;this.sec={k,m:s[k][0],c:s[k][1],v:P.v,key:P.k+(lap%3===2?2:0)+this.shift,lead:s.ld[(this.zone+lap+(k==='B'?1:0))%s.ld.length],alt:s.ld[(this.zone+lap+2)%s.ld.length],form:(this.n+this.run)%4,z:this.zone};this.log.push(k+this.sec.lead[0]+this.zone);this.n++},
 hz(d,oct=0){const s=this.song,S=SCALE[s.s],n=S.length;return 440*2**((s.r+this.sec.key+oct*12+S[((d%n)+n)%n]+12*Math.floor(d/n)-69)/12)},
 tick(until){const c=this.ctx,s=this.song;if(!c||!s||(!this.music&&!this.offline))return;const f=this.dim?750:16000;if(this.lpf!==f&&!this.offline){this.lpf=f;this.lp.frequency.setTargetAtTime(f,c.currentTime,.25)}if(this.next<c.currentTime-.3)this.next=c.currentTime+.05;const end=until||c.currentTime+.22;
  while(this.next<end){const M=s.m||8,L=M*8,i=this.step%L;if(i===0)this.section();const q=this.sec,bar=i/M|0,b=i%M,e=60/s.b/2,t=this.next+(b%2?e*(s.sw||0):0),D=this.bus,E=x=>{x.connect?0:0;return x},P=(k,d,o,len,v,wet)=>{const g=c.createGain();g.gain.value=1;g.connect(D);if(wet)g.connect(this.echo);this.voice(k,this.hz(d,o),len,t,v,g)};
   const ch=q.m[i],val=x=>x==='-'||x==='.'||x==null?null:parseInt(x,16),d=val(ch),rest=q.form===3&&bar<4&&q.v>1; // now and then the tune steps back and the band plays alone
   if(d!=null&&!rest){let n=1;while(i+n<L&&q.m[i+n]==='-')n++;const len=n*e*.95,hi=q.lead==='box'?0:1;P(q.lead,d,hi,len,.3,1);if(q.v>1&&q.form%2&&n>1)P(q.alt,d+(q.form===1?2:-3),hi,len,.12,1);if(q.v>2&&n>=3)P(q.alt,d,hi+1,len*.5,.08,1)}
   else if(rest&&b%2===0&&val(q.m[i])!=null)P(q.alt,val(q.m[i]),0,e*1.8,.2,1);
   const r=val(q.c[bar]),root=r>3?r-7:r;
   if(b===0&&s.pad){for(const k of[0,2,4])P(s.pad==='low'?'str':s.pad,root+k+(s.pad==='low'?0:7),0,M*e*.98,q.v>1?.085:.065)}
   const bp=M===6?[0,3]:s.b>120?[0,3,4,6]:q.v>1?[0,3,6]:[0,4];if(bp.includes(b))P('bass',root+(b===bp[bp.length-1]&&q.v>1?4:0),0,e*(s.b>120?1.1:2.2),.3);
   if(q.v>1&&b%2===0&&s.b<130&&(q.k==='C'||q.form===2))P(q.alt==='str'||q.alt==='flute'?'koto':q.alt,root+[7,9,11,9][(b/2)%4],0,e,.09,1);
   const dr=DRUMS[s.dr],N=M*2,u=(bar%2)*M+b,fill=bar===7&&b>=M-3;for(const k in dr){if(k==='lo')continue;if(q.v===1&&!this.heat&&k!==dr.lo)continue;if(dr[k][u%dr[k].length]==='x')this.drum(k,t,q.v>2?1.05:.85,D)}
   if(this.heat&&s.b<140){if(b%2)this.drum('h',t,1,D);if(b===M/2|0)this.drum('t',t,.5,D)}if(fill&&q.v>1)this.drum(b===M-1?'s':dr.t?'t':'w',t,.7,D);
   this.next+=e;this.step++}},
 // ---- effects ----
 fx(k){if(!this.ctx||!this.on)return;const s=this,now=s.ctx.currentTime;s.pv=['coin','get','shrine','gong','die','tele'].includes(k)?1:.94+Math.random()*.12;if(k==='coin'){s.cr=now-(s.ct||0)<.6?Math.min(10,(s.cr||0)+1):0;s.ct=now}const up=2**([0,2,4,5,7,9,11,12,14,16,17][s.cr||0]/12);({
  jump(){s.tone(300,.14,'triangle',.22,560);s.hiss(.05,1800,.07)},double(){s.tone(420,.16,'triangle',.2,820);s.tone(630,.2,'sine',.12,1240)},walljump(){s.tone(260,.13,'triangle',.22,600);s.hiss(.06,700,.2)},spring(){s.tone(180,.3,'triangle',.35,760);s.tone(90,.25,'sine',.35,60)},land(){s.hiss(.06,380,.22)},
  swing(){s.hiss(.13,2300,.34);s.hiss(.09,5200,.12)},heavy(){s.hiss(.26,1100,.6);s.tone(160,.2,'sawtooth',.12,60)},hit(){s.hiss(.08,900,.5);s.tone(190,.09,'square',.13,90);s.tone(80,.1,'sine',.35,50)},kill(){s.tone(330,.2,'square',.1,70);s.hiss(.22,600,.35);s.tone(660,.16,'triangle',.12,1100,now+.07)},clink(){s.tone(1500,.1,'square',.07,1300);s.tone(2100,.14,'triangle',.12);s.tone(3170,.2,'sine',.07)},
  hurt(){s.tone(240,.28,'sawtooth',.2,80);s.hiss(.12,500,.3)},bow(){s.tone(700,.1,'triangle',.22,220);s.hiss(.12,3000,.2)},hook(){s.tone(520,.18,'square',.08,1200);s.hiss(.16,4200,.14)},release(){s.hiss(.08,2600,.16)},dash(){s.hiss(.22,1500,.45);s.tone(240,.16,'sine',.2,520)},coin(){s.tone(990*up,.07,'triangle',.18);s.tone(1320*up,.16,'triangle',.18,0,now+.06)},
  break(){s.hiss(.3,500,.8);s.tone(120,.2,'square',.13,50);for(let i=0;i<3;i++)s.hiss(.07,1200+i*500,.25,now+.05+i*.05)},gong(){for(const[f,v]of[[196,.2],[293,.13],[415,.11],[588,.08],[831,.05]])s.tone(f,1.7,'sine',v)},boom(){s.hiss(.45,240,1.1,0,null,'lowpass');s.tone(90,.34,'sine',.5,35)},shrine(){[523,659,784,1046].forEach((f,i)=>s.tone(f,.6,'sine',.16,0,now+i*.09))},
  get(){[392,523,659,784,1046].forEach((f,i)=>{s.tone(f,.5,'triangle',.22,0,now+i*.11);s.tone(f*2,.3,'sine',.07,0,now+i*.11)})},zap(){s.hiss(.18,3800,.5);s.tone(900,.15,'sawtooth',.1,120)},tele(){s.tone(880,.09,'square',.05)},die(){[440,349,294,196].forEach((f,i)=>s.tone(f,.45,'triangle',.25,0,now+i*.17))},no(){s.tone(170,.14,'square',.09,120)}}[k]||(()=>{}))();s.pv=1}};

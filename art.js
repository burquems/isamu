// All drawing is vector paths on canvas. Characters stand with their feet at (0,0), facing right.
const INK='#231f3d',TAU=Math.PI*2;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function path(c,fill,f,stroke,lw=2.5){c.beginPath();f(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}}
const poly=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()};
const oval=(x,y,a,b=a,r=0)=>c=>c.ellipse(x,y,a,b,r,0,TAU);
const line=(c,col,w,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
const rr=(x,y,w,h,r)=>c=>c.roundRect(x,y,w,h,r);
function blade(c,lv,len){const col=['#dfe6ee','#f4f8ff','#ffe3a6','#a8fff0'][lv],g=['#7a4a2b','#1c2350','#8c1d2f','#157a78'][lv],w=[4,5,8,8][lv];
  path(c,col,k=>{k.moveTo(6,-w/2);k.quadraticCurveTo(len*.6,-w/2-3,len,-w-3);k.quadraticCurveTo(len*.6,w/2-1,6,w/2);k.closePath()},INK,1.6);
  line(c,g,5,-7,0,5,0);line(c,'#f2b632',3.5,6,-6,6,6)}
// One posable figure for the hero, foes and most bosses. o: body trim skin run air arm hat head weapon
function fig(c,o){const s=o.s||1,run=o.run||0,k=Math.sin(run),bob=o.moving?Math.abs(Math.cos(run))*-2:Math.sin((o.t||0)*.05)*.8;c.save();c.scale(s,s);
  const lg=o.leg||INK,l1=o.air?6:o.moving?k*9:4,l2=o.air?-7:o.moving?-k*9:-4,ly1=o.air?-6:o.moving?Math.max(0,k)*-5:0,ly2=o.air?-2:o.moving?Math.max(0,-k)*-5:0;
  line(c,lg,7,-2,-14,l2,-3+ly2);line(c,o.foot||'#fff',5,l2-1,-1.5+ly2,l2+4,-1.5+ly2);line(c,lg,7,2,-14,l1,-3+ly1);line(c,o.foot||'#fff',5,l1-1,-1.5+ly1,l1+4,-1.5+ly1);
  c.translate(0,bob);
  if(o.back)o.back(c);
  const W=o.wide||10;
  path(c,o.body,p=>{p.moveTo(-W+2,-35);p.quadraticCurveTo(0,-39,W-2,-35);p.quadraticCurveTo(W+3,-22,W+(o.robe?5:0),-10+(o.robe||0));p.quadraticCurveTo(0,-7+(o.robe||0),-W-(o.robe?5:0),-10+(o.robe||0));p.quadraticCurveTo(-W-3,-22,-W+2,-35)},INK,2.2);
  path(c,'rgba(20,16,60,.22)',p=>{p.moveTo(-W+2,-35);p.quadraticCurveTo(-W+6,-22,-W+4,-9+(o.robe||0));p.lineTo(-W-(o.robe?5:0),-10+(o.robe||0));p.quadraticCurveTo(-W-3,-22,-W+2,-35)});
  path(c,'rgba(255,255,255,.22)',p=>{p.moveTo(W-4,-33);p.quadraticCurveTo(W+1,-22,W-1,-12+(o.robe||0));p.lineTo(W-4,-12+(o.robe||0));p.quadraticCurveTo(W-3,-22,W-4,-33)});const sw=Math.sin((o.t||0)*.1)*2-(o.moving?4:0);line(c,INK,5,-W+1,-17,-W-4+sw,-10,-W-5+sw*1.5,-4);line(c,o.trim,2.6,-W+1,-17,-W-4+sw,-10,-W-5+sw*1.5,-4);line(c,o.trim,4,-W,-18,W,-18);line(c,o.trim,2,-4,-36,2,-26);line(c,o.trim,2,5,-36,2,-26);
  c.save();c.translate(o.hx||1,-44);
  if(o.head)o.head(c);else{
    path(c,o.skin||'#ffd9b0',oval(0,0,11.5,11),INK,2.2);
    if(o.mask){path(c,o.mask,p=>{p.arc(0,0,11.5,Math.PI*.93,Math.PI*2.02);p.lineTo(11,-3);p.lineTo(-11,-3);p.closePath()});path(c,o.mask,p=>{p.arc(0,0,11.5,.18,Math.PI*.95);p.closePath()});path(c,null,oval(0,0,11.5,11),INK,2.2)}
    if(!o.mask){path(c,'rgba(200,80,60,.28)',oval(1,4.5,2.6,1.7));path(c,'rgba(255,255,255,.35)',oval(3,-6.5,4,1.8,.2))}
    if(o.blink){line(c,INK,2,2,0,5,0);line(c,INK,2,8,0,10,0)}else{path(c,INK,oval(3.5,0,1.7,2.6));path(c,INK,oval(8.8,0,1.5,2.6));if(o.angry){line(c,INK,2,0,-5,5,-3);line(c,INK,2,11,-5,7.5,-3)}}
  }
  if(o.hat)o.hat(c);c.restore();
  c.save();c.translate(W-5,-29);c.rotate(o.arm==null?.7:o.arm);line(c,INK,9.5,0,0,11,0);line(c,o.sleeve||o.body,6,0,0,10,0);path(c,o.hand||o.skin||'#ffd9b0',oval(13,0,3.6),INK,1.6);
  if(o.weapon){c.translate(13,0);c.rotate(o.wrot||0);o.weapon(c)}c.restore();
  if(o.front)o.front(c);
  c.restore()}
const kasa=(col)=>c=>{path(c,col,p=>{p.moveTo(-19,-3);p.quadraticCurveTo(-4,-10,0,-18);p.quadraticCurveTo(5,-10,20,-3);p.quadraticCurveTo(0,2,-19,-3)},INK,2.2);line(c,'rgba(0,0,0,.25)',1.5,0,-16,-8,-4);line(c,'rgba(0,0,0,.25)',1.5,0,-16,8,-4)};
const horns=(col,z=1)=>c=>{for(const s of[-1,1])path(c,col,p=>{p.moveTo(s*4,-8);p.quadraticCurveTo(s*8*z,-14*z,s*16*z,-20*z);p.quadraticCurveTo(s*14*z,-9*z,s*10,-5);p.closePath()},INK,2)};
const spear=c=>{line(c,INK,6,-16,0,40,0);line(c,'#a0673a',3,-16,0,40,0);path(c,'#eaf0f8',poly(38,-5,56,0,38,5),INK,2)};
const bowArt=c=>{c.beginPath();c.moveTo(-3,-22);c.quadraticCurveTo(14,0,-3,22);c.strokeStyle=INK;c.lineWidth=6;c.stroke();c.strokeStyle='#c8763a';c.lineWidth=3;c.stroke();line(c,'#fff',1.2,-3,-22,-6,0,-3,22)};
const hammer=(col='#565a78')=>c=>{line(c,INK,7,-10,0,30,0);line(c,'#a0673a',4,-10,0,30,0);path(c,col,rr(24,-15,18,30,4),INK,2.5);path(c,'rgba(255,255,255,.3)',rr(27,-12,5,24,2))};

function drawEnemy(c,e,t){const m=Math.abs(e.vx||0)>.3,run=t*.22,b={t,run,moving:m,angry:true};
  if(e.k==='foot')fig(c,{...b,body:'#c9553d',trim:'#f3d9a0',leg:'#5a2f3a',hat:kasa('#e2b765'),weapon:spear,arm:e.st==='tele'?-.5:.1,wrot:0});
  else if(e.k==='archer')fig(c,{...b,body:'#3f8f6b',trim:'#ffe08a',leg:'#24483f',hat:kasa('#8fb84e'),weapon:bowArt,arm:0});
  else if(e.k==='shield')fig(c,{...b,s:1.12,body:'#4a5aa8',trim:'#e8c25a',leg:'#262d5c',wide:12,hat:c=>{path(c,'#333c78',p=>{p.arc(0,-1,14,Math.PI,0);p.quadraticCurveTo(0,-6,-14,-1)},INK,2.2);path(c,'#f2b632',poly(-9,-12,-3,-24,0,-15,4,-24,9,-12),INK,1.8)},weapon:c=>{c.rotate(1.2);blade(c,1,34)},arm:-1.1,front:c=>{if(e.shield){path(c,'#8a4b33',rr(12,-42,11,38,4),INK,2.5);path(c,'#f2b632',oval(18,-23,4,7),INK,1.6);line(c,'rgba(255,255,255,.35)',2,14.5,-37,14.5,-9)}}});
  else if(e.k==='bomber')fig(c,{...b,s:1.15,body:'#8d4fa0',trim:'#ffcf5a',skin:'#e8695a',leg:'#4a2a5c',wide:14,hat:horns('#fff2cf',.7),arm:e.st==='tele'?-2.2:.4,weapon:e.st==='tele'?c=>bombArt(c,t):null});
  else if(e.k==='ninja')fig(c,{...b,air:!e.ground,body:'#6b2447',trim:'#ffb3c0',mask:'#6b2447',leg:'#38152b',arm:e.st==='tele'?-1.8:.5,weapon:c=>{c.rotate(-.3);blade(c,1,36)}});
  else if(e.k==='crow'){const f=Math.sin(t*.35)*(e.st==='dive'?.2:1);c.translate(0,-16);
    path(c,'#2d2a55',p=>{p.moveTo(-6,0);p.quadraticCurveTo(-20,-22*f-4,-34,-14*f);p.quadraticCurveTo(-20,2,-4,7)},INK,2);
    path(c,'#3c3872',oval(0,0,15,11,.1),INK,2.2);path(c,'#3c3872',oval(12,-7,8.5),INK,2.2);path(c,'#ffb52e',poly(18,-9,31,-4,18,-2),INK,1.8);path(c,'#fff',oval(14,-8,3.2));path(c,INK,oval(15,-8,1.6));
    path(c,'#4d4890',p=>{p.moveTo(6,-2);p.quadraticCurveTo(-4,-26*f-6,-22,-26*f);p.quadraticCurveTo(-12,0,-4,8)},INK,2)}}
const bombArt=(c,t)=>{path(c,'#2b2b4a',oval(0,0,10),INK,2);path(c,'rgba(255,255,255,.45)',oval(-3,-4,3,2,-.6));line(c,'#c98b4a',2.5,5,-8,10,-14);path(c,t%8<4?'#ffd23f':'#ff7a3c',oval(11,-15,4))};

const BOSS={
 boar(c,b,t){const ch=b.pose==='charge',k=ch?Math.sin(t*.9)*12:b.vx?Math.sin(t*.25)*7:0;
  for(const[x,s]of[[-42,1],[-20,-1],[26,1],[46,-1]])line(c,'#4b2a2c',15,x,-30,x+k*s,-6);
  path(c,'#8a4a34',p=>{p.moveTo(-70,-46);p.quadraticCurveTo(-62,-112,0,-112);p.quadraticCurveTo(66,-110,76,-58);p.quadraticCurveTo(72,-22,20,-20);p.lineTo(-40,-20);p.quadraticCurveTo(-68,-22,-70,-46)},INK,3.5);
  path(c,'#5d2e2a',p=>{p.moveTo(-66,-70);for(let i=0;i<8;i++){p.lineTo(-58+i*15,-112-(i%2?4:22));p.lineTo(-50+i*15,-104)}p.quadraticCurveTo(0,-86,-66,-70)},INK,2.5);
  path(c,'#d8432f',p=>{p.moveTo(-40,-108);p.lineTo(12,-113);p.lineTo(20,-52);p.quadraticCurveTo(-10,-42,-44,-52);p.closePath()},INK,3);for(let i=0;i<4;i++)line(c,'#ffcf5a',3,-41,-98+i*13,16,-100+i*13);
  path(c,'#a35d40',oval(70,-56,30,27),INK,3.5);path(c,'#e89a86',oval(96,-50,12,14),INK,3);path(c,INK,oval(94,-53,2.4,3.6));path(c,INK,oval(101,-51,2.2,3.4));
  path(c,'#fff6dd',p=>{p.moveTo(76,-38);p.quadraticCurveTo(100,-26,104,-58-6);p.quadraticCurveTo(90,-44,76,-46)},INK,2.5);
  path(c,'#a35d40',poly(50,-76,44,-104,68,-84),INK,3);path(c,b.stun?'#fff':'#ffe14d',oval(74,-66,6,b.stun?6:4),INK,2);line(c,INK,3.5,65,-77,82,-70)},
 crow(c,b,t){const f=b.pose==='down'?.1:Math.sin(t*(b.pose==='dive'?.1:.2));c.translate(0,-50);
  for(const s of[-1,1])path(c,s<0?'#262a5e':'#343a80',p=>{p.moveTo(s*10,-12);p.quadraticCurveTo(s*60,-70*f-24,s*128,-44*f);for(let i=0;i<4;i++)p.lineTo(s*(112-i*24),16-34*f*(1-i*.25)+(i%2)*10);p.lineTo(s*10,22)},INK,3);
  for(const s of[-1,1])path(c,'#fff',p=>{p.moveTo(s*30,-14-12*f);p.quadraticCurveTo(s*64,-40*f-12,s*92,-34*f);p.lineTo(s*66,2-14*f)});
  path(c,'#1f9fb0',p=>{p.moveTo(-10,30);p.lineTo(-34,84);p.lineTo(-8,66);p.lineTo(2,92);p.lineTo(12,64);p.lineTo(32,80);p.lineTo(12,28)},INK,3);
  path(c,'#fff',oval(0,8,25,32),INK,3.5);path(c,'#262a5e',p=>{p.ellipse(0,-6,25,24,0,Math.PI*1.02,TAU*.99);p.quadraticCurveTo(0,8,-25,-6)},INK,2.5);
  path(c,'#262a5e',oval(4,-36,20,19),INK,3.5);path(c,'#ffb52e',poly(20,-42,48,-32,18,-26),INK,2.5);path(c,'#fff',oval(11,-39,6.5));path(c,'#d6336c',oval(12.5,-39,3.5));line(c,INK,3,3,-49,17,-44);
  path(c,'#f2c94c',poly(-14,-50,-18,-76,-6,-60,2,-82,9,-60,20,-74,18,-50),INK,2.5);path(c,'#d6336c',oval(2,-58,4),INK,1.5)},
 cat(c,b,t){fig(c,{s:2.1,t,run:t*.3,moving:Math.abs(b.vx)>.5,air:b.air,body:'#1f5fa8',trim:'#ffcf5a',leg:'#22305c',foot:'#5a3726',wide:13,robe:3,hand:'#f7a34b',arm:b.arm==null?.4:b.arm,
  head:c=>{path(c,'#f7a34b',poly(-12,-4,-11,-19,-3,-10),INK,2);path(c,'#f7a34b',poly(12,-4,12,-19,4,-10),INK,2);path(c,'#f7a34b',oval(0,0,14,12),INK,2.3);path(c,'#fff',oval(6,5,8,5.5));path(c,INK,oval(1,-2,1.8,b.stun?1:3));path(c,'#20264a',oval(9,-2,4),INK,1.4);line(c,INK,1.6,-13,-7,13,-3);path(c,'#d85a6a',oval(7,3,1.8,1.3));for(const y of[3,6])line(c,'#fff',1.2,12,y,21,y-1);for(const x of[-9,-5])line(c,'#c96a24',2,x,2,x-4,1)},
  hat:c=>{path(c,'#20305f',p=>{p.moveTo(-19,-7);p.quadraticCurveTo(0,-26,20,-7);p.quadraticCurveTo(0,-13,-19,-7)},INK,2);path(c,'#fff',oval(1,-14,3))},
  weapon:c=>{line(c,INK,6,-6,0,26,0);line(c,'#b8c4d6',3.4,-6,0,26,0);path(c,null,p=>{p.arc(18,0,14,-1.3,1.3)},INK,7);path(c,null,p=>{p.arc(18,0,14,-1.3,1.3)},'#b8c4d6',4)},
  back:c=>{path(c,'#f7a34b',p=>{p.moveTo(-8,-14);p.quadraticCurveTo(-30,-10,-26+Math.sin(t*.07)*4,-34);p.quadraticCurveTo(-20,-20,-6,-20)},INK,2)}})},
 golem(c,b,t){const a=b.armor>0,s1=a?'#8b8790':'#b98d6e',s2=a?'#6b6874':'#94694f',lift=b.arm||0;
  for(const x of[-34,34])path(c,s2,rr(x-20,-44,40,44,9),INK,3.5);
  path(c,s2,rr(-104,-140+lift*.3,38,56,14),INK,3.5);path(c,s1,rr(-112,-92+lift*.3,52,54,14),INK,3.5);
  path(c,s1,p=>{p.moveTo(-62,-48);p.lineTo(-74,-130);p.quadraticCurveTo(-40,-168,8,-164);p.quadraticCurveTo(62,-160,74,-122);p.lineTo(58,-44);p.closePath()},INK,4);
  path(c,'#5fae6a',p=>{p.moveTo(-74,-130);p.quadraticCurveTo(-40,-170,8,-165);p.quadraticCurveTo(62,-160,74,-122);p.quadraticCurveTo(40,-140,20,-130);p.quadraticCurveTo(-20,-146,-40,-128);p.quadraticCurveTo(-60,-138,-74,-130)},INK,3);
  if(a)for(let i=0;i<5-b.armor;i++)line(c,INK,3,-40+i*26,-116,-30+i*24,-94,-44+i*26,-76);else{path(c,'#ff9a3c',oval(4,-82,19),INK,3.5);path(c,'#ffe28a',oval(1,-85,9))}
  path(c,b.stun?'#fff':'#ffe14d',rr(8,-120,14,b.stun?4:10,4),INK,2.5);path(c,b.stun?'#fff':'#ffe14d',rr(38,-118,13,b.stun?4:10,4),INK,2.5);
  path(c,s2,rr(56,-138-lift,40,58,14),INK,3.5);path(c,s1,rr(52,-92-lift,58,58,15),INK,4);line(c,'rgba(255,255,255,.35)',4,60,-82-lift,60,-58-lift);
  line(c,'#5a3a2a',5,-24,-162,-28,-184);path(c,'#e58aa0',oval(-30,-192,18,13),INK,2.5);path(c,'#f4b3c0',oval(-36,-196,7,5))},
 drum(c,b,t){for(let i=0;i<7;i++){const a=Math.PI*(1.02+i*.16);c.save();c.translate(Math.cos(a)*78,-70+Math.sin(a)*74);path(c,'#b5432e',oval(0,0,15),INK,3);path(c,b.pose==='cast'&&t%10<5?'#fff27a':'#ffeccb',oval(0,0,10),INK,2);path(c,'#b5432e',oval(0,0,3));c.restore()}
  path(c,'#fff',p=>{p.arc(-34,-4,20,0,TAU);p.arc(0,2,24,0,TAU);p.arc(34,-4,20,0,TAU)},INK,3);path(c,'#fff',p=>{p.rect(-34,-18,68,22)});
  fig(c,{s:1.95,t,air:true,body:'#4d7fe0',trim:'#ffd95a',skin:'#7fb2ff',leg:'#4d7fe0',foot:'#7fb2ff',wide:14,angry:true,hat:c=>{path(c,'#f4f6ff',p=>{p.moveTo(-12,-2);p.quadraticCurveTo(-26,-14,-14,-20);p.quadraticCurveTo(-6,-32,2,-20);p.quadraticCurveTo(16,-30,16,-14);p.quadraticCurveTo(22,-6,11,-5)},INK,2.2);path(c,'#ffd95a',poly(-3,-19,2,-34,6,-19),INK,2)},arm:b.pose==='cast'?-1.6+Math.sin(t*.6)*.7:.4,weapon:c=>{line(c,INK,7,-3,0,22,0);line(c,'#ffd95a',4,-3,0,22,0);path(c,'#d8432f',oval(24,0,6),INK,2)}})},
 forge(c,b,t){fig(c,{s:2.35,t,run:t*.2,moving:Math.abs(b.vx)>.5,air:b.air,body:'#40304f',trim:'#ff8a3c',skin:'#e4593f',leg:'#2b2038',wide:15,robe:5,angry:true,arm:b.arm==null?.5:b.arm,weapon:hammer('#6a6f8f'),
  hat:c=>{for(let i=0;i<6;i++){const f=Math.sin(t*.2+i*1.7)*3;path(c,i%2?'#ffb52e':'#ff6a2c',p=>{p.moveTo(-13+i*4,-4);p.quadraticCurveTo(-20+i*5+f,-18,-12+i*4.6+f,-30-(i%3)*5);p.quadraticCurveTo(-4+i*4,-16,-4+i*4,-5)},INK,1.6)}horns('#fff2cf',.75)(c)},
  front:c=>{path(c,'#ffd23f',oval(0,-24,4.5),INK,1.8)}})},
 fox(c,b,t){fig(c,{s:1.75,t,run:t*.3,moving:Math.abs(b.vx)>.5,air:b.air,body:'#fff',trim:'#e24b6a',leg:'#e24b6a',foot:'#fff',robe:6,wide:10,hand:'#fff',arm:b.pose==='cast'?-1.4:.3,
  back:c=>{for(let i=0;i<5;i++){const a=-2.5-i*.3+Math.sin(t*.05+i)*.09;c.save();c.translate(-6,-14);c.rotate(a);path(c,'#f4f8ff',p=>{p.moveTo(0,-4);p.quadraticCurveTo(24,-16,46,0);p.quadraticCurveTo(24,14,0,4)},INK,1.8);path(c,'#9fc4ff',p=>{p.moveTo(34,-8);p.quadraticCurveTo(40,-6,46,0);p.quadraticCurveTo(40,6,34,6)});c.restore()}},
  head:c=>{path(c,'#fff',poly(-11,-3,-13,-24,-2,-10),INK,2);path(c,'#fff',poly(3,-10,12,-24,12,-3),INK,2);path(c,'#fff',p=>{p.moveTo(-12,-2);p.quadraticCurveTo(-8,-13,3,-12);p.quadraticCurveTo(12,-10,21,4);p.quadraticCurveTo(6,14,-4,10);p.quadraticCurveTo(-12,8,-12,-2)},INK,2.2);path(c,INK,oval(20,4,2.2));line(c,'#e24b6a',2.4,2,-3,8,-1);line(c,'#e24b6a',1.8,-7,3,-3,4);path(c,'#ffd95a',p=>{p.arc(-2,-13,5,.6,4.6);p.quadraticCurveTo(-3,-12,2,-10)},INK,1.3)},
  weapon:c=>{path(c,'#e24b6a',p=>{p.moveTo(0,0);p.arc(0,0,22,-.9,.9);p.closePath()},INK,2);for(let i=-2;i<3;i++)line(c,'#fff',1.3,0,0,20*Math.cos(i*.36),20*Math.sin(i*.36))}})},
 emperor(c,b,t){fig(c,{s:2.4,t,run:t*.25,moving:Math.abs(b.vx)>.5,air:b.air,body:'#7a1f33',trim:'#ffcf5a',leg:'#2c1730',foot:'#ffcf5a',wide:14,robe:6,arm:b.arm==null?.3:b.arm,
  back:c=>{path(c,'#2c1730',p=>{p.moveTo(-8,-36);p.quadraticCurveTo(-34-Math.sin(t*.06)*5,-20,-32-Math.sin(t*.05)*7,2);p.lineTo(-8,0)},INK,2)},
  head:c=>{path(c,'#d9d3e8',oval(0,0,12,12),INK,2.2);line(c,INK,2.6,0,-5,6,-2);line(c,INK,2.6,12,-5,8,-2);path(c,'#ff4d3d',oval(4,0,2,2.2));path(c,'#ff4d3d',oval(9.4,0,1.8,2.2));path(c,'#322446',p=>{p.moveTo(-2,6);p.quadraticCurveTo(6,3,13,6);p.lineTo(7,24);p.closePath()},INK,1.6)},
  hat:c=>{path(c,'#241a3c',p=>{p.arc(0,-2,14,Math.PI,0);p.lineTo(-14,-2)},INK,2);path(c,'#ffcf5a',p=>{p.moveTo(-6,-13);p.quadraticCurveTo(-24,-22,-20,-40);p.quadraticCurveTo(-12,-24,2,-20);p.quadraticCurveTo(16,-24,22,-40);p.quadraticCurveTo(26,-22,8,-13)},INK,2);path(c,'#e8482f',oval(1,-15,4),INK,1.5)},
  front:c=>{for(const s of[-1,1])path(c,'#ffcf5a',rr(s*13-7,-37,14,9,3),INK,1.8);for(let i=0;i<4;i++)path(c,null,oval(-8+i*5.4,-25+Math.sin(i)*2,3.2,2.2),'#ffcf5a',1.6)},
  weapon:c=>{c.rotate(-.2);path(c,b.enr?'#ff7a5c':'#c7b8ff',p=>{p.moveTo(4,-4);p.quadraticCurveTo(40,-9,64,-12);p.quadraticCurveTo(40,5,4,4)},INK,2);line(c,'#ffcf5a',4,4,-7,4,7)}})}
};
function icon(c,k,s=1){c.save();c.scale(s,s);
  if(k==='wak'||k==='katana'||k==='odachi'||k==='wind'){c.rotate(-.8);c.translate(-14,0);blade(c,{wak:0,katana:1,odachi:2,wind:3}[k],k==='wak'?24:34)}
  else if(k==='bow'){c.rotate(-.5);c.translate(-3,0);bowArt(c)}
  else if(k==='hook'){path(c,null,p=>{p.moveTo(-10,14);p.quadraticCurveTo(-14,0,-2,-2)},'#d8a860',3);line(c,INK,7,-2,0,8,-10);line(c,'#c8d2e2',4,-2,0,8,-10);for(const a of[-.9,.7]){c.save();c.translate(8,-10);c.rotate(a);path(c,null,p=>p.arc(0,7,7,-1.5,1.5),INK,5.5);path(c,null,p=>p.arc(0,7,7,-1.5,1.5),'#c8d2e2',3);c.restore()}}
  else if(k==='bracelets'){for(const x of[-7,7]){path(c,'#e0972c',oval(x,x*.4,9,12),INK,2.2);path(c,'#24305e',oval(x,x*.4,4.5,7),INK,1.8);path(c,'#2a9f93',oval(x-7,x*.4,2.6),INK,1.3)}}
  else if(k==='dbl'){path(c,'#a0673a',p=>{p.moveTo(-14,6);p.lineTo(12,6);p.quadraticCurveTo(16,12,10,13);p.lineTo(-13,13);p.closePath()},INK,2.2);path(c,'#fff',p=>{p.moveTo(-8,5);p.quadraticCurveTo(-24,-8,-16,-16);p.quadraticCurveTo(-4,-14,4,4)},INK,2);line(c,'#8fb8f0',1.8,-13,-10,-2,3);line(c,'#e8482f',3.5,2,6,8,0,11,6)}
  else if(k==='dash'){for(let i=2;i>=0;i--){c.globalAlpha=1-i*.32;path(c,'#6f5bd6',p=>{const x=8-i*9;p.arc(x,-6,6,0,TAU);p.moveTo(x-7,14);p.quadraticCurveTo(x-4,0,x,0);p.quadraticCurveTo(x+5,0,x+7,14)},INK,1.8)}c.globalAlpha=1}
  else if(k==='key'){path(c,null,oval(-7,0,6),INK,6.5);line(c,INK,6.5,-1,0,13,0);path(c,null,oval(-7,0,6),'#ffcf3f',3.5);line(c,'#ffcf3f',3.5,-1,0,13,0,13,5);line(c,'#ffcf3f',3.5,8,0,8,5)}
  else if(k==='scroll'){path(c,'#fff3d2',rr(-9,-10,18,20,1),INK,2);for(const y of[-11,11]){path(c,'#d8432f',rr(-13,y-3.5,26,7,3),INK,2)}for(const y of[-4,0,4])line(c,'#8a6fd0',1.8,-5,y,5,y)}
  else if(k==='rice'){path(c,'#fff',p=>{p.moveTo(0,-13);p.quadraticCurveTo(8,-12,14,6);p.quadraticCurveTo(15,12,8,12);p.lineTo(-8,12);p.quadraticCurveTo(-15,12,-14,6);p.quadraticCurveTo(-8,-12,0,-13)},INK,2.2);path(c,'#2c4a3e',rr(-6,2,12,10,1),INK,1.6)}
  else if(k==='armor'){path(c,'#d8432f',p=>{p.moveTo(-12,-12);p.lineTo(-5,-12);p.quadraticCurveTo(0,-6,5,-12);p.lineTo(12,-12);p.lineTo(10,12);p.lineTo(-10,12);p.closePath()},INK,2.2);for(const y of[-3,2,7])line(c,'#ffcf5a',2,-10,y,10,y)}
  else if(k==='cord'){path(c,null,p=>{p.arc(-5,-3,7,0,TAU);p.moveTo(12,-3);p.arc(5,-3,7,0,TAU)},INK,5.5);path(c,null,p=>{p.arc(-5,-3,7,0,TAU);p.moveTo(12,-3);p.arc(5,-3,7,0,TAU)},'#4fc3e8',3);line(c,'#4fc3e8',3,-2,4,-5,14);line(c,'#4fc3e8',3,2,4,5,14)}
  else if(k==='heart')lantern(c,2);
  c.restore()}
// Life is shown as paper lanterns: 2 lit, 1 half, 0 dark
function lantern(c,v){path(c,'#4b466e',oval(0,0,9.5,10.5));if(v){c.save();c.beginPath();c.rect(-12,v===2?-14:0,24,30);c.clip();path(c,'#ff5a3c',oval(0,0,9.5,10.5));path(c,'#ffc861',oval(0,1,5,7));c.restore()}
  path(c,null,oval(0,0,9.5,10.5),INK,2.2);line(c,'rgba(35,31,61,.45)',1.3,-9,-3,9,-3);line(c,'rgba(35,31,61,.45)',1.3,-9,3,9,3);path(c,INK,rr(-4.5,-13,9,4,1.5));path(c,INK,rr(-4.5,9,9,4,1.5))}

// ---- scenery ----
function cloud(c,x,y,s,col,sh){path(c,col,p=>{p.moveTo(x-70*s,y);p.bezierCurveTo(x-96*s,y-30*s,x-50*s,y-46*s,x-40*s,y-30*s);p.bezierCurveTo(x-34*s,y-72*s,x+22*s,y-72*s,x+26*s,y-38*s);p.bezierCurveTo(x+50*s,y-58*s,x+92*s,y-28*s,x+70*s,y);p.closePath()});
  if(sh){c.lineWidth=3*s;c.strokeStyle=sh;c.lineCap='round';c.beginPath();c.arc(x-8*s,y-34*s,18*s,2.9,6.6);c.stroke();c.beginPath();c.arc(x+44*s,y-22*s,12*s,3,6.4);c.stroke();c.beginPath();c.arc(x-52*s,y-18*s,10*s,3,6.2);c.stroke()}}
const mixc=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function tree(c,kind,x,y,s,r,p){c.save();c.translate(x,y);c.scale(s,s);const d='rgba(30,24,70,.16)';
  if(kind==='pine'||kind==='snow'){const g=kind==='snow'?'#5d79b8':'#3f8f5a';path(c,'#7b4f38',p=>{p.moveTo(-6,4);p.quadraticCurveTo(-14,-40,4,-76);p.lineTo(12,-74);p.quadraticCurveTo(0,-40,8,4)});
    for(const[a,b,w]of[[-20,-58,34],[24,-74,34],[0,-98,40]]){path(c,g,p=>{p.moveTo(a-w,b);p.quadraticCurveTo(a-w,b-20,a-w*.4,b-20);p.quadraticCurveTo(a,b-36,a+w*.4,b-20);p.quadraticCurveTo(a+w,b-20,a+w,b);p.closePath()});path(c,kind==='snow'?'#fff':'#5fb06a',p=>{p.moveTo(a-w*.8,b-12);p.quadraticCurveTo(a-w*.4,b-20,a-w*.3,b-20);p.quadraticCurveTo(a,b-36,a+w*.4,b-20);p.quadraticCurveTo(a,b-14,a-w*.8,b-12)})}}
  else if(kind==='bamboo'){for(let i=0;i<4;i++){const bx=i*17-26,h=130+r()*90,l=(r()-.5)*16;for(let j=0;j<h;j+=26)line(c,j%52?'#6fb24a':'#82c456',8,bx+l*j/h,-j,bx+l*(j+22)/h,-j-22);for(let j=0;j<4;j++){const yy=-h+j*24,q=j%2?1:-1;path(c,'#4f9a43',p=>{p.moveTo(bx+l,yy);p.quadraticCurveTo(bx+q*20,yy-12,bx+q*38,yy+8);p.quadraticCurveTo(bx+q*18,yy+6,bx+l,yy)})}}}
  else if(kind==='mast'){line(c,'#7a4a33',9,0,4,0,-170);line(c,'#7a4a33',6,-46,-150,46,-150);path(c,r()<.5?'#e8573f':'#fff1d6',p=>{p.moveTo(-42,-148);p.lineTo(42,-148);p.quadraticCurveTo(56,-100,40,-60);p.quadraticCurveTo(0,-72,-40,-60);p.quadraticCurveTo(-26,-100,-42,-148)});path(c,d,p=>{p.moveTo(-42,-148);p.lineTo(-14,-148);p.quadraticCurveTo(-4,-100,-14,-67);p.lineTo(-40,-60);p.quadraticCurveTo(-26,-100,-42,-148)});path(c,'#1f6fb2',poly(0,-170,34,-180,0,-190))}
  else if(kind==='stone'){const n=3+(r()*2|0);let yy=0;for(let i=0;i<n;i++){const w=36-i*7;path(c,i%2?'#a4979a':'#bdb0ae',oval((r()-.5)*6,yy-11,w,13));path(c,d,oval(-8,yy-6,w*.7,6));yy-=21}}
  else if(kind==='sakura'){path(c,'#8a5a5e',p=>{p.moveTo(-8,4);p.quadraticCurveTo(0,-40,-18,-74);p.lineTo(-8,-76);p.lineTo(2,-52);p.lineTo(20,-84);p.lineTo(28,-80);p.quadraticCurveTo(8,-40,10,4)});for(const[a,b,q]of[[-26,-84,30],[26,-92,32],[0,-112,34],[-46,-70,18],[52,-78,18]]){path(c,'#f7a8c0',oval(a,b,q,q*.8));path(c,'#ffd0dd',oval(a-q*.2,b-q*.25,q*.55,q*.4))}}
  else if(kind==='chimney'){path(c,'#6b3b44',p=>{p.moveTo(-24,4);p.lineTo(-15,-130);p.lineTo(15,-130);p.lineTo(24,4)});path(c,d,poly(-24,4,-15,-130,-5,-130,-8,4));path(c,'#8d4c4c',rr(-21,-142,42,16,3));path(c,'#ffb02e',rr(-8,-60,16,24,8));path(c,'#ffe28a',rr(-4,-54,8,18,4))}
  else if(kind==='palace'){for(let i=0;i<3;i++){const w=60-i*14,yy=-i*52;path(c,'#f2d9b8',rr(-w*.7,yy-40,w*1.4,44,2));path(c,'#7a1f33',p=>{p.moveTo(-w-10,yy-34);p.quadraticCurveTo(-w*.5,-42+yy,-w*.4,yy-56);p.lineTo(w*.4,yy-56);p.quadraticCurveTo(w*.5,yy-42,w+10,yy-34);p.quadraticCurveTo(0,yy-42,-w-10,yy-34)});for(let j=-1;j<2;j++)path(c,'#ffcf5a',rr(j*w*.4-5,yy-26,10,16,2))}}
  c.restore()}
function makeSky(w,W=1920,Ht=540){const p=w.pal,r=rng(w.name.length*77+3),mk=(e=0)=>{const k=document.createElement('canvas');k.width=W;k.height=Ht+e;return k},a=mk(160),b=mk(),d=mk();
  let c=a.getContext('2d');for(const[h,al,q]of[[150,.3,.0],[95,.5,1.7]]){c.globalAlpha=al;path(c,mixc(p.far,p.sky[0],.35),k=>{k.moveTo(0,Ht+160);for(let x=0;x<=W;x+=24)k.lineTo(x,Ht-130-h*(.55+.45*Math.sin(x/W*TAU*3+q)*Math.cos(x/W*TAU*5+q*2))-14*Math.abs(Math.sin(x/W*TAU*17)));k.lineTo(W,Ht+160)});c.globalAlpha=1}
  const isl=(c,x,y,s,col,top,kind)=>{path(c,col,q=>{q.moveTo(x-90*s,y);q.quadraticCurveTo(x-70*s,y+36*s,x-30*s,y+56*s);q.quadraticCurveTo(x-6*s,y+110*s,x+12*s,y+62*s);q.quadraticCurveTo(x+66*s,y+42*s,x+90*s,y);q.closePath()});path(c,top,q=>{q.moveTo(x-94*s,y+4*s);q.quadraticCurveTo(x,y-22*s,x+94*s,y+4*s);q.quadraticCurveTo(x,y+18*s,x-94*s,y+4*s)});
    if(s>1){c.globalAlpha=.5;const wx=x+(r()-.5)*70*s;path(c,'#ffffff',q=>{q.moveTo(wx-5,y+6);q.lineTo(wx+5,y+6);q.lineTo(wx+9,y+150*s);q.lineTo(wx-10,y+150*s)});c.globalAlpha=.7;path(c,'#ffffff',oval(wx,y+150*s,22,9));c.globalAlpha=1}c.save();c.globalAlpha=.85;if(kind)for(let i=-1;i<2;i+=1)if(r()<.75)tree(c,kind,x+i*44*s,y,s*.5,r,p);c.restore()};
  for(let i=0;i<7;i++)cloud(c,120+i*270+r()*70,110+r()*230,.7+r()*.9,mixc(p.sky[1],'#ffffff',.55),mixc(p.sky[0],'#ffffff',.55));
  for(let i=0;i<5;i++)isl(c,200+i*370+r()*80,210+r()*130,.8+r()*.5,mixc(p.far,p.sky[1],.25),mixc(p.far,'#ffffff',.3));
  c=b.getContext('2d');for(let i=0;i<4;i++){isl(c,230+i*470+r()*90,250+r()*130,1.25+r()*.5,mixc(p.mid,p.far,.35),mixc(p.mid,'#ffffff',.18),p.tree);cloud(c,80+i*480+r()*100,420+r()*60,1.1+r()*.5,mixc(p.sky[1],'#ffffff',.7),mixc(p.far,'#ffffff',.4))}
  c=d.getContext('2d');for(let i=0;i<13;i++)cloud(c,i*160+40,548,1.35+(i%3)*.3,i%2?'#ffffff':mixc(p.sky[1],'#ffffff',.7),mixc(p.far,'#ffffff',.45));
  return{a,b,d,W}}
function drawSky(c,sky,w,cx,cy,VW,VH,t){const p=w.pal,g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,p.sky[0]);g.addColorStop(1,p.sky[1]);c.fillStyle=g;c.fillRect(0,0,VW,VH);
  const sx=VW*.74-cx*.01,sy=118,gl=c.createRadialGradient(sx,sy,40,sx,sy,330);gl.addColorStop(0,'rgba(255,252,228,.6)');gl.addColorStop(1,'rgba(255,252,228,0)');c.fillStyle=gl;c.fillRect(0,0,VW,VH);if(!w.nosun)for(const[r,a]of[[104,.14],[78,.2],[54,1]]){c.globalAlpha=a;path(c,w.ice?'#f6f3ff':mixc(p.sky[1],'#ffffff',.5),oval(sx,sy,r))}c.globalAlpha=1;if(w.ice&&!w.nosun)path(c,'#dcd6f5',oval(sx+14,sy-10,12));
  const lay=(im,k,dy)=>{let x=-((cx*k+t*.05*k*4)%sky.W);if(x>0)x-=sky.W;for(;x<VW;x+=sky.W)c.drawImage(im,Math.round(x),Math.round(dy))};
  lay(sky.a,.12,-cy*.05);lay(sky.b,.3,20-cy*.12)}
// Static ground, drawn once per 16-tile chunk
function drawChunk(c,L,w,cx,N,Y0=0,NY=26){const Y1=Math.min(H,Y0+NY+1),p=w.pal,r=rng(cx*131+w.name.length),X0=cx*N,sol=(x,y)=>{const q=tile(L,x,y);return q==='#'||q==='i'};
  c.save();c.translate(-X0*T,-Y0*T);
  if(!w.tower||w.tower===2)for(const[lx,ly,lw]of L.lands){const q=rng(lx*17+ly);for(let i=1.5;i<lw-1;i+=3+q()*4){const x=(lx+i)*T,s=.75+q()*.5;if(x>(X0-4)*T&&x<(X0+N+4)*T)tree(c,p.tree,x,ly*T+3,s,rng(lx*31+i*7|0),p)}}
  c.globalCompositeOperation='source-atop';c.globalAlpha=.2;c.fillStyle=p.sky[1];c.fillRect(X0*T,Y0*T,N*T,NY*T);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  for(const[lx,ly,lw]of L.lands){const q=rng(lx*29+ly*3);for(let i=1.2+q();i<lw-1.2;i+=1.7+q()*2.6){const x=(lx+i)*T;if(x>(X0-2)*T&&x<(X0+N+2)*T)decor(c,p.tree,x,ly*T,rng(lx*13+i*11|0),p)}}
  // tapered undersides
  for(let x=X0-1;x<=X0+N;x++)for(let y=Math.max(1,Y0-1);y<Y1;y++)if(w.tower!==1&&sol(x,y)&&sol(x,y-1)&&!sol(x,y+1)&&y<H-1&&tile(L,x,y+1)==='.'){const h=24+rng(x*7+y)()*44;path(c,p.dirt2,q=>{q.moveTo(x*T-3,(y+1)*T-2);q.quadraticCurveTo(x*T+8,(y+1)*T+h,x*T+26,(y+1)*T+h);q.quadraticCurveTo(x*T+44,(y+1)*T+h*.8,(x+1)*T+3,(y+1)*T-2)})}
  for(let y=Math.max(0,Y0-1);y<Y1;y++)for(let x=X0;x<X0+N;x++)if(sol(x,y)){const px=x*T,py=y*T,q=rng(x*53+y*97);c.fillStyle=p.dirt;c.fillRect(px-.5,py-.5,T+1,T+1);
      let dep=0;while(dep<5&&sol(x,y-dep-1))dep++;c.globalAlpha=Math.min(.75,dep*.17);c.fillStyle=p.dirt2;c.fillRect(px-.5,py-.5,T+1,T+1);c.globalAlpha=1;
      c.globalAlpha=.35;path(c,q()<.5?p.dirt2:mixc(p.dirt,'#ffffff',.3),oval(px+10+q()*28,py+12+q()*26,6+q()*8,4+q()*4,q()));c.globalAlpha=1;
      if(q()<.3){const a=px+8+q()*26,b=py+10+q()*24;path(c,mixc(p.dirt2,INK,.25),k=>{k.moveTo(a,b);k.lineTo(a+9,b-4);k.lineTo(a+13,b+4);k.lineTo(a+4,b+8);k.closePath()});line(c,mixc(p.dirt,'#ffffff',.35),1.6,a+1,b,a+9,b-3)}if(!sol(x,y-1)){const g=c.createLinearGradient(0,py+10,0,py+34);g.addColorStop(0,'rgba(24,12,56,.4)');g.addColorStop(1,'rgba(24,12,56,0)');c.fillStyle=g;c.fillRect(px,py+10,T,24)}if(!sol(x-1,y)){c.fillStyle='rgba(255,255,255,.2)';c.fillRect(px,py,5,T)}if(!sol(x+1,y)){c.fillStyle='rgba(30,16,60,.22)';c.fillRect(px+T-7,py,7,T)}}
  for(let y=Math.max(0,Y0-1);y<Y1;y++)for(let x=X0-1;x<=X0+N;x++){if(!sol(x,y)||sol(x,y-1)||y===0)continue;const px=x*T,py=y*T,ice=tile(L,x,y)==='i',a=ice?'#dff2ff':p.top,b=ice?'#8fbdf0':p.top2,l=!sol(x-1,y),e=!sol(x+1,y);
      path(c,b,q=>{q.moveTo(px-(l?5:0),py+4);q.lineTo(px+T+(e?5:0),py+4);q.lineTo(px+T+(e?4:0),py+15);for(let i=3;i>=0;i--)q.quadraticCurveTo(px+i*16+8,py+15+((x*5+i*3)%4)*3+8,px+i*16-(i?0:l?4:0),py+15);q.closePath()});
      path(c,a,q=>q.roundRect(px-(l?6:1),py-3,T+(l?6:1)+(e?6:1),14,[l?8:0,e?8:0,e?6:0,l?6:0]));
      line(c,'rgba(255,255,255,.5)',2,px+(l?2:0),py-1.2,px+T-(e?2:0),py-1.2);
      if(ice)line(c,'#fff',3,px+8,py+2,px+26,py+2);else if(p.tree!=='mast'&&p.tree!=='palace')for(let i=0;i<3;i++){const gx=px+6+i*15+(x*7%6);path(c,a,poly(gx-3,py-1,gx+((x+i)%3-1)*3,py-10-(x*i%4),gx+4,py-1))}
      else line(c,b,2,px+24,py-1,px+24,py+9)}
  for(let y=Math.max(0,Y0-1);y<Y1;y++)for(let x=X0;x<X0+N;x++){const q=tile(L,x,y),px=x*T,py=y*T;
      if(q==='='){path(c,INK,rr(px-1,py-1,T+2,14,3));path(c,mixc(p.acc,'#8a4b33',.25),rr(px,py,T,8,3));line(c,'rgba(255,255,255,.5)',2,px+4,py+2.5,px+T-4,py+2.5);if(tile(L,x-1,y)!=='='||tile(L,x+1,y)!=='=')line(c,INK,3,px+24,py+13,px+24+(tile(L,x-1,y)!=='='?14:-14),py+30)}
      if(q==='^')for(let i=0;i<3;i++)path(c,'#f4f0ff',poly(px+i*16+1,py+T,px+i*16+8,py+14,px+i*16+15,py+T),INK,2)}
  c.restore()}
function drawTile(c,q,x,y,t,L){const px=x*T,py=y*T;
  if(q==='C'){const j=L.cr&&L.cr[y*L.w+x];const s=j?Math.sin(t*1.7)*2:0;path(c,'#f0dcae',p=>{p.moveTo(px+s,py);p.lineTo(px+T+s,py);p.lineTo(px+T-6+s,py+15);p.lineTo(px+30+s,py+11);p.lineTo(px+16+s,py+18);p.lineTo(px+5+s,py+12);p.closePath()},INK,2.2);line(c,'#b58a55',2,px+18+s,py+2,px+24+s,py+10)}
  else if(q==='B'){for(let i=0;i<3;i++){path(c,i%2?'#7fc24b':'#93d35a',rr(px+i*16,py-1,15,T+2,3),INK,2);line(c,'#4c8a33',2.5,px+i*16+1,py+16+i*9,px+i*16+14,py+16+i*9)}if(tile(L,x,y-1)!=='B'||tile(L,x,y+1)!=='B')line(c,'#d8432f',6,px,py+(tile(L,x,y-1)!=='B'?26:22),px+T,py+(tile(L,x,y-1)!=='B'?26:22))}
  else if(q==='R'){path(c,'#a99a9c',p=>{p.moveTo(px+3,py+16);p.quadraticCurveTo(px+8,py,px+26,py+1);p.quadraticCurveTo(px+46,py+2,px+46,py+22);p.quadraticCurveTo(px+48,py+46,px+30,py+47);p.quadraticCurveTo(px+2,py+48,px+3,py+16)},INK,2.8);line(c,INK,2.2,px+18,py+10,px+26,py+22,px+19,py+34);path(c,'rgba(255,255,255,.35)',oval(px+15,py+14,6,3,-.7))}
  else if(q==='I'){for(const o of[12,36]){path(c,null,oval(px+o,py+12,7,11),INK,7);path(c,null,oval(px+o,py+36,7,11),INK,7);path(c,null,oval(px+o,py+12,7,11),'#b9c3d8',3.6);path(c,null,oval(px+o,py+36,7,11),'#8f9ab5',3.6)}}
  else if(q==='S'||q==='W'){const g=q==='W';c.globalAlpha=.72+.15*Math.sin(t*.06+y);c.fillStyle=g?'#c0283c':'#7b62e0';c.fillRect(px,py,T,T);c.globalAlpha=.85;for(let i=0;i<2;i++){const oy=((t*.7+i*24)%T);line(c,g?'#ffcf5a':'#d5c8ff',3,px+4,py+oy,px+16,py+oy-6<py?py:py+oy-6,px+30,py+oy,px+44,py+oy-6<py?py:py+oy-6)}c.globalAlpha=1}
  else if(q==='G'||q==='L'||q==='X'){path(c,q==='G'?'#3d6f8f':q==='L'?'#a5452f':'#5b3f76',rr(px+3,py,T-6,T,0),INK,2.5);line(c,'rgba(255,255,255,.3)',3,px+10,py+3,px+10,py+T-3);line(c,'#ffcf5a',5,px+3,py+24,px+T-3,py+24);if(q==='L'&&tile(L,x,y-1)==='L'&&tile(L,x,y+1)==='L'){path(c,'#ffcf5a',oval(px+24,py+22,13),INK,2.5);path(c,INK,p=>{p.arc(px+24,py+18,4,0,TAU);p.rect(px+22,py+19,4,10)})}}
  else if(q==='m'){path(c,'#c8402f',rr(px+2,py+8,T-4,T-8,8),INK,2.8);path(c,'#fff1cf',oval(px+24,py+8,22,8),INK,2.5);path(c,'#e8a23c',oval(px+24,py+8,8,3));for(const o of[9,24,39])path(c,'#ffcf5a',oval(px+o,py+26,3),INK,1.3)}
  else if(q==='u'){c.globalAlpha=.16;c.fillStyle='#fff';c.fillRect(px,py,T,T);c.globalAlpha=.8;const o=(t*3+x*31)%T;line(c,'#fff',2.5,px+12,py+T-o,px+12,py+T-o-13);line(c,'#fff',2,px+34,py+((T*1.5-o)%T)+4,px+34,py+((T*1.5-o)%T)-8);c.globalAlpha=1}
  else if(q==='V'){c.fillStyle='#ff6a2c';c.fillRect(px-.5,py+14,T+1,T-13);path(c,'#ffd23f',p=>{p.moveTo(px-.5,py+22);for(let i=0;i<=6;i++)p.lineTo(px+i*8,py+12+Math.sin(t*.07+(px+i*8)*.05)*4);p.lineTo(px+T+.5,py+22);p.closePath()});path(c,'#ffb02e',oval(px+14+(x*13%20),py+34,6,3))}}

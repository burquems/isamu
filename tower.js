// The Emperor's Tower: four floors climbed from the bottom up, then the rooftop. Each floor is a stack of chambers.
// chamber(height, exit column, lock, contents). Locks: 'foes' beat everyone, 'gongs' ring them all, or a tile to cut.
const FLOORH=[62,66,64,66];
WORLDS.push(
{name:'The Garden Floor',tower:1,H:78,bossName:'General Tusk, unchained',bossSub:'He remembers you',need:2,
 pal:{sky:['#7fd0c0','#f6f3c4'],far:'#a5dcb4',mid:'#5fb58a',top:'#7cc24a',top2:'#4f8f34',dirt:'#8a5f4c',dirt2:'#5c3a38',acc:'#d8432f',tree:'bamboo'},
 build(b){b.tower(26);
  b.chamber(15,22,'foes',b=>{b.plat(1,4,5).plat(9,7,6).plat(18,10,5).plat(10,3,4).on(7,'foot').on(14,'foot').on(20,'hop').on(16,'hop').on(11,'archer',{up:7}).on(5,'crow',{up:9})});
  b.chamber(16,2,'gongs',b=>{b.block(20,1,1,1,'m').plat(12,5,5).plat(3,8,5).plat(10,11,5).plat(1,12,4).on(3,'gong',{up:2,id:'t1'}).on(13,'gong',{up:7,id:'t2'}).on(22,'gong',{up:11,id:'t3'}).on(8,'foot').on(5,'glider',{up:10}).on(14,'hop').on(12,'archer',{up:11}).block(23,4,3,1).block(23,8,3,1).block(23,7,1,3,'B').on(24.5,'letter',{up:4})});
  b.chamber(18,22,'foes',b=>{b.on(2,'shrine').block(9,14,1,11).block(14,18,1,14).plat(10,12,3).plat(4,4,4).plat(1,8,4).plat(5,11,4).plat(16,4,4).plat(21,8,5).plat(16,12,4).plat(20,15,2).on(6,'shield').on(18,'hop').on(22,'foot').on(17,'archer',{up:12}).on(22,'archer',{up:8}).on(6,'crow',{up:15}).on(20,'crow',{up:12})});
  b.chamber(14,2,'foes',b=>{b.plat(16,4,5).plat(8,7,5).plat(1,10,5).on(18,'shield').on(12,'hop').on(7,'hop').on(4,'foot').on(9,'ninja').on(17,'archer',{up:4}).on(12,'glider',{up:11})});
  b.top(22)}},
{name:'The Sky Dock',tower:1,H:84,bossName:'Rumble, at full volume',bossSub:'Turn it down? Never',need:4,
 pal:{sky:['#6fb4f2','#ffe3ec'],far:'#c9d8fa',mid:'#a9bdf0',top:'#e0b15e',top2:'#a8743a',dirt:'#6d79b0',dirt2:'#474f86',acc:'#1f6fb2',tree:'mast'},
 build(b){b.tower(26);
  b.chamber(17,22,'foes',b=>{b.block(5,0,16,1,'^').mover(5,3,3,11,230).plat(1,4,3).ring(6,9).ring(13,11).plat(17,9,4).plat(21,12,3).on(2,'top').on(23,'top').on(12,'glider',{up:10}).on(18,'archer',{up:9}).on(8,'crow',{up:13})});
  b.chamber(17,2,'foes',b=>{b.block(12,14,2,14,'u').plat(15,5,4).plat(7,8,4).plat(1,12,4).plat(16,11,5).on(20,'ninja').on(6,'ninja').on(16,'shield').on(17,'archer',{up:11}).on(8,'bomber',{up:8}).on(18,'glider',{up:14}).block(23,8,3,1).block(23,12,3,1).block(23,11,1,3,'R').on(24.5,'letter',{up:8})});
  b.chamber(17,22,'gongs',b=>{b.on(2,'shrine').block(6,0,20,1,'^').plat(1,4,3).ring(8,6).ring(15,8).plat(20,6,4).plat(9,11,4).mover(12,13,3,7,190).plat(21,12,4).on(10,'gong',{up:3,id:'t1'}).on(3,'gong',{up:11,id:'t2'}).on(24,'gong',{up:8,id:'t3'}).on(13,'glider',{up:13}).on(10,'crow',{up:12})});
  b.chamber(17,2,'foes',b=>{b.block(20,13,2,13,'u').plat(12,6,5).plat(4,9,4).plat(14,12,4).plat(1,13,4).on(16,'top').on(8,'top').on(4,'ninja').on(12,'bomber').on(13,'archer',{up:6}).on(8,'glider',{up:12})});
  b.top(22)}},
{name:'The Furnace',tower:1,H:82,bossName:'Mother Cinder, white hot',bossSub:'The chains were her best work',need:5,
 pal:{sky:['#f2785c','#ffd98a'],far:'#e88f62',mid:'#b9503f',top:'#e06a3c',top2:'#a83f2c',dirt:'#5f3a48',dirt2:'#3a2234',acc:'#ffd23f',tree:'chimney'},
 build(b){b.tower(26);
  b.chamber(16,22,'foes',b=>{b.block(7,0,7,1,'V').plat(8,3,1,'C').plat(12,3,1,'C').plat(1,5,4).plat(8,8,4).plat(16,8,4).plat(20,11,5).on(17,'salam').on(22,'mole').on(17,'archer',{up:8}).on(9,'bomber',{up:8}).on(10,'jet',{up:-1}).on(12,'chute',{up:13}).on(4,'mole')});
  b.chamber(17,2,'foes',b=>{b.block(15,15,1,12).block(15,3,1,3,'S').plat(17,5,4).plat(21,9,4).plat(16,12,4).plat(9,5,4).plat(1,8,5).plat(8,11,4).plat(1,13,3).on(19,'salam').on(11,'salam').on(5,'shield').on(3,'archer',{up:8}).on(20,'jet').on(8,'jet',{ph:.5}).on(12,'chute',{up:14}).on(19,'letter',{up:12})});
  b.chamber(17,22,'foes',b=>{b.on(2,'shrine').block(6,0,20,1,'V').plat(6,2,1,'C').plat(9,4,1,'C').plat(12,5,3).plat(17,4,1,'C').plat(20,6,4).plat(13,9,3).plat(5,10,4).plat(18,12,5).on(15,'jet',{up:-1}).on(8,'jet',{up:-1,ph:.5}).on(21,'ninja',{up:6}).on(6,'archer',{up:10}).on(19,'salam',{up:12}).on(11,'crow',{up:13})});
  b.chamber(15,2,'foes',b=>{b.block(10,13,1,10).block(10,3,1,3,'R').plat(14,5,5).plat(20,8,4).plat(12,10,4).plat(5,5,4).plat(1,9,4).on(18,'shield').on(14,'mole').on(6,'salam').on(3,'mole').on(15,'bomber',{up:5}).on(20,'jet').on(5,'chute',{up:12}).on(17,'chute',{up:12})});
  b.top(22)}},
{name:'The Frozen Court',tower:1,H:84,ice:true,bossName:'Yukari, under a full moon',bossSub:'She gave it back. He took it again',need:6,
 pal:{sky:['#5468b8','#d9c6f0'],far:'#8f9bdc',mid:'#6b7cc4',top:'#eef6ff',top2:'#a9c8ee',dirt:'#5d5f9e',dirt2:'#3a3b72',acc:'#ff8fa8',tree:'snow'},
 build(b){b.tower(26);
  b.chamber(17,22,'foes',b=>{b.plat(2,4,4).plat(9,7,4).ring(16,11).plat(19,12,5).plat(17,4,4).on(10,'yuki').on(20,'yuki').on(15,'ninja').on(18,'archer',{up:4}).on(10,'archer',{up:7}).on(6,'glider',{up:12})});
  b.chamber(17,2,'gongs',b=>{b.block(13,15,1,11).block(13,4,1,4,'I').plat(17,5,4).plat(21,9,4).plat(15,12,4).plat(7,5,4).plat(1,9,5).plat(8,12,4).on(23,'gong',{up:3,id:'t1'}).on(16,'gong',{up:9,id:'t2'}).on(3,'gong',{up:11,id:'t3'}).on(11,'gong',{up:8,id:'t4'}).on(18,'ninja').on(6,'yuki').on(9,'shield').on(8,'crow',{up:14})});
  b.chamber(17,22,'foes',b=>{b.on(2,'shrine').block(7,0,12,1,'^').ring(10,6).block(20,17,1,13).block(20,4,1,4,'S').plat(1,5,3).plat(5,9,4).plat(12,11,4).plat(21,5,4).plat(21,9,4).plat(21,13,4).on(23,'yuki').on(22,'ninja',{up:5}).on(13,'yuki',{up:11}).on(6,'archer',{up:9}).on(9,'glider',{up:14}).plat(16,13,4).on(18,'letter',{up:13})});
  b.chamber(17,2,'foes',b=>{b.plat(18,5,5).plat(10,8,5).plat(18,11,4).plat(2,11,5).plat(3,5,4).on(20,'shield').on(14,'top').on(8,'ninja').on(4,'yuki').on(12,'salam').on(11,'yuki',{up:8}).on(19,'archer',{up:11}).on(8,'crow',{up:14})});
  b.top(22)}},
{name:'The Rooftop',tower:2,bossName:'Kurogane, Crowned in Wind',bossSub:'All eight winds, one last storm',need:6,
 pal:{sky:['#2b2358','#ff9d6b'],far:'#6b4a8a',mid:'#4a3270',top:'#c9a24a',top2:'#8e6a2c',dirt:'#4d2f52',dirt2:'#2e1c3a',acc:'#ffcf5a',tree:'palace'},
 build(b){b.land(12).on(4,'shrine').on(8,'sign',{t:'The last letter said to finish it. So finish it.'});b.gap(14).ring(4,4).ring(10,6).land(8,-2).on(4,'ninja').on(6,'shield');b.land(7,-5).on(4,'archer');b.gap(9).plat(4,1,1,'C').land(8,4).on(3,'yuki').on(5,'ninja');b.arena(26)}}
);
const LETTERS=[
 'If you are reading this, the headband led you well. I am sorry I left without a word. I came here to loosen the winds from the inside. Mind the pig.',
 'Did you know Kurogane was a kite maker? The finest in eight lands. Then one storm broke every kite he owned, and he swore the wind would never be free to break anything again.',
 'The chains are heaviest near the top. So am I, these days. Keep climbing. You always were better at that than at sweeping.',
 'The last stair opens onto the roof. I have loosened what I could. Finish it, and then come and find me. I will put the kettle on.'];
// Rematches start angry (ex). The rooftop Emperor has a storm of his own (final).
const TBOSS=[{k:'boar',w:120,h:100,hp:260,ex:1},{k:'drum',w:64,h:100,hp:300,fly:1,ex:1},{k:'forge',w:60,h:126,hp:350,ex:1},{k:'fox',w:44,h:96,hp:390,ex:1},{k:'emperor',w:52,h:128,hp:850,final:1}];
BSPEC[7]={k:'tetsu',w:62,h:122,hp:300,shield:3};
BAI.tetsu=function*(b){let n=0;yield*wait(b,30);for(;;){const r=n++%4;look(b);
   if(b.broke){b.broke=0;G.shake=16;yield*stunned(b,110);b.arm=null;continue}
   if(r===0){yield*tele(b,30);b.arm=0;for(let i=0;i<(low(b)?46:34);i++){b.x+=b.face*(low(b)?10:8);if(G.t%4===0)G.dust(cx(b),b.floor,1);if(b.x<=b.x0||b.x+b.w>=b.x1){clampB(b);G.shake=12;Snd.fx('boom');break}yield}b.arm=null;yield*wait(b,46)}
   else if(r===1){yield*walkTo(b,150,3.4,80);yield*tele(b,20);for(let k=0;k<(low(b)?3:2);k++){look(b);b.arm=-2.4;yield*wait(b,13);b.arm=.8;slash(b,164,112,3);Snd.fx('heavy');G.shake=6;yield*wait(b,17)}b.arm=null;yield*wait(b,44)}
   else if(r===2){yield*tele(b,22);yield*leap(b,px(),18);G.shake=18;Snd.fx('boom');wave(b,1,7);wave(b,-1,7);if(low(b)){yield*wait(b,20);for(const d of[-1,1]){column(cx(b)+d*150,28,{k:'chain',w:54});column(cx(b)+d*300,40,{k:'chain',w:54})}}yield*wait(b,56)}
   else if(b.shield>0){yield*tele(b,24);b.away=1;const s={x:cx(b)+b.face*40,y:b.floor-52};G.shots.push({x:s.x,y:s.y,vx:b.face*11,vy:0,g:0,ax:-b.face*.16,r:24,life:130,k:'disc',dmg:3,pierce:1});Snd.fx('swing');yield*wait(b,130/(b.tempo||1));b.away=0;Snd.fx('clink')}
   else{yield*tele(b,14);for(let k=0;k<(low(b)?4:3);k++){look(b);b.arm=-2;yield*wait(b,9);b.arm=.7;shot(cx(b)+b.face*50,b.floor-(k%2?84:28),b.face*9.5,0,{k:'cres',r:22,life:130,pierce:1,dmg:3});Snd.fx('heavy');yield*wait(b,20)}b.arm=null;yield*wait(b,34)}}};
BOSS.tetsu=function(c,b,t){const up=b.shield>0&&!b.away;fig(c,{s:2.3,t,run:t*.24,moving:Math.abs(b.vx)>.5,air:b.air,angry:true,body:'#39436f',trim:'#ffcf5a',skin:'#e9c9a4',leg:'#232a4a',foot:'#ffcf5a',wide:15,robe:2,arm:b.arm==null?.2:b.arm,
  weapon:k=>{line(k,INK,6,-20,0,44,0);line(k,'#8c1d2f',3.2,-20,0,44,0);path(k,'#e6ecf7',p=>{p.moveTo(40,-3);p.quadraticCurveTo(50,-20,64,-16);p.quadraticCurveTo(56,-4,60,8);p.quadraticCurveTo(48,8,40,3);p.closePath()},INK,2);path(k,'#d8432f',oval(39,0,4),INK,1.4)},
  hat:k=>{path(k,'#232a4a',p=>{p.arc(0,-1,14.5,Math.PI,0);p.quadraticCurveTo(0,-7,-14.5,-1)},INK,2.2);path(k,'#c9d2e6',p=>{p.moveTo(-3,-15);p.quadraticCurveTo(0,-34,4,-15);p.closePath()},INK,1.8);for(const s of[-1,1])path(k,'#ffcf5a',p=>{p.moveTo(s*7,-13);p.quadraticCurveTo(s*17,-18,s*20,-30);p.quadraticCurveTo(s*24,-14,s*12,-7);p.closePath()},INK,1.6);path(k,'#7a4a3a',p=>{p.moveTo(-1,6);p.quadraticCurveTo(6,3,12,6);p.quadraticCurveTo(6,16,-1,6)},INK,1.3)},
  front:k=>{if(!up)return;const cr=b.shield;path(k,'#7a1f33',p=>{p.moveTo(10,-45);p.lineTo(27,-45);p.lineTo(27,-10);p.quadraticCurveTo(18,2,10,-10);p.closePath()},INK,2.6);path(k,null,p=>{p.moveTo(13,-41);p.lineTo(24,-41);p.lineTo(24,-12);p.quadraticCurveTo(18,-4,13,-12);p.closePath()},'#ffcf5a',1.8);path(k,'#ffcf5a',oval(18.5,-27,5),INK,1.6);if(cr<3)line(k,INK,1.8,12,-38,18,-32,14,-27);if(cr<2)line(k,INK,1.8,25,-20,19,-15,23,-9)}})};
const addStorm=BAI.emperor;
BAI.emperor=function*(b){if(!b.final){yield*addStorm(b);return}const base=addStorm(b);let n=0,turn=0;for(;;){
   // borrow his old moves, and break in with the storm whenever he has just landed a full attack
   for(let i=0;i<(b.enr?430:620);i++){base.next();yield}
   while(b.air||b.ward||b.vx){base.next();yield}
   b.arm=null;const mid=(b.x0+b.x1)/2,r=turn++%3;
   if(r===0){yield*leap(b,mid,17);b.arm=-1.6;G.toast('The storm sweeps in. Keep moving!',110);Snd.fx('gong');const N=11,s=(b.x1-b.x0)/N,d=px()<mid?1:-1;for(let k=0;k<2;k++){for(let i=0;i<N;i++){const q=(d>0)===(k===0)?i:N-1-i;column(b.x0+(q+.5)*s,34,{k:'gust',w:s-4,on:14});yield*wait(b,9)}yield*wait(b,30)}b.arm=null}
   else if(r===1){for(let k=0;k<(b.enr?4:3);k++){look(b);const d=b.face;yield*tele(b,14);Snd.fx('dash');for(let i=0;i<30;i++){b.x+=d*17;if(i%3===0)G.ghost(b);if(b.x<=b.x0||b.x+b.w>=b.x1){clampB(b);break}yield}look(b);b.arm=.7;slash(b,130,105,3);Snd.fx('heavy');yield*wait(b,14);b.arm=null}yield*wait(b,30)}
   else{yield*leap(b,mid,17);yield*tele(b,24);for(let k=0;k<(b.enr?5:4);k++){for(let i=0;i<10;i++){const a=i/10*TAU+k*.31;shot(cx(b),b.y+50,Math.cos(a)*4.6,Math.sin(a)*4.6,{k:'orb',life:200})}Snd.fx('zap');yield*wait(b,26)}yield*wait(b,30)}
   // the storm costs him his breath: the best moment to close in with a sword
   if(turn<3)G.toast('He is out of breath. Strike now!',90);Snd.fx('get');yield*stunned(b,b.enr?84:100)}};

function drawTower(c,W,ox,oy,VW,VH,t){const p=W.pal,a=mixc(p.dirt2,'#241c44',.4),b=mixc(p.dirt,'#2c2450',.35);c.fillStyle=a;c.fillRect(0,0,VW,VH);
  const px=ox*.55,py=oy*.55,w=430,h=400;for(let j=Math.floor(py/h)-1;j*h<py+VH+h;j++)for(let i=Math.floor(px/w)-1;i*w<px+VW+w;i++){const x=i*w-px+w/2+(j%2?w/2:0),y=j*h-py+h/2;c.save();c.beginPath();c.arc(x,y,104,0,TAU);c.clip();const g=c.createLinearGradient(0,y-104,0,y+104);g.addColorStop(0,p.sky[0]);g.addColorStop(1,p.sky[1]);c.fillStyle=g;c.fillRect(x-110,y-110,220,220);cloud(c,x-150+((t*.2+i*90+j*140)%320),y+44,.75,'#ffffff',mixc(p.sky[0],'#ffffff',.5));cloud(c,x-170+((t*.13+i*150+j*60)%360),y-22,.5,'#ffffff');c.restore();
    path(c,null,oval(x,y,106),INK,16);path(c,null,oval(x,y,106),b,9);line(c,INK,9,x-104,y,x+104,y);line(c,b,4.5,x-104,y,x+104,y);line(c,INK,9,x,y-104,x,y+104);line(c,b,4.5,x,y-104,x,y+104)}
  for(let i=Math.floor(px/w)-1;i*w<px+VW+w;i++){const x=i*w-px;c.fillStyle=mixc(a,'#000000',.22);c.fillRect(x-17,0,34,VH);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x-17,0,7,VH);c.fillStyle='rgba(0,0,0,.16)';for(let y=-((py)%90);y<VH;y+=90)c.fillRect(x-17,y,34,3)}}
function drawKeep(c,un,t){path(c,'#371c32',k=>{k.moveTo(-40,2);k.quadraticCurveTo(-30,26,-10,34);k.quadraticCurveTo(0,62,8,36);k.quadraticCurveTo(34,26,40,2);k.closePath()},INK,2.8);path(c,'#8e6a2c',k=>k.ellipse(0,2,42,11,0,0,TAU),INK,2.8);for(let i=0;i<5;i++){const w=26-i*3.4,y=-i*24;path(c,i%2?'#e9cfae':'#f2d9b8',rr(-w*.72,y-22,w*1.44,24,1),INK,2);path(c,un?'#ffd23f':'#5a4a6a',rr(-4,y-16,8,11,2),INK,1.4);path(c,'#7a1f33',k=>{k.moveTo(-w-6,y-18);k.quadraticCurveTo(-w*.5,y-22,-w*.45,y-28);k.lineTo(w*.45,y-28);k.quadraticCurveTo(w*.5,y-22,w+6,y-18);k.closePath()},INK,2)}line(c,INK,3,0,-122,0,-142);const f=Math.sin(t*.08)*3;path(c,'#241a3c',poly(0,-142,20,-137+f,0,-130),INK,1.6)}

// ---- reasons to come back ----
WORLDS.push({name:'Trial of Masters',tower:3,rush:1,bossName:'',bossSub:'',need:0,pal:WORLDS[0].pal,build(b){b.land(3);b.arena(24);b.ents=b.ents.filter(e=>e.k!=='shrine');b.plat(8,7,6).ring(3,6).ring(18,6)}});
// Every guardian and boss in order, one life, a breath between fights. hp climbs so a full-strength hero has to work.
const RUSH=[...[0,1,2,3,4,5,6,7].flatMap(i=>[{...MSPEC[i],land:i},{...BSPEC[i],name:WORLDS[i].bossName,sub:WORLDS[i].bossSub,land:i}]),{k:'emperor',w:52,h:128,name:'Emperor Kurogane',sub:'For old times\' sake',land:12}].map((s,n)=>({...s,hp:n===16?420:120+n*13}));
// Medal times in seconds: gold, silver, bronze
const MEDALS=[[215,300,430],[215,300,430],[215,300,430],[225,315,450],[235,330,470],[250,350,500],[260,360,520],[270,380,540],[170,250,380],[170,250,380],[180,260,390],[190,270,400],[110,160,240],[330,460,680]];
const MED=[['Gold','#ffcf3f','#c98a1c'],['Silver','#dfe6f2','#98a4bd'],['Bronze','#e29a5c','#a55f2c']];
const medalOf=(i,f)=>f==null?-1:MEDALS[i].findIndex(s=>f<=s*60);
const tm=f=>{const s=f/60;return (s/60|0)+':'+(s%60).toFixed(1).padStart(4,'0')};
function medalArt(c,x,y,m,s=1){c.save();c.translate(x,y);c.scale(s,s);path(c,'#d8432f',poly(-8,-6,-12,-22,-2,-22,0,-8),INK,1.8);path(c,'#3a61d6',poly(8,-6,12,-22,2,-22,0,-8),INK,1.8);path(c,MED[m][1],oval(0,0,11),INK,2.2);path(c,null,oval(0,0,7),MED[m][2],2);c.restore()}
// New Game Plus: who may stand in for whom
const PLUSG=['foot','archer','shield','bomber','ninja','hop','top','salam','yuki','mole'],PLUSA=['crow','glider'];

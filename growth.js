// Everything Isamu can grow into: swords, skills, goods, outfits. Tables here, screens in main.js.
const SWORDS=[ // name, damage per forge level, frames per swing, reach, feel
  {n:'Short sword',k:'wak',d:[1,1.7,2.5,3.5],cd:14,r:56,t:'Light and very quick.'},
  {n:'Katana',k:'katana',d:[2,2.9,3.9,5.1],cd:15,r:74,t:'Fast, with good reach.'},
  {n:'Odachi',k:'odachi',d:[3.6,4.9,6.4,8.2],cd:21,r:94,t:'Slow, long and heavy.'},
  {n:'Wind Blade',k:'wind',d:[5,6.1,7.4,8.9],cd:18,r:98,t:'Balanced, and the strongest of all.'}];
const forgeCost=(i,l)=>[[40,80,140],[60,120,200],[90,170,280],[120,220,360]][i][l];
const xpNeed=l=>30+l*22;
const XP={foot:4,archer:4,crow:3,shield:7,bomber:6,ninja:8};
const TREE=[
 ['Blade',[['spin','Spinning slash',1,'On the ground, hold down and strike to hit both sides.'],['fin','Third cut',1,'Every third cut in a row lands much harder.'],['quick','Quick charge',2,'Heavy cuts charge in almost half the time. Needs the Odachi.'],['drain','Second breath',2,'Every 12 foes you defeat light a lantern again.']]],
 ['Bow',[['charge','Charged arrow',1,'Keep the bow drawn until it flashes. The arrow hits hard and flies through foes.'],['light','True flight',1,'Arrows fly faster and hardly drop.'],['burst','Burst arrow',2,'Charged arrows explode where they land.'],['hunter','Hunter\'s calm',2,'Defeat a foe with an arrow to get the spirit back.']]],
 ['Shadow',[['parry','Parry',1,'Strike at the very moment a blow lands to turn it aside and stun the foe.'],['heart','Strong heart',1,'One more life lantern.'],['well','Deep well',2,'Three more points of spirit.'],['strike','Shadow strike',2,'Shadow step cuts every foe you pass through.']]]];
const SKILLS=TREE.flatMap(b=>b[1].map(s=>s[0]));
const GOODS=[ // id, name, text, cost, most you can hold
  ['rice','Rice ball','Lights three lanterns when eaten.',30,3],['tal','Paper talisman','When your last lantern goes out, it lights them all again. Works once. You can switch it off.',90,1],
  ['armor','Lacquered armor','Every enemy hit hurts less, for good.',180,1],['cord','Silk cord','Spirit returns twice as fast, for good.',140,1],['bento','Bento box','Carry up to 5 rice balls.',110,1],
  ['magnet','Lodestone charm','Coins nearby fly to you.',100,1],['compass','Secret compass','Points to secrets you have not found.',150,1],['thorn','Thorn charm','Foes that bump into you get hurt too.',160,1],['oil','Lantern oil','One more life lantern, for good.',260,1]];
const CHARMS=['bento','magnet','compass','thorn','oil'];
const FITS=[['Temple blue',0,'#3a61d6','#6f95f5','#263c94','#1d2657'],['Forest green',50,'#2f8f55','#6cc98a','#1c5f38','#143a26'],['Ember red',50,'#c23b34','#f0766a','#85232a','#45161f'],['Plum',70,'#8347bd','#b885ea','#562b85','#321a50'],['Snow white',90,'#e4ebf7','#ffffff','#a3b3d4','#4a5a86'],['Night black',110,'#3a3c50','#6d7192','#232433','#14141f'],['Sunset orange',110,'#ee8130','#ffb873','#b0531c','#5e2a14'],['Bubblegum',130,'#f277b2','#ffb2d6','#b9447f','#6b2450'],['Champion gold',350,'#e9b32e','#ffe58a','#a87514','#5c3d0c'],['Shadow',-1,'#5b2f8f','#a06bea','#331a57','#1a0d30','Win the Trial of Masters'],['Starlight',-1,'#2fb7b0','#b4fff0','#1b6f8a','#1b2a63','Finish New Game Plus']];
const BANDS=[['Red',0,'#f0452c','#ff8a6a'],['Sky',30,'#35a7f0','#9fd8ff'],['Leaf',30,'#45b84e','#a2ea9a'],['Sun',30,'#ffc531','#fff0a5'],['Violet',40,'#9b5cf0','#d3b3ff'],['White',40,'#f7f8ff','#ffffff'],['Midnight',40,'#2a2c4a','#6e73a8'],['Rainbow',250,'',''],['Master\'s',-1,'#ffe9b0','#ffffff','Earn eight gold medals']];
const bandCol=(i,t)=>{const b=BANDS[i]||BANDS[0];return b[2]?[b[2],b[3]]:[`hsl(${t*2.4%360|0} 88% 56%)`,`hsl(${t*2.4%360|0} 95% 80%)`]};
function icon2(c,k){
  if(k==='tal'){path(c,'#fff3d2',rr(-9,-15,18,30,1),INK,2.2);path(c,null,p=>p.arc(0,-5,5,.4,5.6),'#d8432f',2.4);path(c,'#d8432f',oval(0,-5,1.6));for(const y of[4,8,12])line(c,'#d8432f',2,-5,y,y===8?2:5,y)}
  else if(k==='bento'){path(c,'#a5342b',rr(-15,-6,30,17,3),INK,2.2);path(c,'#d8432f',rr(-16,-12,32,8,3),INK,2.2);line(c,'#ffcf5a',3,0,-12,0,11);line(c,'#ffcf5a',2.4,-6,-16,0,-12,6,-16)}
  else if(k==='magnet'){path(c,null,p=>{p.moveTo(-9,10);p.lineTo(-9,-2);p.arc(0,-2,9,Math.PI,0);p.lineTo(9,10)},INK,11);path(c,null,p=>{p.moveTo(-9,10);p.lineTo(-9,-2);p.arc(0,-2,9,Math.PI,0);p.lineTo(9,10)},'#d8432f',6.5);for(const x of[-9,9])line(c,'#fff',6.5,x,8,x,11)}
  else if(k==='compass'){path(c,'#ffcf5a',oval(0,0,15),INK,2.2);path(c,'#fff',oval(0,0,11),INK,1.6);path(c,'#d8432f',poly(-3,1,6,-8,2,4),INK,1.2);path(c,'#24305e',poly(3,-1,-6,8,-2,-4),INK,1.2)}
  else if(k==='thorn'){path(c,'#5aa845',p=>{for(let i=0;i<16;i++){const r=i%2?8:16;p.lineTo(Math.cos(i*TAU/16)*r,Math.sin(i*TAU/16)*r)}p.closePath()},INK,2.2);path(c,'#d6456a',oval(0,0,5),INK,1.8)}
  else if(k==='oil'){path(c,'#c98b4a',p=>{p.moveTo(-10,12);p.quadraticCurveTo(-15,-4,-4,-7);p.lineTo(-4,-14);p.lineTo(4,-14);p.lineTo(4,-7);p.quadraticCurveTo(15,-4,10,12);p.closePath()},INK,2.2);path(c,'#ffd23f',p=>{p.moveTo(0,-4);p.quadraticCurveTo(8,5,0,8);p.quadraticCurveTo(-8,5,0,-4)},INK,1.4)}
  else icon(c,k)}

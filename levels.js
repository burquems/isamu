// The eight lands. Every number is in tiles: land(width, rise), gap(width), on(offset, thing).
const GEAR={
  katana:{name:'Katana',text:'A true blade. Longer reach, double the bite, and it cuts through bamboo walls.'},
  bow:{name:'Longbow',text:'Hold K or C, aim with the arrow keys, and let go to shoot. A quick tap shoots straight ahead. Strike gongs from afar to open gates.'},
  hook:{name:'Grappling hook',text:'Press L or V near a brass ring to zip to it. Chain rings to cross the open sky.'},
  bracelets:{name:'Power bracelets',text:'Your strikes now shatter boulders and break enemy shields.'},
  dbl:{name:'Feather sandals',text:'Jump again in mid-air. High cliffs are within reach now.'},
  dash:{name:'Shadow step',text:'Press Shift to dash. You cannot be hurt mid-dash, and you pass through spirit walls.'},
  odachi:{name:'Odachi',text:'The great sword. Hold attack, then release, for a heavy cut that splits iron chains.'},
  wind:{name:'Wind Blade',text:'The stolen winds, forged into a sword. Heavy cuts now fly across the room and break the Emperor\'s ward.'}
};
const SCROLLS=[
  ['Swift draw','You swing your sword faster.'],['Deep breath','Two more points of spirit.'],['Lucky charm','Coins are worth double.'],
  ['Stone skin','Traps and falls hurt less.'],['Twin arrows','Every shot looses two arrows.'],['Long shadow','Shadow step recovers faster.'],['Second wind','Once per life, survive a killing blow.'],['Blade master','All sword cuts strike harder.']];
const WORLDS=[
{name:'Lantern Meadow',boss:'boar',gear:'katana',bossName:'General Tusk',bossSub:'Warden of the meadow',
 pal:{sky:['#7fd0ee','#fdf0c8'],far:'#a9dbd9',mid:'#7cc4a4',top:'#6cbf4b',top2:'#4c9a3a',dirt:'#b9764a',dirt2:'#8f5236',acc:'#e8482f',tree:'pine'},
 build(b){
  b.land(17).on(4,'sign',{t:'Move with the arrows or A and D. Jump with Space or Z. Hold it to jump higher.'}).coins(10,2,3);
  b.gap(3).land(10).on(3,'sign',{t:'Strike with J or X. Hold up to cut overhead.'}).on(7,'foot');
  b.gap(4).coins(0,3,4,1).land(9,-2).on(6,'foot').coins(2,2,3);
  b.land(5,-2).on(2,'crow',{up:3});
  b.pit(7).plat(3,1,2).coins(3,3,2).land(11,1).on(3,'sign',{t:'In the air, hold down and strike to bounce off enemies and spikes.'}).on(8,'archer');
  b.gap(4).land(5,2).on(3,'foot').land(6,3).on(3,'sign',{t:'Leap between facing walls to climb. Press jump while touching one.'});
  b.shaft(8).land(9).on(2,'shrine').on(6,'foot').coins(3,2,4);
  b.gap(5).coins(0,3,5,1).plat(2,-1,1).land(6,3).on(3,'crow',{up:4});
  b.land(22,3).on(4,'foot').plat(3,2,3).plat(8,4,3).plat(13,6,4).on(15,'key',{up:6}).on(10,'crow',{up:8}).on(17,'archer').on(19,'sign',{t:'This door wants a key. Look up.'}).plat(6,8,3).on(7,'scroll',{up:8,id:0});
  b.gate('L').land(15).on(5,'foot').on(8,'foot').on(12,'chest',{g:'katana'});
  b.gate('B').land(17).on(3,'sign',{t:'Boulders like the one above need more strength than you have. Remember this place.'}).plat(4,3,3).vault(9,5,'R','heart').on(12,'archer');
  b.gap(5).plat(2,1,1,'C').land(7,-1).on(4,'foot');
  b.pit(9).plat(2,1,1,'C').plat(6,2,1,'C').land(8).on(2,'foot').on(6,'crow',{up:3});
  b.gap(4).coins(0,3,4,1).land(17).on(4,'hop').on(9,'hop').on(14,'archer').plat(3,2,3).plat(7,4,3).plat(11,6,3).on(12,'door',{up:6});
  b.pit(8).plat(3,2,2).land(8).on(4,'hop').on(6,'crow',{up:4});b.mid();
  b.gap(4).coins(0,3,4,1).land(13).on(5,'hop').on(9,'foot').plat(3,2,3).plat(7,4,3).coins(7,5,3);
  b.pit(9).plat(2,1,2).plat(6,2,1,'C').land(8,-2).on(5,'archer').on(3,'crow',{up:5});
  b.gap(4).plat(2,0,1,'C').land(5,-2).on(3,'foot');b.shaft(6,4).land(11).on(4,'foot').on(8,'archer').coins(3,2,4);
  b.gap(5).coins(0,3,5,1).land(7,5).on(4,'hop').land(9,3).on(3,'crow',{up:4}).on(6,'foot');
  b.gap(4).land(4,-2).gap(4).coins(0,3,4,1).land(6,2).on(3,'foot');
  b.arena();b.room({type:'waves',waves:[['foot','hop','foot'],['hop','archer','hop']]},b=>{b.floor(20).block(17,3,1,3,'X').block(17,20,1,17);b.floor(5).prize()});
 }},
{name:'Bamboo Heights',boss:'crow',gear:'bow',bossName:'Lady Magpie',bossSub:'Queen of the high perches',
 pal:{sky:['#8fdcc4','#f6f6c4'],far:'#a5dcb4',mid:'#5fb58a',top:'#8ccf3f',top2:'#5d9e2e',dirt:'#a3824a',dirt2:'#765b34',acc:'#d6336c',tree:'bamboo'},
 build(b){
  b.land(14).on(5,'sign',{t:'Spring drums fling you skyward.'}).on(10,'foot');
  b.block(12,1,1,1,'m').land(10,-5).on(4,'crow',{up:3}).on(7,'foot').coins(2,2,4);
  b.gap(4).land(6,2).on(3,'archer').gap(5).plat(2,2,1).land(6,3).on(3,'foot');
  b.shaft(9,3).land(8).on(2,'shrine').on(5,'crow',{up:4});
  b.gap(6).plat(1,-2,1,'C').plat(4,-2,1,'C').land(8,5).on(5,'shield').on(2,'sign',{t:'His shield stops the blade. Bounce on him, or get behind.'});
  b.pit(12).plat(2,1,2).plat(6,3,2).plat(10,1,1).coins(6,5,2).land(16,2).plat(3,2,3).plat(8,4,3).plat(3,6,4).on(4,'key',{up:6}).on(9,'crow',{up:9}).on(6,'foot').on(12,'foot');
  b.gate('L').land(6).shaft(8,3).land(14).on(4,'archer').on(7,'foot').on(11,'chest',{g:'bow'});
  b.land(12,2).on(2,'sign',{t:'That gong is too far for a sword. Loose an arrow.'}).block(8,7,3,1).block(8,6,3,3,'^').block(8,7,3,1).on(9.2,'gong',{up:4,id:'g1'});
  b.block(8,6,3,3,'.');
  b.gate('G','g1').land(9,4).on(5,'shield').ring(6,5);
  b.gap(5).coins(0,3,5,1).land(5,-1).ring(3,6).block(2,-4,1,1).gap(1).ring(2,9).land(12).plat(3,11,4).on(5,'scroll',{up:11,id:1}).on(6,'foot').on(9,'crow',{up:4});
  b.gap(4).land(15).on(4,'hop').on(9,'hop').on(12,'glider',{up:6}).plat(3,2,3).plat(7,4,3).plat(2,6,3).on(3,'door',{up:6}).coins(3,3,3);
  b.pit(9).plat(3,1,1,'C').plat(6,2,1,'C').land(8).on(3,'hop').on(5,'shield');b.mid();
  b.gap(4).land(12).on(5,'archer').on(9,'hop').plat(3,2,3).plat(7,4,3).coins(7,5,3);
  b.gap(4).coins(0,3,4,1).land(6,-2).on(3,'shield').on(2,'glider',{up:6});b.gap(4).land(7,2).on(4,'hop');
  b.pit(8).plat(3,2,1).plat(6,2,1,'C').land(13).plat(1,3,2).vault(4,5,'S','heart').on(8,'archer').on(11,'foot');
  b.shaft(7,3).land(7).on(4,'shield').gap(5).land(8,5).on(3,'crow',{up:3}).on(5,'foot').on(6,'gong',{up:5,id:'g2'});
  b.gate('G','g2');b.arena(24);b.room({type:'gongs',secs:12},b=>{b.floor(24).on(2,'gong',{up:11,id:'r1'}).on(8,'gong',{up:7,id:'r2'}).on(14,'gong',{up:12,id:'r3'}).on(19,'gong',{up:6,id:'r4'}).plat(4,3,3).plat(11,3,3).on(1,'sign',{t:'Strike every gong before the music ends.'}).block(22,3,1,3,'X').block(22,20,1,17);b.floor(5).prize()});
 }},
{name:'Airship Harbor',boss:'cat',gear:'hook',bossName:'Captain Whisker',bossSub:'Admiral of the chained fleet',
 pal:{sky:['#5fb4e8','#ffe3c2'],far:'#a4cfe8',mid:'#e8a87c',top:'#e0b15e',top2:'#b9813a',dirt:'#9c5f3c',dirt2:'#6e3f2b',acc:'#1f6fb2',tree:'mast'},
 build(b){
  b.land(12).on(4,'sign',{t:'Ride the drifting airships. Wait for them, or fall.'}).on(8,'foot');
  b.gap(10).mover(0,0,3,7,260).coins(2,3,6,1).land(7).on(4,'archer');
  b.gap(12).mover(0,1,3,4,220).mover(6,2,3,3,200,.5).on(6,'crow',{up:6}).land(7,-2).on(3,'shield');
  b.land(9,2).on(2,'shrine').on(6,'foot');
  b.pit(12).plat(2,1,1,'C').plat(5,2,1,'C').plat(8,1,1,'C').land(8,-1).on(5,'bomber');
  b.gap(9).mover(0,0,2,7,180).on(5,'crow',{up:4}).land(18,1).mover(2,3,3,9,300).plat(14,6,3).plat(8,8,4).on(9,'key',{up:8}).on(5,'foot').on(9,'foot').on(13,'archer');
  b.gate('L').land(15).on(5,'bomber').on(8,'foot').on(12,'chest',{g:'hook'});
  b.land(6).on(2,'sign',{t:'Brass rings! Face them and press L or V. Then press again for the next.'});
  b.gap(17).ring(3,4).ring(9,4).ring(15,4).coins(3,6,12).land(8).on(5,'foot');
  b.gap(12).ring(4,4).ring(10,6).land(9,-3).on(3,'archer').on(6,'crow',{up:4}).ring(5,5).plat(1,12,3).on(2,'gong',{up:3,id:'g1'});
  b.gate('G','g1').land(14,5).block(6,8,7,1).on(9,'heart',{up:8}).on(6,'shield').on(9,'foot');
  b.gap(11).mover(1,0,2,3,170).ring(9,3).land(6).on(3,'shrine');
  b.gap(14).ring(4,4).ring(10,5).on(7,'glider',{up:7}).land(18).on(6,'top').on(13,'top').plat(3,3,3).ring(8,7).plat(11,7,3).on(12,'door',{up:7});
  b.gap(9).mover(0,0,3,6,200).on(4,'glider',{up:8}).land(6).on(3,'top');b.mid();
  b.gap(13).ring(3,5).ring(9,5).on(7,'glider',{up:8}).coins(4,5,5).land(12).on(5,'top').on(9,'foot');
  b.gap(9).mover(0,0,3,6,190).on(5,'crow',{up:5}).land(7).on(4,'archer');
  b.land(16).plat(2,3,2).vault(6,5,'R','scroll',2).on(8,'bomber').on(12,'foot');
  b.gap(20).ring(3,4).ring(9,2).ring(15,5).on(8,'crow',{up:6}).on(14,'crow',{up:7}).land(6).on(3,'foot');
  b.arena(24);b.plat(8,7,6).ring(3,6).ring(18,6);b.room({type:'run'},b=>{b.pit(28).ring(5,4).ring(11,6).ring(17,4).ring(23,6).coins(4,7,3).coins(16,7,3).on(14,'crow',{up:8});b.floor(6).prize()});
 }},
{name:'Stone Garden',boss:'golem',gear:'bracelets',bossName:'Old Bedrock',bossSub:'The mountain that kneels to no one',
 pal:{sky:['#f0b98d','#fdeec9'],far:'#e3b79a',mid:'#c98b6b',top:'#d9c08a',top2:'#ab8f58',dirt:'#8d7a74',dirt2:'#5f5254',acc:'#2a8f83',tree:'stone'},
 build(b){
  b.land(12).on(8,'foot').gap(6).plat(1,1,1,'C').plat(4,2,1,'C').land(7,-2).on(4,'bomber');
  b.pit(14).plat(2,1,1,'C').plat(6,1,1,'C').plat(10,1,1,'C').on(7,'crow',{up:5}).land(8).on(5,'shield');
  b.gap(14).ring(4,3).ring(10,5).land(8,-3).on(5,'archer').land(8,3).on(2,'shrine').on(5,'foot');
  b.shaft(9,4).land(8).on(4,'bomber').gap(5).land(6,4).on(3,'foot').gap(4).land(20,5).ring(4,8).plat(6,8,3).plat(11,9,4).on(13,'key',{up:9}).on(9,'crow',{up:7}).on(8,'shield').on(14,'foot').on(16,'gong',{up:4,id:'g1'});
  b.gate('G','g1').land(5);b.gate('L').land(15).on(5,'shield').on(8,'bomber').on(12,'chest',{g:'bracelets'});
  b.gate('R').land(10).on(6,'shield').on(3,'sign',{t:'With the bracelets, one blow breaks a shield.'});
  b.pit(16).plat(2,1,1,'C').ring(6,5).plat(11,2,1,'C').plat(14,1,1,'C').land(5).block(2,3,2,3,'R').land(9).on(6,'bomber').on(3,'foot');
  b.gap(5).land(18,-1).plat(2,3,2).vault(6,5,'S','heart').on(5,'archer').on(12,'shield').on(14,'foot');
  b.gate('R').land(9).on(2,'shrine').on(5,'foot');
  b.gap(6).plat(1,1,1,'C').plat(4,1,1,'C').land(18).on(5,'mole').on(11,'mole').on(15,'top').plat(2,3,3).plat(6,6,3).plat(10,8,4).on(12,'door',{up:8});
  b.pit(12).plat(3,2,1,'C').plat(8,2,1,'C').land(9).on(4,'mole').on(6,'shield');b.mid();
  b.gap(5).land(11).on(4,'mole').on(8,'bomber');b.pit(10).plat(3,2,1,'C').plat(7,1,1,'C').land(7).on(4,'shield');
  b.land(3).block(0,9,3,1).on(1,'scroll',{up:9,id:3}).land(6).plat(1,5,3);
  b.gap(18).plat(2,1,1,'C').ring(6,4).ring(12,4).plat(15,0,1,'C').on(9,'crow',{up:6}).land(5).block(1,3,1,3,'R').on(3,'bomber');
  b.shaft(8,3).land(6).on(3,'shield').gap(5).land(6,6).on(3,'foot');b.arena(22);b.room({type:'run'},b=>{b.pit(12).plat(2,1,1,'C').plat(5,2,1,'C').plat(9,2,1,'C');b.floor(10).block(2,3,2,3,'R').block(2,20,2,17).on(6,'mole').on(8,'mole');b.pit(12).plat(2,2,1,'C').plat(6,3,1,'C').plat(10,1,1,'C');b.floor(6).prize()});
 }},
{name:'Cloud Shrine',boss:'drum',gear:'dbl',bossName:'Rumble',bossSub:'The storm drummer',
 pal:{sky:['#8ab6f5','#ffe6ef'],far:'#d8dcf8',mid:'#b9c3f0',top:'#ffffff',top2:'#cfd8f3',dirt:'#aab4e4',dirt2:'#7c86c2',acc:'#f2a541',tree:'sakura'},
 build(b){
  b.land(12).on(5,'sign',{t:'Step into the updrafts. The captured wind still remembers the sky.'}).on(9,'foot');
  b.gap(5).block(1,7,3,12,'u').land(9,-6).on(5,'archer').on(7,'crow',{up:4});
  b.gap(12).block(2,2,2,8,'u').block(8,2,2,8,'u').on(6,'crow',{up:4}).coins(2,5,8).land(7,2).on(4,'ninja');
  b.gap(15).ring(4,4).block(9,3,2,9,'u').on(12,'crow',{up:5}).land(8,2).on(2,'shrine').on(5,'shield');
  b.pit(13).plat(2,1,1,'C').plat(5,2,1,'C').plat(8,3,1,'C').plat(11,1,1,'C').land(6,-1).on(3,'bomber');
  b.gap(4).land(20,3).block(3,11,2,11,'u').plat(6,9,4).plat(13,11,4).on(15,'key',{up:11}).on(11,'crow',{up:12}).on(8,'ninja').on(14,'archer').on(17,'foot');
  b.gate('L').land(15).on(5,'ninja').on(8,'shield').on(12,'chest',{g:'dbl'});
  b.land(4).land(8,-5).on(5,'archer').gap(8).coins(1,4,6,1).land(6).on(3,'ninja');
  b.gap(9).land(5,-2).on(3,'crow',{up:4}).gap(8).plat(4,2,1,'C').land(9,4).on(2,'shrine').on(6,'bomber').on(5,'foot');
  b.gap(10).block(4,2,2,9,'u').on(7,'glider',{up:6}).land(17).on(5,'glider',{up:7}).on(8,'ninja').on(13,'hop').plat(3,5,2).plat(7,9,3).on(8,'door',{up:9});
  b.gap(9).land(7).on(4,'shield').on(5,'glider',{up:6});b.mid();
  b.pit(17).plat(5,2,1,'C').plat(11,2,1,'C').on(8,'crow',{up:6}).land(16).plat(2,5,2).vault(6,7,'I','heart').on(6,'shield').on(12,'ninja');
  b.land(7,-5).on(4,'archer').gap(16).ring(6,5).block(12,3,2,8,'u').on(9,'crow',{up:5}).land(8,3).on(4,'ninja').plat(2,5,2).plat(6,10,2).on(6.5,'scroll',{up:10,id:4});
  b.gap(9).plat(5,1,1,'C').land(6,2).on(3,'shield');b.arena(22);b.room({type:'run'},b=>{b.floor(16).plat(3,5,3).plat(9,9,3).plat(3,13,3).on(10,'crow',{up:6}).on(6,'crow',{up:14}).coins(9,10,3).plat(9,16,6).coins(9,17,3).on(13,'chime',{up:16})});
 }},
{name:'Ember Foundry',boss:'forge',gear:'dash',bossName:'Mother Cinder',bossSub:'She who forged the chains',
 pal:{sky:['#f2785c','#ffd98a'],far:'#e88f62',mid:'#b9503f',top:'#e06a3c',top2:'#a83f2c',dirt:'#6d4049',dirt2:'#46293a',acc:'#ffd23f',tree:'chimney'},
 build(b){
  b.land(12).on(5,'sign',{t:'Flame jets breathe in turns. Count, then go.'}).on(9,'foot');
  b.pit(10,'V').plat(2,1,2).plat(7,2,2).on(5,'jet',{up:-1}).land(10).on(3,'jet').on(6,'jet',{ph:.5}).on(8,'bomber');
  b.pit(12,'V').plat(5,3,2).on(4,'jet',{up:-1}).on(8,'jet',{up:-1,ph:.5}).land(7,-2).on(4,'shield');
  b.land(6,-5).on(3,'archer').gap(15).ring(5,4).ring(11,4).on(8,'crow',{up:7}).land(9,4).on(2,'shrine').on(6,'ninja');
  b.pit(16,'V').mover(0,1,2,6,200).plat(10,3,1,'C').plat(13,2,1,'C').on(9,'jet',{up:-1}).land(6).on(3,'bomber');
  b.shaft(9,4).on(3,'jet',{ph:.3}).land(8).on(4,'ninja').land(20,6).plat(2,5,3).plat(8,8,3).plat(14,11,4).on(16,'key',{up:11}).on(6,'jet').on(10,'jet',{ph:.5}).on(12,'shield').on(16,'archer').on(9,'crow',{up:11});
  b.gate('L').land(15).on(4,'ninja').on(8,'bomber').on(12,'chest',{g:'dash'});
  b.gate('S').land(8).on(5,'shield').on(2,'sign',{t:'A dash carries you across wide gaps too. Jump, then dash.'});
  b.pit(12,'V').on(4,'jet',{up:-1}).on(8,'jet',{up:-1}).land(8).on(3,'ninja').on(6,'archer');
  b.gate('S').land(6).on(3,'jet').pit(18,'V').plat(8,2,1,'C').on(5,'jet',{up:-1}).on(12,'jet',{up:-1,ph:.5}).on(9,'crow',{up:6}).land(9).on(2,'shrine').on(6,'bomber');
  b.pit(14,'V').plat(4,2,1,'C').plat(9,2,1,'C').on(6,'jet',{up:-1}).land(18).on(5,'salam').on(10,'salam').on(15,'mole').plat(3,5,2).plat(8,9,3).on(9,'door',{up:9});
  b.gate('S').land(9).on(5,'salam');b.mid();
  b.land(16).plat(2,5,2).vault(6,7,'I','heart').on(6,'ninja').on(12,'shield').land(6,-5).on(4,'archer');
  b.gap(13).coins(3,4,7,1).land(5,2).block(2,3,1,3,'R').land(6,3).gap(20).ring(7,5).plat(16,1,1,'C').on(10,'crow',{up:7}).plat(10,10,3).on(11,'scroll',{up:10,id:5}).land(8).on(3,'ninja').on(6,'bomber');
  b.gate('S');b.arena(22);b.room({type:'run'},b=>{b.pit(10,'V').on(3,'jet',{up:-1}).on(7,'jet',{up:-1,ph:.5});b.floor(2);b.gate('S');b.floor(5).on(2,'jet');b.pit(14,'V').plat(6,2,1,'C').on(3,'jet',{up:-1,ph:.4}).on(10,'jet',{up:-1});b.floor(2);b.gate('S');b.floor(6).prize()});
 }},
{name:'Moonfrost Peak',boss:'fox',gear:'odachi',bossName:'Yukari',bossSub:'The fox with a borrowed moon',
 pal:{sky:['#5468b8','#d9c6f0'],far:'#8f9bdc',mid:'#6b7cc4',top:'#eef6ff',top2:'#a9c8ee',dirt:'#7183bd',dirt2:'#495892',acc:'#ff8fa8',tree:'snow'},ice:true,
 build(b){
  b.land(14).on(5,'sign',{t:'Ice. Start early, stop earlier.'}).on(10,'foot').gap(5).land(5,-1).gap(6).land(4,-1).on(2,'crow',{up:4});
  b.pit(12).plat(5,2,2).land(7).on(4,'ninja').gap(9).plat(5,1,1,'C').land(5,-2).on(3,'archer');
  b.gap(16).ring(6,4).on(9,'crow',{up:5}).land(9,3).on(2,'shrine').on(6,'shield');
  b.gate('S').land(10).on(4,'ninja').on(7,'bomber').pit(16).plat(7,2,1,'C').on(5,'crow',{up:5}).land(6).on(3,'shield');
  b.land(6,-5).on(3,'archer').gap(10).land(22,6).plat(2,5,2).ring(7,9).plat(12,9,3).plat(17,13,3).on(18,'key',{up:13}).on(12,'crow',{up:13}).on(8,'ninja').on(12,'bomber').on(17,'ninja');
  b.gate('L').land(15).on(4,'ninja').on(8,'shield').on(12,'chest',{g:'odachi'});
  b.gate('I').land(8).on(5,'ninja').on(2,'sign',{t:'Chains hold the peak to the palace. Cut every one.'});
  b.gap(18).ring(8,5).plat(14,1,1,'C').land(5).block(2,3,1,3,'I').land(10).on(4,'bomber').on(7,'archer');
  b.pit(18).plat(5,3,1,'C').plat(12,3,1,'C').on(9,'crow',{up:7}).land(6,-1).on(2,'shrine').on(4,'ninja');
  b.gap(14).ring(6,5).land(18).on(6,'yuki').on(12,'yuki').on(15,'shield').plat(3,5,2).ring(8,9).plat(11,9,3).on(12,'door',{up:9});
  b.pit(10).plat(4,2,1,'C').land(8).on(4,'yuki');b.mid();
  b.shaft(9,4).land(5).on(3,'shield').gap(12).land(18,5).plat(2,5,2).vault(7,8,'I','heart').on(6,'ninja').on(9,'gong',{up:5,id:'g1'}).on(13,'bomber');
  b.gate('G','g1').land(5);b.gate('S').land(8).on(5,'ninja').gap(20).ring(6,3).ring(13,6).plat(10,11,3).on(11,'scroll',{up:11,id:6}).on(12,'crow',{up:9}).land(7).on(4,'archer');
  b.gate('I');b.arena(22);b.room({type:'gongs',secs:14},b=>{b.floor(27).on(1,'sign',{t:'Strike every gong before the music ends.'}).on(2,'gong',{up:9,id:'r1'}).on(7,'gong',{up:14,id:'r2'}).on(13,'gong',{up:6,id:'r3'}).on(18,'gong',{up:13,id:'r4'}).on(22,'gong',{up:8,id:'r5'}).plat(4,4,3).plat(10,4,3).plat(16,4,3).block(25,3,1,3,'X').block(25,20,1,17);b.floor(5).prize()});
 }},
{name:'Palace of Chains',boss:'tetsu',gear:'wind',bossName:'Captain Tetsu',bossSub:'Shield of the Emperor',
 pal:{sky:['#3b2a5c','#f08a6b'],far:'#7a4a7e',mid:'#552f5f',top:'#c9a24a',top2:'#8e6a2c',dirt:'#5a2f45',dirt2:'#371c32',acc:'#ffcf5a',tree:'palace'},
 build(b){
  b.land(12).on(8,'ninja').gate('B').land(8).on(4,'shield').gap(14).ring(6,4).on(9,'crow',{up:7}).land(6).on(3,'archer');
  b.gate('R').land(8).on(5,'ninja').pit(16).plat(5,2,1,'C').plat(11,3,1,'C').on(8,'jet',{up:-1}).land(7,-1).on(4,'bomber');
  b.land(6,-5).on(3,'archer').gap(12).land(8,4).on(2,'shrine').on(5,'ninja');b.gate('S').land(8).on(5,'shield').on(3,'jet');
  b.pit(14,'V').mover(1,1,2,5,170).plat(10,3,1,'C').on(9,'jet',{up:-1}).land(8,2).on(4,'ninja').on(5,'gong',{up:7,id:'g1'});
  b.gate('G','g1').land(6);b.gate('I').land(24).on(4,'ninja').plat(2,5,3).ring(8,9).plat(13,9,3).plat(19,13,3).on(20,'key',{up:13}).on(10,'crow',{up:10}).on(15,'crow',{up:12}).on(9,'shield').on(15,'bomber').on(20,'ninja');
  b.gate('L').land(10).on(2,'shrine').on(6,'ninja').shaft(10,4).on(3,'jet').land(6).on(3,'archer').gap(24).ring(6,4).ring(13,7).plat(19,1,1,'C').on(9,'crow',{up:7}).on(17,'crow',{up:6}).land(8,8).on(4,'shield').on(6,'ninja');
  b.land(17).on(4,'ninja').on(7,'ninja').on(10,'bomber').on(14,'chest',{g:'wind'});
  b.gap(16).ring(7,5).plat(12,1,1,'C').on(9,'glider',{up:7}).land(20).on(4,'salam').on(9,'yuki').on(14,'top').on(17,'mole').plat(2,5,3).plat(7,9,3).on(8,'door',{up:9});
  b.gate('I').land(7).on(4,'yuki');b.mid(23);
  b.gate('S').land(6).on(3,'shrine').pit(20,'V').plat(6,3,1,'C').ring(12,6).plat(17,1,1,'C').on(9,'jet',{up:-1}).on(14,'jet',{up:-1,ph:.5}).land(7).on(4,'shield');
  b.land(18,-5).plat(2,3,2).vault(9,6,'I','heart').on(5,'ninja').on(12,'ninja').on(9,'bomber');
  b.gap(18).ring(8,5).plat(14,0,1,'C').on(9,'crow',{up:8}).land(8,3).on(4,'shield').on(6,'archer').plat(2,5,2).plat(6,10,2).on(6.5,'scroll',{up:10,id:7});
  b.gate('W');b.arena(24);b.room({type:'waves',waves:[['ninja','yuki','salam'],['top','shield','bomber'],['ninja','yuki','ninja','hop']]},b=>{b.floor(24).block(21,3,1,3,'X').block(21,20,1,17);b.floor(5).prize()});
 }}
];
function makeLevel(i){const w=WORLDS[i];setH(w.H||26);const b=new Builder(w.ice);w.build(b);return b.done()}
if(typeof module!=='undefined')module.exports={WORLDS,GEAR,SCROLLS,makeLevel};

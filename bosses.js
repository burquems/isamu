// Boss behaviour as generators: every `yield` is one frame. G is the running game (main.js).
const BSPEC=[
 {k:'boar',w:120,h:100,hp:30},{k:'crow',w:70,h:84,hp:32,fly:1},{k:'cat',w:46,h:112,hp:44},{k:'golem',w:120,h:150,hp:46,armor:3,need:'bracelets'},
 {k:'drum',w:64,h:100,hp:52,fly:1},{k:'forge',w:60,h:126,hp:64},{k:'fox',w:44,h:96,hp:84},{k:'emperor',w:52,h:128,hp:190}];
function makeBoss(i,A,spec){const s=spec||BSPEC[i],b={...s,i,x:(A.x+A.w-6)*T,y:A.y*T-s.h,vx:0,vy:0,face:-1,max:s.hp,t:0,stun:0,flash:0,armor:s.armor||0,arm:null,floor:A.y*T,x0:(A.x+1)*T,x1:(A.x+A.w-1)*T,solidHit:true,ward:0,alpha:1};
  if(s.fly)b.y-=230;b.co=BAI[s.k](b);return b}
const cx=b=>b.x+b.w/2,px=()=>G.P.x+13,low=b=>b.ex||b.hp<b.max/2,clampB=b=>{b.x=Math.max(b.x0,Math.min(b.x1-b.w,b.x))};
const look=b=>{b.face=px()<cx(b)?-1:1};
function*wait(b,n,f){n=Math.max(1,Math.round(n*(b.tempo||1)));for(let i=0;i<n;i++){if(f)f(i);yield}}
function*tele(b,n){Snd.fx('tele');b.warn=n;yield*wait(b,n);b.warn=0}
const shot=(x,y,vx,vy,o={})=>G.shots.push({x,y,vx,vy,g:0,r:9,life:260,k:'orb',dmg:2,...o});
const aimed=(b,x,y,sp,o,off=0)=>{const a=Math.atan2(G.P.y+27-y,px()-x)+off;shot(x,y,Math.cos(a)*sp,Math.sin(a)*sp,o)};
const wave=(b,d,sp=6,o={})=>shot(cx(b)+d*b.w*.4,b.floor-14,d*sp,0,{k:'wave',r:15,life:170,pierce:1,...o});
const column=(x,del,o={})=>G.haz.push({k:'col',x,w:52,del,on:20,t:0,y0:0,y1:G.boss.floor,dmg:2,...o});
function*leap(b,tx,h=15,fn){b.air=true;const T0=2*h/.8;b.vx=(tx-cx(b))/T0;b.vy=-h;do{b.x+=b.vx;b.vy+=.8;b.y+=b.vy;clampB(b);if(fn)fn(b);yield}while(b.y+b.h<b.floor||b.vy<0);b.y=b.floor-b.h;b.vx=0;b.vy=0;b.air=false}
function*walkTo(b,d,sp,max){for(let i=0;i<max&&Math.abs(px()-cx(b))>d;i++){look(b);b.vx=b.face*sp;b.x+=b.vx;clampB(b);yield}b.vx=0}
function*glide(b,x,y,n){const x0=b.x,y0=b.y;for(let i=1;i<=n;i++){const k=.5-.5*Math.cos(Math.PI*i/n);b.x=x0+(x-b.w/2-x0)*k;b.y=y0+(y-y0)*k;yield}}
function*stunned(b,n){b.stun=n;b.pose='down';while(b.stun-->0)yield;b.stun=0;b.pose=''}
function*fall(b){b.vy=0;while(b.y+b.h<b.floor){b.vy+=.8;b.y+=b.vy;yield}b.y=b.floor-b.h;G.shake=10;Snd.fx('boom')}
const slash=(b,r,h=90,dmg=2)=>G.haz.push({k:'slash',x:b.face>0?b.x+b.w-6:b.x+6-r,w:r,y0:b.floor-h-(b.floor-b.y-b.h),y1:b.floor-(b.floor-b.y-b.h),del:0,on:9,t:0,dmg,face:b.face});
const BAI={
 *boar(b){yield*wait(b,40);let n=0;for(;;){
   for(let c=0;c<(low(b)?2:1);c++){look(b);yield*tele(b,low(b)?26:38);b.pose='charge';const s=low(b)?11:9;while(true){b.vx=b.face*s;b.x+=b.vx;if(G.t%4===0)G.dust(cx(b),b.floor,1);if(b.x<=b.x0||b.x+b.w>=b.x1){clampB(b);break}yield}b.vx=0;G.shake=14;Snd.fx('boom');if(low(b))for(let i=0;i<5;i++)shot(b.x0+60+Math.random()*(b.x1-b.x0-120),-20-i*70,0,3,{g:.14,k:'rock',r:13})}
   yield*stunned(b,60);
   if(++n%2){look(b);yield*tele(b,24);yield*leap(b,px(),16);G.shake=12;Snd.fx('boom');wave(b,1);wave(b,-1);yield*wait(b,34)}}},
 *crow(b){const top=b.floor-b.h-215;for(;;){
   for(let k=0;k<2;k++){yield*glide(b,b.x0+80+Math.random()*(b.x1-b.x0-160),top-40*Math.random(),48);look(b);yield*tele(b,20);const n=low(b)?7:5;for(let i=0;i<n;i++)aimed(b,cx(b),b.y+50,6.2,{k:'feather'},(i-(n-1)/2)*.24);Snd.fx('swing');yield*wait(b,34)}
   look(b);yield*tele(b,30);b.pose='dive';const tx=px(),d=b.face;Snd.fx('dash');const sx=b.x,sy=b.y,dx=Math.max(b.x0,Math.min(b.x1-b.w,tx+d*180))-sx;
   for(let i=1;i<=46;i++){const q=i/46;b.x=sx+dx*q;b.y=sy+(b.floor-b.h-4-sy)*Math.sin(Math.PI*Math.min(1,q*1.05)*.5)**1.6;yield}
   if(low(b)){wave(b,1,7);wave(b,-1,7)}b.pose='down';yield*wait(b,42);b.pose='';yield*glide(b,cx(b),top,30);b.pose=''}},
 *cat(b){let n=0;for(;;){look(b);const r=n++%4;
   if(r===0){yield*tele(b,26);for(let i=0;i<(low(b)?4:2);i++){look(b);b.arm=-1;shot(cx(b)+b.face*40,b.floor-60,b.face*(6+i%2*1.5),0,{k:'ball',r:15,g:.5,roll:1,life:190});Snd.fx('boom');yield*wait(b,34)}b.arm=null}
   else if(r===1){yield*walkTo(b,120,4.4,90);yield*tele(b,20);b.arm=-2.2;yield*wait(b,6);b.arm=.8;slash(b,120,80);Snd.fx('heavy');yield*wait(b,12);if(low(b)){look(b);b.arm=-2;yield*wait(b,14);b.arm=.8;slash(b,130,80);Snd.fx('heavy')}yield*wait(b,34);b.arm=null}
   else if(r===2){yield*tele(b,18);yield*leap(b,px(),17);G.shake=10;Snd.fx('boom');wave(b,1);wave(b,-1);yield*wait(b,36)}
   else{const mid=(b.x0+b.x1)/2,ty=b.floor-7*T-b.h;yield*tele(b,16);b.air=true;yield*glide(b,mid,ty,34);b.air=false;b.perch=true;for(let i=0;i<(low(b)?9:6)&&b.perch;i++){look(b);b.arm=-1.8;yield*wait(b,20);b.arm=.3;shot(cx(b),b.y+30,(px()-cx(b))/52+(Math.random()-.5)*2,-7,{k:'bomb',g:.34,r:11,bomb:1});if(!b.perch)break;yield*wait(b,14)}b.perch=false;b.arm=null;yield*fall(b);yield*stunned(b,low(b)?40:70)}}},
 *golem(b){let n=0,re=false;yield*wait(b,30);for(;;){if(low(b)&&!re){re=true;b.armor=4;G.toast('Bedrock hardens again. Break his shell!');yield*tele(b,40)}
   const r=n++%3;yield*walkTo(b,150,1.9,80);look(b);
   if(r===0){yield*tele(b,30);for(let i=0;i<14;i++){b.arm=i*4;yield}yield*wait(b,8);b.arm=-20;slash(b,110,110,3);G.shake=16;Snd.fx('boom');wave(b,1,low(b)?8:6);wave(b,-1,low(b)?8:6);yield*wait(b,62);b.arm=0}
   else if(r===1){yield*tele(b,24);for(let i=0;i<(low(b)?5:3);i++){b.arm=30;yield*wait(b,8);b.arm=0;shot(cx(b)+b.face*50,b.y+20,(px()-cx(b))/58+(i-1)*1.3,-10,{k:'rock',g:.38,r:18});Snd.fx('swing');yield*wait(b,16)}yield*wait(b,30)}
   else{yield*tele(b,30);yield*leap(b,px(),14);G.shake=20;Snd.fx('boom');wave(b,1,7);wave(b,-1,7);if(low(b)){yield*wait(b,24);wave(b,1,7);wave(b,-1,7)}yield*stunned(b,55)}}},
 *drum(b){const top=b.floor-b.h-185;let n=0;for(;;){const r=n++%4;b.pose='';
   if(r===0){yield*glide(b,(b.x0+b.x1)/2,top,50);b.pose='cast';const N=9,s=(b.x1-b.x0)/N;for(let k=0;k<(low(b)?3:2);k++){const h=(Math.random()*(N-1))|0;for(let i=0;i<N;i++)if(i!==h&&i!==h+1)column(b.x0+(i+.5)*s,44,{w:s-6,k:'bolt'});yield*wait(b,72)}}
   else if(r===1){yield*glide(b,px()<(b.x0+b.x1)/2?b.x1-90:b.x0+90,top+50,44);look(b);yield*tele(b,18);b.pose='cast';for(let i=0;i<(low(b)?7:5);i++){aimed(b,cx(b),b.y+50,6.5,{k:'spark'});Snd.fx('zap');yield*wait(b,16)}}
   else if(r===2){for(let k=0;k<(low(b)?3:2);k++){yield*glide(b,px(),top-20,34);yield*tele(b,16);yield*fall(b);wave(b,1,7);wave(b,-1,7);yield*wait(b,k===(low(b)?2:1)?54:16)}yield*glide(b,cx(b),top,30)}
   else{yield*glide(b,(b.x0+b.x1)/2,top+20,34);b.pose='cast';yield*tele(b,18);const m=low(b)?14:10;for(let k=0;k<2;k++){for(let i=0;i<m;i++){const a=i/m*TAU+k*.22;shot(cx(b),b.y+50,Math.cos(a)*5,Math.sin(a)*5,{k:'spark'})}Snd.fx('zap');yield*wait(b,40)}b.pose='';yield*glide(b,cx(b),b.floor-b.h-90,30);yield*wait(b,60)}}},
 *forge(b){let n=0;yield*wait(b,30);for(;;){const r=n++%4;look(b);
   if(r===0){yield*walkTo(b,130,4.2,80);yield*tele(b,20);for(let k=0;k<(low(b)?3:2);k++){look(b);b.arm=-2.3;yield*wait(b,14);b.arm=.9;slash(b,140,110,3);Snd.fx('heavy');G.shake=8;yield*wait(b,16)}b.arm=null;yield*wait(b,34)}
   else if(r===1){const s=px()<(b.x0+b.x1)/2?1:-1;yield*leap(b,s>0?b.x1-60:b.x0+60,16);look(b);G.toast('Shadow step through the fire wall',90);yield*tele(b,34);for(let k=0;k<(low(b)?3:2);k++){b.arm=-2.2;yield*wait(b,10);b.arm=.8;G.haz.push({k:'fire',x:cx(b)+b.face*50-20,w:38,y0:0,y1:b.floor,vx:b.face*6,del:0,on:210,t:0,dmg:3});Snd.fx('boom');yield*wait(b,60)}b.arm=null;yield*wait(b,30)}
   else if(r===2){yield*tele(b,24);b.arm=-1.8;for(let i=0;i<(low(b)?14:9);i++){shot(b.x0+40+Math.random()*(b.x1-b.x0-80),-20,0,3,{k:'ember',g:.09,r:12,dmg:2});Snd.fx('swing');yield*wait(b,11)}b.arm=null;yield*wait(b,30)}
   else{for(let k=0;k<2;k++){yield*tele(b,16);yield*leap(b,px(),17);G.shake=14;Snd.fx('boom');for(const d of[-1,1]){wave(b,d,7,{k:'flame'});column(cx(b)+d*150,26,{k:'geyser'});if(low(b))column(cx(b)+d*280,40,{k:'geyser'})}yield*wait(b,k?60:20)}}}},
 *fox(b){let n=0,sh=0;const vanish=function*(x,y=b.floor-b.h){b.solidHit=false;for(let i=0;i<14;i++){b.alpha=1-i/14;yield}b.x=x-b.w/2;b.y=y;clampB(b);for(let i=0;i<14;i++){b.alpha=i/14;yield}b.alpha=1;b.solidHit=true};
  for(;;){if(b.hp<b.max*(sh?.3:.65)&&sh<2){sh++;yield*vanish((b.x0+b.x1)/2);b.ward='heavy';b.wardHp=2;G.toast('Her ice shell needs a heavy cut. Hold attack, then release.',170)}
   const r=n++%4;
   if(b.ward){look(b);yield*tele(b,20);b.pose='cast';const o=Math.random();for(let i=0;i<10;i++)shot(cx(b),b.y+46,Math.cos((i/10+o)*TAU)*4.6,Math.sin((i/10+o)*TAU)*4.6,{k:'ice'});Snd.fx('zap');yield*wait(b,64);b.pose='';continue}
   if(r===0){yield*vanish(px()+(Math.random()<.5?-1:1)*260);look(b);yield*tele(b,18);b.pose='cast';for(let k=0;k<(low(b)?3:2);k++){for(let i=-2;i<3;i++)aimed(b,cx(b)+b.face*30,b.y+44,7.4,{k:'ice'},i*.2+(k%2)*.1);Snd.fx('zap');yield*wait(b,26)}b.pose='';yield*wait(b,24)}
   else if(r===1){yield*vanish(px()<(b.x0+b.x1)/2?b.x1-60:b.x0+60);look(b);yield*tele(b,22);for(let k=0;k<(low(b)?3:2);k++){look(b);Snd.fx('dash');for(let i=0;i<34;i++){b.vx=b.face*15;b.x+=b.vx;if(i%3===0)G.ghost(b);if(b.x<=b.x0||b.x+b.w>=b.x1){clampB(b);break}yield}b.vx=0;yield*wait(b,16)}yield*wait(b,40)}
   else if(r===2){const xs=[.2,.5,.8].map(q=>b.x0+(b.x1-b.x0)*q);xs.sort(()=>Math.random()-.5);const y=b.floor-b.h-190;yield*vanish(xs[0],y);b.fakes=xs.slice(1).map(x=>({x:x-b.w/2,y}));yield*wait(b,42);b.pose='cast';for(const q of xs)for(let i=-1;i<2;i++)shot(q,y+50,i*2.2,5.6,{k:'ice'});Snd.fx('zap');yield*wait(b,34);b.fakes=null;b.pose='';yield*fall(b);yield*wait(b,48)}
   else{yield*vanish((b.x0+b.x1)/2);b.pose='cast';const N=10,s=(b.x1-b.x0)/N;for(let i=0;i<N;i++)column(b.x0+(i+.5)*s,30+Math.abs(i-4.5)*9,{k:'icicle',w:s-20});yield*wait(b,110);b.pose=''}}},
 *emperor(b){let n=0,ph=1;yield*wait(b,40);const mid=(b.x0+b.x1)/2;for(;;){
   const want=b.hp<b.max*.33?3:b.hp<b.max*.67?2:1;if(want>ph){ph=want;b.enr=ph===3;yield*leap(b,mid,16);b.ward='wind';b.wardHp=1;G.shake=20;Snd.fx('gong');G.toast('His ward turns every blade but the wind. Hold attack, then release.',200);yield*wait(b,30)}
   const r=n++%(ph===1?3:ph===2?5:6),q=ph===3?.75:1;look(b);
   if(r===0){yield*walkTo(b,150,5,70);yield*tele(b,20*q);for(let k=0;k<ph+1;k++){look(b);b.arm=-2.2;yield*wait(b,10);b.arm=.7;for(let i=0;i<6;i++){b.x+=b.face*11;clampB(b);yield}slash(b,130,105,3);Snd.fx('heavy');yield*wait(b,14)}b.arm=null;yield*wait(b,34)}
   else if(r===1){yield*tele(b,22*q);for(let k=0;k<ph+1;k++){look(b);b.arm=-2;yield*wait(b,12);b.arm=.8;shot(cx(b)+b.face*50,b.floor-(k%2?84:28),b.face*9,0,{k:'cres',r:22,life:150,pierce:1,dmg:3});Snd.fx('heavy');yield*wait(b,26*q)}b.arm=null;yield*wait(b,24)}
   else if(r===2){yield*tele(b,18);yield*leap(b,px(),18);G.shake=16;Snd.fx('boom');wave(b,1,8);wave(b,-1,8);if(ph>1)for(const d of[-1,1])column(cx(b)+d*190,30,{k:'geyser'});yield*wait(b,48)}
   else if(r===3){yield*leap(b,mid,16);b.arm=-1.6;const N=9,s=(b.x1-b.x0)/N;for(let k=0;k<ph;k++){const h=(Math.random()*(N-1))|0;for(let i=0;i<N;i++)if(i!==h&&i!==h+1)column(b.x0+(i+.5)*s,48,{k:'chain',w:s-8,dmg:3});yield*wait(b,76*q)}b.arm=null}
   else if(r===4){const s=px()<mid?1:-1;yield*leap(b,s>0?b.x1-70:b.x0+70,17);look(b);yield*tele(b,30);for(let k=0;k<ph;k++){G.haz.push({k:'fire',x:cx(b)+b.face*50-20,w:38,y0:0,y1:b.floor,vx:b.face*6.5,del:0,on:210,t:0,dmg:3});Snd.fx('boom');yield*wait(b,56)}yield*wait(b,20)}
   else{yield*leap(b,mid,16);yield*tele(b,20);for(let k=0;k<3;k++){for(let i=0;i<12;i++){const a=(i+k*.5)/12*TAU;shot(cx(b),b.y+50,Math.cos(a)*5.2,Math.sin(a)*5.2,{k:'orb'})}Snd.fx('zap');yield*wait(b,30)}yield*wait(b,50)}}}
};

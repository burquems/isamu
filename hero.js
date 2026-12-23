// Isamu, his blades and sword trails, plus the air of each land (light, weather, small scenery).
const ik=(ax,ay,bx,by,a,b,s)=>{const dx=bx-ax,dy=by-ay,d=Math.max(Math.abs(a-b)+.1,Math.min(Math.hypot(dx,dy)||.1,a+b-.05)),q=Math.atan2(dy,dx),w=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));return[ax+Math.cos(q+s*w)*a,ay+Math.sin(q+s*w)*a,ax+Math.cos(q)*d,ay+Math.sin(q)*d]};
// The four swords: 0 short sword, 1 katana, 2 odachi, 3 Wind Blade. Grip at (0,0), pointing right.
function heroBlade(c,lv,t,K){const L=[25,37,49,50][lv],w=[4.6,5,8,8][lv],b=[4,6,9,8][lv],col=['#dbe3ee','#eef4ff','#ffe9b8','#b6fff0'][lv],lo=['#9aa8bf','#9fb2dc','#e0a23c','#3fc9b6'][lv],grip=['#7a4a2b','#22357f','#8c1d2f','#12686a'][lv];
  if(lv===3&&!K.sil){c.globalAlpha=.28+.1*Math.sin(t*.15);path(c,'#8ffff0',p=>p.ellipse(L*.58,-4,L*.56,11,-.08,0,TAU));c.globalAlpha=1}
  const edge=p=>{p.moveTo(5,-w/2);p.quadraticCurveTo(L*.6,-w/2-b*.25,L,-w/2-b);p.quadraticCurveTo(L*.72,w*.5-b*.1,5,w/2);p.closePath()};
  path(c,K(col),edge,K(INK),2.4);
  if(!K.sil){path(c,lo,p=>{p.moveTo(6,.2);p.quadraticCurveTo(L*.6,-b*.1,L*.95,-w/2-b*.9);p.quadraticCurveTo(L*.7,w*.45-b*.1,6,w/2-.4);p.closePath()});line(c,'#fff',1.3,9,-w/2+.8,L*.55,-w/2-b*.2+.6)}
  line(c,K(INK),6.5,-9,0,2,0);line(c,K(grip),4,-9,0,2,0);if(!K.sil)for(const x of[-7,-4,-1])line(c,'rgba(255,255,255,.55)',1.1,x-1,-1.6,x+1,1.6);
  line(c,K(INK),6,4.4,-w*.75-1,4.4,w*.75+1);line(c,K('#ffcf5a'),3.2,4.4,-w*.75-1,4.4,w*.75+1);
  if(lv>1){const s=Math.sin(t*.1)*3;line(c,K(lv===3?'#5fe8d6':'#d8432f'),2.6,-10,0,-14+s*.4,6,-13+s,12)}}
// o: t pose ph vx vy swing bow charge aim lv g(gear) blink land spin sil
function isamu(c,o){const M0=c.getTransform(),t=o.t,g=o.g||{},K=x=>o.sil||x;K.sil=o.sil;const L=(col,w,...p)=>{line(c,K(INK),w+3.6,...p);line(c,K(col),w,...p)},F=FITS[o.fit]||FITS[0],GI=F[2],GL=F[3],GD=F[4],UN=F[5],BC=bandCol(o.band,t),RED=BC[0],RL=BC[1],WR='#efeaf8',GOLD='#ffc83f',SK='#ffd3a8';
  const run=o.pose==='run',br=Math.sin(t*.055),s=o.swing;let lean=0,hip=-22,f1=[5,0],f2=[-6,0],bob=0;
  if(run){const f=q=>[14*Math.cos(q)-1,-Math.max(0,-Math.sin(q))*11];f1=f(o.ph);f2=f(o.ph+Math.PI);lean=.27;bob=-Math.abs(Math.sin(o.ph))*2.4;hip=-21}
  else if(o.pose==='rise'){f1=[7,-13];f2=[-7,1];lean=.12;hip=-23}
  else if(o.pose==='fall'){f1=[9,-3];f2=[-9,-8];lean=-.06;hip=-23}
  else if(o.pose==='wall'){f1=[11,-17];f2=[9,-3];lean=-.22;hip=-23}
  else if(o.pose==='dash'){f1=[-17,-9];f2=[-21,-3];lean=1.02;hip=-20}
  else if(o.pose==='hook'){f1=[-6,-6];f2=[-13,-3];lean=.3;hip=-24}
  else hip=-22+br*.6;
  if(s&&s.dir===0&&!run&&(o.pose==='idle')){f1=[11,0];f2=[-10,0];hip=-19;lean=.16}
  if(s&&s.dir===2){f1=[5,-14];f2=[-8,-12];lean=.3}
  if(o.charge>12&&o.pose==='idle'){f1=[10,0];f2=[-10,0];hip=-18}
  c.save();c.scale(1.08,1.08);
  if(o.spin>0){c.translate(0,-28);c.rotate((1-o.spin/20)*TAU);c.translate(0,28);f1=[6,-14];f2=[-3,-11];lean=.5}
  if(s&&s.dir===3){const q=Math.cos(s.k*TAU);c.scale(Math.abs(q)<.15?.15:q,1)}
  if(o.land>0){const q=o.land/8;c.scale(1+q*.16,1-q*.17)}
  c.translate(0,bob);
  const leg=(hx,f,far)=>{const[kx,ky,ex,ey]=ik(hx,hip,f[0],f[1]-2.5,11.5,12,-1);L(far?GD:GI,7.4,hx,hip,kx,ky);L(far?'#c4bedc':WR,5,kx,ky,ex,ey);if(!o.sil){const mx=(kx+ex)/2,my=(ky+ey)/2;line(c,'rgba(60,50,110,.35)',1.2,mx-2.5,my-1,mx+2.5,my+1)}
    path(c,K(g.dbl?'#fff':UN),p=>{p.moveTo(ex-4,ey-2);p.quadraticCurveTo(ex+1,ey-4,ex+7,ey+.5);p.quadraticCurveTo(ex+9,ey+3.4,ex+5,ey+3.4);p.lineTo(ex-4,ey+3.4);p.closePath()},K(INK),1.8);
    if(g.dbl){const fl=o.pose==='rise'||o.spin?-4:Math.sin(t*.12)*1.2;path(c,K('#fff'),p=>{p.moveTo(ex-3,ey-1);p.quadraticCurveTo(ex-13,ey-4+fl,ex-15,ey-11+fl);p.quadraticCurveTo(ex-6,ey-9,ex-1,ey-4)},K('#5f86d8'),1.4)}};
  const drawArm=(x,y,h,far)=>{const[ex,ey,hx,hy]=ik(x,y,h[0],h[1],9.5,9.5,h[2]||1);L(far?GD:GI,6.4,x,y,ex,ey);L(far?'#c4bedc':WR,4.6,ex,ey,hx,hy);if(g.bracelets){const mx=ex+(hx-ex)*.55,my=ey+(hy-ey)*.55;L(GOLD,6.6,mx-(hx-ex)*.13,my-(hy-ey)*.13,mx+(hx-ex)*.13,my+(hy-ey)*.13);path(c,K('#2fb8a6'),oval(mx,my,1.8))}path(c,K(SK),oval(hx,hy,3.2),K(INK),1.6);return[hx,hy]};
  // Where the hands go, in the leaning upper-body frame
  const SX=2,SY=-15;let a=1.05,r=13,wa=-.35,off=[8,-5],show=true,front=false;
  if(run){a=2.45;r=14;wa=2.75;off=[7+Math.sin(o.ph)*6,-7+Math.cos(o.ph)*2]}
  else if(o.pose==='rise'){a=.5;wa=-.7;off=[-10,-12]}else if(o.pose==='fall'){a=.1;wa=-1.1;off=[-11,-20]}
  else if(o.pose==='wall'){a=2.3;wa=2.2;off=[14,-24]}else if(o.pose==='dash'){a=2.7;r=16;wa=2.9;off=[-9,-8]}
  else if(o.pose==='hook'){a=2.3;wa=2.5;off=[Math.cos(o.aim-lean)*18+SX,Math.sin(o.aim-lean)*18+SY];front=true}
  else{a=1.05+br*.05;wa=-.42+br*.03;off=[-7,-3]}
  if(o.charge>12){a=-2.35+Math.sin(t*.9)*.03;r=15;wa=-2.0;off=[4,-21]}
  if(s&&s.dir===3){a=.05-lean;r=18;wa=a;off=[-9,-9]}else if(s){const e=1-(1-Math.min(1,s.k*1.5))**3;let A,B;if(s.dir===1){A=.4;B=-2.5}else if(s.dir===2){A=-.5;B=2}else if(s.heavy){A=-2.7;B=1.15}else if(s.alt){A=1.25;B=-1.7}else{A=-2.2;B=1.0}a=A+(B-A)*e-lean;r=18;wa=a+(B>A?.12:-.12);off=s.heavy?[SX+Math.cos(a)*13,SY+Math.sin(a)*13]:[-9,-9]}
  if(o.bow){show=false}
  c.save();c.translate(0,hip);c.rotate(lean);
  // back gear
  if(g.odachi&&(o.lv<2||o.bow)){}
  if(g.bow){c.save();c.translate(-7,-13);c.rotate(-.5);path(c,K('#9a5a34'),rr(-4,-10,8,20,3),K(INK),2);if(!o.sil){line(c,GOLD,2,-3.5,-5,3.5,-5);for(const x of[-2.4,.4,2.8]){line(c,'#c98b4a',1.4,x,-10,x,-15);path(c,x===.4?'#fff':RED,poly(x-2,-15,x,-20,x+2,-15),INK,1)}}c.restore()}
  if(!front&&!o.bow)drawArm(-3,SY+1,off,true);
  c.restore();
  leg(-3,f2,true);leg(3,f1,false);
  c.save();c.translate(0,hip);c.rotate(lean);
  // torso
  path(c,K(GI),p=>{p.moveTo(-8.5,-17);p.quadraticCurveTo(0,-21,9,-17);p.quadraticCurveTo(10,-8,8.5,4);p.quadraticCurveTo(0,7,-8,4);p.quadraticCurveTo(-10,-8,-8.5,-17)},K(INK),2.3);
  if(!o.sil){path(c,GD,p=>{p.moveTo(-8,-16.5);p.quadraticCurveTo(-4,-8,-4.5,4.6);p.lineTo(-7.6,3.8);p.quadraticCurveTo(-9.3,-8,-8,-16.5)});path(c,UN,poly(0,-18.5,6.5,-18,3.6,-9));line(c,GL,2,8,-15,8.2,-4);line(c,WR,1.7,-1,-18.5,3.6,-8.5);line(c,WR,1.7,7,-17.6,3.6,-8.5)}
  if(g.armor){for(let i=0;i<3;i++)path(c,K(i%2?'#b93226':'#d8432f'),rr(-7.4,-13+i*4.6,15.4,4.6,1.6),K(INK),1.4);if(!o.sil)for(let i=0;i<3;i++)line(c,GOLD,1.1,-5.5,-10.8+i*4.6,6.5,-10.8+i*4.6)}
  // sash with loose ends
  const sw=Math.sin(t*.11)*2-(run||o.pose==='dash'?7:0)-Math.max(-5,Math.min(5,(o.vx||0)*.4)),ly=(o.vy||0)*-.7;for(const q of[0,1])L(RED,3.2,-7,1,-10+sw*.6-q*2,6+ly*.5+q*2,-12+sw-q*3,12+ly+q*2);
  path(c,K(RED),rr(-9.2,-1.6,18.6,5.4,2.4),K(INK),1.9);if(!o.sil)line(c,RL,1.3,-6,-.1,7,-.1);
  if(g.hook){path(c,null,oval(5,5,4.2,3.6),K(INK),4);path(c,null,oval(5,5,4.2,3.6),K('#d8a860'),2)}
  if(g.bow&&!o.sil)line(c,'#9a5a34',2.2,-7,-15,7,-2);
  // head
  c.save();c.translate(1.5,-27+(run?Math.sin(o.ph*2)*.5:0));c.rotate(-lean*.75+(o.vy?Math.max(-.16,Math.min(.16,o.vy*.012)):0));
  path(c,K(GI),p=>{p.moveTo(-10.8,1);p.bezierCurveTo(-12,-13,9,-15.5,11.4,-2);p.quadraticCurveTo(12.6,8,4,10.4);p.quadraticCurveTo(-9.5,11.5,-10.8,1)},K(INK),2.3);
  if(!o.sil){path(c,GD,p=>{p.moveTo(-10,1);p.quadraticCurveTo(-10.4,-6,-6,-9);p.quadraticCurveTo(-8,0,-3,9.8);p.quadraticCurveTo(-9,8.5,-10,1)});path(c,GL,oval(2,-8.4,4.6,1.7,.12));
    path(c,SK,p=>{p.moveTo(-3.6,-3);p.quadraticCurveTo(4,-5.6,11.4,-3);p.quadraticCurveTo(12.3,.5,11.4,3);p.quadraticCurveTo(4,4.6,-3.2,3);p.quadraticCurveTo(-4.8,0,-3.6,-3)},INK,1.4);path(c,'rgba(210,110,70,.3)',p=>{p.moveTo(-3.6,-3);p.quadraticCurveTo(4,-5.6,11.4,-3);p.lineTo(11.6,-1.6);p.quadraticCurveTo(4,-3.6,-4,-1.4)});
    if(!o.nb){line(c,INK,6,-10.6,-4.4,-3,-6.5,4,-7,10.8,-5);line(c,RED,3.8,-10.6,-4.4,-3,-6.5,4,-7,10.8,-5);line(c,RL,1.2,-2,-7.4,4,-7.9,9,-6.7);}
    if(o.blink)for(const x of[2.2,8.4])line(c,INK,1.7,x-1.7,.5,x+1.7,.5);else for(const[x,w]of[[2.2,2.5],[8.5,2]]){path(c,'#fff',oval(x,.1,w,2.7));path(c,'#2a3a9c',oval(x+.7,.2,1.5,2.1));path(c,INK,oval(x+.8,.3,.85,1.4));path(c,'#fff',oval(x+.2,-.7,.6))}
    if(!o.nb)path(c,RED,oval(-11.4,-4,2.7,3.2),INK,1.6);
    const an=s||o.charge>12?1.2:0;line(c,INK,1.7,.2,-3.4-an*.2,4.6,-2.7+an);line(c,INK,1.7,7,-2.7+an,10.6,-3.4-an*.2)}
  {const m=M0.inverse().multiply(c.getTransform());o.knot=[m.a*-11.4+m.c*-4+m.e,m.b*-11.4+m.d*-4+m.f]}
  c.restore();
  // cowl
  path(c,K(GD),p=>{p.moveTo(-7,-19.5);p.quadraticCurveTo(1,-15.5,9.4,-19);p.quadraticCurveTo(10.4,-15.6,6.5,-14.6);p.quadraticCurveTo(-1,-12.4,-7,-15.4);p.quadraticCurveTo(-8.8,-17.4,-7,-19.5)},K(INK),1.8);
  if(g.armor)path(c,K('#d8432f'),p=>{p.moveTo(-3,-19);p.quadraticCurveTo(4,-22,9,-17);p.lineTo(8,-10);p.quadraticCurveTo(2,-12,-3,-11);p.closePath()},K(INK),1.8);
  if(front)drawArm(4,SY,off,false);
  if(o.bow){const u=(o.bowA||0)-lean;const cs=Math.cos(u),sn=Math.sin(u);c.save();c.translate(SX+cs*19,SY+sn*19);c.rotate(u);if(o.sil)line(c,o.sil,4,0,-20,0,20);else{bowArt(c);if(o.nock){line(c,INK,4,-7,0,22,0);line(c,o.full?'#ffe28a':'#fff',2,-7,0,22,0);if(o.full){c.globalAlpha=.6;path(c,'#ffe28a',oval(22,0,5+Math.sin(t*.4)*2));c.globalAlpha=1}}}c.restore();drawArm(-3,SY,[SX+cs*2-4,SY+sn*2,-1],true);drawArm(SX,SY,[SX+cs*18,SY+sn*18],false)}
  else if(show){const h=[SX+Math.cos(a)*r,SY+Math.sin(a)*r];const[ex,ey]=ik(SX,SY,h[0],h[1],9.5,9.5,1).slice(2);c.save();c.translate(ex,ey);c.rotate(wa);if(o.broom){c.rotate(.9);broom(c)}else if(!o.ns)heroBlade(c,o.lv,t,K);c.restore();drawArm(SX,SY,h,false)}
  c.restore();c.restore()}
// Sword trail: a tapered crescent with an afterglow
function slashTrail(c,s,lv,R){const k=s.t/9,e=1-(1-Math.min(1,k*1.7))**2,col=s.heavy?['#fff','#fff','#ffd75a','#7ff5e2'][lv]:['#fff','#dcebff','#ffe9a8','#a6fff0'][lv],a0=-1.35,a1=a0+2.75*e,tail=a0+2.75*Math.max(0,e-.75);
  for(const[r,w,al,q]of[[1.04,.34,.28,col],[1,.26,.95,'#fff'],[.93,.12,.9,col]]){c.globalAlpha=al*(1-k*.85);path(c,q,p=>{const N=14;for(let i=0;i<=N;i++){const a=tail+(a1-tail)*i/N;p.lineTo(Math.cos(a)*R*r,Math.sin(a)*R*r*.92)}for(let i=N;i>=0;i--){const u=i/N,a=tail+(a1-tail)*u,z=R*(r-w*Math.sin(Math.PI*Math.min(1,u*.75+.12)));p.lineTo(Math.cos(a)*z,Math.sin(a)*z*.92)}p.closePath()})}
  if(s.heavy)for(let i=0;i<5;i++){const a=a1-i*.22,z=R*(1.05+((i*7)%5)*.05);c.globalAlpha=.8*(1-k);path(c,col,oval(Math.cos(a)*z,Math.sin(a)*z,3.4-i*.4))}c.globalAlpha=1}

// ---- the air of each land ----
const AIR={pine:['#ffe9a0','glow'],bamboo:['#b9e36a','leaf'],mast:['#ffffff','gull'],stone:['#ffe3b0','dust'],sakura:['#ffb3cb','petal'],chimney:['#ffb52e','ember'],snow:['#ffffff','snow'],palace:['#ffcf5a','ember']};
const AR=(()=>{const r=rng(99);return Array.from({length:34},()=>[r(),r(),r(),r()])})();
function drawAir(c,kind,t,ox,oy,VW,VH){const[col,k]=AIR[kind]||AIR.pine,n=k==='snow'?34:k==='gull'?5:20,md=(a,m)=>((a%m)+m)%m;
  for(let i=0;i<n;i++){const[a,b,d,e]=AR[i],z=.5+d*.8,W=VW+80,Hh=VH+60;let x=md(a*W*3-ox*z*.9+t*(k==='snow'?-.7:k==='petal'||k==='leaf'?-1.1:.25)*z+Math.sin(t*.02+i)*24,W)-40,y=md(b*Hh*2-oy*z*.6+t*(k==='ember'||k==='glow'?-.55:k==='dust'?-.08:.9)*z,Hh)-30;
    if(k==='gull'){x=md(a*W*2-ox*.25+t*.7*z,W)-40;y=40+b*VH*.32+Math.sin(t*.02+i)*8;const f=Math.sin(t*.16+i*2)*5;c.globalAlpha=.85;line(c,'#fff',3,x-11,y-f,x,y,x+11,y-f);continue}
    c.globalAlpha=k==='glow'?.35+.35*Math.sin(t*.05+i*2):k==='dust'?.35:.85;
    if(k==='petal'||k==='leaf'){const q=t*.04+i;path(c,col,p=>p.ellipse(x,y,5*z+1.5,(k==='leaf'?1.7:2.7)*z*Math.abs(Math.cos(q))+.8,q*.7,0,TAU))}else path(c,col,oval(x,y,(k==='snow'?2.6:k==='ember'?2.1:2.4)*z))}
  c.globalAlpha=1}
let gradeKey='',gradeCv=null;
function drawGrade(c,w,VW,VH){const key=VW+w.name;if(key!==gradeKey){gradeKey=key;gradeCv=document.createElement('canvas');gradeCv.width=VW/2|0;gradeCv.height=VH/2|0;const q=gradeCv.getContext('2d');q.scale(.5,.5);const dark=w.pal.tree==='palace'||w.pal.tree==='snow',sx=VW*.74;
    for(const[a,b,o]of[[.0,.13,.1],[.2,.3,.07],[.42,.6,.09],[.7,.78,.06]]){const g=q.createLinearGradient(sx,60,sx-VH*.7,VH);g.addColorStop(0,`rgba(255,250,215,${dark?o*.6:o*1.5})`);g.addColorStop(1,'rgba(255,250,215,0)');q.fillStyle=g;q.beginPath();q.moveTo(sx-40+a*60,60);q.lineTo(sx-40+b*60,60);q.lineTo(sx-VH*1.5+b*VH*1.6,VH);q.lineTo(sx-VH*1.5+a*VH*1.6,VH);q.fill()}
    const v=q.createRadialGradient(VW/2,VH*.48,VH*.45,VW/2,VH*.5,VW*.68);v.addColorStop(0,'rgba(24,14,70,0)');v.addColorStop(1,`rgba(24,14,70,${dark?.36:.24})`);q.fillStyle=v;q.fillRect(0,0,VW,VH)}c.drawImage(gradeCv,0,0,VW,VH)}
const footShadow=(c,x,y,w)=>path(c,'rgba(24,16,60,.28)',oval(x,y+1,w,4));
// Small scenery beside the paths
function decor(c,kind,x,y,r,p){const v=r();c.save();c.translate(x,y);const lamp=(post,glow)=>{line(c,INK,6,0,2,0,-50);line(c,post,3,0,2,0,-50);line(c,INK,5,0,-50,14,-50);line(c,post,2.4,0,-50,14,-50);c.globalAlpha=.25;path(c,glow,oval(14,-35,22));c.globalAlpha=1;path(c,'#ff7a4c',oval(14,-35,8,10),INK,2);path(c,'#ffd98a',oval(14,-34,4,6));line(c,INK,3,10,-46,18,-46)};
  const blades=(col,n=6)=>{for(let i=0;i<n;i++){const bx=(i-n/2)*5,h=12+r()*16,l=(i-n/2)*3+r()*4;path(c,i%2?col:mixc(col,'#ffffff',.2),q=>{q.moveTo(bx-2.5,2);q.quadraticCurveTo(bx+l*.3,-h*.6,bx+l,-h);q.quadraticCurveTo(bx+l*.5+3,-h*.4,bx+3,2)})}};
  const flower=(col,n=3)=>{for(let i=0;i<n;i++){const fx=(i-1)*13+r()*6,h=13+r()*12;line(c,p.top2,2.4,fx,2,fx+2,-h);for(let k=0;k<5;k++){const a=k/5*TAU;path(c,col,oval(fx+2+Math.cos(a)*3.4,-h+Math.sin(a)*3.4,2.7))}path(c,'#ffd23f',oval(fx+2,-h,2.2))}};
  if(kind==='pine')v<.3?lamp('#8a4b33','#ffd98a'):v<.7?flower(r()<.5?'#ffffff':'#ff8fb0'):blades(p.top2,8);
  else if(kind==='bamboo'){if(v<.35)for(const[a,h,q]of[[-9,13,9],[5,21,12],[17,10,7]]){line(c,'#f4e6cc',5,a,2,a,-h);path(c,'#d6456a',s=>{s.moveTo(a-q,-h);s.quadraticCurveTo(a,-h-q*1.7,a+q,-h);s.closePath()},INK,1.8);path(c,'#fff',oval(a-q*.3,-h-q*.42,1.8))}else blades('#4f9a43',10)}
  else if(kind==='mast'){if(v<.45){path(c,'#c08448',rr(-17,-30,34,32,3),INK,2.4);line(c,'#8f5a2e',3,-13,-26,13,-2);line(c,'#8f5a2e',3,13,-26,-13,-2);path(c,null,rr(-14,-27,28,26,2),'#8f5a2e',2.4)}else if(v<.75){path(c,'#a86a3c',s=>{s.moveTo(-12,2);s.quadraticCurveTo(-18,-16,-12,-34);s.lineTo(12,-34);s.quadraticCurveTo(18,-16,12,2);s.closePath()},INK,2.4);for(const yy of[-26,-7])line(c,'#5a6388',3.6,-14,yy,14,yy)}else for(let i=0;i<3;i++)path(c,null,oval(0,-3-i*5,14-i,4.5),'#e2c288',4)}
  else if(kind==='stone'){if(v<.4){path(c,'#9a8e92',rr(-9,-34,18,36,5),INK,2.4);path(c,'rgba(255,255,255,.25)',rr(-6,-31,4,28,2));for(const yy of[-26,-18,-10])line(c,'#6c6167',2,-1,yy,5,yy)}else if(v<.75)blades('#a99a4a',9);else for(const[a,q]of[[-12,8],[3,11],[17,6]])path(c,'#a4979a',oval(a,-q*.4,q,q*.7),INK,1.8)}
  else if(kind==='sakura'){if(v<.4){for(const a of[-16,16])line(c,INK,7,a,2,a,-46),line(c,'#e0533c',4,a,2,a,-46);line(c,INK,8,-24,-46,24,-46);line(c,'#e0533c',5,-24,-46,24,-46);line(c,'#e0533c',3.4,-16,-36,16,-36);for(const a of[-7,3])path(c,'#fff',poly(a,-35,a+5,-35,a+3,-27,a+7,-21,a+1,-25),'#9aa6da',1)}else for(let i=0;i<9;i++)path(c,i%2?'#ffb3cb':'#ffd0dd',oval((r()-.5)*56,-1-r()*3,4,2,r()*3))}
  else if(kind==='chimney'){if(v<.45){path(c,'#4b4664',s=>{s.moveTo(-20,-22);s.lineTo(18,-22);s.quadraticCurveTo(10,-14,7,-12);s.lineTo(9,2);s.lineTo(-11,2);s.lineTo(-8,-12);s.quadraticCurveTo(-18,-14,-20,-22)},INK,2.4);line(c,'#8f8ab0',2.4,-15,-19,12,-19)}else for(const[a,h]of[[-10,18],[2,28],[13,14]]){path(c,'#3a2738',poly(a-7,2,a-2,-h,a+3,-h+4,a+8,2),INK,2);line(c,'#ff8a3c',2,a-1,-h+9,a+2,-3)}}
  else if(kind==='snow'){if(v<.45)for(const[a,h,q]of[[-10,20,-.3],[2,34,.05],[13,18,.35]]){c.save();c.translate(a,2);c.rotate(q);path(c,'#bfe6ff',poly(-6,0,-6,-h*.7,0,-h,6,-h*.7,6,0),'#4d72bd',2);path(c,'rgba(255,255,255,.65)',poly(-6,0,-6,-h*.7,0,-h,-1,0));c.restore()}else path(c,'#fff',s=>{s.moveTo(-26,3);s.quadraticCurveTo(-14,-17,2,-11);s.quadraticCurveTo(18,-15,26,3);s.closePath()},'#a9c8ee',2)}
  else if(v<.5)lamp('#7a1f33','#ffd98a');else{line(c,INK,6,0,2,0,-74);line(c,'#c9a24a',3,0,2,0,-74);path(c,'#8c1d2f',s=>{s.moveTo(2,-72);s.lineTo(27,-72);s.lineTo(27,-22);s.lineTo(14.5,-31);s.lineTo(2,-22);s.closePath()},INK,2.2);path(c,null,oval(14.5,-54,6.5),'#ffcf5a',2.6);path(c,null,oval(14.5,-45,4),'#ffcf5a',2.2)}
  c.restore()}

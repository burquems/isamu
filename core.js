// Shared rules: tiles, level builder and player movement. Runs in the page and in Node (for the route checker).
const T=48;let H=26;const setH=n=>{H=n};
const SOLID={'#':1,i:1,B:1,R:1,I:1,G:1,L:1,X:1,m:1,W:1};
// # ground  i ice  = one-way ledge  C crumbling ledge  ^ spikes  V lava  m spring drum  u updraft
// B bamboo (katana)  R boulder (bracelets)  I iron chain (odachi)  S spirit wall (dash)  G gong gate  L locked door  X arena gate  W Emperor's ward (wind blade)

class Builder{
  constructor(ice){this.cols=[];this.x=0;this.y=18;this.ax=0;this.ay=18;this.ents=[];this.rings=[];this.movers=[];this.lands=[];this.g=ice?'i':'#'}
  set(x,y,c){if(x<0||y<0||y>=H)return;while(this.cols.length<=x)this.cols.push(Array(H).fill('.'));this.cols[x][y]=c}
  fill(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)this.set(x+i,y+j,c)}
  land(w,dy=0,g=this.g){this.y+=dy;this.fill(this.x,this.y,w,1,g);this.fill(this.x,this.y+1,w,4,'#');this.lands.push([this.x,this.y,w]);this.ax=this.x;this.ay=this.y;this.x+=w;return this}
  gap(w){this.ax=this.x;this.ay=this.y;this.fill(this.x,0,w,1,'.');this.x+=w;return this}
  pit(w,c='^'){this.fill(this.x,this.y+2,w,3,'#');this.fill(this.x,this.y+1,w,1,c);return this.gap(w)}
  gate(ch,id){const x=this.x,y=this.y;this.fill(x,0,2,y-3,'#');this.fill(x,y,2,5,'#');this.fill(x,y-3,ch==='S'?2:1,3,ch);this.ax=x;this.ay=y;this.x+=2;if(id)this.ents.push({k:'gateid',x,y,id});return this}
  shaft(h,w=4){const x=this.x,y=this.y;this.fill(x,y,w+2,5,'#');this.fill(x,Math.max(0,y-h-4),1,h,'#');this.fill(x+w+1,y-h,1,h,'#');this.lands.push([x+w+1,y-h,1]);this.x+=w+2;this.y-=h;this.ax=x;this.ay=y;return this}
  plat(dx,dy,w,c='='){this.fill(this.ax+dx,this.ay-dy,w,1,c);return this}
  block(dx,dy,w,h,c='#'){this.fill(this.ax+dx,this.ay-dy,w,h,c);return this}
  on(dx,k,p={}){this.ents.push({k,x:this.ax+dx,y:this.ay-(p.up||0),...p});return this}
  ring(dx,dy){this.rings.push({x:(this.ax+dx+.5)*T,y:(this.ay-dy+.5)*T});return this}
  coins(dx,dy,n,arc=0){for(let i=0;i<n;i++)this.ents.push({k:'coin',x:this.ax+dx+i,y:this.ay-dy-(arc?Math.sin(Math.PI*i/(n-1))*arc:0)});return this}
  mover(dx,dy,w,range,per,ph=0){this.movers.push({x0:(this.ax+dx)*T,y:(this.ay-dy)*T,w:w*T,range:range*T,per,ph});return this}
  vault(dx,dy,ch,item,id){const x=this.ax+dx,y=this.ay-dy;this.fill(x,y,6,1,'#');this.fill(x+1,y-4,5,1,'#');this.fill(x+5,y-4,1,4,'#');this.fill(x+1,y-3,1,3,ch);this.ents.push({k:item,x:x+3,y,id});return this}
  arena(w=22){this.land(4);this.on(1,'shrine');const x=this.x,y=this.y;this.fill(x,0,1,y-3,'#');this.land(w);this.fill(x+w-1,0,1,y,'#');this.arenaBox={x,y,w};this.ax=x+1;return this}
  // Tower: a walled shaft W tiles wide. Chambers stack upward, each with one way out through its ceiling.
  tower(W){this.W=W;this.y=H-3;this.fill(0,0,1,H,'#');this.fill(W+1,0,1,H,'#');this.fill(0,H-3,W+2,3,'#');this.fill(1,H-3,W,1,this.g);this.locks=[];this.n=0;return this}
  chamber(h,ex,lock,f){const y=this.y,W=this.W,k=this.ents.length,t=y-h;this.ax=1;this.ay=y;f(this);for(let i=k;i<this.ents.length;i++)this.ents[i].ch=this.n;
    this.fill(1,t,W,1,this.g);this.fill(1,t+1,W,1,'#');this.fill(ex,t,4,1,'=');this.fill(ex,t+1,4,1,'X');this.locks.push({type:lock,n:this.n,x:ex,y:t+1,y1:y});this.y=t;this.n++;return this}
  top(w){const y=this.y,W=this.W;this.fill(1,0,W,Math.max(1,y-9),'#');this.fill(W+1,y-3,1,3,'.');this.x=W+2;const x=this.x;this.fill(x,y,w+4,H-y,'#');this.arena(w);this.fill(x,0,4,y-8,'#');return this}
  // A mid-land guardian: shrine, then a walled fight. The far gate (X) opens when it is won.
  mid(w=21){this.land(4);this.on(1,'shrine',{mid:1});const x=this.x,y=this.y;this.fill(x,0,1,y-3,'#');this.land(w);this.fill(x+w-1,0,1,y-3,'#');this.fill(x+w-1,y-3,1,3,'X');this.midBox={x,y,w};return this}
  // The hidden room sits past the end of the land, behind solid rock. f builds it on a floor at row 20.
  floor(w){this.fill(this.x,this.y,w,1,this.g);this.fill(this.x,this.y+1,w,H-this.y-1,'#');this.ax=this.x;this.ay=this.y;this.x+=w;return this}
  room(info,f){this.fill(this.x,0,24,H,'#');this.x+=24;const x=this.x;this.y=20;this.floor(5);this.on(1,'door',{back:1});f(this);this.fill(this.x,0,24,H,'#');for(let i=x;i<this.x;i++)this.fill(i,0,1,2,'#');this.roomBox={x,y:20,w:this.x-x,...info};this.x+=24;return this}
  prize(up=0){this.on(2,'chime',{up});return this}
  done(){const w=this.cols.length,t=[];for(let y=0;y<H;y++)for(let x=0;x<w;x++)t.push(this.cols[x][y]||'.');
    return{w,t,ents:this.ents,rings:this.rings,movers:this.movers,lands:this.lands,arena:this.arenaBox,mid:this.midBox,locks:this.locks,room:this.roomBox,mainW:this.roomBox?this.roomBox.x-20:w,time:0}}
}
const tile=(L,x,y)=>x<0||x>=L.w?'#':y>=H?'.':L.t[(y<0?0:y)*L.w+x];
const isSolid=(L,x,y,P)=>{const c=tile(L,x,y);return !!SOLID[c]||(c==='S'&&!(P&&P.dash>0))};
const moverX=(m,t)=>m.x0+m.range*(.5-.5*Math.cos(2*Math.PI*(t/m.per+m.ph)));

function newPlayer(x,y,kit){return{x,y,w:26,h:54,vx:0,vy:0,face:1,ground:false,coy:0,buf:0,lock:0,wall:0,dash:0,dashCd:0,airDash:true,dj:true,hook:null,hookCd:0,lastRing:null,boost:0,kit,ride:null,hz:0,ev:''}}
function overlap(L,P,test){const x0=Math.floor(P.x/T),x1=Math.floor((P.x+P.w-.01)/T),y0=Math.floor(P.y/T),y1=Math.floor((P.y+P.h-.01)/T);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(test(tile(L,x,y),x,y))return true;return false}
function moveX(L,P,dx){P.x+=dx;const y0=Math.floor(P.y/T),y1=Math.floor((P.y+P.h-.01)/T);
  const tx=dx>0?Math.floor((P.x+P.w-.01)/T):Math.floor(P.x/T);
  for(let y=y0;y<=y1;y++)if(isSolid(L,tx,y,P)){P.x=dx>0?tx*T-P.w:(tx+1)*T;return true}return false}
function moveY(L,P,dy,drop){const old=P.y+P.h;P.y+=dy;const x0=Math.floor(P.x/T),x1=Math.floor((P.x+P.w-.01)/T);
  if(dy<0){const ty=Math.floor(P.y/T);for(let x=x0;x<=x1;x++)if(isSolid(L,x,ty,P)){P.y=(ty+1)*T;return -1}return 0}
  const ty=Math.floor((P.y+P.h)/T);
  for(let x=x0;x<=x1;x++){const c=tile(L,x,ty);if(isSolid(L,x,ty,P)||((c==='='||c==='C')&&!drop&&old<=ty*T+.5)){P.y=ty*T-P.h;return 1}}return 0}
function los(L,x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/16);for(let i=1;i<n;i++)if(isSolid(L,Math.floor((x0+(x1-x0)*i/n)/T),Math.floor((y0+(y1-y0)*i/n)/T)))return false;return true}
function findRing(L,P){let best=null,bd=350;const cx=P.x+P.w/2,cy=P.y+20;
  for(const r of L.rings){if(r===P.lastRing)continue;const dx=r.x-cx,dy=r.y-cy,d=Math.hypot(dx,dy);
    if(d<bd&&d>40&&dy<60&&(dx*P.face>-30)&&los(L,cx,cy,r.x,r.y)){bd=d;best=r}}return best}
// One frame of ninja movement. I: l r d jump jumpP dashP hookP
function stepPlayer(P,I,L){
  P.ev='';if(P.coy>0)P.coy--;if(P.buf>0)P.buf--;if(P.lock>0)P.lock--;if(P.dashCd>0)P.dashCd--;if(P.hookCd>0&&--P.hookCd===0)P.lastRing=null;if(P.boost>0)P.boost--;
  if(I.jumpP)P.buf=7;
  const dir=(I.r?1:0)-(I.l?1:0);
  if(dir&&!P.lock&&!P.dash&&!P.hook)P.face=dir;
  if(P.hook){const r=P.hook,cx=P.x+P.w/2,cy=P.y+20,dx=r.x-cx,dy=r.y-cy,d=Math.hypot(dx,dy)||1,s=Math.min(17,d);
    const a=moveX(L,P,dx/d*s||.001),b=moveY(L,P,dy/d*s||.001,true);
    if(d<22||(a&&b)||++P.hookT>50){P.hook=null;P.vx=P.face*6.4;P.vy=d<22?-12.5:0;P.boost=14;P.dj=true;P.airDash=true;P.lastRing=r;P.hookCd=45;P.ev='release'}
    P.ground=false;P.ride=null;return hazard(L,P)}
  if(I.hookP&&P.kit.hook){const r=findRing(L,P);if(r){P.hook=r;P.hookT=0;P.dash=0;P.ground=false;P.ride=null;P.vx=P.vy=0;P.ev='hook';return}}
  if(I.dashP&&P.kit.dash&&!P.dash&&!P.dashCd&&(P.ground||P.airDash)){P.dash=11;P.dashCd=30;if(!P.ground)P.airDash=false;if(dir)P.face=dir;P.ev='dash'}
  if(P.dash>0){P.vx=P.face*14;P.vy=0;P.ride=null;
    const hit=moveX(L,P,P.vx);
    if(hit)P.dash=1;
    if(P.dash===1&&overlap(L,P,c=>c==='S')){return hazard(L,P)}
    if(--P.dash===0)P.vx=P.face*6;
    P.ground=false;P.coy=P.coy>2?P.coy:3;if(P.buf&&P.dash<6&&!overlap(L,P,c=>c==='S')&&P.coy&&P.wasG){P.dash=0}else return hazard(L,P)}
  const under=tile(L,Math.floor((P.x+P.w/2)/T),Math.floor((P.y+P.h+2)/T)),ice=P.ground&&under==='i';
  const acc=P.ground?(ice?.22:1):.62;
  if(P.lock<=0||dir===P.face){
    if(dir){if(Math.abs(P.vx)<=6||Math.sign(P.vx)!==dir)P.vx=Math.max(-6,Math.min(6,P.vx+dir*acc));else P.vx*=.98}
    else P.vx=Math.abs(P.vx)<.3?0:P.vx*(P.ground?(ice?.975:.72):.88)}
  P.wall=0;
  if(!P.ground){const y0=Math.floor((P.y+8)/T),y1=Math.floor((P.y+P.h-8)/T);
    for(const s of[-1,1]){const tx=Math.floor((s>0?P.x+P.w+3:P.x-3)/T);if(tile(L,tx,y0)!=='S'&&isSolid(L,tx,y0)&&isSolid(L,tx,y1))P.wall=s}}
  if(P.buf){
    if(P.ground||P.coy){P.vy=-15.4;P.buf=0;P.coy=0;P.ground=false;P.ride=null;P.ev='jump';P.boost=0;P.wasG=false}
    else if(P.wall){P.vy=-13.6;P.vx=-P.wall*7;P.face=-P.wall;P.lock=11;P.buf=0;P.dj=true;P.airDash=true;P.ev='walljump';P.boost=0}
    else if(P.kit.dbl&&P.dj){P.vy=-13.8;P.dj=false;P.buf=0;P.ev='double';P.boost=0}
  }
  const up=overlap(L,P,c=>c==='u');
  if(up){P.vy=Math.max(-9,P.vy-1.1);P.boost=4;P.dj=true;P.airDash=true}
  else{P.vy+=.75;if(P.vy<-5&&!I.jump&&!P.boost)P.vy*=.72}
  if(P.vy>14)P.vy=14;
  if(P.wall&&dir===P.wall&&P.vy>3)P.vy=3;
  if(P.vx)if(moveX(L,P,P.vx))P.vx=0;
  if(P.ride){const nx=moverX(P.ride,L.time),d=nx-moverX(P.ride,L.time-1);if(d)moveX(L,P,d)}
  const feet=P.y+P.h,was=P.ground;P.ground=false;let m=P.ride;P.ride=null;
  const r=moveY(L,P,P.vy,I.d&&I.jump);
  if(P.vy>=0)for(const q of L.movers){const qx=moverX(q,L.time);if(P.x+P.w>qx+2&&P.x<qx+q.w-2&&feet<=q.y+2&&P.y+P.h>=q.y&&!(I.d&&I.jump)){P.y=q.y-P.h;P.ground=true;P.ride=q;P.vy=0}}
  if(r===1){const c0=tile(L,Math.floor(P.x/T),Math.floor((P.y+P.h+2)/T)),c1=tile(L,Math.floor((P.x+P.w-1)/T),Math.floor((P.y+P.h+2)/T));
    if(c0==='m'||c1==='m'){P.vy=-20.5;P.boost=30;P.dj=true;P.airDash=true;P.ev='spring'}
    else{if(!was&&P.vy>6)P.ev=P.ev||'land';P.ground=true;P.vy=0}}
  if(r===-1){P.vy=0;P.boost=0}
  if(P.ground){P.coy=7;P.dj=true;P.airDash=true;P.wasG=true;P.lastRing=null}else if(was&&P.vy<0)P.coy=0;
  return hazard(L,P)}
function hazard(L,P){P.hz=0;if(P.y>H*T+40){P.hz=2;return}
  const x0=Math.floor((P.x+5)/T),x1=Math.floor((P.x+P.w-5)/T),ty=Math.floor((P.y+P.h-1)/T),yy=(P.y+P.h)-ty*T,t0=Math.floor((P.y+6)/T);
  for(let x=x0;x<=x1;x++){const c=tile(L,x,ty);if((c==='^'&&yy>20)||(c==='V'&&yy>12))P.hz=1;const q=tile(L,x,t0);if(q==='V')P.hz=1}}
if(typeof module!=='undefined')module.exports={T,setH,get H(){return H},Builder,tile,isSolid,moverX,newPlayer,stepPlayer,findRing,los,overlap,SOLID};

// Thumb controls: a floating stick under one thumb, a cluster of round buttons under the other.
// Makes `Touch`, used by main.js. The whole screen listens, so a thumb never has to land exactly.
const Touch=(()=>{
  const PK='isamu-touch-1',el=document.getElementById('pad'),base=document.createElement('div'),knob=document.createElement('div');
  base.className='stick';knob.className='knob';base.append(knob);el.append(base);
  let pref={size:1,left:false};try{const o=JSON.parse(localStorage.getItem(PK));if(o)pref={size:[.85,1,1.18].includes(o.size)?o.size:1,left:!!o.left}}catch(e){}
  // name, key, offset from the corner, diameter
  const DEF=[['Jump','jump',56,62,88],['Sword','atk',152,50,78],['Shadow step','dash',52,160,66],['Hook','hook',134,136,66],['Bow','bow',218,108,66],['Rice ball','rice',208,190,50]];
  const btn={};for(const[n,k]of DEF){const b=document.createElement('div');b.className='tb '+k;b.setAttribute('role','button');b.setAttribute('aria-label',n);const c=document.createElement('canvas');c.width=c.height=132;b.append(c);el.append(b);btn[k]={b,c,on:false}}
  let aim=null,aimF=null,vec=null,press=()=>{},active=matchMedia('(pointer:coarse)').matches,stick=null,home={x:0,y:0};const fingers=new Map(),R=()=>50*pref.size;
  function layout(o){const w=innerWidth,h=innerHeight,s=pref.size*Math.min(1,w/370),lift=h>w?Math.min(70,h*.07):8,sl=o.sl||0,sr=o.sr||0;
    for(let[,k,x,y,d]of DEF){const q=btn[k];if(h>w){if(k==='bow'){x=134;y=216}if(k==='rice'){x=52;y=236}}q.on=o.show[k];q.r=d*s/2;q.x=pref.left?sl+x*s:w-sr-x*s;q.y=h-y*s-lift;q.b.style.cssText=`display:${q.on?'grid':'none'};width:${d*s}px;height:${d*s}px;left:${q.x-q.r}px;top:${q.y-q.r}px`;
      const c=q.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,132,132);c.translate(66,66);
      if(k==='jump'){c.beginPath();c.moveTo(-30,14);c.lineTo(0,-22);c.lineTo(30,14);c.lineWidth=17;c.lineCap=c.lineJoin='round';c.strokeStyle='#231f3d';c.stroke();c.lineWidth=10;c.strokeStyle='#fff';c.stroke()}
      else icon(c,k==='atk'?o.blade:k,2.6)}
    home={x:pref.left?w-sr-88*s:sl+88*s,y:h-92*s-lift};if(!stick)place(home.x,home.y,0,0)}
  function place(x,y,dx,dy){const r=R();base.style.cssText=`width:${r*2}px;height:${r*2}px;left:${x-r}px;top:${y-r}px`;knob.style.transform=`translate(${dx}px,${dy}px)`;base.classList.toggle('live',!!stick)}
  function dirs(dx,dy){const m=Math.hypot(dx,dy),r=R();vec=m>r*.3?{x:dx/m,y:dy/m}:null;const ax=Math.abs(dx),ay=Math.abs(dy),go=m>r*.22;
    // Left and right react early; up and down need a clear push, so running never aims by accident
    press('l',go&&dx<0&&ax>ay*.5);press('r',go&&dx>0&&ax>ay*.5);press('u',m>r*.5&&dy<0&&ay>ax*.95);press('d',m>r*.5&&dy>0&&ay>ax*.95)}
  function find(x,y,slack){let best=null,bd=1e9;for(const k in btn){const q=btn[k];if(!q.on)continue;const d=Math.hypot(q.x-x,q.y-y)-q.r;if(d<slack&&d<bd){bd=d;best=k}}return best}
  const down=k=>{btn[k].b.classList.add('hit');press(k,true)},up=k=>{if([...fingers.values()].includes(k))return;btn[k].b.classList.remove('hit');press(k,false)};
  el.addEventListener('pointerdown',e=>{e.preventDefault();const x=e.clientX,y=e.clientY,side=pref.left?x>innerWidth*.56:x<innerWidth*.44,k=find(x,y,side?0:34);
    if(k){if(k==='bow'){aim=null;aimF={id:e.pointerId,x,y}}fingers.set(e.pointerId,k);down(k)}else if(side&&!stick){stick={id:e.pointerId,x,y};place(x,y,0,0)}else fingers.set(e.pointerId,null)});
  addEventListener('pointermove',e=>{if(stick&&e.pointerId===stick.id){let dx=e.clientX-stick.x,dy=e.clientY-stick.y;const m=Math.hypot(dx,dy),r=R();if(m>r){const q=(m-r)/m;stick.x+=dx*q;stick.y+=dy*q;dx*=r/m;dy*=r/m}place(stick.x,stick.y,dx,dy);dirs(dx,dy)}
    else if(aimF&&e.pointerId===aimF.id){const dx=e.clientX-aimF.x,dy=e.clientY-aimF.y,m=Math.hypot(dx,dy);if(m>14)aim={x:dx/m,y:dy/m};else if(m<8)aim=null}
    else if(fingers.has(e.pointerId)){const o=fingers.get(e.pointerId),k=find(e.clientX,e.clientY,2);if(k&&k!==o){fingers.set(e.pointerId,k);if(o)up(o);down(k)}}});
  const end=e=>{if(aimF&&e.pointerId===aimF.id)aimF=null;if(stick&&e.pointerId===stick.id){stick=null;dirs(0,0);place(home.x,home.y,0,0)}else if(fingers.has(e.pointerId)){const k=fingers.get(e.pointerId);fingers.delete(e.pointerId);if(k)up(k)}};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  document.addEventListener('contextmenu',e=>{if(active)e.preventDefault()});
  // Hold the page still. Phones like to zoom on a double tap, a pinch, or a stray finger while a controller is in use
  let modeNow=()=>'',onSlip=()=>{};const NO={passive:false},menu=t=>t&&t.closest&&t.closest('button,input,textarea,label,a'),meta=document.querySelector('meta[name=viewport]'),VP=meta&&meta.content;
  for(const n of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(n,e=>e.preventDefault(),NO);
  document.addEventListener('touchstart',e=>{if(e.touches.length>1||modeNow()==='play'&&!menu(e.target))if(e.cancelable)e.preventDefault()},NO);
  document.addEventListener('touchmove',e=>{const u=document.getElementById('ui'),inMenu=u.classList.contains('on')&&u.contains(e.target)&&u.scrollHeight>u.clientHeight+1;if((e.touches.length>1||!inMenu)&&e.cancelable)e.preventDefault()},NO);
  let lastTap=0;document.addEventListener('touchend',e=>{const n=Date.now(),quick=n-lastTap<350;lastTap=n;if(quick&&!menu(e.target)&&!document.getElementById('ui').contains(e.target)&&e.cancelable)e.preventDefault()},NO);
  // If the view still slips, stop the game so nobody is hurt, and put the view back
  let fixing=0;const slip=()=>{const v=window.visualViewport,z=v&&v.scale>1.02,off=(scrollX||scrollY||v&&(v.offsetLeft>1||v.offsetTop>1));if(!z&&!off||/INPUT|TEXTAREA/.test(document.activeElement&&document.activeElement.tagName))return;if(z)onSlip();scrollTo(0,0);if(z&&meta&&!fixing){fixing=1;meta.content='width=device-width,initial-scale=1.0001,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';setTimeout(()=>{meta.content=VP;scrollTo(0,0);fixing=0},120)}};
  if(window.visualViewport)for(const n of['resize','scroll'])visualViewport.addEventListener(n,slip);addEventListener('scroll',slip);
  const SAY=[[/Move with the arrows or A and D\. Jump with Space or Z\. Hold it to jump higher\./,'Slide your thumb on the stick to move. Tap the arrow to jump, and hold it to jump higher.'],[/Strike with J or X\. Hold up/,'Tap the sword to strike. Push the stick up'],[/hold down and strike/,'pull the stick down and strike'],[/Hold K or C, aim with the arrow keys, and let go to shoot\./,'Hold the bow button, drag to aim, and let go to shoot.'],[/hold down and strike to hit/,'pull the stick down and strike to hit'],[/Press L or V/,'Tap the hook'],[/press L or V/,'tap the hook'],[/Then press again/,'Then tap again'],[/Press Shift/,'Tap the shadow'],[/Press jump/,'Tap jump'],[/Hold attack/g,'Hold the sword button']];
  return{get aim(){return aim},get vec(){return vec},clearAim(){if(!aimF)aim=null},get on(){return active},set on(v){active=v},pref,bind(f){press=f},guard(m,f){modeNow=m;onSlip=f},layout,
    show(v){el.classList.toggle('on',v);if(!v){stick=null;aimF=null;aim=null;vec=null;fingers.clear();for(const k in btn)btn[k].b.classList.remove('hit')}},
    ready(k,v){btn[k].b.classList.toggle('ready',v)},
    say:s=>active?SAY.reduce((a,[x,y])=>a.replace(x,y),s):s,
    save(){try{localStorage.setItem(PK,JSON.stringify(pref))}catch(e){}}}
})();

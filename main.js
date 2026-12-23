// Game loop, combat, screens and input.
{
const cv=document.getElementById('c'),c=cv.getContext('2d'),ui=document.getElementById('ui'),pauseb=document.getElementById('pauseb');
let VH=540,VW=960,DPR=1,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SLOTS=5,SKEY=n=>'isamu-save-'+(n+1),BL=['katana','odachi','wind'];
const fresh=()=>({v:1,id:'',name:'',gear:[],scrolls:[],max:8,coins:0,beaten:[],taken:{},open:{},cp:{},armor:0,cord:0,rice:1,diff:1,deaths:0,time:0,xp:0,lv:1,sp:0,skills:[],eq:null,forge:[0,0,0,0],charms:[],tal:0,fit:0,band:0,fits:[0],bands:[0]});
let S=fresh(),cur=0,slots=Array(SLOTS).fill(null);
const good=o=>o&&o.v===1&&Array.isArray(o.gear)&&Array.isArray(o.beaten)&&Array.isArray(o.scrolls)&&typeof o.max==='number';
// Saves and save codes are checked field by field before use
const num=(v,d,hi=1e9)=>Number.isFinite(+v)?Math.max(0,Math.min(hi,+v)):d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?{...v}:{};
const ints=(a,m=8)=>[...new Set(a.filter(n=>Number.isInteger(n)&&n>=0&&n<m))];
const clean=o=>{const f=fresh(),z={...f,id:String(o.id||'').slice(0,20),name:String(o.name||'').slice(0,14),gear:Object.keys(GEAR).filter(k=>o.gear.includes(k)),scrolls:ints(o.scrolls),beaten:ints(o.beaten,13),max:num(o.max,8,60),coins:num(o.coins,0,99999)|0,armor:o.armor?1:0,cord:o.cord?1:0,rice:num(o.rice,0,5)|0,diff:o.diff==null?(o.easy?0:1):num(o.diff,0,3)|0,tower:o.tower?1:0,deaths:num(o.deaths,0)|0,time:num(o.time,0),at:num(o.at,0,1e14)};for(const k of['taken','open','cp'])for(let i=0;i<13;i++){const v=o[k]&&o[k][i];if(v!=null)z[k][i]=k==='cp'?num(v,0,1999)|0:obj(v)}
  const li=(a,n)=>[0,...(Array.isArray(a)?a:[]).filter(q=>Number.isInteger(q)&&q>0&&q<n)],al=(a,ok)=>ok.filter(q=>Array.isArray(a)&&a.includes(q));
  z.xp=num(o.xp,0,1e6);z.lv=Math.max(1,num(o.lv,1,99)|0);z.sp=num(o.sp,0,99)|0;z.skills=al(o.skills,SKILLS);z.charms=al(o.charms,CHARMS);z.tal=o.tal?1:0;z.forge=[0,1,2,3].map(i=>num(o.forge&&o.forge[i],0,3)|0);z.eq=o.eq==null?null:num(o.eq,0,3)|0;z.fits=li(o.fits,FITS.length);z.bands=li(o.bands,BANDS.length);z.fit=z.fits.includes(o.fit)?o.fit:0;z.band=z.bands.includes(o.band)?o.band:0;
  if(o.lv==null){z.sp=Math.round(Math.min(8,z.beaten.length)*1.5);z.lv=1+z.sp;z.gift=z.sp}
  return z};
// Five profiles. Each is kept in this browser and, for signed-in players, in a private copy that follows them.
// A deleted profile leaves a dated marker behind, so an old copy on another device cannot bring it back.
const parse=t=>{try{const o=JSON.parse(t);return good(o)?clean(o):o&&o.del?{del:1,at:num(o.at,0,1e14)}:null}catch(e){return null}};
const live=n=>slots[n]&&!slots[n].del?slots[n]:null,anySave=()=>slots.some((q,n)=>live(n)),freeSlot=()=>slots.findIndex((q,n)=>!live(n));
try{for(let n=0;n<SLOTS;n++)slots[n]=parse(localStorage.getItem(SKEY(n)));cur=num(localStorage.getItem('isamu-slot'),0,SLOTS-1)|0}catch(e){}
if(!live(cur)){const n=slots.findIndex((q,k)=>live(k));if(n>=0)cur=n}
if(live(cur))S=live(cur);
let cloud=null;const busy=new Set(),dirty=new Set();
const push=async n=>{if(!cloud||!slots[n])return;if(busy.has(n)){dirty.add(n);return}busy.add(n);try{await cloud[n].set({save:JSON.stringify(slots[n])})}catch(e){}busy.delete(n);if(dirty.delete(n))setTimeout(()=>push(n),1500)};
const store=n=>{try{localStorage.setItem(SKEY(n),JSON.stringify(slots[n]));localStorage.setItem('isamu-slot',cur)}catch(e){}push(n)};
const save=()=>{S.at=Date.now();slots[cur]=S;store(cur)};
const use=n=>{cur=n;S=live(n)||fresh();title.p=null;try{localStorage.setItem('isamu-slot',n)}catch(e){}};
// Bring the two copies together. Two different journeys in one slot are both kept: the older one moves to a free slot.
let linked=false,linkDone;const linkWait=new Promise(q=>linkDone=q);
async function link(){try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
    const docs=Array.from({length:SLOTS},(_,n)=>db.doc('data/users/'+id+'/save'+(n?n+1:''))),snaps=await Promise.all(docs.map(d=>d.get()));if(snaps.some(q=>q.metadata&&q.metadata.fromCache&&!q.exists))return;cloud=docs;
    const spare=[],atTitle=G.mode==='title',had=anySave();
    snaps.forEach((q,n)=>{const far=q.exists?parse(q.data().save):null,near=slots[n];if(!far){if(near)push(n);return}if(!near){slots[n]=far;store(n);return}
      const playing=!atTitle&&n===cur,two=!far.del&&!near.del&&(far.id!==near.id);
      if(playing){if(!far.del&&(two||(far.at>near.at&&far.time>near.time)))spare.push(far);store(n)}
      else if(far.at>near.at){if(two)spare.push(near);slots[n]=far;store(n)}else{if(two)spare.push(far);if(near.at>far.at)push(n)}});
    for(const q of spare){const n=freeSlot();if(n<0||slots.some(z=>z&&!z.del&&z.id===q.id&&z.time===q.time))continue;slots[n]=q;store(n)}
    if(atTitle){if(!live(cur)||!had){let n=-1;slots.forEach((q,k)=>{if(live(k)&&(n<0||q.at>slots[n].at))n=k});if(n>=0)cur=n}S=live(cur)||fresh();if(document.getElementById('title'))title();else if(document.getElementById('prof'))profiles()}}catch(e){}finally{linked=true;linkDone()}}
const has=k=>S.gear.includes(k),scr=i=>S.scrolls.includes(i),bladeLv=()=>BL.filter(has).length;
const sk=k=>S.skills.includes(k),ch=k=>S.charms.includes(k);
const eqLv=()=>S.eq==null?bladeLv():Math.min(S.eq,bladeLv()),ownSword=i=>i<=0||has(BL[i-1]);
// Difficulty: foe health, extra harm per hit, pace, rewards. Foes also toughen as the hero grows.
const DIFF=[{n:'Apprentice',t:'Half damage, and foes are slower. Best for younger players.',hp:.85,hurt:0,pace:1.15,grow:0,pay:1,heal:.32},{n:'Ninja',t:'The way it was made to be played.',hp:1,hurt:0,pace:1,grow:.75,pay:1,heal:.22},{n:'Master',t:'Foes are tougher, quicker and hit harder. Richer rewards.',hp:1.4,hurt:1,pace:.86,grow:1,pay:1.3,heal:.14},{n:'Legend',t:'Every mistake costs you. Find every secret first.',hp:1.8,hurt:2,pace:.74,grow:1,pay:1.6,heal:.08}];
const df=()=>DIFF[S.diff]||DIFF[1],foeHp=()=>df().hp*(1+df().grow*(S.skills.length*.03+S.forge[eqLv()]*.1));
const lands=()=>S.beaten.filter(n=>n<8).length,chimes=()=>[0,1,2,3,4,5,6,7].filter(i=>S.taken[i]&&S.taken[i].chime).length,floorNow=()=>{for(let i=8;i<13;i++)if(!S.beaten.includes(i))return i;return 12};
const diffHtml=(v)=>`<div class="diffs" role="radiogroup" aria-label="Difficulty">${DIFF.map((d,i)=>`<button type="button" class="btn df" role="radio" data-d="${i}" aria-checked="${v===i}">${d.n}</button>`).join('')}</div><p class="dt">${DIFF[v].t}</p>`;
const wireDiff=f=>ui.querySelectorAll('.df').forEach(b=>b.onclick=()=>{const v=+b.dataset.d;ui.querySelectorAll('.df').forEach(q=>q.setAttribute('aria-checked',q===b));ui.querySelector('.dt').textContent=DIFF[v].t;f(v)});
const maxKi=()=>5+(scr(1)?2:0)+(sk('well')?3:0),chgN=()=>sk('quick')?20:34,maxRice=()=>ch('bento')?5:3;
function gainXp(n){S.xp+=Math.round(n*Math.sqrt(df().pay));let up=0;while(S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;S.sp++;up=1}if(up){G.toast('Level '+S.lv+'! You earned a skill point. Spend it at the dojo.',170);Snd.fx('get');if(G.P)G.burst(G.P.x+13,G.P.y+20,26,'#ffe28a')}}

function resize(){const w=innerWidth,h=innerHeight,touch=Touch.on;VH=touch&&w>h&&h<520?460:540;const a=Math.max(1.12,Math.min(2.6,w/h));VW=Math.round(VH*a);const s=Math.min(w/VW,h/VH);DPR=Math.min(2,(devicePixelRatio||1)*s);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW*s+'px';cv.style.height=VH*s+'px';document.getElementById('stage').style.placeItems=touch&&h>w?'start center':'center';if(G.L)G.chunks=new Map();padLayout()}
function padLayout(){Touch.layout({blade:SWORDS[eqLv()].k,show:{jump:1,atk:1,bow:has('bow'),hook:has('hook'),dash:has('dash'),rice:S.rice>0}})}

const G=window.G={mode:'title',t:0,P:null,L:null,ents:[],shots:[],haz:[],parts:[],pops:[],shake:0,stop:0,boss:null,chunks:new Map(),cam:{x:0,y:0},keys:0,msg:null,
 dust(x,y,n,col='#fff'){for(let i=0;i<n;i++)this.parts.push({x,y,vx:(Math.random()-.5)*4,vy:-Math.random()*3,l:20+Math.random()*14,r:3+Math.random()*4,col})},
 burst(x,y,n,col){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=2+Math.random()*5;this.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:.15,l:18+Math.random()*18,r:2+Math.random()*4,col})}},
 toast(s,n=150){this.msg={s:say(s),n}},ghost(b){this.parts.push({x:b.x+b.w/2,y:b.y+b.h,gh:1,face:b.face,l:14,vx:0,vy:0})}};

// ---- input ----
const PSAY=[[/with the arrows or A and D/,'with the left stick'],[/Space or Z/,'A'],[/J or X/,'X'],[/K or C, aim with the arrow keys,/,'Y or LT, aim with the stick,'],[/L or V/,'B'],[/Press Shift/,'Press RB']];
const say=s=>padOn&&!Touch.on?PSAY.reduce((a,[x,y])=>a.replace(x,y),s):Touch.say(s);
const K={l:0,r:0,u:0,d:0,jump:0,atk:0,bow:0,hook:0,dash:0,rice:0},pr={};
const MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'jump',KeyZ:'jump',KeyJ:'atk',KeyX:'atk',KeyK:'bow',KeyC:'bow',KeyL:'hook',KeyV:'hook',ShiftLeft:'dash',ShiftRight:'dash',KeyR:'rice',KeyQ:'rice'};
const press=(k,on)=>{if(on&&!K[k])pr[k]=1;K[k]=on?1:0};
addEventListener('keydown',e=>{if(/TEXTAREA|INPUT/.test(e.target.tagName)&&e.code!=='Escape')return;Snd.init();
  if(e.code==='Escape'||e.code==='KeyP'){if(e.repeat)return;if(G.mode==='play')pause();else if(G.mode==='pause')resume();else if(G.mode==='cut')endScene();return}
  if(G.mode==='cut'&&/^(Space|Enter|KeyJ|KeyX|KeyZ)$/.test(e.code)&&e.target.id!=='b-skip'){e.preventDefault();if(!e.repeat)advance();return}
  if(G.mode==='map'&&!ui.classList.contains('dim')){if(/Left|KeyA/.test(e.code)){pick(-1);e.preventDefault();return}if(/^ArrowRight|KeyD/.test(e.code)){pick(1);e.preventDefault();return}if((e.code==='Enter'||e.code==='Space')&&e.target.tagName!=='BUTTON'){document.getElementById('b-in')?.click();e.preventDefault();return}}
  const k=MAP[e.code];if(k&&G.mode==='play'){if(Touch.on){Touch.on=false;Touch.show(false);resize()}press(k,true);e.preventDefault()}});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)press(k,false)});
addEventListener('blur',()=>{for(const k in K)K[k]=0;if(G.mode==='play'&&!G.bot)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play'&&!G.bot)pause()});
// Gamepad: Xbox names below. PlayStation: A is cross, B circle, X square, Y triangle.
let gp={},padOn=false;
function padMove(k){const all=[...ui.querySelectorAll('button:not(:disabled),input,textarea')].filter(b=>b.offsetParent);if(!all.length)return;const a=document.activeElement,h=all.includes(a);if(!h){(ui.querySelector('.go')||all[0]).focus();return}
  const A=a.getBoundingClientRect(),ax=A.x+A.width/2,ay=A.y+A.height/2;let best=null,bd=1e9;for(const b of all){if(b===a)continue;const q=b.getBoundingClientRect(),dx=q.x+q.width/2-ax,dy=q.y+q.height/2-ay,m=k==='l'?-dx:k==='r'?dx:k==='u'?-dy:dy,o=k==='l'||k==='r'?Math.abs(dy):Math.abs(dx);if(m<8||((k==='l'||k==='r')&&o>40))continue;const d=m+o*(k==='l'||k==='r'?3:.6);if(d<bd){bd=d;best=b}}
  if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'center'})}}
function pollPad(){let g=null;try{g=navigator.getGamepads&&[...navigator.getGamepads()].find(q=>q&&q.connected!==false&&q.buttons.length>9)}catch(e){}if(!g){gp={};return}
  const b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.4)),x=g.axes[0]||0,y=g.axes[1]||0,n={l:b(14)||x<-.4,r:b(15)||x>.4,u:b(12)||y<-.55,d:b(13)||y>.55,jump:b(0),atk:b(2),bow:b(3)||b(6),hook:b(1)||b(4),dash:b(5)||b(7),rice:b(8),start:b(9)};
  {const q=Math.hypot(g.axes[2]||0,g.axes[3]||0)>.45?[g.axes[2],g.axes[3]]:Math.hypot(x,y)>.45?[x,y]:null,m=q&&Math.hypot(...q);G.padVec=q?{x:q[0]/m,y:q[1]/m}:null}
  for(const k in n){if(n[k]===!!gp[k])continue;if(n[k]){Snd.init();if(!padOn){padOn=true;document.body.classList.add('padnav')}if(Touch.on){Touch.on=false;Touch.show(false);resize()}}
    if(k==='start'){if(n[k]){if(G.mode==='play')pause();else if(G.mode==='pause')resume()}}
    else if(G.mode==='play')press(k,n[k]);
    else if(n[k]){if('lrud'.includes(k))padMove(k);else if(k==='jump'){const a=document.activeElement;(a&&ui.contains(a)&&a.click&&!a.disabled?a:ui.querySelector('.go')||ui.querySelector('.btn'))?.click()}
      else if(k==='hook'){if(b(1))(document.getElementById('b-x')||(ui.classList.contains('dim')?document.getElementById('b-ok'):null))?.click();else if(G.mode==='map'&&!ui.classList.contains('dim'))pick(-1)}
      else if(k==='dash'&&G.mode==='map'&&!ui.classList.contains('dim'))pick(1)}}
  gp=n}
addEventListener('gamepadconnected',()=>G.toast('Controller connected.',120));
Touch.bind(press);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!Touch.on){Touch.on=true;resize();if(G.mode==='play')setMode('play')}},true);
addEventListener('pointerup',()=>Snd.init());
pauseb.onclick=()=>pause();

// ---- screens ----
function show(html,cls=''){const was=ui.contains(document.activeElement)?document.activeElement.id:'';ui.className='on '+cls;ui.innerHTML=html;ui.querySelectorAll('canvas[data-i]').forEach(k=>{k.width=96;k.height=96;k.style.width=k.style.height='48px';const q=k.getContext('2d');q.translate(48,48);q.scale(2.4,2.4);k.dataset.i==='heart'?icon(q,'heart'):k.dataset.i==='chime'?chimeArt(q):icon2(q,k.dataset.i)});ui.querySelectorAll('canvas[data-fit]').forEach(k=>{k.width=132;k.height=156;const q=k.getContext('2d');q.translate(66,142);q.scale(1.95,1.95);isamu(q,{t:40,pose:'idle',lv:eqLv(),g:{},charge:0,fit:+k.dataset.fit,band:+k.dataset.band})});const w=was&&document.getElementById(was),g=w&&w.tagName==='BUTTON'&&!w.disabled&&was!=='b-ok'?w:ui.querySelector('.go');if(g)g.focus({preventScroll:true})}
const hide=()=>{ui.className='';ui.innerHTML=''},on=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{Snd.init();f(e)}};
const KEYS=[['Move','Arrows or A D'],['Jump','Space or Z'],['Sword','J or X'],['Aim up, bounce down','Hold up or down'],['Bow','Hold K or C, aim, let go'],['Hook','L or V'],['Shadow step','Shift'],['Eat rice ball','R or Q'],['Drop through ledge','Down and jump'],['Pause','Esc or P']];
const TKEYS=[['Move','Left thumb stick'],['Jump','Arrow, hold for height'],['Sword','Sword button'],['Cut overhead','Stick up and sword'],['Bounce on foes','Stick down and sword, in the air'],['Drop through ledge','Stick down and jump'],['Bow','Hold, drag to aim, let go'],['Bow, hook, step','Appear when you find them'],['Heal','Rice ball']];
const PKEYS=[['Move','Left stick or D-pad'],['Jump','A (cross)'],['Sword','X (square)'],['Bow','Hold Y or LT, aim, let go'],['Aim','Right or left stick'],['Hook','B or LB'],['Shadow step','RB or RT'],['Eat rice ball','View (share)'],['Drop through ledge','Down and jump'],['Pause','Menu (options)']];
const keysHtml=()=>'<div class="keys">'+(Touch.on?TKEYS:padOn?PKEYS:KEYS).map(k=>`<div><span>${k[0]}</span><b>${k[1]}</b></div>`).join('')+'</div>';
const opts=()=>`<label><input type="checkbox" id="o-snd" ${Snd.on?'checked':''}>Sound and music</label>${live(cur)?'<b>Difficulty</b>'+diffHtml(S.diff):''}${Touch.on?`<label><input type="checkbox" id="o-left" ${Touch.pref.left?'checked':''}>Left-handed: stick on the right</label><div class="row" role="group" aria-label="Button size"><b>Button size</b>${[['Small',.85],['Medium',1],['Large',1.18]].map(q=>`<button class="btn sz" data-z="${q[1]}" aria-pressed="${Touch.pref.size===q[1]}">${q[0]}</button>`).join('')}</div>`:''}`;
const wireOpts=()=>{const lf=document.getElementById('o-left');if(lf)lf.onchange=()=>{Touch.pref.left=lf.checked;Touch.save()};ui.querySelectorAll('.sz').forEach(b=>b.onclick=()=>{Touch.pref.size=+b.dataset.z;Touch.save();ui.querySelectorAll('.sz').forEach(q=>q.setAttribute('aria-pressed',q===b))});const a=document.getElementById('o-snd');wireDiff(v=>{S.diff=v;if(live(cur))save()});if(a)a.onchange=()=>Snd.mute(!a.checked);};
function setMode(m){G.mode=m;for(const k in K)K[k]=0;for(const k in pr)delete pr[k];const p=m==='play';pauseb.classList.toggle('on',p);Touch.show(p&&Touch.on);if(p)padLayout();if(p)cv.focus({preventScroll:true})}
function title(){setMode('title');G.sky=null;Snd.play(8);show(`<div id="title"><h1>Isamu and the Stolen Winds</h1><p>Emperor Kurogane has chained eight lands to his palace and stolen the winds that kept them free. One ninja still has a sword.</p><p class="turn">Turn your phone sideways for a bigger view.</p><div class="row">${anySave()?`<button class="btn go" id="b-go">Continue${S.name?' as '+esc(S.name):''}</button><button class="btn" id="b-prof">Profiles</button>`:'<button class="btn go" id="b-new">Begin</button>'}<button class="btn" id="b-how">Controls and save code</button></div></div>`);
  on('b-go',()=>ready(()=>live(cur)?toMap():profiles()));on('b-prof',()=>ready(profiles));on('b-new',()=>ready(()=>anySave()?profiles():naming(0)));on('b-how',how)}
const esc=t=>String(t).replace(/[&<>"']/g,q=>'&#'+q.charCodeAt(0)+';');
// Give the saves from other devices a moment to arrive before anyone starts to play
function ready(f){if(linked||!window.claude||!claude.use)return f();ui.querySelectorAll('.btn').forEach(b=>b.disabled=true);const p=document.createElement('p');p.setAttribute('role','status');p.textContent='Looking for your saves...';(document.getElementById('title')||ui).append(p);Promise.race([linkWait,new Promise(q=>setTimeout(q,7000))]).then(f)}
const clock=t=>{const m=t/3600|0;return m<60?m+' min':(m/60|0)+' h '+m%60+' min'};
function profiles(sure=-1){setMode('title');show(`<div class="card wide" id="prof"><div class="row head"><h2>Profiles</h2><button class="btn" id="b-ok">Back</button></div>${slots.map((q,n)=>{const p=live(n);return p?`<div class="item prof"><canvas data-fit="${p.fit}" data-band="${p.band}"></canvas><div><b>${esc(p.name||'Isamu')}</b><small>${p.beaten.includes(12)?'The winds are home':p.beaten.includes(7)?'Climbing the tower':p.beaten.length+' of 8 lands'}, level ${p.lv}, ${DIFF[p.diff].n}, ${clock(p.time)}</small></div><div class="row"><button class="btn${n===cur?' go':''}" id="p${n}">Play</button><button class="btn" id="d${n}">${sure===n?'Delete for good?':'Delete'}</button></div></div>`:`<div class="item prof empty"><span></span><div><b>Empty</b><small>Start a new journey here.</small></div><div class="row"><button class="btn" id="n${n}">New game</button></div></div>`}).join('')}</div>`,'dim');
  on('b-ok',title);slots.forEach((q,n)=>{on('p'+n,()=>{use(n);G.sel=null;toMap()});on('n'+n,()=>naming(n));on('d'+n,()=>{if(sure!==n)return profiles(n);slots[n]={del:1,at:Date.now()};store(n);if(n===cur){const k=slots.findIndex((z,m)=>live(m));use(k<0?0:k)}profiles()})})}
function naming(n){show(`<div class="card"><h2>Who is playing?</h2><p>Pick a nickname for this profile. Each profile keeps its own journey, gear and outfits.</p><input id="nick" type="text" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Nickname" placeholder="Nickname"><b>Difficulty</b>${diffHtml(1)}<p class="fine">You can change this whenever you pause.</p><div class="row"><button class="btn go" id="b-ok">Start</button><button class="btn" id="b-x">Back</button></div></div>`,'dim');
  let dv=1;wireDiff(v=>dv=v);const go=()=>{const nm=document.getElementById('nick').value.trim().slice(0,14);cur=n;S={...fresh(),id:Math.random().toString(36).slice(2,12)+Date.now().toString(36).slice(-6),name:nm,diff:dv};G.sel=0;save();scene('open',()=>enter(0))};on('b-ok',go);on('b-x',()=>anySave()?profiles():title());document.getElementById('nick').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}
function how(){show(`<div class="card"><h2>Controls</h2>${keysHtml()}${opts()}<p>Your progress saves by itself. This code is a spare copy of ${S.name?esc(S.name)+"'s":'this'} profile. Load it on any device and it fills an empty profile there.</p><textarea id="code" aria-label="Save code" spellcheck="false">${btoa(JSON.stringify(S))}</textarea><div class="row"><button class="btn go" id="b-ok">Done</button><button class="btn" id="b-load">Load code</button><button class="btn" id="b-copy">Copy code</button></div><p id="note" role="status"></p></div>`,'dim');wireOpts();on('b-ok',title);
  on('b-copy',()=>{const t=document.getElementById('code');t.select();const ok=()=>note.textContent='Copied.',no=()=>note.textContent='Select the code and copy it by hand.';const note=document.getElementById('note');try{navigator.clipboard.writeText(t.value).then(ok,no)}catch(e){no()}});
  on('b-load',()=>{const n=document.getElementById('note');try{const o=JSON.parse(atob(document.getElementById('code').value.trim()));if(!good(o))throw 0;const k=freeSlot();if(k<0){n.textContent='All five profiles are full. Delete one first.';return}cur=k;S=clean(o);save();n.textContent='Loaded as a new profile. Press Done, then Continue.'}catch(e){n.textContent='That code did not work. Check that you copied all of it.'}})}
// ---- the stage for story scenes ----
let C=null;
function stage(){const q={A:{},order:[],front:[],behind:[],t:0,shk:0,ttl:'',sparks:[],W:WORLDS[0],
  bg(w,o={}){q.W=o.nosun?{...WORLDS[w],nosun:1}:WORLDS[w];q.o=o;q.skyArt=makeSky(q.W);q.plain=null;q.seed=w},sky(w,cols){q.W={...WORLDS[w],pal:{...WORLDS[w].pal,sky:cols,tree:''},name:'stage sky'};q.o={bare:1};q.skyArt=makeSky(q.W);q.plain=1},
  add(id,o){q.A[id]={id,x:480,y:0,f:1,s:CAST[id].s,alpha:1,...o};if(o.s)q.A[id].s=o.s;if(!q.order.includes(id))q.order.push(id)},
  clear(){q.A={};q.order=[];q.front=[];q.behind=[];q.sparks=[];q.tick=null;q.sea=q.ring=q.fast=q.dance=0},
  layer(f){q.front.push(f);return f},layerBack(f){q.behind.push(f)},back(f){q.behind.push(f)},fade(){},
  music(n){Snd.play(n)},fx(k){Snd.fx(k)},note(f){Snd.tone(f,.9,'triangle',.3);Snd.tone(f*2,.6,'sine',.12)},shake(n){q.shk=n},spark(x,y){q.sparks.push([x,y,q.t])},title(s,small){q.ttl=s;q.small=small;const l=document.getElementById('cap');if(l)l.textContent=s},
  *wait(n){for(let i=0;i<n&&!q.hurry;i++)yield;q.hurry=0},
  *cut(){for(let i=1;i<=16;i++){q.dark=i/16;yield}q.ttl='';q.open=16},
  *go(id,x,n){const a=q.A[id],x0=a.x;a.mv=1;a.f=x>x0?1:-1;const f=a.f;for(let i=1;i<=n;i++){a.x=x0+(x-x0)*(i/n);yield}a.mv=0;a.f=f},
  *hop(id,n=20){const a=q.A[id],y=a.y;Snd.fx('jump');for(let i=1;i<=n;i++){a.y=y+Math.sin(Math.PI*i/n)*n*1.5;yield}a.y=y},
  *count(L){for(const s of L){q.title(s);Snd.fx('tele');yield*q.wait(48)}q.title('')},
  *hold(){q.stay=1;q.next=0;while(!q.next)yield},
  *say(id,text){const a=q.A[id],who=document.getElementById('who'),el=document.getElementById('line'),box=document.getElementById('talk');if(!box)return;who.textContent=CAST[id].n;who.style.background=CAST[id].c;document.getElementById('full').textContent=CAST[id].n+': '+text;box.classList.add('up');q.talking=1;if(document.activeElement!==document.getElementById('b-ok'))document.getElementById('b-ok').focus({preventScroll:true});if(a)a.talk=1;let n=calm?text.length:0;q.next=0;
    while(!q.next){if(n<text.length){n=Math.min(text.length,n+.95);if(q.t%5===0)Snd.tone(150+(id.charCodeAt(0)*37%170)+(q.t%3)*14,.04,'triangle',.07)}el.textContent=text.slice(0,Math.ceil(n));if(q.next&&n<text.length)n=text.length;yield;if(q.next&&n<text.length){n=text.length;q.next=0;el.textContent=text}}
    q.next=0;q.talking=0;if(a)a.talk=0;box.classList.remove('up')}};return q}
function scene(key,done){hide();setMode('cut');G.L=null;G.boss=null;C=stage();C.key=key;C.done=done;C.co=SCENES[key](C);C.open=16;show(`<div class="card talk" id="talk"><b id="who"></b><p id="line" aria-hidden="true"></p><p class="sr" id="full"></p><button class="btn go" id="b-ok">Next</button></div><p class="sr" id="cap" role="status"></p><button class="btn" id="b-skip">Skip scene</button>`,'low cut');on('b-ok',advance);on('b-skip',endScene)}
function advance(){if(!C)return;Snd.init();if(C.talking||C.stay)C.next=1;else if(C.key==='end')C.hurry=1}
function endScene(){if(!C)return;const d=C.done;C=null;Snd.stop();hide();d()}
ui.addEventListener('click',e=>{if(G.mode==='cut'&&!e.target.closest('button'))advance()});
function cutStep(){G.t++;if(!C)return;C.t++;if(C.shk>0)C.shk--;if(C.open>0){C.open--;C.dark=C.open/16}if(C.tick)C.tick(C.t);if(C.ring&&C.t%46===0)Snd.tone([1046,1318,1568,880][(C.t/46|0)%4],.8,'sine',.12);if(C.co.next().done)endScene()}
function drawCut(){const q=C,k=Math.min(1,VW/740),t=G.t;if(!q||!q.skyArt)return;const sh=calm?0:q.shk*.35,W=q.W,p=W.pal;drawSky(c,q.skyArt,W,300+(q.fast?t*9:0),0,VW,VH,t);if(q.o.night){c.fillStyle='rgba(28,22,78,.6)';c.fillRect(0,0,VW,VH);for(let i=0;i<40;i++)path(c,'#fff',oval((i*197)%VW,(i*83)%240,1.2+(i%3)*.5))}
  c.save();const lift=VH<500?74:0;c.translate(VW/2+(Math.random()-.5)*sh,(1-k)*FL*.8-lift+(Math.random()-.5)*sh);c.scale(k,k);c.translate(-480,0);const x0=480-VW/2/k-20,x1=480+VW/2/k+20;
  for(const f of q.behind)f(c,t);
  if(!q.plain&&!q.sea){const r=rng(q.seed*31+7);if(!q.o.noTrees)for(let i=0;i<7;i++){const x=-60+i*180+r()*60;if(x<330||x>620||i%2)tree(c,p.tree,x-(q.fast?0:0),FL+4,.85+r()*.45,rng(i*13+q.seed),p)}for(let i=0;i<9;i++)decor(c,p.tree,-80+i*140+r()*50,FL+2,rng(i*7+q.seed),p);
    path(c,p.dirt,b=>{b.rect(x0,FL+6,x1-x0,400)});c.fillStyle=p.dirt2;c.globalAlpha=.5;c.fillRect(x0,FL+62,x1-x0,400);c.globalAlpha=1;for(let i=0;i<16;i++)path(c,p.dirt2,oval(x0+r()*(x1-x0),FL+34+r()*130,7+r()*12,5+r()*5));path(c,p.top2,b=>b.rect(x0,FL,x1-x0,17));path(c,W.ice?'#dff2ff':p.top,b=>b.rect(x0,FL-5,x1-x0,14));line(c,'rgba(255,255,255,.5)',2.4,x0,FL-3,x1,FL-3);if(q.o.night){c.fillStyle='rgba(28,22,78,.55)';c.fillRect(x0,FL-6,x1-x0,500)}}
  const actors=()=>{for(const id of q.order){const a=q.A[id];if(!a)continue;let y=a.y;if(a.float)y+=Math.sin(t*.05+a.x)*7;if(a.dance)y+=Math.abs(Math.sin(t*.11+a.dance*.8))*20;if(a.hopping)y+=Math.abs(Math.sin(t*.13))*26;if(a.talk&&!a.float)y+=Math.abs(Math.sin(t*.2))*3;if(!a.float&&!q.sea)footShadow(c,a.x,FL,Math.max(10,24*a.s-y*.1));c.save();c.globalAlpha=a.alpha;c.translate(a.x,FL-y);if(a.dance)c.rotate(Math.sin(t*.11+a.dance)*.1);if(a.tilt)c.rotate(Math.sin(t*.05)*.05);const f=a.dance&&(t/52|0)%2?-a.f:a.f;c.scale(a.s*f,a.s);CAST[id].d(c,t,{...a,y});if(a.cup){c.save();c.translate(21,-27);teaCup(c);c.restore()}c.restore();if(a.sleep)for(let i=0;i<3;i++){const z=((t+i*40)%120)/120;c.globalAlpha=1-z;cap(c,'z',a.x-60-z*40,FL-190-z*60,18+z*16);c.globalAlpha=1}}};
  if(q.sea){actors();for(const f of q.front)f(c,t)}else if(q.key==='end'&&q.temple&&q.o.noTrees&&!q.dance&&q.front.length&&q.A.shade){q.front[0](c,t);actors();for(const f of q.front.slice(1))f(c,t)}else if(q.key==='open'){q.front[0]&&q.front[0](c,t);q.front.slice(1).forEach(f=>f(c,t));actors()}else if(q.fast){q.front.forEach(f=>f(c,t));actors()}else{actors();for(const f of q.front)f(c,t)}
  for(const[x,y,s]of q.sparks)burstAt(c,x,y,(q.t-s)/34,'#ffe28a',62);c.restore();if(!q.plain)drawAir(c,p.tree,calm?0:t,0,0,VW,VH);
  if(q.ttl){const z=q.small?25:46;c.font=`${q.small?700:400} ${z}px ${q.small?'"Zen Maru Gothic",system-ui,sans-serif':'"Potta One","Zen Maru Gothic",sans-serif'}`;const ls=wrap(q.ttl,Math.min(760,VW-60)),y=q.small?VH-(ls.length*34)-26:VH*.3;if(q.small)path(c,'rgba(26,22,58,.78)',rr(-10,y-6,VW+20,ls.length*34+60,0));ls.forEach((l,i)=>q.small?TXT(l.trim(),VW/2,y+30+i*34,z,'#fff','center','700',0):cap(c,l.trim(),VW/2,y+i*54,z))}
  if(q.dark>0){c.globalAlpha=Math.min(1,q.dark);c.fillStyle='#1a1638';c.fillRect(0,0,VW,VH);c.globalAlpha=1}}
// Replay any scene already seen, and read the master's letters again
function tales(back){const L=TALES.filter(q=>q[2](S)),T=[8,9,10,11].filter(i=>S.taken[i]&&S.taken[i].letter);show(`<div class="card wide"><div class="row head"><h2>The story so far</h2><button class="btn go" id="b-ok">Close</button></div><p>Watch any scene again.</p><div class="row">${L.map(q=>`<button class="btn" id="y-${q[0]}">${q[1]}</button>`).join('')}</div>${T.length?`<h3>Letters from Master Sumi</h3>${T.map(i=>`<div class="item"><canvas data-i="scroll"></canvas><p>${LETTERS[i-8]}</p></div>`).join('')}`:''}</div>`,'dim');on('b-ok',back);for(const q of L)on('y-'+q[0],()=>scene(q[0],()=>{toMap();tales(mapUi)}))}
const climb=i=>i===12&&!S.beaten.includes(12)&&!S.cp[12]?scene('roof',()=>enter(12)):enter(i);
const unlocked=i=>i===0||S.beaten.includes(i-1);
const towerCard=()=>{S.tower=1;save();setMode('sub');Snd.fx('gong');show(`<div class="card"><h2>The tower rises</h2><p>Its doors answer only to wind chimes. You have found <b>${chimes()} of 8</b>. The first door asks for ${WORLDS[8].need}, and each one asks for more.</p><p>Chimes wait in the hidden room of every land. The secret compass in Town points to the doors.</p><div class="row"><button class="btn go" id="b-ok">Look up</button></div></div>`,'dim');on('b-ok',()=>{G.sel=8;toMap()})};
function toMap(){if(!S.tower&&[0,1,2,3,4,5,6,7].every(i=>S.beaten.includes(i))){scene('rise',towerCard);return}setMode('map');G.boss=null;G.L=null;Snd.play(8);if(G.sel==null||!unlocked(G.sel)){G.sel=0;for(let i=0;i<9;i++)if(unlocked(i))G.sel=i}mapUi()}
function pick(d){const n=G.sel+d;if(n>=0&&n<9&&unlocked(n)){G.sel=n;Snd.fx('coin');mapUi()}else Snd.fx('no')}
function found(i){const t=S.taken[i]||{};return[t.heart,t.scroll,t.chime].filter(Boolean).length}
function mapUi(){if(G.sel===8)return towerUi();const i=G.sel,w=WORLDS[i];show(`<div class="card mapc" style="gap:8px;padding:14px 18px"><div class="row" style="justify-content:space-between"><h2 style="font-size:24px">${w.name}</h2><b>${S.beaten.includes(i)?'Freed':'In chains'} · secrets ${found(i)} of 3</b></div><div class="row"><button class="btn" id="b-l" aria-label="Previous land">Back</button><button class="btn go" id="b-in">${S.cp[i]&&!S.beaten.includes(i)?'Resume at shrine':'Enter'}</button><button class="btn" id="b-r" aria-label="Next land">Next</button><button class="btn" id="b-shop">Town</button><button class="btn${S.sp?' gold':''}" id="b-dojo">Dojo${S.sp?' ('+S.sp+')':''}</button><button class="btn" id="b-kit">Gear</button><button class="btn" id="b-t">Profiles</button></div></div>`,'low');
  on('b-l',()=>pick(-1));on('b-r',()=>pick(1));on('b-in',()=>enter(i));on('b-shop',()=>shop());on('b-dojo',dojo);on('b-kit',kit);on('b-t',()=>profiles());document.getElementById('b-l').disabled=i===0;document.getElementById('b-r').disabled=!unlocked(i+1)}
function towerUi(){const now=floorNow(),i=G.floor=Math.min(G.floor==null?now:G.floor,now),w=WORLDS[i],c=chimes(),shut=c<w.need;const nm=q=>q===12?'Roof':'Floor '+(q-7);show(`<div class="card mapc" style="gap:8px;padding:14px 18px"><div class="row" style="justify-content:space-between"><h2 style="font-size:24px">${w.name}</h2><b>${S.beaten.includes(i)?'Cleared':'In chains'} · ${c} of 8 chimes</b></div>${shut?`<p><b>This door needs ${w.need} wind chimes.</b> Search the lands for hidden rooms.</p>`:''}<div class="row floors">${[8,9,10,11,12].map(q=>`<button class="btn${q===i?' sel':''}" id="fl${q}" aria-pressed="${q===i}" ${q>now?'disabled':''}>${nm(q)}</button>`).join('')}${S.beaten.includes(12)?'<button class="btn gold" id="b-end">Watch the ending</button>':''}</div><div class="row"><button class="btn" id="b-l" aria-label="Previous land">Back</button><button class="btn go" id="b-in" ${shut?'disabled':''}>${S.cp[i]&&!S.beaten.includes(i)?'Resume at shrine':'Enter'}</button><button class="btn" id="b-shop">Town</button><button class="btn${S.sp?' gold':''}" id="b-dojo">Dojo${S.sp?' ('+S.sp+')':''}</button><button class="btn" id="b-kit">Gear</button><button class="btn" id="b-t">Profiles</button></div></div>`,'low');
  on('b-l',()=>pick(-1));on('b-in',()=>climb(i));on('b-end',()=>scene('end',toMap));on('b-shop',()=>shop());on('b-dojo',dojo);on('b-kit',kit);on('b-t',()=>profiles());for(const q of[8,9,10,11,12])on('fl'+q,()=>{G.floor=q;mapUi()})}
cv.addEventListener('pointerdown',e=>{Snd.init();if(G.mode!=='map')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VW,y=(e.clientY-r.top)/r.height*VH;for(let i=0;i<9;i++){const p=isle(i);if(Math.hypot(p.x-x,p.y-y)<55&&unlocked(i)){G.sel=i;mapUi()}}});
const pay=n=>{S.coins-=n;save();Snd.fx('coin')};
const goodHas=k=>k==='rice'?S.rice:k==='tal'?S.tal:k==='armor'||k==='cord'?S[k]:ch(k)?1:0;
const TABS=[['goods','Goods'],['forge','Blacksmith'],['tailor','Tailor']];
function shop(tab='goods',note=''){const buy=(id,cost,own,label='')=>`<button class="btn" id="${id}" ${own||S.coins<cost?'disabled':''}>${own||cost+' coins'}</button>`;let h='';
  if(tab==='goods')h=GOODS.map((g,i)=>{const most=g[0]==='rice'?maxRice():g[4],n=goodHas(g[0]),full=n>=most?(g[0]==='rice'||g[0]==='tal'?'Full':'Owned'):'';return`<div class="item"><canvas data-i="${g[0]}"></canvas><div><b>${g[1]}${g[0]==='rice'?' ('+n+' of '+most+')':''}</b><small>${g[2]}</small></div>${buy('g'+i,g[3],full)}</div>`}).join('');
  else if(tab==='forge')h='<p>Pick the sword you carry, and pay the smith to strengthen it.</p>'+SWORDS.map((w,i)=>{if(!ownSword(i))return'';const l=S.forge[i],eq=eqLv()===i;return`<div class="item sword"><canvas data-i="${w.k}"></canvas><div><b>${w.n}${l?' +'+l:''}</b><small>${w.t} Power ${w.d[l]}${l<3?', next '+w.d[l+1]:''}</small></div><div class="row"><button class="btn${eq?' sel':''}" id="e${i}" aria-pressed="${eq}">${eq?'Carried':'Carry'}</button>${buy('f'+i,l<3?forgeCost(i,l):0,l>2?'Finest':'')}</div></div>`}).join('');
  else h=`<div class="fits">${FITS.map((f,i)=>{const o=S.fits.includes(i),u=S.fit===i;return`<button class="fit${u?' sel':''}" id="o${i}" aria-pressed="${u}" ${!o&&S.coins<f[1]?'disabled':''}><canvas data-fit="${i}" data-band="${S.band}"></canvas><b>${f[0]}</b><small>${u?'Wearing':o?'Wear':f[1]+' coins'}</small></button>`}).join('')}</div><h3>Headband</h3><div class="fits bands">${BANDS.map((f,i)=>{const o=S.bands.includes(i),u=S.band===i;return`<button class="fit${u?' sel':''}" id="h${i}" aria-pressed="${u}" ${!o&&S.coins<f[1]?'disabled':''}><i style="background:${f[2]||'linear-gradient(90deg,#f0452c,#ffc531,#45b84e,#35a7f0,#9b5cf0)'}"></i><b>${f[0]}</b><small>${u?'Wearing':o?'Wear':f[1]+' coins'}</small></button>`}).join('')}</div>`;
  const y=ui.scrollTop;show(`<div class="card wide"><div class="row head"><h2>Town</h2><b class="purse">${S.coins} coins</b><button class="btn go" id="b-ok">Leave</button></div><div class="row tabs" role="group" aria-label="Shops">${TABS.map(t=>`<button class="btn${t[0]===tab?' sel':''}" id="t-${t[0]}" aria-pressed="${t[0]===tab}">${t[1]}</button>`).join('')}</div>${note?`<p role="status"><b>${note}</b></p>`:''}${h}</div>`,'dim');if(shop.last===tab)ui.scrollTop=y;else ui.scrollTop=0;shop.last=tab;
  on('b-ok',()=>{shop.last='';mapUi()});TABS.forEach(t=>on('t-'+t[0],()=>shop(t[0])));
  if(tab==='goods')GOODS.forEach((g,i)=>on('g'+i,()=>{const k=g[0];if(k==='rice')S.rice++;else if(k==='tal'||k==='armor'||k==='cord')S[k]=1;else{S.charms.push(k);if(k==='oil')S.max+=2}pay(g[3]);shop(tab)}));
  if(tab==='forge')SWORDS.forEach((w,i)=>{on('e'+i,()=>{S.eq=i===bladeLv()?null:i;save();Snd.fx('clink');shop(tab)});on('f'+i,()=>{const c=forgeCost(i,S.forge[i]);S.forge[i]++;pay(c);Snd.fx('gong');shop(tab,w.n+' is now +'+S.forge[i]+'.')})});
  if(tab==='tailor'){FITS.forEach((f,i)=>on('o'+i,()=>{if(!S.fits.includes(i)){S.fits.push(i);pay(f[1])}S.fit=i;save();shop(tab)}));BANDS.forEach((f,i)=>on('h'+i,()=>{if(!S.bands.includes(i)){S.bands.push(i);pay(f[1])}S.band=i;save();shop(tab)}))}}
function dojo(){const gift=S.gift;if(gift){delete S.gift;save()}const y=ui.scrollTop;show(`<div class="card wide"><div class="row head"><h2>Dojo</h2><b class="purse">${S.sp} skill point${S.sp===1?'':'s'}</b><button class="btn go" id="b-ok">Leave</button></div>${gift?`<p><b>Your journey so far has earned you ${gift} skill points.</b></p>`:''}<p>Level ${S.lv}. Defeat foes to earn the next point: ${S.xp} of ${xpNeed(S.lv)}.</p><div class="meter"><i style="width:${Math.min(100,S.xp/xpNeed(S.lv)*100)}%"></i></div><div class="tree">${TREE.map(b=>`<section><h3>${b[0]}</h3>${b[1].map((k,i)=>{const got=sk(k[0]),open=i===0||sk(b[1][i-1][0]),can=open&&!got&&S.sp>=k[2];return`<div class="skill${got?' got':open?'':' shut'}"><b>${k[1]}</b><small>${say(k[3])}</small>${got?'<em>Learned</em>':`<button class="btn" id="k-${k[0]}" ${can?'':'disabled'}>${open?`Learn for ${k[2]} point${k[2]>1?'s':''}`:'Learn the one above first'}</button>`}</div>`}).join('')}</section>`).join('')}</div></div>`,'dim');ui.scrollTop=y;
  on('b-ok',mapUi);for(const b of TREE)for(const k of b[1])on('k-'+k[0],()=>{S.sp-=k[2];S.skills.push(k[0]);if(k[0]==='heart')S.max+=2;save();Snd.fx('get');dojo()})}
function kitHtml(){const g=Object.keys(GEAR);return`<div class="item"><canvas data-i="wak"></canvas><div><b>Short sword</b><small>Your master's blade.</small></div></div>`+g.map(k=>has(k)?`<div class="item"><canvas data-i="${k}"></canvas><div><b>${GEAR[k].name}</b><small>${say(GEAR[k].text)}</small></div></div>`:'').join('')+GOODS.filter(g=>g[0]!=='rice'&&goodHas(g[0])).map(g=>`<div class="item"><canvas data-i="${g[0]}"></canvas><div><b>${g[1]}</b><small>${g[2]}</small></div></div>`).join('')+S.scrolls.map(i=>`<div class="item"><canvas data-i="scroll"></canvas><div><b>${SCROLLS[i][0]}</b><small>${SCROLLS[i][1]}</small></div></div>`).join('')}
function kit(){show(`<div class="card"><h2>Gear and scrolls</h2><div class="row"><button class="btn" id="b-tale">Story so far</button></div>${kitHtml()}<div class="row"><button class="btn go" id="b-ok">Close</button></div></div>`,'dim');on('b-ok',mapUi);on('b-tale',()=>tales(mapUi))}
function pause(){setMode('pause');show(`<div class="card"><h2>Paused</h2><div class="row"><button class="btn go" id="b-ok">Resume</button><button class="btn" id="b-g">Gear</button><button class="btn" id="b-map">Leave to map</button></div>${opts()}${keysHtml()}</div>`,'dim');wireOpts();on('b-ok',resume);on('b-map',()=>{save();toMap()});on('b-g',()=>{show(`<div class="card"><h2>Gear and scrolls</h2>${kitHtml()}<div class="row"><button class="btn go" id="b-ok">Back</button></div></div>`,'dim');on('b-ok',pause)})}
function resume(){hide();setMode('play')}
function gotCard(ic,name,text){Snd.fx('get');setMode('pause');show(`<div class="card" style="text-align:center;justify-items:center"><canvas data-i="${ic}"></canvas><h2>${name}</h2><p>${say(text)}</p><button class="btn go" id="b-ok" disabled>Take it</button></div>`,'dim');const cn=ui.querySelector('canvas');cn.style.width=cn.style.height='96px';setTimeout(()=>{const b=document.getElementById('b-ok');if(b){b.disabled=false;b.focus()}},450);on('b-ok',resume)}
const FREED=['The first kite rises over the meadow. Children run after its shadow.','The bamboo leans one way, then the other. It is dancing.','Sails fill across the harbor. The captain\'s own crew cuts the last rope and cheers.','Old Bedrock settles back into the hillside and sleeps, moss and blossom and all.','Rumble sets down his sticks. The rain that follows is only rain.','The forges go cold. Mother Cinder watches the kite go up and says nothing at all.','Yukari gives back the moon. It was only borrowed, she says, and bows.',''];
function victory(i){if(i>7)return towerWon(i);const first=!S.beaten.includes(i);if(first){S.beaten.push(i);S.max+=2}const pz=Math.round(((first?40:20)+i*(first?15:8))*df().pay);S.coins+=pz;gainXp((first?60:30)+i*20);delete S.cp[i];if(S.open[i])delete S.open[i].mid;save();setMode('sub');Snd.stop();Snd.fx('get');
  if(i===7){show(`<div class="card"><h2>The palace is empty</h2><p>Captain Tetsu lowers his broken shield. "He is not here," he says. "He took the winds and climbed. I was only told to buy him time."</p><p>The people give you <b>${pz} coins</b>.${S.sp?` You have <b>${S.sp} skill point${S.sp>1?'s':''}</b> to spend at the dojo.`:''}</p><div class="row"><button class="btn go" id="b-ok">Onward</button></div></div>`,'dim')}
  else if(i===99){Snd.play(8);const h=S.time/216000|0,m=(S.time/3600|0)%60;show(`<div class="card"><h2>The winds come home</h2><p>The Emperor's crown falls a long way. Then every chain in the sky lets go at once, and eight islands rise like held breath.</p><p>Isamu ties his headband to the last kite and lets it climb.</p><p><b>Journey ${h} h ${m} min · falls ${S.deaths} · secrets ${[0,1,2,3,4,5,6,7].reduce((a,q)=>a+found(q),0)} of 24</b></p><div class="row"><button class="btn go" id="b-ok">Return to the map</button></div></div>`,'dim')}
  else show(`<div class="card"><h2>${WORLDS[i].name} is free</h2><p>${FREED[i]}</p><p>The people give you <b>${pz} coins</b>.${S.sp?` You have <b>${S.sp} skill point${S.sp>1?'s':''}</b> to spend at the dojo.`:''}</p>${first?'<p><b>You gained a life lantern.</b> The way to '+WORLDS[i+1].name+' is open.</p>':''}<div class="row"><button class="btn go" id="b-ok">Onward</button></div></div>`,'dim');
  on('b-ok',()=>{if(first&&i<7){G.sel=i+1;scene('l'+i,toMap)}else toMap()})}
function towerWon(i){const first=!S.beaten.includes(i),pz=Math.round((first?120:50)*(1+(i-8)*.25)*df().pay);if(first){S.beaten.push(i);S.sp++}S.coins+=pz;gainXp(first?220:120);delete S.cp[i];delete S.open[i];save();setMode('sub');Snd.stop();Snd.fx('get');G.floor=null;
  if(i<12){const n=WORLDS[i+1],c=chimes();show(`<div class="card"><h2>${i<11?'Floor '+(i-7)+' is clear':'Only sky above you'}</h2><p>${['Tusk sits down heavily and scratches his ear. "Go on, then," he says.','Rumble drops one stick, then the other. For the first time in years the tower is quiet enough to hear the wind.','Mother Cinder looks at the chains she made. Then she picks up her hammer and starts to break them.','Yukari hands you a paper lantern. "It is dark on the roof," she says. "He put out the stars."'][i-8]}</p><p>You win <b>${pz} coins</b>${first?' and a <b>skill point</b>':''}.${c<n.need?` The next door needs <b>${n.need} wind chimes</b>. You have ${c}.`:''}</p><div class="row">${c<n.need?'':`<button class="btn go" id="b-up">Climb on</button>`}<button class="btn${c<n.need?' go':''}" id="b-ok">Back to the map</button></div></div>`,'dim');on('b-up',()=>climb(i+1))}
  else{scene('end',lastCard);return}
  on('b-ok',()=>{G.sel=8;toMap()})}
function lastCard(){setMode('sub');Snd.play(8);const h=S.time/216000|0,m=(S.time/3600|0)%60,sec=[0,1,2,3,4,5,6,7].reduce((a,q)=>a+found(q),0),let4=[8,9,10,11].filter(q=>S.taken[q]&&S.taken[q].letter).length;show(`<div class="card"><h2>The winds come home</h2><p>Eight kites, one headband, and a sky full of weather. You did it.</p><p><b>${DIFF[S.diff].n} · ${h} h ${m} min · falls ${S.deaths} · secrets ${sec} of 24 · letters ${let4} of 4</b></p>${S.diff<3?`<p>Ready for more? Try ${DIFF[S.diff+1].n}. You can change the difficulty whenever you pause.</p>`:''}<div class="row"><button class="btn go" id="b-ok">Return to the map</button></div></div>`,'dim');on('b-ok',()=>{G.sel=8;toMap()})}

// ---- level start ----
const OLDCP=[{"21":0,"53":1},{"10":0,"43":1},{"11":0,"43":1,"50":2},{"5":0,"26":1,"33":2},{"15":0,"35":1,"47":2},{"11":0,"36":1,"53":2},{"6":0,"26":1,"38":2},{"8":0,"23":1,"35":2,"47":3}];
const EH={...EH2,foot:[2,30,52],archer:[2,28,52],shield:[4,34,58],bomber:[3,34,58],crow:[1,34,26],ninja:[5,28,54]};
function mkFoe(o,k,i){const h=EH[k];o.k=k;o.foe=1;o.w=h[1];o.h=h[2];o.x+=(T-o.w)/2;o.y-=o.h;o.hp=o.max=h[0]*(1+.35*Math.min(i,9))*foeHp();o.vx=0;o.vy=0;o.face=-1;o.st='';o.hx=o.x;o.hy=o.y;o.shield=k==='shield';if(k==='mole')o.hid=1;if(k==='top')o.guard=1;return o}
// Shrines are remembered by their order in the land, so a longer land never moves an old save
const shrineNo=(L,id)=>{const e=L.ents[id];if(e.mid)return 1100;let n=0;for(let k=0;k<id;k++)if(L.ents[k].k==='shrine'&&!L.ents[k].mid)n++;return 1000+n};
function shrineAt(L,i,cp){if(cp==null)return null;if(cp<1000){const n=OLDCP[i]&&OLDCP[i][cp];if(n==null)return null;cp=1000+n}const q=L.ents.filter(e=>e.k==='shrine');return cp===1100?q.find(e=>e.mid):q.filter(e=>!e.mid)[cp-1000]}
function enter(i,again){hide();G.w=i;G.W=WORLDS[i];const L=G.L=makeLevel(i);L.cr={};G.sky=makeSky(G.W);G.lk=null;G.skyFor=i;G.chunks=new Map();G.shots=[];G.haz=[];G.parts=[];G.pops=[];G.boss=null;G.swing=null;G.msg=null;
  const tk=S.taken[i]||(S.taken[i]={}),op=S.open[i]||(S.open[i]={});let n=0;G.ents=[];G.keys=0;
  L.ents.forEach((e,id)=>{const o={...e,gid:e.id,id,x:e.x*T,y:e.y*T,t:(id*37)%90,ph:e.ph||0};if(e.k==='gateid'){o.gx=e.x;o.gy=e.y}
    if(EH[e.k])mkFoe(o,e.k,i);
    if(tk[e.k]&&['heart','scroll','chest','key','chime','letter'].includes(e.k)){if(e.k==='chest')o.opened=1;else return}
    if(e.k==='gong'&&(op[e.id]||e.ch!=null&&op['c'+e.ch]))o.rung=1;if(o.foe&&e.ch!=null&&op['c'+e.ch])return;G.ents.push(o)});
  if(i<8)FOLK[i].forEach((f,n)=>{const x=n?L.mid.x-1:[7,7,6,6,7,7,7,5][i],y=n?L.mid.y:18;G.ents.push({k:'folk',id:700+n,n,x:x*T,y:y*T,t:0,li:0,d:f[0],nm:f[1],lines:S.beaten.includes(i)?f[3]:f[2],face:-1})});
  if(tk.key&&!op.door)G.keys=1;if(op.door)for(let q=0;q<L.t.length;q++)if(L.t[q]==='L')L.t[q]='.';
  for(const e of L.ents)if(e.k==='gateid'&&op[e.id])for(let y=e.y-3;y<e.y;y++)L.t[y*L.w+e.x]='.';
  if(L.locks)for(const k of L.locks)if(op['c'+k.n]){k.open=1;for(let q=0;q<4;q++)L.t[k.y*L.w+k.x+q]='.'}
  if(op.mid&&L.mid)gateX(L,L.mid.x+L.mid.w-1,L.mid.y,'.');G.A=L.arena;G.room=0;G.wave=null;G.fade=0;
  const kit={hook:has('hook'),dbl:has('dbl'),dash:has('dash')};let sx=2.2*T,sy=(L.locks?H-3:18)*T-54;const cp=S.cp[i];const cs=shrineAt(L,i,cp);if(cs){sx=cs.x*T+10;sy=cs.y*T-54}
  const P=G.P=newPlayer(sx,sy,kit);Object.assign(P,{hp:S.max,ki:maxKi(),kt:0,inv:60,atk:0,charge:0,bowCd:0,safe:{x:sx,y:sy},wind:scr(6),knot:[-11,-58],band:[11,8].map(n=>Array.from({length:n},()=>({x:sx,y:sy,px:sx,py:sy})))});
  G.cam.x=P.x-VW/2;G.cam.y=P.y-VH/2;G.name=again?0:150;G.dead=0;setMode('play');Snd.play(i>7?i+3:i)}
const gateX=(L,x,y,q)=>{for(let j=y-3;j<y;j++){L.t[j*L.w+x]=q;if(q==='.')G.burst(x*T+24,j*T+24,6,'#b79be0')}};
const take=(k)=>{S.taken[G.w][k]=1;save()};
function die(){if(G.dead)return;G.dead=80;S.deaths++;save();Snd.stop();Snd.fx('die');G.burst(G.P.x+13,G.P.y+27,30,'#d8432f')}
function hurt(d,src,by){const P=G.P;if(P.inv>0||P.dash>0||G.dead||P.god||(P.calm>0&&src!=='hz'))return false;
  if(by&&sk('parry')&&G.swing&&G.swing.t<=5){P.inv=26;P.ki=Math.min(maxKi(),P.ki+1);G.stop=9;Snd.fx('gong');G.parts.push({x:P.x+13+P.face*22,y:P.y+22,vx:0,vy:0,l:14,ring:46,col:'#ffe28a'});pop(P.x+13,P.y-6,'Parry!','#ffe28a');if(by.foe){by.stun=75;by.st='';by.vx=P.face*5;by.shield=false;if(by.guard){by.guard=0;by.t=0}}else if('dead'in by||by.k)by.dead=1;return false}
let n=d;if(src!=='hz'){if(S.armor)n--;if(G.w>3&&src!=='boss')n++}n=Math.max(1,n)+df().hurt;if(S.diff===0)n=Math.max(1,Math.ceil(n/2));P.took=(P.took||0)+n;P.hp-=n;P.inv=75;P.charge=0;P.draw=0;P.hook=null;G.stop=6;if(by&&by.foe&&ch('thorn'))hitFoe(by,2+G.w,{pierce:1});G.shake=Math.max(G.shake,9);Snd.fx('hurt');G.burst(P.x+13,P.y+25,10,'#ffcf5a');
  if(P.hp<=0){if(P.bot){P.hp=S.max;return true}if(P.wind){P.wind=false;P.hp=4;P.inv=130;G.toast('Second wind!');Snd.fx('shrine')}else if(S.tal){S.tal=0;save();P.hp=Math.ceil(S.max/2);P.inv=130;G.toast('The talisman burns away and saves you.');Snd.fx('shrine')}else die()}return true}
const knock=x=>{const P=G.P;P.vx=(P.x+13<x?-1:1)*7;P.vy=-7;P.lock=10;P.boost=10;P.ground=false;P.ride=null};
function pop(x,y,s,col='#fff'){G.pops.push({x,y,s,col,l:38})}

// ---- combat ----
const dmgBase=()=>{const i=eqLv();return SWORDS[i].d[S.forge[i]]+(scr(7)?1:0)};
function blast(x,y,d){Snd.fx('boom');G.shake=8;G.burst(x,y,24,'#ff9a3c');G.parts.push({x,y,vx:0,vy:0,l:12,ring:70,col:'#ffd23f'});for(const e of G.ents)if(e.foe&&!e.dead&&Math.hypot(e.x+e.w/2-x,e.y+e.h/2-y)<92)hitFoe(e,d,{pierce:1,arrow:1});const b=G.boss;if(b&&!b.over&&Math.hypot(Math.max(b.x,Math.min(b.x+b.w,x))-x,Math.max(b.y,Math.min(b.y+b.h,y))-y)<70)hitBoss(d*.6,{arrow:1})}
const hitR=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function cutTiles(R,heavy){const L=G.L;for(let y=Math.floor(R.y/T);y<=Math.floor((R.y+R.h)/T);y++)for(let x=Math.floor(R.x/T);x<=Math.floor((R.x+R.w)/T);x++){const q=tile(L,x,y);let ok=q==='B'?bladeLv()>0:q==='R'?has('bracelets'):q==='I'?has('odachi')&&heavy:q==='W'?has('wind')&&heavy:null;if(ok===null)continue;
    if(ok){const st=[[x,y]];while(st.length){const[a,b]=st.pop();if(tile(L,a,b)!==q||a<0||b<0||b>=H||a>=L.w)continue;L.t[b*L.w+a]='.';G.burst(a*T+24,b*T+24,9,{B:'#93d35a',R:'#a99a9c',I:'#c9d2e6',W:'#ff5a4c'}[q]);st.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}Snd.fx('break');G.shake=8;G.stop=4;return true}
    if(!G.swing||!G.swing.cl){if(G.swing)G.swing.cl=1;Snd.fx('clink');G.toast({B:'You need a real blade to cut this bamboo.',R:'Too heavy. You need more strength.',I:has('odachi')?'Hold attack, then release, for a heavy cut.':'Only a great sword could split these chains.',W:has('wind')?'Hold attack, then release, to send the wind.':'The ward ignores your blade.'}[q],110)}return false}}
function hitFoe(e,d,o={}){if(e.dead||e.hid)return false;if(e.guard&&!o.heavy&&!o.pierce){Snd.fx('clink');if(o.sword&&!o.pogo)G.P.vx=-G.P.face*6;return !!o.pogo}if(e.k==='shield'&&e.shield&&!o.pogo&&!o.pierce){const front=(G.P.x+13-(e.x+e.w/2))*e.face>0;if(front){if(o.sword&&has('bracelets')||o.heavy){e.shield=false;e.stun=50;G.burst(e.x+e.w/2,e.y+25,14,'#8a4b33');Snd.fx('break')}else{Snd.fx('clink');G.P.vx=-G.P.face*5;return false}}}
  e.hp-=d;e.flash=6;if(e.k!=='mole'||e.st==='act')e.stun=e.k==='mole'?0:Math.max(e.stun||0,12);if(e.k!=='crow'&&e.k!=='glider')e.vx=(e.x>G.P.x?1:-1)*3;pop(e.x+e.w/2,e.y,Math.max(1,Math.round(d)));Snd.fx('hit');G.stop=Math.max(G.stop,o.heavy?6:3);
  if(e.hp<=0){e.dead=1;gainXp((XP[e.k]||4)*(1+.25*G.w));G.kills=(G.kills||0)+1;if(sk('drain')&&G.kills%12===0){G.P.hp=Math.min(S.max,G.P.hp+2);pop(G.P.x+13,G.P.y,'+1 lantern','#ffcf5a');Snd.fx('shrine')}if(o.arrow&&sk('hunter'))G.P.ki=Math.min(maxKi(),G.P.ki+1);Snd.fx('kill');G.burst(e.x+e.w/2,e.y+e.h/2,18,'#ffe9b8');const n=Math.round((1+(Math.random()*(3+Math.min(G.w,9)*.6)|0))*df().pay);for(let i=0;i<n;i++)G.ents.push({k:'drop',c:'coin',x:e.x+e.w/2,y:e.y+10,vx:(Math.random()-.5)*5,vy:-5-Math.random()*3,t:0});if(Math.random()<df().heal)G.ents.push({k:'drop',c:'heart',x:e.x+e.w/2,y:e.y+10,vx:0,vy:-6,t:0})}return true}
function hitBoss(d,o={}){const b=G.boss;if(!b||b.over||!b.solidHit)return false;
  if(b.shield>0&&!b.away&&!b.stun&&(G.P.x+13-b.x-b.w/2)*b.face>-10){if(o.heavy){b.shield--;b.flash=6;G.stop=8;G.shake=10;G.burst(b.x+b.w/2+b.face*34,b.y+50,16,'#7a1f33');Snd.fx('break');if(b.shield<=0){b.broke=1;G.toast('His shield shatters!')}else G.toast('The shield cracks. '+b.shield+' more heavy cut'+(b.shield>1?'s.':'.'))}else{Snd.fx('clink');if(o.sword)G.P.vx=-G.P.face*6;if(!b.told){b.told=1;G.toast('His shield turns blades and arrows. Use a heavy cut, or get behind him.',190)}}return true}
  if(b.guard){b.counter=1;Snd.fx('clink');G.burst(b.x+b.w/2+b.face*30,b.y+40,8,'#dff3ff');return true}
  if(b.ward){if(o.heavy&&(b.ward!=='wind'||has('wind'))){if(--b.wardHp<=0){b.ward=0;G.burst(b.x+b.w/2,b.y+b.h/2,40,'#d5c8ff');Snd.fx('break');G.shake=16;b.stunNext=1}else Snd.fx('hit');G.stop=6}else Snd.fx('clink');return true}
  if(b.armor>0){if(o.arrow){Snd.fx('clink');return true}b.armor--;b.flash=5;G.burst(b.x+b.w/2,b.y+60,14,'#a99a9c');Snd.fx('break');if(!b.armor){G.toast('His core is open!');G.shake=16}return true}
  if(b.perch&&(o.arrow||o.sword))b.perch=false;
  if(b.stun>0)d*=1.35;b.hp-=d;b.flash=6;pop(b.x+b.w/2+(Math.random()-.5)*40,b.y+10,Math.round(d));Snd.fx('hit');G.stop=Math.max(G.stop,o.heavy?6:3);if(b.k==='crow'&&o.arrow&&b.pose!=='dive'&&!b.falling&&b.y+b.h<b.floor-60&&++b.arrows>=3){b.arrows=0;b.falling=1;const main=b.co;b.co=(function*(){yield*fall(b);yield*stunned(b,80);b.falling=0;b.co=main})();b.warn=0}
  if(b.hp<=0){b.over=1;b.t=0;G.shots=[];G.haz=[];Snd.stop();Snd.fx('boom');G.stop=20;G.shake=20}return true}
function swing(heavy){const P=G.P,dir=K.u?1:K.d&&!P.ground?2:K.d&&sk('spin')&&!heavy?3:0;P.combo=G.t-(P.lastCut||-99)<48?(P.combo||0)+1:1;P.lastCut=G.t;const fin=!heavy&&sk('fin')&&P.combo%3===0;G.swing={dir,t:0,heavy,alt:dir===0&&!heavy&&P.combo%2===0,hit:new Set(),fin,n:heavy?14:dir===3?15:11};P.atk=heavy?26:Math.round(SWORDS[eqLv()].cd*(scr(0)?.74:1))+(dir===3?8:0);Snd.fx(heavy?'heavy':'swing');
  if(heavy&&has('wind')&&P.ki>=1){P.ki--;G.shots.push({x:P.x+13+P.face*40,y:P.y+27,vx:dir===1?0:P.face*13,vy:dir===1?-13:0,g:0,r:26,life:60,k:'gale',mine:1,dmg:dmgBase()*1.5,heavy:1,pierce:1,hit:new Set()})}}
function swingBox(){const P=G.P,s=G.swing,R=SWORDS[eqLv()].r*(s.heavy?1.25:s.fin?1.15:1);if(s.dir===3)return{x:P.x+13-R,y:P.y+4,w:R*2,h:48};return s.dir===1?{x:P.x+13-R*.55,y:P.y-R+12,w:R*1.1,h:R}:s.dir===2?{x:P.x+13-R*.42,y:P.y+30,w:R*.84,h:R*.72+10}:{x:P.face>0?P.x+4:P.x+22-R,y:P.y-8,w:R,h:62}}
// Aim: a drag on the bow button or a pad stick gives any angle; keys give eight directions
function aimAng(P){const v=Touch.on?(Touch.aim||Touch.vec):G.padVec;let x,y;if(v){x=v.x;y=v.y;if(Math.abs(y)<.24){y=0;x=Math.sign(x)}else if(Math.abs(x)<.14){x=0;y=Math.sign(y)}}else{x=K.r-K.l;y=K.d-K.u}if(!x&&!y)return P.face>0?0:Math.PI;if(!x&&y>0&&P.ground)x=P.face;return Math.atan2(y,x)}
const arrowV=full=>[14+(sk('light')?4:0)+(full?3:0),sk('light')||full?.02:.06];
function shootBow(full){const P=G.P;P.ki--;P.bowCd=14;P.bowT=12;const a=P.bowA,[v,g]=arrowV(full),cs=Math.cos(a),sn=Math.sin(a),nx=-sn,ny=cs;for(let i=0;i<(scr(4)?2:1);i++){const o=scr(4)?i*12-6:0;G.shots.push({x:P.x+13+cs*20+nx*o,y:P.y+23+sn*20+ny*o,vx:cs*v,vy:sn*v-(Math.abs(sn)<.1?.5:0),g,r:full?9:6,life:80,k:'arrow',mine:1,arrow:1,dmg:Math.max(2,dmgBase()*.8)*(full?2.4:1),full,...(full?{pierce:1,hit:new Set(),burst:sk('burst')}:{})})}Snd.fx('bow');if(full)Snd.fx('heavy');Touch.clearAim()}
function ring(e){if(e.rung)return;e.rung=1;e.t=0;Snd.fx('gong');G.shake=6;if(e.gid[0]==='r'||e.gid[0]==='t')return;S.open[G.w][e.gid]=1;save();const g=G.L.ents.find(q=>q.k==='gateid'&&q.id===e.gid);if(g){for(let y=g.y-3;y<g.y;y++){G.L.t[y*G.L.w+g.x]='.';G.burst(g.x*T+24,y*T+24,6,'#6fb4d8')}}G.toast('A gate opens.')}

// ---- update ----
function update(){G.t++;const P=G.P,L=G.L;if(G.name>0)G.name--;if(G.msg&&--G.msg.n<=0)G.msg=null;if(G.shake>0)G.shake--;
  for(const q of G.parts){q.x+=q.vx;q.y+=q.vy;q.vy+=q.g||0;q.l--}G.parts=G.parts.filter(q=>q.l>0).slice(-240);for(const q of G.pops){q.y-=.9;q.l--}G.pops=G.pops.filter(q=>q.l>0);
  if(G.dead){if(--G.dead<=0){enter(G.w,1)}return}
  if(G.stop>0){G.stop--;return}
  S.time++;L.time++;
  // crumbling ledges
  for(const k in L.cr){const v=--L.cr[k];if(v===120)L.t[k]='.';else if(v<=0){const x=k%L.w,y=k/L.w|0;if(hitR(P,{x:x*T,y:y*T,w:T,h:T}))L.cr[k]=1;else{L.t[k]='C';delete L.cr[k]}}}
  if(P.inv>0)P.inv--;if(P.calm>0)P.calm--;if(P.atk>0)P.atk--;if(P.bowCd>0)P.bowCd--;if(P.bowT>0)P.bowT--;
  if(++P.kt>=(S.cord?32:64)){P.kt=0;P.ki=Math.min(maxKi(),P.ki+1)}
  const still=P.draw>7&&P.ground&&!(Touch.on&&Touch.aim),inp={l:still?0:K.l,r:still?0:K.r,d:K.d,jump:K.jump,jumpP:pr.jump&&!(K.d&&onLedge(P,L)),dashP:pr.dash,hookP:pr.hook};
  if(pr.jump&&K.d&&onLedge(P,L)){P.y+=6;P.ground=false;P.coy=0}
  if(P.landT>0)P.landT--;if(P.spin>0)P.spin--;stepPlayer(P,inp,L);if(P.ground){P.ph=(P.ph||0)+Math.abs(P.vx)*.062;P.spin=0;const q=Math.sin(P.ph)>0;if(Math.abs(P.vx)>4&&q!==P.stepQ)G.dust(P.x+13-P.face*8,P.y+53,1);P.stepQ=q}if(P.ev==='double')P.spin=20;else if(P.dash||P.hook||P.ev==='walljump')P.spin=0;if(P.ev==='land')P.landT=8;if(P.ev){Snd.fx(P.ev);if(P.ev==='dash'){P.dashCd=scr(5)?18:30;G.dust(P.x+13,P.y+50,6)}if(P.ev==='land'||P.ev==='jump'||P.ev==='double')G.dust(P.x+13,P.y+54,4);if(P.ev==='hook')P.inv=Math.max(P.inv,8)}
  if(P.dash>0&&sk('strike')){if(!P.dashHit||P.ev==='dash')P.dashHit=new Set();for(const e of G.ents)if(e.foe&&!e.dead&&!P.dashHit.has(e)&&hitR(P,e)){P.dashHit.add(e);hitFoe(e,dmgBase()*1.3,{pierce:1})}if(G.boss&&!P.dashHit.has('b')&&hitR(P,G.boss)){P.dashHit.add('b');hitBoss(dmgBase(),{sword:1})}}
  if(P.dash>0&&G.t%2===0)G.parts.push({gp:1,x:P.x+13,y:P.y+54,face:P.face,l:14,vx:0,vy:0,o:{...heroPose(P,G.t),sil:G.t%4?'#8f78ee':'#5f49c9'}});
  if(P.hz){const d=scr(3)?1:G.w>3?2:1;if(!P.god){P.inv=0;P.dash=0;hurt(d,'hz')}if(!G.dead){P.x=P.safe.x;P.y=P.safe.y;P.vx=P.vy=0;P.hook=null;P.ride=null;P.dash=0;P.inv=Math.max(P.inv,70);G.swing=null}}
  if(P.ground&&!P.ride&&G.t%6===0){const ty=Math.floor((P.y+P.h+2)/T),tx=Math.floor((P.x+13)/T),s=q=>'#i='.includes(tile(L,q,ty))&&!'^VS'.includes(tile(L,q,ty-1));if(s(tx)&&(s(tx-1)&&s(tx+1))&&!G.ents.some(e=>e.k==='jet'&&Math.abs(e.x-P.x)<70))P.safe={x:tx*T+11,y:ty*T-P.h}}
  if(P.ground){const ty=Math.floor((P.y+P.h+2)/T);for(const x of[P.x+2,P.x+P.w-2]){const k=ty*L.w+Math.floor(x/T);if(L.t[k]==='C'&&!L.cr[k])L.cr[k]=150}}
  // sword
  if(pr.atk&&P.atk<=4&&!P.hook){swing(false);P.charge=1}
  else if(K.atk&&P.charge&&bladeLv()>1){P.charge++;if(P.charge===chgN()){Snd.fx('tele');G.dust(P.x+13,P.y+20,8,'#ffe28a')}}
  else if(!K.atk&&P.charge){if(P.charge>=chgN()&&P.atk<=0)swing(true);P.charge=0}
  if(pr.bow&&!P.bowCd&&has('bow')){if(P.ki<1)Snd.fx('no');else P.draw=1}
  if(P.draw){const held=K.l||K.r||K.u||K.d||(Touch.on?Touch.aim||Touch.vec:G.padVec);if(held)P.aimT=G.t;const A=!held&&P.draw>1&&G.t-(P.aimT||-99)<9?P.bowA:aimAng(P);P.bowA=A;if(Math.abs(Math.cos(A))>.2)P.face=Math.cos(A)>0?1:-1;if(K.bow){P.draw++;if(P.draw===38&&sk('charge')){Snd.fx('tele');G.dust(P.x+13,P.y+20,8,'#ffe28a')}}else{const f=P.draw>=38&&sk('charge');P.draw=0;shootBow(f)}}if(pr.hook&&!has('hook'))0;if(pr.hook&&has('hook')&&!P.hook&&P.ev!=='hook')Snd.fx('no');
  if(pr.rice&&S.rice>0&&P.hp<S.max){S.rice--;P.hp=Math.min(S.max,P.hp+4);Snd.fx('shrine');pop(P.x+13,P.y,'+2 lanterns','#ffcf5a');save();padLayout()}
  if(Touch.on&&G.t%6===0){Touch.ready('hook',has('hook')&&!!findRing(L,P));Touch.ready('atk',P.charge>=chgN());Touch.ready('rice',P.hp<=4)}
  G.upP=pr.u;for(const k in pr)delete pr[k];
  const s=G.swing;if(s){s.t++;if(s.t>2&&s.t<s.n-2){const R=swingBox(),d=dmgBase()*(s.heavy?2.2:s.fin?1.7:s.dir===3?1.2:1),o={sword:1,heavy:s.heavy,pogo:s.dir===2};let bounce=false;
      for(const e of G.ents)if(e.foe&&!e.dead&&!s.hit.has(e)&&hitR(R,e)){s.hit.add(e);if(hitFoe(e,d,o)||s.dir===2)bounce=true}
      if(G.boss&&!s.hit.has('b')&&hitR(R,G.boss)){if(hitBoss(d,o)){s.hit.add('b');bounce=true;if(s.dir===0&&!G.boss.over)P.vx-=P.face*2.5}}
      for(const q of G.shots)if(!q.mine&&!q.dead&&['shaft','star','feather','bomb','ice','orb','spark','bubble','rock'].includes(q.k)&&hitR(R,{x:q.x-q.r,y:q.y-q.r,w:q.r*2,h:q.r*2})){q.dead=1;G.burst(q.x,q.y,6,'#fff');Snd.fx('clink');bounce=true}
      if(!s.cut&&s.dir!==2&&cutTiles(R,s.heavy))s.cut=1;
      if(s.dir===2&&!bounce&&!s.b){for(let x=Math.floor(R.x/T);x<=Math.floor((R.x+R.w)/T);x++)for(let y=Math.floor((P.y+40)/T);y<=Math.floor((R.y+R.h-12)/T);y++)if(tile(L,x,y)==='^'){bounce=true;Snd.fx('clink')}}
      if(s.dir===2&&bounce&&!s.b){s.b=1;P.vy=-12.5;P.boost=8;P.dj=true;P.airDash=true}}
    if(s.t>=s.n)G.swing=null}
  if(G.fade>0)G.fade--;ents();if(G.room)roomStep();if(L.locks)lockStep();bossStep();shots();
  // headband tails
  if(P.knot){const kx=P.x+13+P.knot[0]*P.face,ky=P.y+P.h+P.knot[1];P.band.forEach((f,q)=>{f[0].x=kx;f[0].y=ky;for(let i=1;i<f.length;i++){const a=f[i],vx=(a.x-a.px)*.86,vy=(a.y-a.py)*.86;a.px=a.x;a.py=a.y;a.x+=vx-P.face*(1+.35*Math.sin(G.t*.035));a.y+=vy+.06+q*.1+Math.sin(G.t*.16-i*.75+q*2)*.36;const b=f[i-1],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1;if(d>6){a.x=b.x+dx/d*6;a.y=b.y+dy/d*6}}})}
  // camera
  const A=G.A;let tx=P.x+13-VW/2+P.face*70,ty=P.y-VH*.56;if(G.boss){tx=A.w*T>VW?Math.max(A.x*T,Math.min((A.x+A.w)*T-VW,P.x-VW/2)):(A.x+A.w/2)*T-VW/2;ty=A.y*T-VH+76}
  G.cam.x+=(tx-G.cam.x)*(G.boss?.09:.085);G.cam.y+=(ty-G.cam.y)*.1;{const R=G.room&&L.room,lo=R?(R.x-2)*T:0,hi=R?(R.x+R.w+2)*T-VW:L.mainW*T-VW;G.cam.x=hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,G.cam.x))}G.cam.y=Math.max(-60,Math.min(H*T-VH,G.cam.y))}
const onLedge=(P,L)=>{if(!P.ground)return false;const y=Math.floor((P.y+P.h+2)/T),a=tile(L,Math.floor(P.x/T),y),b=tile(L,Math.floor((P.x+P.w-1)/T),y);return P.ride||('=C'.includes(a)||'=C'.includes(b))&&!SOLID[a]&&!SOLID[b]};
const feetOK=(e,x)=>{const ty=Math.floor((e.y+e.h+4)/T),q=tile(G.L,Math.floor(x/T),ty);return SOLID[q]||q==='='};
function ents(){const P=G.P,L=G.L,pcx=P.x+13;const quick=S.diff===3?2:S.diff===2?3:0;for(const e of G.ents){if(e.dead)continue;e.t++;if(quick&&e.foe&&G.t%quick===0)e.t++;if(Math.abs(e.x-P.x)>1100)continue;
    if(e.foe){foe(e);continue}
    const near=Math.abs(e.x+24-pcx)<34&&Math.abs(e.y-(P.y+P.h))<40;
    if(e.k==='coin'){if(ch('magnet')){const mx=pcx-e.x-24,my=P.y+27-e.y+24,md=Math.hypot(mx,my);if(md<190){e.x+=mx/md*8;e.y+=my/md*8}}if(hitR(P,{x:e.x+10,y:e.y-38,w:28,h:28})){e.dead=1;S.coins+=scr(2)?2:1;Snd.fx('coin')}}
    else if(e.k==='drop'){e.vy+=.4;const o={x:e.x-8,y:e.y-8,w:16,h:16};if(moveX(L,o,e.vx||.001))e.vx*=-.6;if(moveY(L,o,e.vy)){e.vy*=-.35;e.vx*=.7}e.x=o.x+8;e.y=o.y+8;const d=Math.hypot(e.x-pcx,e.y-P.y-27);if(d<(ch('magnet')?260:90)&&e.t>20){e.x+=(pcx-e.x)*.16;e.y+=(P.y+27-e.y)*.16}if(d<30&&e.t>12){e.dead=1;if(e.c==='coin'){S.coins+=scr(2)?2:1;Snd.fx('coin')}else{P.hp=Math.min(S.max,P.hp+2);Snd.fx('shrine')}}if(e.t>900||e.y>H*T)e.dead=1}
    else if(e.k==='shrine'){if(near&&!e.lit){e.lit=1;P.hp=S.max;P.ki=maxKi();S.cp[G.w]=shrineNo(G.L,e.id);save();Snd.fx('shrine');G.toast('Shrine lit. Your journey is saved.',110)}}
    else if(e.k==='key'){if(near){e.dead=1;G.keys++;take('key');Snd.fx('get');G.toast('You found a key.')}}
    else if(e.k==='heart'){if(near){e.dead=1;S.max+=2;P.hp=S.max;take('heart');gotCard('heart','Life lantern','You can take one more lantern of harm, and all your lanterns are lit again.')}}
    else if(e.k==='scroll'){if(near){const n=G.w;e.dead=1;if(!S.scrolls.includes(n))S.scrolls.push(n);take('scroll');if(n===6)P.wind=true;gotCard('scroll',SCROLLS[n][0]+' scroll',SCROLLS[n][1])}}
    else if(e.k==='chest'){if(near&&!e.opened){e.opened=1;if(!has(e.g))S.gear.push(e.g);if(BL.includes(e.g))S.eq=null;Object.assign(P.kit,{hook:has('hook'),dbl:has('dbl'),dash:has('dash')});P.hp=S.max;take('chest');gotCard(e.g,GEAR[e.g].name,GEAR[e.g].text)}}
    else if(e.k==='door'){if(near){G.msg={s:say(e.back?'Push up to leave.':S.taken[G.w].chime?'You have cleared this room. Push up to go in again.':'A hidden door! Push up to enter.'),n:14};if(G.upP&&P.ground)useDoor(e)}}
    else if(e.k==='chime'){if(near){e.dead=1;const pz=60+G.w*20;S.sp++;S.coins+=pz;take('chime');gotCard('chime','Wind chime','A quiet note of free wind. You earned a skill point and '+pz+' coins.')}}
    else if(e.k==='letter'){if(near){e.dead=1;take('letter');S.coins+=80;gotCard('scroll','A letter from your master','"'+LETTERS[G.w-8]+'"')}}
    else if(e.k==='chute'){if((e.t+60)%130===0&&Math.abs(e.x-P.x)<900&&Math.abs(e.y-P.y)<900)G.shots.push({x:e.x+24,y:e.y+20,vx:0,vy:2,g:.22,r:15,life:200,k:'rock',dmg:2})}
    else if(e.k==='folk'){e.near=Math.abs(e.x+24-pcx)<74&&Math.abs(e.y-(P.y+P.h))<60&&!G.boss;if(e.near){P.calm=20;e.face=pcx<e.x+24?-1:1;e.show=Math.min(e.lines[e.li].length,(e.show||0)+.9);if(G.upP){if(e.show<e.lines[e.li].length)e.show=e.lines[e.li].length;else{if(e.li===e.lines.length-1&&!S.taken[G.w]['gift'+e.n]){const g=20+G.w*8;S.taken[G.w]['gift'+e.n]=1;S.coins+=g;save();Snd.fx('coin');pop(e.x+24,e.y-86,'+'+g+' coins','#ffcf5a')}e.li=(e.li+1)%e.lines.length;e.show=0}}}else e.show=0}
    else if(e.k==='sign'){if(near)G.msg={s:say(L.ents[e.id].t),n:20}}
    else if(e.k==='jet'){const c0=(e.t0=(L.time+e.ph*160))%160;e.fire=c0>=95;e.warn=c0>65&&c0<95;if(e.fire&&hitR(P,{x:e.x+12,y:e.y-150,w:24,h:150})&&hurt(2))knock(e.x+24)}
  }
  // door
  if(G.keys>0){const x=Math.floor((P.x+(P.face>0?P.w+8:-8))/T),y=Math.floor((P.y+30)/T);if(tile(L,x,y)==='L'){for(let q=0;q<L.t.length;q++)if(L.t[q]==='L'){L.t[q]='.';G.burst(q%L.w*T+24,(q/L.w|0)*T+24,8,'#ffcf5a')}G.keys--;S.open[G.w].door=1;save();Snd.fx('break')}}
  G.ents=G.ents.filter(e=>!e.dead)}
function useDoor(e){const L=G.L,P=G.P,R=L.room;Snd.fx('shrine');G.fade=22;G.shots=[];G.haz=[];
  if(e.back){const d=G.ents.find(q=>q.k==='door'&&!q.back);G.room=0;P.x=d.x+11;P.y=d.y-P.h;G.ents=G.ents.filter(q=>!q.rm)}
  else{G.room=1;P.x=(R.x+1)*T+11;P.y=R.y*T-P.h;roomReset()}
  P.vx=P.vy=0;P.safe={x:P.x,y:P.y};G.cam.x=P.x-VW/2;G.cam.y=P.y-VH*.6;for(const f of P.band)for(const q of f){q.x=q.px=P.x;q.y=q.py=P.y}}
const roomGate=q=>{const L=G.L,R=L.room;for(let x=R.x;x<R.x+R.w;x++)if(L.t[(R.y-1)*L.w+x]===(q==='.'?'X':'.')&&(q==='.'||x===R.gx)){R.gx=x;gateX(L,x,R.y,q)}};
function roomReset(){const R=G.L.room;R.n=0;R.clock=0;R.done=!!S.taken[G.w].chime;G.ents=G.ents.filter(q=>!q.rm);if(R.done)roomGate('.');else if(R.type==='waves')R.wait=50;for(const q of G.ents)if(q.k==='gong'&&q.gid[0]==='r')q.rung=0}
function roomStep(){const R=G.L.room,P=G.P;if(R.done)return;
  if(R.type==='waves'){if(G.ents.some(e=>e.rm&&!e.dead))return;if(R.wait>0){if(--R.wait===0){const w=R.waves[R.n++];w.forEach((k,i)=>{const e=mkFoe({x:(R.x+8+i*(R.w-17)/Math.max(1,w.length-1))*T,y:R.y*T,t:i*17,id:800+i,rm:1,ph:0},k,G.w);G.ents.push(e);G.burst(e.x+e.w/2,e.y+e.h/2,16,'#fff')});Snd.fx('gong')}return}if(R.n>=R.waves.length){R.done=true;roomGate('.');Snd.fx('get');G.toast('The way is open.')}else{R.wait=46;G.toast('Here they come. Wave '+(R.n+1)+' of '+R.waves.length+'.',80)}}
  else if(R.type==='gongs'){const g=G.ents.filter(q=>q.k==='gong'&&q.gid[0]==='r'),n=g.filter(q=>q.rung).length;if(n===g.length){R.done=true;roomGate('.');Snd.fx('get');G.toast('Every gong sings. The way is open.')}else if(n){if(!R.clock)R.clock=R.secs*60;if(R.clock%60===0)Snd.fx('tele');P.ki=Math.max(P.ki,1);if(--R.clock<=0){for(const q of g)q.rung=0;R.clock=0;Snd.fx('no');G.toast('The music ended. Try again.')}}}}
// Tower locks: a chamber's ceiling opens once its foes are beaten or its gongs are rung
function lockStep(){const L=G.L,P=G.P;G.lk=null;for(const k of L.locks){if(P.y+P.h>k.y*T&&P.y+P.h<=k.y1*T+60&&P.x<(L.arena.x-4)*T)G.lk=k;if(k.open)continue;const left=k.type==='foes'?G.ents.filter(e=>e.foe&&!e.dead&&e.ch===k.n).length:G.ents.filter(e=>e.k==='gong'&&e.ch===k.n&&!e.rung).length;k.left=left;if(!left){k.open=1;for(let q=0;q<4;q++){L.t[k.y*L.w+k.x+q]='.';G.burst((k.x+q)*T+24,k.y*T+24,8,'#b79be0')}S.open[G.w]['c'+k.n]=1;save();Snd.fx('get');G.shake=8;G.toast('The way up is open.')}}}
function foe(e){const P=G.P,L=G.L,pcx=P.x+13,ec=e.x+e.w/2,dx=pcx-ec,dy=P.y-e.y,ad=Math.abs(dx);if(e.flash>0)e.flash--;
  if(e.k==='crow'){if(e.stun>0){e.stun--;return}
    if(e.st==='dive'){e.dt++;e.x+=e.dvx;e.y+=e.dvy;e.dvy-=e.dvy>0||e.dt>26?.24:0;if(e.dt>60){e.st='back'}}
    else if(e.st==='back'){e.x+=(e.hx-e.x)*.03;e.y+=(e.hy-e.y)*.05;if(Math.hypot(e.x-e.hx,e.y-e.hy)<20){e.st='';e.t=0}}
    else{e.x=e.hx+Math.sin(e.t*.03)*46;e.y=e.hy+Math.sin(e.t*.06)*14;if(e.t>70&&ad<330&&Math.abs(dy)<330){e.st='dive';e.dt=0;e.dvx=Math.max(-6.5,Math.min(6.5,dx/34));e.dvy=Math.max(2,Math.min(9,dy/22));Snd.fx('swing')}}
    e.face=dx<0?-1:1;if(hitR(P,e)&&hurt(2,'',e))knock(ec);return}
  if(e.k==='glider'){if(e.stun>0){e.stun--;return}const o=e.x;e.x=e.hx+Math.sin(e.t*.014)*230;e.y=e.hy+Math.sin(e.t*.05)*12;e.face=e.x>o?1:-1;if(ad<70&&dy>40&&e.t-(e.lb||0)>78){e.lb=e.t;G.shots.push({x:ec,y:e.y+e.h,vx:(e.x-o)*.6,vy:1,g:.3,r:10,life:160,k:'bomb',bomb:1,dmg:2});Snd.fx('swing')}if(hitR(P,e)&&hurt(2,'',e))knock(ec);return}
  e.vy=(e.vy||0)+.75;if(e.vy>14)e.vy=14;const r=moveY(L,e,e.vy);e.ground=r===1;if(r)e.vy=0;if(e.y>H*T+100){e.dead=1;return}
  if(e.stun>0){e.stun--;const nx=e.x+e.vx;if(feetOK(e,nx+(e.vx>0?e.w:0)))moveX(L,e,e.vx||.001);e.vx*=.82;e.st='';return}
  const see=ad<560&&Math.abs(dy)<150,go=v=>{const nx=e.x+v+(v>0?e.w:0);if(!feetOK(e,nx)||isSolid(L,Math.floor(nx/T),Math.floor((e.y+e.h-10)/T)))return false;e.x+=v;e.vx=v;return true};
  if(e.st==='tele'){e.vx=0;if(--e.n<=0){e.st='act';e.n=0;
      if(e.k==='archer'){const a=Math.atan2(P.y+20-e.y-18,dx);G.shots.push({x:ec+e.face*18,y:e.y+20,vx:Math.cos(a)*8.5,vy:Math.max(-3,Math.min(3,Math.sin(a)*8.5)),g:0,r:7,life:110,k:'shaft',dmg:2});Snd.fx('bow')}
      if(e.k==='salam'){G.haz.push({k:'breath',x:ec+e.face*98,w:120,y0:e.y-14,y1:e.y+e.h,del:0,on:30,t:0,dmg:2,face:e.face});Snd.fx('heavy')}
      if(e.k==='yuki'){for(const o of[-.2,0,.2]){const a=Math.atan2(P.y+22-e.y-20,dx)+o;G.shots.push({x:ec+e.face*20,y:e.y+18,vx:Math.cos(a)*7.4,vy:Math.sin(a)*7.4,g:0,r:9,life:110,k:'ice',dmg:2})}Snd.fx('zap')}
      if(e.k==='mole'){for(const q of[-1,0,1])G.shots.push({x:ec,y:e.y,vx:dx/50+q*2,vy:-9,g:.36,r:10,life:140,k:'rock',dmg:2});Snd.fx('swing')}
      if(e.k==='bomber'){G.shots.push({x:ec,y:e.y,vx:Math.max(-9,Math.min(9,dx/52)),vy:-9.5,g:.37,r:11,life:200,k:'bomb',bomb:1,dmg:2});Snd.fx('swing')}
      if(e.k==='ninja'&&e.mv===0)for(const o of[-.14,.14]){const a=Math.atan2(P.y+22-e.y-20,dx)+o;G.shots.push({x:ec,y:e.y+18,vx:Math.cos(a)*9,vy:Math.sin(a)*9,g:0,r:8,life:90,k:'star',dmg:2})}}}
  else if(e.st==='act'){e.n++;let lim=20;if(e.k==='foot'||e.k==='shield'){lim=e.k==='foot'?15:20;if(e.n<lim)go(e.face*(e.k==='foot'?6.5:5.5))}else if(e.k==='ninja'&&e.mv===1){lim=18;if(e.n<lim){go(e.face*11);if(e.n%3===0)G.dust(ec,e.y+50,1,'#ffb3c0')}}if(e.k==='mole')lim=80;if(e.k==='salam')lim=30;if(e.n>=lim){if(e.k==='mole'){e.hid=1;G.dust(ec,e.y+e.h,8,'#b98d6e')}e.st='rest';e.n=e.k==='ninja'?26:e.k==='shield'?40:34;e.vx=0}}
  else if(e.st==='rest'){e.vx=0;if(--e.n<=0){e.st='';e.t=0}}
  else{e.vx=0;const tl=(n)=>{e.st='tele';e.n=n;e.face=dx<0?-1:1;if(ad<500)Snd.fx('tele')};
    if(e.k==='foot'){if(see&&ad<150&&Math.abs(dy)<60)tl(20);else if(!go(e.face*1.5)||(see&&ad<300&&dx*e.face<0&&e.t%60===0))e.face*=-1}
    else if(e.k==='archer'){if(see)e.face=dx<0?-1:1;if(see&&e.t>62)tl(26)}
    else if(e.k==='bomber'){if(see)e.face=dx<0?-1:1;if(see&&e.t>70)tl(28)}
    else if(e.k==='shield'){if(see){if(e.t%34===0)e.face=dx<0?-1:1;if(ad<120&&e.t>40&&Math.abs(dy)<60)tl(22);else if(ad<330)go(e.face*1.7)}else if(!go(e.face*1.1))e.face*=-1}
    else if(e.k==='hop'){if(e.ground){if(e.hv){e.hv=0;e.t=0}if(e.t>34&&(see||e.t>80)){let d=see?(dx<0?-1:1):e.face;const v=see?Math.min(4.6,Math.max(1.6,ad/28)):3;if(!feetOK(e,ec+d*v*27))d=-d;if(feetOK(e,ec+d*v*27)){e.face=d;e.hv=d*v;e.vy=-10;Snd.fx('jump')}else e.t=0}}else if(e.hv)if(moveX(L,e,e.hv))e.hv=0}
    else if(e.k==='top'){if(e.guard){if(!go(e.face*(see?5.4:3.4)))e.face*=-1;if(e.t>150){e.guard=0;e.t=0}}else if(e.t>90){e.guard=1;e.t=0;e.face=dx<0?-1:1}}
    else if(e.k==='salam'){if(see){if(ad>60)e.face=dx<0?-1:1;if(ad<170&&e.t>46&&Math.abs(dy)<70)tl(26);else if(ad>110)go(e.face*1.5)}else if(!go(e.face*.9))e.face*=-1}
    else if(e.k==='yuki'){if(see){e.face=dx<0?-1:1;if(ad<120&&e.t>40){const nx=pcx+(dx<0?-1:1)*250;for(const q of[nx,2*pcx-nx])if(feetOK(e,q)&&!isSolid(L,Math.floor(q/T),Math.floor((e.y+20)/T))){G.burst(ec,e.y+25,14,'#dff3ff');e.x=q-e.w/2;G.burst(q,e.y+25,14,'#dff3ff');Snd.fx('dash');break}e.t=20}else if(e.t>74)tl(24)}}
    else if(e.k==='mole'){if(e.hid){if(see&&ad>70){go(Math.sign(dx)*2.6);if(e.t%7===0)G.dust(ec,e.y+e.h,1,'#b98d6e')}if(see&&ad<230&&e.t>50){e.hid=0;tl(20);G.dust(ec,e.y+e.h,10,'#b98d6e')}}}
    else if(e.k==='ninja'){if(see){e.face=dx<0?-1:1;if(e.t>48&&e.ground){e.mv=ad<210?1:0;tl(e.mv?20:16)}else if(ad<120&&e.ground){e.vy=-11;e.jd=-e.face}if(!e.ground)go((e.jd||e.face)*4.5)}}}
  if(!e.hid&&hitR(P,{x:e.x+4,y:e.y+4,w:e.w-8,h:e.h-4})&&hurt(2,'',e))knock(ec)}
function explode(q){Snd.fx('boom');G.shake=8;G.burst(q.x,q.y,24,'#ff9a3c');G.parts.push({x:q.x,y:q.y,vx:0,vy:0,l:12,ring:62,col:'#ffd23f'});const P=G.P;if(Math.hypot(P.x+13-q.x,P.y+27-q.y)<72&&hurt(q.dmg,q.boss?'boss':''))knock(q.x)}
function shots(){const P=G.P,L=G.L;for(const q of G.shots){if(q.dead)continue;if(q.ax)q.vx+=q.ax;q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;if(--q.life<=0){q.dead=1;if(q.bomb)explode(q);continue}
    const tx=Math.floor(q.x/T),ty=Math.floor(q.y/T),so=ty>=0&&isSolid(L,tx,ty);
    if(q.roll){if(so||q.y>=(G.A.y)*T-q.r){q.y=Math.min(q.y,G.A.y*T-q.r);q.vy=-Math.abs(q.vy)*.45;if(q.x<(G.A.x+1)*T+q.r||q.x>(G.A.x+G.A.w-1)*T-q.r)q.dead=1}}
    else if(so&&q.k!=='gale'&&q.k!=='cres'&&q.k!=='disc'){q.dead=1;if(q.bomb)explode(q);else if(q.burst)blast(q.x,q.y,q.dmg*.8);else G.burst(q.x,q.y,5,q.mine?'#fff':'#ffd9a0');continue}
    if(q.k==='wave'||q.k==='flame'){if(G.t%3===0)G.dust(q.x,q.y+12,1,q.k==='flame'?'#ff9a3c':'#fff')}
    const R={x:q.x-q.r,y:q.y-q.r,w:q.r*2,h:q.r*2};
    if(q.mine){for(const e of G.ents){if(e.k==='gong'&&q.arrow&&Math.hypot(e.x+24-q.x,e.y-24-q.y)<38){ring(e);q.dead=1}if(e.foe&&!e.dead&&hitR(R,e)&&!(q.hit&&q.hit.has(e))){hitFoe(e,q.dmg,{arrow:q.arrow,heavy:q.heavy,pierce:q.k==='gale'});if(q.hit)q.hit.add(e);else q.dead=1;if(q.burst&&!q.blown){q.blown=1;q.dead=1;blast(q.x,q.y,q.dmg*.8)}}}
      if(G.boss&&!q.dead&&hitR(R,G.boss)&&!(q.hit&&q.hit.has('b')))if(hitBoss(q.dmg,{arrow:q.arrow,heavy:q.heavy})){if(q.hit)q.hit.add('b');else q.dead=1;if(q.burst&&!q.blown){q.blown=1;q.dead=1;blast(q.x,q.y,q.dmg*.6)}}
      if(q.k==='gale')cutTiles(R,true)}
    else if(hitR(P,{x:R.x+3,y:R.y+3,w:R.w-6,h:R.h-6})){if(q.bomb){q.dead=1;explode(q)}else if(hurt(q.dmg,G.boss?'boss':'',q)){knock(q.x);if(!q.pierce)q.dead=1}}}
  G.shots=G.shots.filter(q=>!q.dead);
  for(const h of G.haz){h.t++;if(h.t===h.del+1&&h.k!=='slash')Snd.fx(h.k==='bolt'||h.k==='icicle'?'zap':'boom');if(h.t>h.del){h.x+=h.vx||0;if(h.k==='fire'&&(h.x<G.A.x*T||h.x>(G.A.x+G.A.w)*T))h.t=999;if(hitR(P,{x:h.x-(h.k==='slash'||h.k==='fire'?0:h.w/2),y:h.y0,w:h.w,h:h.y1-h.y0})&&hurt(h.dmg,'boss',h.k==='slash'?h:null))knock(h.x+(h.k==='slash'?h.w/2:0))}}
  G.haz=G.haz.filter(h=>h.t<h.del+h.on)}
function startBoss(A,spec,mid){const P=G.P,L=G.L;gateX(L,A.x,A.y,'X');G.A=A;const b=G.boss=makeBoss(G.w,A,spec);b.mid=mid;b.name=mid?spec.name:G.W.bossName;b.sub=mid?spec.sub:G.W.bossSub;b.hp=b.max=Math.round(b.hp*foeHp());b.tempo=df().pace*(b.ex?.92:1);b.arrows=0;b.intro=110;G.shots=[];Snd.play(G.w>7?G.w+3:G.w,true);Snd.fx('gong');P.safe={x:P.x,y:A.y*T-P.h}}
function midWon(b){const L=G.L,M=L.mid,[pc,px]=MREW(G.w);gateX(L,M.x,M.y,'.');gateX(L,M.x+M.w-1,M.y,'.');S.open[G.w].mid=1;S.coins+=pc;G.boss=null;G.A=L.arena;G.P.hp=Math.min(S.max,G.P.hp+4);if(S.rice<maxRice())S.rice++;save();padLayout();Snd.fx('get');Snd.play(G.w);G.toast(b.name+' is beaten. You win '+pc+' coins and a rice ball, and the gate opens.',200);gainXp(px)}
function bossStep(){const P=G.P,L=G.L,A=L.arena,M=L.mid;let b=G.boss;if(G.room)return;
  if(!b&&M&&!S.open[G.w].mid&&P.x>(M.x+2.4)*T&&P.x<(M.x+M.w-2)*T&&P.y>(M.y-9)*T&&P.y<M.y*T){startBoss(M,MSPEC[G.w],true);return}
  if(!b){if(P.x>(A.x+2.4)*T&&P.x<(A.x+A.w)*T&&P.y>(A.y-9)*T&&P.y<A.y*T)startBoss(A,G.w>7?TBOSS[G.w-8]:null);return}
  b.t++;if(b.flash>0)b.flash--;if(b.warn>0)b.warn--;if(b.intro>0){b.intro--;look(b);return}
  if(b.over){if(b.t%6===0){G.burst(b.x+Math.random()*b.w,b.y+Math.random()*b.h,14,G.W.pal.acc);Snd.fx('hit')}b.alpha=Math.max(0,1-b.t/110);if(b.t>(b.mid?90:150)){if(b.mid)midWon(b);else victory(G.w)}return}
  if(b.stunNext){b.stunNext=0;const m=b.co;b.co=(function*(){yield*fall(b);yield*stunned(b,90);b.co=m})()}
  b.co.next();b.y=Math.min(b.y,b.floor-b.h);
  if(b.solidHit&&!b.stun&&b.pose!=='down'&&hitR(P,{x:b.x+8,y:b.y+10,w:b.w-16,h:b.h-10})&&hurt(2,'boss'))knock(b.x+b.w/2)}

// ---- drawing ----
const gearLook=()=>({bow:has('bow'),hook:has('hook'),bracelets:has('bracelets'),dbl:has('dbl'),odachi:has('odachi'),armor:S.armor});
function heroPose(P,t){const s=G.swing,wl=P.wall&&!P.ground&&P.wall===P.face&&P.vy>0&&(K.l||K.r),o={t,ph:P.ph||0,vx:P.vx*P.face,vy:P.ground?0:P.vy,lv:eqLv(),g:gearLook(),blink:t%190<7,charge:P.charge,land:P.landT||0,spin:P.spin||0,
    pose:P.hook?'hook':P.dash?'dash':wl?'wall':P.ground?(Math.abs(P.vx)>.7?'run':'idle'):P.vy<1?'rise':'fall',bow:P.bowT>0||P.draw>5?1:0,nock:P.draw>5,full:P.draw>=38&&sk('charge'),bowA:P.face>0?(P.bowA||0):Math.PI-(P.bowA==null?Math.PI:P.bowA),fit:S.fit,band:S.band,swing:s?{dir:s.dir,k:s.t/s.n,heavy:s.heavy,alt:s.alt}:null};
  if(P.hook){const a=Math.atan2(P.hook.y-P.y-20,(P.hook.x-P.x-13)*P.face);o.aim=a}return o}
function drawBand(f){const BC=bandCol(S.band,G.t);const pts=o=>{c.beginPath();c.moveTo(f[0].x,f[0].y);for(let i=1;i<f.length-1;i++)c.quadraticCurveTo(f[i].x,f[i].y+o,(f[i].x+f[i+1].x)/2,(f[i].y+f[i+1].y)/2+o);c.lineTo(f[f.length-1].x,f[f.length-1].y+o)};c.lineJoin=c.lineCap='round';
  pts(0);c.strokeStyle=INK;c.lineWidth=8.6;c.stroke();c.strokeStyle=BC[0];c.lineWidth=5.2;c.stroke();pts(-1);c.strokeStyle=BC[1];c.lineWidth=1.5;c.stroke()}
function drawHero(P){if(P.ground)footShadow(c,P.x+13,P.y+P.h,15);c.save();const hp=heroPose(P,G.t),blk=P.inv>0&&P.inv<76&&G.t%8<3;if(!blk){const M=c.getTransform();for(const f of[...P.band].reverse())drawBand(f);c.setTransform(M)}
  if(P.hook){line(c,INK,5,P.x+13,P.y+16,P.hook.x,P.hook.y);line(c,'#e8c88a',2.5,P.x+13,P.y+16,P.hook.x,P.hook.y)}
  if(!(P.inv>0&&P.inv<76&&G.t%8<3)){c.translate(P.x+13,P.y+P.h);c.scale(P.face,1);if(P.dash)c.globalAlpha=.8;isamu(c,hp);P.knot=hp.knot}c.restore();
  const s=G.swing;if(s&&s.t<(s.dir===3?12:10)){const lv=eqLv(),R=(SWORDS[lv].r+2)*(s.heavy?1.25:s.fin?1.15:1);c.save();c.translate(P.x+13,P.y+27);if(s.dir===0)c.scale(P.face,s.alt?-1:1);else if(s.dir===1){c.scale(P.face,1);c.rotate(-Math.PI/2)}else{c.rotate(Math.PI/2);c.translate(4,0)}if(s.dir===3){const k=Math.min(1,s.t/11);c.translate(0,4);c.scale(1,.34);for(const[w,al,q]of[[16,.35,lv===3?'#7ff5e2':'#dcebff'],[7,.95,'#fff']]){c.globalAlpha=al*(1-k*.8);c.beginPath();c.arc(0,0,R*.9,k*TAU-2.6,k*TAU+1.2);c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.stroke()}c.globalAlpha=1}else slashTrail(c,s.fin?{...s,heavy:1}:s,s.fin&&lv<2?2:lv,R);c.restore()}
  if(P.draw>5){const[v,g]=arrowV(P.draw>=38&&sk('charge'));let x=P.x+13+Math.cos(P.bowA)*20,y=P.y+23+Math.sin(P.bowA)*20,vx=Math.cos(P.bowA)*v,vy=Math.sin(P.bowA)*v-(Math.abs(Math.sin(P.bowA))<.1?.5:0);for(let i=1;i<34;i++){vy+=g;x+=vx;y+=vy;if(isSolid(G.L,Math.floor(x/T),Math.floor(y/T)))break;if(i%3===0){c.globalAlpha=1-i/38;path(c,P.draw>=38&&sk('charge')?'#ffe28a':'#fff',oval(x,y,3.4),INK,1.3)}}c.globalAlpha=1}
  if(P.charge>12&&bladeLv()>1){const k=Math.min(1,P.charge/chgN()),col=k<1?'#fff':eqLv()===3?'#5ff0dc':'#ffcf5a';c.globalAlpha=.8;c.beginPath();c.arc(P.x+13,P.y+27,42-10*k,-Math.PI/2,-Math.PI/2+TAU*k);c.strokeStyle=col;c.lineWidth=4;c.stroke();for(let i=0;i<5;i++){const a=G.t*.13+i*TAU/5,r=30+((G.t*2+i*13)%26)*(k<1?1:.4);path(c,col,oval(P.x+13+Math.cos(a)*r,P.y+27+Math.sin(a)*r,2.4))}c.globalAlpha=1}}
function drawShot(q){c.save();c.translate(q.x,q.y);const a=Math.atan2(q.vy,q.vx);
  if(q.k==='arrow'||q.k==='shaft'){c.rotate(a);if(q.full){c.globalAlpha=.55;line(c,'#ffe28a',13,-40,0,10,0);c.globalAlpha=1}line(c,INK,5,-22,0,12,0);line(c,q.mine?'#ffe9b8':'#ff9a7a',2.5,-22,0,12,0);path(c,q.mine?'#fff':'#ff5a3c',poly(10,-5,21,0,10,5),INK,1.6)}
  else if(q.k==='bomb')bombArt(c,G.t);else if(q.k==='star'){c.rotate(G.t*.5);path(c,'#e9ecf8',p=>{for(let i=0;i<8;i++){const r=i%2?4:12;p.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r)}p.closePath()},INK,2)}
  else if(q.k==='feather'){c.rotate(a);path(c,'#1f9fb0',p=>{p.moveTo(-16,0);p.quadraticCurveTo(0,-9,16,0);p.quadraticCurveTo(0,9,-16,0)},INK,2);line(c,'#fff',1.5,-14,0,12,0)}
  else if(q.k==='rock'||q.k==='ball'){c.rotate(q.x*.05);path(c,q.k==='ball'?'#3a4166':'#a99a9c',oval(0,0,q.r+3),INK,2.8);path(c,'rgba(255,255,255,.35)',oval(-q.r*.35,-q.r*.4,q.r*.3))}
  else if(q.k==='gale'||q.k==='cres'){c.rotate(a);path(c,q.k==='gale'?'#b8fff2':'#ff7a5c',p=>{p.arc(-14,0,38,-1.1,1.1);p.arc(-26,0,40,.85,-.85,true);p.closePath()},q.k==='gale'?'#2ba89a':INK,2.5)}
  else if(q.k==='wave'||q.k==='flame'){c.scale(Math.sign(q.vx),1);path(c,q.k==='wave'?'#fff':'#ff7a2c',p=>{p.moveTo(-26,14);p.quadraticCurveTo(-6,10,2,-20);p.quadraticCurveTo(24,-16,16,2);p.quadraticCurveTo(12,-6,6,-4);p.quadraticCurveTo(10,8,22,14);p.closePath()},INK,2.4)}
  else if(q.k==='ice'){c.rotate(a);path(c,'#c9eeff',poly(-14,0,0,-7,16,0,0,7),'#3b62b0',2.2)}
  else if(q.k==='disc'){c.rotate(G.t*.4);path(c,'#7a1f33',oval(0,0,q.r+4),INK,3);path(c,null,oval(0,0,q.r-3),'#ffcf5a',3);path(c,'#ffcf5a',oval(0,0,7),INK,2);line(c,'#ffcf5a',3,-q.r+4,0,q.r-4,0)}
  else if(q.k==='bubble'){c.globalAlpha=.8;path(c,'rgba(170,225,255,.6)',oval(0,0,q.r+Math.sin(G.t*.2)),'#fff',2.6);path(c,'#fff',oval(-5,-5,3.4));c.globalAlpha=1}
  else if(q.k==='ember'){path(c,'#ff6a2c',p=>{p.arc(0,2,q.r,0,Math.PI);p.quadraticCurveTo(-q.r,-14,0,-30);p.quadraticCurveTo(q.r,-14,q.r,2)},INK,2.2);path(c,'#ffd23f',oval(0,3,6))}
  else{path(c,q.k==='spark'?'#fff27a':'#ffb3e0',oval(0,0,q.r+Math.sin(G.t*.5)*1.5),INK,2.4);path(c,'#fff',oval(-2,-2,q.r*.4))}
  c.restore()}
function drawHaz(h){const live=h.t>h.del;c.save();if(h.k==='slash'){const k=h.t/h.on;c.globalAlpha=1-k*.7;c.translate(h.face>0?h.x:h.x+h.w,h.y1-(h.y1-h.y0)*.45);c.scale(h.face,1);path(c,'#fff1cf',p=>{p.ellipse(0,0,h.w,(h.y1-h.y0)*.62,0,-1.3,1.3);p.ellipse(-h.w*.25,0,h.w*.85,(h.y1-h.y0)*.5,0,1.1,-1.1,true);p.closePath()},'#d8432f',2.5)}
  else if(h.k==='fire'){for(let y=h.y1;y>G.cam.y-30;y-=34){const o=Math.sin(G.t*.3+y)*6;path(c,'#ff5a2c',oval(h.x+h.w/2+o,y-14,27,25));path(c,'#ffc83f',oval(h.x+h.w/2+o*.6,y-10,14,16))}}
  else if(h.k==='breath'){for(let i=0;i<8;i++){const q=(i/8+G.t*.06)%1,x=h.x+h.face*h.w*(q-.5),r=8+q*20;c.globalAlpha=.9-q*.5;path(c,i%2?'#ff7a2c':'#ffc83f',oval(x,(h.y0+h.y1)/2+Math.sin(G.t*.4+i*2)*8*q,r,r*.8))}}
  else if(!live){c.globalAlpha=.25+.3*(h.t/h.del);c.fillStyle={bolt:'#fff27a',icicle:'#c9eeff',geyser:'#ff9a3c',chain:'#ffcf5a',gust:'#c9fff4',bamboo:'#a4e06a'}[h.k];c.fillRect(h.x-h.w/2,G.cam.y-10,h.w,h.y1-G.cam.y+10);c.globalAlpha=1;path(c,'#fff',poly(h.x-10,h.y1-8,h.x,h.y1-26,h.x+10,h.y1-8),INK,2)}
  else{const y0=G.cam.y-20;if(h.k==='bolt'){const pts=[];for(let y=y0;y<h.y1;y+=36)pts.push(h.x+(Math.random()-.5)*30,y);pts.push(h.x,h.y1);line(c,'#fff27a',22,...pts);line(c,'#fff',9,...pts)}
    else if(h.k==='chain'){for(let y=y0;y<h.y1;y+=30){path(c,null,oval(h.x,y,11,19),INK,11);path(c,null,oval(h.x,y,11,19),'#ffcf5a',6)}}
    else if(h.k==='gust'){for(let i=0;i<7;i++){const y=h.y1-((G.t*16+i*90)%(h.y1-y0+60));c.globalAlpha=.8;line(c,i%2?'#ffffff':'#8ff5e2',7,h.x-h.w*.35+(i*17%30),y,h.x+h.w*.3-(i*11%24),y-52)}c.globalAlpha=1}
    else if(h.k==='bamboo'){path(c,'#7cc24a',rr(h.x-13,h.y1-230,26,230,5),INK,3);path(c,'#b6ea84',rr(h.x-9,h.y1-228,6,226,3));for(let y=h.y1-190;y<h.y1;y+=48)line(c,'#4c8a33',4,h.x-12,y,h.x+12,y);path(c,'#d9f5b0',poly(h.x-13,h.y1-228,h.x-4,h.y1-256,h.x+13,h.y1-228),INK,3)}
    else if(h.k==='icicle')path(c,'#d6f3ff',poly(h.x-h.w/2,y0,h.x+h.w/2,y0,h.x,h.y1),'#3b62b0',3);
    else{path(c,'#ff6a2c',rr(h.x-h.w/2,y0,h.w,h.y1-y0,20));path(c,'#ffd23f',rr(h.x-h.w/4,y0,h.w/2,h.y1-y0,12))}}
  c.restore()}
function drawEnt(e){const t=G.t;if(e.foe){if(e.ground)footShadow(c,e.x+e.w/2,e.y+e.h,17);c.save();c.translate(e.x+e.w/2,e.y+e.h);c.scale(e.face,1);if(e.stun>12)c.rotate(Math.sin(t)*.06);EH2[e.k]?drawEnemy2(c,e,t):drawEnemy(c,e,t);c.restore();if(e.st==='tele')bang(e.x+e.w/2,e.y-22);if(e.flash)flash(e.x+e.w/2,e.y+e.h/2,26);if(e.hp<e.max&&e.k!=='crow'&&!e.hid){c.fillStyle=INK;c.fillRect(e.x-4,e.y-16,e.w+8,6);c.fillStyle='#ff5a3c';c.fillRect(e.x-3,e.y-15,(e.w+6)*Math.max(0,e.hp/e.max),4)}return}
  c.save();c.translate(e.x+24,e.y);
  if(e.k==='coin'){const k=Math.cos(t*.07+e.id);path(c,'#f2b632',oval(0,-24+Math.sin(t*.05+e.id)*3,2+Math.abs(k)*8,10),INK,2);if(Math.abs(k)>.45)path(c,INK,rr(-2.6*Math.abs(k),-27+Math.sin(t*.05+e.id)*3,5.2*Math.abs(k),5.5,1))}
  else if(e.k==='drop'){c.translate(-24,0);if(e.c==='coin')path(c,'#f2b632',oval(0,0,8,8),INK,2);else lantern(c,2)}
  else if(e.k==='door')doorArt(c,t,S.taken[G.w].chime,e.back);
  else if(e.k==='chime'){c.translate(0,-30+Math.sin(t*.06)*4);c.globalAlpha=.35;path(c,'#dffaff',oval(0,0,30));c.globalAlpha=1;c.rotate(Math.sin(t*.07)*.14);chimeArt(c,1.35)}
  else if(e.k==='shrine'){path(c,'#c9c3d6',rr(-17,-10,34,11,2),INK,2.4);path(c,'#b3acc6',rr(-6,-34,12,26,2),INK,2.4);path(c,e.lit?'#ffd23f':'#5a5478',rr(-14,-56,28,22,3),INK,2.4);path(c,'#d8432f',p=>{p.moveTo(-27,-54);p.quadraticCurveTo(-8,-60,0,-74);p.quadraticCurveTo(8,-60,27,-54);p.closePath()},INK,2.4);if(e.lit){c.globalAlpha=.25+.08*Math.sin(t*.1);path(c,'#ffe28a',oval(0,-45,44));c.globalAlpha=1}}
  else if(e.k==='chute'){path(c,'#4b4664',rr(-22,-6,44,20,4),INK,3);path(c,INK,rr(-14,4,28,12,3));if((e.t+60)%130>104)path(c,'#ffd23f',oval(0,8,4+Math.sin(t*.8)*2))}
  else if(e.k==='key'||e.k==='scroll'||e.k==='heart'||e.k==='letter'){c.translate(0,-28+Math.sin(t*.06)*4);c.globalAlpha=.35;path(c,'#fff6c8',oval(0,0,27));c.globalAlpha=1;icon(c,e.k==='letter'?'scroll':e.k,1.25)}
  else if(e.k==='chest'){path(c,'#a5452f',rr(-24,-28,48,29,4),INK,2.8);path(c,'#c95d3c',e.opened?rr(-24,-50,48,16,6):rr(-24,-42,48,18,8),INK,2.8);for(const x of[-15,15])line(c,'#ffcf5a',4,x,-26,x,-2);if(!e.opened){path(c,'#ffcf5a',rr(-6,-30,12,13,3),INK,2);c.globalAlpha=.3+.15*Math.sin(t*.08);path(c,'#fff6c8',oval(0,-24,44));c.globalAlpha=1}}
  else if(e.k==='folk'){footShadow(c,0,0,13);c.scale(e.face,1);e.d(c,t,{x:e.id,y:0,talk:e.near&&e.show<e.lines[e.li].length})}
  else if(e.k==='sign'){line(c,INK,8,0,0,0,-26);line(c,'#8a5a3a',4.5,0,0,0,-26);path(c,'#f0dcae',rr(-21,-48,42,25,4),INK,2.5);for(const y of[-41,-35,-29])line(c,'#8a5a3a',2,-13,y,y===-29?4:13,y)}
  else if(e.k==='gong'){const s=e.rung&&e.t<90?Math.sin(e.t*.5)*(1-e.t/90)*9:0;line(c,INK,7,-26,0,-26,-56);line(c,INK,7,26,0,26,-56);line(c,INK,8,-33,-56,33,-56);line(c,'#c8402f',4,-26,0,-26,-56);line(c,'#c8402f',4,26,0,26,-56);line(c,'#c8402f',5,-32,-56,32,-56);path(c,e.rung?'#a88a4a':'#ffcf3f',oval(s,-27,19),INK,3);path(c,e.rung?'#8f7440':'#e8a23c',oval(s,-27,8),INK,2)}
  else if(e.k==='jet'){path(c,'#5a4456',rr(-15,-9,30,10,3),INK,2.4);if(e.warn)path(c,'#ffd23f',oval(0,-12,5+Math.sin(t*.7)*3));if(e.fire)for(let i=0;i<6;i++){const o=Math.sin(t*.5+i*1.3)*5;path(c,'#ff5a2c',oval(o,-18-i*24,17-i*1.2,19));path(c,'#ffc83f',oval(o*.6,-16-i*23,8,12))}}
  c.restore()}
const bang=(x,y)=>{path(c,'#ff4d3d',rr(x-4,y-22,8,15,3),INK,2);path(c,'#ff4d3d',oval(x,y-1,4.2),INK,2)};
const flash=(x,y,r)=>{c.globalAlpha=.8;path(c,'#fff',p=>{for(let i=0;i<12;i++){const a=i/12*TAU,q=i%2?r*.45:r*1.15;p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}p.closePath()});c.globalAlpha=1};
function drawBoss(b){const one=(x,y,al)=>{c.save();c.globalAlpha=al;c.translate(x+b.w/2,y+b.h);if(b.stun)c.rotate(Math.sin(G.t*.3)*.03);c.scale(b.face,1);BOSS[b.k](c,b,G.t);c.restore()};if(b.fakes)for(const f of b.fakes)one(f.x,f.y,.8*b.alpha);one(b.x,b.y,b.alpha);
  if(b.ward){c.globalAlpha=.35+.1*Math.sin(G.t*.1);path(c,b.ward==='wind'?'#ff5a4c':'#bfe6ff',oval(b.x+b.w/2,b.y+b.h/2,b.h*.72),'#fff',4);c.globalAlpha=1}
  if(b.warn)bang(b.x+b.w/2,b.y-26);if(b.flash)flash(b.x+b.w/2,b.y+b.h/2,38);if(b.stun>0)for(let i=0;i<3;i++){const a=G.t*.12+i*TAU/3;path(c,'#ffd23f',oval(b.x+b.w/2+Math.cos(a)*40,b.y-16+Math.sin(a)*9,6),INK,2)}}
const TXT=(s,x,y,z,col='#fff',al='left',f='900',w=5)=>{c.font=`${f} ${z}px "Zen Maru Gothic",system-ui,sans-serif`;c.textAlign=al;c.lineJoin='round';if(w){c.strokeStyle=INK;c.lineWidth=w;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)};
const BIG=(s,x,y,z)=>{c.font=`400 ${z}px "Potta One","Zen Maru Gothic",sans-serif`;c.textAlign='center';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=9;c.strokeText(s,x,y);c.fillStyle='#fff';c.fillText(s,x,y)};
function wrap(s,w){const o=[];let l='';for(const q of s.split(' ')){if(c.measureText(l+q).width>w&&l){o.push(l);l=''}l+=q+' '}o.push(l);return o}
function bubble(e){const z=17,full=e.lines[e.li];c.font=`700 ${z}px "Zen Maru Gothic",system-ui,sans-serif`;const ls=wrap(full,Math.min(330,VW-60)),w=Math.max(120,...ls.map(l=>c.measureText(l).width))+30,h=ls.length*22+44,x=Math.max(G.cam.x+w/2+8,Math.min(G.cam.x+VW-w/2-8,e.x+24)),y=e.y-74-h;path(c,'#fff',p=>{p.roundRect(x-w/2,y,w,h,13);p.moveTo(e.x+16,y+h-1);p.lineTo(e.x+24,y+h+13);p.lineTo(e.x+34,y+h-1)},INK,3);path(c,'#fff',p=>p.rect(e.x+17,y+h-4,16,5));let n=Math.ceil(e.show||0);ls.forEach((l,i)=>{TXT(l.slice(0,Math.max(0,n)),x-w/2+15,y+25+i*22,z,INK,'left','700',0);n-=l.length});TXT(e.nm,x-w/2+15,y+h-10,14,'#a8324a','left','900',0);if((e.show||0)>=full.length)TXT('Up: more',x+w/2-14,y+h-10,14,'#5c5e7a','right','700',0)}
function drawPlay(){const L=G.L,P=G.P,W=G.W,sh=calm?0:G.shake*.5,ox=Math.round((G.cam.x+(Math.random()-.5)*sh)*DPR)/DPR,oy=Math.round((G.cam.y+(Math.random()-.5)*sh)*DPR)/DPR;
  if(G.room)drawRoom(c,W,ox,oy,VW,VH,G.t);else if(W.tower===1)drawTower(c,W,ox,oy,VW,VH,G.t);else drawSky(c,G.sky,W,ox,oy,VW,VH,G.t);
  c.save();c.translate(-ox,-oy);const N=16;for(let i=Math.floor(ox/(N*T));i<=Math.floor((ox+VW)/(N*T));i++)for(let j=Math.max(0,Math.floor(oy/(26*T)));j<=Math.floor((oy+VH)/(26*T))&&j*26<H;j++){const key=i+j*1000;let k=G.chunks.get(key);if(!k){k=document.createElement('canvas');k.width=Math.ceil((N*T+2)*DPR);k.height=Math.ceil((26*T+1)*DPR);const q=k.getContext('2d');q.scale(DPR,DPR);const st=L.t.slice();drawChunk(q,L,W,i,N,j*26);q.drawImage(k,(N*T-1)*DPR,0,DPR,k.height,N*T-.5,0,2.5,k.height/DPR);G.chunks.set(key,k);if(G.chunks.size>(L.locks?8:5))G.chunks.delete(G.chunks.keys().next().value)}c.drawImage(k,i*N*T,j*26*T,k.width/DPR,k.height/DPR)}
  const x0=Math.max(0,Math.floor(ox/T)),x1=Math.min(L.w-1,Math.floor((ox+VW)/T)),y0=Math.max(0,Math.floor(oy/T)),y1=Math.min(H-1,Math.floor((oy+VH)/T));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const q=L.t[y*L.w+x];if(q!=='.'&&q!=='#'&&q!=='i'&&q!=='='&&q!=='^')drawTile(c,q,x,y,G.t,L)}
  for(const r of L.rings)if(r.x>ox-40&&r.x<ox+VW+40){line(c,INK,4,r.x,r.y-13,r.x,r.y-40);path(c,'#fff',p=>{p.moveTo(r.x-26,r.y-38);p.bezierCurveTo(r.x-34,r.y-58,r.x-10,r.y-62,r.x-6,r.y-52);p.bezierCurveTo(r.x+4,r.y-68,r.x+34,r.y-58,r.x+26,r.y-38);p.closePath()},INK,2.2);const act=has('hook')&&findRing(L,P)===r;path(c,null,oval(r.x,r.y,12),INK,9);path(c,null,oval(r.x,r.y,12),act?'#ffe14d':'#d99a3c',5);if(act){c.globalAlpha=.5+.3*Math.sin(G.t*.2);path(c,null,oval(r.x,r.y,21),'#fff',3);c.globalAlpha=1}}
  for(const m of L.movers){const x=moverX(m,L.time);if(x<ox-300||x>ox+VW+60)continue;const g=m.w/2;path(c,'#e8573f',p=>p.ellipse(x+g,m.y+66,g*.92,23,0,0,TAU),INK,2.8);path(c,'rgba(255,255,255,.3)',oval(x+g*.7,m.y+58,g*.45,7));for(const q of[.3,1.7])line(c,INK,3,x+g*q,m.y+10,x+g*q,m.y+50);path(c,'#a0673a',rr(x,m.y,m.w,15,5),INK,2.8);line(c,'#e2b272',3,x+6,m.y+4,x+m.w-6,m.y+4)}
  for(const e of G.ents)if(e.x>ox-200&&e.x<ox+VW+200)drawEnt(e);if(G.boss)drawBoss(G.boss);
  for(const q of G.parts){if(q.gp){c.globalAlpha=q.l/26;c.save();c.translate(q.x,q.y);c.scale(q.face,1);isamu(c,q.o);c.restore()}else if(q.gh){c.globalAlpha=q.l/40;c.save();c.translate(q.x,q.y);path(c,'#cfe0ff',rr(-20,-96,40,96,18));c.restore()}}c.globalAlpha=1;
  if(!G.dead)drawHero(P);
  for(const h of G.haz)drawHaz(h);for(const q of G.shots)drawShot(q);
  for(const q of G.parts){if(q.gp||q.gh)continue;c.globalAlpha=Math.min(1,q.l/14);if(q.ring){c.beginPath();c.arc(q.x,q.y,q.ring*(1-q.l/14)+16,0,TAU);c.strokeStyle=q.col;c.lineWidth=8;c.stroke()}else path(c,q.col,oval(q.x,q.y,q.r*Math.min(1,q.l/16)))}c.globalAlpha=1;
  for(const e of G.ents)if(e.k==='folk'&&e.near&&!G.msg&&Math.abs(e.x+24-P.x-13)<120)bubble(e);
  for(const q of G.pops)TXT(q.s,q.x,q.y,19,q.col,'center');c.restore();
  if(!G.room&&W.tower!==1)drawAir(c,W.pal.tree,calm?0:G.t,ox,oy,VW,VH);drawGrade(c,W,VW,VH);
  // drifting cloud sea
  {let x=-((ox*.8+G.t*.4)%G.sky.W);if(x>0)x-=G.sky.W;const y=H*T-oy-514;if(y<VH&&!G.room&&W.tower!==1)for(;x<VW;x+=G.sky.W)c.drawImage(G.sky.d,Math.round(x),Math.round(y))}
  hud()}
function hud(){const P=G.P,n=S.max/2;if(G.fade>0){c.globalAlpha=G.fade/22;c.fillStyle='#1a1638';c.fillRect(0,0,VW,VH);c.globalAlpha=1}if(G.room&&G.L.room.clock>0){const q=G.L.room.clock/60;BIG(q.toFixed(1),VW/2,70,q<4?44:36)}
  for(let i=0;i<n;i++){c.save();c.translate(24+(i%10)*25,28+(i/10|0)*31);lantern(c,Math.max(0,Math.min(2,P.hp-i*2)));c.restore()}
  let y=27+31*Math.ceil(n/10);if(has('bow')){for(let i=0;i<maxKi();i++)path(c,i<P.ki?'#5fe0d0':'#4b466e',p=>{const x=22+i*20;p.moveTo(x,y-7);p.lineTo(x+7,y);p.lineTo(x,y+7);p.lineTo(x-7,y);p.closePath()},INK,2);y+=26}
  path(c,'#f2b632',oval(22,y,8),INK,2);TXT(S.coins,36,y+6,17);let x=52+String(S.coins).length*11;c.save();c.translate(x+14,y);icon(c,'rice',.68);c.restore();TXT(S.rice,x+28,y+6,17);if(G.keys){c.save();c.translate(x+62,y);icon(c,'key',.85);c.restore()}
  y+=22;path(c,INK,rr(13,y-6,104,12,6));path(c,'#ffd23f',rr(15,y-4,Math.max(4,100*Math.min(1,S.xp/xpNeed(S.lv))),8,4));TXT('Lv '+S.lv,124,y+5,14);
  if(ch('compass')&&!G.boss){let b=null,bd=1e9;for(const e of G.ents)if(e.k==='heart'||e.k==='scroll'||e.k==='letter'||e.k==='door'&&!e.back&&!G.room&&!S.taken[G.w].chime){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}if(b){y+=32;c.save();c.translate(30,y);path(c,'#ffcf5a',oval(0,0,15),INK,2.4);path(c,'#fff',oval(0,0,11));c.rotate(Math.atan2(b.y-30-P.y,b.x-P.x));path(c,'#d8432f',poly(10,0,-6,-6,-3,0,-6,6),INK,1.4);c.restore()}}
  if(G.lk&&!G.lk.open&&G.lk.left&&!G.boss)TXT(G.lk.left+(G.lk.type==='foes'?(G.lk.left>1?' foes':' foe'):(G.lk.left>1?' gongs':' gong'))+' left',VW/2,VW<760?VH-22:30,20,'#ffe28a','center');
  if(G.name>0){c.globalAlpha=Math.min(1,G.name/30);BIG(G.W.name,VW/2,VH*.44,46);TXT(G.w<8?'Land '+(G.w+1)+' of 8':G.w<12?'Tower, floor '+(G.w-7)+' of 4':'The top of the tower',VW/2,VH*.44+36,19,'#fff','center');c.globalAlpha=1}
  if(G.msg){c.font='700 18px "Zen Maru Gothic",system-ui,sans-serif';const ls=wrap(G.msg.s,Math.min(560,VW-90)),w=Math.max(...ls.map(l=>c.measureText(l).width))+44,h=ls.length*24+22,yy=G.boss?92:VH*.2;c.globalAlpha=Math.min(1,G.msg.n/12);path(c,'#fff',rr(VW/2-w/2,yy,w,h,14),INK,3);ls.forEach((l,i)=>TXT(l.trim(),VW/2,yy+29+i*24,18,INK,'center','700',0));c.globalAlpha=1}
  const b=G.boss;if(b){if(b.intro>0){c.globalAlpha=Math.min(1,b.intro/20,(110-b.intro)/12);BIG(b.name,VW/2,VH*.44,46);TXT(b.sub,VW/2,VH*.44+36,19,'#fff','center');c.globalAlpha=1}
    const w=Math.min(520,VW-240),x=VW/2-w/2;TXT(b.name,VW/2,VH-31,16,'#fff','center');path(c,INK,rr(x-3,VH-24,w+6,16,8));path(c,'#ff5a3c',rr(x,VH-21,Math.max(1,w*Math.max(0,b.hp)/b.max),10,5))}
  if(G.dead){c.globalAlpha=Math.min(.75,(80-G.dead)/50);c.fillStyle='#1a1638';c.fillRect(0,0,VW,VH);c.globalAlpha=1;BIG('The wind catches you',VW/2,VH/2,40)}}
const isle=i=>({x:VW*(.075+.85*i/8),y:VH<500?142+Math.sin(i*1.35+.4)*36:200+Math.sin(i*1.35+.4)*62-i*5});
let mapSky=null;const kite=(x,y,s,col)=>{c.save();c.translate(x,y);c.scale(s,s);c.rotate(.25+Math.sin(G.t*.03+x)*.1);line(c,INK,1.6,0,20,-6,48);path(c,col,poly(0,-24,18,0,0,26,-18,0),INK,2.4);line(c,INK,1.5,0,-24,0,26);line(c,INK,1.5,-18,0,18,0);for(let i=0;i<3;i++)path(c,'#ffcf5a',oval(-2-i*3,34+i*9,4,2.6));c.restore()};
function drawMap(){if(!mapSky)mapSky=makeSky({...WORLDS[0],name:'worldmapp',pal:{...WORLDS[0].pal,sky:['#4f9fe0','#ffe6c8'],far:'#9ec9ea',mid:'#8fb6e6',tree:''}});drawSky(c,mapSky,{pal:{sky:['#4f9fe0','#ffe6c8']}},G.t*.4,0,VW,VH,G.t);
  for(let i=0;i<8;i++){const a=isle(i),b=isle(i+1),fr=S.beaten.includes(i);c.setLineDash(fr?[2,11]:[9,7]);line(c,fr?'#fff':'#4b4f78',fr?5:6,a.x+30,a.y+4,b.x-30,b.y+4);c.setLineDash([])}
  for(let i=0;i<8;i++){const p=isle(i),q=WORLDS[i].pal,un=unlocked(i),fr=S.beaten.includes(i),s=G.sel===i?1.22:1,y=p.y+Math.sin(G.t*.03+i)*4;c.save();c.translate(p.x,y);c.scale(s*Math.min(1,VW/900),s*Math.min(1,VW/900));if(!un)c.globalAlpha=.55;path(c,q.dirt2,k=>{k.moveTo(-44,2);k.quadraticCurveTo(-34,30,-12,40);k.quadraticCurveTo(-2,72,8,42);k.quadraticCurveTo(38,30,44,2);k.closePath()},INK,2.8);path(c,q.top,k=>k.ellipse(0,2,46,13,0,0,TAU),INK,2.8);for(const x of[-20,16])tree(c,q.tree,x,4,.42,rng(i*9+x+40),q);if(!fr&&un){for(let k=0;k<4;k++)path(c,null,oval(-30+k*20,22+(k%2)*5,8,5,.3),'#6f7598',3.5)}c.restore();
    if(fr)kite(p.x+22,y-88,.8,q.acc);if(G.sel===i){path(c,'#f0452c',poly(p.x-10,y-78-Math.sin(G.t*.1)*4,p.x+10,y-78-Math.sin(G.t*.1)*4,p.x,y-64-Math.sin(G.t*.1)*4),INK,2.5)}TXT(i+1,p.x,p.y+84,18,'#fff','center')}
  {const p=isle(8),un=S.beaten.includes(7),y=p.y+48+Math.sin(G.t*.03+8)*4,z=(G.sel===8?1.15:1)*Math.min(1,VW/900)*(VH<500?.72:.94);c.save();c.translate(p.x,y);c.scale(z,z);if(!un)c.globalAlpha=.35;drawKeep(c,un,G.t);c.restore();if(S.beaten.includes(12))kite(p.x+24,y-150*z,.8,'#ffcf5a');if(G.sel===8)path(c,'#f0452c',poly(p.x-10,y-160*z,p.x+10,y-160*z,p.x,y-146*z),INK,2.5);if(un)TXT('Tower',p.x,y+66*z,16,'#fff','center')}
  TXT(S.coins+' coins',24,36,19);TXT(lands()+' of 8 lands free',24,60,16)}
let tSky=null;function drawTitle(){const W={...WORLDS[0],pal:{...WORLDS[0].pal,sky:['#3fa0e6','#ffdfae'],tree:'pine'}};if(!tSky)tSky=makeSky(W);drawSky(c,tSky,W,300+G.t*(calm?0:.3),0,VW,VH,G.t);const x=VW*.76,y=338*VH/540+(calm?0:Math.sin(G.t*.02)*5);
  c.save();c.translate(x,y);c.scale(1.25,1.25);path(c,'#8f5236',k=>{k.moveTo(-190,2);k.quadraticCurveTo(-150,60,-70,76);k.quadraticCurveTo(-30,170,10,92);k.quadraticCurveTo(120,70,190,2);k.closePath()},INK,4);path(c,'#b9764a',k=>{k.moveTo(-60,20);k.quadraticCurveTo(-20,60,20,60);k.quadraticCurveTo(120,50,180,8);k.lineTo(-60,8)});path(c,'#6cbf4b',k=>k.ellipse(0,0,196,24,0,0,TAU),INK,4);tree(c,'pine',110,2,1.7,rng(4));tree(c,'pine',-128,6,.95,rng(9));
  for(const[n,q,dy]of[[13,1.6,2.6],[18,0,-1.2]]){c.beginPath();c.moveTo(-33,-146);for(let i=1;i<n;i++)c.lineTo(-33-i*9,-146+i*dy+Math.sin(G.t*.08-i*.55+q)*(1+i*.8));c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.lineWidth=16;c.stroke();c.strokeStyle=bandCol(S.band,G.t)[0];c.lineWidth=10;c.stroke()}
  c.save();c.translate(-6,-2);c.scale(2.35,2.35);isamu(c,{t:G.t,pose:'idle',lv:Math.max(1,eqLv()),fit:S.fit,band:S.band,g:{bow:1},blink:G.t%190<7,charge:0});c.restore();c.restore();
  kite(VW*.5,120,1.5,'#d8432f');kite(VW*.92,86,1,'#1f6fb2')}
function draw(){c.setTransform(DPR,0,0,DPR,0,0);c.globalAlpha=1;if(G.mode==='cut')drawCut();else if(G.L&&G.mode!=='map'&&G.mode!=='title')drawPlay();else if(G.mode==='map')drawMap();else drawTitle()}
let last=0,acc=0;function frame(n){requestAnimationFrame(frame);if(G.manual)return;pollPad();acc+=Math.min(100,n-last);last=n;let k=0;while(acc>=16.6&&k++<5){acc-=16.667;if(G.mode==='play')update();else if(G.mode==='cut')cutStep();else G.t++}Snd.tick();draw()}
Object.assign(G,{scene,cutStep,advance,stageNow:()=>C,tales,update,draw,enter,K,pr,press,S:()=>S,setS:o=>{S=clean({...fresh(),...o})},toMap,title,victory,has});
addEventListener('resize',resize);resize();title();link();requestAnimationFrame(n=>{last=n;frame(n)});
}

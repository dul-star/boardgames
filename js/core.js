'use strict';
const Games={};
const Store={
  get(k,d){try{const v=localStorage.getItem('bg5-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('bg5-'+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem('bg5-'+k)}catch(e){}}};
const LEVELS=Array.from({length:10},(_,i)=>(i+1)+'단계');
function addStat(id,k){const s=Store.get('stats',{});s[id]=s[id]||{w:0,l:0,d:0};s[id][k]++;Store.set('stats',s)}

/* 효과음 (짧은 합성음) */
/* 연출: 장군!·체크! 같은 글자, 잡기·잡힘 효과. 그림은 제미나이로 받은 것. 누르면 바로 건너뛴다 */
const Fx={on:true,q:[],busy:false,
  word(name,ms=1100){if(!Fx.on||typeof document==='undefined')return;Fx.q.push({name,ms});if(!Fx.busy)Fx.next()},
  next(){const it=Fx.q.shift();if(!it){Fx.busy=false;return}Fx.busy=true;
    const L=document.getElementById('fxLayer');if(!L){Fx.busy=false;return}
    const img=document.createElement('img');img.src='img/fx/'+it.name+'.png';img.className='fxw';img.alt='';
    const sk=document.createElement('button');sk.className='fxskip';sk.textContent='건너뛰기';
    let done=false;const end=()=>{if(done)return;done=true;img.remove();sk.remove();L.classList.remove('on');L.onclick=null;clearTimeout(t);Fx.next()};
    L.append(img,sk);L.classList.add('on');L.onclick=end;sk.onclick=e=>{e.stopPropagation();Fx.q.length=0;end()};const t=setTimeout(end,it.ms)},
  /* 판 위 한 칸에 잡기(hit)·잡힘(break) 효과 */
  at(s,kind){if(!Fx.on||typeof document==='undefined')return;const b=document.getElementById('board'),el=b&&b.querySelector(`[data-s="${s}"]`);if(!el)return;
    const r=el.getBoundingClientRect(),z=Math.max(r.width,r.height)*2.6;
    const i=document.createElement('img');i.src='img/fx/'+kind+'.png';i.className='fxa';i.alt='';
    i.style.cssText=`left:${r.left+r.width/2-z/2}px;top:${r.top+r.height/2-z/2}px;width:${z}px;height:${z}px`;
    document.body.appendChild(i);setTimeout(()=>i.remove(),650)}};
/* 말 이동·잡기·착수·따내기 모션. 화면을 누르면 바로 끝난다 */
const Anim={on:true,list:[],hid:new Set(),until:0,
  rehide(){for(const t of Anim.hid){const e=Anim.pc(t);if(e)e.style.visibility='hidden'}},
  show(t){Anim.hid.delete(t);const e=Anim.pc(t);if(e)e.style.visibility=''},
  stop(){Anim.until=0;const l=Anim.list;Anim.list=[];for(const a of l)try{a.finish()}catch(e){}for(const t of[...Anim.hid])Anim.show(t)},
  board(){return typeof document!=='undefined'&&document.getElementById('board')},
  sq(s){const b=Anim.board();return b&&b.querySelector(`[data-s="${s}"]`)},
  c(s){const e=Anim.sq(s);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}},
  pc(s){const b=Anim.board();return b&&(b.querySelector(`[data-pc="${s}"]`)||b.querySelector(`[data-s="${s}"] .pc`))},
  /* 화면에 똑같이 보이는 복제본(고정 위치) */
  ghost(el){if(!el)return null;let g;
    const im1=el instanceof SVGElement&&el.closest('.tilt')&&el.querySelector('image');
    if(im1){const r=el.getBoundingClientRect();g=document.createElement('img');g.src=im1.getAttribute('href');g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:6`;g._c={x:r.width/2,y:r.height/2}}
    else if(el instanceof SVGElement){const sv=el.ownerSVGElement,r=sv.getBoundingClientRect();g=document.createElementNS('http://www.w3.org/2000/svg','svg');
      g.setAttribute('viewBox',sv.getAttribute('viewBox'));const d=sv.querySelector('defs');if(d)g.appendChild(d.cloneNode(true));g.appendChild(el.cloneNode(true));
      g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:visible;pointer-events:none;z-index:6`;
      const pr=el.getBoundingClientRect();g._c={x:pr.left+pr.width/2-r.left,y:pr.top+pr.height/2-r.top}}
    else{const r=el.getBoundingClientRect();g=el.cloneNode(true);g.classList.remove('pci');
      g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;max-width:none;margin:0;transform:none;pointer-events:none;z-index:6`;g._c={x:r.width/2,y:r.height/2}}
    document.body.appendChild(g);return g},
  play(el,kf,o){const a=el.animate(kf,{fill:'both',...o});Anim.list.push(a);return a},
  /* 판이 다시 그려지기 전에 부를 것: 사라질 말·돌을 복제해 둔다 */
  before(R,st,ns,m){if(!Anim.on||typeof document==='undefined')return null;const A=Array.isArray(st.b)&&Array.isArray(ns.b);if(!A)return null;Anim.stop();
    const out={vic:[],kind:R.kind};
    if(R.kind==='place'){for(const q of ns.capL||[]){const g=Anim.ghost(Anim.pc(q));if(g)out.vic.push({s:q,g})};return out}
    if(m.f==null||m.t==null)return null;
    const src=[],dst=[];for(let i=0;i<st.b.length;i++){if(st.b[i]&&!ns.b[i]&&i!==m.f)src.push(i);if(ns.b[i]&&ns.b[i]!==st.b[i]&&i!==m.t)dst.push(i)}
    out.extra=[];for(const d of dst){const k=src.findIndex(s=>st.b[s]===ns.b[d]);if(k>=0){out.extra.push({f:src[k],t:d});src.splice(k,1)}}
    if(st.b[m.t])src.push(m.t);
    for(const s of src){const g=Anim.ghost(Anim.pc(s));if(g)out.vic.push({s,g})}
    return out},
  /* 그린 뒤: 모션을 돌리고, 말이 닿는 때(ms)를 돌려준다 */
  after(R,st,ns,m,pre,mover,tgt){if(!pre)return 0;const B=Anim.board();
    if(pre.kind==='place'){const el=Anim.pc(m.p),g=Anim.ghost(el);
      if(g){Anim.hid.add(m.p);el.style.visibility='hidden';g.style.transformOrigin=`${g._c.x}px ${g._c.y}px`;
        const a=Anim.play(g,[{transform:'translateY(-6px) scale(1.45)',opacity:.5,filter:'drop-shadow(0 8px 5px #0006)'},{transform:'translateY(0) scale(.94)',opacity:1,filter:'drop-shadow(0 1px 1px #0006)',offset:.75},{transform:'scale(1)',opacity:1,filter:'none'}],{duration:220,easing:'ease-in'});
        a.onfinish=a.oncancel=()=>{g.remove();Anim.show(m.p)}}
      const n=pre.vic.length,gap=Math.min(70,600/Math.max(n,1)),tr=tgt&&tgt.getBoundingClientRect();
      pre.vic.forEach((v,i)=>{const r=v.g.getBoundingClientRect(),cx=r.left+v.g._c.x,cy=r.top+v.g._c.y;
        const tx=tr?tr.left+Math.min(140,tr.width/2)-cx:0,ty=tr?tr.top+tr.height/2-cy:-80;
        const o=`${v.g._c.x}px ${v.g._c.y}px`;v.g.style.transformOrigin=o;
        const a=Anim.play(v.g,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate(0,-8px) scale(1.2)',opacity:1,offset:.25},{transform:`translate(${tx}px,${ty}px) scale(.35)`,opacity:.2}],{duration:420,delay:200+i*gap,easing:'cubic-bezier(.5,0,.6,1)'});
        a.onfinish=a.oncancel=()=>v.g.remove()});
      Anim.until=Date.now()+(n?200+n*gap+420:240);return 220}
    const mv=(f,t,dl)=>{const el=Anim.pc(t),a=Anim.c(f),b=Anim.c(t);if(!el||!a||!b)return 0;
      const pts=Anim.path(R,st,m.f===f?m:{f,t},a,b),jump=pts.jump,d=Math.round(jump?360:Math.min(420,170+60*Math.hypot(b.x-a.x,b.y-a.y)/b.w));
      const g=Anim.ghost(el);if(!g)return 0;el.style.visibility='hidden';Anim.hid.add(t);g.style.transformOrigin=`${g._c.x}px ${g._c.y}px`;
      const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));const TL=L[L.length-1]||1,N=12,smp=[];
      for(let j=0;j<=N;j++){const dd=TL*j/N;let i=1;while(i<pts.length-1&&L[i]<dd)i++;const u=(dd-L[i-1])/((L[i]-L[i-1])||1);smp.push({x:pts[i-1].x+(pts[i].x-pts[i-1].x)*u,y:pts[i-1].y+(pts[i].y-pts[i-1].y)*u})}
      const kf=smp.map((p,i)=>{const k=i/N,h=jump?Math.sin(Math.PI*k):Math.min(1,Math.sin(Math.PI*k)*2.5);
        return{offset:k,transform:`translate(${p.x-b.x}px,${p.y-b.y-(jump?b.w*.9*h:b.w*.12*h)}px) scale(${1+(jump?.28:.12)*h})`,filter:`drop-shadow(0 ${(2+(jump?10:5)*h).toFixed(1)}px ${(2+5*h).toFixed(1)}px #0007)`}});
      kf.push({offset:1,transform:'translate(0,0) scale(1)',filter:'drop-shadow(0 1px 1px #0005)'});kf.splice(kf.length-2,1);
      const an=Anim.play(g,kf,{duration:d,delay:dl,easing:'cubic-bezier(.45,.05,.4,1)'});
      const bump=Anim.play(g,[{transform:'scale(1)'},{transform:'scale(1,.9)'},{transform:'scale(1)'}],{duration:120,delay:dl+d,composite:'add'});
      const end=()=>{g.remove();Anim.show(t)};bump.onfinish=bump.oncancel=end;an.oncancel=end;return dl+d};
    const land=mv(m.f,m.t,0);for(const x of pre.extra||[])mv(x.f,x.t,land*.5);
    const a=Anim.c(m.f),b=Anim.c(m.t);let ux=0,uy=-1;if(a&&b){const L=Math.hypot(b.x-a.x,b.y-a.y)||1;ux=(b.x-a.x)/L;uy=(b.y-a.y)/L}
    for(const v of pre.vic){v.g.style.transformOrigin=`${v.g._c.x}px ${v.g._c.y}px`;const w=b?b.w:40,sg=ux>=0?1:-1;
      const an=Anim.play(v.g,[{transform:'translate(0,0) rotate(0) scale(1)',opacity:1},
        {transform:`translate(${ux*w*.35}px,${uy*w*.35-w*.6}px) rotate(${sg*200}deg) scale(1.1)`,opacity:1,offset:.35},
        {transform:`translate(${ux*w*2.6}px,${uy*w*2.6+w*.8}px) rotate(${sg*560}deg) scale(.55)`,opacity:0}],{duration:520,delay:Math.max(0,land-30),easing:'cubic-bezier(.2,.6,.4,1)'});
      an.onfinish=an.oncancel=()=>v.g.remove()}
    if(pre.vic.length&&B)Anim.play(B,[{transform:'translate(0,0)'},{transform:'translate(-3px,2px)'},{transform:'translate(3px,-2px)'},{transform:'translate(-2px,-1px)'},{transform:'translate(0,0)'}],{duration:160,delay:land,fill:'none'});
    Anim.until=Date.now()+land+(pre.vic.length?380:140);return land},
  /* 지나는 길: 기본은 곧게, R.motion이 'jump'(뛰어넘기)나 경유 칸 목록을 줄 수 있다 */
  path(R,st,m,a,b){const how=R.motion&&R.motion(st,m);
    if(how==='jump'){const p=[a,b];p.jump=true;return p}
    if(Array.isArray(how)){const p=[a];for(const s of how){const c=Anim.c(s);if(c)p.push(c)}p.push(b);return p}
    return[a,b]}};
if(typeof document!=='undefined')document.addEventListener('pointerdown',()=>{if(Anim.list.length)Anim.stop()},true);
const Sfx={on:true,ac:null,play(k){if(!Sfx.on||typeof window==='undefined')return;try{const A=Sfx.ac||(Sfx.ac=new(window.AudioContext||window.webkitAudioContext)());if(A.state==='suspended')A.resume();
  const t=A.currentTime,o=A.createOscillator(),g=A.createGain(),f={move:[520,.05],cap:[300,.1],end:[660,.3],shot:[220,.07]}[k]||[500,.05];
  o.type='triangle';o.frequency.setValueAtTime(f[0],t);o.frequency.exponentialRampToValueAtTime(f[0]*.5,t+f[1]);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+f[1]);
  o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+f[1]+.02)}catch(e){}}};
/* 시간 규칙: f=추가 시간(피셔), b=초읽기. 예) 'f:180:2'는 3분+수당 2초, 'b:600:30:3'은 10분+30초 3회 */
function parseTC(s){if(!s||s==='none')return null;const a=String(s).split(':');
  if(a[0]==='f')return{f:1,main:+a[1]*1000,inc:+a[2]*1000};if(a[0]==='b')return{b:1,main:+a[1]*1000,per:+a[2]*1000,n:+a[3]};return null}
const fmtT=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const QNAME=['최선','좋음','무난','아쉬움','실수','악수'];
const sameMove=(a,b)=>!!a&&!!b&&((!!a.pass&&!!b.pass)||(!a.pass&&!b.pass&&(a.p!=null?a.p===b.p:a.f===b.f&&a.t===b.t&&(a.pr||null)===(b.pr||null))));

/* 외부 엔진(웹 워커) 연결: 못 쓰면 null을 돌려줘 기본 컴퓨터가 대신 둔다 */
function EngineWorker(url){const E={w:null,fail:false,seq:0,pend:new Map(),
  die(){E.fail=true;for(const f of E.pend.values())f(null);E.pend.clear()},
  start(){if(E.w||E.fail)return;if(typeof Worker==='undefined')return E.die();try{E.w=new Worker(url)}catch(e){return E.die()}
    E.w.onmessage=e=>{const d=e.data;if(d.ready===false)return E.die();if(d.id){const f=E.pend.get(d.id);E.pend.delete(d.id);if(f)f(d.r)}};E.w.onerror=()=>E.die()},
  ask(q,ms){E.start();return new Promise(res=>{if(E.fail)return res(null);const id=++E.seq;E.pend.set(id,res);E.w.postMessage({id,q});setTimeout(()=>{if(E.pend.delete(id))res(null)},ms||30000)})}};
  return E}

/* 바둑판 모양 SVG (바둑·오목 공용) */
function stoneBoardSVG(n,o){
  const S=100/n,h=S/2,X=i=>(h+i*S).toFixed(2);
  let s='<svg viewBox="0 0 100 100" class="sb"><defs><radialGradient id="gB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6a6a6a"/><stop offset=".5" stop-color="#1c1c1c"/><stop offset="1" stop-color="#000"/></radialGradient><radialGradient id="gW" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#ebe8e1"/><stop offset="1" stop-color="#b9b3a7"/></radialGradient></defs>';
  for(let i=0;i<n;i++)s+=`<path d="M${X(0)} ${X(i)}H${X(n-1)}M${X(i)} ${X(0)}V${X(n-1)}" stroke="#3b2a1a" stroke-width="${i===0||i===n-1?.4:.22}" fill="none"/>`;
  const sp={9:[2,4,6],13:[3,6,9],15:[3,7,11],19:[3,9,15]}[n]||[];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(n===9&&(i===1)!==(j===1))continue;s+=`<circle cx="${X(sp[j])}" cy="${X(sp[i])}" r="${S*.1}" fill="#3b2a1a"/>`}
  for(let p=0;p<n*n;p++){const v=o.get(p),x=X(p%n),y=X(p/n|0),mk=o.marks&&o.marks.get(p);
    if(v){s+=`<g data-pc="${p}"><image href="img/p/st_${v===1?'b':'w'}.png" x="${x-S*.5}" y="${y-S*.5}" width="${S}" height="${S}"/>`;
      if(p===o.last)s+=`<circle cx="${x}" cy="${y}" r="${S*.15}" fill="${v===1?'#fff':'#111'}" opacity=".9"/>`;
      const nn=o.nums&&o.nums.get(p);if(nn)s+=`<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="${S*(nn>99?.36:.46)}" font-weight="700" fill="${v===1?'#fff':'#111'}">${nn}</text>`;
      if(mk==='tb'||mk==='tw')s+=`<rect x="${x-S*.14}" y="${y-S*.14}" width="${S*.28}" height="${S*.28}" fill="${mk==='tb'?'#111':'#fff'}" stroke="#c8281e" stroke-width="${S*.05}"/>`;
      s+='</g>';if(mk==='atari')s+=`<circle cx="${x}" cy="${y}" r="${S*.44}" fill="none" stroke="#ff3b30" stroke-width="${S*.1}"/>`}
    else if(o.ghost&&o.ghost.p===p)s+=`<circle cx="${x}" cy="${y}" r="${S*.46}" fill="url(#g${o.ghost.c===1?'B':'W'})" opacity=".55"/><circle cx="${x}" cy="${y}" r="${S*.48}" fill="none" stroke="#3aa0ff" stroke-width="${S*.07}"/>`;
    else if(mk==='x')s+=`<path d="M${x-S*.2} ${y-S*.2}l${S*.4} ${S*.4}m0 ${-S*.4}l${-S*.4} ${S*.4}" stroke="#c8281e" stroke-width="${S*.09}" stroke-linecap="round"/>`;
    else if(mk==='n1'||mk==='n2'||mk==='n3')s+=`<circle cx="${x}" cy="${y}" r="${S*.4}" fill="${mk==='n1'?'#3aa0ff':'#3aa0ff88'}"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="${S*.5}" font-weight="700" fill="#fff">${mk[1]}</text>`;
    else if(mk==='dim')s+=`<rect x="${x-S*.5}" y="${y-S*.5}" width="${S}" height="${S}" fill="#0003"/>`;
    else if(mk==='cand')s+=`<circle cx="${x}" cy="${y}" r="${S*.36}" fill="#11111166" stroke="#3aa0ff" stroke-width="${S*.08}"/>`;
    else if(mk==='hint')s+=`<circle cx="${x}" cy="${y}" r="${S*.36}" fill="#3aa0ff55" stroke="#3aa0ff" stroke-width="${S*.09}"/>`;
    else if(mk==='tb'||mk==='tw')s+=`<rect x="${x-S*.14}" y="${y-S*.14}" width="${S*.28}" height="${S*.28}" fill="${mk==='tb'?'#111':'#fff'}" opacity=".8"/>`}
  for(let p=0;p<n*n;p++)s+=`<rect data-s="${p}" x="${(p%n)*S}" y="${(p/n|0)*S}" width="${S}" height="${S}" fill="transparent"/>`;
  return s+'</svg>'}

/* 차례제 게임 공용 진행기 */
function TurnGame(R,ctx,opts,resume){
  let seq=0,an=null,ov=null,clk=null,tickT=0,states,moves,sel=-1,selMoves=[],hint=null,thinking=false,over=null,rv=null,timer=0,dead=false,counted=false,puz=null;
  const net=opts.net||null,ai=opts.mode==='ai',isPuz=opts.mode==='puz',vs=ai||!!net;let human=net?net.side:opts.side|0;
  const oppName=()=>net?net.name:'상대방';
  const cur=()=>states[states.length-1];
  const myTurn=()=>!(vs||isPuz)||R.turn(cur())===human;
  const sname=(st,s)=>R.sideName?R.sideName(st,s):R.sides[s];
  const who=s=>vs?(s===human?'나':oppName()):sname(cur(),s);
  /* 대국 시계 */
  function clkNew(){const tc=isPuz?null:parseTC(opts.tc);clk=tc?{tc,left:[tc.main||tc.per,tc.main||tc.per],n:[tc.n||0,tc.n||0],byo:[!tc.main&&!!tc.b,!tc.main&&!!tc.b],t0:Date.now()}:null}
  const clkOn=()=>!!clk&&!over&&!(R.noClock&&R.noClock(cur()));
  function clkLeft(pid){let L=clk.left[pid];if(clkOn()&&R.turn(cur())===pid)L-=Date.now()-clk.t0;return L}
  function clkCheck(){if(!clkOn())return;const pid=R.turn(cur()),tc=clk.tc;let L=clkLeft(pid);
    while(L<=0){if(tc.b&&!clk.byo[pid]){clk.byo[pid]=true;clk.t0+=clk.left[pid];clk.left[pid]=tc.per;L=clkLeft(pid);continue}
      if(tc.b&&clk.n[pid]>1){clk.n[pid]--;clk.t0+=tc.per;clk.left[pid]=tc.per;L=clkLeft(pid);continue}
      clk.n[pid]=0;clk.left[pid]=0;return timeUp(pid)}
    showClk()}
  function clkSpend(pid){clkCheck();if(over)return;const tc=clk.tc,el=Date.now()-clk.t0;
    if(tc.f)clk.left[pid]+=tc.inc-el;else if(clk.byo[pid])clk.left[pid]=tc.per;else clk.left[pid]-=el;clk.t0=Date.now()}
  function showClk(){if(!clk||typeof document==='undefined')return;const run=clkOn()?R.turn(cur()):-1;
    for(const e of document.querySelectorAll('.clk[data-pid]')){const p=+e.dataset.pid,L=clkLeft(p);
      if(!e.firstChild||e.firstChild.className!=='hg')e.innerHTML='<i class="hg"></i><span class="tt"></span>';
      e.lastChild.textContent=clk.byo[p]?`초읽기 ${Math.max(0,Math.ceil(L/1000))}초 ×${clk.n[p]}`:fmtT(L)+(clk.tc.b?` +${clk.tc.per/1000}초×${clk.n[p]}`:'');
      e.className='clk'+(p===run?' run':'')+(p===run&&L<10000?' low':'')}}
  function finish(o){if(over)return;over=o;seq++;thinking=false;clearTimeout(timer);
    if(vs&&!counted){counted=true;const k=over.w===human?'w':over.w<0?'d':'l';addStat(R.id,k);
      if(net){if(!o.remote)net.end({w:o.w,why:o.why||o.text});
        if(typeof Online!=='undefined'&&Online.on)Online.record(R.id,k==='w'?1:k==='l'?0:.5,net.rate).then(r=>{if(!dead)ctx.help(`<span>${rankName(R.id,r.before)} → <b>${rankName(R.id,r.after)}</b></span>`)})}}
    persist();Sfx.play('end');draw()}
  function timeUp(pid){const o=R.flag?R.flag(cur(),pid):null;finish(o||{w:1-pid,text:`시간 초과 — ${who(1-pid)} 승리`})}
  function init(){clearTimeout(timer);seq++;
    if(isPuz){const L=R.puzzles;opts.pi=Store.get('puz-'+R.id,0)%L.length;puz=L[opts.pi];states=[R.fromPuzzle(puz)];human=R.turn(states[0])}
    else states=[R.init(opts)];
    moves=[];over=null;rv=null;sel=-1;selMoves=[];hint=null;thinking=false;counted=false;an=null;ov=null}
  function persist(){if(!isPuz&&!net)Store.set('save-'+R.id,{opts,moves,counted,clk:clk&&{left:clk.left,n:clk.n,byo:clk.byo}})}
  const sc=s=>`<small class="sidec">· ${sname(cur(),s).replace(/\(.*\)/,'')}</small>`;
  const nm=s=>vs?(s===human?'나'+sc(s):net?`${net.name} <small>${typeof rankName==='function'?rankName(R.id,net.rate):''}</small>`+sc(s):'상대방'+sc(s)):isPuz?(s===human?'나':'상대방')+sc(s):sname(cur(),s);
  function draw(){if(dead)return;
    const st=rv!=null?states[rv]:cur(),k=rv!=null?rv:moves.length,live=rv==null;
    const targets=new Map();if(live)for(const m of selMoves)targets.set(m.t,m);
    const bot=(vs||isPuz)?human:0;
    ctx.boardEl.innerHTML=R.render({st,sel:live?sel:-1,targets,last:k>0?moves[k-1]:null,hint:live?hint:(an&&!an.busy?an.best[k]:null),overlay:live?ov:null,step:k,flip:!!R.flips&&bot===1,help:opts.help!==0,over:!!over&&live,opts});ctx.boardEl.classList.toggle('tilt',(R.id==='chess'||R.id==='janggi')&&opts.view!=='top');Anim.rehide();
    const ck=p=>clk?`<b class="clk" data-pid="${p}"></b>`:'';
    ctx.info(`<span class="who">${nm(1-bot)}</span>`+R.info(st,1-bot)+ck(1-bot),`<span class="who">${nm(bot)}</span>`+R.info(st,bot)+ck(bot));
    let t,c='';
    if(over){t=over.text;c='over'}
    else if(thinking)t=net?'상대 차례':'상대방이 생각 중…';
    else{const s=R.turn(st);t=isPuz?`${sname(st,s).replace(/\(.*\)/,'')} 차례 · ${puz.t} (${opts.pi+1}/${R.puzzles.length})`:vs?(s===human?'내 차례':(net?'상대 차례':'상대방 차례')):sname(st,s)+' 차례';
      if(R.phaseText){const ph=R.phaseText(st);if(ph)t=ph+' · '+t}
      const a=R.alert&&R.alert(st);if(a){t=a+' '+t;c='check'}}
    ctx.status(t,c);
    ctx.buttons({undo:!net&&!clk&&!thinking&&moves.length>0&&!(isPuz&&over),hint:!net&&!clk&&!thinking&&!over&&myTurn()&&!(R.noClock&&R.noClock(cur()))});
    const du=[];if(!isPuz&&!over&&moves.length){
      if(!ai||!thinking||net)du.push({label:'기권',go:resign});
      if(R.canOffer&&R.canOffer(cur())&&myTurn()&&!thinking)du.push({label:'무승부 제안',go:offer});
      const cl=R.claim&&myTurn()&&!thinking&&R.claim(cur(),states);if(cl)du.push({label:'무승부 청구',go:()=>finish({w:-1,text:cl+' — 무승부'})})}
    if(ctx.duel)ctx.duel(du);showClk();
    ctx.extras(isPuz?[]:(R.extras||[]).filter(x=>!over&&x.ok(cur())&&!(net&&x.run)).map(x=>({label:x.label,on:!thinking&&myTurn(),go:()=>x.run?x.run(cur(),{help:ctx.help,overlay(m){ov=m;draw()}}):commit(x.move(cur()))})));
    ctx.review(over&&!isPuz&&moves.length?{i:k,n:moves.length,can:!!R.evalPos,an:!an?'none':an.busy?'busy':'done',wr:an&&an.wr[k]!=null?an.wr[k]:null,wrs:an&&!an.busy?an.wr:null,q:an?an.q:null,acc:an?an.acc:null,bar:R.bar,names:[nm(0),nm(1)]}:null);
    ctx.newLabel(isPuz?(over?'다음 문제':'처음부터'):net?'새 대국':'새 게임')}
  function commit(m,rem){
    const st=cur(),txt=R.moveText(st,m),mover=R.turn(st);
    if(clk){if(R.noClock&&R.noClock(st))clk.t0=Date.now();else{clkSpend(mover);if(over)return;if(rem&&net.human&&rem.left>0)clk.left[mover]=rem.left}}
    if(net&&!rem)net.send(m,clk?clk.left[mover]:0);
    const ns0=R.apply(st,m),pre=Anim.before(R,st,ns0,m);
    states.push(ns0);moves.push(m);sel=-1;selMoves=[];hint=null;an=null;ov=null;
    over=R.verdict(cur(),states);ctx.help(txt);Sfx.play(over?'end':m.cap||cur().capd?'cap':'move');
    let land=0;const animNow=()=>{const bt=(vs||isPuz)?human:0;land=Anim.after(R,st,cur(),m,pre,mover,document.getElementById(mover===bt?'infoBot':'infoTop'))};
    if(!isPuz)setTimeout(()=>setTimeout(()=>{if(dead)return;
      const ns=cur(),cnt=s=>Array.isArray(s.b)?s.b.filter(Boolean).length:0;
      if(R.kind!=='place'&&m.t!=null&&cnt(ns)<cnt(st)){Fx.at(m.t,'fx_hit');Fx.at(m.t,'fx_break')}
      if(ns.capL&&ns.capL.length)for(const q of ns.capL)Fx.at(q,'fx_break');
      const w=R.fxWord&&R.fxWord(st,ns,over);if(w)Fx.word(w,over?1300:900);
      if(over&&!R.fxWordOnly)Fx.word(over.w<0?'fx_draw':(vs?(over.w===human?'fx_win':'fx_lose'):'fx_win'),1600)},land),30);
    if(isPuz){
      if(over&&over.w===human){over={w:human,text:'정답!'};Store.set('puz-'+R.id,opts.pi+1)}
      else if(over||(mover===human&&(moves.length+1)/2>=puz.n)){over=null;ctx.help('다시 생각해 보세요.');thinking=true;draw();animNow();timer=setTimeout(()=>{init();draw()},1000);return}}
    else{if(over&&ai&&!counted){counted=true;addStat(R.id,over.w===human?'w':over.w<0?'d':'l')}persist()}
    draw();animNow();if(over)return;
    if(R.auto&&(!net||myTurn())){const tk=seq,p=R.auto(cur(),opts);if(p){Promise.resolve(p).then(a=>{if(!dead&&tk===seq&&a)commit(a)});return}}
    if(!myTurn())(net?netTurn:aiTurn)()}
  /* 온라인 상대의 수 기다리기 */
  function netTurn(){thinking=true;draw();const tk=seq;net.next(cur(),opts,states).then(r=>{if(dead||tk!==seq||over)return;thinking=false;
      if(r.resign)return finish({w:human,text:`${oppName()} 기권 — 승리`,why:'기권'});commit(r.m,r)})}
  /* 기권·무승부 */
  function resign(){const s=vs?human:R.turn(cur());ctx.ask(`${vs?'':who(s)+' — '}기권할까요?`,'기권',()=>finish({w:1-s,text:`${who(s)} 기권 — ${who(1-s)} 승리`,why:'기권'}))}
  function offer(){const s=R.turn(cur());
    if(net){if(net.human){net.offer();ctx.help('무승부를 제안했어요.')}else{ctx.help('상대가 생각 중…');const tk=seq;net.wantDraw(cur()).then(ok=>{if(dead||tk!==seq||over)return;if(ok)finish({w:-1,text:'합의 무승부',why:'합의 무승부'});else{ctx.help('상대가 무승부 제안을 거절했어요.');draw()}})}return}
    if(!ai){ctx.ask(`${who(s)}이(가) 무승부를 제안했어요. ${who(1-s)}, 받을까요?`,'받기',()=>finish({w:-1,text:'합의 무승부'}));return}
    ctx.help('상대방이 생각 중…');const tk=seq;Promise.resolve(R.evalPos?R.evalPos(cur()):null).then(e=>{if(dead||tk!==seq)return;
      const ac=R.colorOf?R.colorOf(cur(),1-human):1-human,aiWin=e?(ac===0?e.wr:1-e.wr):1;
      if(e&&aiWin<=.55)finish({w:-1,text:'합의 무승부'});else{ctx.help('상대방이 무승부 제안을 거절했어요.');draw()}})}
  function aiTurn(){thinking=true;draw();const tk=seq;timer=setTimeout(async()=>{
      const st=cur(),cl=R.claim&&!isPuz&&R.claim(st,states);
      if(cl&&R.evalPos){const e=await R.evalPos(st);if(dead||tk!==seq)return;if(e){const w=(R.color||R.turn)(st)===0?e.wr:1-e.wr;if(w<.5)return finish({w:-1,text:cl+' — 무승부'})}}
      const m=await R.ai(st,isPuz?9:opts.level,opts);if(dead||tk!==seq)return;const wt=Anim.until-Date.now();if(m&&wt>0){await new Promise(r=>setTimeout(r,wt));if(dead||tk!==seq)return}thinking=false;if(m)commit(m);else draw()},280)}
  function click(s){
    if(over||thinking||rv!=null||!myTurn())return;const st=cur();
    if(R.clickMove){const cm=R.clickMove(st,s);if(cm){if(cm.why){ctx.help(cm.why);return}commit(cm);return}}
    if(R.kind==='place'){
      const why=R.canPlace(st,s);if(why){sel=-1;ctx.help(why);draw();return}
      if(R.twoTap(st)&&sel!==s){sel=s;ctx.help((R.preview&&opts.help!==0&&R.preview(st,s))||'한 번 더 누르면 놓아요.');draw();return}
      commit({p:s});return}
    if(sel>=0){const ms=selMoves.filter(m=>m.t===s);
      if(ms.length>1){ctx.choose(R.choiceTitle,ms.map(m=>R.choice(st,m)),i=>commit(ms[i]));return}
      if(ms.length===1){commit(ms[0]);return}}
    if(R.owner(st,s)===R.turn(st)&&s!==sel){sel=s;selMoves=R.legal(st).filter(m=>m.f===s);
      if(opts.help!==0&&R.unsafe)for(const m of selMoves)m.bad=R.unsafe(st,m);
      const why=selMoves.length?'':(R.stuckWhy?R.stuckWhy(st,s):'갈 곳이 없어요.');ctx.help(opts.desc===0?(why?`<span><b>${why}</b></span>`:''):R.pieceHelp(st,s,opts)+(why?` — <b>${why}</b>`:''))}
    else{sel=-1;selMoves=[]}
    draw()}
  function undo(){if(thinking||!moves.length)return;const back=()=>{states.pop();moves.pop()};back();
    if((ai||isPuz)&&!myTurn()&&moves.length)back();
    over=null;rv=null;sel=-1;selMoves=[];hint=null;an=null;ov=null;ctx.help('한 수 물렀어요.');persist();draw();if(!myTurn())aiTurn()}
  function doHint(){if(thinking||over||!myTurn())return;ctx.help('추천 수를 찾는 중…');thinking=true;draw();
    const tk=seq,st=cur();timer=setTimeout(()=>Promise.resolve(R.hint&&!isPuz?R.hint(st,opts):R.ai(st,9,opts)).then(m=>{if(dead||tk!==seq)return;thinking=false;hint=m;sel=-1;selMoves=[];ctx.help(m?(m.note||'추천: '+R.moveText(st,m)):'추천할 수가 없어요.');draw()}),40)}
  function restart(){if(net){if(ctx.again)ctx.again();return}if(!isPuz)Store.del('save-'+R.id);init();clkNew();ctx.help(isPuz?'정답 수를 찾으세요.':R.intro);draw();if(!myTurn())aiTurn()}
  function review(d){if(!over)return;let i=rv==null?moves.length:rv;i=d==='first'?0:d==='last'?moves.length:d&&d.to!=null?d.to:Math.max(0,Math.min(moves.length,i+d));rv=i===moves.length?null:i;
    if(an&&!an.busy&&i>0){const q=an.q[i-1],b=an.best[i-1];ctx.help(`<span>${i}수 · <b class="q q${q}">${QNAME[q]}</b>${q>1&&b?' · 더 좋은 수: '+R.moveText(states[i-1],b):''}</span>`)}
    draw()}
  /* 복기 분석: 장면마다 엔진으로 승률을 재고, 수마다 승률을 얼마나 잃었는지로 등급을 매긴다 */
  async function analyze(){if(!over||!R.evalPos||(an&&an.busy))return;const tk=seq,A=an={wr:[],best:[],q:[],acc:null,busy:true};draw();
    for(let i=0;i<states.length;i++){let e=null;
      if(i===states.length-1&&over)e={wr:over.w<0?.5:over.w===0?1:0,best:null};
      else{try{e=await R.evalPos(states[i])}catch(_){}}
      if(dead||tk!==seq||an!==A)return;
      if(!e){if(i===0){an=null;ctx.help('분석 엔진을 불러오지 못했어요.');draw();return}e={wr:A.wr[i-1],best:null}}
      A.wr[i]=e.wr;A.best[i]=e.best;ctx.help(`분석 중… ${i+1} / ${states.length}`)}
    const sum=[0,0],cnt=[0,0];
    for(let i=0;i<moves.length;i++){const s=(R.color||R.turn)(states[i]),a=s===0?A.wr[i]:1-A.wr[i],b=s===0?A.wr[i+1]:1-A.wr[i+1],loss=Math.max(0,a-b);
      A.q[i]=sameMove(moves[i],A.best[i])?0:loss<=.02?1:loss<=.05?2:loss<=.1?3:loss<=.2?4:5;sum[s]+=1-loss;cnt[s]++}
    A.acc=[0,1].map(s=>cnt[s]?Math.round(sum[s]/cnt[s]*100):null);A.busy=false;ctx.help('분석이 끝났어요. 그래프를 누르면 그 장면으로 가요.');draw()}
  ctx.onClick=click;
  if(resume&&!isPuz){opts=resume.opts;human=opts.side|0;states=[R.init(opts)];moves=[];for(const m of resume.moves){states.push(R.apply(cur(),m));moves.push(m)}counted=!!resume.counted;over=R.verdict(cur(),states);
    clkNew();if(clk&&resume.clk){clk.left=resume.clk.left;clk.n=resume.clk.n;clk.byo=resume.clk.byo;clk.t0=Date.now()}}
  else{init();clkNew()}
  tickT=setInterval(()=>{if(!dead)clkCheck()},200);
  if(net&&net.bind)net.bind(R);
  if(net)net.listen({end:res=>{if(over||dead)return;finish({w:res.w,remote:true,text:`${res.why||'대국 종료'} — ${res.w<0?'무승부':res.w===human?'승리':'패배'}`})},
    offer:()=>{if(over)return;ctx.ask(`${oppName()}이(가) 무승부를 제안했어요. 받을까요?`,'받기',()=>finish({w:-1,text:'합의 무승부',why:'합의 무승부'}))}});
  ctx.help(net?`<span>${oppName()}와(과) 대국 — 내 쪽: ${sname(cur(),human)}</span>`:isPuz?'정답 수를 찾으세요.':R.intro);draw();if(!over&&!myTurn())(net?netTurn:aiTurn)();
  return{undo,hint:doHint,restart,review,analyze,destroy(){if(net&&!over&&!dead)finish({w:1-human,text:'기권',why:'기권'});dead=true;clearTimeout(timer);clearInterval(tickT);if(net)net.close()},inProgress:()=>moves.length>0&&!over&&!isPuz}}

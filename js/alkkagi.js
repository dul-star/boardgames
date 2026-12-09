'use strict';
const AR=4.6,ADEC=55,AVMAX=120,AREST=.92;
function akStep(S,dt){let moving=false;
  for(const s of S){if(s.out)continue;const sp=Math.hypot(s.vx,s.vy);if(!sp)continue;const ns=sp-ADEC*dt;
    if(ns<1)s.vx=s.vy=0;else{const k=ns/sp;s.vx*=k;s.vy*=k;s.x+=s.vx*dt;s.y+=s.vy*dt;moving=true}}
  for(let i=0;i<S.length;i++){const a=S[i];if(a.out)continue;
    for(let j=i+1;j<S.length;j++){const b=S[j];if(b.out)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=2*AR||!d)continue;
      const nx=dx/d,ny=dy/d,rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny,ov=(2*AR-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;
      if(rv>0){const J=(1+AREST)/2*rv;a.vx-=J*nx;a.vy-=J*ny;b.vx+=J*nx;b.vy+=J*ny;moving=true}}}
  for(const s of S)if(!s.out&&(s.x<0||s.x>100||s.y<0||s.y>100)){s.out=true;s.vx=s.vy=0}
  return moving}
function akSim(S,i,vx,vy){const T=S.map(s=>({...s}));T[i].vx=vx;T[i].vy=vy;let n=0;while(akStep(T,1/60)&&n++<600);return T}
function akEval(T,me){let v=0;for(const s of T){const mine=s.c===me;if(s.out)v+=mine?-12:10;else v+=(mine?1:-1)*Math.min(s.x,s.y,100-s.x,100-s.y,20)*.08}return v}
/* 단계마다 살펴보는 슛 후보 수만 다르고, 조준은 흔들지 않는다 */
const AKL=[[1,[0],[.7]],[2,[0],[.7]],[3,[0],[.5,.8]],[5,[0],[.5,.8]],[8,[0,-.04,.04],[.5,.8]],[12,[0,-.04,.04],[.45,.7,1]],
  [20,[0,-.04,.04],[.45,.7,1]],[30,[0,-.05,-.025,.025,.05],[.45,.7,1]],[45,[0,-.05,-.025,.025,.05],[.35,.55,.75,1]],[999,[0,-.06,-.03,.03,.06],[.35,.55,.75,1]]];
function akAI(S,me,lv){const[K,das,ps]=AKL[lv]||AKL[9],pairs=[];
  S.forEach((a,i)=>{if(a.out||a.c!==me)return;S.forEach((b,j)=>{if(!b.out&&b.c!==me)pairs.push({i,j,d:Math.hypot(b.x-a.x,b.y-a.y)})})});
  pairs.sort((x,y)=>x.d-y.d);let best=null,bv=-1e9;
  for(const{i,j}of pairs.slice(0,K)){const a0=Math.atan2(S[j].y-S[i].y,S[j].x-S[i].x);
    for(const da of das)for(const p of ps){const v0=AVMAX*Math.sqrt(p),a=a0+da,v=akEval(akSim(S,i,Math.cos(a)*v0,Math.sin(a)*v0),me);if(v>bv){bv=v;best={i,a,v0}}}}
  return{i:best.i,vx:Math.cos(best.a)*best.v0,vy:Math.sin(best.a)*best.v0}}
/* 돌 그림(바둑돌과 같은 입체 그림) */
const AKIMG=typeof Image!=='undefined'?[Object.assign(new Image(),{src:'img/p/st_b.png'}),Object.assign(new Image(),{src:'img/p/st_w.png'})]:[{},{}];
Games.alkkagi={id:'alkkagi',noOnline:true,name:'알까기',desc:'돌을 튕겨 상대 돌을 밀어내는 게임',sides:['흑(선)','백'],aspect:'1',
  options:[{k:'cnt',label:'돌 개수',ch:[[5,'5개'],[7,'7개']],def:5}],
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#d9b46a"/><circle cx="12" cy="28" r="6" fill="#111"/><circle cx="27" cy="13" r="6" fill="#fff"/><path d="M16 24l6-6" stroke="#3aa0ff" stroke-width="2" stroke-dasharray="2 2"/></svg>',
  rules:'<li>번갈아 자기 돌 하나를 튕겨요. 흑이 먼저예요.</li><li>금색 테두리가 있는 돌이 지금 튕길 수 있는 돌이에요.</li><li>돌을 누른 채 뒤로 당겼다 놓으면 반대쪽으로 나가요. 화살표가 방향과 거리를 미리 보여 줘요.</li><li>판 밖으로 나간 돌은 사라져요. 내 돌이 나가도 사라져요.</li><li>상대 돌을 모두 밀어내면 이겨요.</li>',
  start(ctx,opts,resume){
    const cv=document.createElement('canvas');cv.className='ak';ctx.boardEl.innerHTML='';ctx.boardEl.appendChild(cv);const g=cv.getContext('2d');
    if(resume)opts=resume.opts;
    const ai=opts.mode==='ai',human=opts.side|0,flip=ai&&human===1,sides=['흑','백'];
    let S,turn,phase,snaps,over=null,counted=false,drag=null,hintShot=null,raf=0,timer=0,dead=false,last=0,acc=0;
    const cp=()=>S.map(s=>({...s})),cnt=c=>S.filter(s=>!s.out&&s.c===c).length,mine=()=>!ai||turn===human;
    function layout(){const A=[];for(const c of[0,1]){for(const x of[18,34,50,66,82])A.push({x,y:c?20:80,vx:0,vy:0,c,out:false});
        if(opts.cnt===7)for(const x of[34,66])A.push({x,y:c?8:92,vx:0,vy:0,c,out:false})}return A}
    function save(){Store.set('save-alkkagi',{opts,S,turn,counted})}
    function init(){cancelAnimationFrame(raf);clearTimeout(timer);S=layout();turn=0;phase='aim';over=null;counted=false;drag=null;hintShot=null;snaps=[{S:cp(),turn}];ctx.help('내 돌을 뒤로 당겼다 놓으면 튕겨요.');ui();draw();if(!mine())aiGo()}
    function ui(){if(dead)return;const bot=ai?human:0,nm=s=>ai?(s===human?'나':'컴퓨터'):sides[s],row=s=>`<span class="who">${nm(s)}</span><i class="st ${s?'w':'b'}"></i>남은 돌 ${cnt(s)}`;
      ctx.info(row(1-bot),row(bot));
      ctx.status(over?over.text:ai?(turn===human?'내 차례':'컴퓨터 차례'):sides[turn]+' 차례',over?'over':'');
      ctx.buttons({undo:(phase==='aim'||!!over)&&snaps.length>1,hint:phase==='aim'&&!over&&mine()});
      ctx.extras([]);ctx.review(null);ctx.newLabel('새 게임')}
    const T=(x,y)=>flip?[100-x,100-y]:[x,y];
    function arrow(u,s,vx,vy,colr){const sp=Math.hypot(vx,vy),len=sp*sp/(2*ADEC),[x,y]=T(s.x,s.y),k=flip?-1:1,dx=vx/sp*k,dy=vy/sp*k,ex=x+dx*len,ey=y+dy*len;
      g.strokeStyle=colr;g.fillStyle=colr;g.lineWidth=1.1*u;g.setLineDash([2.2*u,1.8*u]);g.beginPath();g.moveTo(x*u,y*u);g.lineTo(ex*u,ey*u);g.stroke();g.setLineDash([]);
      g.beginPath();g.moveTo(ex*u,ey*u);g.lineTo((ex-dx*4-dy*2.2)*u,(ey-dy*4+dx*2.2)*u);g.lineTo((ex-dx*4+dy*2.2)*u,(ey-dy*4-dx*2.2)*u);g.fill()}
    function shotOf(){const s=S[drag.i],dx=s.x-drag.x,dy=s.y-drag.y,len=Math.hypot(dx,dy),p=Math.min(1,len/38);if(p<.07)return null;const v=AVMAX*Math.sqrt(p);return{i:drag.i,vx:dx/len*v,vy:dy/len*v}}
    function draw(){if(dead)return;const W=cv.clientWidth,dpr=window.devicePixelRatio||1;if(!W)return;
      if(cv.width!==Math.round(W*dpr)){cv.width=cv.height=Math.round(W*dpr)}const u=cv.width/100;
      g.fillStyle='#d9b46a';g.fillRect(0,0,cv.width,cv.height);g.strokeStyle='#3b2a1a55';g.lineWidth=.25*u;
      for(let i=1;i<10;i++){g.beginPath();g.moveTo(i*10*u,5*u);g.lineTo(i*10*u,95*u);g.moveTo(5*u,i*10*u);g.lineTo(95*u,i*10*u);g.stroke()}
      g.strokeStyle='#3b2a1a';g.lineWidth=.6*u;g.strokeRect(5*u,5*u,90*u,90*u);
      for(const s of S){if(s.out)continue;const[x,y]=T(s.x,s.y),gr=g.createRadialGradient((x-1.5)*u,(y-1.7)*u,.5*u,x*u,y*u,AR*u);
        if(s.c){gr.addColorStop(0,'#fff');gr.addColorStop(.7,'#ebe8e1');gr.addColorStop(1,'#b9b3a7')}else{gr.addColorStop(0,'#6a6a6a');gr.addColorStop(.5,'#1c1c1c');gr.addColorStop(1,'#000')}
        g.fillStyle='#0004';g.beginPath();g.arc((x+.5)*u,(y+.8)*u,AR*u,0,7);g.fill();
        const im=AKIMG[s.c?1:0];if(im.complete&&im.naturalWidth)g.drawImage(im,(x-AR*1.09)*u,(y-AR*1.09)*u,AR*2.18*u,AR*2.18*u);else{g.fillStyle=gr;g.beginPath();g.arc(x*u,y*u,AR*u,0,7);g.fill()}
        if(phase==='aim'&&!over&&s.c===turn&&mine()){g.strokeStyle='#f2c14e';g.lineWidth=.7*u;g.beginPath();g.arc(x*u,y*u,(AR+.5)*u,0,7);g.stroke()}}
      if(drag){const sh=shotOf(),s=S[drag.i],[x,y]=T(s.x,s.y),[px,py]=T(drag.x,drag.y);g.strokeStyle='#fff8';g.lineWidth=.5*u;g.beginPath();g.moveTo(x*u,y*u);g.lineTo(px*u,py*u);g.stroke();if(sh)arrow(u,s,sh.vx,sh.vy,'#c8281e')}
      if(hintShot&&phase==='aim')arrow(u,S[hintShot.i],hintShot.vx,hintShot.vy,'#3aa0ff')}
    function shoot(sh){Sfx.play('shot');hintShot=null;drag=null;S[sh.i].vx=sh.vx;S[sh.i].vy=sh.vy;phase='move';ui();last=0;acc=0;raf=requestAnimationFrame(loop)}
    function loop(ts){if(dead)return;const dt=last?Math.min(.05,(ts-last)/1000):1/60;last=ts;acc+=dt;let mv=true;while(acc>=1/120&&mv){mv=akStep(S,1/120);acc-=1/120}
      draw();if(mv)raf=requestAnimationFrame(loop);else endTurn()}
    function endTurn(){const a=cnt(0),b=cnt(1);
      if(!a||!b){const w=a?0:b?1:-1;over={w,text:w<0?'무승부':ai?(w===human?'승리! 상대 돌을 모두 밀어냈어요':'패배 — 내 돌이 모두 나갔어요'):sides[w]+' 승리'};phase='over';Fx.word(w<0?'fx_draw':ai?(w===human?'fx_win':'fx_lose'):'fx_win',1600);
        if(ai&&!counted){counted=true;addStat('alkkagi',w===human?'w':w<0?'d':'l')}Store.del('save-alkkagi');snaps.push({S:cp(),turn});ui();draw();return}
      turn=1-turn;phase='aim';snaps.push({S:cp(),turn});save();ui();draw();if(!mine())aiGo()}
    function aiGo(){phase='ai';ui();timer=setTimeout(()=>{if(!dead)shoot(akAI(S,turn,opts.level))},650)}
    function pos(e){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;return flip?{x:100-x,y:100-y}:{x,y}}
    cv.addEventListener('pointerdown',e=>{if(phase!=='aim'||over||!mine())return;const p=pos(e);let bi=-1,bd=AR*2.4;
      S.forEach((s,i)=>{if(s.out||s.c!==turn)return;const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<bd){bd=d;bi=i}});
      if(bi<0)return;drag={i:bi,x:p.x,y:p.y};try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();draw()});
    cv.addEventListener('pointermove',e=>{if(!drag)return;const p=pos(e);drag.x=p.x;drag.y=p.y;draw()});
    const up=()=>{if(!drag)return;const sh=shotOf();drag=null;if(sh)shoot(sh);else draw()};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;draw()});
    const ro=new ResizeObserver(()=>draw());ro.observe(cv);
    if(resume&&resume.S){S=resume.S;turn=resume.turn;counted=!!resume.counted;phase='aim';snaps=[{S:cp(),turn}];ctx.help('내 돌을 뒤로 당겼다 놓으면 튕겨요.');ui();draw();if(!mine())aiGo()}
    else init();
    return{
      undo(){if(!(phase==='aim'||over)||snaps.length<2)return;snaps.pop();while(ai&&snaps.length>1&&snaps[snaps.length-1].turn!==human)snaps.pop();
        const t=snaps[snaps.length-1];S=t.S.map(s=>({...s}));turn=t.turn;over=null;phase='aim';hintShot=null;ctx.help('한 수 물렀어요.');save();ui();draw();if(!mine())aiGo()},
      hint(){if(phase!=='aim'||over||!mine())return;hintShot=akAI(S,turn,9);ctx.help('파란 화살표가 추천하는 방향이에요.');draw()},
      restart(){Store.del('save-alkkagi');init()},review(){},
      destroy(){dead=true;cancelAnimationFrame(raf);clearTimeout(timer);ro.disconnect()},
      inProgress:()=>snaps.length>1&&!over}}};

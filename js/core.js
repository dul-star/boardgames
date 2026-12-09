'use strict';
const Games={};
const Store={
  get(k,d){try{const v=localStorage.getItem('bg5-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('bg5-'+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem('bg5-'+k)}catch(e){}}};
const LEVELS=['입문','초급','중급','상급','고수'];
function addStat(id,k){const s=Store.get('stats',{});s[id]=s[id]||{w:0,l:0,d:0};s[id][k]++;Store.set('stats',s)}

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
    if(v){s+=`<circle cx="${x}" cy="${y}" r="${S*.46}" fill="url(#g${v===1?'B':'W'})"/>`;
      if(p===o.last)s+=`<circle cx="${x}" cy="${y}" r="${S*.15}" fill="${v===1?'#fff':'#111'}" opacity=".9"/>`;
      if(mk==='atari')s+=`<circle cx="${x}" cy="${y}" r="${S*.44}" fill="none" stroke="#ff3b30" stroke-width="${S*.1}"/>`}
    else if(o.ghost&&o.ghost.p===p)s+=`<circle cx="${x}" cy="${y}" r="${S*.46}" fill="url(#g${o.ghost.c===1?'B':'W'})" opacity=".55"/><circle cx="${x}" cy="${y}" r="${S*.48}" fill="none" stroke="#3aa0ff" stroke-width="${S*.07}"/>`;
    else if(mk==='x')s+=`<path d="M${x-S*.2} ${y-S*.2}l${S*.4} ${S*.4}m0 ${-S*.4}l${-S*.4} ${S*.4}" stroke="#c8281e" stroke-width="${S*.09}" stroke-linecap="round"/>`;
    else if(mk==='hint')s+=`<circle cx="${x}" cy="${y}" r="${S*.36}" fill="#3aa0ff55" stroke="#3aa0ff" stroke-width="${S*.09}"/>`;
    else if(mk==='tb'||mk==='tw')s+=`<rect x="${x-S*.14}" y="${y-S*.14}" width="${S*.28}" height="${S*.28}" fill="${mk==='tb'?'#111':'#fff'}" opacity=".8"/>`}
  for(let p=0;p<n*n;p++)s+=`<rect data-s="${p}" x="${(p%n)*S}" y="${(p/n|0)*S}" width="${S}" height="${S}" fill="transparent"/>`;
  return s+'</svg>'}

/* 차례제 게임 공용 진행기 */
function TurnGame(R,ctx,opts,resume){
  let seq=0,states,moves,sel=-1,selMoves=[],hint=null,thinking=false,over=null,rv=null,timer=0,dead=false,counted=false,puz=null,human=opts.side|0;
  const ai=opts.mode==='ai',isPuz=opts.mode==='puz';
  const cur=()=>states[states.length-1];
  const myTurn=()=>!(ai||isPuz)||R.turn(cur())===human;
  function init(){clearTimeout(timer);seq++;
    if(isPuz){const L=R.puzzles;opts.pi=Store.get('puz-'+R.id,0)%L.length;puz=L[opts.pi];states=[R.fromPuzzle(puz)];human=R.turn(states[0])}
    else states=[R.init(opts)];
    moves=[];over=null;rv=null;sel=-1;selMoves=[];hint=null;thinking=false;counted=false}
  function persist(){if(!isPuz)Store.set('save-'+R.id,{opts,moves,counted})}
  const nm=s=>ai?(s===human?'나':'컴퓨터'):isPuz?(s===human?'나':'상대'):R.sides[s];
  function draw(){if(dead)return;
    const st=rv!=null?states[rv]:cur(),k=rv!=null?rv:moves.length,live=rv==null;
    const targets=new Map();if(live)for(const m of selMoves)targets.set(m.t,m);
    const bot=(ai||isPuz)?human:0;
    ctx.boardEl.innerHTML=R.render({st,sel:live?sel:-1,targets,last:k>0?moves[k-1]:null,hint:live?hint:null,flip:!!R.flips&&bot===1,help:opts.help!==0,over:!!over&&live,opts});
    ctx.info(`<span class="who">${nm(1-bot)}</span>`+R.info(st,1-bot),`<span class="who">${nm(bot)}</span>`+R.info(st,bot));
    let t,c='';
    if(over){t=over.text;c='over'}
    else if(thinking)t='컴퓨터가 생각 중…';
    else{const s=R.turn(st);t=isPuz?`${puz.t} (${opts.pi+1}/${R.puzzles.length})`:ai?(s===human?'내 차례':'컴퓨터 차례'):R.sides[s]+' 차례';
      const a=R.alert&&R.alert(st);if(a){t=a+' '+t;c='check'}}
    ctx.status(t,c);
    ctx.buttons({undo:!thinking&&moves.length>0&&!(isPuz&&over),hint:!thinking&&!over&&myTurn()});
    ctx.extras(isPuz?[]:(R.extras||[]).map(x=>({label:x.label,on:!thinking&&!over&&myTurn()&&x.ok(cur()),go:()=>commit(x.move(cur()))})));
    ctx.review(over&&!isPuz&&moves.length?{i:k,n:moves.length}:null);
    ctx.newLabel(isPuz?(over?'다음 문제':'처음부터'):'새 게임')}
  function commit(m){
    const st=cur(),txt=R.moveText(st,m),mover=R.turn(st);
    states.push(R.apply(st,m));moves.push(m);sel=-1;selMoves=[];hint=null;
    over=R.verdict(cur(),states);ctx.help(txt);
    if(isPuz){
      if(over&&over.w===human){over={w:human,text:'정답!'};Store.set('puz-'+R.id,opts.pi+1)}
      else if(over||(mover===human&&(moves.length+1)/2>=puz.n)){over=null;ctx.help('다시 생각해 보세요.');thinking=true;draw();timer=setTimeout(()=>{init();draw()},1000);return}}
    else{if(over&&ai&&!counted){counted=true;addStat(R.id,over.w===human?'w':over.w<0?'d':'l')}persist()}
    draw();if(!over&&!myTurn())aiTurn()}
  function aiTurn(){thinking=true;draw();const tk=seq;timer=setTimeout(()=>Promise.resolve(R.ai(cur(),isPuz?4:opts.level,opts)).then(m=>{if(dead||tk!==seq)return;thinking=false;if(m)commit(m);else draw()}),280)}
  function click(s){
    if(over||thinking||rv!=null||!myTurn())return;const st=cur();
    if(R.kind==='place'){
      const why=R.canPlace(st,s);if(why){sel=-1;ctx.help(why);draw();return}
      if(R.twoTap(st)&&sel!==s){sel=s;ctx.help((R.preview&&opts.help!==0&&R.preview(st,s))||'한 번 더 누르면 놓아요.');draw();return}
      commit({p:s});return}
    if(sel>=0){const ms=selMoves.filter(m=>m.t===s);
      if(ms.length>1){ctx.choose(R.choiceTitle,ms.map(m=>R.choice(st,m)),i=>commit(ms[i]));return}
      if(ms.length===1){commit(ms[0]);return}}
    if(R.owner(st,s)===R.turn(st)&&s!==sel){sel=s;selMoves=R.legal(st).filter(m=>m.f===s);
      if(opts.help!==0&&R.unsafe)for(const m of selMoves)m.bad=R.unsafe(st,m);
      ctx.help(R.pieceHelp(st,s,opts)+(selMoves.length?'':' — 지금은 갈 곳이 없어요.'))}
    else{sel=-1;selMoves=[]}
    draw()}
  function undo(){if(thinking||!moves.length)return;const back=()=>{states.pop();moves.pop()};back();
    if((ai||isPuz)&&!myTurn()&&moves.length)back();
    over=null;rv=null;sel=-1;selMoves=[];hint=null;ctx.help('한 수 물렀어요.');persist();draw();if(!myTurn())aiTurn()}
  function doHint(){if(thinking||over||!myTurn())return;ctx.help('추천 수를 찾는 중…');thinking=true;draw();
    const tk=seq,st=cur();timer=setTimeout(()=>Promise.resolve(R.ai(st,isPuz?4:3,opts)).then(m=>{if(dead||tk!==seq)return;thinking=false;hint=m;sel=-1;selMoves=[];ctx.help(m?'추천: '+R.moveText(st,m):'추천할 수가 없어요.');draw()}),40)}
  function restart(){if(!isPuz)Store.del('save-'+R.id);init();ctx.help(R.intro);draw();if(!myTurn())aiTurn()}
  function review(d){if(!over)return;let i=rv==null?moves.length:rv;i=d==='first'?0:d==='last'?moves.length:Math.max(0,Math.min(moves.length,i+d));rv=i===moves.length?null:i;draw()}
  ctx.onClick=click;
  if(resume&&!isPuz){opts=resume.opts;human=opts.side|0;states=[R.init(opts)];moves=[];for(const m of resume.moves){states.push(R.apply(cur(),m));moves.push(m)}counted=!!resume.counted;over=R.verdict(cur(),states)}
  else init();
  ctx.help(R.intro);draw();if(!over&&!myTurn())aiTurn();
  return{undo,hint:doHint,restart,review,destroy(){dead=true;clearTimeout(timer)},inProgress:()=>moves.length>0&&!over&&!isPuz}}

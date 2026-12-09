'use strict';
const BKC={},KOMI=6.5;
function bkN(n){if(BKC[n])return BKC[n];const nb=[],dg=[];
  for(let p=0;p<n*n;p++){const r=p/n|0,c=p%n,a=[],d=[];
    if(r>0)a.push(p-n);if(r<n-1)a.push(p+n);if(c>0)a.push(p-1);if(c<n-1)a.push(p+1);
    if(r>0&&c>0)d.push(p-n-1);if(r>0&&c<n-1)d.push(p-n+1);if(r<n-1&&c>0)d.push(p+n-1);if(r<n-1&&c<n-1)d.push(p+n+1);
    nb.push(a);dg.push(d)}
  return BKC[n]={nb,dg}}
function bkGroup(b,p,nb){const c=b[p],stones=[p],seen=new Set([p]),libs=new Set();
  for(let i=0;i<stones.length;i++)for(const q of nb[stones[i]]){const v=b[q];if(v===0)libs.add(q);else if(v===c&&!seen.has(q)){seen.add(q);stones.push(q)}}
  return{stones,libs}}
function bkPlay(st,p){if(st.b[p]||p===st.ko)return null;const{nb}=bkN(st.n),b=st.b.slice(),c=st.turn,o=3-c;b[p]=c;const cap=[];
  for(const q of nb[p])if(b[q]===o){const g=bkGroup(b,q,nb);if(!g.libs.size)for(const s of g.stones){b[s]=0;cap.push(s)}}
  const g=bkGroup(b,p,nb);if(!g.libs.size)return null;
  const caps=st.caps.slice();caps[c]+=cap.length;
  return{n:st.n,b,turn:o,ko:cap.length===1&&g.stones.length===1&&g.libs.size===1?cap[0]:-1,caps,pass:0,last:p,mv:st.mv+1,capd:cap.length,capL:cap}}
const bkPass=st=>({n:st.n,b:st.b,turn:3-st.turn,ko:-1,caps:st.caps,pass:st.pass+1,last:-1,mv:st.mv+1,capd:0});
function bkScore(b,n){const{nb}=bkN(n),N=n*n,s=[0,0,0],terr=new Int8Array(N),size=new Int16Array(N),seen=new Uint8Array(N);
  for(let p=0;p<N;p++){if(b[p]){s[b[p]]++;continue}if(seen[p])continue;const reg=[p];seen[p]=1;let mask=0;
    for(let i=0;i<reg.length;i++)for(const q of nb[reg[i]]){if(b[q])mask|=b[q];else if(!seen[q]){seen[q]=1;reg.push(q)}}
    const own=mask===1||mask===2?mask:0;if(own)s[own]+=reg.length;for(const q of reg){terr[q]=own;size[q]=reg.length}}
  return{s,terr,size}}
function bkEye(b,p,c,n){const{nb,dg}=bkN(n);for(const q of nb[p])if(b[q]!==c)return false;let bad=0;for(const q of dg[p])if(b[q]===3-c)bad++;return nb[p].length<4?bad===0:bad<2}
function bkHeur(st,noise){const n=st.n,N=n*n,b=st.b,c=st.turn,o=3-c,{nb}=bkN(n),out=[],sc=bkScore(b,n),open=st.mv<N/5;
  for(let p=0;p<N;p++){if(b[p]||p===st.ko||bkEye(b,p,c,n))continue;const ns=bkPlay(st,p);if(!ns)continue;
    const g=bkGroup(ns.b,p,nb),L=g.libs.size,k=ns.capd;let s=0,tact=false,near=0,contact=0;
    if(k){s+=30+10*k;tact=true}
    if(L===1&&!k)s-=40+4*g.stones.length;
    for(const q of nb[p]){
      if(b[q]===c){near++;const og=bkGroup(b,q,nb);if(og.libs.size===1&&L>=2){s+=25+6*og.stones.length;tact=true}}
      else if(b[q]===o){contact++;if(ns.b[q]===o){const eg=bkGroup(ns.b,q,nb);if(eg.libs.size===1&&L>=2){s+=14+4*eg.stones.length;tact=true}else if(eg.libs.size===2)s+=3}}}
    s+=contact*2+near;
    const r=p/n|0,cc=p%n,d=Math.min(r,cc,n-1-r,n-1-cc);
    if(!tact){if(d===0)s-=10;else if(d===1)s-=3;else if(open&&d<=3)s+=5}
    if(st.last>=0){const dd=Math.max(Math.abs((st.last/n|0)-r),Math.abs(st.last%n-cc));if(dd<=2)s+=5-dd}
    if(!tact){const t=sc.terr[p];if(t===c&&sc.size[p]<=Math.max(6,N/8))s-=25;else if(t===o&&sc.size[p]<=6)s-=30}
    if(open&&!near&&!contact)s+=3;
    out.push({p,s:s+Math.random()*noise})}
  out.sort((x,y)=>y.s-x.s);return out}
/* 엔진이 없을 때의 대역: 규칙 기반, 무작위 없음 */
function bkAI(st){const n=st.n,me=st.turn,sc=bkScore(st.b,n).s,diff=(sc[1]-sc[2]-KOMI)*(me===1?1:-1);
  if(st.pass===1&&diff>0)return{pass:true};
  const good=bkHeur(st,0).filter(x=>x.s>-8);return good.length?{p:good[0].p}:{pass:true}}
/* 카타고 연결 (중급 이상과 힌트에 사용) */
const KG={w:null,fail:false,seq:0,pend:new Map()};
function kgFail(){KG.fail=true;for(const f of KG.pend.values())f(null);KG.pend.clear()}
function kgStart(){if(KG.w||KG.fail)return;try{KG.w=new Worker('js/kgworker.js')}catch(e){kgFail();return}
  KG.w.onmessage=e=>{const d=e.data;if(d.ready===false){kgFail();return}if(d.id){const f=KG.pend.get(d.id);KG.pend.delete(d.id);if(f)f(d.r)}};
  KG.w.onerror=kgFail}
function kgAsk(q){kgStart();return new Promise(res=>{if(KG.fail)return res(null);const id=++KG.seq;KG.pend.set(id,res);KG.w.postMessage({id,q})})}
/* 1단계는 직접 만든 규칙 기반 컴퓨터, 2~10단계는 카타고(방문 수 2~160).
   어느 단계든 찾은 수 가운데 가장 좋은 수를 두고, 일부러 실수하지 않는다. 경계는 맞대결로 정했다. */
const BKV=[2,4,8,14,24,40,64,100,160];
function bkSmart(st,lv){if(lv<1||KG.fail||typeof Worker==='undefined')return bkAI(st);
  return kgAsk({size:19,komi:KOMI,rules:'korean',moves:st.h,visits:BKV[lv-1]||160,maxTime:10,continue:false}).then(r=>{
    if(!r||r.error||!r.moveInfos||!r.moveInfos.length)return bkAI(st);
    return bkParse(st,r.moveInfos.slice().sort((a,b)=>a.order-b.order)[0].move)||bkAI(st)})}
const bkName=p=>'ABCDEFGHJKLMNOPQRST'[p%19]+(19-(p/19|0));
function bkParse(st,mv){if(mv==='pass')return{pass:true};const p=(19-parseInt(mv.slice(1)))*19+'ABCDEFGHJKLMNOPQRST'.indexOf(mv[0]);return p>=0&&p<361&&bkPlay(st,p)?{p}:null}
function bkEvalPos(st){if(KG.fail)return null;return kgAsk({size:19,komi:KOMI,rules:'korean',moves:st.h,visits:6,continue:false}).then(r=>{if(!r||r.error||!r.rootInfo)return null;
  const ms=(r.moveInfos||[]).slice().sort((a,b)=>a.order-b.order);return{wr:r.rootInfo.winrate,best:ms.length?bkParse(st,ms[0].move):null}})}
/* 힌트: 추천 수 세 곳과 승률 */
function bkHint(st){if(KG.fail)return bkAI(st,2);return kgAsk({size:19,komi:KOMI,rules:'korean',moves:st.h,visits:16,continue:false}).then(r=>{if(!r||r.error||!r.moveInfos||!r.moveInfos.length)return bkAI(st,2);
  const ms=r.moveInfos.slice().sort((a,b)=>a.order-b.order).slice(0,3),me=st.turn===1,alts=[];
  for(const x of ms){const m=bkParse(st,x.move);if(m)alts.push({m,wr:Math.round((me?x.winrate:1-x.winrate)*100)})}
  if(!alts.length)return bkAI(st,2);const m=Object.assign({},alts[0].m);m.alts=alts.filter(a=>!a.m.pass).map(a=>a.m.p);
  m.note='추천: '+alts.map((a,i)=>'①②③'[i]+' '+(a.m.pass?'한 수 쉼':bkName(a.m.p))+' '+a.wr+'%').join(' · ');return m})}
/* 형세판단: 누구 땅이 될지와 집 차이 */
/* 한국기원 계가: 집(빈 곳) + 따낸 돌 + 판 위의 죽은 돌, 백은 덤 6.5 */
function bkKorean(st,dead){const n=st.n,b=st.b.slice(),caps=[0,st.caps[1],st.caps[2]];
  for(const p of dead||[])if(b[p]){caps[3-b[p]]++;b[p]=0}
  const{nb}=bkN(n),N=n*n,terr=new Int8Array(N),t=[0,0,0],seen=new Uint8Array(N);
  for(let p=0;p<N;p++){if(b[p]||seen[p])continue;const reg=[p];seen[p]=1;let mask=0;
    for(let i=0;i<reg.length;i++)for(const q of nb[reg[i]]){if(b[q])mask|=b[q];else if(!seen[q]){seen[q]=1;reg.push(q)}}
    if(mask===1||mask===2){t[mask]+=reg.length;for(const q of reg)terr[q]=mask}}
  return{terr,t,caps,B:t[1]+caps[1],W:t[2]+caps[2]+KOMI}}
/* 죽은 돌: 카타고 소유 판단으로 상대 쪽이 확실한 돌 */
function bkDead(st){if(KG.fail)return Promise.resolve({dead:[]});
  return kgAsk({size:19,komi:KOMI,rules:'korean',moves:st.h,visits:64,ownership:true,continue:false}).then(r=>{const d=[];
    if(r&&r.ownership)r.ownership.forEach((v,p)=>{const c=st.b[p];if((c===1&&v<-.6)||(c===2&&v>.6))d.push(p)});return{dead:d}})}
function bkToggle(st,p){const{nb}=bkN(st.n),g=bkGroup(st.b,p,nb),set=new Set(st.dead),on=!set.has(p);for(const q of g.stones)on?set.add(q):set.delete(q);return[...set]}
function bkJudge(st,api){api.help('형세를 보는 중…');kgAsk({size:19,komi:KOMI,rules:'korean',moves:st.h,visits:8,ownership:true,continue:false}).then(r=>{if(!r||r.error||!r.ownership){api.help('형세판단 엔진을 불러오지 못했어요.');return}
  const mk=new Map();r.ownership.forEach((v,p)=>{const o=v>.5?1:v<-.5?2:0;if(o&&st.b[p]!==o)mk.set(p,o===1?'tb':'tw')});
  const lead=r.rootInfo.scoreLead,wr=Math.round(r.rootInfo.winrate*100);
  api.overlay(mk);api.help(`<span>${lead>=0?'흑':'백'}이 약 <b>${Math.abs(lead).toFixed(1)}집</b> 앞서요 · 흑 승률 ${wr}%</span>`)})}
{
const nm=c=>c===1?'흑':'백';
const R={id:'baduk',kind:'place',sides:['흑','백'],intro:'번갈아 돌을 놓아 집을 더 많이 지으면 이겨요.',
  init:()=>{const n=19;return{n,b:Array(n*n).fill(0),turn:1,ko:-1,caps:[0,0,0],pass:0,last:-1,mv:0,capd:0,h:[]}},turn:st=>st.turn-1,
  twoTap:()=>true,
  canPlace(st,p){if(st.b[p])return'이미 돌이 있어요.';if(p===st.ko)return'패예요. 다른 곳에 한 수 둔 뒤에 둘 수 있어요.';return bkPlay(st,p)?null:'놓자마자 잡히는 자리라 둘 수 없어요.'},
  preview(st,p){const ns=bkPlay(st,p);if(!ns||ns.capd)return null;return bkGroup(ns.b,p,bkN(st.n).nb).libs.size===1?'여기 놓으면 바로 잡힐 수 있어요(단수). 한 번 더 누르면 놓아요.':null},
  apply(st,m){
    if(m.dead){const ns={...st,phase:'count',dead:m.dead};return ns}
    if(m.tog!=null)return{...st,dead:bkToggle(st,m.tog)};
    if(m.done)return{...st,phase:'end'};
    if(m.resume)return{...st,phase:null,dead:null,pass:0};
    const ns=m.pass?bkPass(st):bkPlay(st,m.p);ns.phase=null;ns.h=st.h.concat([[st.turn===1?'B':'W',m.pass?-1:m.p%19,m.pass?-1:m.p/19|0]]);return ns},
  verdict(st){if(st.phase!=='end')return null;const k=bkKorean(st,st.dead);return{w:k.B>k.W?0:1,text:`흑 ${k.B}집 : 백 ${k.W}집 — ${k.B>k.W?'흑':'백'} ${Math.abs(k.B-k.W)}집 승`}},
  /* 연속 두 번 쉬면 계가: 엔진이 죽은 돌을 표시 → 눌러서 고치기 → 확정 */
  auto:st=>st.pass>=2&&!st.phase?bkDead(st):null,
  noClock:st=>st.pass>=2,
  phaseText:st=>st.phase==='count'?'계가 — 죽은 돌을 눌러 고친 뒤 확정':st.pass>=2&&!st.phase?'계가 준비 중':'',
  clickMove:(st,p)=>st.phase==='count'?(st.b[p]?{tog:p}:{why:'죽은 돌을 눌러 표시하거나 풀어요.'}):st.pass>=2?{why:'계가 준비 중이에요.'}:null,
  canOffer:()=>false,
  ai:(st,lv)=>st.phase==='count'?{done:true}:st.pass>=2?null:bkSmart(st,lv),evalPos:bkEvalPos,hint:bkHint,bar:['#1b130e','#f5f0e6'],
  extras:[{label:'형세',ok:st=>st.pass<2,run:bkJudge},{label:'한 수 쉼',ok:st=>st.pass<2,move:()=>({pass:true})},{label:'계가 확정',ok:st=>st.phase==='count',move:()=>({done:true})},{label:'이어 두기',ok:st=>st.phase==='count',move:()=>({resume:true})}],
  render(v){const st=v.st,n=st.n,{nb}=bkN(n),marks=new Map();
    if(st.phase){const k=bkKorean(st,st.dead);for(let p=0;p<n*n;p++)if(k.terr[p])marks.set(p,k.terr[p]===1?'tb':'tw');for(const p of st.dead||[])marks.set(p,st.b[p]===1?'tw':'tb')}
    else if(v.help){const seen=new Set();for(let p=0;p<n*n;p++){if(!st.b[p]||seen.has(p))continue;const g=bkGroup(st.b,p,nb);for(const s of g.stones){seen.add(s);if(g.libs.size===1)marks.set(s,'atari')}}
      if(st.ko>=0)marks.set(st.ko,'x')}
    if(v.overlay)for(const[p,t]of v.overlay)marks.set(p,t);
    if(v.hint&&v.hint.alts)v.hint.alts.forEach((p,i)=>marks.set(p,'n'+(i+1)));else if(v.hint&&!v.hint.pass)marks.set(v.hint.p,'hint');
    let nums=null;if(v.opts.num){nums=new Map();st.h.forEach(([c,x,y],i)=>{if(x>=0)nums.set(y*19+x,i+1)})}
    return stoneBoardSVG(n,{get:p=>st.b[p],last:nums?-1:st.last,nums,marks,ghost:v.sel>=0?{p:v.sel,c:st.turn}:null})},
  info:(st,side)=>`<i class="st ${side?'w':'b'}"></i>따낸 돌 ${st.caps[side+1]}`,
  moveText(st,m){if(m.dead)return'<span>계가 — 죽은 돌을 표시했어요.</span>';if(m.tog!=null)return'<span>죽은 돌 수정</span>';if(m.done)return'<span>계가 확정</span>';if(m.resume)return'<span>계가 취소, 이어 두기</span>';
    if(m.pass)return`<span>${nm(st.turn)}이 한 수 쉬었어요.${st.pass?'':' 둘 다 쉬면 집을 세요.'}</span>`;
    const ns=bkPlay(st,m.p),{nb}=bkN(st.n);let t='';
    if(ns.capd)t=` — 돌 ${ns.capd}개를 따냈어요.`;
    else if(nb[m.p].some(q=>ns.b[q]===3-st.turn&&bkGroup(ns.b,q,nb).libs.size===1))t=' — 단수! 한 수 더 두면 따낼 수 있어요.';
    return`<i class="st ${st.turn===2?'w':'b'}"></i><span>${nm(st.turn)} 착수${t}</span>`}};
Games.baduk={id:'baduk',name:'바둑',desc:'돌로 집을 짓는 게임',sides:['흑(선)','백'],hasHelp:true,aspect:'1',
  options:[{k:'tc',label:'시간',ch:[['b:600:30:3','10분+30초×3'],['b:1200:30:3','20분+30초×3'],['b:3600:60:5','1시간+1분×5'],['none','없음']],def:'b:1200:30:3'},{k:'num',label:'수순 번호',ch:[[0,'끔'],[1,'켬']],def:0}],
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#dcb35c"/><path d="M10 4v32M20 4v32M30 4v32M4 10h32M4 20h32M4 30h32" stroke="#3b2a1a" stroke-width=".8"/><circle cx="20" cy="20" r="4.6" fill="#111"/><circle cx="30" cy="20" r="4.6" fill="#fff"/><circle cx="20" cy="10" r="4.6" fill="#fff"/><circle cx="10" cy="30" r="4.6" fill="#111"/></svg>',
  rules:'<li>흑이 먼저, 번갈아 선이 만나는 곳에 돌을 놓아요.</li><li>상대 돌의 사방을 모두 막으면 따낼 수 있어요. 빨간 테두리는 한 수만 더 두면 잡히는 돌(단수)이에요.</li><li>놓자마자 잡히는 자리, 방금 따낸 자리를 바로 되따내는 자리(패)는 둘 수 없어요.</li><li>한국기원 규칙을 따라요. 둘 다 연달아 "한 수 쉼"을 누르면 계가해요. 죽은 돌이 표시되면 눌러서 고친 뒤 "계가 확정"을 누르세요. 의견이 다르면 "이어 두기"로 다시 둘 수 있어요.</li><li>점수는 집(둘러싼 빈 곳) + 따낸 돌 + 죽은 돌이에요. 백은 덤 6.5집을 받아요.</li><li>시간을 다 쓰면 초읽기(예: 30초 3회)로 넘어가고, 초읽기를 모두 쓰면 시간패예요. 시간 제한이 있는 대국에서는 무르기와 힌트를 쓸 수 없어요.</li><li>끝내기 전에 죽은 돌은 직접 따내 주세요.</li>',
  start:(ctx,o,r)=>(o.mode!=='pvp'&&kgStart(),TurnGame(R,ctx,o,r&&r.opts.size&&r.opts.size!==19?null:r))};
}

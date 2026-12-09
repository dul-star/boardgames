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
  return{n:st.n,b,turn:o,ko:cap.length===1&&g.stones.length===1&&g.libs.size===1?cap[0]:-1,caps,pass:0,last:p,mv:st.mv+1,capd:cap.length}}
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
const MK=new Int32Array(361),STK=new Int16Array(400);let MGEN=0;
function mcNoLib(b,p,nb){const c=b[p];MGEN++;let sp=0;STK[sp++]=p;MK[p]=MGEN;
  while(sp){const a=nb[STK[--sp]];for(let i=0;i<a.length;i++){const q=a[i],v=b[q];if(v===0)return false;if(v===c&&MK[q]!==MGEN){MK[q]=MGEN;STK[sp++]=q}}}
  return true}
function mcRemove(b,p,nb){const c=b[p];let sp=0,k=1;STK[sp++]=p;b[p]=0;
  while(sp){const a=nb[STK[--sp]];for(let i=0;i<a.length;i++){const q=a[i];if(b[q]===c){b[q]=0;k++;STK[sp++]=q}}}
  return k}
function mcPlayout(b,n,turn,ko){const N=n*n,{nb,dg}=bkN(n);let c=turn,passes=0;
  for(let t=0;t<N*3&&passes<2;t++){const o=3-c,st=(Math.random()*N)|0;let done=false;
    for(let k=0;k<N;k++){let p=st+k;if(p>=N)p-=N;if(b[p]||p===ko)continue;const a=nb[p];
      let eye=true;for(let i=0;i<a.length;i++)if(b[a[i]]!==c){eye=false;break}
      if(eye){const d=dg[p];let bad=0;for(let i=0;i<d.length;i++)if(b[d[i]]===o)bad++;if(a.length<4?bad===0:bad<2)continue}
      b[p]=c;let cap=0,cp=-1;for(let i=0;i<a.length;i++){const q=a[i];if(b[q]===o&&mcNoLib(b,q,nb)){cap+=mcRemove(b,q,nb);cp=q}}
      if(!cap&&mcNoLib(b,p,nb)){b[p]=0;continue}
      ko=cap===1?cp:-1;done=true;break}
    if(done)passes=0;else{passes++;ko=-1}
    c=o}
  let d=-KOMI;for(let p=0;p<N;p++){const v=b[p];if(v===1)d++;else if(v===2)d--;else{const a=nb[p];let m=0;for(let i=0;i<a.length;i++)m|=b[a[i]];if(m===1)d++;else if(m===2)d--}}
  return d>0?1:2}
function bkMC(st,top,ms){const n=st.n,me=st.turn,buf=new Int8Array(n*n),end=Date.now()+ms;let tot=0;
  const ch=top.map(x=>{const ns=bkPlay(st,x.p);return{p:x.p,b:Int8Array.from(ns.b),ko:ns.ko,w:0,v:0,pr:x.s}});
  const mx=Math.max(...ch.map(c=>c.pr)),mn=Math.min(...ch.map(c=>c.pr));
  while(Date.now()<end)for(let it=0;it<8;it++){let bc=ch[0],bu=-1;
    for(const c of ch){const u=c.v?c.w/c.v+Math.sqrt(1.2*Math.log(tot+1)/c.v)+.3*(c.pr-mn)/(mx-mn+1e-9)/Math.sqrt(c.v):1e9;if(u>bu){bu=u;bc=c}}
    buf.set(bc.b);if(mcPlayout(buf,n,3-me,bc.ko)===me)bc.w++;bc.v++;tot++}
  let b=ch[0];for(const c of ch)if(c.v>b.v)b=c;return b.p}
function bkAI(st,lv){const n=st.n,me=st.turn,sc=bkScore(st.b,n).s,diff=(sc[1]-sc[2]-KOMI)*(me===1?1:-1);
  if(st.pass===1&&diff>0)return{pass:true};
  const good=bkHeur(st,[30,14,5,2,2][lv]).filter(x=>x.s>-8);if(!good.length)return{pass:true};
  if(lv>=3&&n<19&&good.length>1){const K=n===9?(lv===4?14:10):8,ms=n===9?(lv===4?1500:600):(lv===4?1800:900);return{p:bkMC(st,good.slice(0,K),ms)}}
  return{p:good[0].p}}
/* 카타고 연결 (중급 이상과 힌트에 사용) */
const KG={w:null,fail:false,seq:0,pend:new Map()};
function kgFail(){KG.fail=true;for(const f of KG.pend.values())f(null);KG.pend.clear()}
function kgStart(){if(KG.w||KG.fail)return;try{KG.w=new Worker('js/kgworker.js')}catch(e){kgFail();return}
  KG.w.onmessage=e=>{const d=e.data;if(d.ready===false){kgFail();return}if(d.id){const f=KG.pend.get(d.id);KG.pend.delete(d.id);if(f)f(d.r)}};
  KG.w.onerror=kgFail}
function kgAsk(q){kgStart();return new Promise(res=>{if(KG.fail)return res(null);const id=++KG.seq;KG.pend.set(id,res);KG.w.postMessage({id,q})})}
function bkSmart(st,lv){if(lv<2||KG.fail||typeof Worker==='undefined')return bkAI(st,lv);
  const q={size:19,komi:KOMI,rules:'chinese',moves:st.h,visits:[0,0,4,12,40][lv],maxTime:[0,0,3,5,8][lv],continue:false};
  if(lv===2){q.rootPolicyTemperature=1.6;q.wideRootNoise=.1}
  return kgAsk(q).then(r=>{if(!r||r.error||!r.moveInfos||!r.moveInfos.length)return bkAI(st,2);
    const ms=r.moveInfos.slice().sort((a,b)=>a.order-b.order);let m=ms[0];
    if(lv===2&&ms.length>1&&Math.random()<.5)m=ms[1+(Math.random()*Math.min(2,ms.length-1)|0)];
    if(m.move==='pass')return{pass:true};
    const p=(19-parseInt(m.move.slice(1)))*19+'ABCDEFGHJKLMNOPQRST'.indexOf(m.move[0]);
    return p>=0&&p<361&&bkPlay(st,p)?{p}:bkAI(st,2)})}
const bkName=p=>'ABCDEFGHJKLMNOPQRST'[p%19]+(19-(p/19|0));
function bkParse(st,mv){if(mv==='pass')return{pass:true};const p=(19-parseInt(mv.slice(1)))*19+'ABCDEFGHJKLMNOPQRST'.indexOf(mv[0]);return p>=0&&p<361&&bkPlay(st,p)?{p}:null}
function bkEvalPos(st){if(KG.fail)return null;return kgAsk({size:19,komi:KOMI,rules:'chinese',moves:st.h,visits:6,continue:false}).then(r=>{if(!r||r.error||!r.rootInfo)return null;
  const ms=(r.moveInfos||[]).slice().sort((a,b)=>a.order-b.order);return{wr:r.rootInfo.winrate,best:ms.length?bkParse(st,ms[0].move):null}})}
/* 힌트: 추천 수 세 곳과 승률 */
function bkHint(st){if(KG.fail)return bkAI(st,2);return kgAsk({size:19,komi:KOMI,rules:'chinese',moves:st.h,visits:16,continue:false}).then(r=>{if(!r||r.error||!r.moveInfos||!r.moveInfos.length)return bkAI(st,2);
  const ms=r.moveInfos.slice().sort((a,b)=>a.order-b.order).slice(0,3),me=st.turn===1,alts=[];
  for(const x of ms){const m=bkParse(st,x.move);if(m)alts.push({m,wr:Math.round((me?x.winrate:1-x.winrate)*100)})}
  if(!alts.length)return bkAI(st,2);const m=Object.assign({},alts[0].m);m.alts=alts.filter(a=>!a.m.pass).map(a=>a.m.p);
  m.note='추천: '+alts.map((a,i)=>'①②③'[i]+' '+(a.m.pass?'한 수 쉼':bkName(a.m.p))+' '+a.wr+'%').join(' · ');return m})}
/* 형세판단: 누구 땅이 될지와 집 차이 */
function bkJudge(st,api){api.help('형세를 보는 중…');kgAsk({size:19,komi:KOMI,rules:'chinese',moves:st.h,visits:8,ownership:true,continue:false}).then(r=>{if(!r||r.error||!r.ownership){api.help('형세판단 엔진을 불러오지 못했어요.');return}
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
  apply(st,m){const ns=m.pass?bkPass(st):bkPlay(st,m.p);ns.h=st.h.concat([[st.turn===1?'B':'W',m.pass?-1:m.p%19,m.pass?-1:m.p/19|0]]);return ns},
  verdict(st){if(st.pass<2)return null;const s=bkScore(st.b,st.n).s,w=s[2]+KOMI;return{w:s[1]>w?0:1,text:`흑 ${s[1]} : 백 ${w} — ${s[1]>w?'흑':'백'} 승리`}},
  ai:bkSmart,evalPos:bkEvalPos,hint:bkHint,bar:['#1b130e','#f5f0e6'],
  extras:[{label:'형세',ok:()=>true,run:bkJudge},{label:'한 수 쉼',ok:()=>true,move:()=>({pass:true})}],
  render(v){const st=v.st,n=st.n,{nb}=bkN(n),marks=new Map();
    if(v.over){const t=bkScore(st.b,n).terr;for(let p=0;p<n*n;p++)if(t[p])marks.set(p,t[p]===1?'tb':'tw')}
    else if(v.help){const seen=new Set();for(let p=0;p<n*n;p++){if(!st.b[p]||seen.has(p))continue;const g=bkGroup(st.b,p,nb);for(const s of g.stones){seen.add(s);if(g.libs.size===1)marks.set(s,'atari')}}
      if(st.ko>=0)marks.set(st.ko,'x')}
    if(v.overlay)for(const[p,t]of v.overlay)marks.set(p,t);
    if(v.hint&&v.hint.alts)v.hint.alts.forEach((p,i)=>marks.set(p,'n'+(i+1)));else if(v.hint&&!v.hint.pass)marks.set(v.hint.p,'hint');
    let nums=null;if(v.opts.num){nums=new Map();st.h.forEach(([c,x,y],i)=>{if(x>=0)nums.set(y*19+x,i+1)})}
    return stoneBoardSVG(n,{get:p=>st.b[p],last:nums?-1:st.last,nums,marks,ghost:v.sel>=0?{p:v.sel,c:st.turn}:null})},
  info:(st,side)=>`<i class="st ${side?'w':'b'}"></i>따낸 돌 ${st.caps[side+1]}`,
  moveText(st,m){if(m.pass)return`<span>${nm(st.turn)}이 한 수 쉬었어요.${st.pass?'':' 둘 다 쉬면 집을 세요.'}</span>`;
    const ns=bkPlay(st,m.p),{nb}=bkN(st.n);let t='';
    if(ns.capd)t=` — 돌 ${ns.capd}개를 따냈어요.`;
    else if(nb[m.p].some(q=>ns.b[q]===3-st.turn&&bkGroup(ns.b,q,nb).libs.size===1))t=' — 단수! 한 수 더 두면 따낼 수 있어요.';
    return`<i class="st ${st.turn===2?'w':'b'}"></i><span>${nm(st.turn)} 착수${t}</span>`}};
Games.baduk={id:'baduk',name:'바둑',desc:'돌로 집을 짓는 게임',sides:['흑(선)','백'],hasHelp:true,aspect:'1',
  options:[{k:'num',label:'수순 번호',ch:[[0,'끔'],[1,'켬']],def:0}],
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#dcb35c"/><path d="M10 4v32M20 4v32M30 4v32M4 10h32M4 20h32M4 30h32" stroke="#3b2a1a" stroke-width=".8"/><circle cx="20" cy="20" r="4.6" fill="#111"/><circle cx="30" cy="20" r="4.6" fill="#fff"/><circle cx="20" cy="10" r="4.6" fill="#fff"/><circle cx="10" cy="30" r="4.6" fill="#111"/></svg>',
  rules:'<li>흑이 먼저, 번갈아 선이 만나는 곳에 돌을 놓아요.</li><li>상대 돌의 사방을 모두 막으면 따낼 수 있어요. 빨간 테두리는 한 수만 더 두면 잡히는 돌(단수)이에요.</li><li>놓자마자 잡히는 자리, 방금 따낸 자리를 바로 되따내는 자리(패)는 둘 수 없어요.</li><li>둘 다 "한 수 쉼"을 누르면 끝나고, 돌과 집을 세어 많은 쪽이 이겨요. 백은 덤 6.5를 받아요.</li><li>끝내기 전에 죽은 돌은 직접 따내 주세요.</li>',
  start:(ctx,o,r)=>(o.mode==='ai'&&o.level>=2&&kgStart(),TurnGame(R,ctx,o,r&&r.opts.size&&r.opts.size!==19?null:r))};
}

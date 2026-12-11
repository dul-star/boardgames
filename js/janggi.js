'use strict';
const JRD=[[-1,0],[1,0],[0,-1],[0,1]];
const jPal=(r,c)=>c>=3&&c<=5&&((r>=0&&r<=2)||(r>=7&&r<=9));
function jDiag(r,c){if(!jPal(r,c))return[];const cr=r<=2?1:8;if(r===cr&&c===4)return[[-1,-1],[-1,1],[1,-1],[1,1]];if(r!==cr&&c!==4)return[[cr-r,4-c]];return[]}
const jMine=(p,me)=>(p<'a')===(me===0);
const jIn=(R,C)=>R>=0&&R<=9&&C>=0&&C<=8;
function jInit(form){const b=Array(90).fill(null),f=form||'NEEN',l=f.toLowerCase();
  b[0]=b[8]='r';b[3]=b[5]='a';b[13]='k';b[19]=b[25]='c';for(const c of[0,2,4,6,8])b[27+c]='p';
  b[7]=l[0];b[6]=l[1];b[2]=l[2];b[1]=l[3];
  b[81]=b[89]='R';b[84]=b[86]='A';b[76]='K';b[64]=b[70]='C';for(const c of[0,2,4,6,8])b[54+c]='P';
  b[82]=f[0];b[83]=f[1];b[87]=f[2];b[88]=f[3];
  return{b,turn:0,pass:0,n:0}}
function jGen(st){const b=st.b,me=st.turn,mv=[];
  for(let s=0;s<90;s++){const p=b[s];if(!p||!jMine(p,me))continue;const r=s/9|0,c=s%9,t=p.toUpperCase();
    const add=(R,C)=>{if(!jIn(R,C))return false;const q=b[R*9+C];if(q&&jMine(q,me))return false;mv.push({f:s,t:R*9+C,cap:q||null});return!q};
    if(t==='K'||t==='A'){for(const[dr,dc]of JRD)if(jPal(r+dr,c+dc))add(r+dr,c+dc);for(const[dr,dc]of jDiag(r,c))add(r+dr,c+dc)}
    else if(t==='R'){for(const[dr,dc]of JRD){let R=r+dr,C=c+dc;while(add(R,C)){R+=dr;C+=dc}}
      for(const[dr,dc]of jDiag(r,c))if(add(r+dr,c+dc)&&c!==4)add(r+2*dr,c+2*dc)}
    else if(t==='C'){for(const[dr,dc]of JRD){let R=r+dr,C=c+dc;while(jIn(R,C)&&!b[R*9+C]){R+=dr;C+=dc}
        if(!jIn(R,C)||b[R*9+C].toUpperCase()==='C')continue;R+=dr;C+=dc;
        while(jIn(R,C)){const q=b[R*9+C];if(!q)mv.push({f:s,t:R*9+C,cap:null});else{if(q.toUpperCase()!=='C'&&!jMine(q,me))mv.push({f:s,t:R*9+C,cap:q});break}R+=dr;C+=dc}}
      if(c!==4)for(const[dr,dc]of jDiag(r,c)){const mid=b[(r+dr)*9+c+dc];if(!mid||mid.toUpperCase()==='C')continue;const T=(r+2*dr)*9+c+2*dc,q=b[T];
        if(!q)mv.push({f:s,t:T,cap:null});else if(q.toUpperCase()!=='C'&&!jMine(q,me))mv.push({f:s,t:T,cap:q})}}
    else if(t==='N'){for(const[dr,dc]of JRD){const R=r+dr,C=c+dc;if(!jIn(R,C)||b[R*9+C])continue;if(dr){add(R+dr,C-1);add(R+dr,C+1)}else{add(R-1,C+dc);add(R+1,C+dc)}}}
    else if(t==='E'){for(const[dr,dc]of JRD){const R=r+dr,C=c+dc;if(!jIn(R,C)||b[R*9+C])continue;
        for(const g of[-1,1]){const R2=dr?R+dr:R+g,C2=dr?C+g:C+dc;if(!jIn(R2,C2)||b[R2*9+C2])continue;add(dr?R2+dr:R2+g,dr?C2+g:C2+dc)}}}
    else{const fw=me===0?-1:1;add(r+fw,c);add(r,c-1);add(r,c+1);for(const[dr,dc]of jDiag(r,c))if(dr===fw)add(r+dr,c+dc)}}
  return mv}
function jApply(st,m){if(m.pass)return{b:st.b,turn:1-st.turn,pass:st.pass+1,n:st.n+1};
  const b=st.b.slice();b[m.t]=b[m.f];b[m.f]=null;return{b,turn:1-st.turn,pass:0,n:st.n+1}}
const jKingHit=ms=>ms.some(m=>m.cap&&(m.cap==='K'||m.cap==='k'));
const jCheck=st=>jKingHit(jGen({b:st.b,turn:1-st.turn}));
const jLegal=st=>jGen(st).filter(m=>!jKingHit(jGen(jApply(st,m))));
const JV={K:0,R:1300,C:700,N:500,E:300,A:300,P:200};
function jEval(st){let s=0;const b=st.b;for(let i=0;i<90;i++){const p=b[i];if(!p)continue;const t=p.toUpperCase(),r=i/9|0,c=i%9;let v=JV[t];
    if(t==='P')v+=(p==='P'?6-r:r-3)*8+(4-Math.abs(c-4))*2;else if(t!=='K'&&t!=='A')v+=(4-Math.abs(c-4))*3;
    s+=p<'a'?v:-v}return st.turn===0?s:-s}
let J_DL=Infinity,J_N=0;
function jOrder(ms){for(const m of ms)m.k=m.cap?(m.cap==='K'||m.cap==='k'?1e5:JV[m.cap.toUpperCase()]):0;ms.sort((a,b)=>b.k-a.k)}
function jQ(st,a,b,qd){const ms=jGen(st).filter(m=>m.cap);jOrder(ms);if(ms.length&&ms[0].k>=1e5)return 90000;
  const sp=jEval(st);if(sp>=b)return b;if(sp>a)a=sp;if(qd>3)return a;
  for(const m of ms){const v=-jQ(jApply(st,m),-b,-a,qd+1);if(v>=b)return b;if(v>a)a=v}return a}
function jS(st,d,a,b,ply){if((++J_N&1023)===0&&Date.now()>J_DL)throw 0;
  if(d<=0)return jQ(st,a,b,0);
  const ms=jGen(st);jOrder(ms);if(ms.length&&ms[0].k>=1e5)return 90000-ply;
  for(const m of ms){const v=-jS(jApply(st,m),d-1,-b,-a,ply+1);if(v>=b)return b;if(v>a)a=v}return a}
function jBest(st,maxD,noise,ms,ok){const L=ok?jLegal(st).filter(ok):jLegal(st);if(!L.length)return jCheck(st)?null:{pass:true};jOrder(L);J_DL=Date.now()+ms;let bm=L[0];
  for(let d=1;d<=maxD;d++){try{let bv=-1e9,a=-1e9,cur=null;
      for(const m of L){const raw=-jS(jApply(st,m),d-1,-1e9,noise?1e9:-a,1),v=raw+(noise?Math.random()*noise:0);if(v>bv){bv=v;cur=m}if(raw>a)a=raw}
      bm=cur;if(bv>80000)break}catch(e){break}}
  J_DL=Infinity;return{f:bm.f,t:bm.t,cap:bm.cap}}
function jUnsafe(st,m){const n=jApply(st,m),me=st.turn,p=n.b[m.t],t=p.toUpperCase();if(t==='K')return false;
  let minA=1e9;for(const x of jGen(n))if(x.t===m.t){const a=n.b[x.f].toUpperCase();minA=Math.min(minA,a==='K'?1e6:JV[a])}
  if(minA===1e9)return false;
  const b2=n.b.slice();b2[m.t]=me===0?'p':'P';const def=jGen({b:b2,turn:me}).some(x=>x.t===m.t);
  if(def&&minA===1e6)return false;
  const loss=def?JV[t]-minA:JV[t],gain=m.cap?JV[m.cap.toUpperCase()]:0;return loss>0&&loss>gain}
/* 페어리 스톡피시 연결 (중급 이상과 힌트·퍼즐에 사용) */
const FSF=EngineWorker('js/fsfworker.js');
function jFEN(st){let s='';for(let r=0;r<10;r++){let e=0;for(let c=0;c<9;c++){let p=st.b[r*9+c];if(p){if(e){s+=e;e=0}s+=p==='E'?'B':p==='e'?'b':p}else e++}if(e)s+=e;if(r<9)s+='/'}
  return s+(st.turn===0?' w':' b')+' - - 0 1'}
function jUci(st,u){const m=u&&/^([a-i])(\d+)([a-i])(\d+)$/.exec(u);if(!m)return null;
  const f=(10-+m[2])*9+m[1].charCodeAt(0)-97,t=(10-+m[4])*9+m[3].charCodeAt(0)-97;
  if(f===t)return jCheck(st)?null:{pass:true};
  const L=jLegal(st).find(x=>x.f===f&&x.t===t);return L?{f:L.f,t:L.t,cap:L.cap}:null}
/* 대한장기협회식 규칙 도우미: 점수(한 덤 1.5), 빅장, 같은 장면 반복 금지 */
const JPV={K:0,R:13,C:7,N:5,E:3,A:3,P:2};
const jPts=(st,side)=>{let v=side?1.5:0;for(const p of st.b)if(p&&jMine(p,side))v+=JPV[p.toUpperCase()];return v};
function jFace(b){const K=b.indexOf('K'),k=b.indexOf('k');if(K<0||k<0||K%9!==k%9)return false;for(let q=k+9;q<K;q+=9)if(b[q])return false;return true}
const jKey=st=>st.b.map(p=>p||'.').join('')+st.turn;
const jLow=st=>jPts(st,0)<30&&jPts(st,1)<30;
/* 같은 장면을 세 번째로 만드는 수는 둘 수 없다(양쪽 모두 30점 미만이면 예외로 무승부) */
function jRepBan(st,m){if(!st.keys||jLow(st))return false;const k=jKey(jApply(st,m));let n=0;for(const x of st.keys)if(x===k)n++;return n>=2}
function jApplyR(st,m){const ns=jApply(st,m);ns.keys=(st.keys||[]).concat(jKey(ns));ns.face=jFace(ns.b);ns.bik=!!st.face&&ns.face;return ns}
function jVerdict(st){
  const pts=`초 ${jPts(st,0)} : 한 ${jPts(st,1)}`,byPts=why=>{const w=jPts(st,0)>jPts(st,1)?0:1;return{w,text:`${why} — ${pts}, ${w?'한':'초'} 승리`}};
  if(!jLegal(st).length&&jCheck(st))return{w:1-st.turn,text:`외통! ${st.turn?'초':'한'} 승리`};
  if(st.bik)return byPts('빅장');
  if(st.pass>=2)return byPts('양쪽 모두 쉼');
  if(jLow(st)&&st.keys){const k=jKey(st);let n=0;for(const x of st.keys)if(x===k)n++;if(n>=3)return{w:-1,text:'양쪽 30점 미만, 같은 장면 반복 — 무승부'}}
  if(st.n>=400)return byPts('수 제한');
  return null}
/* 1~4단계는 직접 만든 컴퓨터(1~4수 앞), 5~10단계는 페어리 스톡피시(깊이 5~14).
   어느 단계든 찾은 수 가운데 가장 좋은 수를 두고, 일부러 실수하지 않는다. 경계는 맞대결로 정했다. */
const JD=[5,6,8,10,12,14];
function jSmart(st,lv){const ok=m=>!jRepBan(st,m),own=d=>jBest(st,d,0,1500,ok);if(lv<4)return own(lv+1);if(FSF.fail)return own(4);
  return FSF.ask({fen:jFEN(st),depth:JD[lv-4]||14,ms:3000},20000).then(r=>{const m=r&&jUci(st,r.best);return m&&(m.pass||ok(m))?m:own(4)})}
function jEngineEval(st){if(FSF.fail)return null;return FSF.ask({fen:jFEN(st),ms:120},20000).then(r=>{if(!r||!r.best)return null;let w=.5;if(r.sc)w=r.sc.t==='mate'?(r.sc.v>0?1:0):1/(1+Math.pow(10,-r.sc.v/400));
  return{wr:st.turn===0?w:1-w,best:jUci(st,r.best)}})}
{
const JG={han:{K:'楚',k:'漢',A:'士',R:'車',C:'包',N:'馬',E:'象',P:'卒',p:'兵'},kor:{K:'초',k:'한',A:'사',R:'차',C:'포',N:'마',E:'상',P:'졸',p:'병'}};
const NAME={K:'궁',A:'사',R:'차',C:'포',N:'마',E:'상',P:'졸'};
const HOW={K:'궁성 안에서 선을 따라 한 칸. 잡히면 져요.',A:'궁성 안에서 선을 따라 한 칸.',R:'가로·세로로 원하는 만큼.',C:'말 하나를 뛰어넘어 이동. 포끼리는 못 넘고 못 잡아요.',N:'직진 한 칸 뒤 대각선 한 칸. 길이 막히면 못 가요.',E:'직진 한 칸 뒤 대각선 두 칸. 길이 막히면 못 가요.',P:'앞이나 옆으로 한 칸. 뒤로는 못 가요.'};
const jname=p=>p==='P'?'졸':p==='p'?'병':NAME[p.toUpperCase()];
const key=st=>st.b.map(p=>p||'.').join('')+st.turn;
const R={id:'janggi',kind:'move',flips:true,sides:['초','한'],intro:'말을 누르면 갈 수 있는 자리가 표시돼요.',
  init:o=>{const st=jInit(o.form);st.keys=[jKey(st)];st.face=false;st.bik=false;return st},turn:st=>st.turn,
  owner:(st,s)=>{const p=st.b[s];return p?(p<'a'?0:1):-1},
  legal:st=>jLegal(st).filter(m=>!jRepBan(st,m)),apply:jApplyR,unsafe:jUnsafe,
  alert:st=>jCheck(st)?'장군!':st.face?'빅장!':'',
  verdict:st=>jVerdict(st),
  fxWord:(st,ns,over)=>over&&/외통/.test(over.text)?'fx_wetong':ns.bik||(ns.face&&!st.face)?'fx_bigjang':jCheck(ns)?'fx_janggun':jCheck(st)?'fx_munggun':null,
  motion(st,m){const p=st.b[m.f];if(!p)return null;const t=p.toUpperCase(),dr=(m.t/9|0)-(m.f/9|0),dc=m.t%9-m.f%9,sr=Math.sign(dr),sc=Math.sign(dc);
    if(t==='C')return'jump';
    if(t==='N')return Math.abs(dr)===2?[m.f+sr*9]:[m.f+sc];
    if(t==='E'){const o=Math.abs(dr)===3?sr*9:sc;return[m.f+o,m.f+o+sr*9+sc]}
    return null},
  ai:jSmart,evalPos:jEngineEval,bar:['#1f9a55','#d8402f'],
  extras:[{label:'한 수 쉼',ok:st=>!jCheck(st),move:()=>({pass:true})}],
  render(v){const st=v.st,f=v.flip,g=JG[v.opts.glyph==='kor'?'kor':'han'],X=c=>5+(f?8-c:c)*10,Y=r=>5+(f?9-r:r)*10;
    let s='<svg viewBox="0 0 90 100" class="jb">';
    for(let r=0;r<10;r++)s+=`<path d="M5 ${5+r*10}H85" stroke="#4a3320" stroke-width=".35"/>`;
    for(let c=0;c<9;c++)s+=`<path d="M${5+c*10} 5V95" stroke="#4a3320" stroke-width=".35"/>`;
    s+='<path d="M35 5L55 25M55 5L35 25M35 75L55 95M55 75L35 95" stroke="#4a3320" stroke-width=".35"/>';
    const chk=jCheck(st)?st.b.indexOf(st.turn===0?'K':'k'):-1;
    if(v.last&&!v.last.pass)for(const q of[v.last.f,v.last.t])s+=`<circle cx="${X(q%9)}" cy="${Y(q/9|0)}" r="4.9" fill="#f0e08a" opacity=".75"/>`;
    for(let i=0;i<90;i++){const p=st.b[i],x=X(i%9),y=Y(i/9|0),m=v.targets.get(i);
      if(i===chk)s+=`<circle cx="${x}" cy="${y}" r="5.6" fill="#ff3b30" opacity=".75"/>`;
      if(p){const t=p.toUpperCase(),rad=t==='K'?4.7:(t==='A'||t==='P')?3.3:4.1,colr=p<'a'?'#0f6b3a':'#c0261c';let pts='';
        for(let k=0;k<8;k++){const a=(22.5+45*k)*Math.PI/180;pts+=(x+rad*Math.cos(a)).toFixed(2)+','+(y+rad*Math.sin(a)).toFixed(2)+' '}
        s+=`<g data-pc="${i}">`;if(v.opts.glyph!=='kor'){const z=t==='K'?9:(t==='A'||t==='P')?6.6:8;s+=`<image href="img/p/jg_${p<'a'?'c':'h'}${t}.png" x="${(x-z/2).toFixed(2)}" y="${(y-z/2-.3).toFixed(2)}" width="${z.toFixed(2)}" height="${z.toFixed(2)}" style="filter:drop-shadow(0 .5px .4px #0008)"/>`}else
        s+=`<polygon points="${pts}" fill="#f6e7c6" stroke="${colr}" stroke-width=".55"/><text x="${x}" y="${y}" dy=".36em" text-anchor="middle" font-size="${rad*1.15}" font-weight="700" fill="${colr}">${g[p]||g[t]}</text>`;s+='</g>';
        if(i===v.sel)s+=`<circle cx="${x}" cy="${y}" r="5.2" fill="none" stroke="#f2c14e" stroke-width=".9"/>`}
      if(m)s+=p?`<circle cx="${x}" cy="${y}" r="5.1" fill="none" stroke="${m.bad?'#e0392b':'#1f8f3a'}" stroke-width=".9"/>`:`<circle cx="${x}" cy="${y}" r="1.7" fill="${m.bad?'#e0392b':'#1f8f3a'}" opacity=".85"/>`;
      if(v.hint&&!v.hint.pass&&(i===v.hint.f||i===v.hint.t))s+=`<circle cx="${x}" cy="${y}" r="5.3" fill="none" stroke="#3aa0ff" stroke-width=".9"/>`}
    for(let i=0;i<90;i++)s+=`<rect data-s="${i}" x="${X(i%9)-5}" y="${Y(i/9|0)-5}" width="10" height="10" fill="transparent"/>`;
    return s+'</svg>'},
  info(st,side){let v=side?1.5:0;for(const p of st.b)if(p&&jMine(p,side))v+=JV[p.toUpperCase()]/100;return`<i class="jd ${side?'han':'cho'}"></i>${v}점`},
  moveText(st,m){if(m.pass)return`<span>${st.turn?'한':'초'}이 한 수 쉬었어요.</span>`;const p=st.b[m.f];
    return`<span><b>${st.turn?'한':'초'} ${jname(p)}</b> 이동${m.cap?` — ${jname(m.cap)}을(를) 잡았어요.`:''}</span>`},
  stuckWhy(st,s){if(jCheck(st))return'장군을 막아야 해요';if(jGen(st).some(m=>m.f===s))return'움직이면 궁이 잡혀요';return'길이 막혀 있어요'},
  pieceHelp(st,s){const p=st.b[s];return`<span><b>${jname(p)}</b> ${HOW[p.toUpperCase()]}</span>`},
  get puzzles(){return(typeof PUZ!=='undefined'&&PUZ.janggi)||[]},
  fromPuzzle:p=>{const st={b:[...p.b].map(ch=>ch==='.'?null:ch),turn:p.s,pass:0,n:0};st.keys=[jKey(st)];st.face=jFace(st.b);st.bik=false;return st}};
Games.janggi={id:'janggi',name:'장기',desc:'초와 한이 궁을 겨루는 게임',sides:['초(선)','한'],hasHelp:true,puzzles:true,aspect:'9/10',
  options:[{k:'tc',label:'시간',ch:[['b:300:30:3','5분+30초×3'],['b:600:30:3','10분+30초×3'],['b:1200:40:3','20분+40초×3'],['none','없음']],def:'b:600:30:3'},{k:'form',label:'상차림',ch:[['NEEN','마상상마'],['ENNE','상마마상'],['ENEN','상마상마'],['NENE','마상마상']],def:'NEEN'},{k:'glyph',label:'말',ch:[['han','입체(한자)'],['kor','평면(한글)']],def:'han'}],
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#e3c58c"/><polygon points="29.2,23.8 23.8,29.2 16.2,29.2 10.8,23.8 10.8,16.2 16.2,10.8 23.8,10.8 29.2,16.2" fill="#f6e7c6" stroke="#c0261c" stroke-width="1.6"/><text x="20" y="25" font-size="13" font-weight="700" text-anchor="middle" fill="#c0261c">車</text></svg>',
  rules:'<li>초가 먼저 두고, 번갈아 말을 하나씩 움직여요.</li><li>상대 궁이 어디로도 피할 수 없게 공격하면(외통) 이겨요.</li><li>궁과 사는 궁성(X자 선이 있는 곳) 안에서만 움직여요. 초록 점은 갈 수 있는 자리, 빨간 점은 가면 손해 보고 잡히는 자리예요.</li><li>점수: 차 13, 포 7, 마 5, 상 3, 사 3, 졸·병 2. 한은 덤 1.5점을 받아요(초 72 : 한 73.5).</li><li>빅장: 두 궁이 사이에 아무것도 없이 마주 보면, 다음 사람이 풀어야 해요. 풀지 않으면 점수로 승부를 가려요.</li><li>장군이 아닐 때는 한 수 쉴 수 있어요. 둘 다 연달아 쉬면 점수로 가려요.</li><li>같은 장면을 세 번째로 만드는 수는 둘 수 없어요. 단 양쪽 모두 30점 미만이면 반복 시 무승부예요.</li><li>시간 제한이 있는 대국에서는 무르기와 힌트를 쓸 수 없어요.</li>',
  start:(ctx,o,r)=>(o.mode!=='pvp'&&FSF.start(),TurnGame(R,ctx,o,r))};
}

'use strict';
/*ENGINE*/
const col=p=>p?(p<'a'?'w':'b'):null;
const KD=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ND=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const BD=[[-1,-1],[-1,1],[1,-1],[1,1]],RD=[[-1,0],[1,0],[0,-1],[0,1]];
function fromFEN(f){const[pl,t,cs,ep,h,fu]=f.split(' ');const b=[];
  for(const ch of pl){if(ch==='/')continue;if(/\d/.test(ch))for(let i=0;i<+ch;i++)b.push(null);else b.push(ch)}
  return{b,turn:t,cs:{K:cs.includes('K'),Q:cs.includes('Q'),k:cs.includes('k'),q:cs.includes('q')},
    ep:ep==='-'?-1:(8-(+ep[1]))*8+(ep.charCodeAt(0)-97),half:+(h||0),full:+(fu||1)}}
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function attacked(b,sq,by){const r=sq>>3,c=sq&7,W=by==='w';
  const pr=W?r+1:r-1,pp=W?'P':'p';
  if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===pp)return true;if(c<7&&b[pr*8+c+1]===pp)return true}
  const n=W?'N':'n',k=W?'K':'k',bb=W?'B':'b',rr=W?'R':'r',q=W?'Q':'q';
  for(const[dr,dc]of ND){const R=r+dr,C=c+dc;if(R>=0&&R<8&&C>=0&&C<8&&b[R*8+C]===n)return true}
  for(const[dr,dc]of KD){const R=r+dr,C=c+dc;if(R>=0&&R<8&&C>=0&&C<8&&b[R*8+C]===k)return true}
  for(const[dr,dc]of BD){let R=r+dr,C=c+dc;while(R>=0&&R<8&&C>=0&&C<8){const p=b[R*8+C];if(p){if(p===bb||p===q)return true;break}R+=dr;C+=dc}}
  for(const[dr,dc]of RD){let R=r+dr,C=c+dc;while(R>=0&&R<8&&C>=0&&C<8){const p=b[R*8+C];if(p){if(p===rr||p===q)return true;break}R+=dr;C+=dc}}
  return false}
function gen(st){const b=st.b,me=st.turn,op=me==='w'?'b':'w',mv=[];
  for(let s=0;s<64;s++){const p=b[s];if(!p||col(p)!==me)continue;const r=s>>3,c=s&7,t=p.toUpperCase();
    if(t==='P'){const d=me==='w'?-1:1,sr=me==='w'?6:1,lr=me==='w'?0:7;
      const add=(to,cap,flag)=>{if((to>>3)===lr)for(const pr of'QRBN')mv.push({f:s,t:to,pr,cap});else mv.push({f:s,t:to,cap,flag})};
      const one=s+d*8;
      if(!b[one]){add(one,null);if(r===sr&&!b[one+d*8])mv.push({f:s,t:one+d*8,cap:null,flag:'dbl'})}
      for(const dc of[-1,1]){const C=c+dc;if(C<0||C>7)continue;const to=(r+d)*8+C;
        if(b[to]&&col(b[to])===op)add(to,b[to]);else if(to===st.ep)mv.push({f:s,t:to,cap:me==='w'?'p':'P',flag:'ep'})}
    }else if(t==='N'||t==='K'){
      for(const[dr,dc]of(t==='N'?ND:KD)){const R=r+dr,C=c+dc;if(R<0||R>7||C<0||C>7)continue;const to=R*8+C,q=b[to];if(!q||col(q)===op)mv.push({f:s,t:to,cap:q})}
      if(t==='K'){const cs=st.cs;
        if(me==='w'&&s===60){
          if(cs.K&&!b[61]&&!b[62]&&b[63]==='R'&&!attacked(b,60,op)&&!attacked(b,61,op)&&!attacked(b,62,op))mv.push({f:60,t:62,cap:null,flag:'OO'});
          if(cs.Q&&!b[59]&&!b[58]&&!b[57]&&b[56]==='R'&&!attacked(b,60,op)&&!attacked(b,59,op)&&!attacked(b,58,op))mv.push({f:60,t:58,cap:null,flag:'OOO'})}
        if(me==='b'&&s===4){
          if(cs.k&&!b[5]&&!b[6]&&b[7]==='r'&&!attacked(b,4,op)&&!attacked(b,5,op)&&!attacked(b,6,op))mv.push({f:4,t:6,cap:null,flag:'OO'});
          if(cs.q&&!b[3]&&!b[2]&&!b[1]&&b[0]==='r'&&!attacked(b,4,op)&&!attacked(b,3,op)&&!attacked(b,2,op))mv.push({f:4,t:2,cap:null,flag:'OOO'})}}
    }else{const dirs=t==='B'?BD:t==='R'?RD:BD.concat(RD);
      for(const[dr,dc]of dirs){let R=r+dr,C=c+dc;while(R>=0&&R<8&&C>=0&&C<8){const to=R*8+C,q=b[to];if(q){if(col(q)===op)mv.push({f:s,t:to,cap:q});break}mv.push({f:s,t:to,cap:null});R+=dr;C+=dc}}}}
  return mv}
function make(st,m){const b=st.b.slice(),p=b[m.f],me=st.turn;
  b[m.t]=m.pr?(me==='w'?m.pr:m.pr.toLowerCase()):p;b[m.f]=null;
  if(m.flag==='ep')b[(m.f>>3)*8+(m.t&7)]=null;
  if(m.flag==='OO'){const r=m.f&56;b[r+5]=b[r+7];b[r+7]=null}
  if(m.flag==='OOO'){const r=m.f&56;b[r+3]=b[r];b[r]=null}
  const cs={...st.cs};if(p==='K'){cs.K=cs.Q=false}if(p==='k'){cs.k=cs.q=false}
  for(const s of[m.f,m.t]){if(s===63)cs.K=false;if(s===56)cs.Q=false;if(s===7)cs.k=false;if(s===0)cs.q=false}
  return{b,turn:me==='w'?'b':'w',cs,ep:m.flag==='dbl'?(m.f+m.t)/2:-1,half:(p==='P'||p==='p'||m.cap)?0:st.half+1,full:st.full+(me==='b'?1:0)}}
const kingSq=(b,s)=>b.indexOf(s==='w'?'K':'k');
function legal(st){const me=st.turn,op=me==='w'?'b':'w';return gen(st).filter(m=>{const n=make(st,m);return!attacked(n.b,kingSq(n.b,me),op)})}
const inCheck=st=>attacked(st.b,kingSq(st.b,st.turn),st.turn==='w'?'b':'w');
const V={P:100,N:320,B:330,R:500,Q:900,K:0};
const PST={P:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
N:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
B:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
R:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
Q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
K:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
function evaluate(st){let s=0;for(let i=0;i<64;i++){const p=st.b[i];if(!p)continue;const t=p.toUpperCase();if(p<'a')s+=V[t]+PST[t][i];else s-=V[t]+PST[t][i^56]}return st.turn==='w'?s:-s}
function sortMoves(st,ms){for(const m of ms)m.k=(m.cap?10*V[m.cap.toUpperCase()]-V[st.b[m.f].toUpperCase()]+1000:0)+(m.pr?V[m.pr]:0);ms.sort((a,b)=>b.k-a.k)}
let CH_DL=Infinity,CH_N=0;
function quies(st,a,b,qd){if((++CH_N&2047)===0&&Date.now()>CH_DL)throw 0;
  const sp=evaluate(st);if(sp>=b)return b;if(sp>a)a=sp;if(qd>5)return a;
  const me=st.turn,op=me==='w'?'b':'w',ms=gen(st).filter(m=>m.cap||m.pr);sortMoves(st,ms);
  for(const m of ms){const n=make(st,m);if(attacked(n.b,kingSq(n.b,me),op))continue;const v=-quies(n,-b,-a,qd+1);if(v>=b)return b;if(v>a)a=v}return a}
function search(st,d,a,b,ply){if(st.half>=100)return 0;
  const ms=legal(st);if(!ms.length)return inCheck(st)?-99999+ply:0;
  if(d<=0)return quies(st,a,b,0);
  sortMoves(st,ms);
  for(const m of ms){const v=-search(make(st,m),d-1,-b,-a,ply+1);if(v>=b)return b;if(v>a)a=v}return a}
function best(st,d,noise){const ms=legal(st);sortMoves(st,ms);let bm=null,bv=-1e9,a=-1e9;
  for(const m of ms){const raw=-search(make(st,m),d-1,-1e9,noise?1e9:-a,1);const v=raw+(noise?Math.random()*noise:0);if(v>bv){bv=v;bm=m}if(raw>a)a=raw}
  return bm}
function chBest(st,maxD,noise,ms){CH_DL=Date.now()+ms;let bm=null;
  for(let d=1;d<=maxD;d++){try{const m=best(st,d,noise);if(!m)break;bm=m}catch(e){break}}
  CH_DL=Infinity;return bm}
function chUnsafe(st,m){const n=make(st,m),me=st.turn,p=n.b[m.t],t=p.toUpperCase();if(t==='K')return false;
  let minA=1e9;for(const x of gen(n))if(x.t===m.t){const a=n.b[x.f].toUpperCase();minA=Math.min(minA,a==='K'?1e6:V[a])}
  if(minA===1e9)return false;const def=attacked(n.b,m.t,me);if(def&&minA===1e6)return false;
  const loss=def?V[t]-minA:V[t],gain=m.cap?V[m.cap.toUpperCase()]:0;return loss>0&&loss>gain}
/*END*/
{
const GL={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟'};
const NAME={K:'킹',Q:'퀸',R:'룩',B:'비숍',N:'나이트',P:'폰'};
const HOW={K:'모든 방향으로 한 칸. 잡히면 지는 말이에요.',Q:'가로·세로·대각선으로 원하는 만큼.',R:'가로·세로로 원하는 만큼.',B:'대각선으로 원하는 만큼.',N:'L자로 이동. 다른 말을 뛰어넘어요.',P:'앞으로 한 칸(처음엔 두 칸). 잡을 땐 앞 대각선.'};
/* 말 그림: 제미나이로 받은 입체 말 그림(3D 모델 렌더로 교체 예정) */
const glyph=p=>`<img class="pc pci" src="img/p/ch_${col(p)}${p.toUpperCase()}.png" alt="${NAME[p.toUpperCase()]}" draggable="false">`;
const sqn=s=>'abcdefgh'[s&7]+(8-(s>>3));
const key=st=>st.b.map(p=>p||'.').join('')+st.turn+(st.cs.K?1:0)+(st.cs.Q?1:0)+(st.cs.k?1:0)+(st.cs.q?1:0)+st.ep;
/* 스톡피시 연결 (중급 이상과 힌트·퍼즐에 사용) */
const SF={w:null,fail:false,res:null,sc:null};
function sfDone(v){const f=SF.res;SF.res=null;if(f)f(v)}
function sfStart(){if(SF.w||SF.fail)return;if(typeof Worker==='undefined'){SF.fail=true;return}
  try{SF.w=new Worker('sf/stockfish-19-lite-single.js')}catch(e){SF.fail=true;return}
  SF.w.onmessage=e=>{const l=String(e.data);let m;if((m=/score (cp|mate) (-?\d+)/.exec(l)))SF.sc={t:m[1],v:+m[2]};if((m=/^bestmove (\S+)/.exec(l)))sfDone({best:m[1],sc:SF.sc})};
  SF.w.onerror=()=>{SF.fail=true;sfDone(null)};SF.w.postMessage('uci');SF.w.postMessage('setoption name Skill Level value 20')}
function sfAsk(fen,depth,ms){sfStart();return new Promise(res=>{if(SF.fail)return res(null);sfDone(null);SF.res=res;SF.sc=null;
  SF.w.postMessage('position fen '+fen);SF.w.postMessage('go '+(depth?'depth '+depth+' ':'')+'movetime '+ms);
  setTimeout(()=>{if(SF.res===res){SF.fail=true;sfDone(null)}},ms+15000)})}
function chFEN(st){let s='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=st.b[r*8+c];if(p){if(e){s+=e;e=0}s+=p}else e++}if(e)s+=e;if(r<7)s+='/'}
  const cs=(st.cs.K?'K':'')+(st.cs.Q?'Q':'')+(st.cs.k?'k':'')+(st.cs.q?'q':'');
  return`${s} ${st.turn} ${cs||'-'} ${st.ep>=0?sqn(st.ep):'-'} ${st.half} ${st.full}`}
function chUci(st,u){if(!u||u.length<4)return null;const f=(8-+u[1])*8+u.charCodeAt(0)-97,t=(8-+u[3])*8+u.charCodeAt(2)-97,pr=u[4]?u[4].toUpperCase():null;
  return legal(st).find(m=>m.f===f&&m.t===t&&(m.pr||null)===pr)||null}
/* 1~4단계는 직접 만든 컴퓨터(1~4수 앞), 5~10단계는 스톡피시(깊이 5~16).
   어느 단계든 찾은 수 가운데 가장 좋은 수를 두고, 일부러 실수하지 않는다. 경계는 맞대결로 정했다. */
const CHD=[5,6,8,10,13,16];
function chSmart(st,lv){const own=d=>chBest(st,d,0,1500);if(lv<4)return own(lv+1);if(SF.fail)return own(4);
  return sfAsk(chFEN(st),CHD[lv-4]||16,3000).then(r=>(r&&chUci(st,r.best))||own(4))}
function chEval(st){if(SF.fail)return null;return sfAsk(chFEN(st),0,120).then(r=>{if(!r)return null;let w=.5;if(r.sc)w=r.sc.t==='mate'?(r.sc.v>0?1:0):1/(1+Math.pow(10,-r.sc.v/400));
  return{wr:st.turn==='w'?w:1-w,best:chUci(st,r.best)}})}
const R={id:'chess',kind:'move',motion:(st,m)=>st.b[m.f]&&st.b[m.f].toUpperCase()==='N'?'jump':null,flips:true,sides:['흰색','검은색'],intro:'말을 누르면 갈 수 있는 칸이 표시돼요.',
  choiceTitle:'폰을 무엇으로 바꿀까요?',
  init:()=>fromFEN(START),turn:st=>st.turn==='w'?0:1,
  owner:(st,s)=>{const p=st.b[s];return p?(p<'a'?0:1):-1},
  legal,apply:make,unsafe:chUnsafe,
  alert:st=>inCheck(st)?'체크!':'',
  /* FIDE 규칙: 외통·스테일메이트·기물 부족은 즉시, 같은 장면 5번·75수는 자동 무승부(9.6), 3번·50수는 청구해야 무승부(9.2·9.3) */
  verdict(st,states){const ms=legal(st);
    if(!ms.length)return inCheck(st)?{w:st.turn==='w'?1:0,text:`체크메이트! ${st.turn==='w'?'검은색':'흰색'} 승리`}:{w:-1,text:'스테일메이트 — 무승부'};
    const left=st.b.filter(p=>p&&p.toUpperCase()!=='K');
    if(!left.length||(left.length===1&&'NBnb'.includes(left[0])))return{w:-1,text:'외통을 만들 수 없는 기물 — 무승부'};
    if(st.half>=150)return{w:-1,text:'75수 규칙 — 무승부'};
    const k=key(st);let n=0;for(const s of states)if(key(s)===k)n++;
    return n>=5?{w:-1,text:'같은 장면 5번 — 무승부'}:null},
  claim(st,states){const k=key(st);let n=0;for(const s of states)if(key(s)===k)n++;return n>=3?'같은 장면 3번':st.half>=100?'50수 규칙':null},
  canOffer:()=>true,
  fxWord:(st,ns,over)=>over&&/체크메이트/.test(over.text)?'fx_mate':!over&&inCheck(ns)?'fx_check':null,
  /* 시간 초과(6.9): 이긴 쪽이 어떤 수로도 외통을 만들 수 없으면 무승부 */
  flag(st,pid){const wc=pid===0?'b':'w',mine=st.b.filter(p=>p&&col(p)===wc&&p.toUpperCase()!=='K'),theirs=st.b.filter(p=>p&&col(p)!==wc&&p.toUpperCase()!=='K');
    const cant=!mine.length||(mine.length===1&&'NBnb'.includes(mine[0])&&!theirs.length);
    return cant?{w:-1,text:'시간 초과, 상대는 외통을 만들 수 없어 무승부'}:{w:1-pid,text:`시간 초과 — ${pid?'흰색':'검은색'} 승리`}},
  ai:chSmart,evalPos:chEval,bar:['#f5f0e6','#1b130e'],
  render(v){const st=v.st,f=v.flip,chk=inCheck(st)?kingSq(st.b,st.turn):-1;let h='<div class="cg">';
    for(let i=0;i<64;i++){const s=f?63-i:i,r=s>>3,c=s&7,p=st.b[s],m=v.targets.get(s);
      let cl='sq '+((r+c)%2?'d':'l');
      if(v.last&&(s===v.last.f||s===v.last.t))cl+=' last';
      if(s===v.sel)cl+=' sel';if(s===chk)cl+=' chk';
      if(v.hint&&(s===v.hint.f||s===v.hint.t))cl+=' hint';
      if(m)cl+=(p||m.flag==='ep'?' cap':' mv')+(m.bad?' bad':'');
      let lab='';
      if((i>>3)===7)lab+=`<span class="lab f">${'abcdefgh'[c]}</span>`;
      if(i%8===0)lab+=`<span class="lab r">${8-r}</span>`;
      h+=`<div class="${cl}" data-s="${s}">${p?glyph(p):''}${lab}</div>`}
    return h+'</div>'},
  info(st,side){const need={P:8,N:2,B:2,R:2,Q:1},mine=side===0;let out='';
    for(const p of st.b)if(p&&(p<'a')!==mine&&need[p.toUpperCase()]!=null)need[p.toUpperCase()]--;
    for(const t of'QRBNP')for(let i=0;i<need[t];i++)out+=glyph(mine?t.toLowerCase():t);
    return out?`<small class="capl">잡은 말</small>${out}`:''},
  moveText(st,m){const p=st.b[m.f];let s=`${glyph(p)}<span>${NAME[p.toUpperCase()]} ${sqn(m.f)} → ${sqn(m.t)}`;
    if(m.flag==='OO'||m.flag==='OOO')s+=' (캐슬링: 룩도 함께 이동)';
    if(m.flag==='ep')s+=' (앙파상: 옆의 폰을 잡음)';
    if(m.pr)s+=` (${NAME[m.pr]}으로 승격)`;
    return s+'</span>'},
  stuckWhy(st,s){if(inCheck(st))return'체크를 막아야 해요';if(gen(st).some(m=>m.f===s))return'움직이면 킹이 잡혀요';return'길이 막혀 있어요'},
  pieceHelp(st,s){const p=st.b[s],t=p.toUpperCase();return`${glyph(p)}<span><b>${NAME[t]}</b> ${HOW[t]}</span>`},
  choice:(st,m)=>glyph(st.turn==='w'?m.pr:m.pr.toLowerCase()),
  get puzzles(){return(typeof PUZ!=='undefined'&&PUZ.chess)||[]},
  fromPuzzle:p=>fromFEN(p.f)};
Games.chess={id:'chess',name:'체스',desc:'상대 킹을 잡는 게임',sides:['흰색(선)','검은색'],
  options:[{k:'tc',label:'시간',ch:[['f:180:2','3분+2초'],['f:600:5','10분+5초'],['f:900:10','15분+10초'],['none','없음']],def:'f:600:5'}],hasHelp:true,puzzles:true,aspect:'1',
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#b0835a"/><path d="M0 0h20v20H0zM20 20h20v20H20z" fill="#efd9b4"/><text x="20" y="30" font-size="26" text-anchor="middle" fill="#1b130e">♞</text></svg>',
  rules:'<li>말을 번갈아 한 번씩 움직여요. 흰색이 먼저예요.</li><li>상대 킹이 어디로도 피할 수 없게 공격하면(체크메이트) 이겨요.</li><li>말을 누르면 갈 수 있는 칸에 점이 보여요. 동그라미는 잡을 수 있는 말이에요.</li><li>빨간 점은 가면 손해 보고 잡히는 칸이에요.</li><li>폰이 끝줄에 닿으면 다른 말로 바꿀 수 있어요.</li><li>국제체스연맹(FIDE) 규칙을 따라요. 같은 장면이 3번 나오거나 50수 동안 잡거나 폰을 움직이지 않으면 무승부를 청구할 수 있고, 5번·75수가 되면 자동으로 무승부예요.</li><li>시간이 다 되면 져요. 단 상대가 남은 말로 외통을 만들 수 없으면 무승부예요. 시간 제한이 있는 대국에서는 무르기와 힌트를 쓸 수 없어요.</li>',
  start:(ctx,o,r)=>(o.mode!=='pvp'&&sfStart(),TurnGame(R,ctx,o,r))};
}

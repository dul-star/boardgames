'use strict';
const OD=[[0,1],[1,0],[1,1],[1,-1]];
const oAt=(b,r,c)=>r<0||r>14||c<0||c>14?-1:b[r*15+c];
function oRun(b,p,d,c){const r=p/15|0,cl=p%15;let n=1;
  for(const s of[1,-1]){let R=r+d[0]*s,C=cl+d[1]*s;while(oAt(b,R,C)===c){n++;R+=d[0]*s;C+=d[1]*s}}return n}
function oLink(b,r,c,d,k){const sg=k>0?1:-1;for(let j=sg;j!==k;j+=sg)if(oAt(b,r+d[0]*j,c+d[1]*j)!==1)return false;return true}
function oFours(b,p,d){const r=p/15|0,c=p%15;let n=0;
  for(let k=-4;k<=4;k++){if(!k)continue;const R=r+d[0]*k,C=c+d[1]*k;if(oAt(b,R,C)!==0||!oLink(b,r,c,d,k))continue;
    const e=R*15+C;b[e]=1;if(oRun(b,e,d,1)===5)n++;b[e]=0}
  return n<2?n:(oRun(b,p,d,1)===4?1:2)}
function oThree(b,p,d){const r=p/15|0,c=p%15;
  for(let k=-3;k<=3;k++){if(!k)continue;const R=r+d[0]*k,C=c+d[1]*k;if(oAt(b,R,C)!==0||!oLink(b,r,c,d,k))continue;
    const e=R*15+C;b[e]=1;let ok=false;
    if(oRun(b,e,d,1)===4){let a=1;while(oAt(b,R+d[0]*a,C+d[1]*a)===1)a++;let z=1;while(oAt(b,R-d[0]*z,C-d[1]*z)===1)z++;
      const ar=R+d[0]*a,ac=C+d[1]*a,zr=R-d[0]*z,zc=C-d[1]*z;
      if(oAt(b,ar,ac)===0&&oAt(b,zr,zc)===0){const pa=ar*15+ac,pz=zr*15+zc;b[pa]=1;const fa=oRun(b,pa,d,1)===5;b[pa]=0;b[pz]=1;const fz=oRun(b,pz,d,1)===5;b[pz]=0;ok=fa&&fz}}
    b[e]=0;if(ok)return true}
  return false}
/* 렌주룰: 흑이 둘 수 없는 자리면 이유를 돌려줌 */
function oForbid(b,p){b[p]=1;let five=false,over=false,res=null;
  for(const d of OD){const n=oRun(b,p,d,1);if(n===5)five=true;else if(n>5)over=true}
  if(!five){if(over)res='6목';else{let f=0,t=0;for(const d of OD){const k=oFours(b,p,d);f+=k;if(!k&&oThree(b,p,d))t++}if(f>=2)res='4-4';else if(t>=2)res='3-3'}}
  b[p]=0;return res}
function oWins(b,p,c,rule){for(const d of OD){const n=oRun(b,p,d,c);if(rule==='renju'&&c===1?n===5:n>=5)return true}return false}
function oShape(b,p,c){b[p]=c;const r=p/15|0,cl=p%15;let s=0;
  for(const d of OD){let n=1,open=0,ext=0;
    for(const sg of[1,-1]){let R=r+d[0]*sg,C=cl+d[1]*sg;while(oAt(b,R,C)===c){n++;R+=d[0]*sg;C+=d[1]*sg}
      if(oAt(b,R,C)===0){open++;let m=0,R2=R+d[0]*sg,C2=C+d[1]*sg;while(oAt(b,R2,C2)===c){m++;R2+=d[0]*sg;C2+=d[1]*sg}if(m>ext)ext=m}}
    if(n>=5)s+=1e6;
    else if(n===4)s+=open===2?1e5:open===1?1500:0;
    else if(n+ext>=4)s+=1400;
    else if(n===3)s+=open===2?1500:open===1?100:0;
    else if(n+ext===3&&open===2)s+=1000;
    else if(n===2)s+=open===2?100:open===1?10:0;
    else s+=open}
  b[p]=0;return s}
const oCell=(b,p,me)=>oShape(b,p,me)+.8*oShape(b,p,3-me)+(7-Math.max(Math.abs((p/15|0)-7),Math.abs(p%15-7)))*.5;
function oCands(b){const out=[],seen=new Uint8Array(225);let any=false;
  for(let p=0;p<225;p++){if(!b[p])continue;any=true;const r=p/15|0,c=p%15;
    for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const R=r+dr,C=c+dc;if(R<0||R>14||C<0||C>14)continue;const q=R*15+C;if(!b[q]&&!seen[q]){seen[q]=1;out.push(q)}}}
  return any?out:[112]}
function oTop(b,me,K,rule){const cs=oCands(b).map(p=>({p,s:oCell(b,p,me)}));cs.sort((x,y)=>y.s-x.s);const out=[];
  for(const x of cs){if(rule==='renju'&&me===1&&oForbid(b,x.p))continue;out.push(x);if(out.length>=K)break}return out}
let O_DL=Infinity,O_N=0;
/* p에 둔 뒤 한 수로 다섯이 되는 빈자리들 */
function oComp(b,p,me,rule){const r=p/15|0,c=p%15,out=[];
  for(const d of OD)for(let k=-4;k<=4;k++){if(!k)continue;const R=r+d[0]*k,C=c+d[1]*k;if(oAt(b,R,C)!==0)continue;const e=R*15+C;if(out.includes(e))continue;b[e]=me;if(oWins(b,e,me,rule))out.push(e);b[e]=0}
  return out}
/* 4를 연달아 두어 이기는 수 찾기 */
function oVcf(b,me,d,rule){if((++O_N&63)===0&&Date.now()>O_DL)throw 0;if(d<=0)return -1;const op=3-me;
  for(const p of oCands(b)){if(rule==='renju'&&me===1&&oForbid(b,p))continue;
    b[p]=me;if(oWins(b,p,me,rule)){b[p]=0;return p}
    const comp=oComp(b,p,me,rule);let ok=false;
    if(comp.length>=2)ok=true;
    else if(comp.length===1){const e=comp[0];b[e]=op;if(!oWins(b,e,op,rule)&&!oComp(b,e,op,rule).length)ok=oVcf(b,me,d-1,rule)>=0;b[e]=0}
    b[p]=0;if(ok)return p}
  return -1}
function oBest(st,lv){const b=st.b.slice(),me=st.turn,op=3-me,rule=st.rule,top=oTop(b,me,12,rule);
  if(!top.length){for(let p=0;p<225;p++)if(!b[p]&&!(rule==='renju'&&me===1&&oForbid(b,p)))return{p};return null}
  for(const x of top){b[x.p]=me;const w=oWins(b,x.p,me,rule);b[x.p]=0;if(w)return{p:x.p}}
  if(lv<3)return{p:top[0].p};
  for(const x of top){b[x.p]=op;const w=oWins(b,x.p,op,rule);b[x.p]=0;if(w)return{p:x.p}}
  const D=lv===3?4:8;let pick=top[0].p;O_DL=Date.now()+1300;
  try{const w=oVcf(b,me,D,rule);if(w>=0){O_DL=Infinity;return{p:w}}
    for(const x of top.slice(0,6)){b[x.p]=me;const safe=oComp(b,x.p,me,rule).length>0||oVcf(b,op,D-2,rule)<0;b[x.p]=0;if(safe){pick=x.p;break}}}catch(e){}
  O_DL=Infinity;return{p:pick}}
/* 랩피 연결 (상급·고수와 힌트에 사용) */
const RF=EngineWorker('js/rfworker.js');
/* 1~3단계는 직접 만든 컴퓨터(모양 점수 → 4 연속 수읽기 얕게 → 깊게), 4~10단계는 랩피(탐색량 300~무제한).
   어느 단계든 찾은 수 가운데 가장 좋은 수를 두고, 일부러 실수하지 않는다. 경계는 맞대결로 정했다. */
const ON=[300,3000,10000,30000,100000,300000,0];
function oSmart(st,lv){if(!st.n)return{p:112};if(lv<3)return oBest(st,lv+2);if(RF.fail)return oBest(st,4);const n=ON[lv-3]==null?0:ON[lv-3];
  const q={rule:st.rule==='renju'?4:0,ms:n?8000:3000,nodes:n,stones:st.h.map(([x,y,c])=>[x,y,c===st.turn?1:2])};
  return RF.ask(q,20000).then(r=>{if(r&&r.x!=null){const p=r.y*15+r.x;if(p>=0&&p<225&&!st.b[p]&&!(st.rule==='renju'&&st.turn===1&&oForbid(st.b.slice(),p)))return{p}}return oBest(st,4)})}
function oEvalPos(st){if(RF.fail)return null;if(!st.n)return{wr:.5,best:{p:112}};
  return RF.ask({rule:st.rule==='renju'?4:0,ms:5000,nodes:8000,stones:st.h.map(([x,y,c])=>[x,y,c===st.turn?1:2])},20000).then(r=>{if(!r||r.x==null)return null;
    let w=.5;const bp=r.y*15+r.x,tb=st.b.slice();tb[bp]=st.turn;if(oWins(tb,bp,st.turn,st.rule))w=1;else if(r.ev){const v=parseFloat(r.ev);w=/M/.test(r.ev)?(r.ev[0]==='-'?0:1):isNaN(v)?.5:1/(1+Math.pow(10,-v/300))}
    return{wr:st.turn===1?w:1-w,best:{p:r.y*15+r.x}}})}
/* 렌주 세계선수권 개시 규칙 타라구치-10:
   1수 천원, 2수 가운데 3×3, 3수 5×5, 4수 7×7 — 수마다 상대가 흑백을 바꿀 수 있다.
   5수: 흑이 9×9 안에 하나 두고 상대가 바꿀지 정하거나, 5수 후보 10개를 내면 백이 하나 골라 6수를 둔다 */
const OZONE=[0,1,2,3,4];
const oIn=(p,k)=>Math.abs((p/15|0)-7)<=k&&Math.abs(p%15-7)<=k;
const oSym=[(r,c)=>[r,c],(r,c)=>[c,14-r],(r,c)=>[14-r,14-c],(r,c)=>[14-c,r],(r,c)=>[r,14-c],(r,c)=>[14-r,c],(r,c)=>[c,r],(r,c)=>[14-c,14-r]];
/* 판의 돌 배치를 그대로 두는 대칭으로 서로 같아지는 자리인지 */
function oSame(b,p,q){for(const f of oSym.slice(1)){let ok=true;for(let i=0;i<225&&ok;i++)if(b[i]){const[r,c]=f(i/15|0,i%15);if(b[r*15+c]!==b[i])ok=false}
  if(!ok)continue;const[r,c]=f(p/15|0,p%15);if(r*15+c===q)return true}return false}
const oPid=(st,c)=>c===1?st.cb:1-st.cb;
const oOpen=st=>st.rule==='renju'&&st.ph!=='play';
function oQuick(st,p,c){const b=st.b.slice();b[p]=c;const h=st.h.concat([[p%15,p/15|0,c]]),nt=3-c;
  return RF.ask({rule:4,ms:2500,nodes:2500,stones:h.map(([x,y,cc])=>[x,y,cc===nt?1:2])},15000).then(r=>{if(!r||r.x==null)return .5;
    const v=parseFloat(r.ev);let w=/M/.test(r.ev||'')?(r.ev[0]==='-'?0:1):isNaN(v)?.5:1/(1+Math.pow(10,-v/300));return nt===1?w:1-w})}/* 흑 승률 */
async function oPickBest(st,cands,c,lv){if(RF.fail||lv<3||cands.length<2)return cands[0];let best=cands[0],bw=-1;
  for(const p of cands.slice(0,6)){const w=await oQuick(st,p,c),mine=c===1?w:1-w;if(mine>bw){bw=mine;best=p}}return best}
function oZoneCands(st){const k=OZONE[st.n],b=st.b.slice(),out=[];for(let p=0;p<225;p++)if(!b[p]&&oIn(p,k)&&!(st.turn===1&&oForbid(b,p)))out.push({p,s:oCell(b,p,st.turn)+(7-Math.max(Math.abs((p/15|0)-7),Math.abs(p%15-7)))});
  out.sort((x,y)=>y.s-x.s);return out.map(x=>x.p)}
async function oOpenAI(st,lv){
  if(st.ph==='swap'){/* 바꿀 사람은 다음 차례 색을 가진 쪽: 흑이 유리하면 흑을 가진다 */
    if(RF.fail||lv<3)return{keep:true};const e=await oEvalPos(st);if(!e)return{keep:true};const me=st.turn,hasB=me===1;return(e.wr>.5)!==hasB?{swap:true}:{keep:true}}
  if(st.ph==='offer'){const b=st.b.slice(),c=oCands(b).filter(p=>!st.offers.includes(p)&&!oForbid(b,p)&&!st.offers.some(q=>oSame(b,p,q))).map(p=>({p,s:oCell(b,p,1)}));
    c.sort((x,y)=>y.s-x.s);return c.length?{offer:c[0].p}:null}
  if(st.ph==='pick'){if(RF.fail)return{pick:st.offers[0]};let best=st.offers[0],bw=2;for(const p of st.offers){const w=await oQuick(st,p,1);if(w<bw){bw=w;best=p}}return{pick:best}}
  if(st.n===4&&st.turn===1)return{offerMode:true};
  const c=oZoneCands(st);return c.length?{p:await oPickBest(st,c,st.turn,lv)}:null}
{
const nm=c=>c===1?'흑':'백';
const R={id:'omok',kind:'place',sides:['흑','백'],intro:'돌 다섯 개를 한 줄로 먼저 이으면 이겨요.',
  init:o=>{const rule=o.rule||'renju';return{b:Array(225).fill(0),turn:1,n:0,win:0,rule,last:-1,h:[],cb:0,ph:rule==='renju'?'open':'play',offers:[]}},
  turn:st=>oPid(st,st.ph==='pick'?2:st.turn),color:st=>st.ph==='pick'?1:st.turn-1,colorOf:(st,pid)=>pid===st.cb?0:1,
  sideName:(st,s)=>nm(s===st.cb?1:2),
  phaseText:st=>!oOpen(st)?'':st.ph==='swap'?`${nm(st.turn)}을 가진 쪽 — 흑백을 바꿀지 정하기`:st.ph==='offer'?`흑 — 5수 후보 ${st.offers.length}/10`:st.ph==='pick'?'백 — 5수 후보 가운데 하나 고르기':`개시 ${st.n+1}수`+(st.n===0?' (천원)':st.n<4?` (가운데 ${OZONE[st.n]*2+1}×${OZONE[st.n]*2+1})`:' (9×9 또는 후보 10개)'),
  canOffer:()=>true,
  clickMove(st,p){if(!oOpen(st))return null;
    if(st.ph==='swap')return{why:'"흑백 바꾸기" 또는 "그대로"를 고르세요.'};
    if(st.ph==='offer'){if(st.b[p]||st.offers.includes(p))return{why:'이미 고른 자리예요.'};if(oForbid(st.b.slice(),p))return{why:'금수 자리예요.'};if(st.offers.some(q=>oSame(st.b,p,q)))return{why:'이미 낸 후보와 대칭으로 같은 자리예요.'};return{offer:p}}
    if(st.ph==='pick')return st.offers.includes(p)?{pick:p}:{why:'표시된 후보 가운데 하나를 고르세요.'};
    if(st.n<5&&!st.b[p]&&!oIn(p,OZONE[st.n]))return{why:st.n===0?'첫 수는 천원(한가운데)에 둬요.':`이번 수는 가운데 ${OZONE[st.n]*2+1}×${OZONE[st.n]*2+1} 안에 둬요.`};
    return null},
  twoTap:()=>true,
  canPlace(st,p){if(st.b[p])return'이미 돌이 있어요.';
    if(st.rule==='renju'&&st.turn===1){const b=st.b.slice(),w=oForbid(b,p);if(w)return`흑은 여기에 둘 수 없어요 (${w} 금수).`}return null},
  apply(st,m){
    if(m.swap)return{...st,cb:1-st.cb,ph:st.n>=5?'play':'open'};
    if(m.keep)return{...st,ph:st.n>=5?'play':'open'};
    if(m.offerMode)return{...st,ph:'offer',offers:[]};
    if(m.offer!=null){const offers=st.offers.concat(m.offer);return{...st,offers,ph:offers.length>=10?'pick':'offer'}}
    const p=m.pick!=null?m.pick:m.p,b=st.b.slice();b[p]=st.turn;const n=st.n+1;
    const ph=st.rule!=='renju'||m.pick!=null||n>5?'play':n<=5?'swap':'play';
    return{b,turn:3-st.turn,n,win:oWins(b,p,st.turn,st.rule)?st.turn:0,rule:st.rule,last:p,h:st.h.concat([[p%15,p/15|0,st.turn]]),cb:st.cb,ph,offers:m.pick!=null?[]:st.offers}},
  verdict:st=>st.win?{w:oPid(st,st.win),text:`${nm(st.win)} 승리 — 다섯 줄 완성!`}:st.n>=225?{w:-1,text:'판이 가득 차 무승부'}:null,
  ai:(st,lv)=>oOpen(st)?oOpenAI(st,lv):oSmart(st,lv),
  hint:(st,o)=>oOpen(st)?oOpenAI(st,9):oSmart(st,9),
  extras:[{label:'흑백 바꾸기',ok:st=>oOpen(st)&&st.ph==='swap',move:()=>({swap:true})},{label:'그대로',ok:st=>oOpen(st)&&st.ph==='swap',move:()=>({keep:true})},{label:'후보 10개 내기',ok:st=>oOpen(st)&&st.ph==='open'&&st.n===4,move:()=>({offerMode:true})}],
evalPos:oEvalPos,bar:['#1b130e','#f5f0e6'],
  render(v){const st=v.st,marks=new Map();
    if(v.help&&!v.over&&st.rule==='renju'&&st.turn===1&&st.n){const b=st.b.slice();for(const p of oCands(b))if(oForbid(b,p))marks.set(p,'x')}
    if(st.ph==='offer'||st.ph==='pick')st.offers.forEach(p=>marks.set(p,'cand'));
    if(oOpen(st)&&st.ph==='open'&&st.n<5&&!v.over)for(let p=0;p<225;p++)if(!st.b[p]&&!oIn(p,OZONE[st.n]))marks.set(p,marks.get(p)||'dim');
    if(v.hint&&v.hint.p!=null)marks.set(v.hint.p,'hint');
    let nums=null;if(v.opts.num){nums=new Map();st.h.forEach(([x,y],i)=>nums.set(y*15+x,i+1))}
    return stoneBoardSVG(15,{get:p=>st.b[p],last:nums?-1:st.last,nums,marks,ghost:v.sel>=0?{p:v.sel,c:st.turn}:null})},
  info:(st,side)=>`<i class="st ${side===st.cb?'b':'w'}"></i>`,
  moveText:(st,m)=>{const pt=p=>'ABCDEFGHJKLMNOP'[p%15]+(15-(p/15|0));
    if(m.swap)return'<span>흑백을 바꿨어요.</span>';if(m.keep)return'<span>흑백을 그대로 둬요.</span>';if(m.offerMode)return'<span>흑이 5수 후보 10개를 내요.</span>';
    if(m.offer!=null)return`<span>5수 후보 ${pt(m.offer)}</span>`;if(m.pick!=null)return`<i class="st b"></i><span>백이 5수 ${pt(m.pick)}를 골랐어요.</span>`;
    if(m.p==null)return'';return`<i class="st ${st.turn===2?'w':'b'}"></i><span>${nm(st.turn)} ${pt(m.p)}</span>`}};
Games.omok={id:'omok',name:'오목',desc:'돌 다섯 개를 먼저 잇는 게임',sides:['흑(선)','백'],hasHelp:true,aspect:'1',
  options:[{k:'tc',label:'시간',ch:[['f:300:5','5분+5초'],['f:600:10','10분+10초'],['f:1200:10','20분+10초'],['none','없음']],def:'f:600:10'},{k:'rule',label:'규칙',ch:[['renju','렌주룰'],['free','자유룰']],def:'renju'},{k:'num',label:'수순 번호',ch:[[0,'끔'],[1,'켬']],def:0}],
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#dcb35c"/><g fill="#111"><circle cx="8" cy="32" r="3.6"/><circle cx="14" cy="26" r="3.6"/><circle cx="20" cy="20" r="3.6"/><circle cx="26" cy="14" r="3.6"/><circle cx="32" cy="8" r="3.6"/></g><circle cx="26" cy="26" r="3.6" fill="#fff"/><circle cx="14" cy="14" r="3.6" fill="#fff"/></svg>',
  rules:'<li>흑이 먼저, 번갈아 돌을 하나씩 놓아요.</li><li>가로·세로·대각선으로 다섯 개를 먼저 이으면 이겨요.</li><li>렌주룰(세계선수권 규칙): 흑만 3-3, 4-4, 6목을 둘 수 없어요. 빨간 ✕가 그 자리예요.</li><li>렌주룰 개시(타라구치-10): 1수는 천원, 2수는 가운데 3×3, 3수는 5×5, 4수는 7×7 안에 둬요. 한 수마다 상대가 흑백을 바꿀지 정해요. 5수는 흑이 9×9 안에 하나 두거나(상대가 바꿀지 정함), 후보 10개를 내면 백이 하나 골라 6수를 둬요.</li><li>시간을 다 쓰면 져요. 한 수 둘 때마다 추가 시간이 붙어요. 시간 제한이 있는 대국에서는 무르기와 힌트를 쓸 수 없어요.</li><li>자유룰: 금지 자리 없이 다섯 개 이상 이으면 이겨요.</li><li>자리를 한 번 누르면 미리 보이고, 한 번 더 누르면 놓여요.</li>',
  start:(ctx,o,r)=>(o.mode!=='pvp'&&RF.start(),TurnGame(R,ctx,o,r))};
}

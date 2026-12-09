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
{
const nm=c=>c===1?'흑':'백';
const R={id:'omok',kind:'place',sides:['흑','백'],intro:'돌 다섯 개를 한 줄로 먼저 이으면 이겨요.',
  init:o=>({b:Array(225).fill(0),turn:1,n:0,win:0,rule:o.rule||'renju',last:-1,h:[]}),turn:st=>st.turn-1,
  twoTap:()=>true,
  canPlace(st,p){if(st.b[p])return'이미 돌이 있어요.';
    if(st.rule==='renju'&&st.turn===1){const b=st.b.slice(),w=oForbid(b,p);if(w)return`흑은 여기에 둘 수 없어요 (${w} 금수).`}return null},
  apply(st,m){const b=st.b.slice();b[m.p]=st.turn;return{b,turn:3-st.turn,n:st.n+1,win:oWins(b,m.p,st.turn,st.rule)?st.turn:0,rule:st.rule,last:m.p,h:st.h.concat([[m.p%15,m.p/15|0,st.turn]])}},
  verdict:st=>st.win?{w:st.win-1,text:`${nm(st.win)} 승리 — 다섯 줄 완성!`}:st.n>=225?{w:-1,text:'판이 가득 차 무승부'}:null,
  ai:oSmart,evalPos:oEvalPos,bar:['#1b130e','#f5f0e6'],
  render(v){const st=v.st,marks=new Map();
    if(v.help&&!v.over&&st.rule==='renju'&&st.turn===1&&st.n){const b=st.b.slice();for(const p of oCands(b))if(oForbid(b,p))marks.set(p,'x')}
    if(v.hint)marks.set(v.hint.p,'hint');
    let nums=null;if(v.opts.num){nums=new Map();st.h.forEach(([x,y],i)=>nums.set(y*15+x,i+1))}
    return stoneBoardSVG(15,{get:p=>st.b[p],last:nums?-1:st.last,nums,marks,ghost:v.sel>=0?{p:v.sel,c:st.turn}:null})},
  info:(st,side)=>`<i class="st ${side?'w':'b'}"></i>`,
  moveText:(st,m)=>`<i class="st ${st.turn===2?'w':'b'}"></i><span>${nm(st.turn)} ${'ABCDEFGHJKLMNOP'[m.p%15]}${15-(m.p/15|0)}</span>`};
Games.omok={id:'omok',name:'오목',desc:'돌 다섯 개를 먼저 잇는 게임',sides:['흑(선)','백'],hasHelp:true,aspect:'1',
  options:[{k:'rule',label:'규칙',ch:[['renju','렌주룰'],['free','자유룰']],def:'renju'},{k:'num',label:'수순 번호',ch:[[0,'끔'],[1,'켬']],def:0}],
  icon:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="6" fill="#dcb35c"/><g fill="#111"><circle cx="8" cy="32" r="3.6"/><circle cx="14" cy="26" r="3.6"/><circle cx="20" cy="20" r="3.6"/><circle cx="26" cy="14" r="3.6"/><circle cx="32" cy="8" r="3.6"/></g><circle cx="26" cy="26" r="3.6" fill="#fff"/><circle cx="14" cy="14" r="3.6" fill="#fff"/></svg>',
  rules:'<li>흑이 먼저, 번갈아 돌을 하나씩 놓아요.</li><li>가로·세로·대각선으로 다섯 개를 먼저 이으면 이겨요.</li><li>렌주룰: 먼저 두는 흑이 유리해서 흑만 3-3, 4-4, 6목을 둘 수 없어요. 빨간 ✕가 그 자리예요.</li><li>자유룰: 금지 자리 없이 다섯 개 이상 이으면 이겨요.</li><li>자리를 한 번 누르면 미리 보이고, 한 번 더 누르면 놓여요.</li>',
  start:(ctx,o,r)=>(o.mode==='ai'&&RF.start(),TurnGame(R,ctx,o,r))};
}

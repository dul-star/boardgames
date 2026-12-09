'use strict';
/* 온라인 대전: 익명 로그인, 자동 매칭, 대국 중계, 급수
   - 앱에서만 동작한다(웹 미리보기는 외부 서버 접속이 막혀 있다).
   - 정해진 시간 안에 상대가 없으면 컴퓨터가 상대한다. 기록과 급수에 똑같이 반영된다. */
const FB_CFG={apiKey:'AIzaSyBNr6n4ZQ-GDX1kuVmaxb0Y1MFAtagL7PE',authDomain:'boardgames-49790.firebaseapp.com',projectId:'boardgames-49790',
  storageBucket:'boardgames-49790.firebasestorage.app',messagingSenderId:'1090336569790',appId:'1:1090336569790:web:2e1e4ef904c836396ee1ef'};
const MATCH_WAIT=(typeof window!=='undefined'&&window.__MATCH_WAIT)||20000;           /* 이 시간(ms) 안에 사람이 없으면 컴퓨터 상대 */
const R0=1000;                    /* 처음 점수 */

/* ---------- 급수 ---------- */
/* 점수(엘로 방식)를 급·단으로 바꿔 보여 준다. 체스는 점수 그대로. */
function rankName(g,r){if(g==='chess')return Math.round(r)+'점';
  const k=Math.max(0,Math.min(26,Math.floor((r-400)/60)));return k<18?(18-k)+'급':(k-17)+'단'}
function eloNew(me,op,score,n){const K=n<20?40:n<60?24:16,e=1/(1+Math.pow(10,(op-me)/400));return me+K*(score-e)}
/* 점수 → 컴퓨터 단계(1~10). 맞대결로 정한 단계 사이 간격을 점수 160점으로 본다. */
const lvOf=r=>Math.max(0,Math.min(9,Math.round((r-700)/160)));

/* ---------- 연결 ---------- */
const Online={on:false,uid:null,me:null,db:null,emu:null,
  load(){if(this._p)return this._p;
    this._p=new Promise((res)=>{if(window.FBX)return res(true);const s=document.createElement('script');s.src='js/fb.js';s.onload=()=>res(!!window.FBX);s.onerror=()=>res(false);document.head.appendChild(s)})
      .then(async ok=>{if(!ok)return false;const F=FBX;
        const app=F.initializeApp(FB_CFG),auth=F.getAuth(app);
        this.db=F.initializeFirestore(app,{experimentalAutoDetectLongPolling:true});
        if(this.emu){F.connectAuthEmulator(auth,'http://'+this.emu.auth,{disableWarnings:true});const[h,p]=this.emu.fs.split(':');F.connectFirestoreEmulator(this.db,h,+p)}
        const u=await Promise.race([F.signInAnonymously(auth).then(c=>c.user),new Promise(r=>setTimeout(()=>r(null),12000))]);
        if(!u)return false;this.uid=u.uid;await this.profile();this.on=true;return true}).catch(()=>false);
    return this._p},
  ref(...p){return FBX.doc(this.db,...p)},
  async profile(){const ref=this.ref('users',this.uid),s=await FBX.getDoc(ref);
    if(s.exists()){this.me=s.data();return this.me}
    const local=Store.get('nick');this.me={name:local||'손님'+String(Math.floor(1000+Math.random()*9000)),r:{},n:{},w:{},l:{},d:{},ts:FBX.serverTimestamp()};
    await FBX.setDoc(ref,this.me);return this.me},
  rating(g){return(this.me&&this.me.r&&this.me.r[g])||R0},
  games(g){return(this.me&&this.me.n&&this.me.n[g])||0},
  /* 대국 결과를 내 기록에 반영(내 문서만 고친다) */
  async record(g,score,opR){const r=this.rating(g),n=this.games(g),nr=Math.round(eloNew(r,opR,score,n)*10)/10,F=FBX,k=score===1?'w':score===0?'l':'d';
    this.me.r[g]=nr;this.me.n[g]=n+1;this.me[k][g]=(this.me[k][g]||0)+1;
    try{await F.updateDoc(this.ref('users',this.uid),{['r.'+g]:nr,['n.'+g]:n+1,[k+'.'+g]:F.increment(1)})}catch(e){}
    return{before:r,after:nr}}};

/* ---------- 매칭 ---------- */
/* 대기열(queue/{uid})에 같은 게임·같은 시간의 사람이 있으면 거래(트랜잭션)로 짝을 짓고,
   없으면 내가 줄을 서서 기다린다. 시간이 지나면 컴퓨터 상대로 넘어간다. */
function findMatch(g,tc,status){const F=FBX,db=Online.db,me=Online.uid,myR=Online.rating(g);let cancelled=false,unsub=null,timer=0;
  const P=new Promise(async(resolve)=>{
    const done=v=>{if(unsub)unsub();clearTimeout(timer);resolve(v)};
    try{
      status('상대를 찾는 중…');
      const q=F.query(F.collection(db,'queue'),F.where('g','==',g),F.where('tc','==',tc),F.where('match','==',null),F.limit(20));
      const cands=(await F.getDocs(q)).docs.filter(d=>d.id!==me).sort((a,b)=>Math.abs(a.data().rt-myR)-Math.abs(b.data().rt-myR));
      for(const c of cands){if(cancelled)return done(null);
        const mref=F.doc(F.collection(db,'matches'));
        const ok=await F.runTransaction(db,async tx=>{const cs=await tx.get(c.ref);if(!cs.exists()||cs.data().match)return false;const d=cs.data();
          const flip=Math.random()<.5,p=flip?[d.uid,me]:[me,d.uid],nm=flip?[d.name,Online.me.name]:[Online.me.name,d.name],rt=flip?[d.rt,myR]:[myR,d.rt];
          tx.set(mref,{g,tc,p,nm,rt,mv:[],res:null,offer:null,ts:F.serverTimestamp()});tx.update(c.ref,{match:mref.id});return true}).catch(()=>false);
        if(ok)return done({human:true,id:mref.id})}
      if(cancelled)return done(null);
      const qref=Online.ref('queue',me);
      await F.setDoc(qref,{uid:me,g,tc,rt:myR,name:Online.me.name,match:null,ts:F.serverTimestamp()});
      unsub=F.onSnapshot(qref,s=>{const d=s.data();if(d&&d.match){F.deleteDoc(qref).catch(()=>{});done({human:true,id:d.match})}});
      timer=setTimeout(async()=>{/* 아무도 안 오면 줄에서 빠지고 컴퓨터 상대 */
        const got=await F.runTransaction(db,async tx=>{const s=await tx.get(qref);if(!s.exists())return null;const m=s.data().match;if(!m)tx.delete(qref);return m}).catch(()=>null);
        done(got?{human:true,id:got}:{human:false})},MATCH_WAIT)
    }catch(e){done({human:false})}});
  P.cancel=async()=>{cancelled=true;if(unsub)unsub();clearTimeout(timer);try{await FBX.deleteDoc(Online.ref('queue',me))}catch(e){}};
  return P}

/* ---------- 상대(사람): 대국 문서를 통해 수를 주고받는다 ---------- */
async function humanNet(g,id){const F=FBX,ref=Online.ref('matches',id),s=await F.getDoc(ref),d=s.data(),me=Online.uid,side=d.p.indexOf(me);
  let seen=0,waiter=null,queue=[],onEnd=null,onOffer=null,closed=false,offered=false;
  const unsub=F.onSnapshot(ref,snap=>{const x=snap.data();if(!x)return;
    for(;seen<x.mv.length;seen++){const e=x.mv[seen];if(e.by!==side)queue.push(e)}
    flush();
    if(x.offer!=null&&x.offer!==side&&!x.res){if(!offered&&onOffer){offered=true;onOffer()}}else offered=false;
    if(x.res&&onEnd&&!closed){closed=true;onEnd(x.res)}});
  const flush=()=>{if(waiter&&queue.length){const w=waiter;waiter=null;w(queue.shift())}};
  return{human:true,side,name:d.nm[1-side],rate:d.rt[1-side],g,
    send(m,left){return F.updateDoc(ref,{mv:F.arrayUnion({m:JSON.stringify(m),by:side,left:Math.round(left||0),i:Date.now()+Math.random()}),offer:null}).catch(()=>{})},
    next(){return new Promise(r=>{waiter=e=>r({m:JSON.parse(e.m),left:e.left});flush()})},
    offer(){return F.updateDoc(ref,{offer:side}).catch(()=>{})},
    decline(){return F.updateDoc(ref,{offer:null}).catch(()=>{})},
    end(res){closed=true;return F.updateDoc(ref,{res}).catch(()=>{})},
    listen(o){onEnd=o.end;onOffer=o.offer},
    close(){closed=true;unsub()}}}

/* ---------- 상대(컴퓨터): 사람처럼 이름·점수를 갖고, 생각하는 시간을 쓴다 ---------- */
const NICK_A=['바람','달빛','별빛','고요','푸른','하얀','검은','작은','느린','빠른','조용한','새벽','노을','은하','구름','파도','솔','강','들','산'];
const NICK_B=['수','돌','곰','늑대','여우','매','학','범','토끼','고래','나무','사자','기사','장군','선비','나그네','길','꽃','비','눈'];
function fakeName(){const r=Math.random;return r()<.5?NICK_A[r()*NICK_A.length|0]+NICK_B[r()*NICK_B.length|0]+(r()<.6?String(r()*99|0):''):
  ['go','lee','kim','park','choi','jung','han','yoon','kang','cho'][r()*10|0]+String(100+(r()*9900|0))}
function botNet(g){let R=null;const myR=Online.on?Online.rating(g):R0,rate=Math.round(myR+(Math.random()*160-80)),lv=lvOf(rate),side=Math.random()<.5?0:1;
  const think={chess:[1500,9000],janggi:[1500,9000],baduk:[1200,7000],omok:[1000,6000]}[g]||[1000,5000];
  let onEnd=null,low=0;
  return{human:false,side,name:fakeName(),rate,g,lv,
    bind(r){R=r},send(){},offer(){},decline(){},end(){},close(){},listen(o){onEnd=o.end},
    async next(st,opts,states){const t0=Date.now(),n=states.length,early=n<6?.4:1,
        want=think[0]+Math.random()*(think[1]-think[0])*early;
      const m=await R.ai(st,lv+1,{...opts,level:lv+1});
      /* 크게 진 판이면 사람처럼 돌을 던진다 */
      if(R.evalPos&&n>20&&Math.random()<.5){const e=await R.evalPos(st);if(e){const mine=(R.colorOf?R.colorOf(st,1-side):1-side)===0?e.wr:1-e.wr;low=mine<.03?low+1:0;if(low>=2)return{resign:true}}}
      const el=Date.now()-t0;if(el<want)await new Promise(r=>setTimeout(r,want-el));
      return{m}},
    /* 무승부 제안을 받으면 자기 쪽 승률로 판단 */
    async wantDraw(st){if(!R.evalPos)return false;const e=await R.evalPos(st);if(!e)return false;const c=R.colorOf?R.colorOf(st,1-side):1-side;return(c===0?e.wr:1-e.wr)<=.55}}}

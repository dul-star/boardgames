'use strict';
/* 페어리 스톡피시(장기 엔진, wasm32-wasi 단일 스레드) 일꾼 */
async function loadFSF(bytes,onLine){
  let mem,buf='';const dec=new TextDecoder(),enc=new TextEncoder();
  const dv=()=>new DataView(mem.buffer),t0=Date.now();
  const wasi={
    fd_write(fd,iov,n,out){const d=dv();let w=0;for(let i=0;i<n;i++){const p=d.getUint32(iov+i*8,true),l=d.getUint32(iov+i*8+4,true);buf+=dec.decode(new Uint8Array(mem.buffer,p,l));w+=l}
      d.setUint32(out,w,true);let k;while((k=buf.indexOf('\n'))>=0){onLine(buf.slice(0,k));buf=buf.slice(k+1)}return 0},
    fd_read(fd,iov,n,out){dv().setUint32(out,0,true);return 0},
    fd_close:()=>0,fd_seek:()=>70,fd_fdstat_get(fd,p){if(fd>2)return 8;const d=dv();d.setUint8(p,2);d.setUint16(p+2,0,true);d.setBigUint64(p+8,0n,true);d.setBigUint64(p+16,0n,true);return 0},
    fd_fdstat_set_flags:()=>0,fd_prestat_get:()=>8,fd_prestat_dir_name:()=>8,fd_filestat_get:()=>8,path_open:()=>44,path_filestat_get:()=>44,
    environ_sizes_get(a,b){const d=dv();d.setUint32(a,0,true);d.setUint32(b,0,true);return 0},environ_get:()=>0,
    args_sizes_get(a,b){const d=dv();d.setUint32(a,0,true);d.setUint32(b,0,true);return 0},args_get:()=>0,
    clock_time_get(id,pr,out){dv().setBigUint64(out,BigInt(Math.round((id===0?Date.now():Date.now()-t0+1000)*1e6)),true);return 0},
    clock_res_get(id,out){dv().setBigUint64(out,1000000n,true);return 0},
    random_get(p,l){const a=new Uint8Array(mem.buffer,p,l);for(let i=0;i<l;i++)a[i]=Math.random()*256;return 0},
    proc_exit(){throw new Error('exit')},sched_yield:()=>0,poll_oneoff:()=>52};
  const imports={wasi_snapshot_preview1:new Proxy(wasi,{get:(t,k)=>t[k]||(()=>52)})};
  const{instance}=await WebAssembly.instantiate(bytes,imports),X=instance.exports;mem=X.memory;
  X._initialize();X.fsf_init();
  return function cmd(s){const b=enc.encode(s+'\0'),p=X.fsf_alloc(b.length);new Uint8Array(mem.buffer,p,b.length).set(b);X.fsf_cmd(p);X.fsf_free(p)}}
let cmd=null,lines=[];
const boot=(async()=>{const bytes=await(await fetch('../fsf/fsf.wasm')).arrayBuffer();
  cmd=await loadFSF(bytes,l=>lines.push(l));
  cmd('setoption name UCI_Variant value janggicasual');cmd('setoption name Use NNUE value false');cmd('setoption name Skill Level value 20')})();
boot.then(()=>postMessage({ready:true}),()=>postMessage({ready:false}));
function ask(q){cmd('position fen '+q.fen);lines=[];cmd('go '+(q.depth?'depth '+q.depth+' ':'')+'movetime '+q.ms);
  let sc=null,best=null;for(const l of lines){let m;if((m=/score (cp|mate) (-?\d+)/.exec(l)))sc={t:m[1],v:+m[2]};if((m=/^bestmove (\S+)/.exec(l)))best=m[1]}
  return{best,sc}}
onmessage=async e=>{let r=null;try{await boot;r=ask(e.data.q)}catch(err){r={err:String(err)}}postMessage({id:e.data.id,r})};

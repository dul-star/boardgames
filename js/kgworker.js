'use strict';
/* 카타고(WebAssembly) 일꾼: 질문을 받으면 분석 결과를 돌려준다 */
importScripts('../kg/katago.js');
let query=null;
const boot=(async()=>{
  const M=await KataGoModule({locateFile:p=>'../kg/'+p,print(){},printErr(){}});
  const t=await(await fetch('../kg/go-net.txt')).text(),buf=new Uint8Array(t.length/4*3-(t.endsWith('==')?2:t.endsWith('=')?1:0));
  for(let i=0,o=0;i<t.length;i+=4e6){const c=atob(t.slice(i,i+4e6));for(let j=0;j<c.length;j++)buf[o++]=c.charCodeAt(j)}
  M.FS.writeFile('/net.bin.gz',buf);
  if(!M.cwrap('kg_init','number',['string'])('/net.bin.gz'))throw new Error('init');
  query=M.cwrap('kg_query','string',['string'])})();
boot.then(()=>postMessage({ready:true}),()=>postMessage({ready:false}));
onmessage=async e=>{let r=null;try{await boot;r=JSON.parse(query(JSON.stringify(e.data.q)))}catch(_){}postMessage({id:e.data.id,r})};

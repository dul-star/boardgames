'use strict';
/* 랩피(오목 엔진, WebAssembly) 일꾼: Gomocup 규약으로 묻고 답을 돌려준다 */
importScripts('../rf/rapfi.js');
let M=null,lines=[],rule=-1;
const boot=(async()=>{
  const[cfg,mdl]=await Promise.all([fetch('../rf/config.txt').then(r=>r.text()),fetch('../rf/model.txt').then(r=>r.text())]);
  const bin=Uint8Array.from(atob(mdl.trim()),c=>c.charCodeAt(0));
  M=await Rapfi({locateFile:p=>p.endsWith('.wasm')?'../rf/rapfi.wasm':'../rf/'+p,onReceiveStdout:l=>lines.push(l),onReceiveStderr(){},onExit(){},
    preRun:[m=>{m.FS.writeFile('config.toml',cfg);m.FS.writeFile('model210901.bin',bin)}]})})();
boot.then(()=>postMessage({ready:true}),()=>postMessage({ready:false}));
function ask(q){
  if(q.rule!==rule){M.sendCommand('START 15');M.sendCommand('INFO rule '+q.rule);rule=q.rule}
  M.sendCommand('INFO timeout_match 100000000');M.sendCommand('INFO time_left 100000000');
  M.sendCommand('INFO timeout_turn '+q.ms);M.sendCommand('INFO max_node '+(q.nodes||0));
  lines=[];
  M.sendCommand('BOARD\n'+q.stones.map(s=>s.join(',')).join('\n')+'\nDONE');
  for(let i=lines.length-1;i>=0;i--){const m=/^(\d+),(\d+)$/.exec(lines[i].trim());if(m)return{x:+m[1],y:+m[2],log:lines.slice(-4)}}
  return{log:lines.slice(-6)}}
onmessage=async e=>{let r=null;try{await boot;r=ask(e.data.q)}catch(err){r={err:String(err)}}postMessage({id:e.data.id,r})};

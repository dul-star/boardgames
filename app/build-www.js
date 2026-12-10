// 웹 게임(/home/claude/chess 또는 SRC)을 www로 복사한다. 엔진 원본 소스(fsf/source)·서버 설정은 빼고, 엔진은 따로 된 파일로 싣는다.
const fs=require('fs'),path=require('path');
const SRC=process.env.SRC||path.join(__dirname,'web'),OUT=path.join(__dirname,'www');
const skip=new Set(['server','source','.git']);
fs.rmSync(OUT,{recursive:true,force:true});
(function cp(a,b){fs.mkdirSync(b,{recursive:true});for(const f of fs.readdirSync(a)){if(skip.has(f))continue;const s=path.join(a,f),d=path.join(b,f);fs.statSync(s).isDirectory()?cp(s,d):fs.copyFileSync(s,d)}})(SRC,OUT);
console.log('www 준비 완료');

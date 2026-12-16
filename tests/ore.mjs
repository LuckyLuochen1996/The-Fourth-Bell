import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

for(const both of [false,true]){
 const j=new Journal(()=>({getItem:()=>null,setItem:()=>{}}))
 const p=j.data.profile
 p.ore=1000
 for(let n=0;n<30;n++){
   for(const track of both?['attack','life','gun','blade']:['attack','life','gun'])assert(j.upgrade(track,n))
   if((n+1)%10===0)console.log(both?'dual':'single',n+1,1000-p.ore)
 }
 assert.equal(1000-p.ore,both?910:700)
}

import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const js=buildSync({stdin:{contents:"export {Run} from './run'; export {rig,cut,puppet,curtainPose} from './theatre'",resolveDir:'src'},platform:'node',bundle:true,format:'esm',write:false}).outputFiles[0].contents
const {Run,rig,cut,puppet,curtainPose}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
const g=new Run()
g.playTheatre()
g.time=1
const s=g.theatre,a=g.player
Object.assign(a,{x:2210,y:276,roll:0,immune:0})
g.camera=1950
const times=[]
const advance=()=>rig(g,()=>{},()=>times.push(g.time))
advance();assert.equal(times.length,0)
cut(g,1)
for(let i=1;i<=1296;i++){
 g.time=1+i/120
 advance()
}
assert.equal(times.length,3)
for(const t of times)assert(curtainPose(t,1).descending)
for(const x of [2170,2250,2210]){
 a.x=x;a.roll=x===2210?.2:0
 for(let i=0;i<432;i++){g.time+=1/120;advance()}
}
assert.equal(times.length,3)
a.roll=0;a.x=2130
const e=g.enemies.find(v=>v.kind==='sentry'&&v.x===2080)
Object.assign(e,{phase:'idle',time:0})
g.enemies=[e]
g.time=1
let hits=0
for(let i=0;i<110;i++){
 if(i===63)a.x=2020
 puppet(g,e,()=>hits++)
}
assert.equal(e.target.x,2130);assert.equal(hits,0)
assert(!s.cues.some(c=>c.kind==='dust'&&c.x===2130))
console.log('3 descents, no rest, rise, roll or side hits. Crane attack stays at committed target.')

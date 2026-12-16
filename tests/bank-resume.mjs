import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))

for(const chapter of [0,1,2,3])for(const revive of [false,true]){
 const g=new Run()
 g.stats.life=10;g.stats.revive=revive
 if(chapter===0)g.start(0)
 else if(chapter===3)g.playTheatre()
 else g.beginTrip(g.nextChapter(chapter-1))
 const id='probe'
 const snapshot=()=>structuredClone(g.theatreSave??g.tripSave??g.checkpoint)
 const resume=data=>chapter===3?g.playTheatre(false,data):chapter?g.beginTrip(data):g.restore(data)
 g.prize(id,0,0,10)
 g.hurt(true,revive?9999:Math.ceil(g.maxHp*.72))
 assert.equal(g.bag.stash.ore,0)
 assert(!snapshot().boons.paid.includes(g.map.name+'/'+id),'unbanked credit in chapter '+(chapter+1))
 resume(snapshot())
 assert(g.boons[revive?'revived':'guarded'])
 g.prize(id,0,0,10)
 assert.equal(g.bag.pending,10)
 g.hurt(true,9999)
 assert.equal(g.bag.stash.ore,7)
 resume(snapshot());g.prize(id,0,0,10)
 assert.equal(g.bag.pending,0)
}
const mem=new Map(),storage=()=>({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)})
const j=new Journal(storage)
j.data.profile.ore=47;j.sync()
mem.set('fernfall.ember.v1','bad')
const fallback=new Journal(storage)
assert.equal(fallback.data.profile.ore,47)
assert(fallback.warning)
console.log('4 chapters x guard/revive, pending ore rollback, death deposit deduplication, backup recovery passed')

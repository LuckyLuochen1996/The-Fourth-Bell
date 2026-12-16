import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {foePose,observeFoe,windSpan} from './foePose';export * from './survey';export {Run} from './run';export {initial} from './crossing';export {orb} from './metamorph'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false})
const mod={};Function('module',code.outputFiles[0].text)(mod)
const {foePose,observeFoe,windSpan,Run,initial,orb}=mod.exports
const hit=(g,e,damage)=>g.hitEnemy(e,damage,e,'#fff')
const ticks=(g,n)=>{for(let i=0;i<n;i++)g.tick({axis:0})}

const api=mod.exports
{
 const g=new Run();g.start(0)
 assert.equal(g.invincible,false)
 assert(api.routeSummary(g).includes('宝箱未开'))
 g.prize('test',0,0,13)
 assert.equal(g.bag.retained,9)
 g.hurt(true,99999);assert.equal(g.deathOre,9)
 ticks(g,420);assert.equal(g.mode,'play')
 g.prize('test',0,0,13);assert.equal(g.bag.pending,0)
 assert.equal(g.bag.stash.ore,9)
 console.log('Street death, bank, restart and dedup OK')
}

{
 const g=new Run();g.beginTrip(initial(0))
 assert(api.routeSummary(g).includes('巡卫箱 0/2'))
 g.journey.spent.push('coffer','loft','2310')
 assert(api.routeSummary(g).includes('巡卫箱 2/2'))
}

{
 const g=new Run();g.beginTrip(initial(1))
 g.journey.depth=2
 assert(api.routeSummary(g).includes('捷径贯通'))
}

{
 const g=new Run();g.playTheatre()
 assert(api.routeSummary(g).includes('0/4'))
 g.theatre.release[1]=0;assert(api.routeSummary(g).includes('1/4'))
}

function vault(id){
 const g=new Run();g.playValley(false,false,g.passEntry(false,id),id)
 assert.equal(g.invincible,false)
 g.valley.plumes=5;g.loot.at(-1).taken=true
 assert(api.routeSummary(g).includes('2/3')&&api.routeSummary(g).includes('1/2'))
 g.markPass()
 const state=structuredClone(g.valleySave)
 g.playValley(false,false,state,id)
 assert(g.loot.at(-1).taken&&g.valley.plumes===5)
}
vault(5)
vault(6)
vault(7)
vault(8)

vault(9)

for(const mask of [0,1,2,3]){
 const g=new Run()
 g.playValley(false,false,g.passEntry(false,10),10)
 g.valley.relics=mask;g.markPass()
 g.playValley(false,false,structuredClone(g.valleySave),10)
 const n=[0,1,1,2][mask]
 assert(api.routeSummary(g).includes('宝物 '+n+'/2'))
 if(n)assert(api.routeSummary(g).includes('−'+n*10+'%'))
 g.valley.side=1;assert(api.routeSummary(g).includes('返回王城'))
}

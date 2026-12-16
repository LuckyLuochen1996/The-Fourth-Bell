import {stageFight} from '../../../tests/troupe.mjs'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({entryPoints:['src/run.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {Run}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
const show=()=>{
 const g=new Run()
 Object.assign(g.stats,{life:40,attack:40})
 Object.assign(g.forge,{gun:40,blade:40})
 g.playTheatre()
 return g
}

let seed=187
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const blade of [false,true]){
 const g=show()
 g.stats.crit=15;g.stats.gifts.fill(2,0,3);g.stats.skills={gun:[5,5,5],blade:[5,5,5]}
 g.openStage()
 g.player.melee=blade
 let awakened=false
 for(let i=0;i<12000&&g.mode==='play';i++){
   const e=g.boss
   stageFight(g,i,blade)
   if(e?.awake)awakened=true
 }
 console.log(blade?'blade':'gun',g.mode,g.player.hp,g.boss?.hp,g.boss?.barrier,awakened,g.elapsed)
 assert(awakened);assert.equal(g.mode,"won")
}

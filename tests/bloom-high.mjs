import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({entryPoints:['src/run.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {Run}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
const show=()=>{
 const g=new Run()
 Object.assign(g.stats,{life:60,attack:60})
 Object.assign(g.forge,{gun:60,blade:60})
 g.playValley(false,false,undefined,6)
 return g
}

let seed=187
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)


const g=show()
const starts=[218,430,655,935,1350,1560,1820,2010,2720,3130,3320,3580]
let last=-1
for(let i=0;i<3500&&g.mode==='play'&&g.player.x<3850;i++){
 const a=g.player
 if(a.floor&&a.y!==last){last=a.y;console.log('land',Math.round(a.x),a.y,g.valley.plumes)}
 const jump=a.floor&&a.x>=starts[0]
 if(jump)starts.shift()
 g.tick({axis:1,jump,holdingJump:true,holdingFire:true,fire:i%16===0,skill:i===750})
}
console.log(g.mode,g.player.x,g.valley.plumes,starts)
assert.equal(g.valley.plumes,7)

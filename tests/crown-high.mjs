import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({entryPoints:['src/run.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {Run}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
let seed=410
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const id of process.argv.slice(2).map(Number)){
 const g=new Run()
 Object.assign(g.stats,{life:90,attack:90});Object.assign(g.forge,{gun:90,blade:90})
 g.playValley(false,false,undefined,id)
 const a=g.player
 const route=id===9?[[351,207],[540,157],[730,157],[900,120],[2075,195],[2430,128],[3690,201],[3990,124]]:[[370,207],[580,159],[840,137],[2200,197],[2410,128],[4180,197],[4300,123]]
 for(const [x,y] of route){
   for(let t=0;t<2600&&g.mode==='play';t++){
     const dx=x-a.x
     if(Math.abs(dx)<6&&a.floor&&a.y===y)break
     const wall=g.map.blocks.some(b=>!b.ledge&&b.top<a.y&&b.left>a.x&&b.left-a.x<45)
     const jump=a.floor?(wall||Math.abs(dx)<235&&a.y>y||Math.abs(dx)>65&&Math.abs(dx)<182&&a.y===y):a.airJump&&a.vy>0&&a.y>y-8&&Math.abs(dx)<120
     g.tick({axis:Math.abs(dx)<3?0:Math.sign(dx),jump,holdingJump:true,fire:t%17===0,holdingFire:true,skill:t%700===30})
   }
   console.log(id,x,Math.round(a.x),a.y,g.valley.plumes)
   assert(Math.abs(a.x-x)<6&&a.floor&&a.y===y)
 }
 assert.equal(g.valley.plumes,7)
}
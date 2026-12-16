import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({entryPoints:['src/run.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {Run}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
const show=()=>{
 const g=new Run()
 Object.assign(g.stats,{life:55,attack:55})
 Object.assign(g.forge,{gun:55,blade:55})
 g.playValley()
 return g
}

let seed=187
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

const step=(g,n)=>{while(n--)g.tick({axis:0})}
const fly=(g,axis)=>{
 let stuck=0
 for(let i=0;i<5400&&g.mode==='play'&&!g.valley.arena;i++){
   const a=g.player,prior=a.x
   if(axis<0&&a.x<110)return
   const jump=a.floor&&g.map.blocks.some(b=>!b.ledge&&(axis>0?b.left-a.x:a.x-b.right)>0&&(axis>0?b.left-a.x:a.x-b.right)<48&&b.top<a.y)
   g.tick({axis,jump,holdingJump:true,holdingFire:true,fire:i%16===0,skill:i%970===150,roll:i%485===40})
   if(a.x===prior)stuck++;else stuck=0
   if(stuck>60)break
 }
 console.log(g.mode,g.player.x,g.player.y,g.player.hp,g.valley.flag,g.valley.arena)
}
const g=show()
g.stats.crit=15;g.stats.gifts.fill(2,0,4);g.stats.skills={gun:[5,5,5],blade:[5,5,5]}
fly(g,1)
assert(g.valley.arena)
g.hurt(true,9999);g.skip();step(g,1);g.skip();step(g,4)
assert.equal(g.player.x,4410)
fly(g,-1)
assert(g.player.x<111)
{
 const h=show()
 Object.assign(h.player,{x:594,y:276,floor:true})
 h.tick({axis:0,jump:true,holdingJump:true});assert(h.player.vy< -550)
 for(const [x,y] of [[1030,119],[2260,123],[3480,112]]){Object.assign(h.player,{x,y,floor:true});step(h,2)}
 assert.equal(h.valley.plumes,7);assert.equal(h.shield,3)
 const b=h.map.blocks.find(b=>b.fragile)
 Object.assign(h.player,{x:b.left+20,y:b.top,floor:true})
 step(h,65);assert(!h.surfaces.includes(b))
 step(h,280);assert(h.surfaces.includes(b))
}
for(const blade of [false,true]){
 seed=187
 const g=show()
 g.stats.crit=15
 g.playValley(true)
 g.player.melee=blade
 let awakened=false
 for(let i=0;i<12000&&g.mode==='play';i++){
   const e=g.boss,a=g.player,dx=e.x-a.x,d=Math.abs(dx),side=Math.sign(dx)
   const incoming=g.bullets.some(b=>b.hostile&&Math.hypot(b.x-a.x,b.y-a.y+18)<48)
   const jump=blade?a.floor&&(a.y>e.y+36&&d<126||e.phase==='warn'&&e.time<.31&&e.attack!==2):a.floor&&(
     e.phase==='warn'&&e.attack===0&&e.time<.14||
     e.phase==='warn'&&e.attack===2&&e.time<.08||
     e.phase==='strike'&&e.attack===2&&e.time<.28||
     incoming&&a.wardCD>0)
   const roll=blade?e.phase==='warn'&&e.attack===2&&e.time<.11:e.phase==='strike'&&e.attack===0&&d<70&&a.floor
   const axis=a.face!==side||d>32?side:0
   g.tick({axis,jump,holdingJump:true,roll,guard:!blade&&incoming&&!a.wardCD,fire:i%22===0,holdingFire:true,skill:d<155&&!g.skillWait&&Math.abs(a.y-e.y)<36})
   if(e.awake)awakened=true
 }
 console.log(blade?'blade':'gun',g.mode,g.player.hp,g.boss?.hp,g.boss?.barrier,awakened,g.elapsed)
 assert(awakened);assert.equal(g.mode,'won');assert.equal(g.stats.moons,0);assert.equal(g.stats.defeated,0)
}

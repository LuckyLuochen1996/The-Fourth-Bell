import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({entryPoints:['src/run.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {Run}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
const show=()=>{
 const g=new Run()
 Object.assign(g.stats,{life:30,attack:30})
 Object.assign(g.forge,{gun:30,blade:30})
 g.playTheatre()
 return g
}
const frames=(g,n)=>{while(n--)g.tick({axis:0})}
{
 const g=show(),s=g.theatre,a=g.player
 Object.assign(a,{x:380,y:s.lift.top,floor:true})
 frames(g,80)
 assert.equal(a.y,s.lift.top)
 Object.assign(a,{x:512,y:162,floor:true,melee:true})
 g.tick({axis:0,fire:true});frames(g,26)
 assert(s.release[0]>=0,'blade release')
 frames(g,70)
 assert(s.struck&&!g.enemies.some(e=>e.spawn===0))
 Object.assign(a,{x:1570,y:276,floor:true})
 frames(g,2);assert(s.lit)
 Object.assign(a,{x:2050,y:276,floor:true,melee:false,face:1})
 g.autoAim=false
 g.tick({axis:0,fire:true});frames(g,24)
 assert(s.release[1]>=0,'gun release')
 g.hurt(true,999)
 g.skip();frames(g,1);g.skip();frames(g,4)
 assert.equal(g.player.x,1570);assert(g.theatre.lit&&g.theatre.struck)
 assert.equal(g.theatre.release[1],-1)
 assert.equal(g.mode,'play')
 g.enter('street');assert(!g.theatre)
}
{
 const g=show()
 let jump=0
 for(let i=0;i<5300&&!g.theatre.arena&&g.mode==='play';i++){
   const a=g.player
   const leap=jump===0&&a.x>917||jump===1&&a.x>2315||jump===2&&a.x>3850||jump===3&&a.x>4655
   if(leap)jump++
   g.tick({axis:1,jump:leap,holdingJump:true,fire:i%19===0,skill:i===300,roll:i===80||i===820})
 }
 console.log(g.mode,g.player.x,g.theatre.lit,g.stats.clears)
 assert(g.theatre.arena);assert.equal(g.theatreSave.checkpoint,5350)
 assert.equal(g.boss.hp,32000)
 assert.equal(g.stats.clears,0)
 assert(!g.tripSave)
}
console.log('Theatre lift, blade, falling weight, gun, curtain, checkpoint rollback, traversal and stage entry passed')

{
 const g=show()
 Object.assign(g.player,{x:5350,y:276,floor:true})
 frames(g,1)
 let j=0
 for(let i=0;i<5400&&g.mode==='play'&&g.player.x>100;i++){
   const leap=g.player.x<[4854,4052,2490,1084][j]
   if(leap)j++
   g.tick({axis:-1,jump:leap,holdingJump:true,holdingFire:true,skill:i%960===0})
 }
 assert(g.player.x<=100,'return path '+g.player.x)
 assert.equal(g.theatre.checkpoint,5350)
}
{
 const g=show()
 Object.assign(g.player,{x:5350,y:276,floor:true})
 frames(g,1);g.openStage()
 g.hurt(true,9999);g.skip();frames(g,1);g.skip();frames(g,4)
 assert.equal(g.player.x,5350);assert(!g.boss)
 g.openStage()
 const e=g.boss
 g.hitEnemy(e,16001,e,'#fff')
 assert.equal(e.hp,16000);assert(!e.barrier)
 frames(g,240);assert(e.awake);assert.equal(g.enemies.length,10)
 for(const d of g.enemies.slice(0,8))g.hitEnemy(d,99999,d,'#fff')
 frames(g,1);assert.equal(g.boss,e)
 const attacks=new Set()
 for(let i=0;i<1350;i++){
   g.player.immune=1;frames(g,1)
   if(e.phase==='warn')attacks.add(e.attack)
 }
 assert.deepEqual([...attacks],[2,3,0])
 g.hitEnemy(e,99999,e,'#fff');frames(g,2)
 assert.equal(g.mode,'won')
 assert.equal(g.stats.moons,4);assert.equal(g.stats.defeated,8)
 assert.equal(g.bag.stash.ore,112)
 frames(g,200);assert.equal(g.stats.moons,4)
 assert(!g.theatreSave)
}
{
 const g=show()
 g.stats.tonics=2
 g.openStage()
 g.hitEnemy(g.boss,99999,g.boss,'#fff')
 frames(g,1);assert.equal(g.mode,'play');assert(g.boss.shift)
 assert.equal(g.stats.tonics,2)
}
console.log('Reverse traversal, final lamp, awakening cycle, excess damage, single settlement passed')

{
 const g=show()
 Object.assign(g.player,{x:3508,y:175,melee:true,floor:true,face:1})
 g.tick({axis:0,fire:true});frames(g,28)
 assert(g.theatre.release[2]>=0)
 Object.assign(g.player,{x:4510,y:276,melee:false,floor:true,face:1})
 g.autoAim=false
 g.tick({axis:0,fire:true});frames(g,30)
 assert(g.theatre.release[3]>=0)
 Object.assign(g.player,{x:5350,y:276,floor:true})
 frames(g,1)
 const h=show();h.playTheatre(false,JSON.parse(JSON.stringify(g.theatreSave)))
 assert.equal(h.theatre.ferry.top,157)
 assert.equal(h.theatre.tilt[0].top,211)
 assert.equal(h.player.x,5350)
 const victim=h.enemies[0]
 h.hitEnemy(victim,99999,victim,'#fff')
 h.hurt(true,9999);h.skip();frames(h,1);h.skip();frames(h,4)
 const restored=h.enemies.find(v=>v.spawn===victim.spawn)
 assert(restored.counted)
 h.hitEnemy(restored,99999,restored,'#fff')
 assert.equal(h.bag.pending,0)
}
console.log('Backstage latches, restored scenery and retry credit passed')

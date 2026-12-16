import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const src=buildSync({stdin:{contents:"export {Run} from './run'; export {trial,stages,setJourney,followJourney} from './wardrobe'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,trial,stages,setJourney,followJourney}=await import('data:text/javascript;base64,'+Buffer.from(src.outputFiles[0].contents).toString('base64'))
const g=new Run()
g.start(0);g.enter('tower')
const e=g.boss
Object.assign(e,{hp:e.max/2+1,x:385,time:.01,round:1})
g.hitEnemy(e,1,{x:e.x,y:252},'#fff')
assert.equal(e.eclipseAt,0)
assert.equal(e.round,0)
Object.assign(g.player,{x:200,y:276,immune:10})
const advance=(n)=>{for(let i=0;i<n;i++)g.enemyStep(e)}
assert(e.shift>0)
for(let i=0;i<240;i++)g.tick({axis:0})
assert(e.awake)
e.time=.01;e.round=1
advance(84)
assert(e.echo&&e.phase==='warn')
assert.equal(g.bullets.length,4)
const aim={...e.target}
g.player.x=515
advance(57)
assert.deepEqual(e.target,aim)
assert.equal(g.bullets.length,7)
assert.equal(new Set(g.bullets.map(b=>b.vy)).size,7)
assert(g.bullets.every(b=>b.vx<0)&&!e.echo&&e.phase==='rest')
g.start(0);g.enter('roof');g.descend()
const m=g.enemies[0]
Object.assign(m,{x:310,face:1,hp:7,attack:1,time:0,phase:'strike'})
Object.assign(g.player,{x:260,y:m.home,immune:4})
g.enemyStep(m)
assert(m.echo&&m.face===-1&&m.phase==='warn')
g.player.x=360
for(let i=0;i<90;i++)g.enemyStep(m)
assert(!m.echo&&m.phase==='rest'&&m.face===-1)
g.start(0);g.descend()
const owl=g.enemies[0]
Object.assign(g.player,{x:270,y:276,vx:204})
Object.assign(owl,{x:380,y:205,time:0,phase:'warn',attack:1,target:{x:270,y:250}})
g.enemyStep(owl)
assert(owl.followUp&&owl.target.x===314)
g.player.vx=-204
g.enemyStep(owl);assert.equal(owl.target.x,314)
for(const [i,stage] of stages.entries()){
  g.start(0)
  const a=g.player
  g.autoAim=false
  const foe=g.enemies.find(x=>x.kind==='hound')
  g.enemies=[foe];g.planks=[];g.surfaces=g.map.blocks
  Object.assign(a,{x:80,y:276,face:1,immune:4})
  Object.assign(foe,{x:165,y:276,home:276,hp:100,time:2,phase:'rest'})
  const before=JSON.stringify(g.forge)
  trial.gun=stage
  g.tick({axis:0,fire:true})
  const style=['standard','heavy','fracture','lance'][Math.floor(i/3)]
  assert.equal(g.bullets[0]?.look,style)
  trial.gun=stage?0:9
  for(let n=0;n<15;n++)g.tick({axis:0})
  assert.equal(g.impacts.length,1)
  assert.equal(g.impacts[0].look,style)
  assert.equal([85,73.75].includes(foe.hp),true)
  assert.equal(a.ammo,11)
  assert.equal(JSON.stringify(g.forge),before)
}
console.log('eclipse, 4+3 locked fan, single reverse sweep, elite lead and 10 real shots with mid-flight swap passed')

for(const type of ['boss','elite','ordinary']){
 g.start(0)
 if(type==='boss')g.enter('tower')
 if(type==='elite'){g.enter('roof');g.descend()}
 const target=g.enemies[0],point={x:target.x,y:target.y-15}
 Object.assign(target,{phase:'rest',time:.08,hp:20,awake:type==='boss'})
 const hit=blade=>g.hitEnemy(target,1,point,'#fff',blade,false,!blade)
 hit(false);hit(false)
 assert.equal(target.recoveryHold,undefined)
 g.time+=1.21;hit(true)
 assert.equal(target.recoveryHold,undefined)
 hit(false)
 if(type==='ordinary'){assert.equal(target.recoveryHold,undefined);continue}
 assert.equal(target.recoveryHold,.22)
 for(let i=0;i<12;i++)g.enemyStep(target)
 assert.equal(target.phase,'rest')
 assert.equal(target.recoveryHold,0)
 hit(true)
 assert.equal(target.recoveryHold,0)
 for(let i=0;i<26;i++)g.enemyStep(target)
 assert.equal(target.phase,'idle')
}
console.log('one recovery extension only; same-weapon, ordinary and late hits excluded')

setJourney(true)
for(const [kills,stage] of [[0,1],[4,1],[5,3],[9,3],[10,6],[14,6],[15,9],[30,9],[0,1]]){
 followJourney(kills)
 assert.deepEqual(trial,{blade:stage,gun:stage})
}
setJourney(false)
assert.deepEqual(trial,{blade:0,gun:0})
console.log('cosmetic milestones, new-run reset and opt-out passed')

import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'

const bundled=buildSync({stdin:{contents:"export {Run} from './run';export * from './hazards'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,deviceFrame,ignite,jet,jetTime}=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].contents).toString('base64'))
const g=new Run()
const step=(count=1,input={})=>{for(let i=0;i<count;i++)g.tick({axis:0,...input})}
function room(area,x,y=276){
  g.start(0)
  g.enter(area)
  g.enemies=[]
  Object.assign(g.player,{x,y})
  return g.player
}
for(const layout of [0,7]){
  g.start(layout)
  for(const area of ['street','roof','drain']){
    g.enter(area)
    for(const d of g.map.devices){
      const r=d.kind==='mud'?d.width/2:14
      assert(g.map.blocks.some(b=>!b.ledge&&b.top===d.y&&d.x-r>b.left&&d.x+r<b.right))
      assert(!g.map.spikes.some(([l,h])=>l<=d.x+r&&h>=d.x-r))
      for(let i=0;i<480;i++){
        const frame=deviceFrame(d,i/120)
        if(frame?.kind==='coil'&&frame.active){
          assert(!g.map.blocks.some(b=>b.ledge&&d.x+10>b.left&&d.x-10<b.right&&frame.y-frame.radius<b.top+12&&frame.y+frame.radius>b.top))
        }
      }
    }
  }
}
let p=room('street',1643)
step(4)
assert.equal(p.hp,100)
g.time=2.9
step()
assert.equal(p.hp,82)
step(69)
assert.equal(p.hp,82)
p=room('street',1643)
g.time=2.9
step(1,{roll:true,axis:1})
step(38,{axis:1})
assert.equal(p.hp,100)
p=room('roof',1117,220)
g.time=.425
step()
assert.equal(p.hp,100)
g.time=2.91
step(2)
assert.equal(p.hp,82)
p=room('roof',1117,220)
g.time=2.91
step(1,{roll:true,axis:-1})
step(20)
assert.equal(p.hp,100)
p=room('drain',1347)
step(1,{axis:1})
assert.equal(p.vx,204*.68)
step(1,{axis:1,jump:true})
assert.equal(p.vx,204)
assert(p.vy< -400)
p=room('drain',1347)
step(1,{axis:1,roll:true})
assert.equal(p.vx,350)
console.log('Devices supported on both layouts. Flame vents, coil height, rolls and mud motion verified')

function sentry(x,playerX,phase='strike'){
  g.start(0)
  const e=g.enemies.find(e=>e.kind==='sentry')
  Object.assign(e,{x,y:276,home:276,min:20,maxX:415,phase,time:phase==='strike'?jetTime-.24:.02,attack:3,face:1})
  g.enemies=[e]
  g.player.x=playerX
  return e
}
let e=sentry(193,277)
assert.equal(jet(e,g.surfaces).width,27)
step(20)
assert.equal(g.player.hp,100)
e=sentry(92,157,'idle')
step(4)
assert.equal(e.attack,3)
assert.equal(e.phase,'warn')
step(80)
assert.equal(g.player.hp,100)
step(55)
assert.equal(g.player.hp,82)
step(45)
assert.equal(e.phase,'rest')
const anchor=e.x
step(47)
assert.equal(e.x,anchor)
// Start close enough that the roll carries the actor past the sentry body.
e=sentry(92,154)
step(1,{roll:true,axis:-1})
step(52,{axis:-1})
assert.equal(g.player.hp,82) // immunity ends inside the jet
e=sentry(92,135)
step(1,{roll:true,axis:-1})
step(52,{axis:-1})
assert.equal(g.player.hp,100)
e=sentry(72,212,'idle')
step(108)
assert.equal(g.bullets.filter(b=>b.style==='fireball').length,3)
e=sentry(72,212,'idle')
e.kind='eye'
step(80)
assert(g.bullets.some(b=>b.style==='ice'))
console.log('Close and distant casts, cover, recoil recovery, dodging and ice projectiles verified')

p=room('street',125)
const shot={x:220,y:275,radius:4,life:2,vx:0,vy:174,hostile:true,style:'ember'}
g.bullets.push({...shot})
step()
assert.equal(g.heat.length,1)
assert.equal(g.heat[0].right,232)
p.x=204
step(8)
assert.equal(p.hp,82)
g.mode='pause'
const life=g.heat[0].life
step(30)
assert.equal(g.heat[0].life,life)
g.mode='play'
step(104)
assert(!g.heat.length)
g.bullets.push({...shot,x:229,y:253,vx:174,vy:0})
step(6)
assert(!g.heat.length)
g.bullets.push({...shot,x:213})
step(1,{pulse:true})
assert(!g.heat.length)
assert(!ignite(g.surfaces,240,200,46,.84))
assert.equal(ignite(g.surfaces,419,276,46,.84).right,430)
g.start(0)
g.planks.shift()
g.player.x=g.hatchX
g.heat=[ignite(g.surfaces,104,276,20,.5)]
step(1,{secret:true})
assert(g.inVault&&!g.heat.length&&!g.map.devices)
g.heat=[ignite(g.surfaces,160,276,20,.5)]
step(1,{secret:true})
assert(!g.inVault&&!g.heat.length)
g.enter('tower')
g.boss.round=2
g.boss.time=.01
step(154)
assert(g.bullets.some(b=>b.style==='quake')&&g.heat.length>=6&&g.heat.every(h=>h.span===.42))
g.start()
assert(!g.heat.length&&!g.bullets.length)
console.log('Ember impact, heat limits, pause, pulse, side rooms, boss ground wave and restart verified')

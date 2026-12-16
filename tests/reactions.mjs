import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const bundle=buildSync({entryPoints:['src/run.ts'],platform:'node',bundle:true,format:'esm',write:false})
const {Run,stepTime}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))

for(const kind of ['hound','eye','owl','sentry','mantis','wolf']){
  const g=new Run()
  g.start(0)
  if(kind==='wolf')g.enter('tower')
  if(kind==='mantis'){
    g.enter('roof')
    g.planks.shift()
    g.player.x=g.hatchX
    g.tick({axis:0,secret:true})
  }
  const e=g.enemies.find(enemy=>enemy.kind===kind)
  assert(e)
  g.enemies=[e]
  Object.assign(e,{x:320,phase:'warn',time:.33,speed:0})
  const point={x:e.x-5,y:e.y-12,vx:180}
  // These are visual state checks. The traversal suite uses normal inputs.
  const before=[e.x,e.y,e.time,e.phase,e.attack]
  g.hitEnemy(e,1,point,'#fff')
  assert.deepEqual(before,[e.x,e.y,e.time,e.phase,e.attack])
  assert.equal(e.impact.side,1)
  assert.equal(e.impact.x,-5)
  assert.equal(e.impact.y,-12)
  assert.equal(g.kills,0)
  if(kind==='wolf')e.awake=true
  g.hitEnemy(e,e.hp,{...point,vx:-170},'#fff')
  assert.equal(g.kills,1)
  assert.equal(g.fallen.length,1)
  const remnant=g.fallen[0]
  assert.equal(remnant.body.impact.side,-1)
  assert.equal(remnant.body.phase,'warn')
  assert.equal(remnant.body.time,.33)
  g.mode='pause'
  for(let i=0;i<14;i++)g.tick({axis:0})
  assert.equal(remnant.life,remnant.max)
  g.mode='play'
  for(let i=0;i<Math.ceil(remnant.max/stepTime)+1;i++)g.tick({axis:0})
  assert.equal(g.enemies.length,0)
  assert.equal(g.fallen.length,0)
  assert.equal(g.kills,1)
  if(kind==='wolf')assert.equal(g.mode,'won')
  g.start()
  assert.equal(g.fallen.length,0)
  assert(!g.enemies.some(foe=>foe.impact))
}
const g=new Run()
g.start(0)
g.enemies=[]
g.bullets=[{x:230,y:241,vx:175,vy:0,hostile:true,life:2,radius:4,style:'ice'}]
g.tick({axis:0})
g.tick({axis:0})
assert.equal(g.bullets.length,0)
assert(g.sparks.some(s=>s.element&&s.vx<0))
for(let i=0;i<60;i++)g.tick({axis:0})
assert.equal(g.sparks.length,0)
for(const face of [-1,1]){
  const game=new Run()
  game.forge={gun:10,blade:10}
  game.start(0);game.enter('tower')
  const e=game.boss
  game.player.face=face;game.player.cut=3;game.player.airUp=true
  game.player.x=e.x-face*40
  const point={x:e.x,y:e.y-12,vx:face*400,vy:-160}
  game.hitCount=3
  game.hitEnemy(e,1,point,'#fff',false,false,true)
  const shot=game.impacts.at(-1)
  assert.equal(shot.angle,Math.atan2(-160,face*400))
  assert(shot.special&&!shot.blade&&e.impact.vertical<0)
  game.hitEnemy(e,1,point,'#fff',true)
  const stroke=game.impacts.at(-1)
  assert(stroke.blade&&stroke.special&&stroke.up)
  game.player.face=-face;game.player.airUp=false
  assert.equal(stroke.side,face)
  assert.equal(game.shake,0)
  game.mode='pause'
  const state=JSON.stringify(game.impacts)
  for(let i=0;i<60;i++)game.tick({axis:0})
  assert.equal(JSON.stringify(game.impacts),state)
  game.mode='play'
  for(let i=0;i<25;i++)game.tick({axis:0})
  assert(!game.impacts.length)
  game.hitEnemy(e,1,point,'#fff',false,true)
  assert.equal(game.impacts.length,0)
}
console.log('Directional gun and aerial blade, pause, no camera shake, expiry and burn isolation passed')
console.log('Six fatal poses, incoming direction, unchanged enemy state, pause, cleanup and ice impact passed')

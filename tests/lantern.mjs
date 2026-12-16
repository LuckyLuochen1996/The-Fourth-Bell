import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const built=buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'))
const store=new Map()
const storage=()=>({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)})
const journal=new Journal(storage)
const g=new Run()
g.bag.stash=journal.data.profile
g.onSave=s=>journal.write(s)
const step=(n=1,input={})=>{for(let i=0;i<n;i++)g.tick({axis:0,...input})}
for(let i=0;i<8;i++)for(const area of ['street','roof','drain']){
  g.start(i)
  if(area!=='street'){
    g.mode='choice';g.choose(area);g.pick(0)
  }
  assert.equal(g.checkpoint.area,area)
  const lamp=g.lamp
  assert(g.map.blocks.some(b=>b.top===lamp.y&&b.left<lamp.x&&b.right>lamp.x))
  const target=g.enemies[0]
  g.hitEnemy(target,99999,target,'#fff',false)
  g.breakWood(g.planks[0],0,0,true)
  g.loot[0].taken=true
  Object.assign(g.player,lamp,{ammo:5,melee:true,immune:1})
  g.shield=2
  step(1,{secret:true})
  assert(g.checkpoint.mid)
  assert(!g.nearLamp)
  const saved=new Journal(storage).data.point
  assert.deepEqual(saved,g.checkpoint)
  g.player.ammo=1;g.shield=0
  Object.assign(g.player,{hp:1,floor:false,y:lamp.y-40,immune:0})
  g.hurt()
  assert.equal(g.mode,'dying')
  step(80)
  assert(g.player.floor)
  step(218)
  assert.equal(g.mode,'waking')
  assert.equal(g.player.x,lamp.x)
  assert.equal(g.player.hp,g.maxHp)
  assert.equal(g.player.ammo,5)
  assert.equal(g.shield,2)
  assert(g.player.melee&&g.loot[0].taken)
  assert.equal(g.planks[0].hp,1.5)
  assert.deepEqual(g.owned,saved.owned)
  assert.equal(g.enemies.length,g.map.foes.length)
  assert(!g.bullets.length&&!g.fallen.length&&!g.heat.length)
  g.skip();step(2)
  assert.equal(g.mode,'play')
  g.hitEnemy(g.enemies[0],99999,g.enemies[0],'#fff',false)
  assert.equal(g.cleared,1)
  assert.equal(g.kills,1)
}
for(const area of ['street','roof']){
  g.start(0)
  if(area==='roof'){g.mode='choice';g.choose(area);g.pick(0)}
  const door=g.planks[0]
  g.breakWood(door,0,0,true);g.breakWood(door,0,0,true)
  g.descend()
  g.shield=0;g.player.hp=1;g.hurt()
  g.skip();step();g.skip();step(2)
  assert(!g.inSideRoom)
  assert.equal(g.player.x,82)
  g.descend();g.cleared=g.map.required
  g.leaveSideRoom()
  const p=g.checkpoint
  for(let j=0;j<3;j++){
    g.restore(p);g.skip();step(2)
    assert(!g.hatchOpen)
    assert.equal(g.shield,p.shield)
    assert.equal(g.player.reserve,p.reserve)
    assert(area==='street'?g.vaultDone:g.belfryDone)
  }
}
g.start(5)
Object.assign(g.player,{hp:1,x:465,y:390,floor:false})
step()
assert(g.fell&&g.mode==='dying')
g.skip();step();g.skip();step(2)
assert.equal(g.player.x,82)
g.mode='choice';g.choose('roof');g.pick(0)
g.draft('tower');g.pick(0)
assert.equal(g.checkpoint.area,'roof')
assert(g.checkpoint.mid&&g.checkpoint.towerReady&&g.area==='tower')
assert.equal(g.checkpoint.owned.length,2)
store.set('fernfall.ember.v1','bad')
assert.deepEqual(new Journal(storage).data.point,g.checkpoint)
store.set('fernfall.ember.v1.bak','bad')
assert.equal(new Journal(storage).data.point,null)
g.enemies=[];step()
assert.equal(g.mode,'won')
const win=new Journal(storage).data
assert.equal(win.point,null)
assert(win.profile.wolf)
g.start(0)
assert(new Journal(storage).data.profile.wolf)
const blocked=new Journal(()=>{throw Error()})
blocked.write(g.checkpoint)
assert(blocked.warning&&blocked.data.point)
console.log('24 checkpoints, airborne and pit deaths, side room rollback, rewards, profile, corruption and storage failure passed')

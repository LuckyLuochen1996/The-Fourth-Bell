import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const js=buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal';export {caches,districts} from './satchel'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,caches,districts}=await import('data:text/javascript;base64,'+Buffer.from(js.outputFiles[0].contents).toString('base64'))
const data=new Map()
const storage=()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)})
const session=()=>{
  const j=new Journal(storage),g=new Run()
  g.bag.stash=j.data.profile
  g.onSave=p=>j.write(p)
  if(j.data.point){g.restore(j.data.point);g.skip();step(g,2)}
  return g
}
function step(g,n=1,input={}){while(n--)g.tick({axis:0,...input})}
function die(g){
  Object.assign(g.player,{hp:1,immune:0});g.shield=0;g.hurt()
  g.skip();step(g);g.skip();step(g,2)
  assert.equal(g.mode,'play')
}
const kill=(g,e)=>g.hitEnemy(e,99999,e,'#fff')
const starts={street:[[1236,276],[2350,221]],roof:[[2420,194],[907,201]],drain:[[879,276],[2318,276]]}
for(let i=0;i<8;i++)for(const id of districts){
  data.clear()
  let g=session()
  g.start(i);g.enter(id);g.save()
  const visit=(key,index)=>{
    const [x,y]=caches[id][key]
    const [u,v]=starts[id][index]
    assert(g.map.blocks.some(b=>b.top===v&&b.left<=u&&b.right>=u))
    assert(g.map.blocks.some(b=>b.top===y&&b.left<=x&&b.right>=x))
    Object.assign(g.player,{x:u,y:v,floor:true,immune:2,vx:0,vy:0})
    const prev=g.bag.pending
    for(let t=0;t<155;t++){
      step(g,1,{axis:g.player.x<x-1?1:0,jump:t===0||t===39&&v-y>80,holdingJump:true})
      if(g.player.floor&&g.player.y===y&&Math.abs(g.player.x-x)<2)break
    }
    assert(g.player.floor&&g.player.y===y,id+' '+key+' '+g.player.y)
    assert(!g.nearby&&!g.nearHatch&&!g.nearLamp)
    step(g,3,{down:true})
    assert.equal(g.bag.pending-prev,index?3:4)
    assert(!g.discovery)
  }
  visit('box',0);visit('relic',1)
  assert.equal(g.bag.pending,7)
  die(g)
  assert(g.bag.opened&&g.bag.has(id)&&!g.bag.pending)
  assert.equal(g.bag.secured,4)
  const e=g.enemies.find(e=>e.spawn===1)
  kill(g,e)
  assert.equal(g.bag.pending,1)
  Object.assign(g.player,g.lamp,{floor:true});step(g,1,{secret:true})
  assert.equal(g.checkpoint.mid,true)
  g=session()
  assert(g.bag.opened&&g.bag.has(id))
  assert.equal(g.bag.secured,5)
  kill(g,g.enemies.find(e=>e.spawn===1))
  assert.equal(g.bag.pending,0)
  die(g)
  assert(g.bag.opened&&g.bag.has(id))
  g.start(i);g.enter(id)
  assert(!g.bag.opened&&g.bag.has(id))
  assert.equal(g.bag.stash.ore,5)
  assert.equal(g.bag.secured,0)
}
data.clear()
const g=session()
g.start()
for(const id of districts){
  g.enter(id)
  const b=g.planks[0];g.breakWood(b,0,0,true);g.breakWood(b,0,0,true)
  if(id!=='drain'){
    g.descend();g.leaveSideRoom();assert.equal(g.bag.pending,0)
    g.descend()
    kill(g,g.enemies[0])
    assert.equal(g.bag.pending,3)
    g.leaveSideRoom()
    assert.equal(g.bag.stash.ore,id==='street'?8:19)
    assert(!g.hatchOpen)
  }
  const [x,y]=caches[id].relic
  Object.assign(g.player,{x,y,immune:1});step(g)
  g.save()
}
g.enter('tower');g.save()
kill(g,g.boss);step(g,240);assert(g.boss.awake);kill(g,g.boss);step(g)
assert.equal(g.mode,'won')
assert.equal(g.bag.secured,55)
assert.deepEqual(session().bag.stash.archive,districts)
assert.equal(session().bag.stash.ore,55)
assert.equal(new Journal(storage).data.point,null)
console.log('48 jumps across eight layouts, rollback, reload, repeated kills, unique relics, both elites and victory passed')

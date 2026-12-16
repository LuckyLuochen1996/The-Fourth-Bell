import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const src=buildSync({stdin:{contents:"export {Run} from './run';export {initial,readTrip,slot} from './crossing';export {worlds,action,cell} from './expedition'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,initial,worlds,action,cell,readTrip,slot}=await import('data:text/javascript;base64,'+Buffer.from(src.outputFiles[0].contents).toString('base64'))
const g=new Run()
let saved
globalThis.localStorage={getItem:key=>key===slot?saved:null}
g.onTrip=s=>saved=JSON.stringify(s)
const step=(input={})=>g.tick({axis:0,...input})
const use=()=>step({secret:true})
const wait=n=>{while(n-->0)step()}
const at=(x,y=276)=>Object.assign(g.player,{x,y,vy:0,floor:true})
const die=()=>{g.player.hp=1;g.hurt(true);g.skip();step();g.skip();step();step();assert.equal(g.mode,'play')}
for(const w of [0,1]){
 const old=initial(w)
 delete old.trip.seen;delete old.trip.depth
 for(const layer of [0,1,2]){
  old.trip.layer=layer
  saved=JSON.stringify(old)
  const restored=readTrip()
  assert.deepEqual(restored.trip.seen,[]);assert.equal(restored.trip.depth,0)
  g.beginTrip(restored)
  assert.equal(g.map,worlds[w][layer===2?0:layer])
  if(layer===2)assert(g.map.sites.some(s=>s.kind==='camp'&&g.player.x===s.x))
 }
 const up=worlds[w][0].sites.find(s=>s.kind==='pass')
 const down=worlds[w][1].sites.find(s=>s.kind==='pass')
 g.beginTrip(initial(w))
 at(up.x-12,up.y)
 g.player.melee=!!w
 step({fire:true});wait(35)
 assert.equal(g.journey.depth,0)
 assert(!action(g))
 // Neither a hostile projectile nor the shared pulse can open either latch.
 g.bullets.push({x:up.x+(w?166:0),y:up.y-20,vx:0,vy:0,life:.1,radius:2,hostile:true})
 step({pulse:true});assert.equal(g.journey.depth,0)
 g.visit(1,down.x)
 assert(!action(g));use();assert.equal(g.journey.layer,1)
 const s=initial(w)
 Object.assign(s.trip,{layer:3,depth:1})
 g.beginTrip(s)
 const chest=g.map.sites.find(s=>s.kind==='coffer')
 at(chest.x,chest.y);step()
 const key=cell(3,chest.x,chest.y)
 assert(g.journey.seen.includes(key)&&!g.journey.seen.includes(cell(3,chest.x,276)))
 step({down:true});const stored=readTrip()
 assert.equal(stored.shield,2);assert.equal(stored.reserve,72)
 die()
 assert.equal(g.journey.layer,3);assert(g.journey.seen.includes(key))
 at(chest.x,chest.y);step({down:true})
 assert.equal(g.shield,2);assert.equal(g.player.reserve,72)
 at(g.map.width-82);use()
 assert.equal(readTrip().trip.depth,2)
 at(down.x-40);step();at(down.x);step({down:true});assert.equal(g.player.y,up.y)
 g.beginTrip(readTrip())
 assert.equal(g.player.y,up.y)
 at(up.x-40,up.y);step();at(up.x,up.y);step({down:true});assert.equal(g.player.x,down.x)
 g.beginTrip(initial(w))
 assert.equal(g.journey.depth,0);assert.equal(g.journey.seen.length,1)
}
for(const fields of [{seen:'bad'},{depth:3},{seen:[null]},{layer:3,depth:0}]){
 const s=initial()
 Object.assign(s.trip,fields);saved=JSON.stringify(s);assert(!readTrip())
}
const chamber=w=>{
 const s=initial(w);Object.assign(s.trip,{layer:3,depth:1});g.beginTrip(s)
}
chamber(0)
const bridge=g.map.blocks.find(b=>b.fragile)
at(460,bridge.top);wait(44)
assert(g.player.floor&&g.surfaces.includes(bridge))
wait(25);assert(!g.player.floor&&!g.surfaces.includes(bridge))
assert(g.map.blocks.includes(bridge))
wait(260);assert.equal(g.surfaces.filter(b=>b===bridge).length,1)
chamber(1)
const vent=g.map.traps[0],crab=g.enemies[0]
g.time=1.55-vent.offset
at(vent.x);g.player.immune=0
crab.x=vent.x
step();wait(15)
assert.equal(crab.hp,crab.max-g.budget.hp*.4)
assert.equal(g.player.hp,g.maxHp-g.budget.trap)
assert(!g.fractures.size)
console.log('Legacy checkpoints, invalid saves, locked routes, wrong attacks, reward rollback, survey, shortcuts, bridge recovery and steam damage passed')

import {expeditionRoutes} from './routes.mjs'
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const src=buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing';export {worlds,action} from './expedition'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,initial,worlds,action}=await import('data:text/javascript;base64,'+Buffer.from(src.outputFiles[0].contents).toString('base64'))
const g=new Run()
const step=(input={})=>g.tick({axis:0,...input})
const use=()=>step({secret:true})
for(const [w,zones] of worlds.entries())for(const [i,z] of zones.entries()){
 const s=initial(w);s.trip.layer=i;g.beginTrip(s)
 for(const [x,y] of [...z.boxes,...z.gifts.map(s=>[s.x,s.y]),...z.sites.map(s=>[s.x,s.y]),...z.sites.filter(s=>s.top).map(s=>[s.x,s.top])])
  assert(z.blocks.some(b=>x>=b.left&&x<=b.right&&b.top===y),z.name+x)
 for(const site of z.sites.filter(s=>s.top)){
  Object.assign(g.player,{x:site.x,y:site.y,floor:true,immune:10})
  use();for(let n=0;n<166;n++)step()
  assert.equal(g.player.y,site.top)
  use();for(let n=0;n<166;n++)step()
  assert.equal(g.player.y,site.y)
  use();step();step({jump:true});assert(!g.journey.ride&&g.player.vy<0)
 }
 if(i===2){
  const types=new Set()
  for(let n=0;n<1900;n++){
   g.player.immune=2;step()
   if(g.boss.phase==='warn')types.add(g.boss.attack)
  }
  assert.equal(types.size,3)
 }
}
Object.assign(g.stats,{life:20,attack:20,clears:2});g.forge={gun:20,blade:20}
const {traverse,visit}=expeditionRoutes(g,action)
for(const w of [0,1]){
 const save=initial(w)
 Object.assign(save.trip,{layer:3,depth:1})
 g.beginTrip(save);visit('pass',1)
 assert.equal(g.journey.layer,1)
 assert.equal(g.journey.depth,2)
 assert(!g.journey.spent.includes('coffer'))
 const x=g.player.x;g.player.x=x-36;step();g.player.x=x;step();assert.equal(g.journey.layer,3);visit('pass',0)
 assert.equal(g.journey.layer,0)
 assert.equal(g.player.y,w?148:141)
}
console.log('Lower paths traversed both ways without requiring either coffer')
for(const route of [false,true,'hidden','ridge'])traverse(route)

for(const w of [0,1]){
 g.beginTrip(initial(w))
 const entrance=g.map.sites.find(s=>s.kind==='gate')
 g.player.x=entrance.x;use()
 assert.equal(g.journey.layer,0)
 const lamp=g.map.sites.find(s=>s.kind==='camp')
 g.loot[0].taken=true;step()
 const foe=g.enemies[0]
 g.hitEnemy(foe,99999,foe,'#fff');step()
 g.player.x=lamp.x;use()
 g.player.hp=1;g.hurt(true);g.skip();step();g.skip();step();step()
 assert.equal(g.mode,'play')
 assert.equal(g.player.x,lamp.x)
 const revived=g.enemies.find(e=>e.spawn===0)
 assert(revived?.counted&&g.loot[0].taken)
 g.hitEnemy(revived,99999,revived,'#fff');step()
 assert(g.journey.slain.includes('0-0'))
 assert.equal(g.kills,1)
 g.start(0)
 assert(!g.journey&&g.area==='street')
}
console.log('Locked gates, lamp deaths, no duplicate kills or loot, main route isolation passed')

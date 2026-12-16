import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const js=buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal}=await import('data:text/javascript;base64,'+Buffer.from(js.outputFiles[0].contents).toString('base64'))
const each=['street','roof','drain']
function visit(area,layout=0){
 const g=new Run()
 Object.assign(g.stats,{life:15,attack:15,clears:1});g.forge={gun:15,blade:15}
 g.start(layout);g.enter(area);g.save(true);g.restore(g.checkpoint);g.skip()
 for(let i=0;i<2;i++)g.tick({axis:0})
 const end=g.detour.entry
 for(let t=0;t<170&&!g.passageEnd;t++){
   g.tick({axis:Math.abs(g.player.x-end.x)<1?0:Math.sign(end.x-g.player.x),jump:t===0||(t===45&&area!=='roof'),holdingJump:true})
 }
 assert.equal(g.passageEnd,'entry',area+' '+g.player.x+' '+g.player.y)
 g.tick({axis:0,secret:true})
 assert(g.inDetour)
 return g
}
const routes={
 street:[[196,0],[205,1],[346,1],[517,1],[698,1],[685,2],[670,4],[738,0],[875,1],[1000,0]],
 roof:[[205,1],[370,1],[330,2],[350,4],[540,1],[599,1],[755,1],[805,0],[775,4],[765,4],[930,1],[1096,1]],
 drain:[[190,1],[345,0],[495,1],[485,2],[480,4],[590,0],[626,3],[732,1],[846,1],[846,2],[786,4],[1046,1]]
}
function play(g,goals,trace,blade=false){
 const a=g.player
 let i=0,t=0
 for(let f=0;f<3300&&g.inDetour&&g.mode==='play';f++){
  const [x,method]=goals[i]
  const axis=Math.abs(a.x-x)<1?0:Math.sign(x-a.x)
  const jump=method===1&&t===0||method===3&&(t===0||t===43)
  g.tick({axis,jump:jump||method===2&&t===0,down:method===2&&t===0,holdingJump:true,
   swap:blade&&f===0,holdingFire:blade,fire:blade?f%20===0:f%15===0&&!!g.target,pulse:g.enemies.some(e=>Math.hypot(e.x-a.x,e.y-a.y)<148)})
  assert.equal(g.camera,Math.max(0,Math.min(g.map.width-640,g.player.x-243)))
  t++
  if(((axis===0&&a.floor&&t>(method===4?102:32))||t===175)&&i<goals.length-1){
    if(trace)console.log(i,Math.round(a.x),a.y,a.hp,g.gemTaken,g.enemies.map(e=>e.kind+' '+Math.round(e.x)+' '+Math.round(e.y)))
    i++;t=0
  }
 }
 if(trace)console.log(g.area,g.shortcut,g.mode,g.gemTaken,g.kills,g.player.hp)
}
const melee={
 street:[[264,0],[272,0],[220,1],[345,1],[522,1],[566,2],[688,1],[685,2],[653,4],[740,0],[875,1],[1000,0]],
 roof:[[205,1],[370,1],[330,2],[350,4],[390,4],[530,1],[599,1],[607,1],[747,1],[794,0],[798,4],[765,4],[822,4],[775,4],[765,4],[925,1],[1096,1]],
 drain:[[190,1],[345,0],[495,1],[430,2],[465,4],[560,0],[590,0],[626,3],[732,1],[846,1],[830,2],[780,4],[775,4],[840,4],[1046,1]]
}
const use=g=>g.tick({axis:0,secret:true})
for(const area of each)for(let layout=0;layout<8;layout++)for(const blade of [false,true]){
 const g=visit(area,layout)
 const storage=new Map()
 const access=()=>({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)})
 const j=new Journal(access)
 g.bag.stash=j.data.profile;g.onSave=p=>j.write(p)
 const d=g.detour
 assert(!g.nearLamp&&!g.hatchOpen&&!g.discovery)
 for(const e of g.enemies)assert(Number.isFinite(e.min)&&e.maxX>e.min)
 play(g,blade?melee[area]:routes[area],false,blade)
 assert(g.shortcut&&g.gemTaken&&!g.inSideRoom,area+layout)
 assert.equal(g.passageEnd,'exit')
 assert.equal(g.cleared,d.map.required)
 assert.equal(g.kills,d.map.required)
 assert.equal(g.bag.stash.ore,6+d.map.required)
 for(let n=0;n<3;n++){
   use(g);assert.equal(g.passageEnd,'entry')
   use(g);assert.equal(g.passageEnd,'exit')
   assert.equal(g.camera,g.player.x-243)
   assert.equal(g.bag.stash.ore,6+d.map.required)
 }
 const saved=new Journal(access)
 assert.deepEqual(saved.data.point,g.checkpoint)
 const next=new Run()
 next.restore(saved.data.point)
 assert(next.shortcut&&next.gemTaken)
 assert.equal(next.cleared,d.map.required)
 assert(next.map.blocks.some(b=>b.top===d.exit.y&&b.left<d.exit.x&&b.right>d.exit.x))
 next.start(0)
 assert(!next.shortcut&&!next.pathKills.size&&!next.gemTaken)
}
for(const area of each){
 const g=visit(area)
 const d=g.detour
 const foe=g.enemies[0]
 g.hitEnemy(foe,99999,foe,'#fff')
 Object.assign(g.player,d.gem)
 g.tick({axis:0})
 assert(g.gemTaken)
 Object.assign(g.player,{x:62,y:276,floor:true})
 use(g);assert(!g.inSideRoom&&!g.shortcut&&g.cleared===0)
 use(g);assert(g.inDetour&&g.gemTaken&&g.cleared===1)
 assert(!g.enemies.some(e=>e.spawn===foe.spawn))
 g.player.hp=1;g.hurt(true);g.skip();g.tick({axis:0});g.skip()
 for(let i=0;i<2;i++)g.tick({axis:0})
 assert(!g.gemTaken&&!g.shortcut&&!g.inSideRoom&&!g.pathKills.size&&!g.bag.pending)
 assert.equal(g.player.x,g.lamp.x)
}
console.log('48 detour traversals via inputs, pickups, return bridges, restart, partial retreats and death rollback passed')

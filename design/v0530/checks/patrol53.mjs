import assert from 'node:assert/strict'
import {expeditionRoutes} from '../../../tests/routes.mjs'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {Run} from './run';export {action,worlds,regions} from './expedition';export {perch,progress} from './patrol';export {initial} from './crossing'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false}).outputFiles[0].text
const {Run,action,worlds,regions,perch,progress,initial}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const before=JSON.stringify(worlds)
for(let id=1;id<=4;id++){
 const g=new Run();g.stats.gifts[0]=2;g.stats.gifts[1]=2;g.stats.defeated=3
 for(let layout=0;layout<8;layout++){
  g.start(layout,id)
  const copy=new Run()
  copy.restore(g.checkpoint)
  assert.equal(copy.patrol,id)
  for(const area of ['street','roof','drain']){
   g.enter(area)
   const q=perch(g.map,id)
   assert(g.map.blocks.some(b=>b.top===q.y&&b.left<=q.x&&b.right>=q.x))
  }
 }
 for(const w of [0,1])for(const layer of [0,1]){
  const data=initial(w);data.trip.layer=layer;data.trip.patrol=id
  g.beginTrip(data)
  const q=g.token
  const z=g.map
  console.log(id,z.name,q.x,q.y)
  assert.equal(z,regions(g.journey)[layer])
  assert.equal(z.blocks.length,worlds[w][layer].blocks.length+1)
  assert.deepEqual(z.foes.map(f=>f[0]),worlds[w][layer].foes.map(f=>f[0]))
  const back=new Run();back.beginTrip(g.tripSave);assert.deepEqual(back.token,q)
  Object.assign(g.player,{x:q.x,y:q.y+55,floor:true,immune:3})
  for(let n=0;n<110&&g.token;n++)g.tick({axis:0,jump:n===0,holdingJump:true})
  assert(!g.token,z.name+' unreachable')
 }
 assert.equal(progress(id),4)
 for(const route of [false,true,'hidden','ridge']){
  try{expeditionRoutes(g,action).traverse(route,undefined,id);assert.equal(g.patrol,id)}
  catch(e){console.log('FAILED',id,route,g.map.name,g.mode,g.player.x,g.player.y,e.message);process.exitCode=1}
 }
}
assert.equal(before,JSON.stringify(worlds))

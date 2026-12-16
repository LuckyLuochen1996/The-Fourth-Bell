import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const bundle=buildSync({stdin:{contents:"export {Run} from './run';export {appearance} from './wardrobe'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,appearance}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const g=new Run()
function setup(){
  g.start(0)
  g.player.x=278
  const [h,e,s]=g.enemies
  Object.assign(h,{x:359,time:.23})
  Object.assign(e,{x:398,y:248,home:276,min:300,maxX:413,time:.23})
  Object.assign(s,{x:329,y:276,home:276,min:300,maxX:413,time:.23})
  g.enemies=[h,e,s]
  return [h,e,s]
}
const [hound,eye,sentry]=setup()
const begins=new Map()
for(let t=0;t<225;t++){
  g.tick({axis:0})
  for(const foe of g.enemies){
    if(foe.phase==='warn'&&!begins.has(foe)){
      begins.set(foe,t)
      assert.equal(foe.time,foe===sentry?.83:.57)
      if(foe===eye)assert.equal(foe.target.y,232)
    }
  }
}
assert.equal(begins.size,3)
assert(begins.get(eye)>begins.get(hound)+40)
assert(begins.get(sentry)>begins.get(eye))
const [lead,other]=setup()
Object.assign(lead,{phase:'warn',time:.57,x:215})
assert.equal(g.partnerGap(other,.57),0,'wood blocks coordination')
lead.x=328
assert(g.partnerGap(other,.57)>0)
lead.hp=0
assert.equal(g.partnerGap(other,.57),0,'dead allies cannot reserve a turn')
// A delay reserved for another enemy must not turn a hidden hound into a spotter.
for(const x of [215,328]){
  const [dog,orb]=setup()
  Object.assign(dog,{phase:'warn',time:.3,x})
  Object.assign(orb,{paired:true,time:0})
  g.tick({axis:0})
  assert.equal(orb.phase,'warn')
  assert.equal(orb.target.y,x===215?250:232)
  const lock={...orb.target}
  g.player.x+=15
  g.tick({axis:0})
  assert.deepEqual(orb.target,lock)
}
assert.equal(appearance('gun'),'基础')
for(const item of ['blade','gun']){
  for(const label of ['强化外观','夜祀','基础']){
    const before=JSON.stringify(g.player)
    assert.equal(appearance(item,true),label)
    assert.equal(appearance(item==='gun'?'blade':'gun'),'基础')
    assert.equal(JSON.stringify(g.player),before)
  }
}
console.log('Three staggered casts, high ice shot, cover, dead allies and six independent looks passed')

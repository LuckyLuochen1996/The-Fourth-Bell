import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const bundle=buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal';export {offerTraits,growth} from './traits'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,offerTraits,growth}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const keys=Object.keys(growth)
const g=new Run()
const advance=(n,input={})=>{for(let i=0;i<n;i++)g.tick({axis:0,...input})}
function take(r){
 Object.assign(g.player,{x:r.x,y:r.y,floor:true,immune:1})
 assert.equal(g.nearby.key,r.key)
 if(r.key==='vigor')advance(1)
 else{
   advance(1,{secret:true})
   assert(!g.upgrades.includes(r.key))
   advance(1,{down:true})
 }
 assert(g.upgrades.includes(r.key))
 assert.equal(g.nearby,undefined)
}
for(let layout=0;layout<8;layout++)for(const area of ['street','roof','drain']){
 g.start(layout);g.enter(area)
 for(const r of g.relics){
   assert(g.map.blocks.some(b=>b.top===r.y&&b.left<r.x&&b.right>r.x))
   take(r)
 }
 assert.equal(g.player.hp,115)
 assert.equal(g.player.ammo,16)
 g.save()
 const cp=g.checkpoint
 g.restore(cp)
 assert(g.player.flaming)
 assert.equal(g.maxHp,115);assert.equal(g.capacity,16)
 assert.equal(g.player.ammo,16)
 assert.equal(g.player.hp,115)
 assert.equal(g.power,Number(area!=='street'))
 g.skip();advance(2)
 g.descend();assert(g.player.flaming);g.leaveSideRoom();assert(g.player.flaming)
}
for(let mask=0;mask<16;mask++)for(let j=0;j<25;j++){
 const owned=['moon',...keys.filter((_,i)=>mask&(1<<i))]
 const a=offerTraits(owned),b=offerTraits(owned,a)
 assert.equal(new Set([...a,...b]).size,6)
 assert([...a,...b].every(k=>k&&!owned.includes(k)))
 assert(!a.includes('counter')&&!b.includes('vault'))
}
for(const k of keys){
 g.start(0);g.mode='choice';g.choose('drain');g.offers[1]=k;g.pick(1)
 assert.deepEqual(g.checkpoint.upgrades,[k])
 g.restore(g.checkpoint);assert(g.upgrades.includes(k))
 g.start(1);assert.equal(g.upgrades.length,0);assert(!g.player.flaming)
}
const storage=new Map(),get=()=>({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)})
const j=new Journal(get)
g.onSave=s=>j.write(s)
g.start(1);take(g.relics[0]);take(g.relics[1])
Object.assign(g.player,g.lamp);advance(1,{secret:true})
take(g.relics[2]);assert.equal(g.capacity,16)
g.player.hp=1;g.player.immune=0;g.hurt()
g.skip();advance(1);g.skip();advance(2)
assert(g.player.flaming&&g.maxHp===115&&g.capacity===12)
assert.deepEqual(new Journal(get).data.point.upgrades,['ember','vigor'])
g.start(1);g.gain('mag');g.player.ammo=8
advance(1,{reload:true});advance(110);assert.equal(g.player.ammo,16);assert.equal(g.player.reserve,28)
g.shield=1;g.hurt();assert.equal(g.shield,0);assert.equal(g.player.hp,100)
g.start(0);g.enter('tower');g.gain('force')
Object.assign(g.boss,{x:184,time:6})
advance(1,{fire:true});advance(30);assert.equal([3583.2,3570.6].includes(g.boss.hp),true)
g.start(0);g.enter('tower');g.gain('ember');g.gain('force')
g.player.melee=true
const wolf=g.boss
Object.assign(wolf,{x:148,time:6})
advance(1,{fire:true});advance(4)
const first=wolf.hp;assert([3574.8,3555.9].includes(first));assert.equal(wolf.burn.next,48)
g.mode='pause';advance(60);assert.equal(wolf.burn.next,48);g.mode='play'
advance(47);assert.equal(wolf.hp,first);advance(1);assert.equal(wolf.hp,Number((first-4.704).toFixed(3)))
advance(96);assert.equal(wolf.hp,Number((first-14.112).toFixed(3)));assert(!wolf.burn)
wolf.awake=true;wolf.hp=3;advance(1,{fire:true});advance(53)
assert.equal(g.mode,'won');assert.equal(g.kills,1);assert.equal(j.data.point,null)
g.start(0);g.enter('tower');g.gain('ember');g.player.melee=true
Object.assign(g.boss,{x:148,time:6});advance(52,{holdingFire:true})
assert.equal(g.boss.burn.next,1);advance(1,{holdingFire:true})
assert.equal(g.boss.burn.ticks,2)
const cold=new Run();cold.start(0);g.start(0);g.gain('ember')
for(const game of [g,cold]){game.player.melee=true;game.enemies=[]}
for(let f=0;f<145;f++){
 for(const game of [g,cold])game.tick({axis:1,jump:f===0,holdingJump:true,holdingFire:true,roll:f===72,swap:f===96})
 for(const k of ['x','y','vx','vy','cut','swing','roll','melee','draw'])assert.equal(g.player[k],cold.player[k])
 assert.equal(g.camera,cold.camera)
}
console.log('Relics, drafts, rollback, shield, reload, burn, lethal ticks, input, motion and camera parity passed')

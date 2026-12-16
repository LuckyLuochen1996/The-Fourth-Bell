import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const bundle=buildSync({entryPoints:['src/run.ts'],platform:'node',bundle:true,format:'esm',write:false})
const {Run}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const tests=[]
function test(name,fn){
 const g=new Run()
 g.start(0)
 try{fn(g);console.log('PASS',name)}catch(e){tests.push(name);console.error('FAIL',name,e.message.slice(0,150))}
}
test('door scars survive checkpoint without shared references',g=>{
 const b=g.planks[0]
 g.breakWood(b,b.left+14,b.top+19,true)
 g.save()
 const snapshot=JSON.parse(JSON.stringify(g.checkpoint))
 g.restore(snapshot)
 assert.deepEqual(g.planks[0].marks,b.marks)
 g.planks[0].marks.length=0
 g.restore(snapshot)
 assert.equal(g.planks[0].marks.length,1)
})
test('emergency supply clears on magazine pickup',g=>{
 Object.assign(g.player,{ammo:0,reserve:0})
 g.tick({axis:0})
 assert(g.supply>0)
 g.gain('mag')
 g.tick({axis:0})
 assert.equal(g.supply,0)
})
test('a later hit cannot revive a dead player on the lethal tick',g=>{
 g.owned=['repair'];g.repairHits=7;g.player.hp=1
 g.hurt()
 g.regenerate()
 assert.equal(g.player.hp,0)
})
test('entering side room clears a pending main route target',g=>{
 g.descend();g.target=g.enemies[0];g.leaveSideRoom()
 assert.equal(g.target,undefined)
})
test('blade and growth roundtrip through both side rooms',g=>{
 for(const area of ['street','roof']){
  g.start(1);g.enter(area);g.gain('ember');g.gain('mag');g.player.melee=true
  g.descend();g.leaveSideRoom()
  assert(g.player.flaming&&g.player.melee&&g.player.ammo===16)
 }
})
test('roll ammunition bonus cannot cancel a pending shot twice',g=>{
 g.owned=['slide'];g.player.ammo=0
 g.tick({axis:1,roll:true})
 for(let i=0;i<120;i++)g.tick({axis:0})
 assert.equal(g.player.reserve+g.player.ammo,36)
})
test('quick crouch collects once, second down still drops through',g=>{
 const p=g.player
 Object.assign(p,{x:350,y:218,immune:2})
 g.tick({axis:0,tapDown:true,down:false})
 assert(p.crouch&&p.floor&&p.flaming)
 g.tick({axis:0})
 g.tick({axis:0,tapDown:true,down:false})
 assert(!p.floor&&p.drop>0)
 assert.deepEqual(g.upgrades,['ember'])
})
test('air, roll and E cannot collect weapon upgrades',g=>{
 Object.assign(g.player,{x:350,y:210,floor:false,immune:2})
 g.tick({axis:0,down:true,secret:true})
 assert(!g.player.flaming)
 Object.assign(g.player,{x:350,y:218,floor:true,vy:0})
 g.tick({axis:0,roll:true,down:true})
 assert(!g.player.flaming)
})
test('regular owl and elite owl use different effect tiers',g=>{
 assert.equal(g.enemies.find(e=>e.kind==='owl').fxTier,'ordinary')
 g.descend()
 assert.equal(g.enemies[0].fxTier,'elite')
 g.leaveSideRoom();g.enter('tower')
 assert.equal(g.boss.fxTier,'boss')
})
test('touch shield and crouch upgrades share a tile without duplication',g=>{
 const p=g.player
 Object.assign(p,{x:350,y:218,immune:2})
 const ammo=p.reserve,shield=g.shield
 g.loot.push(...[true,false].map(shield=>({x:p.x,y:p.y,shield,taken:false})))
 g.tick({axis:0,secret:true})
 assert.equal(p.reserve,ammo)
 assert.equal(g.shield,shield+1)
 assert(!p.flaming)
 for(let i=0;i<60;i++)g.tick({axis:0,down:true})
 assert.deepEqual(g.upgrades,['ember'])
 assert(p.floor&&p.crouch)
 assert.equal(p.reserve,ammo+12)
 assert.equal(g.shield,shield+1)
})
if(tests.length)process.exitCode=1


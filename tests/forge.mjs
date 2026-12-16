import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const output=buildSync({stdin:{contents:"export {stageOf,levelLabel} from './forge';export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false})
const {Run,Journal,stageOf,levelLabel}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'))
assert.equal(levelLabel(3),'0阶 3级')
for(let level=0;level<=90;level++)assert.equal(stageOf(level),Math.floor(level/10))
for(const lv of [0,1,3,9,10,15,19,20,29,30]){
  const g=new Run()
  const atk=Array.from({length:lv},(_,i)=>1+Math.floor(i/10)).reduce((a,b)=>a+b,0)
  const bonus=1+Math.min(4,Math.floor(lv/5))*.05
  Object.assign(g.stats,{attack:lv,life:lv,clears:3})
  g.forge={gun:lv,blade:lv}
  const duel=()=>{
    g.start(0);g.enter('tower');g.player.x=265;g.boss.x=318;g.boss.time=30
    g.rhythm.gun.next=g.rhythm.blade.next=()=>false
  }
  duel()
  assert.equal(g.player.hp,100+lv*10)
  assert.equal(g.player.ammo,lv>=10?15:12)
  g.gain('mag')
  assert.equal(g.capacity,lv>=10?19:16)
  g.player.ammo=0
  for(let i=0;i<120;i++)g.tick({axis:0})
  assert.equal(g.player.ammo,g.capacity)
  for(let n=1;n<=3;n++){
    g.boss.hp=g.boss.max=5000
    for(let i=0;i<16;i++)g.tick({axis:0,fire:i===0})
    assert(Math.abs(5000-g.boss.hp-(15+2*atk)*bonus)<.001)
    assert.equal(g.impacts.at(-1).special,lv>=10&&n===3)
  }
  for(let cut=0;cut<4;cut++){
    duel()
    g.boss.hp=g.boss.max=5000
    Object.assign(g.player,{melee:true,cut,swing:.09,floor:cut!==3})
    g.closeCombat({axis:0})
    const scale=(cut===2?3:1.5)+(lv===30?.35:0)
    assert(Math.abs(5000-g.boss.hp-(15+2*atk+lv*.5)*bonus*scale)<.001)
    assert.equal(g.impacts[0].special,lv>=10&&cut>=2)
  }
}
const fail=new Journal(()=>({getItem:()=>null,setItem:()=>{throw Error()}}))
fail.data.profile.ore=12;Object.assign(fail.data.profile.stats,{attack:1,life:1})
assert(!fail.upgrade('gun',0))
assert.equal(fail.data.profile.ore,12)
assert.equal(fail.data.profile.forge.gun,0)
const data=new Map(),storage=()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)})
const j=new Journal(storage)
assert(!j.upgrade('blade',0))
const p=j.data.profile
p.ore=66610
for(let n=0;n<90;n++){
  assert.equal(p.stats.clears,0)
  if(n%10===9){
    assert(!j.upgrade('blade',n))
    assert(j.upgrade('life',n));assert(!j.upgrade('gun',n))
    assert(j.upgrade('attack',n))
    const saved=new Journal(storage).data.profile
    assert.equal(saved.stats.attack,n+1);assert.equal(saved.stats.clears,0)
    for(const k of ['blade','gun'])assert(j.upgrade(k,n))
  }else{
    for(const k of ['blade','gun']){assert(j.upgrade(k,n));assert(!j.upgrade(k,n))}
    assert(j.upgrade('life',n));assert(j.upgrade('attack',n))
  }
  if(n<20)assert(j.upgrade('crit',n))
}
assert.equal(p.ore,0)
p.ore=1000
for(const k of ['blade','gun','attack','life','crit'])assert(!j.upgrade(k,k==='crit'?20:90))
assert.equal(new Journal(storage).data.profile.forge.blade,90)
assert.equal(new Journal(storage).data.profile.ore,0)
assert(!new Journal(storage).data.profile.wolf)
console.log('Nine tiers, stats, magazine stacking, reload, shot damage, cuts, gating, costs, persistence and failed purchases passed')

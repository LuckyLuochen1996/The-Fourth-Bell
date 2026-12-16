import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing';export {forms,orb} from './metamorph'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false})
const mod={};Function('module',code.outputFiles[0].text)(mod)
const {Run,initial,forms,orb}=mod.exports
const hit=(g,e,damage)=>g.hitEnemy(e,damage,e,'#fff')
const ticks=(g,n)=>{for(let i=0;i<n;i++)g.tick({axis:0})}
function arena(n){
 const g=new Run()
 g.invincible=true
 if(n===1){g.start(0);g.enterTower()}
 else if(n<=3){const p=initial(n-2);p.trip.keys=3;p.trip.layer=2;g.beginTrip(p)}
 else if(n===4){g.playTheatre();g.openStage()}
 else g.playValley(true,false,g.passEntry(false,n),n)
 return g
}

function retry(n,fast){
 const g=arena(n)
 g.invincible=false
 g.hurt(true,1e7)
 assert.equal(g.mode,'dying')
 for(let i=0;i<500&&g.mode!=='play';i++){if(fast)g.skip();ticks(g,1)}
 assert.equal(g.mode,'play')
 return [g.chapter,g.player.hp,g.boss?.hp,g.boss?.phase,g.bag.stash.ore,g.stats.moons,g.boons.paid,g.player.ammo,g.shield,g.tripSave,g.theatreSave,g.valleySave,g.checkpoint]
}
for(let n=1;n<=10;n++){
 const g=arena(n),e=g.boss
 assert(e&&e.hp===e.max&&!e.awake)
 let first=0
 while(e.phase!=='warn'&&first<600){ticks(g,1);first++}
 assert.equal(e.phase,'warn')
 const attack=e.attack
 orb(g,'sun',400,100,15,0)
 hit(g,e,1e7)
 ticks(g,239);assert(e.shift&&!e.awake&&!g.bullets.some(b=>b.hostile))
 ticks(g,1);assert(e.awake)
 if(n===4)for(let j=0;j<8;j++){hit(g,g.enemies[0],1e7);ticks(g,1)}
 assert.equal(g.boss,e)
 const awake=e.hp
 if(e.barrier)hit(g,e,e.barrier)
 orb(g,'sun',400,100,15,0)
 hit(g,e,1e7);ticks(g,1)
 assert.equal(g.mode,'won')
 const reward=g.bag.stash.ore
 const residual=[g.enemies.length,g.bullets.length,g.valley?.wake.length||0]
 assert.deepEqual(residual,[0,0,0])
 assert.equal(reward,[0,30,46,72,112,175,265,430,720,1300,2300][n])
 ticks(g,200)
 assert.equal(g.bag.stash.ore,reward)
 assert.equal(g.stats.moons,n)
 assert(!g.bullets.length&&!g.fallen.length)
 const a=retry(n,false),b=retry(n,true)
 assert.deepEqual(a,b)
 console.log(JSON.stringify({n,title:forms[n-1],hp:e.max,first,attack,awake,reward,residual,retry:a.slice(0,6)}))
}

for(const offset of [-19,-18,0,18,19]){
 const g=arena(9),e=g.boss
 g.invincible=false
 Object.assign(e,{awake:true,awakeAt:g.time,phase:'strike',time:.4,attack:2,target:{x:320,y:256}})
 g.player.immune=0;g.player.x=320+offset;g.shield=0
 const hp=g.player.hp
 ticks(g,1)
 assert.equal(g.player.hp<hp,Math.abs(offset)<19)
}
{
 const g=arena(1),e=g.boss
 e.time=0;ticks(g,1)
 assert.equal(e.time,.88)
 hit(g,e,1e6);ticks(g,240)
 for(let i=0;i<120&&e.phase!=='warn';i++)ticks(g,1)
 assert.equal(e.time,.66)
 ticks(g,80);assert.equal(e.phase,'strike');assert.equal(e.time,.43)
}
{
 const g=arena(3),e=g.boss
 hit(g,e,e.max);ticks(g,240)
 const shield=e.barrier,hp=e.hp
 g.hitEnemy(e,1,e,'#fff',true)
 assert.equal(e.hp,hp);assert(e.barrier<shield)
}

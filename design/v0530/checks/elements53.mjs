import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const src=buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal';export {Rhythm,critical,severity} from './forge';export {initial} from './crossing'",loader:'ts',resolveDir:'src'},bundle:true,write:false,format:'esm',platform:'node'}).outputFiles[0].text
const {Run,Journal,Rhythm,critical,severity,initial}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
const frames=(g,n)=>{for(let i=0;i<n;i++)g.tick({axis:0})}
function arena(lv,blade=false,tier='ordinary',x=200){
 const g=new Run()
 Object.assign(g.stats,{attack:lv,life:lv,clears:3})
 // Dragon slot starts at rank 4. Exercise both attack multipliers independently.
 const level=lv>=20?40:lv
 g.forge={gun:level,blade:level}
 g.stats.skills={gun:[1,Number(lv>=20),0],blade:[1,Number(lv>=40),0]};g.start(0)
 g.player.melee=blade
 const e=g.enemies[0]
 g.enemies=[e]
 Object.assign(e,{kind:tier==='boss'?'wolf':'hound',fxTier:tier,phase:'rest',x,y:276,home:276,max:10000,hp:10000,time:8})
 g.surfaces=[{left:0,right:500,top:276,ledge:false}]
 return [g,e]
}
for(const tier of ['ordinary','elite','boss']){
 const [g,e]=arena(10,true,tier)
 g.tick({axis:0,skill:true});assert(g.lab.cast);assert.equal(g.skillWait,480)
 frames(g,36);const at=e.hp;assert(at<10000)
 g.mode='pause';frames(g,120);assert.equal(e.hp,at)
 g.mode='play';frames(g,100);assert.equal(g.player.x,82);assert(Math.abs(e.hp-10000+2*g.base('blade'))<.01)
 g.tick({axis:0,swap:true});frames(g,24);assert(!g.player.melee&&g.skillWait)
 frames(g,g.skillWait);g.tick({axis:0,skill:true});assert(g.spell.fire)
}
for(const lv of [10,20,30])for(const melee of [false,true])for(const dir of [1,-1]){
 const [g,e]=arena(lv,melee)
 g.player.face=dir;g.player.x=dir===1?82:290
 const x=g.player.x+dir*26
 e.x=x+dir*8
 g.surfaces.push({left:x-(dir<0?2:0),right:x+(dir>0?2:0),top:193,bottom:276,ledge:false,hp:3})
 g.tick({axis:0,skill:true});frames(g,10)
 if(melee){frames(g,160);assert(!g.lab.cast);assert.equal(e.hp,e.max);continue}else{
 assert(g.spell?.end)
 assert((x-g.spell.x)*dir>0&&Math.abs(x-g.spell.x)<.1)}
 assert(g.rings.some(r=>r.wall))
 frames(g,60)
 assert(!g.spell&&!g.rings.length&&!e.burn&&!e.frozen&&e.hp===e.max)
}
{
 const lv=10,[g,e]=arena(lv)
 const other={...e,x:235,spawn:1}
 g.enemies.push(other)
 g.tick({axis:0,skill:true})
 for(let i=0;!e.burn&&i<60;i++)frames(g,1)
 const base=g.base('gun')
 const check=n=>assert(Math.abs(10000-e.hp-base*(1.8*(.84+n*.032)))<.01)
 check(0)
 for(let n=1;n<=5;n++){frames(g,47);check(n-1);frames(g,1);check(n)}
 assert(!e.burn);frames(g,15);assert.equal(other.hp,e.hp)
}
// A single target takes the entire chain, including at point blank and after a swap.
for(const lv of [20,30])for(const blade of [false])for(const dir of [1,-1])for(const gap of [22,122]){
 const [g,e]=arena(lv,blade)
 g.player.face=dir;g.player.x=dir===1?82:390
 e.x=g.player.x+dir*gap
 const other={...e,x:e.x+dir*17,spawn:1}
 g.enemies=[other,e]
 const impacts=[],sounds=[]
 g.sound=(name,beat)=>{if(name.endsWith('Break'))sounds.push([name,beat])}
 const hit=g.hitEnemy.bind(g)
 g.hitEnemy=(target,n,p,...rest)=>{
   if(p.dragon)impacts.push([g.spell.age-g.spell.lock.at,n])
   return hit(target,n,p,...rest)
 }
 g.tick({axis:0,skill:true})
 for(let i=0;i<80&&!g.spell?.lock;i++)frames(g,1)
 assert.equal(g.spell.lock.target,e)
 const x=g.spell.x
 g.mode='pause';frames(g,240);assert.equal(impacts.length,1)
 g.mode='play'
 g.tick({axis:0,swap:true});frames(g,65)
 assert.deepEqual(impacts.map(v=>v[0]),[0,15,28,40,51,66])
 assert.equal(g.spell.x,x)
 assert(impacts[5][1]>impacts[0][1]&&impacts[0][1]>impacts[1][1])
 assert.deepEqual(sounds,Array.from({length:6},(_,i)=>[blade?'iceBreak':'fireBreak',i]))
 assert.equal(other.hp,10000);assert(!other.burn&&!other.frozen)
 const power=blade?g.base('blade')*3.5:g.base('gun')*(lv===30?3.168:2.64)
 assert(Math.abs(impacts.reduce((n,v)=>n+v[1],0)-power)<.001)
 if(blade)assert.equal(e.frozen,173)
 else assert.equal(e.burn.ticks,4)
 frames(g,190)
 assert(!g.spell&&!g.rings.length&&!e.burn&&!e.frozen)
 const dot=blade?0:g.base('gun')*.36*(lv===30?1.2:1)
 assert(Math.abs(10000-e.hp-power-dot)<.01)
}
for(const blade of [false]){
 const [g,e]=arena(20,blade)
 const behind={...e,x:260,spawn:1}
 g.enemies.push(behind);e.hp=1
 g.tick({axis:0,skill:true});frames(g,180)
 assert.equal(g.kills,1);assert.equal(behind.hp,behind.max)
 assert(!g.spell&&!behind.frozen&&!behind.burn)
}
{
 for(const tier of ['ordinary','elite','boss']){
 const [g,e]=arena(40,true,tier)
 g.tick({axis:0,skill:true,slot:2});frames(g,60)
 assert.equal(g.lab.lifted.has(e),tier!=='boss')
 frames(g,120);assert.equal(e.y,276);assert(e.hp<10000)
 }
}
{
 const [g,e]=arena(30)
 g.hitEnemy(e,15,e,'#fff',false,false,true);assert.equal(e.burn.factor,.18)
 g.tick({axis:0,skill:true});frames(g,28)
 g.hitEnemy(e,15,e,'#fff',false,false,true);assert.equal(e.burn.ability,g.skillPower("gun",1)*.12/5)
}
{
 const g=new Run();g.start(0)
 g.stats.life=10;g.player.hp=200
 g.hurt(true,130);assert.equal(g.shield,1)
 g.shield=0;g.player.hp=200;g.hurt(true,130);assert.equal(g.shield,0)
 g.owned=['guard','repair'];g.player.hp=200
 for(let i=0;i<32;i++)g.regenerate()
 assert.equal(g.shield,1)
 g.stats.revive=true;g.start(0);g.hurt(true,1000)
 assert(g.boons.revived&&g.player.hp===100)
 g.beginTrip(g.nextChapter(0));g.hurt(true,1000)
 assert.equal(g.mode,'dying')
 g.start(0);g.bag.pending=11;g.stats.revive=false;g.hurt(true,1000)
 assert.equal(g.bag.stash.ore,7)
}
for(const [crit,rate,mult] of [[0,20,1.75],[5,25,1.9],[10,30,2],[15,45,2],[20,50,2.25]]){
 assert.equal(critical({crit}),rate);assert.equal(severity({crit}),mult)
 const rng=new Rhythm()
 let hits=0
 for(let n=0;n<50000;n++)hits+=Number(rng.next(rate))
 assert(Math.abs(hits/500-rate)<.4)
}
{
 const g=new Run();g.start(0)
 for(let n=0;n<500;n++){
   let hp=100,i=0
   while(hp>0){hp-=g.direct('gun',1);i++}
   assert.equal(i,6)
 }
}
{
 const g=new Run();g.start(0)
 const bank=()=>g.bag.stash.ore
 for(const [i,w] of [0,1].entries()){
   let reward=0
   for(const layer of [0,1,2,3]){
     const s=initial(w);s.trip.layer=layer;g.beginTrip(s)
     for(const e of g.enemies)g.hitEnemy(e,99999,e,'#fff')
     reward+=g.bag.pending
   }
   console.log('All kills and both seals / chests',i+2,reward+(w?30:24))
 }
 g.start(0);g.enter('tower')
 g.hitEnemy(g.boss,99999,g.boss,'#fff');frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,99999,g.boss,'#fff');frames(g,1)
 assert(g.tripSave&&g.tripSave.boons.bonusHp===0)
 assert.equal(g.stats.moons,1);assert.equal(g.stats.clears,1)
 const saved=bank();frames(g,200);assert.equal(bank(),saved)
 g.beginTrip(g.tripSave)
 assert(g.atForge);g.visit(2,82);g.hitEnemy(g.boss,99999,g.boss,'#fff');frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,99999,g.boss,'#fff');frames(g,1)
 assert.equal(g.stats.moons,3);assert.equal(g.stats.clears,2)
 assert.equal(g.tripSave.boons.bonusAtk,0)
 g.beginTrip(g.tripSave);g.visit(2,82);g.hitEnemy(g.boss,99999,g.boss,'#fff');frames(g,240);assert(g.boss.awake);g.hitEnemy(g.boss,99999,g.boss,'#fff');frames(g,1)
 assert.equal(g.stats.moons,6);assert.equal(g.stats.clears,3);assert(!g.tripSave)
}
{
 const saved=new Map(),store=()=>({setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k)??null})
 const j=new Journal(store)
 Object.assign(j.data.profile,{wolf:true,ore:44,forge:{gun:3,blade:2}})
 delete j.data.profile.stats
 j.sync()
 const back=new Journal(store),p=back.data.profile
 assert.equal(p.stats.clears,1);assert.equal(p.stats.life,3);assert.equal(p.stats.attack,3)
 p.stats.moons=15
 assert(back.exchange('skinGun')&&back.exchange('tonics'))
 assert.equal(p.stats.moons,0)
 assert(back.exchange('skinGun')&&p.stats.skinGun===2)
 const a=new Journal(store).data.profile
 assert.equal(a.ore,44);assert.equal(a.stats.tonics,1)
}
// Same-tier campaign HP, fixed chapter damage, no shields or revival.
for(const [c,life,hp,normal,heavy] of [[0,0,100,37,59],[1,10,200,50,83],[2,20,300,72,117]]){
 const g=new Run();g.stats.life=life;g.start(0)
 if(c===0)g.enter('tower')
 if(c>0){g.beginTrip(g.nextChapter(0));if(c===2)g.beginTrip(g.nextChapter(1));g.visit(2,82)}
 assert.equal(g.player.hp,hp);assert.equal(g.incoming('boss',true),normal);assert.equal(g.budget.heavy,heavy)
 for(const [damage,hits] of [[normal,Math.ceil(hp/normal)],[heavy,Math.ceil(hp/heavy)]]){
   g.boons.guarded=true;g.shield=0;g.player.hp=hp;g.mode='play'
   for(let i=1;i<=hits;i++){
     g.player.immune=0;g.hurt(false,damage)
     assert.equal(g.mode,i===hits?'dying':'play')
   }
 }
 console.log('Boss',c+1,'HP',hp,'damage',normal,heavy,'lethal hits',Math.ceil(hp/normal),Math.ceil(hp/heavy))
}
console.log('Element collision both ways, cast timing, immunity, cooldown, burn, six hits, progression, revive, economy and legacy saves passed')


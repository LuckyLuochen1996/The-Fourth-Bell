import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
const code=buildSync({stdin:{contents:"export {Run} from './run';export {initial} from './crossing';export {worlds} from './expedition';export {blocking} from './ward'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false}).outputFiles[0].text
const {Run,initial,worlds,blocking}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const g=new Run()
const step=(input={},n=1)=>{while(n--)g.tick({axis:0,...input})}
function reset(){
 g.start(0);g.enter('tower');g.enemies=[g.boss];g.boss.time=99;g.player.x=200
 return g.player
}
function shot(d,style='ice',offset=8){
 const p=g.player
 g.bullets.push({hostile:true,x:p.x+d*offset,y:p.y-16,vx:-120*d,vy:0,radius:3,life:2,style})
}


for(const tool of ['gun','blade'])for(const crit of [false,true]){
 const a=reset(),e=g.boss
 a.melee=tool==='blade';e.x=a.x+42;e.y=a.y
 let calls=0;g.rhythm[tool].next=()=>{calls++;return crit}
 const before=e.hp
 for(let n=0;n<60&&!g.numbers.length;n++)step({fire:n===0,holdingFire:true})
 assert.equal(calls,1,tool);assert.equal(g.numbers[0].kind,crit?'crit':'hit')
 assert.equal(Number(g.numbers[0].label),Math.round((before-e.hp)*1000)/1000)
 console.log(tool,crit,g.numbers[0].label)
}
reset();g.player.immune=0;shot(1);step()
assert.equal(g.numbers.length,1);assert.equal(g.numbers[0].kind,'hurt')
const hp=g.player.hp;g.hurt();assert.equal(g.numbers.length,1);assert.equal(hp,g.player.hp)
g.mode='pause';step({},30);assert.equal(g.numbers[0].age,0)
g.mode='play';step({},110);assert(!g.numbers.length)
reset();g.shield=1;shot(1);step();assert.equal(g.numbers[0].kind,'guard')
reset();g.invincible=true;g.hurt();assert(!g.numbers.length);g.invincible=false
reset();const e=g.boss
e.barrier=11;g.hitEnemy(e,7,e,'#fff');assert.equal(g.numbers[0].kind,'armor')
g.hitEnemy(e,7,e,'#fff');assert.equal(g.numbers[1].label,'3')
g.hitEnemy(e,.125,e,'#fff',false,true);assert.equal(g.numbers.at(-1).label,'0.125')
g.hitEnemy(e,e.max,e,'#fff');assert.equal(e.hp,e.max/2)
assert.equal(+g.numbers.at(-1).label,e.max/2-3.125)
g.hitEnemy(e,10,e,'#fff');assert.equal(g.numbers.length,4)
g.start(0);assert(!g.numbers.length)
const wild=g.enemies.find(e=>e.fxTier==='ordinary')
wild.hp=3;g.hitEnemy(wild,1000,wild,'#fff');assert.equal(g.numbers[0].label,'3')
console.log('Shield, immunity, overkill, burn, phase, pause, expiry, room change OK')

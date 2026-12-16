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
assert.equal(Array.from({length:120},(_,n)=>n).filter(blocking).length,36)
let instant=reset();shot(1);step({guard:true});assert.equal(instant.hp,100);assert.equal(g.bullets.length,0)
for(const d of [-1,1])for(const f of [1,29,30,35,36,60,83,84,89,90,119]){
 const p=reset();step({axis:d,guard:true});step({},f-1)
 shot(d);step()
 assert.equal(p.hp,f<36?100:87,'frame '+f)
}
for(const [side,type] of [[-1,'feather'],[1,'quake']]){
 const p=reset();step({guard:true});step({},10);shot(side,type);step();assert.equal(p.hp,87)
}
let p=reset();step({guard:true});step({},12)
shot(1,'ice',.5);shot(1,'blade',29);shot(1,'ember',23);step({axis:-1,fire:true,roll:true,pulse:true})
assert(!g.bullets.length&&!p.roll&&p.face===1&&!p.immune&&!g.pulseWait)
g.mode='pause';step({},80);assert.equal(p.ward,13);g.mode='play'
g.map={...g.map,spikes:[[170,230,276]]};step();assert.equal(p.hp,82)
p=reset();step({guard:true});step({},35);assert.equal(p.ward,35)
step();assert.equal(p.ward,-1);step({},82);step({guard:true});assert.equal(p.ward,-1)
step({guard:true});assert.equal(p.ward,0)
p=reset();step({roll:true});assert.equal(p.cooldown,3);step({},23);assert(p.immune>0)
step();assert(!p.immune&&p.roll>0)
step({},334);step({roll:true});assert(!p.roll);step({roll:true});assert(p.roll)
for(const areas of worlds)assert.equal(areas[2].blocks.length,1)
function find(w,form){
 g.beginTrip(initial(w))
 const e=g.enemies.find(b=>b.form===form)
 assert(e);g.enemies=[e];g.camera=e.x-320
 Object.assign(g.player,{x:e.x-55,y:e.y,immune:0});e.time=0
 return e
}
let e=find(0,'warden');e.face=-1
for(let i=0;i<4;i++)g.hitEnemy(e,3,{x:e.x,y:e.y-19,vx:100},'#fff',false,false,true)
assert(e.phase==='rest'&&e.hp===e.max)
g.hitEnemy(e,2,e,'#fff',true);assert.equal(e.hp,e.max-2)
e=find(1,'snail');const steam=g.map.traps.find(h=>h.type==='steam'&&h.x>g.map.ascent&&h.y===276)
e.x=steam.x;g.time=2.65+1.55-steam.offset
e.phase='strike';e.time=.35;step()
assert.equal(e.phase,'rest');assert.equal(e.hp,e.max-304)
e=find(1,'lantern');step({},89);assert.equal(g.bullets.filter(b=>b.hostile).length,3)
e=find(0,'glider');g.cameraY=-293;Object.assign(g.player,{x:5900,y:-109})
step({},148);assert.equal(e.phase,'rest');assert.equal(e.x,5900)
console.log('Guard timing both sides, ground wave, spikes, pause, roll, open arenas and four enemy mechanics passed')

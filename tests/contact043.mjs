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

const sounds=[];g.sound=s=>sounds.push(s)
reset();shot(1);step({guard:true});assert(sounds.includes('perfect'))
reset();sounds.length=0;step({guard:true});step({},14);shot(1);step();assert(!sounds.includes('perfect'))
reset();const e=g.boss;g.player.cut=2
g.hitEnemy(e,5,e,'#fff',true);assert(sounds.includes('finishCut'));assert(!e.recoil.breaks)
e.barrier=2;g.hitEnemy(e,6,e,'#fff',true);assert(sounds.includes('armorPop'));assert(e.recoil.breaks)
console.log('Three contact accents passed')

reset();shot(-1);step();assert.equal(g.traces.at(-1).kind,'hurt')
reset();g.shield=1;shot(1);step();assert.equal(g.traces.at(-1).kind,'shield')
reset();g.skillHit(g.boss,5,g.boss,'#fff',false,0);assert.equal(g.traces.at(-1).kind,'ice')
g.skillHit(g.boss,5,g.boss,'#fff',true,0);assert.equal(g.traces.at(-1).kind,'fire')
g.clash(400,276,true,true);assert.equal(g.traces.at(-1).kind,'stone')
g.start(0);const b=g.planks[0];g.clash(b.left,b.top,false,true);assert.equal(g.traces.at(-1).kind,'wood')
step({},30);assert(!g.traces.length)
console.log('Hurt, absorption, elemental contact, stone, wood and expiry passed')

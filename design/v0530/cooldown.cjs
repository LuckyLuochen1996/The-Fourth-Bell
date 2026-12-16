const assert=require('node:assert/strict'),{buildSync}=require('esbuild')
const api={}
Function('module',buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal'",resolveDir:'src',loader:'ts'},bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(api)
const {Run,Journal}=api.exports
for(const melee of [false,true])for(const slot of [1,2,3]){
 const g=new Run();g.forge={gun:70,blade:70};g.stats.skills={gun:[7,7,7],blade:[7,7,7]};g.stats.attack=g.stats.life=70;g.start(0)
 g.player.melee=melee
 const tick=opt=>g.tick({axis:0,...opt})
 g.enemies=[Object.assign(g.enemies[0],{x:200,y:276,hp:1000000,max:1000000,time:60,phase:'rest'})]
 tick({slot,skill:true})
 for(let i=0;!g.skillWait&&i<90;i++)tick()
 const n=[0,480,720,960][slot]
 assert.equal(g.skillWait,n);assert.equal(g.dialTotal,n)
 for(let i=0;i<70;i++)tick()
 g.mode='pause';tick();assert.equal(g.skillWait,n-70);g.mode='play'
 tick({swap:true});assert.equal(g.skillWait,n-71)
 const wait=melee?170:25
 for(let i=0;i<wait;i++)tick()
 assert.equal(g.player.melee,!melee)
 tick({slot:1,skill:true});assert.equal(g.skillWait,n-72-wait)
 for(let i=72+wait;i<n;i++)tick()
 assert.equal(g.skillWait,0);console.log(melee,slot,n,'OK')
}
const mem={},j=new Journal(()=>({setItem:(k,v)=>mem['fourth050.'+k]=v,getItem:k=>null}))
j.data.profile.stats.attack=j.data.profile.stats.life=70
j.data.profile.forge={gun:70,blade:70};j.sync()
require('fs').writeFileSync('checks/lab.json',JSON.stringify(mem))

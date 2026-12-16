const assert=require('node:assert/strict'),es=require('esbuild'),m={}
Function('module',es.buildSync({stdin:{contents:"export {Run} from './run';export {obstacle} from './terrain';export {action} from './expedition';export {Journal} from './journal';export {cost} from './forge'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(m)
const {Run,Journal,cost}=m.exports
let seed=20261215;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const store=new Map(),storage=()=>({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)})
let restored=false,g,j,p,spent=0,deaths=0,furthest=0
function boot(){
 j=new Journal(storage);p=j.data.profile;g=new Run()
 g.stats=p.stats;g.forge=p.forge;g.bag.stash=p
 g.onBank=()=>assert(j.sync());g.onSave=q=>j.write(q)
 if(j.data.point)g.restore(j.data.point);else g.start(0)
 assert(!g.invincible)
}
boot()
assert.deepEqual([p.stats.life,p.stats.attack,p.forge.blade,p.ore],[0,0,0,0])
const {mainRoute}=require('../../../tests/routes.mjs')
for(const style of ['gun + pulse','blade']){
 store.clear();boot()
 const item=style==='blade'?'blade':'gun'
 for(let i=1;i<=30;i++){
  const old=p.ore
  const times=mainRoute(g,m.exports.obstacle,style,0,'roof',0,3)
  console.log(style,i,g.area,g.mode,times,p.ore-old,p.stats.attack,p.stats.life,p.forge[item],p.stats.skills[item],g.boss?.hp)
  assert(!g.invincible)
  if(g.mode==='won'){assert(j.bless(0,2));break}
  let slot=p.stats.skills[item].filter(Boolean).length
  if(slot<3&&i>=1+slot*3)j.learn(item,slot,0)
  for(let n=0;n<10;n++){
   const keys=[item,'life','attack'],levels=k=>item===k?p.forge[k]:p.stats[k]
   keys.sort((a,b)=>levels(a)-levels(b))
   if(!keys.some(k=>j.upgrade(k,levels(k))))break
  }
  const snapshot=JSON.stringify(p);boot();assert.equal(snapshot,JSON.stringify(p))
 }
}

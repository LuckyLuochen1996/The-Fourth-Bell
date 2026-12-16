import {stageFight} from '../../../tests/troupe.mjs'
import {finishPass} from '../../../tests/five-route.mjs'
import {mainRoute,expeditionRoutes} from '../../../tests/routes.mjs'
import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
const code=buildSync({stdin:{contents:"export {cost} from './forge';export {Run} from './run';export {obstacle} from './terrain';export {action} from './expedition'",resolveDir:'src',loader:'ts'},platform:'node',bundle:true,format:'esm',write:false}).outputFiles[0].text
const {cost,Run,obstacle,action}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))

const paths=[false,true,'hidden','ridge']
const spend=(ore,both)=>{
 let lv=0
 for(;lv<30;lv++){
   const price=cost('attack',lv)+cost('life',lv)+cost('gun',lv)*(both?2:1)
   if(ore<price)break
   ore-=price
 }
 return [lv,ore]
}
for(const [i,path] of paths.entries())for(const blade of [false,true]){
 let seed=31000+Number(i%2)
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const g=new Run()
 const lv=process.argv.includes('--max')?90:40
 Object.assign(g.stats,{life:lv,attack:lv,crit:lv===90?20:15})
 Object.assign(g.forge,{gun:lv,blade:lv})
 g.stats.skills={gun:[5,5,5],blade:[5,5,5]};const ore=[]
 const done=g.complete.bind(g)
 g.complete=()=>{done();g.stats.gifts[g.chapter]=2;ore.push(g.bag.stash.ore)}
 const retries=mainRoute(g,obstacle,'gun + pulse',i%2,i%2?'roof':'drain',0)
 assert.equal(g.mode,'won')
 expeditionRoutes(g,action).traverse(path,{tactical:true})
 assert.equal(g.mode,'won')
 g.playTheatre(false,g.playbill(true))
 let jump=0
 for(let i=0;i<5300&&!g.theatre.arena&&g.mode==='play';i++){
   const a=g.player,leap=a.x>[917,2315,3850,4655][jump]
   if(leap)jump++
   g.tick({axis:1,jump:leap,holdingJump:true,fire:i%19===0,skill:i===300,roll:i===80||i===820})
 }
 assert(g.boss)
 const start=g.elapsed,hp=g.player.hp,shield=g.shield
 for(let n=0;n<12000&&g.mode==='play';n++){
   stageFight(g,n,blade)
 }
 console.log(JSON.stringify({path,blade,retries,mode:g.mode,ore,hp,shield,left:g.player.hp,seconds:+(g.elapsed-start).toFixed(2),both:spend(ore[3],true),single:spend(ore[3],false)}))
 assert.equal(g.mode,'won');assert.equal(g.stats.defeated,15);assert.equal(g.stats.clears,4);assert.equal(g.stats.moons,10)
 const end=process.argv.includes("--ten")?10:process.argv.includes("--nine")?9:process.argv.includes("--eight")?8:process.argv.includes("--seven")?7:process.argv.includes("--six")?6:process.argv.includes("--five")?5:4
 for(let id=5;id<=end;id++)finishPass(g,blade,id)
}

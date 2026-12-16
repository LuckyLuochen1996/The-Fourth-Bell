const fs=require('fs')
const source=fs.readFileSync('checks/route052.cjs','utf8').split('for(const style')[0]
const driver=fs.readFileSync('../../tests/routes.mjs','utf8')
fs.writeFileSync('checks/travel.mjs',driver.replace('for(let w=0;w<2;w++){','for(let w=profile?.world??0;w<2;w++){').replace('g.beginTrip(profile&&!profile.independent?','g.beginTrip(profile?.record??(profile&&!profile.independent?').replace(':undefined,patrol)',':undefined),patrol)').replace('if(!w)g.beginTrip','if(profile?.record)break; if(!w)g.beginTrip'))
const theatre=fs.readFileSync('../../tests/four-run.mjs','utf8').split('g.playTheatre(false,g.playbill(true))')[1].split(' console.log(JSON')[0]
fs.writeFileSync('checks/pass53.mjs',fs.readFileSync('../../tests/five-route.mjs','utf8').replace("  fly(g,1)", "  if(g.player.melee){g.tick({axis:0,swap:true});for(let k=0;k<36;k++)g.tick({axis:0})}\n  fly(g,1)").replace("const jump=a.floor&&(warn","const jump=a.floor&&(id===10&&strike&&e.attack===4&&e.time<.47&&e.time>.29||id===10&&blade&&strike&&e.attack===1&&e.time<.79&&e.time>.54||warn").replace("const stats=g.stats","const oldMoons=g.stats.moons,oldClears=g.stats.clears,stats=g.stats").replace("stats.clears,id","stats.clears,Math.max(id,oldClears)").replace("stats.moons,id*(id+1)/2","stats.moons,oldMoons+id"))
eval(source+ `
const {stageFight}=require('../../../tests/troupe.mjs'),{expeditionRoutes}=require('./travel.mjs')
const base=new Run(),{finishPass}=require('./pass53.mjs')
for(const route of process.env.FULL?[process.env.FULL]:['gun','blade','mixed']){
 store.clear();boot()
 const guns=route==='mixed'?['blade','gun']:route==='gun'?['gun']:['blade','gun']
 let saved,playbill,entry,earned=0,rounds=0,failed=0
 function spend(){
 const order=[...guns,...['gun','blade'].filter(k=>!guns.includes(k))]
 if(p.stats.clears)for(const k of order)for(let i=0;i<3;i++)if(!p.stats.skills[k][i]&&!j.learn(k,i,0))return
 if(p.stats.clears===9&&p.stats.life===90)for(const k of guns)for(let s=7;s<=8;s++)if(p.stats.skills[k][2]===s)j.learn(k,2,s)
 if(p.stats.clears>=4)for(const k of guns)for(let s=1;s<Math.min(p.stats.clears,7);s++)if(p.stats.skills[k][2]===s&&p.ore>50)j.learn(k,2,s)
 const keys=['life','attack',...guns,'crit']
 const lv=k=>p.forge[k]??p.stats[k]
 const weight=k=>k==='crit'?2:k==='gun'&&route==='blade'?1.35:1
 for(let n=0;n<140;n++){
 keys.sort((a,b)=>lv(a)*weight(a)-lv(b)*weight(b))
 if(!keys.some(k=>j.upgrade(k,lv(k))))break
 }
 }
 for(let run=1;run<=(process.env.FULL?270:95);run++){
 const chapter=p.stats.clears+1
 if(chapter>(process.env.FULL?10:4))break
 const goal=[0,0,14,22,34,47,55,63,72,80,90][chapter]
 const id=chapter>1&&(Math.min(p.stats.life,p.stats.attack,p.forge.gun)<goal||failed>=2)?Math.max(1,chapter-1-Math.floor(failed/4)):chapter
 const before=p.ore
 let deaths=0
 const blade=route==='blade'||route==='mixed'&&(id===10?(run%4<2):run%2===0)
 if(id===1)deaths=mainRoute(g,m.exports.obstacle,blade?'blade':'gun + pulse',0,'roof',0,3)
 else if(id<=3){
 const record=id===chapter?saved:base.nextChapter(id-2)
 try{expeditionRoutes(g,m.exports.action).traverse(false,{world:id-2,record,tactical:true})}
 catch(err){if(g.mode!=='dying')throw err}
 }else if(id===4){
 g.playTheatre(false,id===chapter?playbill:undefined)
 `+theatre.replace('assert(g.boss)','if(g.mode==="play")assert(g.boss)')+`
 }else{
 const original=g.playValley.bind(g);g.playValley=()=>{g.playValley=original;original(false,false,id===chapter?entry:g.passEntry(false,id))};const moons=p.stats.moons
 try{finishPass(g,blade,id)}catch(err){if(g.mode!=='dying')throw err}
 if(g.mode==='won')assert.equal(p.stats.moons,moons+id)
 }
 assert(!g.invincible)
 earned+=p.ore-before
 if(g.mode==='won'){
 assert(j.bless(id-1,2))
 if(id===chapter){
 if(id<3)saved=structuredClone(g.tripSave)
 if(id===3)playbill=g.playbill(true)
 if(id>=4&&id<10)entry=g.passEntry(true,id+1)
 if(id===9)fs.writeFileSync('checks/run-'+route+'-nine.json',JSON.stringify({entry,p}))
 failed=0
 }else failed=0
 }else if(++failed>12){console.log('stalled',id,route);break}
 console.log(route,run,id,g.mode,deaths,p.ore-before,earned,p.stats.attack,p.stats.life,p.forge.gun,p.forge.blade,p.stats.skills.gun.join(''),p.stats.skills.blade.join(''),g.boss?.hp)
 spend()
 assert(j.sync());const prev=JSON.stringify(p);boot();assert.equal(JSON.stringify(p),prev)
 }
 console.log('END',route,p.stats.clears,earned,p.ore)
}
`)

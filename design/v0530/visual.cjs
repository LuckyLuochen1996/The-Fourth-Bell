const fs=require('fs'),{chromium}=require('playwright'),sharp=require('sharp'),assert=require('assert/strict')
const code=fs.readFileSync('src/main.ts','utf8')
const setup="  Object.assign(game.stats,{life:90,attack:90,crit:20,clears:9})\n  game.stats.skills={gun:[9,9,9],blade:[9,9,9]};Object.assign(game.forge,{gun:90,blade:90});Object.assign(equipped,game.forge)\n  linkedTrip=true\n   if(chapter===1){game.start(undefined,nextPath());if(direct){game.enter('tower');game.player.reserve=240}}\n else if(chapter<=3){\n  const data=initial(chapter-2)\n  if(chapter===3)data.boons={...game.playbill().boons,bonusHp:0,bonusAtk:0}\n  if(direct){data.trip.keys=3;data.trip.layer=2;data.reserve=240}\n  game.beginTrip(data,nextPath());game.player.ammo=game.capacity;if(game.tripSave)game.tripSave.ammo=game.capacity\n }else if(chapter===4){game.playTheatre();if(direct)game.openStage()}\n else game.playValley(direct,false,direct?undefined:game.passEntry(false,chapter as PassId),chapter as PassId)\n\n"
const add=`
window.inspectArena=(chapter,direct,slot)=>{
 prepareChapter(chapter)
 ${setup}
 if(direct){
 const e=game.boss
 Object.assign(e,{hp:999999,max:1000000,x:363,time:2})
 Object.assign(game.player,{x:248,melee:true,face:1,floor:true})
 }else Object.assign(game.player,{melee:true})
 refresh()
 if(slot)pressed.add('Digit'+slot)
}
window.inspectGame=game
window.introCheck=(id)=>{
 window.inspectArena(id,true,0)
 const p=canvas(1280,720);p.scale(2,2)
 const e=game.boss,v=new View(p)
 const state=()=>[e.x,e.y,e.time,e.clock,e.phase,e.hp,game.player.x,game.time].join(',')
 const before=state()
 for(const u of [0,.28,.49,.58,.88,1])entrance.paint(game,e,v,u)
 return before===state()
}`
const run=fs.readFileSync('build.cjs','utf8').replace("entryPoints:['src/main.ts']", "stdin:{contents:code+add,loader:'ts',resolveDir:__dirname+'/src'}").replace("'Fourth.html'","'checks/visual.html'")
eval(run)
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs'),args:['--disable-gpu']})
try{
const p=await b.newPage({offline:true,hasTouch:true,isMobile:true,viewport:{width:800,height:390}})
const errors=[];p.on('pageerror',e=>{if(!errors.length)console.log(e.stack.slice(0,420));errors.push(e.message)})
await p.goto(require('url').pathToFileURL(__dirname+'/checks/visual.html').href)
await p.waitForSelector('#loading',{state:'hidden'})
const snap=async n=>sharp(await p.screenshot()).jpeg({quality:93}).toFile('checks/'+n+'.jpg')
await snap('title')
for(let i=1;i<=10;i++)assert(await p.evaluate(id=>introCheck(id),i),'intro '+i)
console.log('60 intro frames isolated')
for(const direct of [false,true])for(let n=1;n<=10;n++){
 const slot=n===4?1:n%3+1
 await p.evaluate(([id,d,s])=>inspectArena(id,d,d?s:0),[n,direct,slot])
 if(direct)await p.waitForFunction(()=>inspectGame.lab.cast?.f>=30,null,{timeout:3000})
 else await p.waitForTimeout(175)
 await snap((direct?'boss':'field')+n)
 if(direct){
  await p.tap('#pause')
  await p.waitForSelector('#dialog:visible',{timeout:2200})
  const guide=await p.innerText('#info')
  assert(!guide.includes('A / D')&&!guide.includes('选技　I'))
  if(n===4||n===10)await snap('pause'+n)
  await p.keyboard.press('Escape')
  await p.waitForSelector('#hud:visible',{timeout:2200})
 }
 console.log(n,direct,await p.evaluate(()=>[inspectGame.chapter,inspectGame.player.y,inspectGame.lab.cast?.f]))
}
assert(!errors.length)
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})

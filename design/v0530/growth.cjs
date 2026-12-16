const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const code=fs.readFileSync('src/main.ts','utf8')
const add=`
window.qa={game,journal,profile,growth,home,revisit,
 clearFirst:()=>{game.enter('tower'); const e=game.boss;e.awake=true;e.barrier=0;game.hitEnemy(e,e.hp*2,e,'#fff');game.tick({axis:0});game.fallen=[]},
 clearChapter:()=>{
  const id=game.chapter+1
  if(id<4)game.visit(2,82)
  else if(id===4)game.openStage()
  else game.playValley(true,false,game.passEntry(true,id),id)
  const e=game.boss;e.awake=true;e.barrier=0;game.hitEnemy(e,e.hp*2,e,'#fff');game.tick({axis:0});game.fallen=[]
 },
 tri:()=>{game.stats.defeated=1023;game.stats.clears=10;game.stats.gifts.fill(2);journal.sync();home()}
}`
eval(fs.readFileSync('build.cjs','utf8').replace("entryPoints:['src/main.ts']", "stdin:{contents:code+add,loader:'ts',resolveDir:__dirname+'/src'}").replace("'Fourth.html'","'checks/growth.html'"))
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs')})
try{
for(const mobile of [true,false]){
 const p=await b.newPage({offline:true,hasTouch:mobile,isMobile:mobile,viewport:mobile?{width:640,height:360}:{width:1280,height:720}})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,160))});p.setDefaultTimeout(8500)
 const tap=s=>mobile?p.tap(s):p.click(s),shot=n=>p.screenshot({path:'checks/'+(mobile?'m':'d')+n+'.png'})
 try{
 await p.goto(require('url').pathToFileURL(__dirname+'/checks/growth.html').href+'#collection')
 await tap('#kiln')
 for(const k of ['blade','gun']){
  await tap('#'+k);await tap('#tree')
  await tap('#learn')
  await p.evaluate(()=>window.dispatchEvent(new Event('bell-back')))
  assert.equal(await p.locator('#undo').count(),0)
  assert(await p.isVisible('#treeBack'))
  await p.evaluate(()=>window.dispatchEvent(new Event('bell-back')))
  await tap('#tree')
  for(let i=0;i<3;i++){
   await tap('[data-node="'+i+'"]')
   await tap('#learn');await tap('#learn')
  }
  await shot(k);await tap('#treeBack')
 }
 assert.equal(await p.evaluate(()=>qa.profile.ore),200)
 await tap('#back');await tap('#depart');await p.waitForSelector('#hud:visible')
 await p.evaluate(()=>qa.clearFirst());await p.waitForSelector('#take:visible')
 await p.evaluate(()=>window.dispatchEvent(new Event('bell-back')));assert(await p.isVisible('#take'));await tap('[data-vow="2"]');await shot('gift')
 await tap('#take');await p.waitForFunction(()=>qa.game.chapter===1)
 console.log('chapter',await p.evaluate(()=>[qa.game.maxHp,qa.profile.ore,qa.game.stats.skills,qa.game.stats.gifts]))
 assert.deepEqual(await p.evaluate(()=>[qa.game.maxHp,qa.profile.ore]),[110,230])
 await p.reload();await tap('#rail');await tap('[data-stop="1"]');await shot('rail');await tap('#railGo')
 await p.waitForFunction(()=>qa.game.mode==='play'&&qa.game.chapter===0)
 await p.evaluate(()=>qa.clearFirst());await tap('[data-vow="1"]');await tap('#take')
 await p.waitForSelector('#campA[open]')
 assert.deepEqual(await p.evaluate(()=>[qa.game.stats.gifts[0],qa.profile.ore,qa.game.maxHp]),[1,250,100])
 await tap('#depart');await p.waitForFunction(()=>qa.game.chapter===1)
 for(let id=2;id<=10;id++){
  await p.evaluate(()=>qa.clearChapter());await p.waitForSelector('#take:visible')
  await tap('[data-vow="2"]');await tap('#take')
  if(id!==10)await p.waitForFunction(n=>qa.game.chapter===n,id)
  console.log('clear',id,await p.evaluate(()=>[qa.game.chapter,qa.game.stats.clears,qa.game.maxHp,qa.profile.ore]))
 }
 assert.equal(await p.evaluate(()=>qa.game.stats.gifts.join('')),'1222222222')
 await p.reload();await p.waitForSelector('#campA[open]');assert.deepEqual(await p.evaluate(()=>[qa.profile.stats.gifts.join(''),qa.profile.ore]),['1222222222',5670])
 for(let id=1;id<=10;id++){
  await tap('#rail');await tap('[data-stop="'+id+'"]');await tap(await p.isVisible('#replay')?'#replay':'#railGo')
  await p.waitForFunction(n=>qa.game.chapter===n-1&&qa.game.mode==='play',id)
  await p.evaluate(()=>qa.home())
 }
 assert.deepEqual(errors,[]);console.log('PASS',mobile)
 }catch(e){await shot('error');throw e}
 await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,570));process.exitCode=1})

const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({...require('../../../scripts/browser.cjs')})
try{
const p=await b.newPage({isMobile:true,hasTouch:true,offline:true,viewport:{width:720,height:360}})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(require('url').pathToFileURL(__dirname+'/visual.html').href)
await p.waitForSelector('#loading',{state:'hidden'})
const wait=fn=>p.waitForFunction(fn,null,{timeout:6000})
for(let [width,height] of [[640,360],[932,430],[1024,768]]){
 await p.setViewportSize({width,height})
 await p.evaluate(()=>inspectArena(1,true,0))
 await p.waitForTimeout(240)
 const controls=await p.evaluate(()=>{
 const box=q=>document.querySelector(q).getBoundingClientRect()
 const screen=box('#screen')
 const issues=[]
 for(const key of ['#boss','#mini','#mainFire','#ability0','#ability1','#ability2','#stickThumb','#jumpIt','#swapIt','#pause']){
 const r=box(key)
 if(r.width<20||r.height<15||r.left<screen.left-1||r.right>screen.right+1||r.top<screen.top-1||r.bottom>screen.bottom+1)issues.push(key)
 if(key!=='#boss'&&!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest(key))issues.push('blocked'+key)
 }
 return issues})
 assert.deepEqual(controls,[])
 await p.evaluate(()=>{
  const g=inspectGame,rect=document.querySelector('#mainFire').getBoundingClientRect(),screen=document.querySelector('#screen').getBoundingClientRect()
  g.bullets.push({x:(rect.left+rect.width/2-screen.left)*640/screen.width+g.camera,y:(rect.top+rect.height/2-screen.top)*360/screen.height+g.cameraY,vx:0,vy:0,life:.7,radius:4,hostile:true})
 })
 await wait(()=>document.querySelector('#mainFire').classList.contains('overHero'))
 await wait(()=>!document.querySelector('#mainFire').classList.contains('overHero'))
 await p.tap('#mini');await p.waitForSelector('#atlas:visible')
 await p.tap('#fold');await p.tap('#ability1')
 await wait(()=>!!inspectGame.lab.cast)
 await p.tap('#swapIt')
 await wait(()=>!inspectGame.player.melee&&inspectGame.skillWait>0)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await wait(()=>inspectGame.mode==='pause')
 let cd=await p.evaluate(()=>inspectGame.skillWait)
 await p.waitForTimeout(175)
 assert.equal(await p.evaluate(()=>inspectGame.skillWait),cd)
 console.log('pass',width,height,cd)
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,400));process.exitCode=1})

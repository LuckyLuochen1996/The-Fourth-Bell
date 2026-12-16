const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({...require('../../../scripts/browser.cjs')})
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 const errs=[],base='https://appassets.androidplatform.net/'
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errs.push(e.message))
 await p.route('**/*',r=>{
 const url=r.request().url(),file=url.slice(base.length)
 if(url.startsWith(base)&&/^[a-zA-Z0-9_-]+[.](html|js|png|webp)$/.test(file))return r.fulfill({path:path.resolve(process.argv[2],file)})
 errs.push(url.slice(0,85));return r.abort()
 })
 const tap=s=>p.tap(s),back=()=>p.evaluate(()=>window.dispatchEvent(new Event('bell-back')))
 await p.goto(base+'index.html');await p.waitForSelector('#campOpen:visible')
 assert.equal(await p.locator('#safe,#jumpGo,#trial').count(),0)
 assert.match(await p.title(),/0.59.0/)
 await tap('#campOpen');await tap('#rail');await back();await p.waitForSelector('#sheet',{state:'hidden'})
 await tap('#kiln');await tap('#blade');await tap('#tree')
 assert.match(await p.innerText('#growth'),/还差 8 星砂/)
 await back();await p.waitForSelector('#growth',{state:'hidden'})
 await tap('#back');await tap('#depart');await p.waitForSelector('#hud:visible')
 await back();await p.waitForSelector('#dialog:visible')
 await back();await p.waitForSelector('#hud:visible')
 await p.evaluate(()=>window.dispatchEvent(new CustomEvent('bell-audio',{detail:false})))
 await p.waitForSelector('#dialog:visible')
 await p.evaluate(()=>window.dispatchEvent(new CustomEvent('bell-audio',{detail:true})))
 assert(await p.isVisible('#dialog'))
 await p.reload();await p.waitForSelector('#campOpen:visible')
 assert(await p.evaluate(()=>localStorage.getItem('fourth050.fernfall.ember.v1')!==null))
 assert.deepEqual(errs,[])
 console.log('PASS split Android assets, no external requests, back stack, focus loss, reload')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})


const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({...require('../../../scripts/browser.cjs')})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(10500)
 const file=require('url').pathToFileURL(process.argv[2]).href
 await p.goto(file);await p.waitForSelector('#campOpen:visible');assert((await p.title()).includes('0.59.0'))
 assert.equal(await p.evaluate(()=>typeof window.qa),'undefined')
 await p.click('#campOpen');await p.click('#kiln');await p.click('#blade');await p.click('#tree')
 assert.match(await p.innerText('#growth'),/还差 8 星砂/)
 await p.click('#treeBack');await p.click('#back');await p.click('#depart');await p.waitForSelector('#hud:visible')
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(850);await p.keyboard.up('ArrowRight')
 assert.deepEqual(errors,[]);console.log('PASS offline release file, zero balance, camp/forge/skill/field')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,320));process.exitCode=1})

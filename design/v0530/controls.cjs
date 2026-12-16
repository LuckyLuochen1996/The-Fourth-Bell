const {chromium}=require('playwright'),assert=require('assert/strict'),sharp=require('sharp')
const url=require('url').pathToFileURL(__dirname+'/Fourth.html').href
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs')})
try{
const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
p.setDefaultTimeout(6500)
const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
await p.addInitScript(()=>{
 window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]}
 Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})
})
const tap=s=>p.click(s),button=async i=>{
 for(const state of [true,false])await p.evaluate(async([i,state])=>{pad.buttons[i].pressed=state;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},[i,state])
}
await p.goto(url);await p.waitForSelector('#loading',{state:'hidden'})
await tap('#prefsOpen');await p.getByText('按键与手柄',{exact:false}).click()
await p.getByText('攻击　J',{exact:true}).click();await p.keyboard.press('KeyZ')
assert.match(await p.innerText('#stationBody'),/攻击　Z/)
await tap('#stationClose')
await tap('#prefsOpen');await p.getByText('画面与反馈',{exact:false}).click()
await p.getByText('伤害数字',{exact:false}).click();await tap('#stationClose')
await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
const pref=await p.evaluate(()=>JSON.parse(localStorage['fourth050.fernfall.controls.1']))
assert.equal(pref.map.KeyJ,'KeyZ');assert.equal(pref.numbers,false)
await p.focus('#start');await button(13);await button(0);await p.waitForSelector('#campA[open]')
await button(1);await p.waitForSelector('#campA',{state:'hidden'})
await tap('#start');await p.waitForSelector('#hud:visible')
const ammo=Number(await p.innerText('#clip'));await p.keyboard.press('KeyZ');await p.waitForFunction(n=>Number(document.querySelector('#clip').textContent)<n,ammo,{timeout:2500})
assert(Number(await p.innerText('#clip'))<ammo)
await p.keyboard.press('Escape');await p.getByText('返回营地',{exact:true}).click()
await tap('#rail');await tap('#expedition');await p.waitForSelector('#hud:visible')
await tap('#fieldForge');await p.waitForSelector('#shop:visible')
await tap('#back');await p.waitForSelector('#hud:visible')
assert.ok(await p.evaluate(()=>localStorage['fourth050.fernfall.crossing.1']&&localStorage['fourth050.fernfall.ember.v1']))
assert.deepEqual(errors,[]);console.log('PASS remap, preferences, simulated gamepad, pause, independent trip, field forge')
}finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,600));process.exitCode=1})


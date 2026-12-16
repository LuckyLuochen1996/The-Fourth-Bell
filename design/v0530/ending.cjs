const {chromium}=require('playwright'),es=require('esbuild'),fs=require('fs'),assert=require('assert/strict')
const api={}
Function('module',es.buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal'",resolveDir:'../pre0501/src',loader:'ts'},platform:'node',format:'cjs',bundle:true,write:false}).outputFiles[0].text)(api)
const mem={},old=new api.exports.Journal(()=>({setItem:(k,v)=>mem[k]=v,getItem:k=>mem[k]??null})),run=new api.exports.Run()
old.data.profile.ore=187;old.data.profile.archive=['street','roof','drain'];old.data.profile.stats.defeated=511;old.data.profile.stats.clears=9
run.onSave=p=>old.write(p);run.start(0,0)
assert(old.data.point)
const key='fourth050.fernfall.ember.v1',sharp=require('sharp')
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs')})
try{
const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
p.setDefaultTimeout(9500)
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await p.addInitScript(({key,v})=>{if(!localStorage[key])localStorage[key]=v},{key,v:mem['fernfall.ember.v1']})
await p.goto(require('url').pathToFileURL(__dirname+'/simulation.html').href)
const state=()=>p.evaluate(k=>localStorage[k],key)
for(let i=0;i<9;i++){await p.click('[data-vow="2"]');await p.click('#take')}
await p.click('#bookOpen');assert.match(await p.innerText('#stationBody'),/差一盏灯/);await p.click('#stationClose')
for(const mask of [0,3]){
 await p.click('#start');await p.waitForSelector('#hud:visible')
 await p.evaluate(m=>window.finishTest(m),mask)
 await p.click('[data-vow="1"]');await p.click('#take');await p.waitForSelector('#reel[open]')
 const data=await state(),profile=JSON.parse(JSON.parse(data).body).profile
 assert.equal(!!profile.morningTrain,!!mask)
 if(mask){
  for(let i=0;i<11;i++)await p.click('#nextLine')
  assert.match(await p.innerText('#reel header'),/迟到的乘客/)
  await p.waitForTimeout(860);await sharp(await p.screenshot()).resize(960).toFile('dawn.jpg')
 }
 await p.click('#skipReel');await p.click('#nextLine')
 await p.getByText('终章 · 黄线外的长椅',{exact:true}).click()
 await p.keyboard.press('Escape')
 await p.getByText('返回营地',{exact:true}).click();await p.click('#goHome')
 await p.reload();await p.click('#bookOpen')
 const book=await p.innerText('#stationBody')
 assert.match(book,/黄线外/);assert.equal(book.includes('迟到的乘客'),!!mask)
 await p.getByText('片尾放映',{exact:false}).click();await p.click('#skipReel');await p.click('#nextLine');await p.click('#stationClose')
 assert.equal(await state(),data)
 console.log('PASS legacy, victory, skip, replay, reload, no duplicated rewards',mask)
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.log(String(e).slice(0,500));process.exitCode=1})

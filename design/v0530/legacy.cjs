const {chromium}=require('playwright'),assert=require('node:assert/strict'),es=require('esbuild')
const api={}
Function('module',es.buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal'",resolveDir:'../pre0501/src',loader:'ts'},platform:'node',format:'cjs',bundle:true,write:false}).outputFiles[0].text)(api)
const url=require('url').pathToFileURL(__dirname+'/Fourth.html').href
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs')})
try{
for(const n of [1,2]){
 const mem={},j=new api.exports.Journal(()=>({setItem:(k,v)=>mem['fourth050.'+k]=v,getItem:k=>null})),r=new api.exports.Run()
 const profile=j.data.profile
 Object.assign(profile,{ore:187,archive:n===1?['drain']:['roof','street']})
 profile.stats.defeated=511;profile.stats.clears=9
 if(n===2){profile.valley=r.passEntry(false,7);profile.valley.melee=true}
 r.onSave=p=>j.write(p);r.start(0,0)
 if(n===2)mem['fourth050.fernfall.ember.v1']='corrupt'
 const p=await b.newPage({offline:true,viewport:{width:960,height:540}})
 await p.addInitScript(m=>Object.assign(localStorage,m),mem)
 await p.goto(url+'#camp');await p.waitForSelector('#campA[open]');await p.evaluate(()=>document.querySelector('#vista').decode())
 for(let i=0;i<9;i++){await p.click('[data-vow="3"]',{timeout:5000});await p.click('#take')}
 await p.waitForSelector('#growth[open]',{state:'hidden'})
 assert.match(await p.innerText('#stock'),/187/)
 assert.match(await p.innerText('#place'),n===1?/汐灯街口/:/霞帆盐港/)
 const slots=await p.evaluate(()=>[50,150,250].map(x=>document.querySelector('#shelf canvas').getContext('2d').getImageData(x-22,48,44,40).data.some((a,i)=>i%4===3&&a>180)))
 assert.deepEqual(slots,n===1?[false,false,true]:[true,true,false])
 await p.screenshot({path:'checks/legacy'+n+'.jpg'})
 await p.click('#stationStory');await p.click('#skipReel');await p.click('#prev');await p.click('#depart');await p.waitForSelector('#hud:visible')
 console.log('PASS legacy',n,slots)
 await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,500));process.exitCode=1})


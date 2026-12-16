const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const code=fs.readFileSync('src/main.ts','utf8')
const add=`
window.qa={story,sound:()=>[night?.region,night?.chapter,night?.c.state],storage:()=>{
 const mem=new Map(),provider=()=>({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)})
 const journal=new Journal(provider);journal.data.profile.ore=23;journal.sync()
 mem.set('fernfall.ember.v1','corrupt')
 const copy=new Journal(provider)
 const bad=new Journal(()=>({getItem:provider().getItem,setItem:()=>{throw Error('full')}}))
 return [copy.data.profile.ore,copy.warning,bad.upgrade('life',0),bad.data.profile.ore,bad.data.profile.stats.life]
}}`
eval(fs.readFileSync('build.cjs','utf8').replace("entryPoints:['src/main.ts']", "stdin:{contents:code+add,loader:'ts',resolveDir:__dirname+'/src'}").replace("'Fourth.html'","'checks/recover.html'"))
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs')})
try{
const p=await b.newPage({offline:true});p.setDefaultTimeout(12000)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(require('url').pathToFileURL(__dirname+'/checks/recover.html').href)
await p.click('#campOpen')
assert.deepEqual(await p.evaluate(()=>qa.storage()),[23,'已从备份恢复',false,23,0])
for(let i=1;i<=10;i++){
 await p.waitForFunction(n=>qa.sound().join(',')==='camp'+n+','+n+',running',i)
 await p.click('#next')
}
const focus=on=>p.evaluate(on=>window.dispatchEvent(new CustomEvent('bell-audio',{detail:on})),on)
await focus(false);await p.waitForFunction(()=>qa.sound()[2]==='suspended')
await focus(true);await p.waitForFunction(()=>qa.sound()[2]==='running')
console.log('PASS audio regions, backup, failed transaction rollback')
await p.evaluate(()=>qa.story(11))
for(let i=0;i<5;i++)await p.click('#nextLine')
const line=await p.innerText('#reel p')
assert.match(line,/第四声/)
const visible=on=>p.evaluate(on=>{Object.defineProperty(document,'hidden',{value:!on,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},on)
await visible(false);await p.waitForTimeout(4900);assert.equal(await p.innerText('#reel p'),line)
assert.equal(await p.evaluate(()=>qa.sound()[2]),'suspended')
await visible(true);await p.waitForFunction(()=>qa.sound()[2]==='running')
await p.click('#auto');await p.waitForTimeout(4700);assert.equal(await p.innerText('#reel p'),line)
await p.click('#auto');await p.waitForFunction(s=>document.querySelector('#reel p').innerText!==s,line)
assert.deepEqual(errors,[]);console.log('PASS visibility simulation, suspended audio, resume and manual pause')
}finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,450));process.exitCode=1})

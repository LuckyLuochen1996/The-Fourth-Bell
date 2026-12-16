const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({...require('../../../scripts/browser.cjs'),args:['--enable-precise-memory-info']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.setDefaultTimeout(16000)
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(__dirname+'/../Fourth.html').href)
 await p.click('#campOpen')
 await p.click('#campGuard');await p.click('#sheet article div button')
 await p.waitForTimeout(430);await p.screenshot({path:'checks/camp.png'})
 await p.click('#depart');await p.waitForSelector('#hud:visible')
 await p.keyboard.press('u');await p.waitForTimeout(540)
 await p.screenshot({path:'checks/idle.png'})
 await p.evaluate(()=>{
  const canvas=document.querySelector('#world canvas')
  window.capture=[];window.times=[]
  const record=new MediaRecorder(canvas.captureStream(60),{mimeType:'video/webm',videoBitsPerSecond:7500000})
  window.record=record;record.ondataavailable=e=>capture.push(e.data);record.start()
  requestAnimationFrame(function measure(t){times.push(t);if(record.state==='recording')requestAnimationFrame(measure)})
 })
 await p.waitForTimeout(600)
 await p.keyboard.down('d');await p.waitForTimeout(270);await p.keyboard.up('d')
 await p.waitForTimeout(240);await p.keyboard.press('j');await p.waitForTimeout(700)
 await p.keyboard.down('j');await p.waitForTimeout(1020);await p.keyboard.up('j')
 await p.waitForTimeout(530);await p.keyboard.press('Space');await p.waitForTimeout(160);await p.keyboard.press('j');await p.waitForTimeout(1050)
 const url=await p.evaluate(()=>new Promise(resolve=>{
  record.onstop=()=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(new Blob(capture,{type:'video/webm'}))};record.stop()
 }))
 fs.writeFileSync('checks/close.webm',Buffer.from(url.split(',')[1],'base64'))
 const metrics=await p.evaluate(async()=>{
  const gaps=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b)
  return {frames:gaps.length,median:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.floor(gaps.length*.95)],heap:performance.memory.usedJSHeapSize}
 })
 console.log('recording',metrics)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await p.waitForSelector('#dialog:visible')
 await p.keyboard.press('Escape');await p.waitForSelector('#hud:visible')
 const measure=await p.evaluate(()=>new Promise(resolve=>{
  const t=[],heap=[performance.memory.usedJSHeapSize]
  requestAnimationFrame(function collect(time){
   t.push(time)
   if(t.length<240)return requestAnimationFrame(collect)
   heap.push(performance.memory.usedJSHeapSize)
   const gaps=t.slice(1).map((x,i)=>x-t[i]).sort((a,b)=>a-b)
   resolve({median:gaps[119],p95:gaps[227],heap})
  })
 }))
 console.log('240 frame sample',measure)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,560));process.exitCode=1})

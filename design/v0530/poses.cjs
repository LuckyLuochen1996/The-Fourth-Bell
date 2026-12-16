const fs=require('fs'),{chromium}=require('playwright'),sharp=require('sharp'),assert=require('node:assert/strict')
const code=fs.readFileSync('src/main.ts','utf8')
const add=`
import {cuts as timing} from './strikes'
window.poseTest=()=>{
 const g=new Run();g.start(0)
 const a=g.player
 const canvas=document.createElement('canvas');canvas.width=1560;canvas.height=720
 const ctx=canvas.getContext('2d')
 const frames=[[0,0],[0,0,1],[0,0,2],[0,0,3],[0,35],[0,32],[0,23],[0,6],[1,29],[2,26],[3,14],[0,0]]
 return frames.map(([cut,frame,move],i)=>{
  Object.assign(a,{x:0,y:0,face:move===2?-1:1,floor:cut!==3,cut,swing:frame/120,melee:true,flow:false,queued:false,vx:move===1?160:0,stride:1.7,crouch:move===3})
  for(let k=0;k<30;k++){g.time+=1/60;resetPose(g)}
  ctx.save();ctx.translate(i%4*390+159,Math.floor(i/4)*240+194);ctx.scale(3.4,3.4);drawGuard(ctx,a,g.time);ctx.restore()
  const data=ctx.getImageData(i%4*390,Math.floor(i/4)*240,390,240).data
  let l=390,r=0
  for(let j=3;j<data.length;j+=4)if(data[j]>55){const x=(j>>2)%390;l=Math.min(l,x);r=Math.max(r,x)}
  return [l,r]
 }).concat([canvas.toDataURL()])
}`
eval(fs.readFileSync('build.cjs','utf8').replace("entryPoints:['src/main.ts']", "stdin:{contents:code+add,loader:'ts',resolveDir:__dirname+'/src'}").replace("'Fourth.html'","'checks/pose.html'"))
;(async()=>{
const b=await chromium.launch({...require('../../scripts/browser.cjs'),args:['--disable-gpu']})
try{
const p=await b.newPage({offline:true});p.on('pageerror',e=>console.log(e.message.slice(0,140)))
await p.goto(require('url').pathToFileURL(__dirname+'/checks/pose.html').href)
await p.waitForSelector('#loading',{state:'hidden'})
const poses=await p.evaluate(()=>poseTest())
const img=Buffer.from(poses.pop().split(',')[1],'base64')
await sharp(img).flatten({background:'#203248'}).png().toFile('checks/poses.png')
console.log(poses)
for(const i of [0,1,3,11])assert(poses[i][0]<65&&poses[i][1]<225)
assert(poses[2][1]>250&&poses[2][0]>95)
for(const i of [5,8,9,10])assert(poses[i][1]>315)
}finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,440));process.exitCode=1})

import {foePose,windSpan} from './foePose'
import {canvas,glow,line,rect,poly,type Pen} from './pixels'
import {sizes} from './kitSizes'
import {jetLength} from './specialist'
import type {Run,Enemy} from './run'

const {sin,cos,PI}=Math
const rosters:Record<number,Record<string,number>>={
 3:{crab:0,ray:1,sentry:2,hound:3,eye:4,stag:5,owl:6,snail:7,lantern:8,warden:9},
 4:{hound:10,sentry:11,mantis:12},
 5:{hound:13,owl:14},
 6:{hound:16,owl:17,mantis:18},
 7:{hound:19,owl:20,mantis:21},
 8:{hound:22,owl:23,mantis:24},
 9:{hound:25,owl:26,mantis:27},
 10:{hound:28,owl:29,mantis:30}
}
export function unitKey(n:number,e:Enemy){return rosters[n]?.[e.form||e.kind]}
const widths=[42,49,33,44,23,44,37,48,26,46,44,36,49,40,39,0,36,35,49,41,29,47,43,39,48,43,38,48,45,41,46]
const accents=['','','','#ff8742','#ffd386','#85ffe7','#ffce45','#6dfbff','#ff86bf','#ffe695','#ff5639']
let atlas:HTMLImageElement
export function sprite(p:Pen,id:number,x:number,y:number,w:number,h=0,angle=0,base=.5){
 atlas??=document.getElementById('season') as HTMLImageElement
 const [a,b]=sizes[id]
 h=h||w*b/a
 p.save();p.translate(x,y);if(angle)p.rotate(angle)
 p.imageSmoothingEnabled=true
 p.drawImage(atlas,id%8*152+2,(id>>3)*152+2,a,b,-w*.5,-h*base,w,h)
 p.restore()
}
// Each region uses its own pivot, preparation angle, idle travel and silhouette, as percentages of the trimmed sprite.
type Joint=[number,number,number,number,...number[]]
const wings:Joint[]=[[31,55,-.63,.38,0,0,32,0,36,52,19,66,0,62],[70,53,.62,-.38,65,0,100,0,100,62,80,65,65,49]]
const paws:Joint[]=[[34,65,.55,.16,0,75,36,57,42,71,29,100,0,100],[78,64,-.46,-.15,66,61,83,55,100,71,100,100,67,100]]
const joints:Record<number,Joint[]>={
 0:[[51,56,.71,.09,18,94,32,61,58,48,71,68,54,100,18,100],[20,51,.48,-.09,0,43,24,38,30,59,13,94,0,94]],
 1:[[45,44,-.34,.24,36,39,100,35,100,81,62,75],[51,56,.32,-.23,24,60,55,48,66,100,34,100]],
 2:[[22,41,.34,.04,0,27,21,26,29,45,14,56,0,51],[57,26,-.82,.25,51,13,52,0,90,0,90,29,59,32]],
 3:[[32,56,.32,.038,0,0,34,0,44,54,29,89,0,100],[78,56,-.35,.14,72,29,100,20,100,87,84,88,73,60]],
 5:[[33,52,.52,.06,0,23,34,25,39,60,22,82,0,79],[42,72,.61,.14,17,99,31,69,48,57,54,78,36,100]],
 6:[[43,51,-.54,.39,19,26,42,0,100,0,100,58,43,63]],
 7:[[56,56,-.29,.055,35,49,43,0,100,0,100,67,67,74,46,68]],
 8:[[50,10,.24,.14,0,13,100,13,100,100,0,100]],
 9:[[32,58,.43,.06,0,47,43,42,44,79,18,100,0,87],[78,46,-.72,-.07,64,37,94,34,100,79,80,83,72,60]],
 10:paws,11:[[38,72,-.46,.36,32,58,59,0,100,0,100,48,60,71]],
 12:[[34,33,1.05,.12,0,8,35,15,37,39,0,72],[66,33,-1.05,-.12,61,30,88,8,100,25,100,68,65,42]],
 13:paws,14:[[46,54,-.5,.43,39,51,43,0,100,0,100,56,59,65]],
 16:[[30,38,-.48,.1,11,28,20,0,85,0,51,36,29,42],[75,66,-.62,.11,58,68,82,44,100,89,100,100,82,100]],
 17:[[44,40,-.62,.51,39,32,52,0,100,0,82,37,51,47]],
 18:[[29,50,.74,.08,0,0,32,0,36,44,26,75,0,75]],
 19:[[73,45,.37,.18,60,37,74,0,100,0,100,100,74,100,75,67]],
 20:[[51,50,-.27,.18,27,46,95,43,100,100,42,100,34,62]],
 21:[[43,58,.83,.09,9,100,16,65,45,43,59,56,51,90,38,100],[21,52,.51,-.13,0,41,27,37,26,60,10,83,0,82]],
 22:[[34,47,.42,.08,0,0,43,0,51,38,34,76,0,78]],
 23:wings,24:[[43,53,.95,.1,0,27,46,43,47,54,0,51],[73,31,-.94,-.09,52,0,96,0,93,32,72,40,66,23]],
 25:[[71,39,.54,.13,46,0,100,0,100,46,71,50,63,29],...paws],
 26:wings,27:[[21,43,.89,.16,0,32,30,39,25,83,0,82],[77,40,-.89,-.16,70,34,100,34,100,82,75,79]],
 28:paws,29:[[40,48,-.51,.33,35,35,34,0,100,0,100,47,64,62,42,59]],
 30:[[24,53,.36,.05,0,20,33,15,34,70,22,98,0,98],[63,28,.27,.12,57,12,100,5,100,98,74,77,59,43]]
}
const rigs=new Map<number,{body:HTMLCanvasElement,parts:HTMLCanvasElement[]}>()
export function prepareRoster(chapter:number){
 for(const id of Object.values(rosters[chapter]??{}))rig(id)
}
function rig(id:number){
 const found=rigs.get(id)
 if(found)return found
 const [w,h]=sizes[id],base=canvas(w,h)
 sprite(base,id,w/2,h/2,w,h)
 const parts=(joints[id]||[]).map(([x,y,,, ...pts])=>{
  const out=canvas(w,h)
  for(const p of [out,base]){
   p.save();p.beginPath()
   for(let k=0;k<pts.length;k+=2)p.lineTo(pts[k]*w/100,pts[k+1]*h/100)
   p.closePath()
   if(p===out){p.clip();sprite(p,id,w/2,h/2,w,h)}
   else{p.globalCompositeOperation='destination-out';p.fill()}
   p.restore()
  }
  return out.canvas
 })
 const result={body:base.canvas,parts};rigs.set(id,result);return result
}
// Blend joints only, leaving position, hit frame and weapon timing authoritative.
const poses=new WeakMap<Enemy,{at:number,amount:number}>()
function followPose(e:Enemy,wanted:number){
 const last=poses.get(e),dt=last?e.clock-last.at:1
 const amount=last&&dt>=0&&dt<.12?last.amount+(wanted-last.amount)*(1-Math.exp(-dt*39)):wanted
 poses.set(e,{at:e.clock,amount})
 return amount
}
export function localEnemy(p:Pen,g:Run,n:number,e:Enemy,age:number){
 const id=unitKey(n,e)
 if(id===undefined)return false
 const [w,h]=sizes[id],scale=widths[id]/w,H=h*scale,t=e.clock
 const wind=e.phase==='warn',go=e.phase==='strike',air=e.kind==='eye'||e.kind==='owl'||id===11||id===27
 const span=windSpan(e)
 const u=wind&&span>0?Math.max(0,Math.min(1,1-e.time/span)):0
 // Crane locks at .49 remaining, weight starts to fall at .32.
 const taut=id===11?(go?1:Math.min(1,u*2.4)):id===10?u*u:0
 const wing=id===11&&wind?Math.sin(Math.PI*Math.min(1,Math.max(0,(u-.25)*1.4))):0
 const prep=followPose(e,wind?.18+.82*u:go?-Math.min(.88,e.time*5):0)
 e=foePose(e)
 const hit=e.impact?Math.max(0,1-(g.time-e.impact.at)/.14):0
 const walk=Math.abs(e.speed)>2&&!wind,beat=t*(air?11:walk?15:4)+e.spawn
 const y=e.y-(id===11&&e.summon?1+wing*2:air?Math.max(2,18-H*.46)+2.3*sin(t*4):walk?Math.abs(sin(beat))*1.5:0)+age*6
 const color=e.flash?'#ffffc7':accents[n]
 if(n===4){
  const cx=e.x+sin(t*3)*4*(1-taut),bar=y-H-20-taut*(id===11?14:7)
  for(const d of [-1,1]){
   const mid=(bar+y-H*.55)/2,mx=cx+d*(10+5*(1-taut))
   const c=taut>.75?(id===11?'#a9f6ff':'#ffac54'):'#ffd89091'
   line(p,c,cx+d*9,bar,mx,mid,.65+taut*.55)
   line(p,c,mx,mid,e.x+d*11,y-H*.55,.65+taut*.55)
  }
  sprite(p,15,cx,bar,22,12,.16*sin(t*3)*(1-taut))
 }
 if(id===7&&go){
  const len=jetLength(e)
  for(let k=0;k<16;k++){
   const f=(t*2.6+k/16)%1,X=e.x+e.face*f*len,r=3+sin(f*PI)*6
   glow(p,X,e.y-7,r+5,'#ff541bc0');line(p,k%2?'#ff6a25':'#ffe99b',X,e.y-3,X,e.y-6-r,3)
  }
 }
 p.save();p.globalAlpha*=1-age
 p.translate(e.x+hit*(e.impact?.side??-e.face)*2,y)

 p.scale(-e.face,1)
 const readyLean=wind&&e.fxTier==='elite'&&[6,7,8,10].includes(n)&&e.attack===0
 if(readyLean)p.rotate(-u*.16)
 const tilt=id===4?t*1.6:age*.94+(air?.075*sin(t*5):0)+prep*(id===5?-.21:.086)
 p.translate(0,-H*.5);p.rotate(tilt);p.scale(scale,scale*(1-.052*Math.max(0,prep)+.014*sin(t*4)-age*.45))
 p.translate(-w/2,-h/2)
 const r=rig(id)
 p.imageSmoothingEnabled=true;p.drawImage(r.body,0,0)
 r.parts.forEach((part,i)=>{
  const [X,Y,bend,idle]=joints[id][i],x=w*X/100,y=h*Y/100
  // Protect the committed attack silhouette and mirror recoil across both facings.
  const hitPose=e.response
  const recoil=hitPose?hitPose.pose*hitPose.side*(-e.face)*(wind||go?.42:1)*(hitPose.blade?1:.55):0
  const a=recoil*(i%2?.22:-.26)+prep*bend-wing*.72+idle*sin(beat+i*.47)*(wind?.21:walk||air?1:.48)+age*.44
  p.save();p.translate(x,y);p.rotate(a)
  p.beginPath();p.arc(0,0,Math.min(w,h)*.062,0,2*PI);p.fillStyle='#322439';p.fill()
  p.drawImage(part,-x,-y);p.restore()
 })
 p.restore()
 if(wind||go||e.flash){
  const x=e.x+e.face*widths[id]*.28
  glow(p,x,y-H*.57,10+15*u,e.flash?'#fffde0d0':color+'86')
  if(wind)for(let j=0;j<4;j++){
   const a=t*4+j*PI/2,r=4+11*(1-u)
   line(p,color,x+cos(a)*r,y-H*.58+sin(a)*r,x+cos(a)*(r+3),y-H*.58+sin(a)*(r+3),1.35)
  }
 }
 if(id===9&&e.braced)for(let i=0;i<e.braced;i++)line(p,'#ffe5b2',e.x-6+i*4,y-14,e.x-3+i*4,y-23,1.5)
 return true
}



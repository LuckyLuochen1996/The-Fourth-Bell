import type {Run} from './run'
import {labArt} from './rig'
import {bladePose,cuts} from './strikes'
import {glow,type Pen} from './pixels'
import {beats} from './dragonStrike'
export const skin={wings:false}
export const crowned=(g:Run)=>skin.wings&&labArt.on&&g.forge.blade>=60&&g.slot===2
function atlas(p:Pen,id:string,t:number,x:number,y:number,alpha:number,size:number){
 const fin=id==='finish',w=fin?256:320,h=fin?192:200,n=Math.floor(t*(fin?32:48))
 if(t<0||t>=.75||alpha<=0)return
 const img=document.getElementById('moon-'+id) as HTMLImageElement
 p.save();p.translate(x,y);p.scale(size,size)
 p.globalAlpha*=Math.min(1,alpha,(.75-t)*4)
 p.drawImage(img,n%5*w,Math.floor(n/5)*h,w,h,-w/2,fin?-142:-126,w,h)
 p.restore()
}
const release=new WeakMap<Run["player"],number>()
export function moonBack(p:Pen,g:Run){
 if(!crowned(g))return
 const a=g.player,s=g.spell
 if(s&&!s.fire)release.set(a,g.time-(s.age+9)/120)
 const t=g.wind?(10-g.wind)/120:g.time-(release.get(a)??-2)
 if(t<.61)atlas(p,'atlas',t*1.22,a.x,a.y-(a.crouch?16:27),Math.min(.94,.16+6*t),.77)
 // The seal stays behind the victim. The existing rings carry actual simulation timestamps.
 const end=g.rings.find(r=>!r.fire&&r.beat===5)
 if(end)atlas(p,'finish',g.time-end.at,end.x,end.y,.95,.91)
 if(!s||s.fire||!s.lock||s.lock.lost)return
 const age=s.age-s.lock.at
 if(age>=beats[5])return
 p.save();p.translate(s.x,s.y);p.scale(1,.62)
 const r=33+16*Math.min(1,age/20)
 for(let j=0;j<6;j++){
  const dt=age-beats[j]
  if(dt<0)break
  p.save();p.rotate(j*Math.PI/3+age*.013)
  p.strokeStyle='#ffdf93';p.lineWidth=1
  p.beginPath();p.arc(0,0,r,-.42,.42);p.stroke()
  p.translate(r,0)
  glow(p,0,0,15,'#62eeffa0')
  p.fillStyle='#baffff';p.beginPath();p.moveTo(-5,0);p.lineTo(0,-3);p.lineTo(10,0);p.lineTo(0,3);p.fill()
  if(dt<12){
   p.globalAlpha*=1-dt/12;p.fillStyle='#fffbce'
   p.beginPath();p.moveTo(-r,0);p.lineTo(6,-3);p.lineTo(36,0);p.lineTo(6,3);p.fill()
  }
  p.restore()
 }
 p.restore()
}
// Local to the mirrored wrist coordinate system and the game's wall mask.
export function moonEdgeLight(p:Pen,g:Run){
 if(!crowned(g))return
 const a=g.player,b=bladePose(a),cut=cuts[a.cut],dt=cut.span-a.swing-cut.contact
 const k=1-Math.abs(dt)/.095
 if(k<=0)return
 p.save();p.translate(b.handX,b.handY);p.rotate(b.angle)
 p.globalAlpha*=k
 glow(p,b.length,0,19,'#64eeffad')
 for(let i=0;i<6;i++){
  const x=b.length-i*5,y=(i%2?1:-1)*(2+i*1.4)*k
  p.fillStyle=i%2?'#ffdf92':'#94ffff'
  p.beginPath();p.moveTo(x-7,0);p.lineTo(x,y);p.lineTo(x+3,y*1.5);p.lineTo(x-2,y*.32);p.fill()
 }
 p.restore()
}


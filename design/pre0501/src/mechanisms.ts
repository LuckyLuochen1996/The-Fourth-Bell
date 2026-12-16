import {glow,line,rect,poly,type Pen} from './pixels'
import {sprite} from './roster'
import type {Run} from './run'
import {cofferKey,latch,passageOpen,type Site} from './expedition'

export function lamp(p:Pen,g:Run,x:number,y:number,on:boolean){
 const n=g.chapter+1,t=g.time
 p.save()
 if(!on)p.globalAlpha*=.74
 sprite(p,53+n,x,y,[29,38,50,36,36,33,31,32][n-3],64,0,1)
 p.restore()
 if(on){
  glow(p,x,y-43,40+4*Math.sin(t*3),'#77fff197')
  for(let i=0;i<6;i++)rect(p,'#beffed',x+13*Math.sin(i*4+t),y-29-(i*11+t*16)%49,1.5,3)
 }
}
export function gateArt(p:Pen,g:Run,x:number,y:number,open:boolean,w=76,h=78){
 const t=g.time,c=open?'#89ffed':'#ff7e4b'
 rect(p,'#11162c',x-w*.23,y-h*.65,w*.46,h*.65)
 sprite(p,46+g.chapter,x,y,w,h,0,1)
 glow(p,x,y-h*.32,w*.46,c+(open?'96':'52'))
 if(open)for(let i=0;i<8;i++)rect(p,c,x+Math.sin(i*2.5)*w*.16,y-(t*23+i*13)%(h*.54),1,3)
 else for(const d of [-1,1])line(p,c,x+d*8,y-16,x-d*8,y-36,2)
}
export function supply(p:Pen,g:Run,x:number,y:number,w=26,spent=false){
 p.save()
 if(spent)p.globalAlpha*=.46
 else glow(p,x,y-w*.35,w,'#ffbf545e')
 sprite(p,62+g.chapter,x,y,w,w*(spent?.42:.78),0,1)
 p.restore()
}
export function gem(p:Pen,g:Run,x:number,y:number){
 glow(p,x,y,21,'#fff39989')
 sprite(p,70+g.chapter,x,y,22,0,.13*Math.sin(g.time*3))
}
export function broken(p:Pen,g:Run,x:number,y:number,w:number,age?:number){
 const a=age===undefined?0:Math.min(1,age/.48)
 sprite(p,47,x+w/2+Math.sin(g.time*60)*a,y,w,18,0,0)
 line(p,a?'#ff9f66':g.chapter===4?'#86ffcb':'#ffd691',x,y,x+w,y,2)
 for(let i=0;i<5*a;i++){
  const u=x+(i+.4)*w/5
  line(p,'#311e35',u,y,u+6,y+9,2)
  rect(p,'#e99851',u,y+13+a*a*(8+i*4),3,3)
 }
}
export function foundry(p:Pen,g:Run,s:Site,t:number){
 const {x,y,kind:k,id}=s,j=g.journey!
 if(k==='coffer')return supply(p,g,x,y,39,j.spent.includes(cofferKey(s)))
 if(k==='camp')return lamp(p,g,x,y,j.lit.includes(x))
 if(k==='rope'||k==='lift'){
  const top=s.top!,ride=j.ride?.s===s,h=ride?g.player.y:g.liftStops.get(x)??y
  for(const d of [-8,8]){
   line(p,'#3d2731',x+d,top-16,x+d,y,4)
   line(p,'#c69263',x+d,top-16,x+d,y,1)
  }
  for(let v=top;v<y;v+=9)line(p,k==='rope'?'#ffc478':'#6c5147',x-8,v,x+8,v,2)
  sprite(p,72,x,top-12,30,30,ride?t*4:0)
  if(k==='lift'){
   rect(p,'#201a29',x-24,h-4,48,9)
   for(let i=-22;i<=18;i+=8)line(p,'#ffae4f',x+i,h+3,x+i+4,h-3,4)
  }
  return
 }
 if(k==='spring'){
  if(!j.spent.includes(String(x))){
   sprite(p,35,x,y,29,20,0,1)
   glow(p,x,y-20,23,'#43fcfbaa')
   for(let i=0;i<5;i++)rect(p,'#acfaff',x+i*4-9,y-15-(t*18+i*7)%22,2,4)
  }
  return
 }
 if(k==='seal'){
  glow(p,x,y-22,29,j.keys&(1<<id)?'#5affe9bb':'#ff9723af')
  sprite(p,73,x,y-22,34,40)
  if(j.keys&(1<<id))rect(p,'#92fff1',x-4,y-25,8,5)
  return
 }
 const open=k==='door'||(k==='gate'?j.keys===3:passageOpen(j,s)&&!(j.layer===3&&id&&j.depth<2))
 gateArt(p,g,x,y,open,k==='pass'?54:74,k==='pass'?61:79)
 if(k==='gate')for(let i=0;i<2;i++)rect(p,j.keys&(1<<i)?'#7effdb':'#ef644c',x-10+15*i,y-48,6,7)
 else if(k==='pass'&&!open){
  const q=latch(j)
  if(q){
   line(p,'#e9924a',x,y-15,q.x,q.y,1.5)
   glow(p,q.x,q.y,26,'#ff674baa')
   sprite(p,73,q.x,q.y,24,27,.09*Math.sin(t*3))
  }
 }else{
  const d=k==='pass'?id?-1:1:j.layer?1:-1
  for(const side of [-1,1])line(p,'#ffe7ac',x,y-26+4*d,x+7*side,y-26-3*d,2)
 }
}

export function eruption(p:Pen,x:number,y:number,w:number,h:number,t:number,style:number){
 const fire=style!==6
 if(h<=0)return
 p.save()
 p.beginPath();p.rect(x-w,y-h,w*2,h);p.clip()
 const grad=p.createLinearGradient(x-w,0,x+w,0)
 grad.addColorStop(0,'#fc381100');grad.addColorStop(.5,fire?'#ff5f0bbf':'#ffbf2877');grad.addColorStop(1,'#fc381100')
 p.fillStyle=grad;p.fillRect(x-w,y-h,w*2,h)
 for(let i=-2;i<=2;i++){
  const a=t*8+i*3.4,u=x+i*w*.34,k=h*(1-Math.abs(i)*.115+.06*Math.sin(a)),r=w*.29
  for(let j=0;j<3;j++){
   const b=r*(1-j*.33),v=y-k*(1-j*.19)
   p.beginPath();p.moveTo(u-b,y)
   p.bezierCurveTo(u-b*2,y-k*.39,u+b*Math.sin(a),y-k*.65,u+b*Math.cos(a),v)
   p.bezierCurveTo(u+b*.63,v+8,u+b*1.5,y-k*.27,u+b,y)
   p.fillStyle=(fire?['#ff4222','#ff9b1c','#fff3ad']:['#ff8224','#ffd434','#fff6b0'])[j];p.fill()
  }
 }
 for(let i=0;i<18;i++){
  const f=(t*1.43+i*.171)%1
  p.fillStyle=i%2?'#fffec5':'#ff9824';p.beginPath()
  p.ellipse(x+Math.sin(i*21+f)*w*.9,y-h*f,1.2,fire?3:1.7,0,0,Math.PI*2);p.fill()
 }
 p.restore()
}
export function prism(p:Pen,x:number,h:number,t:number){
 const v=276-h
 const grad=p.createLinearGradient(x-21,0,x+21,0)
 for(const [i,c] of ['#fc563200','#ff523eaf','#ffa435','#fffcd1','#ffa435','#ff523eaf','#fc563200'].entries())grad.addColorStop(i/6,c)
 p.fillStyle=grad;p.fillRect(x-21,v,42,h)
 for(let i=0;i<5;i++){
  const f=(t*1.8+i*.2)%1
  p.beginPath();p.ellipse(x,276-h*f,17,4,0,t*6+i,t*6+i+4);p.strokeStyle='#fff4a5bb';p.lineWidth=1.4;p.stroke()
 }
 glow(p,x,v,23,'#ffb43abc')
 poly(p,'#fff6ce',[x-6,v,x,v-4,x+6,v,x,v+6])
}
export function derrick(p:Pen,x:number){
 const wood=p.createLinearGradient(x-72,0,x-57,0)
 ;['#251b38','#6b3e45','#ad5c42','#572f3d','#251b38'].forEach((c,i)=>wood.addColorStop(i/4,c))
 p.fillStyle=wood;p.fillRect(x-72,37,15,239)
 line(p,'#211829',x-64,123,x+6,52,11);line(p,'#9d5543',x-64,123,x+6,52,7)
 line(p,'#ffc270',x-65,120,x+6,49,1)
 rect(p,'#241931',x-82,41,108,14);rect(p,'#9b5141',x-80,43,104,8)
 line(p,'#ffbb70',x-81,43,x+24,43)
 for(const y of [40,113,200,251]){
  rect(p,'#241934',x-75,y,21,13)
  for(const d of [1,5,9])rect(p,'#dc904d',x-74,y+d,19,2)
 }
 for(let u=x-46;u<x+23;u+=16)rect(p,'#ffc47b',u,46,2,2)
 sprite(p,73,x-65,49,31,36)
}

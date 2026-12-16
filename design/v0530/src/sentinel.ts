import {hero as h,rod,sat,ease,sin,cos,PI,mix} from './rig'
import {recoilPose,bladePose,saber,drawTime,cuts} from './strikes'
import {scabbard} from './scabbard'
import {ward} from './ward'
import {gun} from './actors'
import {glow,type Pen} from './pixels'
import type {Run} from './run'
type A=Run['player']
let lastActor:A|undefined, last=0,v=0,face=1,stop=0,turn=0,c=0,grab=0,count=0,speed=0
export function sample(g:Run){
 const a=g.player,t=g.time,dt=t-last
 if(lastActor!==a||dt<0||dt>.25){lastActor=a;face=a.face;v=a.vx;stop=turn=grab=speed=0;c=+a.crouch;count=g.upgrades.length}
 if(!a.vx&&v&&a.floor)stop=1
 if(face!==a.face)turn=1
 if(g.upgrades.length>count&&a.crouch)grab=1
 count=g.upgrades.length
 const d=Math.max(0,dt)
 c=mix(c,+a.crouch,sat(d*22));speed=mix(speed,+(a.floor&&!!a.vx),sat(d*19))
 stop=sat(stop-d*5);turn=sat(turn-d*7);grab=sat(grab-d*3)
 last=t;v=a.vx;face=a.face
}
const edge='#090919',cloth='#24213b',lit='#43445e',gold='#efb45c'
function arm(p:Pen,x:number,y:number,u:number,v:number,front:boolean){
 const dist=Math.hypot(u-x,v-y)||1
 const bend=Math.sqrt(Math.max(1,8**2-(dist/2)**2))*(front?1:-.6)
 const ex=(x+u)/2-(v-y)/dist*bend,ey=(y+v)/2+(u-x)/dist*bend
 rod(p,x,y,ex,ey,5.6,edge,cloth,lit)
 rod(p,ex,ey,u,v,5,edge,'#23354b','#546578')
 rod(p,ex,ey,ex+.2,ey+.5,5.7,edge,'#855738','#30344d')
 rod(p,mix(ex,u,.23),mix(ey,v,.23)-1,mix(ex,u,.57),mix(ey,v,.57)-1,1,'#83979f')
 rod(p,mix(ex,u,.7),mix(ey,v,.7),mix(ex,u,.78),mix(ey,v,.78),4.3,edge,gold)
 h.fist(p,u,v,0,.17)
 if(front)h.guard(p,x,y,Math.atan2(ey-y,ex-x)-1.8,.181)
}
function silk(p:Pen,x:number,y:number,t:number,flow:number,fall:number,dead:number){
 for(let k=1;k>=0;k--){
  p.beginPath()
  for(let i=0;i<=30;i++){
   const q=i<16?i/15:2-i/15
   const flap=sin(8*t-6*q+k*2)*2+sin(15*t-10*q)*.58
   const yy=y+q*(flap*(1-dead)+7+4*k-flow*8-fall*8-4*dead)+(i<16?-1:1)*(2.9-q*1.9)+2*k
   p.lineTo(x-q*(17+7*flow+3*k-6*dead)*(1-turn*q*q*1.7),Math.min(-.4,yy+sin(q*PI)*turn*6))
  }
  p.closePath();p.strokeStyle='#340c21';p.lineWidth=1.5;p.stroke()
  p.fillStyle=k?'#881738':'#d53243';p.fill()
 }
}
export function sentinel(p:Pen,a:A,t:number,blocked=false,death=0,casting?:number){
 const roll=a.roll>0,r=roll?1-a.roll/.265:0,tuck=sin(PI*r)**.5
 const knee=ease((death-.06)/.45),dead=ease((death-.49)/.56)
 const crouch=death?knee:c,air=!a.floor&&!death&&!roll
 const run=air||roll||death?0:speed*(1-.65*crouch)
 const hit=sin(PI*a.stagger/.16),kick=recoilPose(a.kick),land=sin(PI*a.landing/.12)
 const fall=air?Math.max(-1,Math.min(1,a.vy/390)):0,boost=sin(PI*a.boost/.22)
 const pose=bladePose(a),drive=a.swing?pose.drive:0
 const lean=(run*.29+drive*.31-hit*.38+.36*crouch+.16*land-.27*stop-.24*turn-.1*kick+.18*boost)*(1-dead)+1.57*dead
 const hip=-2*stop-4*crouch+3.5*drive+4*dead
 const base=-15+8*crouch+2*dead+3.7*land+-run*cos(a.stride*2)*1.22+4*tuck
 const length=11-.7*sin(t*3)-2.8*crouch-4*tuck+3*dead
 const pick=sin(grab*PI)
 const x=hip+length*sin(lean),y=base-length*cos(lean)+pick*1.2
 p.save();p.translate(a.x,a.y);p.scale(a.face,1);p.imageSmoothingEnabled=true
 if(a.immune&&!roll)p.globalAlpha*=.87+.12*cos(t*36)
 if(death){p.beginPath();p.rect(-60,-75,120,75);p.clip()}
 if(roll&&a.floor){p.beginPath();p.rect(-60,-75,120,75);p.clip()}
 if(roll){p.translate(0,-13);p.rotate(2*PI*ease(r));p.translate(0,13)}
 p.save()
 if(roll){
  p.translate(x,y);p.rotate(-.65*tuck);p.scale(1-.52*tuck,1-.25*tuck);p.translate(-x,-y)
 }
 silk(p,x,y,t,run+.32*drive,fall,dead)
 p.restore()

 for(const s of [-1,1]){
  const q=a.stride+(s<0?PI:0)
  // At 64 px per cycle the planted sole travels exactly opposite the body.
  const phase=((q/(PI*2)-.08)%1+1)%1, swing=sat((phase-.34)/.66)
  const stride=phase<.34?10.88-phase*64:mix(-10.88,10.88,ease(swing))-2.4*sin(PI*2*swing)
  let fx=mix(s*(7+drive*2)+stop*3,stride,run),fy=-run*8*sin(PI*swing)**1.4
  if(air){
   const split=a.swing?drive*(a.airUp?1:-1):0
   fx=s*(7+fall*3+2*split)+3*boost
   fy=s>0?-7+fall*4-boost*4-2*split:-5-fall*4-3*drive
  }
  fx=mix(fx,hip+s*6-10*dead,crouch)
  fx=mix(fx,s*6,tuck);fy=mix(fy,-7,tuck)
  const ay=fy-3.7,dx=fx-hip,dy=ay-base,d=Math.hypot(dx,dy)||1
  const b=Math.sqrt(Math.max(1,7.6**2-d*d*.25))*(s===1?1:.55)
  const kx=(hip+fx)/2+b*dy/d,ky=Math.min(-3.8,(base+ay)/2-b*dx/d)
  rod(p,hip,base,kx,ky,7.4,edge,cloth,lit)
  rod(p,kx,ky,fx,ay,5.4,edge,'#26425c','#517283')
  h.boot(p,fx,fy-7.5,air?.19*s:roll?.43*tuck:run*sin(PI*swing)*(.64-swing),.157,.167)
  rod(p,kx,ky,kx+.8,ky-.3,4.7,edge,gold,'#2e5068')
 }
 rod(p,hip,base,x,y,10,edge,cloth,'#1f364b')
 h.chest(p,hip,base,lean,.173,length/63)
 h.belt(p,hip,base-.5,lean*.43,.17,.165-.057*crouch)
 h.lantern(p,hip,base,sin(6*t)*.14+lean,.16)
 const aim=Math.atan2(sin(a.angle),Math.abs(cos(a.angle)))
 const height=a.crouch?10:20,load=sin(PI*a.reload/.86),draw=a.draw/drawTime
 const angle=draw*(a.windFrom+.25)+(1-draw)*(aim*(1-load)-load*.72)
 const retired=roll||death>0||a.ward>=0
 const off=-3*kick-2*load
 const grip=(u:number,v:number)=>[u*cos(angle)-v*sin(angle)-draw*5,-height+u*sin(angle)+v*cos(angle)+draw*5] as const
 const [sx,sy]=grip(14+off,2.4)
 const [gx,gy]=grip(6+off,3)
 // Only the recovery frames retire the blade. Never shorten an active strike.
 const linked=a.queued||a.flow
 const tail=cuts[a.cut].span*(a.cut===3?.32:.34)
 const out=retired?0:casting??(linked&&a.swing?1:a.swing?ease(a.swing/tail):0)
 const socket=hip+.5,seat=base-.7
 const tilt=-.29+.21*crouch+.15*land+.095*run+.035*run*sin(2*a.stride)+.07*fall+.26*dead
 const hx=socket+4*cos(tilt),hy=seat+4*sin(tilt)
 const wristX=mix(hx,pose.handX,out),wristY=mix(hy,-height+pose.handY,out)
 if(a.melee&&!roll&&!death)scabbard(p,socket,seat,tilt,1-ease(out/.25),!!a.flaming)
 const overhead=a.melee&&out>0&&pose.angle<-1.37
 const sword=()=>{
  if(!out)return
  p.save();p.translate(wristX,wristY)
  if(out<1){
   // Roll the spine back toward the belt, hiding the tip first as it enters the throat.
   // Return along the same side of the body throughout recovery.
     const target=(pose.end>0?PI:-PI)+tilt
   const direction=mix(target,pose.angle,ease((out-.27)/.73))
   p.rotate(direction)
   p.beginPath();p.rect(-14,-15,14+pose.length*ease(out/.8),30);p.clip()
   p.rotate(-pose.angle)
   p.globalAlpha*=ease(out/.25)
  }
  p.translate(-pose.handX,-pose.handY)
  saber(p,a,t,true);p.restore()
 }
 if(overhead)sword()
 if(retired||a.melee)arm(p,x+2,y+2,hip-8-4*drive,base-2-drive*5+pick*6,false)
 else {
  // Release the support hand only; keep the trigger hand on the rotated grip.
  const pull=sat(load*1.3+pick)
  const tx=mix(sx,hip+5,pull),ty=mix(sy,base+3+pick*2,pull)
  arm(p,x+2,y+2,tx,ty,false)
  if(load>.22)rod(p,tx,ty,tx+1.5,ty-4,3.7,edge,gold)
 }
 h.helm(p,x+2-3*tuck,y+1+3*tuck,lean*.66+(a.melee?-.09:aim*.28)+.47*tuck+.45*dead+.22*pick,.17)
 glow(p,x+6,y-3,5,'#36e9ff63')
 if(retired){
  if(a.ward>=0&&!death&&!roll)ward(p,a.ward,(u,v)=>arm(p,x+1,y+2,u,v,true))
  else arm(p,x-3,y+2,hip+6+8*dead,base-3+2*dead,true)
 }else if(a.melee){
  if(!overhead)sword()
  arm(p,x-3+6*drive,y+2,wristX,wristY,true)
 }else{
  p.save();p.translate(-draw*5,-height+draw*5);p.rotate(angle);p.translate(off,0)
  gun(p,a,t,'gun')
  if(a.kick>.03&&!blocked)gun(p,a,t,'flash')
  p.restore()
  arm(p,x-3,y+2,gx,gy,true)
 }
 p.restore()
}

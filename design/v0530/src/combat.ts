import {powerRatio,giftFactor} from './progression'
import {obstacle} from './terrain'
// Per-chapter body angle, compression, response duration, joint offsets and rest-only lift.
const profiles=[
 {turn:.049,sink:.087,pace:1,limbs:[],lift:0},
 {turn:.067,sink:.055,pace:.88,limbs:[],lift:18},
 {turn:.024,sink:.04,pace:1.14,limbs:[-.19,.11],lift:0},
 {turn:.058,sink:.033,pace:1.16,limbs:[.23,-.24,.16],lift:0},
 {turn:.074,sink:.018,pace:.84,limbs:[.27,-.25,.12],lift:0},
 {turn:.043,sink:.11,pace:1.05,limbs:[-.18,.22,-.16],lift:12},
 {turn:.032,sink:.116,pace:1.23,limbs:[.08,-.17,.19],lift:0},
 {turn:.089,sink:.041,pace:.79,limbs:[.29,-.21,.18],lift:31},
 {turn:.028,sink:.046,pace:1.08,limbs:[.18,-.15,.13],lift:0},
 {turn:.021,sink:.034,pace:1.33,limbs:[],lift:0}
]
const profile=(g:Run)=>profiles[g.chapter]||profiles[0]
function corridor(g:Run,x:number,y:number){
 let left=9,right=g.map.width-9
 for(const b of g.surfaces){
  if(b.ledge||b.top>=y)continue
  if(b.left>=x)right=Math.min(right,b.left-7)
  if(b.right<=x)left=Math.max(left,b.right+7)
 }
 return (v:number)=>Math.min(Math.max(right,x),Math.max(Math.min(left,x),v))
}
function supported(g:Run,x:number,y:number){
 return g.surfaces.some(b=>b.top===y&&x+6>b.left&&x-6<b.right)
}
import type {Enemy,Run} from './run'
import {cuts} from './strikes'
import {sentinel} from './sentinel'
import {effect} from './impact'
type Pen=CanvasRenderingContext2D
type XY={x:number,y:number}
export type Reaction={limbs:number[],start:number,side:number,tilt:number,strength:number,life:number,pose:number,blade:boolean}
const beats=[[26,52,78,106],[25,61,91,139],[31,62,86,110,134,191]]
// Last seven simulation ticks blend into the belt grip even between swing windows.
export function castExtension(i:number,f:number){
 const row=beats[i]
 return Math.min(1,Math.max(0,(row[row.length-1]+22-f)/7))
}
const sat=(x:number)=>Math.max(0,Math.min(1,x))

const smooth=(x:number)=>sat(x)**2*(3-2*sat(x))
type Cast={rise:number,y:number,i:number,f:number,x:number,dir:number,center:number,reach:number}
type Spark=XY&{tier:number,part:number,floor:number,i:number,j:number,start:number,last:boolean,side:number,crit:boolean,steel:boolean}
export class Combat{
 cast?:Cast
 lifted=new Map<Enemy,number>()
 contact=0
 stop=0
 power=1
 fx:Spark[]=[]
 echoes:Run['player'][]=[]
 reset(){for(const [e,y] of this.lifted)e.y=y;this.cast=undefined;this.stop=0;this.lifted.clear();this.fx=[];this.echoes=[]}
 begin(g:Run,slot:number){
  const p=g.player,dir=p.face,bound=corridor(g,p.x,p.y)
  const e=g.enemies.filter(e=>e.hp&&!e.shift&&Math.abs(e.y-p.y)<(e.kind==='wolf'?173:115)&&
   !obstacle(g.surfaces,{x:p.x,y:p.y-14},{x:e.x,y:e.y-14})&&bound(e.x)===e.x&&(e.x-p.x)*dir>=-12&&Math.abs(e.x-p.x)<213).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
  const center=bound(e?.x??p.x+dir*136)
  // Lock the initial height only. The enemy can still leave the arc.
  const rise=e&&e.kind==='wolf'&&e.y<p.y-54?Math.min(133,p.y-e.y):0
  this.cast={rise,y:p.y,i:slot-1,x:p.x,dir,f:0,center,reach:bound(center+dir*84)}
  g.slot=slot;g.dialTotal=g.quick?324:240*(slot+1);g.skillWait=g.dummy?0:g.dialTotal
  p.chain=p.swing=p.vx=p.turn=p.jumpBuffer=p.boost=p.landing=0;p.queued=p.flow=p.crouch=false;p.connected=true
  g.sound(slot===3?'bell':'gust')
 }
 step(g:Run){
  const a=this.cast!,p=g.player,{i,x,dir,center:b,reach:r}=a,f=++a.f
  const bound=corridor(g,x,a.y)
  const front=bound(b-dir*48),back=bound(b+dir*48)
  const frames=i===0?[[0,x,0],[11,x-dir*9,0],[33,r,0],[42,r,0],[59,front,0],[67,front,0],[85,r,0],[94,r,0],[116,x,0]]:
   i===1?[[0,x,0],[12,x-dir*7,0],[25,front,0],[50,front,85],[72,back,126],[80,back,126],[101,front,137],[117,b-dir*22,147],[139,b-dir*28,0],[159,front,0]]:
   [[0,x,0],[18,x-dir*9,0],[42,r,0],[162,r,0],[176,r+dir*8,0],[202,x,0]]
  let k=1
  while(k<frames.length-1&&frames[k][0]<f)k++
  const [t,u,v]=frames[k-1],[t2,u2,v2]=frames[k],w=sat((f-t)/(t2-t)),q=.3*w+.7*smooth(w)
  const py=p.y
  p.x=bound(u+(u2-u)*q);p.y=a.y-v-(v2-v)*(v2<v?w*w:q)
  if(i===0&&a.rise)p.y-=a.rise*smooth((f-10)/18)*(1-smooth((f-104)/12))
  if(i===1&&f>25&&!this.lifted.size)p.y=a.y-(a.y-p.y)*(a.rise?1:.57)
  if(i===1&&f>25&&this.lifted.size&&[...this.lifted.keys()][0].fxTier==='elite')p.y=a.y-(a.y-p.y)*.72
  p.y=Math.max(Math.min(a.y,g.highTrail?-277:62),p.y)
  p.vy=(p.y-py)*120;p.floor=p.y>=a.y&&supported(g,p.x,a.y)
  p.face=dir*(i===0?(f<=37||f>63&&f<=89||f>115?1:-1):i===1?(f<63||f>137?1:-1):f<43||f>201?1:-1)
  p.crouch=f<11||i===1&&f>139&&f<152||i===2&&f>154&&f<178
  p.immune=Math.max(0,p.immune-1/120);p.stagger=Math.max(0,p.stagger-1/120);p.cooldown=Math.max(0,p.cooldown-1/120)
  if(f%3===0){this.echoes.unshift({...p});this.echoes.length=Math.min(5,this.echoes.length)}
  const j=beats[i].findIndex((h,k)=>f>=h-10&&f<Math.min(h+20,(beats[i][k+1]??999)-10))
  p.swing=0
  if(j>=0){
   const dt=f-beats[i][j]
   p.cut=i===1?[0,0,1,1][j]:j%3===0?2:j%2?0:1
   const cut=cuts[p.cut]
   p.swing=(cut.span-cut.contact)*(1-Math.max(0,dt)/20)-Math.min(0,dt)*cut.contact/10
   if(dt===-9)g.sound(i===1&&j===0?'lift':'slash')
  }
  for(const [e,base] of this.lifted){
   if(e.kind==='wolf'){
    const elapsed=(f-25)/120
    if(!e.hp||e.shift||elapsed>=.30){if(!e.shift)e.y=base;this.lifted.delete(e);continue}
    e.y=base-profile(g).lift*Math.sin(Math.PI*elapsed/.30)
    e.time=Math.max(0,e.time-1/120);e.clock+=1/120
    continue
   }
   const h=e.fxTier==='elite'?62:109
   e.y=base-h*(smooth((f-25)/34)*(1-smooth((f-113)/26))+.08*Math.sin(Math.PI*sat((f-61)/30)))
   if(f>=139){e.y=base;this.lifted.delete(e)}
  }
  if(j>=0&&f===beats[i][j]){
   const last=j===beats[i].length-1
   for(const e of g.enemies){
    if(e.hp<=0||e.shift||g.theatre?.director===e)continue
    if(!this.lifted.has(e)&&obstacle(g.surfaces,{x:p.x,y:p.y-14},{x:e.x,y:e.y-14}))continue
    const radius=e.kind==='wolf'?46:13
    const dx=Math.abs(e.x-(i===2||i===1&&last?b:p.x))
    const dy=Math.abs(e.y-(i===2?a.y-72:p.y))
    if(dx>radius+(i===2?99:i===1&&last?115:88)||dy>(i===1?162:i===2?96:84))continue
    if(i===1&&!j&&e.kind==='wolf'&&profile(g).lift&&e.phase==='rest'&&e.time>.33&&!e.barrier&&!e.awake&&!e.frozen&&e.hp-g.skillPower('blade',1)*giftFactor(g.stats,1)/5.35>e.max/2){
     this.lifted.set(e,e.y)
    }
    if(i===1&&!j&&!e.barrier&&!e.frozen&&e.kind!=='sentry'&&e.fxTier!=='boss'&&e.kind!=='wolf'&&(e.fxTier!=='elite'||e.phase==='idle'||e.phase==='rest')){
     this.lifted.set(e,e.kind==='owl'||e.kind==='eye'?e.y:e.home);e.phase='rest';e.time=.28;e.speed=0
    }
    const total=powerRatio('blade',i,g.stats.skills.blade[i])
    g.moonHit(e,total*(last?2.35:1)/(beats[i].length+1.35))
   }
   if(last)g.sound(i===2?'bell':i===1?'shatter':'finishCut')
  }
  if(f>beats[i][beats[i].length-1]+22){
   p.swing=p.vy=0;p.face=dir;p.crouch=false;p.y=a.y
   if(i!==1||!supported(g,p.x,a.y))p.x=x
   p.floor=supported(g,p.x,a.y)
   this.cast=undefined;this.echoes=[]
  }
 }
 respond(g:Run,e:Enemy,side:number,tilt:number,blade:boolean,crit:boolean,point:XY){
  const a=blade?this.cast:undefined,j=a?beats[a.i].indexOf(a.f):-1
  const heavy=a?j===beats[a.i].length-1:blade&&g.player.cut===2
  const steel=g.chapter===8||g.chapter===2&&e.kind==='wolf'||!!e.barrier,armor=e.phase==='warn'||e.phase==='strike'
  const strength=(blade?heavy?1.44:1:crit?.87:.48)*(armor?.64:1)*(steel?.72:1)*this.power
  if(a)side=a.i===2?(j%2?1:-1)*a.dir:g.player.face
  if(a?.i===1)tilt=heavy?1:-1
  if(e.kind==='wolf'&&e.phase==='strike')tilt*=.56
  const repeated=!blade&&e.response&&!e.response.blade&&g.time-e.response.start<.24
  if(repeated)tilt+=g.hitCount%2?.28:-.28
  const def=profile(g)
  e.response={limbs:def.limbs,start:g.time,side,tilt,strength,life:(blade?heavy?.238:.16:crit?.14:.094)*(e.kind==='wolf'?def.pace:1),pose:0,blade}
  const part=e.kind==='wolf'?g.chapter+1:0
  this.fx.push({tier:a?g.stats.skills.blade[a.i]:0,part,floor:a?.y??e.y,i:a?a.i:blade?-1:-2,j,start:g.time,x:point.x,y:point.y,last:heavy,side,crit,steel})
  if(blade){
   this.stop=a?(heavy?8:3):heavy?5:3
   this.contact++
  }
  if(steel)g.sound('clink')
 }
 pose(c:Pen,g:Run,e:Enemy){
  const h=e.response
  if(this.lifted.has(e)&&e.kind!=='wolf'){
   c.translate(e.x,e.y-15);c.rotate(.48*Math.sin((e.home-e.y)*.023)*-e.face);c.translate(-e.x,15-e.y)
  }
  if(!h)return
  if(g.time-h.start>=h.life){h.pose=0;return}
  const u=sat((g.time-h.start)/h.life),z=h.pose=h.strength*(1+h.tilt*.14)*Math.sin(Math.PI*Math.sqrt(.08+.92*u))*(1-u**2)
  const big=e.fxTier==='boss'
  if(big&&g.chapter===9&&(e.phase==='strike'||e.phase==='warn'))return
  c.translate(e.x,e.y)
  c.rotate(h.side*z*(big?profile(g).turn:h.blade?.205:.137))
  c.scale(1+.054*z,1-z*(h.tilt<-.2?-.044:big?profile(g).sink:.087))
  c.translate(-e.x,-e.y)
 }
 trail(c:Pen,g:Run){
  if(!this.cast)return
  c.save();c.globalCompositeOperation='lighter'
  this.echoes.forEach((p,k)=>{if(Math.hypot(p.x-g.player.x,p.y-g.player.y)>6){c.globalAlpha=.25-.045*k;sentinel(c,p,g.time,false,0,1)}})
  c.restore()
 }
 paint(c:Pen,g:Run){
  if(!this.fx.length&&!this.cast)return
  this.fx=this.fx.filter(h=>g.time-h.start<(h.i>=0?.73:h.i===-1?.24:.15))
  if(this.fx.length>28)this.fx.splice(0,this.fx.length-28)
  effect(c,g,this.cast,this.fx,this.power)
 }
}

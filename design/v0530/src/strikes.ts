import {moonEdgeLight} from './moon'
import {labArt} from './rig'
import {flame} from './combustion'
import {glow,poly} from './pixels'
import {getMoonEdgeColors} from './dot/fx-colors'
import {paint,shownStage,paletteKey} from './wardrobe'
import {ink,line,rect,type Pen} from './art'
import type {Run} from './run'
import {obstacle} from './terrain'

// Timings are integral simulation steps. The edge crosses the forward axis at contact.
// Immediate shoulder impulse followed by a smooth return within the existing shot.
export const recoilPose=(kick:number)=>Math.sin(Math.PI*.5*kick/.085)**2
export const drawTime=.105
export const cuts=[
  {span:36/120,contact:4/120,damage:1,reach:62,start:1.18,end:-1.98},
  {span:36/120,contact:7/120,damage:1,reach:65,start:-1.98,end:1.16},
  {span:36/120,contact:10/120,damage:2,reach:72,start:.21,end:-.19},
  {span:18/120,contact:4/120,damage:1,reach:67,start:-2.23,end:1.94}
]
type Actor=Run['player']
const clamp=(n:number)=>Math.min(1,Math.max(0,n))
const smooth=(value:number)=>{const x=clamp(value);return x*x*(3-2*x)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function bladePose(actor:Actor){
  const cut=cuts[actor.cut],air=actor.cut===3
  const elapsed=cut.span-actor.swing,active=actor.swing>0
  const start=air&&actor.airUp?1.84:cut.start
  const end=air&&actor.airUp?-2.27:cut.end
  const contact=cut.contact,finish=contact+(air?.044:.096)
  const load=contact*.34
  const draw=actor.draw/drawTime
  const idle=actor.crouch?-.25:actor.floor?.22:-.42
  const link=(actor.queued||actor.flow)&&actor.chain>0&&active
  const rest=link&&air&&!actor.floor?(actor.airUp?cut.start:1.84):
    link&&!air&&actor.cut<2&&actor.floor?cuts[actor.cut+1].start:idle
  const before=clamp((elapsed-load)/(contact-load))
  const after=clamp((elapsed-contact)/(finish-contact))
  const sweep=elapsed<contact?start*(1-before**1.65):end*(1-(1-after)**1.75)
  const recover=smooth((elapsed-finish)/(cut.span-finish))
  const angle=!active?mix(idle,actor.windFrom,draw**2):
    elapsed<load?mix(actor.windFrom,start,smooth(elapsed/load)):mix(sweep,rest,recover)
  const drive=active?Math.sin(Math.PI*.5*(elapsed<contact?before:1+after)):0
  const cross=active&&actor.cut===2
  // Foreshorten the blade as the wrist turns across the body.
  const across=cross?Math.sin(Math.PI*clamp(elapsed/(finish+.09))):0
  const length=cross?39+10*drive-13*across*(1-drive):active?(air?45:43):39
  return {angle,sweep,start,end,drive,length,
    handX:Math.round(9+drive*(cross?14:10)-6*across*(1-drive)-4*draw*(1-drive)),
    handY:Math.round(-2+Math.sin(angle)*7+draw*3*(1-drive))}
}

const rays=Array.from({length:80},(_,i)=>({x:Math.cos(i*Math.PI/40)*82,y:Math.sin(i*Math.PI/40)*82}))
export function bladeMask(pen:Pen,run:Run){
  const actor=run.player
  const origin={x:actor.x,y:actor.y-(actor.crouch?10:20)}
  // Restrict the ray fan to geometry touching the clipping disk.
  const nearby=run.surfaces.filter(b=>b.left<=origin.x+82&&b.right>=origin.x-82&&
    b.top<=origin.y+82&&(!b.ledge||b.top+12>=origin.y-82))
  if(!nearby.length)return
  pen.beginPath()
  const far={x:0,y:0}
  for(const ray of rays){
    far.x=origin.x+ray.x;far.y=origin.y+ray.y
    const edge=obstacle(nearby,origin,far)??far
    pen.lineTo(edge.x,edge.y)
  }
  pen.closePath()
  pen.rect(actor.x-14,actor.y-45,28,46)
  pen.clip()
}
function frame(a:Actor,time:number,layer:'blade'|'arc'):BladeState{
  const cut=cuts[a.cut],active=a.swing>0
  return {...bladePose(a),layer,time,tier:'base',draw:a.draw/drawTime,airborne:!a.floor,crouch:a.crouch,
    elapsed:active?cut.span-a.swing:0,duration:active?cut.span:0,contact:active?cut.contact:0,reach:active?cut.reach:0,
    move:!active?'idle':a.cut===3?a.airUp?'airUp':'airDown':a.cut===2?'finish':a.cut===1?'return':'first'}
}
export function crescent(pen:Pen,run:Run){
  const a=run.player
  if(!a.swing||a.roll)return
  pen.save()
  pen.translate(labArt.on?a.x:Math.round(a.x),(labArt.on?a.y:Math.round(a.y))-(a.crouch?10:20))
  pen.scale(a.face,1)
  const pose=frame(a,run.time,'arc')
  paint(pen,pose)
  moonEdgeLight(pen,run)
  if(a.flaming)fireTrail(pen,pose)
  if(a.cut>=2)moonEdge(pen,pose)
  pen.restore()
}
// A hollow, short-lived crescent at the contact plane, clipped by bladeMask.
function moonEdge(p:Pen,f:BladeState){
  const flat=f.move==='finish',up=f.move==='airUp'
  const age=(f.elapsed-f.contact)/Math.min(flat?.205:.108,f.duration-f.contact)
  if(age<0||age>=1)return
  const k=Math.sqrt(age),r=f.reach-9+8*k
  p.save()
  p.globalAlpha=(1-smooth((age-.16)/.84))*.97
  p.scale(1,flat?1:up?-1:1)
  p.rotate(flat?0:.27)
  const h=flat?16:33
  const stage=shownStage('blade')
  const {bands:palette,flare,spark}=getMoonEdgeColors(stage,age,paletteKey('blade'))
  for(let j=0;j<3;j++){
    const x=r-j*2,w=[14,9,3][j]*(1-.6*age)
    p.beginPath()
    p.moveTo(x-51,-h)
    p.bezierCurveTo(x+11,-h*.95,x+15,h*.46,x-32,h)
    p.bezierCurveTo(x+15-w,h*.42,x+11-w,-h*.64,x-51,-h)
    p.fillStyle=palette[j]
    p.fill()
  }
  if(flat){
    // Keep the warm spine brief so the hit spark reads through the hollow arc.
    p.globalAlpha*=1-smooth(age/.68)
    const x=r-5
    poly(p,flare,[12,0,x-6,-2,x,-7,x+1,-2,r+1,0,x+1,2,x,7,x-6,2])
    for(let i=0;i<6;i++)rect(p,spark,r-9-i*6-14*k,(i%2?1:-1)*(4+i+7*k),3,1)
  }
  p.restore()
}
export function saber(pen:Pen,actor:Actor,time:number,bladeOnly=false){
  const pose=frame(actor,time,'blade')
  const {angle,handX,handY,drive}=pose
  pen.save()
  pen.translate(handX,handY)
  pen.rotate(angle)
  paint(pen,pose)
  if(actor.flaming){
    const l=pose.length
    glow(pen,l*.64,-2,18,'#ff68256e')
    poly(pen,'#ff4a21',[8,1,l-12,1,l-1,-7,l-8,1,17,4])
    line(pen,'#ffed91',9,2,l-10,1)
    line(pen,'#ffbd31',l-10,1,l-2,-6)
    for(let i=0;i<4;i++){
      const x=12+i*(l-18)/3
      const h=6+3*Math.sin(time*13+i*3)+drive*4
      flame(pen,x,i===3?-2:0,8,h,time*1.35+i*.17)
    }
  }
  pen.restore()
  if(bladeOnly)return
  const elbow=actor.crouch?3:4-drive*3+handY*.28
  for(const [color,width] of [[ink,6],['#30506c',4],['#72b6bd',1]] as const){
    line(pen,color,-4,-1,2+drive*4,elbow,width)
    line(pen,color,2+drive*4,elbow,handX,handY,width)
  }
  rect(pen,'#16364b',-5,-3,6,5)
  rect(pen,'#669baa',-5,-3,5,1)
  line(pen,'#d78350',handX-5,handY,handX-3,handY+3,2)
  line(pen,'#ffcf7b',handX-5,handY,handX-4,handY+1)
  rect(pen,'#122a41',handX-2,handY-2,5,5)
  rect(pen,'#d68950',handX-2,handY-2,4,2)
  rect(pen,'#ff9848',-5,-3,4,2)
}

// Follow the actual angular sweep, inside the existing terrain mask.
function fireTrail(p:Pen,f:BladeState){
  const travel=Math.abs(f.sweep-f.start)
  const tail=Math.max(0,(f.elapsed-f.contact)/(f.move==='finish'?.112:.081))
  if(travel<.03||tail>=1)return
  const dir=Math.sign(f.end-f.start),span=Math.min(travel,2.25)*(1-.42*tail)
  const alpha=Math.min(1,travel*1.8)*(1-tail*tail)
  const t=f.time
  p.globalAlpha=alpha
  // Draw one tapered core and a curling secondary edge. Leave the centre open.
  for(let layer=0;layer<3;layer++){
    p.beginPath()
    for(let k=0;k<=60;k++){
      const q=(k<=30?k:60-k)/30
      const w=Math.sin(q*Math.PI)**.68
      const a=f.sweep-dir*q*span
      const r=f.reach-3-13*q*q-2*tail
      const flicker=3*Math.sin(23*q+32*t)+1.6*Math.sin(47*q-26*t)
      const width=layer===0?9+flicker:layer===1?4+.35*flicker:1.6
      const edge=r-(k>30?w*width:0)
      p.lineTo(Math.round(Math.cos(a)*edge),Math.round(Math.sin(a)*edge))
    }
    p.closePath()
    p.fillStyle=layer===0?'#ff4515cd':layer===1?'#ffa525':'#ffffb5'
    p.fill()
  }
  for(let i=0;i<10;i++){
    const q=(i+.35)/10,a=f.sweep-dir*q*span
    const r=f.reach-7-13*q*q-2*tail
    const x=Math.cos(a)*r,y=Math.sin(a)*r
    const h=(1-q*.63)*(11+5*Math.sin(q*26+t*31)+5*f.drive)
    const v=a-dir*(.09+.14*q)
    const dx=Math.cos(v)*(r-h),dy=Math.sin(v)*(r-h)
    if(i%2===0)flame(p,x,y,10,h,t*1.45+i*.23)
    line(p,'#ffb62d',dx,dy,dx+Math.sin(a)*dir*3,dy-Math.cos(a)*dir*3)
    rect(p,'#fff69c',dx,dy-7*q,1,2)
  }
}

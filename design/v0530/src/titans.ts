import {wolf as w,drake as d,ease,sat,mix,sin,cos,PI,rod} from './rig'
import {glow,poly,line,type Pen} from './pixels'
import {duration,planted} from './finale'
import type {Enemy,Run} from './run'
const ink='#09091e'
function ice(p:Pen,x:number,y:number,u:number,v:number,r:number){
 rod(p,x,y,u,v,r,ink,'#1c2446','#384777')
 for(let i=0;i<3;i++){
  const f=i*.23,X=mix(x,u,f),Y=mix(y,v,f)
  poly(p,i?'#516797':'#899bc2',[X-r*.33,Y-r*.29,X+r*.32,Y-r*.21,mix(X,u,.49)+r*.4,mix(Y,v,.49)+r*.12,X,Y+4,mix(X,u,.54),mix(Y,v,.54)])
 }
}
// Project each joint through a short pivot. Never delay committed strike geometry.
const pivots=new WeakMap<Enemy,{yaw:number,clock:number}>()
function pivot(e:Enemy,age:number){
 const last=pivots.get(e)
 const dt=last?Math.max(0,e.clock-last.clock):0
 const locked=age>0||!last||e.phase==='strike'||e.phase==='warn'&&e.time<.16
 const yaw=locked?e.face:last.yaw+Math.sign(e.face-last.yaw)*Math.min(Math.abs(e.face-last.yaw),dt*15)
 pivots.set(e,{yaw,clock:e.clock})
 return {dir:yaw===0?e.face:Math.sign(yaw),bend:1-ease(Math.abs(yaw))}
}
function wolf(p:Pen,e:Enemy,hit:number,dead:number,bend:number){
 const t=e.clock,atk=e.attack,jump=e.phase==='strike',rest=e.phase==='rest'
 const u=jump?1-e.time/(e.followUp?.59:e.awake?.43:.54):0,flight=sin(PI*sat(u))
 const wind=e.phase==='warn'?ease(1-e.time/(e.echo?.46:e.followUp?.76:e.awake?.66:.88)):0
 const release=rest?ease((e.time-.62)/.34):e.echo?ease((e.time-.26)/.2):0
 const take=ease(u/.16),stretch=take*(1-ease((u-.68)/.32))
 const catchStep=sin(PI*sat((u-.65)/.35))
 const howl=(e.shift?sin(PI*e.shift/2):atk===2?wind+release:0)*(1-dead)
 const cast=atk===1?wind+release:0
 const sink=atk===0?wind+(jump?1-ease(u*5):0):0
 const land=e.followUp&&!jump?sin(PI*sat((.76-e.time)*4)):0
 const sy=sin(t*3.8)*5+3*sin(t*7)*wind+13*bend+sin(PI*sat(((e.awake?.65:.95)-e.time)*5))*(rest&&atk===0?15:0)+sink*31+land*23-42*howl-12*cast+hit*9+dead*62
 const by=sin(t*3.8-1)*3-14*sink+dead*53+flight*9
 const reach=stretch*18-29*hit+6*sink
 p.scale(-.305,.305);p.translate(-212,-253)
 const color=e.awake?'#ff7752':'#77ebff'
 glow(p,214,133,199,e.awake?'#ff48383d':'#2aaaff37')
 w.tail(p,338-72*bend,117+by,-.91*bend+.20*sin(t*3-1)+.12*land-.15*catchStep-.38*sink-.30*sin(PI*sat((u-.08)/.92))+.19*dead,1-.48*bend,1)
 // Rear paws tuck at launch, then trail the pelvis in flight.
 for(const far of [true,false]){
  const x=(far?293:336)-53*bend,fx=(far?286:404)-(far?23:91)*bend+(far?48:37)*stretch-7*sink+17*dead
  const fy=231-(far?9:0)-(far?0:21*bend)-sin(PI*sat((u-(far?.025:.075))/.92))*(far?47:29)
  const k=x-28+flight*33,y=165+by
  ice(p,x,120+by,k,y,49);ice(p,k,y,fx-12,fy-36,36)
  w.hind(p,fx-5,fy-48,0,far?.79:.97)
  w.paw(p,fx,fy,0,far?.73:.89)
 }
 const leg=(far:boolean)=>{
  const x=far?175:235,y=136+sy
  const fx=(far?51:203)+(far?74:-12)*bend-stretch*(far?19:97)+catchStep*(far?2:-9)+dead*(far?13:-80)+sink*(far?19:-22)
  const fy=230-(far?6:0)-(far?28*bend:0)-flight*(far?51:36)-(far?0:43*cast)
  const kx=mix(x,fx,.46)+18*(1-flight)+8*cast,ky=mix(y,fy,.43)+11
  ice(p,x,y,kx,ky,far?43:55);ice(p,kx,ky,fx+9,fy-10,far?35:43)
  // Rotate the source shoulder-to-wrist vector onto the actual limb before length adjustment.
  p.save();p.translate(x,y);p.rotate(Math.atan2(fy-13-y,fx+6-x))
  p.scale(Math.hypot(fx+6-x,fy-13-y)/78,far?.86:1)
  w.arm(p,0,0,-2.13);p.restore()
  w.paw(p,fx,fy,-.32*flight,far?.92:1)
  p.save();p.translate(fx,fy);p.rotate(-.32*flight)
  for(let j=0;j<3;j++){
   const x=-24+9*j,y=8+j*2
   poly(p,ink,[x,y-3,x-10-6*stretch,y+7,x+7,y+4,x+6,y-5])
   poly(p,dead?'#637597':'#f0fcff',[x,y,x-7-6*stretch,y+6,x+5,y+3,x+4,y-4])
  }
  p.restore()
 }
 leg(true)
 w.haunch(p,310-54*bend,123+by,(by-sy)*.005)
 w.rib(p,230,123+sy*.73,(by-sy)*.007)
 leg(false)
 
 for(let j=0;j<6;j++){
   const x=179+14*j,y=64+sy+(by-sy)*j/9+j*5
   const v=y-24-17*wind+10*sin(t*5-j*.62)+dead*32
   poly(p,ink,[x-25,y+28,x+4,y-7,x+51,v,x+29,y+17])
   poly(p,'#576794',[x-19,y+25,x+4,y-4,x+46,v+3,x+26,y+15])
   line(p,e.awake?'#ffb18d':'#bcdeff',x+6,y-4,x+44,v+4,3)
 }
 w.mane(p,192+15*bend,95+sy,.042*sin(t*5)+.13*sink+.15*howl)
 for(let i=0;i<4;i++){
  const x=214+i*14,y=54+sy+i*8
  poly(p,i%2?'#bbc6e2':'#7486b2',[x,y,x+53,y-15+8*sin(t*6-i*.65),x+24,y+7])
 }
 w.moon(p,219,111+sy,-.13*cast+.13*flight)
 glow(p,218,106+sy,24+10*wind,color+'9a')
 for(let j=0;j<3;j++){
  const x=237+j*14,y=116+sy*.75+j*6
  poly(p,'#1a244e',[x,y,x+22,y-13,x+6,y+16,x-5,y+20])
  line(p,e.awake?'#ff8154':'#8ba5d6',x,y,x+18,y-11,3)
 }
 if(dead>0)for(let j=0;j<22;j++){
  const x=201+sin(j*107)*102+dead*34,y=120+cos(j*77)*53-dead*115
  poly(p,color,[x,y-6,x+3,y,x,y+6,x-2,y])
 }
 const hx=130+52*bend-reach+howl*19,hy=119+sy+sink*9-22*howl+12*dead
 const bite=sin(PI*sat(u*2.6))
 p.save();p.translate(hx,hy);p.scale(1-.34*bend,1);p.rotate(1.04*howl+.21*cast-.13*sink+.34*hit-.16*dead)
 w.jaw(p,-38,28,.46-.5*howl-.38*cast-.48*sink-.26*flight+.21*bite-.24*hit-.05*sin(4*t)-.16*catchStep)
 w.face(p,0,0)
 if(!dead){
  const snarl=Math.min(1,wind+flight+howl+cast+hit)
  for(let i=0;i<2;i++){
   const x=-76+12*i
   poly(p,'#edfaff',[x,24,x+7,24,x+3,30+snarl*8])
  }
  line(p,'#ff774d',-52,5,-31+snarl*15,1-7*snarl,2)
 }
 glow(p,-50,4,e.awake?23:10,'#ff271d95')
 p.restore()
 // Blade bursts originate at the sternum, quakes below the paws. Keep each echo independent.
 if((cast>0||howl>0)&&!e.shift&&!dead){
  const q=atk===2?howl:cast,y=253-(atk===2?7:29)/.305
  const light=atk===2?'#ffd08c':e.echo?'#ff986a':'#96f8ff'
  p.save();p.globalAlpha*=sat(q)
  glow(p,212,y,23+47*q,light+'a5')
  for(let i=0;i<7;i++){
   const a=t*5+i*.898,r=10+((i*.27-t*2)%1+1)%1*(73-45*q)
   line(p,light,212+cos(a)*r,y+sin(a)*r*.58,212+cos(a-.27)*(r+10),y+sin(a-.27)*(r+10)*.58,3)
  }
  if(atk===1)line(p,light,218,106+sy,212,y,2)
  p.restore()
 }
 if(jump)for(let i=0;i<5;i++)poly(p,'#b3ecff65',[240,105+i*19,320+100*flight,90+i*21,284,111+i*19])
}
function scaleBone(p:Pen,x:number,y:number,u:number,v:number,r:number){
 rod(p,x,y,u,v,r,ink,'#251338','#4c2067')
 poly(p,'#9b49b8',[x-12,y-12,x-29,y-33,x+5,y-19])
}
export function dragonPose(e:Enemy){
 const go=e.phase==='strike',warn=e.phase==='warn',k=e.attack
 const u=go?sat(1-e.time/duration[k]):0
 const wind=warn?ease(1-e.time/e.windup!):0
 const air=sat((276-e.y)/70)
 const cast=k===2?(go?ease(e.time/.39):wind):0
 const aim=Math.atan2(e.target.y-(e.y-41),(e.target.x-e.x)*e.face-62)
 const dive=k===1&&go?sin(PI*sat(u*1.5)):0
 const claw=k===0?(warn?ease((wind-.54)/.46):go?1-.28*ease(u/.38)-.72*ease((u-.38)/.62):0):0
 const slam=k===4&&go?sin(PI*sat((u-.5)*3.0)):0
 const landing=k===1&&go?sin(PI*sat((u-.595)*3.7)):slam
 return {cast,wind,air,claw,dive,landing,u,aim}
}
function dragon(p:Pen,e:Enemy,hit:number,dead:number,bend:number,mask:()=>void){
 const {cast,wind,air,claw,dive,landing,u,aim}=dragonPose(e)
 const t=e.clock,k=e.attack,up=e.shift?sin(PI*e.shift/2):0
 const open=sat(air+wind*.5+up+(e.phase==='strike'?.5*(1-ease(u*4)):0))*(1-dead)
 const flap=sin(t*9.4)*open*(1-dive*.7),breath=sin(t*3.4)
 const sy=breath*4+sin(PI*sat((e.clock%2.3)/.5))*air*3+dead*59+landing*30+hit*8+claw*14-17*up
 const by=sin(t*3.4-.7)*4+dead*43+landing*16
 const hot=e.awake?'#ff4627':'#ffad37'
 if(k===1&&e.phase==='strike')for(let i=1;i<=5;i++)line(p,hot,-18,-i*8,-86-8*i,-i*12,2)
 p.save();p.scale(.405,.405);p.translate(-336,-254)
 p.save();mask()
 d.tail(p,153+85*bend,188+by,.52*bend+.095*sin(t*3-1.2)+.21*air-.11*landing+.13*dead,1-.57*bend,1)
 d.back(p,305,123+sy,.11-.55*open-.34*flap-.08*sin(t*3)-.7*bend,1+.6*bend,1+open*.28)
 p.restore()
 function leg(front:boolean,far:boolean){
  const x=(front?295:181)+(far?48:0)+(front?0:72*bend),y=(front?163+sy:176+by)
  const sweep=front&&!far?claw:0
  const brace=k===1&&e.phase==='strike'?ease((u-.24)/.28)*(1-ease((u-.65)/.35)):0
  const fx=(front?300:148)+(front?(far?-49:6):79)*bend+(far?(front?129:75):0)+sweep*141+air*(front?30:-21)+dive*(front?20:-30)+(front&&far?brace*48:0)+dead*(front?40:-17)
  const fy=231-(far?6:0)-(front===far?22*bend:0)-air*(far?20:37)-sweep*(14+38*(1-ease(u/.36)))-(front&&far?brace*17:0)
  const kx=mix(x,fx,.43)+(front?-26:22),ky=mix(y,fy,.49)
  scaleBone(p,x,y,kx,ky,48);scaleBone(p,kx,ky,fx,fy-7,36)
  if(front)d.shin(p,(kx+fx)/2,(ky+fy)/2,Math.atan2(fy-ky,fx-kx)-.65,Math.hypot(fx-kx,fy-ky)/52,.96)
  if(front)d.arm(p,x,y,Math.atan2(ky-y,kx-x)-1.74,.89,.88)
  else d.thigh(p,x,y,air*.28)
  d.paw(p,fx,fy,-.22*sweep,far?.84:1)
 }
 leg(false,true);leg(true,true)
 d.torso(p,272+31*bend,163+sy*.66,(sy-by)*.005,1-.2*bend,1)
 leg(false,false)
 // The palate is the pivot. Lock it to the exact origin in finalAI throughout all volleys.
 leg(true,false)
 const mx=mix(489-96*bend+claw*18-hit*9-20*up,336+62/.405,cast)
 const my=mix(151-24*bend+sy+breath*5+dive*14-36*up,254-41/.405,cast)
 const angle=mix(.07*breath+.23*dive-.38*up+.17*dead,Math.max(-.68,Math.min(.82,aim*.46-.09)),cast)
 const nx=mx-74*cos(angle)+14*sin(angle),ny=my-74*sin(angle)-14*cos(angle)
 for(let i=0;i<=6;i++){
  const q=i/6,x=mix(345,nx,q),y=mix(158+sy,ny,q)-sin(q*PI)*(16+10*wind)
  scaleBone(p,x,y,x+10,y-2,63-19*q)
  poly(p,i%2?hot:'#c1622c',[x-11,y+12,x+3,y+18,x+16,y+7,x+2,y+27])
 }
 d.throat(p,363,146+sy*.74,angle*.32,1.14,1)
 d.throat(p,nx-15,ny+9,angle,.81,.78)
 // Fold about shoulder, then flex distal membrane progressively towards the trailing edge.
 p.save();mask();p.translate(273+39*bend,136+sy)
 p.rotate(-.08+.44*bend+.23*open+.34*flap-.13*hit-.16*dive-.28*dead+.04*breath)
 const spread=.89-.37*bend+.19*open,depth=.96+.19*open+.23*flap-.25*dead
 for(let i=0;i<10;i++){
  const x=-280+34*i,lag=(flap*.00031+.00008*sin(t*4))*Math.min(0,x)
  p.save();p.scale(spread,depth)
  p.transform(1,2*lag,0,1,0,-lag*x)
  p.beginPath();p.rect(x-.6,-180,35.2,270);p.clip();d.wing(p,0,0);p.restore()
 }
 glow(p,-101*spread,-71*depth,62,hot+(e.awake?'92':'33'))
 p.restore()
 p.save();p.translate(mx,my);p.rotate(angle);p.scale(1-.32*bend,1)
 const fire=e.phase==='strike'&&k===2
 const elapsed=fire?(e.time>.77?1.12-e.time:e.time>.48||!e.awake?.77-e.time:.48-e.time):1
 const impulse=1-ease(elapsed/.108)
 const next=fire?(e.time>.77?.77:e.awake&&e.time>.48?.48:-1):0
 const build=fire?(next<0?0:1-ease((e.time-next)/.21)):cast
 const burst=sat(build*.64+impulse)
 const offset=fire?(e.time>.77?0:e.time>.48||!e.awake?.13:-.13):0
 d.jaw(p,-24,-10,-.54+.35*cast+.27*burst+.36*up+.15*wind*(1-cast))
 d.skull(p,0,0)
 glow(p,-14,-23,15,hot+'aa')
 if(burst>.01){
  glow(p,0,0,burst*57,'#ff5016d4');glow(p,0,0,burst*22,'#fff9bedb')
  if(impulse){
   p.rotate(aim+offset*e.face-angle)
   for(let i=-1;i<=1;i++){
    p.save();p.rotate(i*(planted(e)?.36:.26));p.globalAlpha*=impulse
    poly(p,i?'#ff9c36':'#fff6b5',[0,-6,40*impulse,0,0,6]);p.restore()
   }
  }
 }
 p.restore();p.restore()
 // Render only during the existing active phase. The far tips sweep through the contact plane.
 if(e.phase==='strike'&&(k===0||k===1)&&!dead){
  const dive=k===1
  const strength=dive?ease(u/.26)*(1-ease((u-.72)/.28)):1-ease((u-.52)/.48)
  const y=dive?-14:-22+12*ease(u/.36)
  p.save();p.globalAlpha*=strength
  for(let j=-1;j<=1;j++){
   const tip=79-Math.abs(j)*4,base=dive?40:25
   const dy=j*6
   p.beginPath();p.moveTo(base-8,y+dy-(dive?11:17))
   p.quadraticCurveTo(54,y+dy-6,tip,y+dy+4)
   p.quadraticCurveTo(56,y+dy+1,base-8,y+dy-(dive?11:17))
   p.fillStyle=j?hot:'#fff4bb';p.fill()
  }
  p.restore()
 }
}
export function titan(p:Pen,g:Run,e:Enemy,age=0){
 const hit=e.response?e.response.pose:e.impact?sin(PI*sat((g.time-e.impact.at)/.14)):0
 const dead=ease(age/.61)
 const {dir,bend}=pivot(e,age)
 const world=p.getTransform()
 // The rear wing and tail pass behind the actual platform fascia. Keep feet and jaw in front.
 const mask=()=>{
  const local=p.getTransform()
  p.setTransform(world);p.beginPath();p.rect(-320,-320,1280,1060)
  for(const b of g.map.blocks)if(b.ledge)p.rect(b.left,b.top,b.right-b.left,10)
  p.clip('evenodd');p.setTransform(local)
 }
 p.save();p.translate(e.x,mix(e.y,276,ease(age/.42)));p.scale(dir,1)
 p.imageSmoothingEnabled=true
 if(age){p.beginPath();p.rect(-200,-200,400,201);p.clip()}
 if(age)p.globalAlpha=1-ease((age-.44)/.56)
 if(e.flash>.055)glow(p,0,-32,72,'#fff5cfaa')
 const body=age?{...e,phase:'rest' as const,time:0,clock:e.clock+age,shift:undefined}:e
 if(g.valley?.id===10)dragon(p,body,hit,dead,bend,mask)
 else wolf(p,body,hit,dead,bend)
 p.restore()
}

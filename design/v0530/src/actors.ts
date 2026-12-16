import {foePose} from './foePose'
import {spirit} from './grove'
import {denizen} from './filigree'
import {ward} from './ward'
import {beast} from './beasts'
import {paint} from './wardrobe'
import {recoilPose,bladePose,saber,drawTime} from './strikes'
import {mantis} from './belfry'
import {moonwolf} from './moonwolf'
import {canvas,glow,ink,line,mint,poly,rect,red,type Pen} from './art'
import type {Enemy,Run} from './run'

function limb(pen:Pen,coords:number[],width:number,cloth:string,rim:string){
  for(let index=0;index<coords.length-2;index+=2){
    const [x,y,endX,endY]=coords.slice(index)
    line(pen,ink,x,y,endX,endY,width+2)
    line(pen,cloth,x,y,endX,endY,width)
    line(pen,rim,x+1,y-1,endX+1,endY-1,1)
  }
}
export function gun(pen:Pen,a:Run['player'],time:number,layer:'flash'|'gun'){
  paint(pen,{layer,tier:'base',time,draw:a.draw/drawTime,airborne:!a.floor,crouch:a.crouch,
    shotAge:a.kick?.085-a.kick:-1,loading:a.reload?Math.sin(Math.PI*a.reload/.86):0})
}
function crouched(pen:Pen,actor:Run['player'],time:number,blocked:boolean){
  const stride=actor.vx?Math.round(Math.sin(actor.stride)*3):0
  limb(pen,[-4,-6,-10,-3,-13+stride,-2],4,'#22455d','#418097')
  limb(pen,[-3,-6,5,-6,7-stride,-2],5,'#305774','#62a1a9')
  rect(pen,ink,5-stride,-3,8,3)
  rect(pen,'#bd8b56',10-stride,-2,3,1)
  for(let index=0;index<17;index++){
    rect(pen,index>12?'#c5473a':'#ff7345',-6-index,-13+index*.32+Math.sin(index*.42-time*7),1,index>11?2:3)
  }
  rect(pen,ink,-10,-14,17,9)
  rect(pen,'#30596a',-8,-12,13,5)
  rect(pen,'#d59b58',-7,-8,7,2)
  rect(pen,'#ff7143',-6,-14,10,3)
  poly(pen,ink,[-4,-10,-4,-17,0,-20,7,-20,11,-16,11,-10])
  rect(pen,'#33677a',-3,-17,12,6)
  rect(pen,'#88bdaf',0,-19,7,2)
  rect(pen,ink,2,-16,9,5)
  rect(pen,mint,3,-15,8,2)
  rect(pen,'#efc572',-3,-15,3,3)
  pen.save()
  pen.translate(0,-10)
  if(actor.melee){saber(pen,actor,time);pen.restore();return}
  pen.translate(-5*actor.draw/drawTime,4*actor.draw/drawTime)
  pen.rotate((actor.windFrom+.25)*actor.draw/drawTime)
  pen.rotate(actor.reload?-.36:Math.atan2(Math.sin(actor.angle),Math.abs(Math.cos(actor.angle))))
  pen.translate(-3*recoilPose(actor.kick),0)
  gun(pen,actor,time,'gun')
  limb(pen,[-2,-1,3,4,10,1],4,'#26435e','#6694a7')
  if(actor.kick>.03&&!blocked)gun(pen,actor,time,'flash')
  pen.restore()
}
function torso(pen:Pen,actor:Run['player'],time:number,lean:number,tuck:number,drive:number,light=1){
  poly(pen,ink,[-7+lean,-27,6+lean,-27,7,-13,-6,-12])
  rect(pen,'#2a5065',-5+lean,-25,10,10);rect(pen,'#397386',-3,-22,8,7)
  rect(pen,ink,-9+lean,-24,5,11);rect(pen,'#386273',-8+lean,-23,3,7)
  line(pen,'#152136',-9+lean,-23,-10+lean,-30,2)
  rect(pen,'#ff7954',-11+lean,-31,2,2)
  rect(pen,'#8dfcf3',-8+lean,-22,2,3)
  rect(pen,'#1b3246',-8+lean,-18,4,2)
  line(pen,'#14273c',5+lean,-24,-4,-15,3)
  line(pen,'#a56840',5+lean,-25,-4,-16,1)
  rect(pen,'#c28446',-6,-15,13,3);rect(pen,'#ffcf7a',0,-15,3,2)
  rect(pen,'#172539',-6,-15,4,5);rect(pen,'#996344',-6,-14,4,2)
  rect(pen,'#102130',4,-15,2,3)
  rect(pen,'#e15339',-6+lean,-27,13,4)
  rect(pen,'#ff9860',-4+lean,-27,9,1)
  rect(pen,'#ffd380',-5+lean,-26,3,3)
  rect(pen,'#8a322f',-4+lean,-25,1,1)
  line(pen,'#4e9da4',lean,-22,5+lean,-23,2)
  line(pen,'#abe3d1',lean+1,-23,5+lean,-24)
  rect(pen,'#163349',lean,-21,6,2)
  rect(pen,'#e69057',lean+3,-21,2,1)
  pen.save();pen.translate(lean,-28+tuck)
  poly(pen,ink,[-8,1,-8,-6,-4,-10,4,-10,8,-6,8,-2,5,3,-4,3])
  rect(pen,'#24435e',-7,-6,13,7);rect(pen,'#3b7a87',-5,-8,10,4)
  rect(pen,'#6fb6aa',-4,-9,8,2);rect(pen,'#ace7cb',-3,-9,5,1)
  rect(pen,'#12243b',-2,-5,10,5);rect(pen,mint,0,-4,8,2);rect(pen,'#dcfff5',5,-4,3,1)
  rect(pen,'#4a7d7f',-7,-4,4,5);rect(pen,'#fdcb79',-6,-3,2,2)
  poly(pen,'#122136',[-3,-6,9,-6,9,-3,6,1,1,2,-3,-1])
  poly(pen,'#3c7984',[-1,-1,4,0,7,-1,6,2,1,3])
  rect(pen,'#0c2739',3,1,1,2);rect(pen,'#0c2739',5,1,1,2)
  rect(pen,'#65ffee',0,-4,8,2);rect(pen,'#e7fff9',5,-4,3,1)
  rect(pen,'#43a9af',1,-2,4,1);rect(pen,'#ffffff',2,-5,2,1)
  line(pen,'#153446',-3,-9,-6,-5)
  rect(pen,'#8ddcd2',-1,-8,4,1)
  rect(pen,'#081829',-8,-5,5,6);rect(pen,'#447386',-7,-5,3,4)
  rect(pen,'#ffb666',-6,-4,2,2)
  rect(pen,'#f58852',-5,-8,2,1)
  rect(pen,'#60a4ae',-2,-6,11,1)
  poly(pen,ink,[-7,-8,-10,-13,-4,-11,1,-8])
  line(pen,'#d7804c',-8,-11,-4,-8,2)
  line(pen,'#ffcf82',-8,-12,-4,-10)
  line(pen,'#77c5c0',-6,-7,3,-8)
  line(pen,'#d2ede0',-4,-9,2,-9)
  rect(pen,'#0b263a',-8,-5,5,5)
  rect(pen,'#f39849',-7,-4,3,3)
  rect(pen,'#ffe496',-7,-4,2,1)
  line(pen,'#b7fff2',1,-4,8,-4)
  line(pen,'#028995',3,-2,7,-2)
  if(actor.melee&&drive>.24)line(pen,'#bafff6a9',3,-4,-8-drive*7,-4-tuck*2)
  glow(pen,5,-3,9,'#29ffe566')
  line(pen,'#9ad5c8',-6,-8,-3,-10)
  line(pen,'#ddfff9',-3,-10,2,-10)
  const glint=Math.floor(time*17)%52
  if(glint<9)line(pen,'#ffffff',glint,-5,glint-2,-2)
  rect(pen,'#127989',6,-7,4,1)
  rect(pen,'#ff9463',-7,-8,2,1)
  line(pen,'#19283c',-4,0,-2,3,2)
  line(pen,'#f4894a',-8,2,-1,5,2)
  if(light<1){
    pen.globalAlpha=1-light
    rect(pen,'#112536',-2,-6,11,5)
    line(pen,'#395464',0,-4,7,-4)
    pen.globalAlpha=1
  }
  pen.restore()
}

const steps=[
  [10,0,7,-9],[5,0,6,-8],[0,0,4,-8],[-5,0,1,-9],
  [-10,0,-2,-10],[-13,-3,-3,-11],[-12,-7,0,-10],[-7,-10,4,-10],
  [0,-9,7,-11],[6,-7,10,-12],[10,-4,10,-11],[12,-2,9,-10]
]
function stridePose(angle:number){
  const frame=(angle/(Math.PI*2)%1+1)%1*steps.length
  const index=Math.floor(frame)
  return steps[index].map((start,axis)=>Math.round(start+(steps[(index+1)%steps.length][axis]-start)*(frame-index)))
}
export function ranger(pen:Pen,actor:Run['player'],time:number,scale=1,preview=false,blocked=false){
  const running=actor.floor&&!!actor.vx
  const beat=actor.stride
  const roll=actor.roll>0
  const breath=Math.round(Math.sin(time*3)*.8)
  const bob=running?Math.round(1.45*Math.sin(beat*2+.25)):actor.floor?breath:0
  const hurt=Math.sin(Math.PI*actor.stagger/.16)
  const recoil=recoilPose(actor.kick)
  const drive=actor.swing?bladePose(actor).drive:0
  const airborne=!actor.floor&&!roll
  const tuck=airborne?drive*(actor.airUp?1:-1):0
  const draw=actor.draw/drawTime
  const lean=Math.round(drive*(airborne?3:4)-2*Math.sin(Math.PI*draw)+(running?Math.sign(actor.vx)*actor.face*3:!actor.floor?2:0)-hurt*4-recoil*1.5)
  pen.save()
  pen.translate(Math.round(actor.x),Math.round(actor.y));pen.scale(actor.face*scale,scale)
  const fall=Math.max(-1,Math.min(1,actor.vy/385))
  if(!roll&&!preview){
    const squat=actor.landing>0?.1*Math.sin(Math.PI*actor.landing/.12):0
    pen.scale(1+squat,1-squat)
  }
  if(actor.immune>0&&!roll&&Math.sin(time*36)>0)pen.globalAlpha=.52
  if(actor.crouch&&!preview){
    crouched(pen,actor,time,blocked)
    pen.restore()
    return
  }
  if(roll){
    pen.translate(0,-12)
    pen.rotate(2*Math.PI*(1-actor.roll/.265))
    pen.scale(.78,.7)
    pen.translate(0,19)
  }
  if(!roll&&actor.melee&&!(actor.ward>=0)){
    // A second arm counterbalances the leading shoulder as the feet leave the ground.
    const elbow=-11-lean,hand=-14-7*drive
    limb(pen,[-4,-22,elbow,-17-tuck*3,hand,-12-7*drive],4,'#233857','#4c8194')
    rect(pen,'#ca7044',hand-2,-15-7*drive,4,2)
  }
  for(let side=0;side<2;side++){
    const cycle=beat+side*Math.PI
    const [foot,base,knee,kneeHeight]=roll?(side?[5,-5,10,-14]:[-7,-7,2,-15])
      :!actor.floor?(side?[5+fall*5+4*tuck,-7+fall*4-4*drive,10+3*tuck,-14+fall*3-drive*4]:[-10+fall*3-tuck*3,-4-fall*4+2*tuck,-1+3*tuck,-9-tuck*3])
      :running?stridePose(cycle):side?[7,0,6,-8]:[-7,0,-4,-9]
    const cloth=side?'#255068':'#142f47'
    const stance=drive*(side?1:-1)*(airborne?1:actor.cut===2?5:3)
    const boot=foot+stance
    limb(pen,[0,-14+bob,knee+stance*.7,kneeHeight+bob*.4,boot,base-3],5,cloth,side?'#558591':'#28536e')
    rect(pen,ink,boot-3,base-4,9,4)
    rect(pen,side?'#447589':'#243955',boot-2,base-4,6,2)
    rect(pen,'#e6ad64',boot+2,base-2,4,1)
    if(side){
      rect(pen,'#12263e',knee+stance*.7-2,kneeHeight-2+bob*.4,5,4)
      rect(pen,'#59929a',knee-1,kneeHeight-2+bob*.4,4,2)
      rect(pen,'#82ded0',boot-2,base-5,3,1)
    }
  }
  pen.translate(0,bob)
  const back=preview?37:roll?20:running?36:actor.floor?25:32
  const cape=running||airborne?21:12
  if(!roll){
    const tip=-13+(airborne?-7-fall*8:running?-4:0)+Math.sin(time*7)*2
    poly(pen,ink,[-3,-25,-cape,tip-4,-cape-3,tip+2,-12,tip,-13,tip+3,-3,-11])
    poly(pen,'#1e3f59',[-4,-24,-cape+2,tip-3,-cape,tip,-9,tip-2,-10,tip+1,-3,-13])
    line(pen,'#5099a2',-cape+1,tip-2,-7,-19)
    line(pen,'#d4794c',-12,tip,-5,-15)
    for(let i=0;i<3;i++){
      const x=-cape+i*3,y=tip+Math.sin(time*10+i)*2
      poly(pen,i%2?'#285770':'#234663',[x,y-3,x-4,y+2,x+3,y,x+5,y-4])
      line(pen,'#77b6bd',x-3,y+1,x+2,y-1)
    }
  }
  for(let index=0;index<back;index++){
    const rise=(Math.sin(index*.29-time*8)*3.1+Math.sin(index*.12-time*5)*1.7-drive*4)*index/back
    const y=-26+rise+index*(running||preview?.07:actor.floor?.39:.1-fall*.52)+hurt*index*.29
    if(index>6&&index<back-1)rect(pen,'#bf3034',-index-2,y+3+index*.2+Math.sin(index*.23-time*8)*2,1,2)
    const flutter=Math.sin(index*.44-time*9)
    if(index<back-4)rect(pen,'#a92439',-index-3,y+2+flutter*2,1,3)
    rect(pen,'#a52e32',-index-3,y,1,index>back-5?2:4)
    rect(pen,index>back*.6?'#ff4939':'#ff7945',-index-3,y,1,2)
    if(index%11<5)rect(pen,'#ffc06d',-index-3,y,1,1)
    if(index===back-8||index===back-10)rect(pen,'#ffbc62',-index-3,y,1,3)
  }
  if(!roll&&actor.melee&&!(actor.ward>=0)){
    line(pen,ink,-10+lean,-25,8,-11,4)
    line(pen,'#927759',-10+lean,-26,8,-12)
  }
  torso(pen,actor,time,lean,tuck,drive)
  if(actor.ward>=0&&!preview){ward(pen,actor.ward);pen.restore();return}
  if(!roll&&actor.melee&&!(actor.ward>=0)){
    pen.translate(0,-20)
    saber(pen,actor,time)
  }else if(!roll){
    pen.save()
    pen.translate(0,-20)
    const aim=Math.atan2(Math.sin(actor.angle),Math.abs(Math.cos(actor.angle)))
    const loading=actor.reload?Math.sin(Math.PI*actor.reload/.86):0
    pen.translate(-Math.round(draw*5),Math.round(draw*5))
    pen.rotate(draw*(actor.windFrom+.25)+(1-draw)*(aim*(1-loading)-loading*.57)-recoil*.087+hurt*.26)
    pen.translate(-Math.round(recoil*4+loading*2),0)
    gun(pen,actor,time,'gun')
    limb(pen,[-3,-1,2-loading*4,4+loading*3,9-loading*6,1+loading*6],4,'#325975','#6a949b')
    rect(pen,'#cb7a48',9-loading*6,1+loading*6,3,3)
    if(actor.kick>.03&&!blocked)gun(pen,actor,time,'flash')
    pen.restore()
  }
  pen.restore()
}
function hound(pen:Pen,enemy:Enemy,jolt:number,fall:number){
  const wind=enemy.phase==='warn',pounce=enemy.phase==='strike'
  const time=enemy.clock,pace=time*14,run=enemy.speed!==0
  const back='#16304d',fur='#30516c',edge='#59a0a5'
  const winding=wind?Math.min(1,Math.max(0,1-enemy.time/.57)):0
  const pulse=Math.round((wind?winding*6:pounce?-3:Math.sin(time*(run?14:4)))*(1-fall)+fall*5-jolt*2)
  const settle=enemy.phase==='rest'?Math.max(0,(enemy.time-.62)/.23):0
  const head=pulse-(enemy.response?.pose||0)*5+(pounce?2:0)+Math.sin(settle*Math.PI)*4
  const tail=Math.round(6*(enemy.response?.pose||0)+Math.sin(time*5)*4-winding*7+Math.sin(settle*Math.PI*2)*4)
  if(pounce){
    // Keep the leading paw and a single short shoulder streak.
    poly(pen,'#49b6c490',[-8,-15,-26,-18,-13,-13])
    line(pen,'#a8fff9',10,-10,19,-12)
  }
  if(wind||pounce)glow(pen,-3,-16,8+7*(pounce?1:winding),'#33ddec55')
  poly(pen,back,[-11,-14,-17,-12,-24,-16+tail,-21,-9+tail,-15,-8,-9,-10])
  line(pen,fur,-15,-12,-23,-16+tail,2)
  for(let index=0;index<4;index++){
    const front=index>1,near=index%2===1
    const start=front?8:-9,phase=pace+index*Math.PI+(front?1.2:0)
    const stride=pounce?(front?10:-9)*Math.sin(Math.PI*(.18+.64*enemy.time/.32)):wind?(front?6:-4)*winding:run?Math.sin(phase)*6:near?2:-3
    const foot=start+(enemy.response?.pose||0)*(front?4:-2)+stride+(front?6:-5)*fall
    const floor=pounce?-6:run?-4*Math.max(0,Math.cos(phase)):0
    const bend=front?-2:4
    limb(pen,[start,-10+(front?pulse:0),start+bend+stride*.5,-5+floor*.4,foot,floor-1],3,near?fur:back,near?edge:fur)
    rect(pen,near?edge:fur,foot-1,floor-2,5,2)
  }
  poly(pen,ink,[-15,-9,-14,-16,-8,-19,4,-18+pulse,11,-21+pulse,14,-9+pulse,6,-5+pulse,-5,-9,-11,-7])
  poly(pen,back,[-14,-12,-10,-17,-2,-16,8,-19+pulse,13,-10+pulse,7,-7+pulse,-4,-11,-11,-8])
  poly(pen,fur,[-14,-13,-9,-18,1,-17+pulse,7,-21+pulse,11,-16+pulse,5,-12+pulse,-2,-14,-9,-13])
  for(let index=0;index<4;index++){
    const x=index*4-6
    poly(pen,index===3?edge:fur,[x,-16+pulse,x-5,-20+pulse,x+3,-17+pulse])
    rect(pen,edge,x-2,-18+pulse,3,1)
  }
  const accent='#53b4ca'
  for(let index=0;index<5;index++){
    const x=9-index*2
    const y=-17+pulse+index*2
    poly(pen,index%2?fur:edge,[x+3,y-3,x-2,y-4,x-7,y-6,x-4,y,x+3,y+1])
    line(pen,back,x-5,y-4,x+1,y)
  }
  line(pen,accent,-13,-15,-10,-17)
  line(pen,accent,-10,-17,-8,-15)
  line(pen,accent,-8,-15,-5,-17)
  for(let i=0;i<3;i++){
    const x=-9+5*i,y=-17+pulse*.5
    poly(pen,ink,[x+2,y+1,x-6,y-7-winding*4,x+2,y-4,x+5,y+3])
    line(pen,i===1?'#98d6c1':'#468594',x-4,y-5-winding*4,x+1,y-3)
    line(pen,'#427092',x-2,y-3,x+2,y+3,2)
  }
  for(let i=0;i<3;i++){
    const x=3-i*5,y=-13+pulse*.56-i
    poly(pen,'#132440',[x,y,x-4,y-6,x-9,y-4,x-5,y+1,x-3,y+3])
    line(pen,'#4394b3',x-7,y-4,x-4,y-2,2)
    line(pen,pounce||winding>.58?'#d2fff1':'#6cc9da',x-4,y-2,x-1,y)
  }
  line(pen,'#c06543',6,-18+pulse,1,-9+pulse,2)
  rect(pen,'#ffbb65',2,-13+pulse,3,2)
  pen.translate(11+(pounce?2:-winding*2)-3*jolt,head+2*fall)
  pen.rotate(.23*fall-.13*jolt)
  pen.rotate(winding*.22-(pounce?.14:0))
  poly(pen,ink,[-7,-19,-4,-27,1,-21,5,-25,7,-17,11,-13,8,-8,1,-9,-5,-6])
  poly(pen,fur,[-6,-17,-4,-24,0,-19,4,-22,6,-15,10,-13,8,-10,0,-11,-4,-8])
  poly(pen,edge,[-5,-18,-3,-22,1,-18,6,-16,0,-15,-3,-12])
  poly(pen,back,[-4,-23,0,-19,-3,-19])
  line(pen,accent,-3,-20,2,-17)
  line(pen,back,-3,-14,2,-12)
  line(pen,edge,-1,-12,4,-10)
  rect(pen,ink,1,-16,5,3);rect(pen,'#ff594a',3,-16,3,2)
  rect(pen,'#fff3a8',5,-16,1,1);rect(pen,ink,8,-13,3,2)
  rect(pen,'#ffedd1',6,-10,1,2)
  if(wind||pounce){
    const jaw=pounce?4:winding*3
    poly(pen,'#6f243a',[0,-10,9,-10,8,-8+jaw,1,-7])
    line(pen,'#98bcce',1,-8,8,-8+jaw,2)
    rect(pen,'#ffd2ac',5,-10,2,3)
    line(pen,'#ff6b34',3,-15,-3-winding*4,-17)
  }
  line(pen,'#89c2be',0,-18,6,-17)
  if(pounce||wind)for(let i=0;i<2;i++)rect(pen,'#fff3d7',3+i*4,-9,1,3)
  
  for(let j=0;j<3;j++){
    const x=-3-j*3,y=-18+j*3
    poly(pen,'#15364d',[x,y,x-9,y-5-winding*2,x-4,y+4,x+1,y+2])
    line(pen,j===0?'#ffbc72':'#7ddbc6',x,y,x-8,y-4-winding*2)
  }
  line(pen,'#fce9ac',0,-19,6,-17)
  poly(pen,'#fffbca',[7,-11,9,-11,8,-8-(pounce?2:0)])
  glow(pen,5,-15,wind?13:6,wind?'#ff4836dc':'#ff423980')
}
function owl(pen:Pen,enemy:Enemy,jolt:number,fall:number){
  const warn=enemy.phase==='warn'
  const lift=warn?1-enemy.time/(enemy.followUp?.55:.9):0
  const release=enemy.phase==='rest'?Math.max(0,(enemy.time-1.31)/.29):0
  const flap=Math.sin(enemy.clock*8)*.76
  // Follow through the first cast before lifting for the second.
  const first=warn&&enemy.followUp?Math.max(0,1-lift*4):0
  const beat=release>0?release**5-Math.sin(release*Math.PI)*.98+flap*(1-release)**3:
    warn?(enemy.followUp?-.42+first**3*1.45:.12)+Math.sin(lift*1.57)*(enemy.followUp?1.44:.91):flap
  const flame=enemy.fxTier==='elite'&&enemy.followUp?'#ffe98b':warn?'#ff553a':'#ffad43'
  const elite=enemy.fxTier==='elite'
  glow(pen,0,-17,elite?32:18,warn?'#ff532799':'#fe935036')
  for(const side of [-1,1]){
    pen.save();pen.scale(side,1)
    const flex=Math.sin(enemy.clock*8-1.1)
    const joint=17+beat*3,tip=-20-beat*12+flex*2+side*jolt*6+fall*15
    pen.translate(6,-14);pen.rotate(fall*.93-jolt*.19);pen.translate(-6,14)
    for(let k=0;k<4;k++){
      const ripple=Math.sin(enemy.clock*8-k*.84)
      const tx=7+k*2+3*ripple,ty=5+3*k+beat*3
      poly(pen,'#371b3d',[1,-10,tx+2,ty,tx-5,ty-2,1,-2])
      line(pen,k===2?'#ff7653':'#bc4660',4,-5,tx,ty-2,2)
      rect(pen,'#ffcf62',tx-2,ty-2,2,2)
    }
    for(let k=0;k<(elite?3:1);k++){
      const v=(enemy.clock*1.8+.26*k)%1
      const x=29+v*15-2*k,y=tip+6*k-v*(warn?26:10)
      const reach=warn?5*lift:2
      poly(pen,k%2?'#ffa344':'#ff523a',[x-1,y,x+1,y+2,x+2+reach,y-reach-1])
    }
    poly(pen,ink,[5,-20,joint,tip-5,33,tip-6,21,-10,7,-5])
    for(let index=4;index>=0;index--){
      const root=joint-index*2,top=tip+index*3
      const end=35-index*4+beat*3,bottom=top+6-beat*11+index*(1.2+beat*1.3)+
        Math.sin(enemy.clock*8-index*.49)*2.6
      poly(pen,ink,[root-6,top-3,end+1,bottom-3,end-5,bottom+5,root-7,top+6])
      poly(pen,index%2?'#70416e':'#994563',[root-5,top-2,end-1,bottom-1,end-6,bottom+3,root-6,top+5])
      poly(pen,warn?'#ff3e26':'#d24c4c',[end-10,bottom-5,end+3,bottom-2,end+8+lift*4,bottom-9-beat*3,end-3,bottom+3])
      line(pen,flame,root,top,end-1,bottom-1,2)
      line(pen,'#fff0bd',end-5,bottom,end-2,bottom-1)
    }
    line(pen,'#e9893a',7,-18,joint,tip-4,3)
    line(pen,'#ffe991',7,-19,joint,tip-5)
    for(let k=0;k<4;k++){
      const v=tip+k*2
      line(pen,elite?'#ffd36e':'#92c1de',joint-k,v,29-k*2,v+3-beat*4)
      const x=10+k*4,y=-16-k*1.3-beat*k*2.1
      line(pen,'#471d3e',x,y,x+5,y+4,4)
      line(pen,'#ffc76e',x,y-1,x+5,y+2,1)
      rect(pen,'#fff3bc',x+3,y+1,2,1)
    }
    if(warn){
      if(elite&&enemy.followUp){
        const x=joint+4+lift*5
        poly(pen,'#ffa33a',[x-6,tip,x+2,tip-4,x+10,tip-12,x+5,tip])
        line(pen,'#fff8cf',x,tip,x+8,tip-9,2)
      }
      glow(pen,joint,tip-3,7+lift*(elite?11:4),'#ff9944ae')
      for(let i=0;i<(elite?5:1);i++){
        const t=(enemy.clock*2+i*.172)%1
        const x=17+i*3+t*7,y=tip+i*2-t*20
        rect(pen,i%2?'#ff9d43':'#ffee9e',x,y,1,3-t*2)
      }
    }
    poly(pen,'#472847',[1,-14,9,-12,8,2,2,-3])
    line(pen,flame,4,-5,7,-2,2)
    pen.restore()
  }
  poly(pen,ink,[-13,-27,0,-24,13,-27,11,-10,0,0,-11,-10])
  for(const side of [-1,1]){
    pen.save();pen.scale(side,1)
    poly(pen,'#ac5361',[0,-24,13,-31,10,-16,0,-6])
    poly(pen,'#ffd488',[0,-21,13,-27,9,-12,0,-6])
    poly(pen,'#fff2d0',[0,-21,10,-23,6,-13,0,-9])
    poly(pen,'#321e3c',[0,-19,10,-22,7,-15,3,-14])
    rect(pen,flame,3,-19,4,4);rect(pen,'#fffcdc',4,-19,2,2)
    line(pen,'#d37a49',1,-5,6,-9)
    pen.restore()
  }
  for(const side of [-1,1]){
    line(pen,'#fc9750',side*6,-23,side*(11+lift*4),-30-lift*5,2)
    line(pen,'#ffe584',side*6,-23,side*10,-28)
    for(let i=0;i<3;i++)line(pen,'#ffad56',side*6,-10+i*3,0,-6+i*3)
  }
  poly(pen,'#ed722e',[-2,-15,2,-15,0,-10])
  if(warn&&enemy.followUp){
    glow(pen,0,-8,12+lift*16,'#ff4d05ca')
    rect(pen,'#fff19a',-1-lift*2,-8,2+4*lift,2+4*lift)
  }
  poly(pen,flame,[-3,-25,0,-32,3,-25,0,-21])
  for(const d of [-1,1]){
    poly(pen,'#632941',[d,-22,14*d,-30-3*beat,9*d,-20,4*d,-18])
    line(pen,'#ffe797',d,-21,13*d,-28-3*beat,1.5)
    line(pen,flame,d*3,-14,d*8,-17,2)
  }
  poly(pen,'#ffca76',[-2,-16,2,-16,0,-11])
  glow(pen,0,-18,warn?16:8,'#ffb1449f')
}
// Tint the completed sprite once. A Canvas filter on every pixel stroke stalls on multi-hit frames.
let flashLayer:Pen|undefined
export function creature(pen:Pen,enemy:Enemy,time?:number){
  const big=enemy.kind==='wolf'
  pen.save()
  pen.translate(Math.round(enemy.x),Math.round(enemy.y))
  pen.scale(enemy.face,1)
  const hit=enemy.impact
  let jolt=0
  if(hit&&time!==undefined){
    const t=(time-hit.at)/(enemy.slice?.16:.12)
    if(t>=0&&t<1){
      const flying=enemy.kind==='eye'||enemy.kind==='owl'
      const anchored=enemy.kind==='mantis'||enemy.kind==='sentry'
      const impulse=Math.sin(Math.PI*Math.sqrt(t))*(1-t)*hit.strength
      jolt=impulse*(enemy.phase==='warn'||enemy.phase==='strike'?.55:1)
      const direction=hit.side*enemy.face
      const offset=big?1.2:anchored?.9:flying?4.4:3
      const tilt=big?.014:anchored?.035:flying?.135:.09
      const vertical=flying?hit.vertical*5-1:Math.min(0,hit.vertical)*2
      pen.translate(Math.round(direction*offset*jolt*(enemy.slice?.68:1)),Math.round(vertical*jolt))
      pen.rotate(direction*tilt*jolt*(enemy.slice?hit.vertical*1.7:1))
    }
  }
  if(enemy.flash>.055){
    const layer=flashLayer??=canvas(576,416)
    layer.setTransform(2,0,0,2,0,0);layer.clearRect(0,0,288,208)
    layer.save()
    layer.translate(150,136)
    drawBody(layer,enemy,jolt)
    layer.restore()
    layer.save()
    layer.globalCompositeOperation='source-atop'
    rect(layer,enemy.slice?'#d9fff77b':'#fff1bc87',0,0,288,208)
    layer.restore()
    pen.drawImage(layer.canvas,-150,-136,288,208)
  }else drawBody(pen,enemy,jolt)
  pen.restore()
  healthBar(pen,enemy)
}
export function drawBody(pen:Pen,enemy:Enemy,jolt=0,fall=0){
  enemy=foePose(enemy)
  if(spirit(pen,enemy,jolt,fall)||denizen(pen,enemy,jolt,fall))return
  if(enemy.form)return beast(pen,enemy,fall)
  const big=enemy.kind==='wolf',eye=enemy.kind==='eye'
  if(enemy.kind==='mantis'){
    mantis(pen,enemy,jolt,fall)
  }else if(enemy.kind==='owl'){
    owl(pen,enemy,jolt,fall)
  }else if(enemy.kind==='sentry'){
    const breathing=enemy.attack===3
    const firing=enemy.phase==='strike'
    const cool=enemy.phase==='rest'?Math.max(0,(enemy.time-.66)/.5):0
    const opened=firing?1:enemy.phase==='warn'?1-enemy.time/.83:cool
    const lift=opened*(breathing?-2:6)
    for(let k=0;k<2;k++){
      const x=-12+k*7,y=-25-lift+k*3+Math.sin(enemy.clock*7+k)*2
      rect(pen,ink,x-3,y,7,12)
      rect(pen,'#947184',x-2,y,4,10)
      for(let i=0;i<3;i++)rect(pen,'#e69c62',x-3,y+i*3,6,1)
      if(cool||opened>.55)for(let i=0;i<4;i++){
        const u=(i*.25+enemy.clock*2)%1
        rect(pen,cool?'#b9dee699':'#ffae62',x-u*5,y-u*16,1+u*3,2)
      }
    }
    for(const side of [-1,1]){
      const pace=enemy.speed?Math.sin(enemy.clock*14)*side:0
      const foot=side*(12+fall*6)+pace*4
      limb(pen,[side*6,-10,side*11,-7+pace*2,foot,-2-Math.max(0,pace*3)],4,'#42546a','#acb7ba')
      rect(pen,ink,foot-3,-3-Math.max(0,pace*3),7,3)
    }
    const shift=cool*Math.sin(cool*Math.PI)*4
    if(!breathing&&cool>.5){
      const blast=(1-cool)*2
      for(let k=0;k<6;k++){
        const x=10+blast*(11+k*2),y=-25+(k-3)*blast*5
        line(pen,k%2?'#ff8c39':'#ffe4a4',x,y,x+4*(1-blast),y-1)
      }
    }
    const offset=Math.round(Math.sin(enemy.clock*4)-lift+cool*3)
    if(firing||cool>0)for(const side of [-1,1]){
      line(pen,'#1f263a',side*6,-11,side*(14+shift),-3,4)
      line(pen,'#ffa566',side*6,-11,side*(14+shift),-3)
    }
    pen.translate(firing?Math.round(Math.sin(enemy.clock*75))-2:0,0)
    pen.translate(-2*jolt,offset+7*fall+2*jolt)
    poly(pen,ink,[-15,-22,0,-31,15,-22,12,-7,0,-3,-12,-7])
    poly(pen,'#6f4472',[-13,-20,0,-29,13,-20,10,-9,0,-5,-10,-9])
    const color=opened?'#ff6848':'#ffc070'
    for(const side of [-1,1]){
      const flap=side*(12+opened*5+jolt*3+fall*5)
      line(pen,ink,side*5,-24,flap,-27-opened*7,5)
      line(pen,color,side*5,-24,flap,-27-opened*7,2)
      rect(pen,'#d2835d',side*10-2,-21,4,10)
      line(pen,'#ffd383',side*10,-21,side*6,-23)
      rect(pen,'#fa9252',side*11-1,-11,3,2)
      rect(pen,'#361833',side*11-1,-17,3,1)
    }
    rect(pen,ink,-8,-22,16,14)
    for(let index=-1;index<=1;index++)rect(pen,color,1+index*5,-19,3,6)
    for(const side of [-1,1]){
      const x=side*(12+opened*3)
      poly(pen,ink,[x,-19,x+side*6,-16,x+side*5,-8,x,-6])
      line(pen,'#c06b50',x+side,-17,x+side*4,-15,2)
      rect(pen,'#ffbd6d',x+side*3-1,-14,2,4)
      line(pen,'#ffe3a3',side*4,-26,side*11,-22)
    }
    rect(pen,ink,-4,-28,9,6)
    rect(pen,color,-2,-27,5,3)
    for(const d of [-1,1]){
      const u=d*(12+opened*4)
      poly(pen,'#223353',[u,-17,u+d*4,-26,u,-34,5*d,-26])
      line(pen,'#ffbc6a',u,-33,u+4*d,-26,2)
      for(let j=0;j<3;j++)line(pen,color,u-3*d,-26+j*3,u+d,-28+j*3)
    }
    if(opened>0)glow(pen,0,-25,5+opened*10,'#ff532da9')
    glow(pen,2,-16,9+opened*9,'#ffa74666')
    for(const side of [-1,1]){
      const x=side*(6+opened*4)
      poly(pen,'#533547',[x,-20,x+side*6,-21,x+side*5,-10,x,-7])
      line(pen,'#ef9765',x,-19,x+side*5,-20,2)
      line(pen,'#ffcd83',x,-12,x,-8)
    }
    if(breathing&&opened){
      const v=opened*5
      poly(pen,ink,[7,-18-v,16,-22-v,21,-17-v,13,-14-v,7,-14])
      poly(pen,'#dd7852',[8,-19-v,16,-21-v,19,-18-v,10,-16-v])
      line(pen,'#fff08d',10,-14+v,19,-14+v,2)
      glow(pen,14,-16,5+opened*12,'#ff6b16d8')
      rect(pen,'#fff293',10,-18,5,4)
    }
  }else if(eye){
    const wave=Math.sin(enemy.clock*6)
    const focus=enemy.phase==='warn'?1-enemy.time/.57:0
    const recoil=enemy.phase==='rest'?Math.max(0,(enemy.time-.79)/.24):0
    pen.translate(-recoil*4,Math.round(-focus*2))
    for(const side of [-1,1]){
      const spread=4*wave+7*focus-7*jolt-12*fall
      const wing=side*(17+focus*5)
      poly(pen,'#182b57',[side*3,-20,wing,-29-spread,side*13,-10,side*5,-6])
      poly(pen,'#5585d2',[side*5,-19,wing,-28-spread,side*12,-14])
      line(pen,'#b2fffc',side*8,-20,wing,-28-spread)
      for(let i=0;i<3;i++){
        const a=(enemy.clock*1.4+i*.33)%1
        const x=side*(13+Math.sin(a*6)*4)
        rect(pen,'#93eaf7',x,-16+a*22,2-a,3-a)
      }
    }
    if(enemy.speed){
      for(let index=0;index<3;index++)rect(pen,'#74ffe481',-17-index*3,-17+index*4,3+index*2,1)
    }
    for(let index=-2;index<=2;index++){
      const x=index*5+Math.sin(enemy.clock*6+index)*3-2
      const y=6-Math.abs(index)*2+Math.sin(index+enemy.clock*4)*2
      limb(pen,[index*4,-12,index*5+wave*2,-6,x,y],1,'#425ba0','#66bed6')
      poly(pen,'#a6fdff',[x-2,y,x,y-3,x+2,y,x,y+4])
    }
    poly(pen,'#151834',[-15,-10,-10,-22,0,-27,10,-22,15,-10,0,-6])
    poly(pen,'#49428d',[-13,-12,-8,-21,1,-24,9,-20,12,-11,2,-13])
    poly(pen,'#8375c9',[-10,-19,-2,-25,7,-22,1,-19])
    poly(pen,'#e1eaff',[-4,-23,0,-27,4,-23,-1,-21])
    poly(pen,'#3b2d61',[-9,-13,-3,-7,2,-4,10,-10,1,-11])
    rect(pen,'#7fd9d6',-5,-23,9,2);rect(pen,ink,-5,-17,15,8)
    poly(pen,focus?'#99edff':'#ffa266',[-4,-14,0,-18,6,-18,9,-14,5,-10,0,-10])
    rect(pen,'#ffebad',0,-16,6,4)
    for(const side of [-1,1]){
      line(pen,'#6fd2d5',side*6,-22,side*13,-18,2)
      line(pen,'#b6fbeb',side*11,-19,side*13,-18)
      rect(pen,'#cf8657',side*11-1,-14,3,5)
      line(pen,'#304773',side*6,-8,side*10,-2+wave*2,3)
      rect(pen,'#80ffeb',side*10,-3+wave*2,2,2)
    }
    rect(pen,ink,1,-17,3,6)
    if(focus>0){
      poly(pen,'#f4fdff',[0,-14,3,-17-focus*4,7,-14,3,-11+focus*4])
      rect(pen,'#3753bd',3,-16,2,5)
      glow(pen,3,-13,6+focus*7,'#87ceff72')
      const tilt=Math.atan2(enemy.target.y-enemy.y+12,Math.abs(enemy.target.x-enemy.x))
      pen.save()
      pen.translate(3,-13)
      pen.rotate(tilt)
      poly(pen,'#6298ff',[3,0,9,-4*focus,5+13*focus,0,9,4*focus])
      line(pen,'#edffff',4,0,5+13*focus,0,2)
      pen.restore()
    }
    rect(pen,'#ffffff',4,-16,2,2)
    for(const side of [-1,1]){
      line(pen,'#86efff',side*9,-19,side*12,-15)
      line(pen,'#7e9ae5',side*6,-23,side*10,-26+wave*2)
    }
    if(jolt||fall){
      const lid=Math.round(Math.min(4,3*jolt+5*fall))
      rect(pen,'#242448',-4,-18,13,lid)
      rect(pen,'#242448',-4,-10-lid,13,lid)
      rect(pen,'#aafaff',-3,-18+lid,11,1)
    }
    for(const d of [-1,1]){
      const a=wave*3+focus*5
      poly(pen,'#412871',[3+d*3,-20,3+13*d,-25-a,3+9*d,-16])
      line(pen,'#bfbaff',3+d*2,-20,3+12*d,-24-a)
      line(pen,'#8bf6ff',3+7*d,-9,3+12*d,-14)
    }
    glow(pen,3,-13,19,enemy.phase==='warn'?'#618affab':'#9d74ff64')
  }else if(big)moonwolf(pen,enemy,jolt,fall)
  else hound(pen,enemy,jolt,fall)
}
function healthBar(pen:Pen,enemy:Enemy){
  const big=enemy.kind==='wolf'
  if(enemy.kind==='mantis'&&enemy.hp>0&&enemy.hp<enemy.max){
    rect(pen,ink,enemy.x-24,enemy.y-72,48,5)
    rect(pen,'#ffbf67',enemy.x-23,enemy.y-71,46*enemy.hp/enemy.max,3)
  }else if(enemy.kind==='owl' && enemy.hp>0&&enemy.hp<enemy.max){
    rect(pen,ink,enemy.x-16,enemy.y-49,32,3)
    rect(pen,'#ffaf45',enemy.x-15,enemy.y-48,30*enemy.hp/enemy.max,1)
  }else if(!big&&enemy.hp>0&&enemy.hp<enemy.max){
    rect(pen,ink,enemy.x-12,enemy.y-(enemy.form==='warden'?59:enemy.form==='snail'?49:36),24,4)
    rect(pen,red,enemy.x-11,enemy.y-(enemy.form==='warden'?58:enemy.form==='snail'?48:35),22*enemy.hp/enemy.max,2)
  }
}


function easePose(v:number){
  const x=Math.max(0,Math.min(1,v))
  return x*x*(3-2*x)
}
export function lastBreath(p:Pen,g:Run){
  if(g.fell){
    for(let i=0;i<25;i++){
      const t=g.stage-i*.013
      if(t<0||t>1)continue
      p.save()
      p.globalAlpha=(1-t)*Math.min(1,t*8)
      const x=g.player.x+Math.sin(i*4.7)*(4+28*t)
      const y=353-(130+i%7*12)*t+62*t*t
      line(p,i%3?mint:'#ff9b51',x,y,x+1,y+8*(1-t),2)
      p.restore()
    }
    return
  }
  const a=g.player,waking=g.mode==='waking'
  const t=waking?(1-g.stage)*1.45:g.stage
  const knee=easePose((t-.13)/.51)
  const fall=easePose((t-.54)/.62)
  const light=1-easePose((t-1.21)/.38)
  const angle=fall*1.54+.24*knee*(1-fall)-.18*Math.sin(Math.min(1,t/.32)*Math.PI)
  const hipX=-4*knee+6*fall,hipY=-14+7*knee-1*fall
  p.save()
  p.translate(Math.round(a.x),Math.round(a.y));p.scale(waking?a.face:g.fallFace,1)
  if(!a.floor){
    p.translate(0,-17);p.rotate(-.45);p.translate(0,17)
  }
  for(const side of [-1,1]){
    const kx=side*5+6*knee-13*fall
    const foot=side*7-8*knee-10*fall
    limb(p,[hipX,hipY,kx,-9+6*knee,foot,-3],5,side>0?'#305774':'#142e48','#57919a')
    rect(p,ink,foot-4,-4,10,4);rect(p,'#ca965c',foot+2,-3,4,2)
  }
  const neckX=hipX+12*Math.sin(angle),neckY=hipY-12*Math.cos(angle)
  const drift=easePose((t-.72)/.7)
  const hem=-16+6*fall,tip=-14+12*drift+Math.sin(t*10)*(1-drift)
  poly(p,ink,[neckX,neckY,hem,tip-3,hem-4,tip+1,hipX,hipY+3])
  poly(p,'#28516b',[neckX,neckY,hem,tip-2,hem-2,tip,hipX,hipY])
  for(let i=0;i<26;i++){
    const f=i/26
    const y=neckY+f*(8+6*knee-9*drift)+Math.sin(f*7-t*6)*f*3*(1-drift)
    rect(p,'#a92d39',neckX-i,Math.min(-4,y),2,4)
    rect(p,i<12?'#ff834b':'#ff513e',neckX-i,Math.min(-4,y),2,2)
  }
  p.save()
  p.translate(hipX,hipY);p.rotate(angle);p.translate(0,14)
  torso(p,a,t,0,0,0,light)
  p.restore()
  const handX=10+5*knee+7*fall,handY=-20+14*knee+3*fall
  p.save();p.translate(handX,handY)
  p.rotate(.39*Math.sin(Math.PI*knee)+.07*knee)
  if(a.melee){
    const pose=bladePose(a)
    paint(p,{...pose,layer:'blade',time:t,tier:'base',draw:0,airborne:false,crouch:false,elapsed:0,duration:0,contact:0,reach:0,move:'idle'})
  }else{p.translate(-10,0);gun(p,a,t,'gun')}
  p.restore()
  limb(p,[neckX,neckY+3,hipX+3+6*fall,Math.min(-3,hipY-2+4*knee),handX,handY],4,'#22516a','#6aadb2')
  rect(p,'#bf8042',handX-2,handY-2,5,4)
  if(waking){
    const r=Math.sin(g.stage*Math.PI)
    glow(p,0,-14,42,'#57ffe84f')
    for(let i=0;i<16;i++){
      const f=(g.stage+i*.13)%1
      p.globalAlpha=r*(1-f)
      rect(p,mint,Math.sin(i*7+f)*21*(1-f),-f*60,2,3)
    }
  }
  p.restore()
}

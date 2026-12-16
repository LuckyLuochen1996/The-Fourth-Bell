import {paintProjectileStudy} from './dot/projectile-visual'
import {reach} from './targeting'
import {magic} from './elements'
import {canvas,glow,ink,line,mint,poly,rect,masonry,wire,gold,red,type Pen} from './art'
import {pulseRadius,type Enemy,type Run} from './run'
import {obstacle} from './terrain'
import {vault} from './maps'

const circle=Math.PI*2
function arc(pen:Pen,color:string,radius:number,start=0,length=circle,width=1){
  pen.strokeStyle=color;pen.lineWidth=width
  pen.beginPath();pen.arc(0,0,radius,start,start+length);pen.stroke()
}
export function machineRoom(){
  const pen=canvas()
  rect(pen,'#081324',0,0,640,360)
  for(let col=0;col<640;col+=32){
    rect(pen,'#0d2334',col,0,29,276)
    rect(pen,'#102b3c',col+1,0,3,276)
    for(const y of [51,219]){
      rect(pen,'#0a192a',col+4,y,17,27)
      rect(pen,'#2e535f',col+5,y,14,2)
      for(let j=0;j<4;j++)rect(pen,'#173747',col+7,y+5+j*5,12,2)
    }
    for(let row=15;row<276;row+=43)rect(pen,'#284453',col+6,row,3,3)
  }
  for(const side of [-1,1]){
    pen.save();pen.translate(320,0);pen.scale(side,1)
    for(const col of [145,205,265]){
      rect(pen,ink,col-15,0,30,276)
      rect(pen,'#174654',col-11,0,20,276)
      rect(pen,'#236675',col-5,0,3,276)
      for(let row=16;row<264;row+=46){
        rect(pen,'#152437',col-14,row,28,9)
        rect(pen,'#886144',col-14,row,28,2)
        rect(pen,'#db8d55',col-11,row,3,3)
      }
      wire(pen,25,9,col,7,25+col*.23)
    }
    for(const col of [174,235]){
      rect(pen,'#25767e',col,86,5,100)
      rect(pen,'#73e2da',col,86,1,98)
      glow(pen,col,137,76,'#31f2ca37')
    }
    pen.restore()
  }
  pen.save();pen.translate(320,125)
  glow(pen,0,0,172,'#258c9775')
  for(const radius of [114,92,72,47]){
    arc(pen,'#081828',radius,0,circle,14)
    arc(pen,'#347586',radius-4,0,circle,2)
    for(let index=0;index<24;index++)arc(pen,index%3?'#254657':'#96613e',radius,index*circle/24,.22,6)
  }
  arc(pen,'#5ccaca',36,0,circle,2)
  for(let k=0;k<8;k++){
    pen.save();pen.rotate(k*Math.PI/4)
    rect(pen,ink,-5,72,10,26)
    rect(pen,'#724c37',-4,75,8,21)
    rect(pen,'#b68049',-4,77,8,2)
    rect(pen,'#f9bb66',-2,82,4,6)
    pen.restore()
  }
  glow(pen,0,0,58,'#36ebc2aa')
  poly(pen,'#69d2b9',[0,-31,14,-9,0,16,-14,-9])
  poly(pen,'#d4fff4',[0,-31,3,-6,0,8,-9,-8])
  pen.restore()
  for(const block of vault.blocks)masonry(pen,block)
  return pen.canvas
}
export function coolant(pen:Pen,time:number){
  for(const side of [-1,1]){
    const center=320+side*174
    for(let i=0;i<19;i++){
      const f=(time*.36+i*.719)%1
      const x=center+Math.sin(time+i*3)*5
      rect(pen,i%3?'#68ffdc80':'#cdfff6',x,205-f*117,1+i%2,1+i%3)
    }
    const y=116+Math.sin(time*1.3)*34
    glow(pen,center,y,37,'#70ffcf63')
    for(const x of [57,86,101,189]){
      const t=(time*.43+x*.38)%1
      const top=272-t*57
      pen.globalAlpha=Math.sin(t*Math.PI)*.21
      glow(pen,320+side*x+Math.sin(time*2+x)*9,top,14+t*24,'#87e7efb2')
    }
    pen.globalAlpha=1
  }
}
export function passage(pen:Pen,inside:boolean,time:number,x:number,machine:boolean){
  if(!inside){
    const rise=Math.sin(time*5)*2
    for(const side of [-1,1])line(pen,mint,x+side*6,218+rise,x,224+rise,2)
  }
  if(machine){
    pen.save();pen.translate(320,125)
    for(let index=0;index<12;index++){
      arc(pen,'#56cbc5',59,index*circle/12+time*.26,.17,2)
      arc(pen,'#c28e58',82,index*circle/12-time*.15,.08,3)
    }
    pen.restore()
  }
  pen.save();pen.translate(inside?62:x,276)
  glow(pen,0,-19,47,'#4efed38a')
  rect(pen,ink,-18,-34,36,34)
  for(const side of [-1,1]){
    line(pen,'#357c8a',side*18,-1,side*18,-33,4)
    line(pen,mint,side*16,-2,side*16,-33,1)
    line(pen,mint,side*16,-33,0,-42,2)
    for(let index=0;index<2;index++){
      const top=-23+index*9+Math.sin(time*5)*2
      line(pen,mint,side*7,top,0,top+(inside?-5:5),2)
    }
  }
  rect(pen,mint,-19,-2,38,2);pen.restore()
}
export function slipstream(pen:Pen,actor:Run['player']){
  pen.save();pen.translate(Math.round(actor.x),Math.round(actor.y)-13);pen.scale(actor.rollDirection,1)
  const age=1-actor.roll/.265
  pen.globalAlpha=Math.sin(Math.PI*age)*.94
  arc(pen,'#64ffe6',17,age*circle,2.8,2)
  arc(pen,'#ebfff4',19,age*circle+.7,1.5)
  arc(pen,'#ff9264',16,age*circle+Math.PI,1.3,2)
  for(let index=0;index<6;index++){
    const offset=age*44+index*3
    const top=index*5-13
    line(pen,index%3?'#abfff2aa':'#fe8156',-offset,top,-offset+12,top)
  }
  pen.restore()
}
export function wave(pen:Pen,run:Run){
  const pulse=run.pulse
  if(!pulse)return
  const age=1-pulse.life/.42
  pen.save()
  pen.beginPath()
  for(let index=0;index<96;index++){
    const angle=circle*index/96
    const far={x:pulse.x+Math.cos(angle)*pulseRadius,y:pulse.y+Math.sin(angle)*pulseRadius}
    const hit=obstacle(run.surfaces,pulse,far)??far
    pen.lineTo(hit.x,hit.y)
  }
  pen.closePath();pen.clip()
  pen.translate(pulse.x,pulse.y)
  const radius=5+(pulseRadius-7)*(1-(1-age)**3)
  pen.globalAlpha=1-age**2
  glow(pen,0,0,radius,'#67ffe97c')
  arc(pen,'#41fce366',radius-3,0,circle,7)
  arc(pen,'#dcffff',radius,0,circle,2)
  for(let index=0;index<24;index++){
    const angle=index*circle/24+age*.5
    arc(pen,index%3?mint:'#fffbe0',radius*(index%3?.84:.67),angle,.14,2)
    const length=radius*(.25+(index*37%67)/100)
    line(pen,'#aaffef',Math.cos(angle)*length,Math.sin(angle)*length,Math.cos(angle)*length*.8,Math.sin(angle)*length*.8)
  }
  
  for(let j=0;j<8;j++){
    const a=j*circle/8+age*.53,x=Math.cos(a)*radius*.81,y=Math.sin(a)*radius*.81
    pen.save();pen.translate(x,y);pen.rotate(a)
    line(pen,'#fff5ac',-7,0,6,-3,1.4)
    line(pen,'#82ffee',6,-3,13,0)
    line(pen,'#fff5ac',13,0,6,3)
    pen.restore()
  }
  for(const target of pulse.targets){
    let lastX=0,lastY=0
    for(let index=1;index<=8;index++){
      const offset=index===8?0:Math.sin(index*7.8+Math.floor(age*8))*6
      const nextX=(target.x-pulse.x)*index/8+offset,nextY=(target.y-pulse.y)*index/8-offset
      line(pen,'#24e9df9e',lastX,lastY,nextX,nextY,5)
      line(pen,'#ffffff',lastX,lastY,nextX,nextY,2)
      lastX=nextX;lastY=nextY
    }
  }
  pen.restore()
}
export function wolfBreath(pen:Pen,enemy:Enemy){
  const warn=enemy.phase==='warn',strike=enemy.phase==='strike'
  const impact=enemy.phase==='rest'&&enemy.time>.7
  if(!warn&&!strike&&!impact)return
  const charge=warn?Math.max(0,1-enemy.time/(enemy.echo?.46:enemy.followUp?.76:enemy.awake?.66:.88)):1
  const tint=enemy.awake?'#ff7059':'#98e7ff'
  pen.save()
  pen.translate(Math.round(enemy.x),Math.round(enemy.y))
  pen.scale(enemy.face,1)
  if(impact){
    const t=(.96-enemy.time)/.26
    if(enemy.attack===1){
      const x=57+21*t
      glow(pen,x,-30,29,'#67dfff82')
      for(let i=0;i<9;i++){
        const a=(i-4)*.36
        const u=x+Math.cos(a)*t*18,v=-30+Math.sin(a)*t*28
        pen.globalAlpha=1-t
        line(pen,i%3?'#88e8ff':'#ffffff',u,v,u+6*Math.cos(a),v+3*Math.sin(a))
      }
      pen.restore()
      return
    }
    for(let i=0;i<16;i++){
      const x=(i%2?1:-1)*(14+(25+i*3)*t)
      const y=-2-4*t*(1-t)*(i*7%21)
      pen.globalAlpha=1-t
      line(pen,i%4?tint:'#fff9d7',x,y,x*.9,y+2)
    }
  }else if(strike){
    for(let i=0;i<15;i++){
      const offset=(i*19+enemy.clock*282)%98
      const y=-9-i*3.6
      line(pen,i%4?tint+'75':'#fff6c8',-21-offset,y,-3-offset+i*1.32,y-2,1+i%2)
    }
  }else if(enemy.attack===0){
    for(let i=0;i<8;i++){
      const t=(enemy.clock*2+i*.137)%1
      rect(pen,tint+'ab',-32-t*35,-2-t*(i%4+1)*3,2+t*3,1)
    }
  }else if(enemy.attack===1){
    // Draw wind pulled into the open jaw, without projecting its future trajectory.
    const x=56,y=-35-8*charge
    if(enemy.echo){
      for(let i=-1;i<2;i++){
        const a=i*.9,r=21-12*charge
        const u=x+r*Math.cos(a),v=y+r*Math.sin(a)
        poly(pen,'#ff8855',[u-7,v,u,v-3,u+4,v,u,v+3])
        line(pen,'#fff8d4',u-3,v,u+2,v)
      }
    }
    glow(pen,x,y,12+22*charge,enemy.echo?'#fe9557b3':'#43caff83')
    for(let i=0;i<16;i++){
      const t=(enemy.clock*1.85+i*.618)%1
      const a=i*2.4+t*1.3,r=4+(1-t)*32
      line(pen,i%3?'#9be7ffd1':'#ffffee',x+Math.cos(a)*r,y+Math.sin(a)*r*.73,
        x+Math.cos(a-.21)*(r+4),y+Math.sin(a-.21)*(r+4)*.73)
    }
  }else{
    glow(pen,8,-31,34,'#ff561d69')
    for(let i=0;i<14;i++){
      const t=(i*.312+enemy.clock*1.56)%1,x=(i*31%67)-32
      rect(pen,i%2?'#ff843c':'#ffb960',x,-2-t*(6+i)*charge,1,2)
    }
  }
  pen.restore()
}
export function missile(pen:Pen,shot:Run['bullets'][number]){
  pen.save();pen.translate(Math.round(shot.x),Math.round(shot.y))
  pen.rotate(Math.atan2(shot.vy,shot.vx))
  if(shot.note){
    const tone=shot.note==='high'?'#86fff5':'#ffb650'
    glow(pen,0,0,16,tone+'88')
    for(const s of [-1,1]){
      const y=s*(3+Math.sin(shot.life*22))
      line(pen,tone,-19,y,-5,0)
      line(pen,'#fffbd4',-3,s*8,5,0,2)
    }
    poly(pen,tone,[-9,0,-1,-6,6,0,-1,6])
    rect(pen,'#fffede',-3,-2,5,5)
  }else if(shot.hostile)magic(pen,shot)
  else{
    glow(pen,0,0,shot.radius*3+6,gold+'98')
    if(shot.style==='charged'){
      poly(pen,'#ffa124',[-27,0,-2,-4,4,0,-2,4])
      arc(pen,'#fff2a3',6,-1.4,2.8,2)
    }
    const age=Math.max(0,Math.min(.999,1-shot.life*690/reach))
    if(shot.look){
      // Do not paint an untravelled trail behind the player at launch.
      pen.beginPath();pen.rect(-Math.max(3,age*reach),-8,reach+10,16);pen.clip()
      paintProjectileStudy(pen,{style:shot.look,stage:shot.tint,paletteKey:shot.ritual?'night-rite':undefined,phase:'flight',age})
    }else line(pen,'#fff6bd',0,0,-14,0,2)
  }
  pen.restore()
}

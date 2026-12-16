import {canvas,glow,ink,line,poly,rect,seed,wire,type Pen} from './pixels'
import type {Area,Block} from './maps'

export function fern(pen:Pen,x:number,y:number,size:number,side:number,bright=false){
  const dark=bright?'#115052':'#0a2735',green=bright?'#2e9174':'#125459'
  const tip=bright?'#91db99':'#357e73'
  let lastX=x,lastY=y
  for(let i=1;i<=12;i++){
    const t=i/12
    const a=x+side*size*t**1.26,b=y-size*(1.96*t-1.34*t*t)
    line(pen,dark,lastX,lastY,a,b,2)
    if(i>2){
      const w=size*.26*Math.sin(t*Math.PI)*(.68+i%2*.32)
      for(const dir of [-1,1]){
        const u=a+side*w*(.6+dir*(1-t)),v=b+w*dir-.15*w
        line(pen,dark,a,b,u,v,3)
        line(pen,dir<0?green:dark,a,b,u,v,2)
        line(pen,i%3&&dir<0?tip:green,u,v,u-side*w*.33,v-dir*w*.45)
      }
    }
    lastX=a;lastY=b
  }
}

export function eclipse(pen:Pen,x:number,y:number,r:number){
  const rand=seed(176)
  for(let i=0;i<450;i++){
    const t=rand()*Math.PI*2,len=rand()**3*24+1
    const u=Math.cos(t),v=Math.sin(t)
    line(pen,i%4?'#ff692a26':'#ffe9aa35',x+r*u,y+r*v,x+(r+len)*u,y+(r+len)*v)
  }
  glow(pen,x,y,r*1.68,'#ff663993')
  for(let i=-r;i<=r;i++){
    const a=Math.sqrt(r*r-i*i)
    rect(pen,i<-42?'#ffefbd':i<32?'#ffae65':'#fd6b46',x-a,y+i,2*a,1)
    const inner=r-4,dy=i+7
    if(Math.abs(dy)>inner)continue
    const b=Math.sqrt(inner**2-dy**2)
    rect(pen,'#ff855a',x-b+8,y+i,2*b+1,1)
    rect(pen,i<-26?'#25172f':i<32?'#331933':'#431d39',x-b+9,y+i,2*b-1,1)
    if(i%5===0)rect(pen,'#8d334244',x-b+10,y+i,rand()*b*.9,1)
  }
  for(let i=0;i<70;i++){
    const t=rand()*Math.PI*2
    const a=x+Math.cos(t)*r,b=y+Math.sin(t)*r
    glow(pen,a,b,4+rand()*15,'#ff562839')
  }
  glow(pen,x-56,y+49,48,'#ffc04ea5')
  line(pen,'#ffcf7691',x-88,y+49,x-25,y+49)
  rect(pen,'#fffbe8',x-58,y+48,6,3)
}

// The pump station is an underground hall. Exterior skyline stays out of this layer.
export function pumpHall(){
  const pen=canvas(1360),rand=seed(397)
  const wash=pen.createLinearGradient(0,0,0,360)
  wash.addColorStop(0,'#040e20');wash.addColorStop(.42,'#134550')
  wash.addColorStop(.73,'#2d8077');wash.addColorStop(1,'#071b2d')
  pen.fillStyle=wash;pen.fillRect(0,0,1360,360)
  for(let x=-90;x<1420;x+=170){
    for(const r of [86,80,72,66]){
      pen.beginPath();pen.arc(x,159,r,Math.PI,2*Math.PI)
      pen.lineWidth=r%4?9:5;pen.strokeStyle=r%4?'#0a1f2c':'#22505a';pen.stroke()
    }
    for(let i=-4;i<=4;i++){
      const sx=x+i*13,top=161-Math.sqrt(61**2-(i*13)**2)
      rect(pen,'#10313d',sx,top,3,270-top)
      rect(pen,'#28525a',sx+3,top,1,270-top)
    }
    rect(pen,'#0b2131',x-89,157,25,150)
    rect(pen,'#19414a',x-85,159,6,141)
    for(let i=0;i<3;i++){
      const sx=x-29+rand()*43
      poly(pen,'#80eed80e',[sx,110,sx+14,110,sx-24,279,sx-83,279])
    }
    glow(pen,x,176,83,'#5ce7bd24')
    for(const y of [188,242]){
      rect(pen,'#0b2632',x-85,y,170,6)
      rect(pen,'#488880',x-85,y,170,1)
      for(let j=0;j<10;j++)rect(pen,'#10313c',x-82+j*17,y-17,2,17)
      rect(pen,'#19333b',x-85,y-17,170,2)
    }
    rect(pen,'#ffc070',x-78,182,7,5)
    glow(pen,x-74,184,23,'#ff953e9b')
    for(let j=0;j<7;j++)fern(pen,x-58+rand()*109,274,18+rand()*46,j%2?1:-1)
  }
  return pen.canvas
}

export function architecture(pen:Pen,area:Area,width:number){
  const rand=seed(724)
  if(area==='tower'){
    for(const side of [-1,1]){
      pen.save();pen.translate(side===1?0:640,0);pen.scale(side,1)
      // Chipped eaves framing the arena with an empty central skyline.
      for(const h of [0,34]){
        const x=h===0?0:-23
        poly(pen,'#100f26',[x,53+h,x+35,85+h,x+67,97+h,x+91,93+h,x+73,107+h,x,120+h])
        line(pen,'#a14a50',x+34,86+h,x+66,98+h,2)
        line(pen,'#ff9964',x+67,98+h,x+90,94+h)
        for(let i=0;i<8;i++)rect(pen,'#4e273c',x+7+i*9,110+h-i,3,3)
      }
      rect(pen,ink,0,103,28,172)
      for(let i=0;i<3;i++)rect(pen,'#64273d',4+i*8,117,3,146)
      for(const x of [40,71]){
        const y=x===40?154:117
        line(pen,'#161127',x,99,x,y,2)
        rect(pen,ink,x-5,y,11,18)
        rect(pen,'#ed5539',x-4,y+3,9,12)
        rect(pen,'#ffcb76',x-2,y+3,4,11)
        line(pen,'#853346',x,y+18,x,y+28,2)
        glow(pen,x,y+9,30,'#ff662a8d')
      }
      wire(pen,24,92,134,181,17,'#311934')
      for(let i=0;i<11;i++)fern(pen,rand()*65,275,15+rand()*34,1)
      pen.restore()
    }
    return
  }
  if(area==='drain'){
    for(let x=0;x<width;x+=218){
      for(const y of [22,52,81]){
        rect(pen,'#091b29',x,y,218,18)
        rect(pen,'#164050',x,y+3,218,7)
        rect(pen,'#20606a',x,y+4,218,2)
        for(const pos of [x+32,x+167]){
          rect(pen,'#091624',pos,y-2,9,22)
          rect(pen,'#427478',pos+1,y,2,14)
          rect(pen,'#996344',pos,y+10,9,4)
        }
      }
      for(let i=0;i<17;i++){
        const sx=x+rand()*180,len=rand()*56
        for(let j=0;j<len;j+=3){
          const px=sx+Math.sin(j*.15)*2
          rect(pen,'#0a3337',px,122+j,2,4)
          if(j%2)rect(pen,'#306d54',px-2,121+j,4,2)
        }
      }
    }
  }else if(area==='street'){
    for(const x of [185,833,1415,1985,2537,2900]){
      const y=81+rand()*92
      towerCanopy(pen,x,y)
    }
    for(const x of [186,1377]){
      for(let j=0;j<2;j++){
        rect(pen,ink,x,215+26*j,28,26)
        rect(pen,'#284658',x+2,217+26*j,24,22)
        rect(pen,'#4e8990',x+2,217+26*j,24,2)
        for(let i=0;i<5;i++)rect(pen,'#112d3e',x+6+i*3,221+26*j,2,13)
        rect(pen,'#ffa961',x+2,235+26*j,3,2)
      }
    }
  }
}
function towerCanopy(pen:Pen,x:number,y:number){
  const rand=seed(Math.round(x))
  for(let i=0;i<6;i++){
    const sx=x+i*15-36
    line(pen,'#0a2335',x,y+95,sx,y+7,4)
    for(let j=0;j<5;j++)fern(pen,sx,y+rand()*49,10+rand()*20,j%2?1:-1)
  }
}

export function weathered(pen:Pen,blocks:Block[],area:Area){
  for(const {left,right,top,ledge} of blocks){
    const rand=seed(left+top+661)
    if(ledge){
      for(const edge of [left+6,right-8]){
        rect(pen,'#284456',edge,top+8,3,5)
        rect(pen,'#90c3bc',edge,top+8,2,2)
      }
      continue
    }
    for(let x=left+6;x<right-28;x+=38+rand()*76){
      for(let i=0;i<6;i++){
        rect(pen,i%2?'#71b9b34d':'#e2926659',x+rand()*19,top+9+rand()*10,3+rand()*15,1)
      }
      if(area==='roof'){
        rect(pen,'#254054',x,top+19,28,9)
        for(let i=0;i<3;i++)line(pen,'#b76d43',x+2+i*8,top+25,x+5+i*8,top+21,3)
        continue
      }
      const length=rand()*35
      for(let i=0;i<6;i++){
        const a=x+rand()*28,b=top+9
        rect(pen,'#0c3036',a,b,3,rand()*length)
        for(let j=0;j<length*rand();j+=3){
          rect(pen,i%3?'#1b524a':'#287264',a+Math.sin(j+i)*2,b+j,3,2)
        }
      }
    }
    for(const edge of [left+6,right-7]){
      if(area!=='tower')for(let i=0;i<4;i++)fern(pen,edge,top-1,6+rand()*12,edge<left+10?1:-1,true)
    }
  }
}

// Slow background travel, distinct from the speed of the playable platforms.
export function distantMotion(pen:Pen,area:Area,time:number,camera:number){
  if(area==='roof'){
    const x=Math.round(960-(time*44+camera*.24)%1420)
    for(let i=0;i<4;i++){
      const a=x+i*87
      if(a>640||a< -90)continue
      rect(pen,'#0f273e',a,168,85,19)
      rect(pen,'#67425c',a,169,85,2)
      for(let j=0;j<10;j++)rect(pen,j%4?'#df9769':'#4493a5',a+4+j*8,173,5,6)
      rect(pen,'#141d34',a,181,85,3)
      if(!i)glow(pen,a,181,26,'#ff89446e')
    }
    rect(pen,'#14253b',0,187,640,4)
    for(let i=0;i<7;i++)rect(pen,'#192c42',i*114-camera*.24%114,191,5,96)
  }
  if(area==='tower'||area==='street'){
    for(let i=0;i<9;i++){
      const x=(time*8+i*97-camera*.16+1280)%730-45
      const y=87+Math.sin(i*1.1)*23+i*2
      const flap=Math.sin(time*6+i*2)*2
      line(pen,'#141733',x-3,y+flap,x,y+1)
      line(pen,'#141733',x,y+1,x+3,y+flap)
    }
  }
}
export function surfaceMotion(pen:Pen,area:Area,time:number,camera:number,blocks:Block[]){
  for(const {left,right,top,ledge} of blocks){
    if(right<camera||left>camera+640)continue
    const interval=ledge?29:22
    for(let i=0;i<(right-left)/interval;i++){
      const x=left+5+i*interval
      if(x>right-12||x<camera-18||x>camera+650)continue
      const phase=i*7.21+time*2.5
      const intensity=Math.sin(phase)*.5+.5
      if(ledge){
        const t=(phase*.21)%1
        if(t<.42)rect(pen,'#82d7c377',x,top+12+Math.floor(99*t*t),1,3)
      }else{
        const color=area==='tower'?'#ff955f':area==='drain'?'#73ffdf':i%5===1?'#ffc384':'#81dbe8'
        const h=i*17%26
        for(let j=0;j<4;j++){
          pen.globalAlpha=(1-j/4)*(.08+intensity*.2)
          rect(pen,color,x+Math.sin(phase+j)*3,top+9+h*j*.31,7+Math.sin(phase-j)*4,1)
        }
        pen.globalAlpha=1
      }
    }
  }
  if(area==='drain'){
    for(let i=0;i<56;i++){
      const x=camera+(i*87-camera*.58+2100)%660-10
      const y=295-(time*(7+i%7)+i*23)%199
      rect(pen,i%3?'#8debb85c':'#eaffb0a8',x+Math.sin(time+i)*3,y,1,2)
    }
  }
}

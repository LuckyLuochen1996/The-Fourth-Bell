import {canvas,glow,ink,line,masonry,poly,rect,seed,type Pen} from './art'
import {belfry} from './maps'
import type {Enemy} from './run'

function chain(pen:Pen,x:number,y:number,dx:number,dy:number,n:number){
  for(let i=0;i<n;i++){
    const a=x+i*dx,b=y+i*dy
    rect(pen,ink,a-3,b,7,10)
    rect(pen,'#795c59',a-2,b+1,5,7)
    rect(pen,'#1c1d31',a-1,b+2,3,5)
    line(pen,'#312938',a,b+6,a+dx,b+dy+2,3)
  }
}

export function foundry(){
  const pen=canvas(),rand=seed(81)
  const wash=pen.createLinearGradient(0,0,0,276)
  wash.addColorStop(0,'#100f29');wash.addColorStop(.55,'#4c3550')
  wash.addColorStop(.78,'#b45347');wash.addColorStop(1,'#25182d')
  pen.fillStyle=wash;pen.fillRect(0,0,640,360)
  glow(pen,320,168,220,'#ff783685')
  for(let i=0;i<43;i++){
    const x=rand()*640,y=145+rand()*85
    rect(pen,'#4a2e41',x,y,22,120)
    rect(pen,'#4a2e41',x+7,y-20,8,28)
    for(let j=0;j<6;j++)rect(pen,'#ffac6959',x+3+j%2*8,y+3+Math.floor(j/2)*10,3,6)
  }
  for(const side of [-1,1]){
    pen.save();pen.translate(320,0);pen.scale(side,1)
    for(const x of [66,157,231,289]){
      rect(pen,'#211e32',x-9,0,18,259)
      rect(pen,'#342739',x,0,6,240)
      rect(pen,'#935148',x-9,0,2,245)
      line(pen,'#221b2c',x,121,x+83,47,9)
      line(pen,'#a25c4d',x,128,x+83,54,2)
      for(let y=18;y<246;y+=56){
        rect(pen,'#151729',x-13,y,26,12)
        rect(pen,'#784142',x-12,y+9,22,2)
        rect(pen,'#c07655',x-11,y+3,3,3)
      }
    }
    for(let i=0;i<7;i++)rect(pen,'#1b1a2e',i*51,204,3,26)
    rect(pen,'#19192c',0,203,320,3)
    rect(pen,'#21192c',0,224,320,56)
    for(let i=0;i<20;i++)rect(pen,'#67313a',i*17,228,13,4)
    for(const x of [202,270,306]){
      chain(pen,x,2,0,10,x===202?14:21)
      rect(pen,ink,x-7,x===202?137:205,15,21)
    }
    chain(pen,150,-6,-5,9,19)
    rect(pen,ink,235,0,31,280)
    for(let x=236;x<=260;x+=8){
      rect(pen,'#31243a',x,0,4,273)
      rect(pen,'#683849',x,0,1,273)
    }
    for(let y=4;y<276;y+=52){
      rect(pen,'#0d1425',228,y,45,12)
      rect(pen,'#683a41',229,y+1,44,2)
      for(let x=232;x<270;x+=11)rect(pen,'#865148',x,y+4,3,3)
    }
    for(const x of [130,219,293]){
      const y=x===130?97:143
      line(pen,'#151527',x,0,x,y,2)
      rect(pen,ink,x-8,y,16,25)
      rect(pen,'#d65839',x-5,y+4,10,15)
      rect(pen,'#ffbf72',x-2,y+5,4,13)
      rect(pen,ink,x-8,y+11,16,2)
      glow(pen,x,y+10,31,'#ff79348c')
    }
    pen.restore()
  }
  // A cast bronze bell in horizontal bands. The crack glows from the mouth.
  pen.save();pen.translate(320,0)
  chain(pen,0,-5,0,10,7)
  rect(pen,'#201828',-15,49,30,27)
  rect(pen,'#9b5545',-12,57,24,5)
  rect(pen,'#411e2c',-5,148,10,45)
  poly(pen,'#44202e',[-10,182,0,173,10,182,8,194,0,200,-8,194])
  line(pen,'#f77e41',-9,184,0,198,2)
  for(let y=64;y<=166;y++){
    const w=Math.round(y<82?24+Math.sqrt(1-((y-82)/18)**2)*32:56+23*((y-82)/84)**3)
    rect(pen,'#181926',-w,y,w*2,1)
    rect(pen,'#543039',-w+4,y,w*2-8,1)
    rect(pen,'#785044',-w+7,y,w*.68,1)
    rect(pen,'#aa6244',-w+12,y,6,1)
    rect(pen,'#40303b',w*.43,y,w*.31,1)
    rect(pen,'#f69853',w-4,y,2,1)
  }
  for(const [y,w] of [[72,47],[84,58],[92,59],[138,68],[147,72],[159,80],[166,84]]){
    rect(pen,'#281e29',-w,y,w*2,6)
    rect(pen,'#ab5e3c',-w+2,y,w*2-4,2)
    rect(pen,'#ffc86f',-w+5,y,w*.6,1)
    rect(pen,'#f98a48',-w,y+4,w*2,1)
  }
  for(let i=-2;i<=2;i++){
    const x=i*22
    for(const side of [-1,1]){
      line(pen,'#cb7b48',x,103,x+side*8,117,2)
      line(pen,'#cb7b48',x+side*8,117,x,132,2)
    }
    rect(pen,'#211d2e',x-2,113,5,9)
  }
  for(const [x,y,X,Y] of [[-23,170,-16,150],[-16,150,-22,142],[-22,142,-7,131],[-7,131,-11,116],[-7,131,7,126]]){
    line(pen,ink,x,y,X,Y,5);line(pen,'#ffac59',x,y,X,Y,1)
  }
  glow(pen,-22,163,42,'#ff632b66')
  pen.restore()
  rect(pen,'#070d2445',0,0,640,276)
  masonry(pen,belfry.blocks[0])
  for(let x=0;x<640;x+=40){
    rect(pen,'#331d2a',x,303,34,45)
    for(let j=0;j<4;j++)rect(pen,'#a34532',x+4+j*7,313,3,24)
    glow(pen,x+17,334,35,'#f862174a')
  }
  return pen.canvas
}
export function embers(pen:Pen,time:number){
  for(let i=0;i<58;i++){
    const age=(time*(.19+i%4*.05)+i*.618)%1
    const x=i*133%640+Math.sin(i+age*6)*12
    rect(pen,i%3?'#ff8749ad':'#ffdb83',x,274-age*(56+i%7*22),1+i%2,2)
  }
}

export function brassSweep(pen:Pen,e:Enemy){
  if(e.phase==='warn'&&e.echo){
    const t=1-e.time/.52
    pen.save()
    pen.translate(e.x,e.y-29);pen.scale(e.face,1)
    for(let j=0;j<3;j++){
      const x=12+8*j,y=-9-7*Math.sin(t*Math.PI)+j*2
      line(pen,'#56d9bd',x-4,y+9,x+1,y-3,2)
      rect(pen,'#ffeb98',x,y-3,2,3)
    }
    pen.restore()
    return
  }
  if(e.phase==='warn'&&e.attack===1&&e.time>.29){
    const f=1-(e.time-.29)/.23
    pen.save()
    pen.translate(Math.round(e.x),Math.round(e.y))
    pen.globalAlpha=1-f
    for(const side of [-1,1]){
      const x=side*(12+f*28)
      poly(pen,'#ffb84d',[x,0,x-side*22,-2,x+side*6,-3,x+side*13,0])
      for(let k=0;k<5;k++){
        const u=x+side*(k*2-f*9)
        const y=-4*f*(1-f)*(7+k*3)
        line(pen,k%2?'#60ffcb':'#ffc774',u,y,u-side*4,y+3)
      }
    }
    pen.restore()
    return
  }
  if(e.phase!=='strike')return
  pen.save()
  pen.translate(Math.round(e.x),Math.round(e.y))
  pen.scale(e.face,1)
  if(e.attack===0){
    const phase=1-e.time/.48
    for(let j=0;j<9;j++){
      const dx=(j*13%17)-8,dy=-19-j*3
      const span=Math.min(.11,phase)*(.25+j*.07)
      const lift=392*span*(1-2*phase+span)
      line(pen,j%3?'#85ffcc91':'#ffcf7b',dx,dy,dx-Math.abs(e.speed)*span*.48,dy+lift)
    }
  }else{
    const t=1-e.time/.18
    const y=-33+27*Math.sin(t*1.85)
    const sweep=Math.sin(Math.PI*t)
    for(let layer=0;layer<4;layer++){
      const path:number[]=[],back:number[]=[]
      for(let i=0;i<=30;i++){
        const f=i/30
        const x=9+90*Math.sin(f*1.79)-layer*.65
        const v=y-(1-f)*23+Math.cos(f*4)*8
        const w=Math.sqrt(Math.sin(Math.PI*f))*(1-layer*.27)*(12+6*sweep)
        path.push(x,v)
        back.unshift(x-w*.44,v+w)
      }
      poly(pen,(e.echo?['#33b6aa86','#46cfbe','#acffdf','#ffffcf']:['#ff453494','#fa8426','#ffce4c','#fffde1'])[layer],path.concat(back))
    }
    glow(pen,90,y-3,31,'#ff893bb3')
    for(let i=0;i<18;i++){
      const u=(t+i*.618)%1
      const x=57+i*2+u*18,v=y-8+(i%5-2)*u*9
      line(pen,i%2?'#ff8739':'#fff5c7',x,v,x+6-u*4,v+(i%3-1)*2)
    }
  }
  pen.restore()
}

export function mantis(pen:Pen,e:Enemy,jolt=0,fall=0){
  const warn=e.phase==='warn',strike=e.phase==='strike',leap=e.attack===0
  const jump=strike&&leap,swipe=strike&&!leap
  const load=warn?1-e.time/(leap?.7:.52):0
  const land=warn&&!leap?Math.max(0,(e.time-.29)/.23):0
  const fold=jump?-4:warn&&leap?load*12:e.phase==='rest'?6*e.time:Math.sin(e.clock*5)*2+Math.sin(land*Math.PI)*8
  const teal='#50c6b0',dark='#165063',brass='#d38a46',rim='#ffda83'
  const y=Math.round(fold*(1-fall)+fall*11+jolt*2)-24
  if(e.hp>0)rect(pen,'#0c0b1c78',-33,e.home-e.y-2,66,3)
  for(let i=0;i<4;i++){
    const side=i%2?1:-1
    const stride=e.phase==='idle'?Math.sin(e.clock*10+i*Math.PI/2):0
    const knee=side*(24+fall*10-i*2+stride*4+Math.sin(land*Math.PI)*5)
    const tip=side*(jump?17:33-i*3)+stride*9
    const base=jump?-9-i*2:Math.min(0,stride*6)
    poly(pen,dark,[knee,y+7,knee+side*6,y-7,knee-side*5,y+3,-3,y+4])
    line(pen,rim,knee+side*6,y-7,knee-side*5,y+3)
    line(pen,swipe?'#fff7db':teal,knee,y+4,knee+side*4,y-4,2)
    for(const [color,w] of [[ink,6],[i<2?dark:teal,3]] as const){
      line(pen,color,-5,y+4,knee,y-3,w)
      line(pen,color,knee,y-3,tip,base-2,w-1)
    }
    rect(pen,ink,knee-3,y-6,7,7)
    rect(pen,brass,knee-2,y-5,5,5)
    rect(pen,rim,knee-2,y-5,4,1)
    rect(pen,dark,knee-1,y-4,2,2)
    line(pen,'#87dbc1',knee+side,y-1,tip+side,base-4)
    line(pen,rim,tip,base-3,tip+4,base-1,2)
  }
  pen.translate(0,y)
  const stroke=swipe?Math.sin(Math.PI*(1-e.time/.18)):0
  for(let k=0;k<2;k++){
    const x=-9-k*3,z=-16-k*7
    const tip=-32-k*11-load*7
    const high=jump?-55+k*8:-27+Math.sin(e.clock*9+k)*4-load*15-stroke*8
    poly(pen,'#35ebca55',[x,z,tip,high,tip+1,high+7,-14,-4])
    line(pen,'#78ddcc',x,z,tip,high)
    line(pen,brass,tip,high,tip+2,high+6,2)
  }
  const wing=jump?-39:warn?-19-load*18:-15+Math.sin(e.clock*6)*3
  const fan=jump?15:warn?7*load:Math.sin(e.clock*5)*2
  for(let i=0;i<3;i++){
    const x=-39+i*5,w=wing+(i-1)*fan+i*3
    poly(pen,ink,[0,-6,x-4,w-5,x-1,w+5,-12,4])
    poly(pen,i%2?dark:'#24717a',[-5,-7,x-2,w-3,x,w+3,-10,1])
    line(pen,i%2?brass:teal,x-2,w-3,-9,-6)
    line(pen,rim,x-3,w-3,x+4,w-2)
  }
  poly(pen,ink,[4,0,-19,6,-42,wing,-23,wing+2,-8,-11])
  poly(pen,dark,[0,-2,-18,3,-38,wing+2,-22,wing+5,-9,-9])
  line(pen,teal,-36,wing+3,-14,-6,2)
  for(let i=0;i<4;i++)line(pen,brass,-12-i*5,-4+i*(wing+4)/6,-15-i*4,1+i*(wing+4)/6,2)
  poly(pen,ink,[-16,0,-4,-12,6,-21,14,-13,6,8,-7,12])
  poly(pen,dark,[-13,0,4,-15,9,-11,4,6,-5,9])
  for(let i=0;i<3;i++)line(pen,teal,-7,-3+4*i,3,-9+4*i,2)
  const eye=warn||strike?'#ff3446':'#ff9841'
  for(const side of [-1,1]){
    const reach=swipe?46+stroke*5+side*4:warn&&!leap?16+side*9:jump?18+side*6:27+side*7
    const top=(swipe?-9+stroke*11:warn?-24-load*5+side*5:-12+side*4+Math.sin(e.clock*5))*(1-fall)-jolt*(5+side*2)+fall*2
    const end=swipe?reach+42:reach+(jump?14:warn?16:7)
    const low=(swipe?-6+19*Math.sin((1-e.time/.18)*1.83):jump?24:warn?-6+side*6:19-fold)*(1-fall)+fall*10
    line(pen,ink,5,-9,reach,top,8)
    line(pen,side<0?dark:brass,5,-9,reach,top,4)
    rect(pen,rim,reach-2,top-2,5,5)
    line(pen,'#fff0a2',reach-1,top-2,reach+6,top-2,1)
    poly(pen,ink,[reach-3,top,reach+9,top-3,end+3,low-8,end-10,low+2,reach+2,top+10])
    poly(pen,side<0?dark:brass,[reach,top,reach+7,top-1,end+1,low-8,end-9,low,reach+4,top+9])
    line(pen,side<0?teal:rim,reach+6,top,end+1,low-8,2)
    line(pen,warn?eye:'#fff3bc',end+1,low-8,end-9,low,2)
  }
  poly(pen,ink,[-10,0,-1,-9,4,-4,-1,4])
  poly(pen,brass,[-8,0,-1,-7,2,-4,-1,2])
  rect(pen,rim,-4,-4,3,3)
  for(let k=0;k<3;k++){
    const x=-8+k*4,v=-11-k*2+Math.sin(e.clock*7+k)
    line(pen,dark,x,v,x+6,v+3,3)
    line(pen,load>.6?'#fff5a8':rim,x,v,x+5,v+2)
  }
  pen.translate(9+fold*.45+stroke*4,-17+stroke*4)
  for(const side of [-1,1]){
    const x=side*17+Math.sin(e.clock*6)*3
    line(pen,brass,side*4,-6,x,-21,2)
    rect(pen,rim,x-1,-23,3,3)
  }
  poly(pen,ink,[-15,-12,0,-9,15,-12,13,1,2,12,-3,12,-13,1])
  poly(pen,teal,[-12,-9,0,-6,12,-9,10,0,0,9,-10,0])
  poly(pen,dark,[-6,0,0,-13,6,0,0,8])
  line(pen,rim,0,-12,0,-1,2)
  for(const side of [-1,1]){
    line(pen,ink,side*10,-4,side*5,1,6)
    line(pen,eye,side*10,-4,side*5,1,3)
    rect(pen,'#fff7c9',side*9-1,-4,2,2)
    line(pen,rim,side*5,5,side*3,10,2)
  }
  line(pen,'#dd9a46',-12,-9,-4,-6)
  line(pen,'#ffe09b',12,-9,4,-6)
  line(pen,'#fff3cc',-1,-9,-1,-3)
  glow(pen,0,-2,19,warn?'#ff4436a8':'#ff8c393d')
}


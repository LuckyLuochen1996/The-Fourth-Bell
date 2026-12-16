import {detail,borough,paving,lantern} from './filigree'
import {vaultSky,canopy,trim} from './night'
import {architecture,eclipse,pumpHall,weathered} from './district'
import type { Area, Block } from './maps'
import {canvas,glow,ink,line,mint,poly,rect,red,seed,text,wire,type Pen} from './pixels'
export * from './pixels'
export function skyline(area:Area){return vaultSky(area)}
export function towerBlock(pen:Pen,x:number,y:number,width:number,accent:string){
  const rand=seed(Math.floor(x+width))
  rect(pen,'#09162a',x,y,width,360-y)
  rect(pen,'#122d43',x+6,y+5,width-12,341-y)
  for(let row=y+11;row<336;row+=23){
    rect(pen,'#061326',x+2,row-4,width-4,4)
    for(let col=x+10;col<x+width-12;col+=12){
      rect(pen,'#0a182c',col,row,10,15)
      if(rand()>.5){
        const color=rand()>.55?accent:'#296982'
        rect(pen,color,col+1,row+1,7,11)
        rect(pen,'#0d2037',col+1,row+3,7,1)
        glow(pen,col+3,row+6,18,color+'30')
      }
    }
  }
  rect(pen,'#080f22',x-6,y-4,width+12,5)
  rect(pen,'#48768a',x-6,y-5,width+12,1)
  for(let index=0;index<3;index++)rect(pen,'#09162a',x+rand()*width,y-rand()*24,3,24)
}
export function sign(pen:Pen,x:number,y:number,label:string,accent:string){
  const height=label.length*25+10
  rect(pen,ink,x-6,y-3,40,height+8)
  rect(pen,'#244456',x-4,y-1,36,height+4)
  rect(pen,'#0b1728',x-2,y,32,height+2)
  pen.strokeStyle=accent;pen.strokeRect(x+.5,y+2.5,27,height-4)
  for(let index=0;index<label.length;index++){
    glow(pen,x+14,y+18+25*index,38,accent+'48')
    text(pen,label[index],x+14,y+17+25*index,20,accent,'center',900)
  }
}
function shop(pen:Pen,x:number,y:number){
  rect(pen,'#0a172a',x,y-145,181,145)
  rect(pen,'#294558',x,y-142,177,35)
  for(let col=0;col<4;col++){
    rect(pen,'#0e2237',x+col*43+3,y-135,38,21)
    for(let slat=0;slat<5;slat++)rect(pen,'#284256',x+col*43+5,y-133+4*slat,34,2)
  }
  rect(pen,'#ff6b47',x-5,y-111,191,25)
  rect(pen,'#282139',x-3,y-109,187,21)
  text(pen,'汐 灯 便 利 店',x+88,y-98,15,'#ffe9b3','center',900)
  for(let col=0;col<5;col++){
    const start=x+col*34+6
    rect(pen,'#a25438',start,y-79,31,70)
    rect(pen,'#ffc070',start+2,y-76,27,57)
    for(let shelf=0;shelf<3;shelf++){
      const row=y-21-shelf*13
      rect(pen,'#7b3f36',start,row,30,3)
      for(let item=0;item<5;item++)rect(pen,(item+shelf+col)%2?'#d97042':'#e69550',start+item*5+3,row-8+item%4,4,8-item%4)
    }
    rect(pen,'#613733',start+13,y-76,2,61)
  }
  rect(pen,'#121d2e',x+50,y-80,48,80)
  rect(pen,'#3b3942',x+54,y-72,40,49)
  for(let col=0;col<16;col++){
    const start=x-4+col*12
    rect(pen,col%2?'#8d3032':'#f16643',start,y-84,12,14)
    rect(pen,col%2?'#c05139':'#ff9260',start,y-84,12,3)
    rect(pen,'#421f27',start,y-70,12,3)
  }
  for(let i=0;i<13;i++){
    const a=x+5+i*13
    rect(pen,'#ea6749',a,y-69,8,2)
    rect(pen,'#ffde85',a,y-67,7,1)
    if(i%3===0)glow(pen,a,y-61,26,'#ff813547')
  }
  rect(pen,'#ed9561',x+55,y-67,38,2)
  for(const a of [58,76]){
    rect(pen,'#10213a',x+a,y-63,15,56)
    rect(pen,'#407183',x+a+1,y-61,13,37)
    rect(pen,'#7aabaf',x+a+2,y-60,3,32)
    rect(pen,'#ecb474',x+a+3,y-42,9,6)
    rect(pen,'#c55139',x+a+4,y-40,7,2)
  }
  glow(pen,x+125,y-65,104,'#ff842947')
  sign(pen,x+154,y-162,'汐灯','#ff775e')
}
function lamp(pen:Pen,x:number,y:number){
  rect(pen,ink,x-3,y-123,6,123);rect(pen,'#427185',x-2,y-123,1,123)
  rect(pen,ink,x-6,y-21,12,21);rect(pen,ink,x-30,y-124,34,4)
  line(pen,ink,x,y-101,x-21,y-122,2)
  rect(pen,ink,x-40,y-121,24,5);rect(pen,'#fff3bc',x-38,y-116,20,3)
  poly(pen,'#ffcf6f18',[x-38,y-113,x-18,y-113,x+11,y,x-89,y])
  glow(pen,x-29,y-114,48,'#ffab4799')
  glow(pen,x-32,y-7,64,'#ffba5033')
}
export function masonry(pen:Pen,block:Block){
  const {left,right,top,ledge}=block,width=right-left
  const rand=seed(left+65)
  rect(pen,'#081022',left,top,width,ledge?12:370-top)
  if(!ledge){
    for(let row=top+9;row<361;row+=11){
      for(let col=left;col<right-3;col+=22){
        rect(pen,rand()>.4?'#112035':'#10253b',col,row,Math.min(21,right-col),10)
        rect(pen,'#254052',col+2,row,Math.min(8,right-col-2),1)
      }
    }
    for(let col=left+10;col<right-22;col+=84){
      rect(pen,'#080f20',col,top+19,25,50)
      for(let bar=0;bar<5;bar++)rect(pen,'#162a40',col+4+bar*4,top+20,2,46)
    }
    for(const edge of [left,right-7]){
      rect(pen,'#25384a',edge,top,7,360-top)
      for(let row=top+6;row<360;row+=16)rect(pen,'#121727',edge,row,7,2)
    }
    const shade=pen.createLinearGradient(0,top,0,top+74)
    shade.addColorStop(0,'#090f2200');shade.addColorStop(1,'#04091af7')
    pen.fillStyle=shade;pen.fillRect(left,top,width,367-top)
  }
  rect(pen,'#050d1f',left-1,top-1,width+2,ledge?15:10)
  rect(pen,ledge?'#088986':'#89573c',left,top,width,7)
  rect(pen,ledge?'#72ffdf':'#ffc481',left,top,width,3)
  rect(pen,ledge?'#e0fff5':'#fff4cd',left,top,width,1)
  if(ledge){
    for(let col=left+9;col<right;col+=19)glow(pen,col,top+1,16,'#21ffe038')
    for(const end of [left,right-5]){
      rect(pen,'#061629',end,top+2,5,10)
      rect(pen,'#7bffe2',end+1,top+2,3,7)
    }
    const center=(left+right)/2
    for(const offset of [-3,2]){
      line(pen,'#a4ffe7',center+offset-2,top+8,center+offset,top+10)
      line(pen,'#a4ffe7',center+offset,top+10,center+offset+2,top+8)
    }
  }else{
    for(const end of [left,right-4]){
      rect(pen,'#ffb962',end,top+2,4,11)
      rect(pen,'#21172b',end,top+7,4,2)
    }
  }
  for(let col=left+4;col<right-14;col+=15){
    rect(pen,ledge?'#48cfb9':rand()>.75?'#edae68':'#b07b53',col,top+4,12,2)
    rect(pen,'#121f32',col+12,top+2,2,5)
    if(rand()>.5)rect(pen,'#ffffee',col+2,top,8,1)
  }
  if(ledge)for(let col=left+8;col<right-8;col+=13){
    if(Math.abs(col-(left+right)/2)>10)line(pen,'#235066',col,top+7,col+5,top+10,2)
  }
}
function district(pen:Pen,area:Area){
  if(area==='street'){
    towerBlock(pen,2230,66,153,'#b87657')
    sign(pen,2293,86,'夜行站','#ff9171')
    for(let index=0;index<2;index++){
      const begin=1615+index*355
      wire(pen,begin,96,begin+355,96,42,'#1c2032')
      for(let bulb=0;bulb<11;bulb++){
        const fraction=(bulb+.5)/11
        const x=begin+355*fraction,y=96+168*fraction*(1-fraction)
        rect(pen,ink,x-2,y,5,5)
        rect(pen,'#e77147',x-4,y+5,9,10)
        rect(pen,'#ffca78',x-2,y+6,5,8)
        glow(pen,x,y+8,18,'#ff853e76')
      }
    }
  }else if(area==='roof'){
    for(const x of [1470,2020,2560]){
      for(const side of [-1,1]){
        line(pen,'#20243e',x+side*8,63,x+side*61,302,5)
        line(pen,'#795574',x+side*10,66,x+side*63,302,1)
      }
      for(let level=0;level<6;level++){
        const y=71+level*38,span=10+level*8
        line(pen,'#272845',x-span,y,x+span+8,y+38,3)
        line(pen,'#272845',x+span,y,x-span-8,y+38,3)
      }
      rect(pen,'#282640',x-52,71,104,6)
      rect(pen,'#282640',x-39,59,78,5)
      rect(pen,'#292239',x-2,43,4,23)
      rect(pen,'#ff695f',x-2,40,4,4)
      glow(pen,x,42,21,'#ff55349b')
      for(const y of [63,75,80])wire(pen,x,y,x+540,y,52,'#252442')
    }
    sign(pen,2390,63,'北线','#c79bff')
  }else if(area==='drain'){
    for(let x=1600;x<3000;x+=360){
      rect(pen,'#142f39',x-33,118,66,184)
      rect(pen,'#315e63',x-27,118,24,184)
      rect(pen,'#0b1d29',x-40,146,80,9)
      rect(pen,'#0b1d29',x-40,254,80,9)
      for(const radius of [52,44,36,12]){
        pen.beginPath();pen.arc(x,199,radius,0,Math.PI*2)
        pen.fillStyle=radius===52?'#0d222e':radius===44?'#47736b':radius===36?'#0a212c':'#3d7773'
        pen.fill()
      }
      for(let blade=0;blade<8;blade++){
        const angle=blade*Math.PI/4
        line(pen,'#325957',x+Math.cos(angle)*10,199+Math.sin(angle)*10,x+Math.cos(angle+.35)*32,199+Math.sin(angle+.35)*32,8)
      }
      glow(pen,x,199,56,'#21ffb52b')
    }
    sign(pen,2587,70,'泵房','#81d9c1')
  }
}
export function streetArt(area:Area,blocks:Block[],width:number,spikes:number[][]){
  const pen=detail.on?canvas(width*2,720):canvas(width)
  if(detail.on)pen.scale(2,2)
  const rand=seed(77)
  const span=area==='street'?281:area==='roof'?348:218
  for(let col=0;col<width&&area!=='tower';col+=span){
    const top=area==='roof'?263:198
    if(!detail.on&&area!=='drain')towerBlock(pen,col,top+Math.round(rand()*30),80,'#a95444')
    wire(pen,col-13,43,col+span-13,43,22)
    wire(pen,col-13,41,col+span-13,41,28)
    rect(pen,'#0a1b2c',col-14,24,4,268)
    rect(pen,ink,col-23,44,23,5)
    if(area==='drain'){
      rect(pen,'#142638',col,101,219,24);rect(pen,'#356074',col,104,219,6)
      rect(pen,'#082133',col,99,10,29)
      rect(pen,mint,col+64,125,38,2)
      glow(pen,col+83,126,61,'#35ffca44')
    }
  }
  if(detail.on)borough(pen,area,width)
  else{
  district(pen,area)
  architecture(pen,area,width)
  if(area==='street'){shop(pen,-3,276);shop(pen,1188,276)}}
  for(const block of blocks){
    if(!block.ledge && block.right-block.left>166){
      for(let col=block.left+2;col<block.right;col+=22){
        rect(pen,'#081729',col,block.top-27,3,27)
        rect(pen,'#142a3d',col,block.top-26,Math.min(22,block.right-col),2)
        rect(pen,'#152a3b',col,block.top-18,Math.min(22,block.right-col),1)
      }
      if(area!=='tower'&&area!=='drain'){lamp(pen,block.right-30,block.top);if(detail.on)lantern(pen,block.right-58,block.top-107,32)}
    }
  }
  canopy(pen,area,width)
  const haze=pen.createLinearGradient(0,86,0,315)
  haze.addColorStop(0,'#0e173000')
  haze.addColorStop(.4,detail.on&&area==='drain'?'#07192988':'#0a19384c')
  haze.addColorStop(1,'#050f2ab0')
  pen.fillStyle=haze;pen.fillRect(0,86,width,274)
  if(detail.on)paving(pen,blocks,area)
  else{for(const block of blocks)masonry(pen,block)
  weathered(pen,blocks,area);trim(pen,area,blocks)}
  spikeArt(pen,spikes)
  return pen.canvas
}
export function spikeArt(pen:Pen,spikes:number[][]){
  for(const [left,right,y] of spikes){
    glow(pen,(left+right)/2,y,36,'#ff355f55')
    rect(pen,ink,left-2,y-2,right-left+4,8)
    rect(pen,'#351d35',left,y+2,right-left,6)
    rect(pen,'#a94d55',left,y+2,right-left,1)
    const n=Math.round((right-left)/8),span=(right-left)/n
    for(let i=0;i<n;i++){
      const col=left+i*span,h=y-11-i%3
      poly(pen,'#ba3056',[col,y,col+4,h-1,col+span,y])
      poly(pen,'#ff6956',[col,y,col+4,h,col+5,y-1])
      line(pen,'#ffe5b4',col+1,y-2,col+4,h,1)
      poly(pen,'#7b1c42',[col+4,h,col+span,y,col+4,y])
      rect(pen,'#ff934d',col+1,y+4,4,1)
      rect(pen,'#171a32',col+6,y+3,2,5)
    }
    rect(pen,red,left,y,right-left,2)
  }
}


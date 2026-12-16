import {gift,reward} from './grove'
import {canvas,glow,ink,line,poly,rect,seed,type Pen} from './pixels'
import {pickup,type Trait} from './traits'
import type {Run,Enemy} from './run'
import {flame} from './combustion'

export const hues:Record<Trait,string>={
  life:'#ff8796',might:'#ffdf84',gun:'#ff8e57',blade:'#72ecff',eye:'#ca92ff',ember:'#ff994d',force:'#ffe18b',mag:'#8cdbff',vigor:'#ff8796',guard:'#81dbff',repair:'#97ffc3',
  vault:'#90bfff',tide:'#69fff6',moon:'#ffe2a1',weave:'#ffa084',slide:'#75f6ca',counter:'#91ddff',surge:'#d9a2ff'
}
const cache=new Map<Trait,HTMLCanvasElement>()
function emblem(key:Trait){
  const old=cache.get(key)
  if(old)return old
  const p=canvas(36,36),c=hues[key],white='#fff8d4',dark='#1b3752'
  p.translate(18,18)
  const bar=(x:number,y:number,u:number,v:number,w=2,color=c)=>line(p,color,x,y,u,v,w)
  const diamond=(x:number,y:number,w:number,h:number,color:string)=>poly(p,color,[x-w,y,x,y-h,x+w,y,x,y+h])
  const sword=()=>{
    poly(p,ink,[-12,12,-6,3,6,-11,14,-14,11,-5,-4,7])
    poly(p,c,[-7,4,6,-10,13,-13,10,-6,-4,6])
    poly(p,white,[-5,6,12,-12,10,-6,-4,6])
    bar(-12,12,-5,5,4,'#a85835');bar(-9,1,-1,9,3,'#ffc068')
    bar(-9,0,-1,8,1,white);diamond(-5,5,2,2,'#fff7c0')
  }
  if(key==='ember'){
    poly(p,'#bc3242',[-9,10,-13,2,-11,-6,-7,-2,-6,-9,0,-16,2,-8,6,-5,9,-8,12,1,10,8,3,14,-4,13])
    poly(p,'#ff742d',[-9,7,-8,-2,-6,1,0,-12,3,-2,7,0,9,-3,8,7,3,13,-4,12])
    poly(p,'#ffe25d',[-6,8,-3,0,0,3,3,-5,6,6,2,12,-3,12])
    diamond(0,8,3,5,white);diamond(-12,-11,1,3,c);diamond(7,-12,1,2,white)
  }else if(key==='life'||key==='vigor'||key==='repair'){
    poly(p,key==='vigor'?'#ad345c':'#27807f',[-14,0,-14,-7,-9,-12,-4,-12,0,-8,5,-12,10,-12,14,-8,14,0,0,14])
    poly(p,c,[-12,0,-12,-7,-8,-10,-4,-10,0,-6,6,-10,11,-8,12,-4,6,3,0,9])
    bar(-10,-6,-6,-9,2,white)
    if(key==='repair'){bar(-6,0,6,0,4,white);bar(0,-6,0,6,4,white)}
    else{bar(-12,1,-5,1,2,white);bar(-5,1,-2,-5,2,white);bar(-2,-5,1,5,2,white);bar(1,5,5,0,2,white);bar(5,0,12,0,2,white)}
  }else if(key==='gun'||key==='mag'){
    p.rotate(.28)
    for(const x of [-8,0,8]){
      rect(p,dark,x-4,-7,8,20)
      poly(p,'#ffad56',[x-3,-6,x-2,-11,x,-14,x+3,-9,x+3,-6])
      rect(p,c,x-3,-5,6,14);rect(p,'#377ab4',x,-5,3,14)
      rect(p,white,x-2,-5,1,12);rect(p,c,x-3,10,6,2)
    }
  }else if(key==='guard'||key==='counter'){
    poly(p,c,[0,-15,13,-10,11,5,0,15,-11,5,-13,-10])
    poly(p,dark,[0,-12,10,-8,8,4,0,11,-8,4,-10,-8])
    diamond(0,-1,5,9,c);diamond(0,-3,2,5,white)
    if(key==='counter')bar(-12,11,12,-12,3,white)
  }else if(key==='eye'||key==='moon'){
    p.fillStyle=c;p.beginPath();p.arc(0,0,14,0,7);p.fill()
    p.globalCompositeOperation='destination-out';p.beginPath();p.arc(5,-5,12,0,7);p.fill()
    p.globalCompositeOperation='source-over';diamond(6,-4,3,7,white);diamond(6,-4,6,2,white)
  }else if(key==='slide'||key==='vault'){
    if(key==='vault')p.rotate(-Math.PI/2)
    for(let i=0;i<3;i++){
      const x=-15+i*9
      poly(p,i===2?white:c,[x,-11,x+11,0,x,11,x+4,0])
    }
  }else if(key==='surge'){
    poly(p,c,[0,-14,11,-14,2,-3,11,-3,-8,15,-3,3,-11,3])
    bar(-4,1,3,-10,2,white);bar(7,4,1,11,1,white)
  }else{
    if(key==='weave'){p.save();p.scale(-1,1);sword();p.restore()}
    sword()
    if(key==='force')for(let i=0;i<3;i++)bar(-13+i*4,-1-i*4,-15+i*4,-6-i*4,2)
    if(key==='tide'){bar(-14,-1,-7,-5);bar(2,11,13,4);diamond(8,8,2,5,white)}
  }
  cache.set(key,p.canvas)
  return p.canvas
}

// Cards and world pickups share the very same silhouettes.
export function cardArt(key:Trait){
  const p=canvas(160,60),c=hues[key],rand=seed(947+key.charCodeAt(1))
  rect(p,'#09172b',0,0,160,60)
  glow(p,80,34,86,c+'55')
  for(let i=0;i<42;i++){
    const x=rand()*160,y=rand()*50
    rect(p,c+'ac',x,y,1,1)
    if(i%4===0)rect(p,c+'42',x,y,1,4)
  }
  for(const side of [-1,1]){
    p.save();p.translate(side===1?0:160,0);p.scale(side,1)
    for(let x=0;x<65;){
      const width=5+Math.floor(rand()*11),y=12+rand()*20+x*.35
      rect(p,'#09172b',x,y,width,60-y)
      rect(p,c+'60',x,y,width,1)
      if(rand()>.45)line(p,'#08162a',x+3,y,x+3,y-11)
      for(let i=2;i<width;i+=4)for(let j=y+4;j<57;j+=5)if(rand()>.6)rect(p,rand()>.5?c+'a0':'#e8a264bb',x+i,j,2,2)
      x+=width
    }
    line(p,c+'55',0,52,50,52)
    for(let i=0;i<15;i++)rect(p,c+'54',rand()*52,53+rand()*6,rand()*8,1)
    p.restore()
  }
  glow(p,80,30,31,c+'88')
  for(const side of [-1,1]){
    line(p,c,80,3,80+side*27,30)
    line(p,c+'97',80,57,80+side*27,30)
    line(p,c+'be',80+side*31,30,80+side*41,30)
    rect(p,'#f9ffdc',79+side*27,29,3,3)
  }
  if(!gift(p,key,80,30,41,0))p.drawImage(emblem(key),62,12)
  p.canvas.className='relic-art'
  return p.canvas
}

export function finds(p:Pen,g:Run){
  const t=g.time
  for(const {key,x,y} of g.relics){
    if(g.upgrades.includes(key)||Math.abs(x-g.camera-320)>360)continue
    const lift=Math.max(0,Math.min(1,(52-Math.abs(g.player.x-x))/29,(64-Math.abs(g.player.y-y))/38))
    const c=hues[key],h=y-24+Math.round(2*Math.sin(t*3+x)-lift*25)
    glow(p,x,h,24,c+'ac')
    rect(p,ink,x-11,y-5,22,6);rect(p,'#456580',x-9,y-5,18,2)
    rect(p,c,x-4,y-5,8,2)
    for(let i=0;i<7;i++){
      const f=(t*.67+i*.31)%1
      rect(p,c,x+Math.sin(i*8+f*2)*11,y-5-f*33,1,2)
    }
    if(!gift(p,key,x,h,25,t))p.drawImage(emblem(key),x-10,h-10,20,20)
    if(pickup[key]==='crouch'&&lift>.65){
      const v=h+14+Math.round(Math.sin(t*5))
      line(p,c,x-4,v,x,v+3,2)
      line(p,c,x,v+3,x+4,v,2)
    }
  }
}
export function acquisition(p:Pen,g:Run){
  if(!g.gained)return
  const {key,at}=g.gained,u=(g.time-at)/.72
  if(u<0||u>=1)return
  const c=hues[key],a=g.player
  reward(p,key,a.x,a.y,u,c)
  p.save();p.translate(Math.round(a.x),Math.round(a.y))
  p.globalAlpha=(1-u)**2
  glow(p,0,-17,38,c+'da')
  if(key==='ember'){
    for(let i=0;i<5;i++)flame(p,(i-2)*7,-3,15,15+14*Math.sin(u*6+i)**2,u+i*.19)
  }else if(key==='vigor'){
    for(const d of [-1,1]){
      const y=-11-u*32+(d>0?7:0)
      rect(p,c,d*17-4,y,9,3);rect(p,'#fff2c8',d*17-1,y-3,3,9)
    }
  }else if(key==='mag'){
    for(let i=0;i<4;i++)rect(p,c,14-i*5,-13-u*29-i*3,3,8)
  }else{
    for(const d of [-1,1])line(p,c,d*22,-4-u*28,-d*22,-34+u*12,2)
  }
  for(let i=0;i<18;i++){
    const f=(u*1.3+i*.07)%1
    const x=Math.cos(i*2.4+f*2)*(11+f*15)
    rect(p,i%3?c:'#fffee0',x,-4-f*50,2,3+i%4)
  }
  p.restore()
}
// Bound the cache to one 40-frame cycle; reuse it across enemy sizes.
const embers:HTMLCanvasElement[]=[]
function burnSprite(t:number){
  const index=Math.floor(t*40)%40
  if(embers[index])return embers[index]
  const p=canvas(36,36)
  glow(p,18,18,15,'#ff68249e')
  for(let i=0;i<3;i++)flame(p,18+(i-1)*6,22,11,11+6*(i%2),index/40+i*.28)
  return embers[index]=p.canvas
}
export function burning(p:Pen,e:Enemy,t:number){
  if(!e.burn||e.hp<=0)return
  const size=e.kind==='wolf'?2:e.kind==='mantis'?1.4:1
  const fade=Math.min(1,((e.burn.ticks-1)*48+e.burn.next)/24)
  p.save();p.globalAlpha=fade
  const x=e.x-e.face*size*6,y=e.y-(e.kind==='eye'?1:6)
  p.drawImage(burnSprite(t*1.4),Math.round(x-18*size),Math.round(y-22*size),Math.round(size*36),Math.round(size*36))
  for(let i=0;i<6;i++){
    const f=(t*1.7+i*.31)%1
    rect(p,i%2?'#ff9936':'#fff58c',x+Math.sin(i+f*7)*9*size,y-f*24*size,1,2)
  }
  p.restore()
}

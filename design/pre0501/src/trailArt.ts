import {canvas,glow,ink,line,masonry,mint,poly,rect,seed,sign,spikeArt,text,towerBlock,wire,type Pen} from './art'
import type {Run} from './run'
import type {Area,MapData} from './maps'

function market(p:Pen,width:number){
  const rng=seed(197)
  for(let x=-45;x<width;x+=112){
    const y=101+rng()*67
    towerBlock(p,x,y,104,'#c06646')
    const base=177+rng()*45
    rect(p,'#192136',x,base,112,124)
    for(let col=0;col<6;col++){
      rect(p,'#422934',x+col*18,base+9,16,71)
      rect(p,col%2?'#b65839':'#793233',x+col*18+1,base+12,13,32)
      for(let i=1;i<4;i++)rect(p,ink,x+col*18,base+12+8*i,16,2)
      rect(p,ink,x+col*18+7,base+10,2,43)
    }
    for(let i=0;i<5;i++){
      const w=4*i
      rect(p,i%2?'#342c40':'#744449',x+7-w,base-22+i*5,98+2*w,6)
      rect(p,'#986255',x+7-w,base-22+i*5,98+2*w,1)
    }
    for(const side of [-1,1]){
      const u=x+56+side*52
      poly(p,'#73454b',[u,base-8,u+side*23,base-16,u+side*17,base-4,u,base])
    }
  }
  sign(p,248,100,'灯市','#ff9c62')
  sign(p,777,92,'夜行','#f59370')
  for(let i=0;i<5;i++){
    const x=i*234-24
    wire(p,x,35,x+234,37,37)
    for(let j=0;j<5;j++){
      const u=x+24+j*46,v=40+Math.sin((u-x)/234*Math.PI)*31
      rect(p,ink,u,v-7,1,13)
      rect(p,'#502133',u-7,v+4,15,18)
      rect(p,'#ec6040',u-6,v+6,13,13)
      rect(p,'#ffad55',u-3,v+6,7,13)
      for(const s of [5,10,16,19])rect(p,'#952f39',u-6,v+s,13,1)
      rect(p,'#d65932',u,v+22,2,6)
      glow(p,u,v+12,22,'#ff772876')
    }
  }
}
function viaduct(p:Pen,width:number){
  for(let x=0;x<width;x+=132)towerBlock(p,x,206+(x%67),102,'#80527f')
  for(let x=-110;x<width;x+=350){
    for(const off of [0,7])wire(p,x,16+off,x+350,16+off,85,'#392950')
    for(let i=0;i<7;i++){
      const u=i/7
      rect(p,'#312843',x+350*u,23+340*u*(1-u),2,188-340*u*(1-u))
    }
    for(const s of [-1,1]){
      const u=x+s*16
      rect(p,'#151f39',u-6,12,13,277)
      rect(p,'#4b405d',u-4,17,3,220)
      rect(p,'#ff9a72',u-2,8,4,4)
      glow(p,u,10,22,'#ff687e8a')
    }
    for(let i=0;i<7;i++){
      line(p,'#30293e',x-16,24+31*i,x+16,55+31*i,4)
      line(p,'#30293e',x+16,24+31*i,x-16,55+31*i,4)
    }
  }
  rect(p,'#151b32',0,210,width,24)
  for(let x=0;x<width;x+=26)line(p,'#413757',x,211,x+22,233,4)
  for(let i=0;i<2;i++){
    const x=416+i*434,y=75+i*9
    rect(p,'#212239',x-3,y-32,6,34)
    rect(p,'#141d36',x-40,y,80,39)
    rect(p,'#9e594e',x-37,y+2,74,33)
    for(let j=0;j<4;j++){
      rect(p,'#19233d',x-33+j*17,y+5,14,17)
      rect(p,'#d28c6d',x-31+j*17,y+7,10,9)
    }
    rect(p,'#edb679',x-37,y+26,74,2)
  }
  wire(p,0,31,width,47,20)
}
function sluice(p:Pen,width:number){
  rect(p,'#081d2b',0,0,width,360)
  for(let i=0;i<width;i+=157){
    rect(p,'#113a44',i+6,0,136,276)
    for(let x=0;x<6;x++)rect(p,'#0c2c39',i+14+x*21,0,17,275)
    for(let y=0;y<260;y+=36)rect(p,'#102335',i+4,y,142,4)
    rect(p,'#284956',i,0,6,267)
    rect(p,'#46d7ad',i+43,42,60,3)
    glow(p,i+73,44,74,'#38efbd54')
    poly(p,'#6cffd810',[i+43,45,i+103,45,i+137,210,i+8,210])
  }
  for(const x of [120,450,790,978]){
    rect(p,'#0b1627',x-24,0,48,254)
    rect(p,'#345361',x-21,0,42,254)
    rect(p,'#55807c',x-15,0,7,254)
    for(let y=34;y<240;y+=79){
      rect(p,'#091d30',x-28,y,56,13)
      rect(p,'#8f6451',x-25,y+2,50,8)
      for(let i=0;i<5;i++)rect(p,'#efbc73',x-21+i*10,y+3,3,3)
    }
  }
  for(const x of [248,632,910]){
    for(let i=0;i<4;i++){
      p.fillStyle=['#071826','#456268','#172c3a','#061a29'][i]
      p.beginPath();p.arc(x,137,61-i*4,0,Math.PI*2);p.fill()
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      rect(p,'#ac9a76',x+Math.cos(a)*55-1,136+Math.sin(a)*55,3,3)
      line(p,'#204452',x,137,x+Math.cos(a)*46,137+Math.sin(a)*46,4)
    }
    glow(p,x,137,54,'#26c7b670')
  }
  sign(p,404,96,'回流','#69dcc9')
  rect(p,'#12646a',0,306,width,54)
  for(let i=0;i<width;i+=9)rect(p,'#67cbba',i,307+i%7,7,1)
}
export function gallery(area:Area,m:MapData){
  const p=canvas(m.width)
  if(area==='street')market(p,m.width)
  if(area==='roof')viaduct(p,m.width)
  if(area==='drain')sluice(p,m.width)
  const mist=p.createLinearGradient(0,0,0,320)
  mist.addColorStop(0,'#0a173013');mist.addColorStop(.6,'#07122c66');mist.addColorStop(1,'#060e25bf')
  p.fillStyle=mist;p.fillRect(0,0,m.width,360)
  for(const b of m.blocks){
    if(b.ledge){
      for(const u of [b.left+9,b.right-9]){
        rect(p,'#0c1628',u,0,2,b.top)
        for(let j=b.top-16;j>0;j-=24)rect(p,'#456076',u-1,j,4,3)
      }
    }
  }
  for(const b of m.blocks)masonry(p,b)
  spikeArt(p,m.spikes)
  return p.canvas
}
function panel(p:Pen,g:Run,x:number,y:number,color:string,open:boolean){
  if(Math.abs(x-g.camera-320)>360)return
  const distance=Math.hypot(g.player.x-x,g.player.y-y)
  const reveal=open?1:Math.max(0,1-distance/104)
  const spread=Math.round(9*reveal)
  p.save();p.translate(x,y)
  rect(p,ink,-17,-37,34,37)
  rect(p,'#183248',-14,-34,28,34)
  rect(p,'#071422',-12,-30,24,30)
  for(const s of [-1,1]){
    const left=s<0?-13-spread:1+spread
    rect(p,'#294454',left,-30,12,30)
    for(let i=0;i<5;i++)rect(p,'#112336',left,-27+i*5,12,3)
    rect(p,color,s*(15+spread),-34,1,28)
  }
  rect(p,ink,-21,-39,42,6)
  rect(p,'#638592',-19,-38,38,2)
  const rise=2*Math.sin(g.time*4)
  glow(p,0,-26,12+reveal*16,color+'78')
  poly(p,color,[0,-32+rise,4,-27+rise,0,-22+rise,-4,-27+rise])
  if(reveal>.52)for(let i=0;i<5;i++){
    const u=(i*.2+g.time*.67)%1
    rect(p,color,Math.sin(i*3+g.time)*8,-3-u*28,1,2)
  }
  p.restore()
}
export function trailArt(p:Pen,g:Run){
  const d=g.detour
  if(!d||g.inVault||g.inBelfry)return
  if(!g.inDetour){
    const tint=g.shortcut?mint:d.hue
    if(g.area==='drain'&&Math.abs(d.entry.x-g.camera-320)<392){
      const lit=g.entryVisible
      for(const s of [-1,1]){
        const u=d.entry.x+s*31
        rect(p,'#0a1929',u-2,55,5,164)
        rect(p,lit?'#418580':'#33404a',u,55,1,164)
        for(let i=0;i<8;i++)rect(p,lit?mint:'#6a5148',u-1,61+i*21,3,2)
        if(lit)rect(p,'#caffcc',u-1,207-(g.time*52)%148,3,5)
      }
    }
    if(g.entryVisible)panel(p,g,d.entry.x,d.entry.y,tint,g.shortcut)
    if(g.shortcut)panel(p,g,d.exit.x,d.exit.y,tint,true)
    return
  }
  const {x,y}=d.gem
  if(!g.gemTaken&&Math.abs(x-g.camera-320)<355){
    const h=y-16+2*Math.sin(g.time*4)
    glow(p,x,h,21,'#ffb9479c')
    for(const s of [-1,1,0]){
      const u=x+s*6,v=h+Math.abs(s)*4
      poly(p,'#b77242',[u-4,v,u,v-9,u+5,v,u,v+8])
      poly(p,'#ffdb76',[u-3,v,u,v-8,u+3,v,u,v+7])
      line(p,'#fffde1',u,v-6,u-1,v+1)
    }
  }
  if(!g.ready&&g.camera>g.map.width-732){
    const n=g.map.required-g.cleared
    text(p,'余 '+n,g.map.width-56,196,10,d.hue,'center')
  }
  for(let i=0;i<28;i++){
    const u=(g.time*.18+i*.071)%1
    const x=(i*157+Math.sin(i+u*5)*14)%g.map.width
    if(x<g.camera||x>g.camera+640)continue
    const y=g.area==='roof'?45+i*17%150+u*35:274-u*207
    rect(p,d.hue+'a6',x,y,g.area==='roof'?5:1,2)
  }
}
export function arrival(p:Pen,g:Run){
  const age=(g.time-g.arrived)/.32
  if(age<0||age>=1)return
  p.save();p.globalAlpha=(1-age)*.68
  const a=g.player
  for(let i=0;i<9;i++){
    const t=i*2.4+age*.8,x=a.x+Math.cos(t)*(17+age*17),y=a.y-19+Math.sin(t)*(20+age*15)
    rect(p,i%2?mint:'#ffde99',x,y,2,4)
  }
  p.restore()
}

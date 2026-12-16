import {hubs} from './cloud'
import {hoists,rigging} from './harbor'
import {canopy,vents} from './bloom'
import {seals as vaultSeals} from './finale'
import {columns} from './zenith'
import {portEnd} from './skyways'
import {cliffs} from './valley'
import {regions,cell,cofferKey,type Zone} from './expedition'
import {lamps as stageLamps,pulls} from './theatre'
import {caches} from './satchel'
import type {Run} from './run'
import {canvas,rect as r,poly,glow,ink,mint,gold,seed,type Pen} from './pixels'

const mists=new Map<string,HTMLCanvasElement>()
function fog(w:number,h:number){
 const key=w+'x'+h
 const cached=mists.get(key)
 if(cached)return cached
 const p=canvas(w,h),random=seed(314)
 r(p,'#303b49',0,0,w,h)
 // The contour texture depends only on paper coordinates, never on unseen level data.
 for(let i=0;i<180;i++){
  glow(p,random()*w,random()*h,17+random()*w*.11,i%2?'#a0a8b622':'#0c192637')
 }
 for(let v=-25;v<h+25;v+=6){
  p.beginPath()
  for(let u=0;u<=w;u+=3){
   const h=v+8*Math.sin(u*.023+v*.04)+6*Math.sin(u*.039-v*.032)
   p.lineTo(u,h+4*Math.sin(u*.085+h*.034))
  }
  p.strokeStyle='#c6d5dd0c';p.stroke()
 }
 for(let i=0;i<w*h/22;i++)r(p,'#e5f4ff12',random()*w,random()*h,1,1)
 mists.set(key,p.canvas);return p.canvas
}
function ring(p:Pen,x:number,y:number,size:number,color:string,width=2){
 p.beginPath();p.arc(x,y,size,0,2*Math.PI);p.strokeStyle=color;p.lineWidth=width;p.stroke()
}
type Icon='chest'|'seal'|'beacon'|'lamp'|'spring'|'pass'|'door'|'gate'|'ammo'
function glyph(p:Pen,kind:Icon,x:number,y:number,scale:number){
 p.save();p.translate(Math.round(x),Math.round(y));p.scale(scale,scale)
 if(kind==='chest'){
  r(p,ink,-11,-7,22,16);r(p,ink,-8,-10,16,4)
  r(p,'#b76a30',-9,-5,18,12);r(p,'#ffe08c',-7,-8,14,4)
  r(p,gold,-9,-5,18,3);r(p,ink,-9,-1,18,2)
  for(const u of [-8,6])r(p,gold,u,1,2,6)
  r(p,ink,-4,-2,8,7);r(p,'#fff4bc',-2,-1,4,4)
 }else if(kind==='seal'){
  for(const [n,c] of [[12,ink],[9,gold],[6,'#a4522d'],[3,'#fff8d0']] as const)
   poly(p,c,[0,-n-2,n,0,0,n+2,-n,0])
  for(const d of [-1,1])r(p,'#fff2b5',10*d-1,-2,2,4)
 }else if(kind==='lamp'||kind==='beacon'){
  const c=kind==='beacon'?mint:'#ffad65'
  if(kind==='beacon'){ring(p,0,0,11,ink,4);ring(p,0,0,11,mint)}
  r(p,ink,-6,-7,12,15);r(p,c,-3,-4,6,8);r(p,'#fffcef',-1,-2,2,6)
  r(p,c,-6,-7,12,2);r(p,c,-6,5,12,2)
 }else if(kind==='ammo'){
  r(p,ink,-6,-5,12,10);for(let i=-4;i<5;i+=3)r(p,'#f9be68',i,-3,2,6)
 }else if(kind==='spring'){
  poly(p,ink,[0,-10,7,1,4,7,-4,7,-7,1]);poly(p,'#7ed7ff',[0,-6,4,1,2,5,-2,5,-4,1])
 }else{
  const c=kind==='gate'?'#ff836b':kind==='pass'?'#ffafdc':'#c6b3ff'
  r(p,ink,-8,-8,16,16);r(p,c,-6,-6,12,12);r(p,ink,-3,-3,6,10)
  if(kind==='gate')for(const dx of [-6,3])r(p,c,dx,-10,3,5)
 }
 p.restore()
}
export type Stop={id:number,x:number,y:number,zone:string}
export function chart(g:Run,large=false,selected=-1){
 const p=(document.querySelector(large?'#atlas canvas':'#mini canvas') as HTMLCanvasElement).getContext('2d')!
 const {width:w,height:h}=p.canvas,j=g.journey,a=g.player
 p.drawImage(fog(w,h),0,0)
 const zones=j&&j.layer!==2?regions(j):undefined
 const rows=zones&&large?[zones[0],zones[3],zones[1]]:[g.map]
 const stops:Stop[]=[],from=g.atBeacon
 const seen=j?.seen??g.trails[g.map.name]??[]
 rows.forEach((z,i)=>{
  const current=z===g.map,layer=zones?zones.indexOf(z as Zone):0
  const y0=rows.length===1?0:[0,214,352][i],hh=rows.length===1?h:[214,138,h-352][i]
  const span=large?z.width:Math.min(z.width,960)
  const start=large?0:Math.max(0,Math.min(z.width-span,a.x-span*.5))
  const high=(z as Zone).ascent!==undefined||current&&g.skyway
  const ceiling=large&&high?-330:large?0:g.cameraY
  const range=large?324-ceiling:350
  const X=(x:number)=>12+(w-24)*(x-start)/span
  const Y=(y:number)=>y0+7+(hh-12)*(y-ceiling)/range
  const visited=new Set(seen)
  if(current)visited.add(cell(layer,a.x,a.y))
  const known=(x:number,y:number)=>visited.has(cell(layer,x,y))
  p.save();p.beginPath();p.rect(0,y0,w,hh);p.clip()
  if(large){
   r(p,ink,0,y0,w,3)
   r(p,current?mint:'#8a9aaa',0,y0+5,current?5:2,hh-8)
  }
  // A single clip covers terrain, ladders and devices. No dim route survives under fog.
  p.save();p.beginPath()
  const bands=[[-348,-150],[-150,-48],[-48,62],[62,180],[180,360]]
  for(let x=Math.floor(start/128)*128;x<start+span;x+=128){
   for(const [top,bottom] of bands){
    if(!known(x,top))continue
    const l=Math.floor(X(x)),end=Math.ceil(X(Math.min(x+128,z.width)))
    p.rect(l,Math.floor(Y(top)),end-l,Math.ceil(Y(bottom))-Math.floor(Y(top)))
   }
  }
  p.clip()
  r(p,current?'#0a2030':'#0c1a2a',0,y0,w,hh)
  for(let x=0;x<w;x+=28)r(p,'#8fe1e80d',x,y0,1,hh)
  for(let y=y0;y<y0+hh;y+=28)r(p,'#8fe1e80d',0,y,w,1)
  // Feather the surveyed side of a boundary. Never sample terrain from the other side.
  for(let x=Math.floor(start/128)*128;x<start+span;x+=128){
   for(const [top,bottom] of bands){
    if(!known(x,top))continue
    const l=X(x),u=X(Math.min(z.width,x+128)),t=Y(top),b=Y(bottom)
    const left=x===0||!known(x-1,top),right=!known(x+128,top)
    const above=top===-348||!known(x,top-1),below=bottom===360||!known(x,bottom)
    for(let k=0;k<4;k++){
     const d=2*k,c=['#62718488','#57697677','#485c6a55','#31475644'][k]
     if(left)r(p,c,l+d,t,2,b-t)
     if(right)r(p,c,u-2-d,t,2,b-t)
     if(above)r(p,c,l,t+d,u-l,2)
     if(below)r(p,c,l,b-2-d,u-l,2)
    }
   }
  }
  for(const b of z.blocks){
   if(b.right<start||b.left>start+span||current&&b.fragile&&!g.surfaces.includes(b))continue
   const x=X(b.left),y=Y(b.top),width=X(b.right)-x
   const c=b.fragile?gold:b.ledge?mint:'#b0d7e0'
   r(p,b.ledge?'#2c625e':'#426479',x,y,width,b.ledge?5:13)
   r(p,c,x,y,width,2)
   for(let u=x+4;u<x+width-2;u+=9)r(p,'#122d40',u,y+3,2,b.ledge?2:9)
  }
  for(const [l,u,y] of z.spikes)for(let x=X(l);x<X(u);x+=5)poly(p,'#e48876',[x,Y(y),x+2,Y(y)-5,x+4,Y(y)])
  if(j)for(const s of (z as Zone).sites){
   if(s.top===undefined)continue
   const x=X(s.x),y=Y(s.y),top=Y(s.top),lift=s.kind==='lift'
   r(p,lift?gold:'#bdcbd9',x-1,top,2,y-top)
   for(let v=top;v<y;v+=6)r(p,lift?gold:'#bdcbd9',x-3,v,6,1)
   if(lift)r(p,gold,x-5,current?Y(g.liftStops.get(s.x)??s.y)-3:y-3,10,3)
  }
  p.restore()
  if(large&&zones&&j&&(current||seen.some(c=>Math.floor(c/1000)===layer))){
    p.fillStyle=current?mint:'#d0dfea';p.font='bold 16px Microsoft YaHei,sans-serif'
    p.fillText(z.name,15,y0+24)
  }
  const token=current&&g.token
  if(token&&known(token.x,token.y)){
    const x=X(token.x),y=Y(token.y)-6
    poly(p,gold,[x,y-5,x+4,y,x,y+5,x-4,y])
  }
  if(j)for(const s of (z as Zone).sites){
   const x=X(s.x),y=Y(s.y),k=s.kind
   if(x<0||x>w||s.top!==undefined)continue
   let icon:Icon
   if(k==='coffer'){
    if(j.spent.includes(cofferKey(s)))continue
    icon='chest'
   }else if(k==='seal'){
    if(j.keys&1<<s.id)continue
    icon='seal'
   }else{
    if(!known(s.x,s.y))continue
    if(k==='camp')icon=j.lit.includes(s.x)?'beacon':'lamp'
    else if(k==='spring'&&!j.spent.includes(String(s.x)))icon='spring'
    else if(k==='pass'&&(layer===3||j.depth>s.id))icon='pass'
    else if(k==='gate'||k==='door')icon=k
    else continue
   }
   const special=icon==='chest'||icon==='seal'
   const cy=special&&!large?Math.max(12,Math.min(h-12,y-10)):y-(large?special?17:13:10)
   const available=large&&icon==='beacon'&&from!==undefined&&from!==s.x
   if(available){
    stops.push({x,y:cy,id:s.x,zone:z.name})
    glow(p,x,cy,31,'#64ffe99c')
    ring(p,x,cy,selected===s.x?21:17,selected===s.x?'#fff5aa':mint,selected===s.x?3:1)
   }
   glyph(p,icon,x,cy,large?special?1.22:1:.84)
   if(large&&k==='door'){
    p.fillStyle='#fff4cc';p.font='bold 14px Arial';p.fillText(String(s.id+1),x+10,cy+4)
   }
  }
  if(large&&g.theatre&&!g.theatre.arena){
    for(const [i,b] of pulls.entries())if(known(b.x,b.y)){
      const cut=g.theatre.release[i]>=0,x=X(b.x),y=Y(b.y)-8
      r(p,cut?mint:gold,x-1,y-23,2,cut?10:21)
      ring(p,x,y,6,cut?mint:gold)
    }
  }
  if(g.theatre&&!g.theatre.arena)for(const lampX of stageLamps)if(known(lampX,276))glyph(p,g.theatre.checkpoint>=lampX?'beacon':'lamp',X(lampX),Y(276)-12,large?1:.84)
  const v=g.valley
  if(large&&v&&!v.side&&!v.arena){
    if(v.id===5)for(const x of cliffs)if(known(x,276))poly(p,'#e39977',[X(x)-6,Y(276)-24,X(x)+6,Y(276)-24,X(x),Y(276)-15])
    if(v.id===6)for(const [x,y] of [...canopy,...vents.map(x=>[x,276])]){
      if(known(x,y))poly(p,'#f1af68',[X(x)-6,Y(y)-4,X(x),Y(y)-14,X(x)+6,Y(y)-4])
    }
    if(v.id===7)for(const [x,y] of [...rigging.map(([x,y])=>[x,y+120]),...hoists.map(x=>[x,244])]){
      if(!known(x,y))continue
      r(p,'#dbb579',X(x)-1,Y(y)-19,2,14)
      r(p,'#e4ac65',X(x)-5,Y(y)-6,10,9)
    }
    if(v.id===8)for(const [x,y] of hubs)if(known(x,y)){
      ring(p,X(x),Y(y),7,'#ff9479')
      r(p,gold,X(x)-2,Y(y)-2,4,4)
    }
    if(v.id===9)for(const x of columns)if(known(x,276)){
      r(p,gold,X(x)-4,Y(276)-4,8,3)
      r(p,gold,X(x)-1,Y(276)-16,2,12)
    }
    v.route.items.forEach(([x,y],i)=>{
      if(known(x,y)&&!(v.plumes&(1<<i)))glyph(p,'seal',X(x),Y(y)-14,.82)
    })
    if(v.id===10){
      vaultSeals.forEach((x,i)=>{
        if(known(x,276))glyph(p,v.relics&(1<<i)?'beacon':'door',X(x),Y(276)-15,1)
      })
      if(known(g.map.width-40,276))glyph(p,'gate',X(g.map.width-40),Y(276)-16,1)
    }else for(const i of [0,1]){
      const b=g.loot[g.loot.length-2+i]
      if(!b?.taken)continue
      const [x,y]=portEnd(v,i)
      for(const [u,q] of [[b.x,b.y],[x,y]]){
        if(!known(u,q))continue
        glyph(p,'pass',X(u),Y(q)-13,.9)
        p.fillStyle='#ffe8ad';p.font='bold 14px Arial';p.fillText(String(i+1),X(u)+9,Y(q)-11)
      }
    }
  }
  if(g.valley&&!g.valley.arena&&!g.valley.side)for(const x of g.valley.route.flags)if(known(x,276))glyph(p,g.valley.flag>=x?'beacon':'lamp',X(x),Y(276)-12,large?1:.84)
  if(!g.valley&&!g.theatre&&!j&&!g.inSideRoom&&g.area!=='tower'&&!g.bag.opened){
   const [x,y]=caches[g.area].box
   glyph(p,'chest',X(x),Y(y)-13,large?1.2:.84)
  }
  if(current&&large&&!j&&!g.valley&&!g.theatre&&!g.inSideRoom&&g.area!=='tower'){
   const [u,v]=caches[g.area].relic
   if(known(u,v)&&!g.bag.has(g.area))glyph(p,'seal',X(u),Y(v)-12,1)
   for(const b of g.planks)if(known(b.left+16,b.bottom))r(p,'#cd8656',X(b.left),Y(b.top),Math.max(3,X(b.right)-X(b.left)),Y(b.bottom)-Y(b.top))
   for(const b of g.loot.slice(z.boxes.length))if(!b.taken&&known(b.x,b.y))glyph(p,b.shield?'spring':'ammo',X(b.x),Y(b.y)-9,1)
  }
  for(const [index,[x,y]] of z.boxes.entries()){
   if(!known(x,y)||(current?g.loot[index]?.taken:j?.taken.includes(layer+'-'+index)))continue
   glyph(p,'ammo',X(x),Y(y)-7,large?.85:.68)
  }
  if(current){
   const x=X(a.x),y=Y(a.y-10),size=large?5:4
   glow(p,x,y,large?23:16,'#63ffffee')
   ring(p,x,y,size+1,ink,2)
   p.fillStyle='#f6ffff';p.beginPath();p.arc(x,y,size,0,2*Math.PI);p.fill()
  }
  p.restore()
 })
 return stops
}

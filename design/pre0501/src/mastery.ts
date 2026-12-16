import {line,glow,poly,rect,type Pen} from './pixels'
import type {Run} from './run'

// Draw from actual equipment and successful procs, independent of cosmetic trial skins.
export function mastery(p:Pen,g:Run,lite:boolean){
 const a=g.player,t=g.time
 const rank=Math.floor(Math.min(g.stats.attack,g.stats.life)/10)
 if(rank>=4&&g.mode==='play'){
   const n=rank>=9?9:rank>=8?8:rank>=7?7:rank>=6?6:rank===5?5:3
   for(let i=0;i<n;i++){
     const u=(i/n+t*1.7)%1,x=a.x-a.face*(9+u*(a.roll?42:10)),y=a.y-8-u*25
     rect(p,rank>=6?i%2?'#ffb55f':'#e8fdff':rank===5?'#fff693':'#96fbff',x,y,2,3)
   }
 }
 for(const r of g.ribbons){
   const u=(t-r.at)/.26
   if(u<0||u>=1)continue
   const {from:a,to:b}=r
   p.save();p.globalAlpha=(1-u)**.65
   const mid=(a.x+b.x)/2
   for(const d of [-1,1]){
     p.beginPath();p.moveTo(a.x,a.y)
     p.quadraticCurveTo(mid,(a.y+b.y)/2+d*(r.arc?44:12)*Math.sin(1+u*2),b.x,b.y)
     p.lineWidth=3;p.strokeStyle=r.arc?'#2786c8':'#ef614a';p.stroke()
     p.lineWidth=1.5;p.strokeStyle=r.arc?'#ccfff5':'#fffbc8';p.stroke()
   }
   p.restore()
 }
 for(const f of g.flares){
   const u=(t-f.at)/.42
   if(u<0||u>1)continue
   const high=f.rank>=5,c=f.kind==='life'?'#7dffb6':f.kind==='attack'?'#dea4ff':f.kind==='gun'?'#ff9b36':'#88efff'
   p.save();p.translate(a.x,a.y-18);p.scale(f.face,1);p.globalAlpha=1-u*u
   if(!lite)glow(p,0,0,28,c+'55')
   if(f.rank>=7){
     if(f.kind==='gun'&&!a.melee){
       p.save();p.rotate(a.face>0?a.angle:Math.PI-a.angle)
       for(const d of [-1,1])poly(p,'#fff298',[18,0,39,d*6*(1-u),62+u*18,0,35,d*2])
       p.restore()
     }
     if(f.kind==='blade'&&a.airRestored&&!a.floor){
       for(const d of [-1,1])poly(p,'#8bffff',[0,18,d*27,15,d*38,5,d*17,13])
     }
   }
   if(f.kind==='gun'){
     for(let i=0;i<(high?5:3);i++){
       const v=Math.min(1,u*1.4+i*.07),x=-21+41*v,y=-Math.sin(v*Math.PI)*(24+i*3)
       line(p,c,x-6,y-4,x,y,2);rect(p,'#fff8a1',x,y,3,3)
     }
   }else if(f.kind==='life'){
     for(const d of [-1,1])for(let i=0;i<(high?5:3);i++){
       const x=d*(16+Math.sin(i+u*4)*6),y=14-u*29-i*5
       poly(p,c,[x,y,x+6*d,y-2,x+9*d,y-8,x+3*d,y-6])
     }
   }
   p.restore()
 }
}


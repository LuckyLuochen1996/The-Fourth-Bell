import {rect,line,glow,poly,type Pen} from './pixels'
import {breathReach} from './awakening'
import type {Enemy} from './run'

// Body-local signals only. The jet is drawn at its live collision length.
export function bossFlare(p:Pen,e:Enemy){
 const t=e.clock,reach=breathReach(e)
 p.save()
 p.translate(Math.round(e.x),Math.round(e.y));p.scale(e.face,1)
 if(reach>0){
   for(const [h,c] of [[15,'#e534229f'],[10,'#ff7824'],[6,'#ffd459'],[3,'#fffbdc']] as const){
     const path:number[]=[]
     for(const d of [1,-1])for(let i=0;i<=40;i++){
       const u=d===1?i/40:1-i/40,x=u*reach
       const w=h*Math.min(1,(1-u)*9)*(.85+.14*Math.sin(x*.15-t*32+d))
       path.push(x,-27+u*7+d*w+Math.sin(x*.074-t*26)*2)
     }
     poly(p,c,path)
   }
   for(let i=0;i<25;i++){
     const u=(i*.617+t*2.8)%1
     line(p,i%3?'#ff9432':'#ffed96',reach*u,-28-18*u*(i%4),reach*u+4,-30-18*u*(i%4),2)
   }
 }
 if(!e.form&&(e.shift||e.followUp)){
   const y=e.shift?-100:-86
   glow(p,-30,y,53,'#939dff77')
   for(let i=0;i<34;i++){
     const a=i*.125-1.52+t*1.8
     const r=23+Math.sin(i*.09)*3
     rect(p,i%3?'#c1edff':'#ffffff',-30+Math.cos(a)*r,y+Math.sin(a)*r,2+4*Math.sin(i*.094),3)
   }
 }
 if(e.shift){
   for(let i=0;i<24;i++){
     const u=(i*.618+t*1.6)%1,d=i%2?1:-1
     const x=d*(18+(i%5)*8+12*u),y=-10-110*u
     if(e.form==='bell'){
       const a=t*6+i*2.4,v=59*Math.cos(a)
       poly(p,i%3?'#ffe29b':'#89fff1',[v,y-5,v+3,y,v,y+5,v-3,y])
     }else if(e.form==='kiln'){
       line(p,i%3?'#ff8940':'#ffec97',x,y,x+d*3,y-9,2)
     }else line(p,'#b7ddff',x,y,x-d*9,y-6,2)
   }
 }
 p.restore()
}

import type {Enemy,Run,Effect} from './run'
import {line,poly,rect,glow,type Pen} from './pixels'
import {highArt} from './highGroundArt'
import {planted} from './finale'

const hues=['','#a9ccff','#70ffca','#ff792f','#fb7092','#ffe16c','#ff962c','#61edff','#ff83d1','#ffe062','#ff532c']
const dark='#221833',light='#fffbe5'
function gem(p:Pen,x:number,y:number,r:number,c:string){
 poly(p,dark,[x-r-1,y,x,y-r-1,x+r+1,y,x,y+r+1])
 poly(p,c,[x-r,y,x,y-r,x+r,y,x,y+r])
 rect(p,light,x-1,y-1,2,2)
}
function curve(p:Pen,x:number,y:number,r:number,a:number,b:number,c:string,w=1){
 p.beginPath();p.arc(x,y,r,a,b);p.strokeStyle=c;p.lineWidth=w;p.stroke()
}

// Silhouettes stay attached to the same ledges used by movement and shot collision.
export function arenaTrim(p:Pen,g:Run){
 if(!g.valley?.arena)return
 const id=g.valley.id
 for(const b of g.map.blocks){
   if(!b.ledge)continue
   const x=b.left,y=b.top,w=b.right-x,d=x<260?1:-1
   p.save();p.translate(x+w/2,y);p.scale(d,1)
   const l=-w/2,r=w/2
   if(id===5){
     for(let u=l;u<r-10;u+=13){
       const h=14+Math.abs(Math.cos(u*8))*12
       poly(p,'#563d43',[u,8,u+13,8,u+6,h]);line(p,'#de9154',u+2,9,u+6,h-3,2)
     }
     for(let i=0;i<3;i++){
       const q=l+6+i*7
       line(p,'#6fffe3',q,8,q-7,23+i*3,2)
       line(p,'#194958',q+1,9,q-6,23+i*3)
     }
   }else if(id===6){
     for(let j=0;j<7;j++){
       const a=Math.PI*j/6
       line(p,'#7b3827',Math.cos(a)*12,9+Math.sin(a)*12,Math.cos(a)*20,9+Math.sin(a)*20,4)
       line(p,'#ffd445',Math.cos(a)*10,9+Math.sin(a)*10,Math.cos(a)*18,9+Math.sin(a)*18,2)
     }
     curve(p,0,9,11,0,Math.PI,dark,6);curve(p,0,9,11,0,Math.PI,'#ffbb40',3)
     gem(p,0,10,6,'#ff8423')
   }else if(id===7){
     for(let u=l+6;u<r;u+=18){
       line(p,'#532e46',u,8,Math.min(r,u+16),18,3)
       line(p,'#fff1bb',u,8,Math.min(r,u+16),18)
     }
     for(const u of [l+12,r-12]){
       rect(p,dark,u-7,5,14,14);rect(p,'#f35442',u-5,7,10,10)
       rect(p,light,u-5,10,10,3)
     }
   }else if(id===8){
     for(const s of [-1,1]){
       const u=s*(r-10)
       line(p,dark,u,7,u,27,2);rect(p,dark,u-6,11,13,12)
       rect(p,'#cf2252',u-5,12,11,10);rect(p,'#ffe688',u-2,12,4,10)
       line(p,'#ff6161',u,23,u+Math.sin(g.time*4)*3,32,2)
       line(p,dark,u,5,s*r,-4,4);line(p,'#64ffe3',u,4,s*r,-5,2)
     }
   }else if(id===9){
     for(const dir of [-1,1]){
       line(p,dark,dir*(r-3),6,0,23,4);line(p,'#ffc152',dir*(r-3),6,0,23,2)
     }
     const a=g.time*1.6
     for(let i=0;i<4;i++)curve(p,0,14,12,a+i*1.57,a+i*1.57+1.14,'#ffdc66',2)
     gem(p,0,14,7,'#52ffe8')
   }else{
     for(let u=l+4;u<r-7;u+=12){
       const h=15+12*(1-Math.abs(u/r))
       poly(p,dark,[u,8,u+11,8,u+3,h+3])
       poly(p,'#9253a1',[u+1,9,u+8,9,u+3,h])
       line(p,'#ff824c',u+2,9,u+3,h-1)
     }
     gem(p,0,10,6,'#ff7641')
   }
   p.restore()
 }
}

export function signature(p:Pen,g:Run,e:Enemy,lite:boolean){
 const warn=e.phase==='warn',go=e.phase==='strike'
 if(!warn&&!go)return
 if(e.high)highArt(p,g,e,lite)
 const id=g.chapter+1,c=hues[id],a=e.attack,t=e.clock
 const k=warn?Math.max(0,1-e.time/(e.windup||1)):1
 p.save();p.translate(e.x,e.y);p.scale(e.face,1)
 p.globalAlpha=warn?.38+.58*k:.92
 switch(id){
 case 1:
   if(a===0){
     for(let i=0;i<3;i++){
       const x=go?26:16+k*7,y=-7-i*6
       line(p,'#374179',x,y,x-(go?50:12),y+7,3)
       line(p,light,x,y,x-(go?42:9),y+6)
     }
   }else for(let i=0;i<2;i++)curve(p,31,-33,7+(t*37+9*i)%19,-1.03,1.03,c,2)
   break
 case 2:
   for(const d of [-1,1]){
     const y=-58+d*4+Math.sin(t*14)*3
     line(p,'#ffcc67',d*24,y-13,d*24,y)
     gem(p,d*24,y,4,c)
     if(a)curve(p,d*24,y,5+(t*28)%13,.4,2.74,c,2)
   }
   break
 case 3:
   for(const d of [-1,1])for(let i=0;i<3;i++){
     const v=(t*48+i*10)%29,x=d*(26+i*4)
     line(p,c,x,-24-v,x+d*4,-31-v,2);rect(p,light,x,-28-v,2,2)
   }
   break
 case 4:
   for(const d of [-1,1]){
     const x=d*(31+4*Math.sin(t*15))
     line(p,'#ffc285',x,-52,x+d*9,-74,1)
     gem(p,x,-52,a===1?5:3,c)
   }
   break
 case 5:
   if(a===1)for(const d of [-1,1])for(let i=0;i<3;i++){
     const x=d*(21+i*10),y=-36-5*i+Math.sin(t*28)*7
     poly(p,'#8b372c',[x,y,x+d*10,y-13,x+d*3,y+4])
     line(p,light,x,y,x+d*9,y-11,2)
   }
   else if(go)for(let i=0;i<3;i++)line(p,light,-21,-21-i*5,-65,-49-i*8,1)
   break
 case 6:
   for(let i=0;i<8;i++){
     const u=i*Math.PI/4+t*2,r=18+k*5
     line(p,c,18+r*Math.cos(u),-36+r*Math.sin(u),18+(r+6)*Math.cos(u),-36+(r+6)*Math.sin(u),2)
   }
   break
 case 7:
   for(let i=0;i<5;i++){
     const u=(t*1.8+i*.2)%1,x=28*Math.sin(i*7+u),y=-30-u*34
     curve(p,x,y,2+i%3,0,6.28,c);rect(p,light,x-2,y-2,2,1)
   }
   break
 case 8:
   for(const d of [-1,1]){
     p.beginPath();p.moveTo(-10,-21);p.bezierCurveTo(-63,-49+d*19,-43,-14,-57,-44+d*14*Math.sin(t*11))
     p.strokeStyle=d>0?c:light;p.lineWidth=d>0?2:1;p.stroke()
   }
   break
 case 9:
   for(let j=0;j<3;j++){
     const u=t*3+j*2.094
     curve(p,0,-41,39,u,u+.92,c,2)
     gem(p,39*Math.cos(u),-41+39*Math.sin(u),3,'#69fff2')
   }
   break
 case 10:
   if(a===2){
     const x=62,y=-41
     if(!lite)glow(p,x,y,16+16*k,'#ff5926cd')
     if(warn)for(let i=0;i<7;i++){
       const u=i*2.4+t*3,r=5+((i*7+t*32)%24)*(1-k)
       rect(p,i%2?light:c,x+Math.cos(u)*r,y+Math.sin(u)*r,3,3)
     }
     if(go)for(let j=-1;j<=1;j++){
       const len=15+6*Math.sin(t*39+j)
       poly(p,j?c:light,[x,y-4,x+len,y+j*7,x,y+4])
     }
     if(planted(e))for(const s of [-1,1])line(p,'#ffb64f',s*14,-3,s*(24+12*k),-3,2)
   }
 }
 p.restore()
}

export function shard(p:Pen,f:Effect){
 const id=f.crest!,c=hues[id],u=f.life/f.max
 p.save();p.translate(f.x,f.y);p.rotate(Math.atan2(f.vy,f.vx))
 if(id===7||id===2)curve(p,0,0,1+2*u,0,5.5,c,1.5)
 else if(id===9||id===4)gem(p,0,0,3*u,c)
 else if(id===8||id===5)poly(p,c,[-9*u,0,0,-2,3,0,-2,1])
 else {line(p,c,0,0,-10*u,0,2);rect(p,light,-1,-1,2,2)}
 p.restore()
}

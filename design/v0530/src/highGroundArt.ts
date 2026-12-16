import type {Run,Enemy} from './run'
import {line,poly,rect,glow,type Pen} from './pixels'
import {rainHeight,rainOrigin} from './highGround'

function bloom(p:Pen,x:number,y:number,r:number,angle:number){
 p.save();p.translate(x,y);p.rotate(angle)
 for(let i=0;i<5;i++){
   p.rotate(Math.PI*.4)
   poly(p,'#631941',[0,0,-r*.5,-r*.65,0,-r*1.23,r*.5,-r*.65])
   poly(p,i%2?'#ff6895':'#ffb3c7',[0,0,-r*.34,-r*.62,0,-r,r*.34,-r*.62])
 }
 rect(p,'#fff6a8',-2,-2,4,4);p.restore()
}

// The threads, paws and flowers are the casts themselves. No targeting overlays.
export function highArt(p:Pen,g:Run,e:Enemy,lite:boolean){
 const h=e.high
 if(!h)return
 const wind=e.phase==='warn',u=wind?1-e.time/e.windup!:1,t=e.clock
 p.save()
 if(g.theatre){
   const b=g.theatre.flats[e.rotation!]
   const closure=wind?Math.max(0,Math.min(1,(u-.71)/.29)):1
   const y=b.top-13
   p.globalAlpha=wind?1:e.time/(e.attack===2?.35:.22)
   for(const d of [-1,1]){
     const anchor=d<0?b.left+6:b.right-6
     const hand=e.x+d*35,top=e.y-67
     const x=h.x+d*(39-closure*48),knuckle=y-25*(1-closure)
     line(p,'#481634',hand,top,anchor,b.top-5,3)
     line(p,'#ffbc65',hand,top,anchor,b.top-5)
     line(p,'#681439',anchor,-3,x,knuckle,3)
     line(p,'#fff4bb',anchor,-3,x,knuckle)
     line(p,'#e53c67',x,knuckle,h.x-d*28,y+11,3)
     line(p,'#fff5af',x,knuckle,h.x-d*28,y+11)
     poly(p,'#5e173c',[x-5,knuckle,x,knuckle-9,x+5,knuckle,x,knuckle+9])
     poly(p,'#ffcd70',[x-3,knuckle,x,knuckle-6,x+3,knuckle,x,knuckle+6])
   }
 }else if(g.valley?.id===6){
   if(e.attack===1){
     const y=h.y-22,r=wind?8+6*(1-e.time/.28):14
     line(p,'#e96029',e.x,e.y-39,e.x,y,3)
     line(p,'#ffe39a',e.x,e.y-39,e.x,y)
     if(!lite)glow(p,e.x,y,25,'#ff9b29bb')
     p.translate(e.x,y);p.rotate(t*4)
     for(let i=0;i<8;i++){
       p.rotate(Math.PI/4)
       poly(p,'#ff782a',[-4,0,0,-r-5,4,0])
       poly(p,'#ffe58a',[-3,0,0,-r,3,0])
     }
     rect(p,'#fff7ce',-3,-3,6,6)
     p.restore();return
   }
   const v=1-e.time/.54
   p.translate(e.x,e.y);p.scale(e.face,1)
   if(wind){
     for(let i=0;i<(lite?4:9);i++){
       const age=(t*2+i*.38)%1
       const x=12+i*3+age*9,y=-6-age*(17+32*u)
       poly(p,i%2?'#f84627':'#ffca48',[x-3,y,x+3,y,x-3,y-10])
     }
   }else{
     const k=v
     for(let i=0;i<3;i++){
       const x=32-i*8,y=-12-i*5
       const dy=25-59*k
       line(p,'#8e3025',x,y,x-39,dy+y,5)
       line(p,'#ffad32',x,y,x-39,dy+y,3)
       line(p,'#ffffbc',x,y,x-32,dy*.85+y)
     }
   }
 }else if(g.valley?.id===8){
   const second=!wind&&!!e.awake&&e.time>.33
   if(wind||second){
     const z=wind?u:1-(e.time-.33)/.35
     const n=second?2:3
     const y=h.y-rainHeight
     if(!lite){
       p.globalAlpha=.45*(1-z)
       p.beginPath();p.moveTo(e.x,e.y-46)
       p.quadraticCurveTo((e.x+h.x)/2,y-46,h.x,y)
       p.strokeStyle='#ffe4ae';p.lineWidth=2;p.stroke()
       p.globalAlpha=1
     }
     for(let j=-n;j<=n;j++){
       const x=rainOrigin(h.x,n,j,second)
       const f=y-(1-z)*16*Math.sin(t*7+j)
       if(!lite)glow(p,x,f,12,'#f5328bc9')
       bloom(p,x,f,2+5*z,t*3+j)
     }
   }
 }
 p.restore()
}

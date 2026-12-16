import {sprite} from './roster'
import {lamp,gem,prism} from './mechanisms'
import {rect,line,poly,glow,canvas,type Pen} from './pixels'
import {oval} from './cloudArt'
import {dials,stars,columns,sunColumn,rayXs,rayHalf} from './zenith'
import type {Run,Enemy} from './run'
const ink='#1d1b40',bronze='#985031',gold='#ffc75a',ivory='#fff9bf',aqua='#78fff5'
export function ring(p:Pen,x:number,y:number,r:number,c:string,w=1){
 p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.strokeStyle=c;p.lineWidth=w;p.stroke()
}
export function star(p:Pen,x:number,y:number,r:number,c:string){
 poly(p,c,[x-r,y,x-r*.22,y-r*.23,x,y-r*1.35,x+r*.23,y-r*.24,x+r,y,x+r*.23,y+r*.24,x,y+r*1.35,x-r*.22,y+r*.23])
}
function dial(p:Pen,x:number,y:number,r:number,t:number,c:string){
 p.save();p.translate(x,y);p.rotate(t)
 ring(p,0,0,r,c,2);ring(p,0,0,r*.84,c)
 for(let i=0;i<24;i++){
   p.rotate(Math.PI/12)
   rect(p,c,.85*r,0,(i%3?.09:.21)*r,2)
   if(i%6===0)poly(p,c,[r*.42,0,r*.82,-4,r*1.12,0,r*.82,4])
 }
 p.restore()
}
function sky(){
 const p=canvas(1680,360),h=p.createLinearGradient(0,0,0,360)
 h.addColorStop(0,'#393479');h.addColorStop(.29,'#b8698d');h.addColorStop(.58,'#ffb05d');h.addColorStop(.74,'#ffeaa2');h.addColorStop(1,'#985080')
 p.fillStyle=h;p.fillRect(0,0,1680,360)
 for(let i=0;i<270;i++)star(p,i*137%1680,i*93%155+i%23,i%4===0?2.2:1,ivory)
 for(let j=0;j<2;j++)for(let i=0;i<22;i++){
   const x=i*86+j*28,y=180+j*38+Math.cos(i*4)*28
   poly(p,j?'#a0546f':'#ce7274',[x-112,290,x-34,y+46,x,y,x+96,284])
   poly(p,'#ffce86',[x-25,y+34,x,y,x+23,y+24,x+2,y+12,x-9,y+27,x-8,y+15])
 }
 for(let j=0;j<11;j++){
   const x=j*164+42,y=144+35*Math.sin(j*4)
   for(const d of [-1,1])for(let i=0;i<3;i++){
     const u=x+d*i*29,v=y+i*38
     rect(p,'#884566',u-14,v,28,160)
     rect(p,'#bf605d',u-14,v,10,160)
     oval(p,'#763c60',u,v,16,17);oval(p,'#eb9354',u-3,v-3,11,13)
     rect(p,'#663152',u-18,v,37,6);rect(p,'#f9cb75',u-18,v,37,2)
     rect(p,'#723d61',u-1,v-33,2,20);star(p,u,v-31,4,gold)
     for(let n=0;n<4;n++)rect(p,gold,u-10+6*n,v+11,3,16)
   }
 }
 for(let i=0;i<44;i++){
   const x=i*43,y=262+Math.sin(i*6)*24
   oval(p,'#ffd58b',x,y,75,16);oval(p,'#ffac76',x,y+9,80,17)
 }
 return p.canvas
}
let distant:HTMLCanvasElement|undefined
function ray(p:Pen,x:number,y:number,h:number,t:number){
 if(h>0){
   const r=y-h
   const w=h===276?rayHalf:16
   rect(p,'#eb264caa',x-w,r,2*w,h)
   rect(p,'#ff722c',x-10,r,20,h);rect(p,ivory,x-4,r,8,h)
   for(let j=0;j<9;j++)rect(p,ivory,x+22*Math.sin(j*14+t*4),y-(t*245+j*31)%h,2,6)
 }
 star(p,x,y,12,gold)
}
import {painted,vista,surface} from './chapters'
export function zenithArt(p:Pen,g:Run,lite:boolean){
 const c=Math.round(g.camera),t=g.time,s=g.valley!
 if(painted(g))vista(p,g);else{
 distant??=sky();p.drawImage(distant,c-Math.floor(c*.23),0)
 const x=c+(s.arena?320:425)
 glow(p,x,104,114,'#ffcc50e9');oval(p,ivory,x,104,40)
 dial(p,x,104,69,t*.16,gold);dial(p,x,104,94,-t*.11,'#ffed998c')
 if(!lite)for(let j=0;j<4;j++){
   const a=t*.3+j*Math.PI*.5
   star(p,x+Math.cos(a)*94,104+Math.sin(a)*94,6,ivory)
 }
 for(let u=c+36-(s.arena?0:Math.round(c*.66)%284);u<c+680;u+=s.arena?568:284){
   rect(p,'#613253',u-8,92,16,208);rect(p,'#bd5d45',u-7,92,5,208)
   for(let j=0;j<3;j++){rect(p,bronze,u-17,96+j*53,34,10);rect(p,gold,u-17,96+j*53,34,3)}
   dial(p,u,69,30,t*.3,gold);star(p,u,69,16,ivory)
 }
 }
 rect(p,'#49275665',c,223,640,137)
 for(const b of g.map.blocks){
   if(b.right<c||b.left>c+640)continue
   if(painted(g)){surface(p,g,b);continue}
   const l=b.left,r=b.right,y=b.top
   rect(p,ink,l,y,r-l,b.ledge?11:360-y)
   rect(p,b.ledge?aqua:ivory,l,y,r-l,3)
   for(let u=l;u<r-5;u+=28){
     rect(p,b.ledge?'#1b948e':bronze,u,y+4,Math.min(26,r-u),6)
     rect(p,gold,u,y+5,4,3)
     if(!b.ledge){
       rect(p,'#412b55',u+1,y+12,Math.min(25,r-u-1),360-y)
       if((u-l)%112===0&&u+84<r){
         rect(p,ink,u+3,y+18,22,84);rect(p,'#c67c40',u+6,y+17,3,83)
         star(p,u+14,y+32,7,gold)
       }
     }
   }
 }
 if(!s.arena){
   // These miniature orreries turn in phase with the columns under the two shafts.
   for(const [x,y,i] of [[1566,65,1],[3338,66,6]]){
     const h=sunColumn(t,i),u=(t+i*.97)%4
     line(p,'#ad865e',x,y+9,x,y+30,2)
     oval(p,ink,x,y+32,12)
     dial(p,x,y+32,10,u*Math.PI/2,h>0?'#ff593f':h<0?'#ffc455':aqua)
     if(h>0)glow(p,x,y+32,15,'#ff6432ad')
   }
   columns.forEach((x,i)=>{
     const v=sunColumn(t,i)
     if(painted(g))sprite(p,45,x,284,48,29,0,1);else{ rect(p,ink,x-24,271,48,8);rect(p,'#fa6232',x-19,271,38,3) }
     if(v<0){glow(p,x,267,45*-v,'#ff4b1dff');dial(p,x,264,15*-v,t*5,ivory)}
     if(v>0){if(painted(g)){prism(p,x,111*v,t);sprite(p,45,x,286,48,28,0,1)}else ray(p,x,276,111*v,t)}
   })
   for(const x of dials){
     if(painted(g)){lamp(p,g,x,276,s.flag>=x);continue}
     rect(p,ink,x-4,213,8,63);oval(p,ink,x,220,16);dial(p,x,220,15,t,gold);star(p,x,220,9,s.flag>=x?aqua:gold)
   }
   stars.forEach(([x,y],i)=>{
     if(painted(g)){if(!(s.plumes&1<<i))gem(p,g,x,y-21+Math.sin(t*3)*3);return}
     if(!(s.plumes&1<<i)){oval(p,ink,x,y-21,12);star(p,x,y-21,10,aqua)}
   })
 }
 const e=g.boss
 if(e?.attack===2&&(e.phase==='warn'||e.phase==='strike'))for(const x of rayXs(e)){
   if(e.phase==='warn'){
     const k=1-e.time/e.windup!
     dial(p,x,69,23*k,t*4,ivory);star(p,x,69,16*k,'#fe4644')
     glow(p,x,273,35*k,'#fc4335fc');star(p,x,273,12*k,ivory)
   }else ray(p,x,276,276,t)
 }
}
export function zenithCreature(p:Pen,e:Enemy){
 const w=e.phase==='warn'?1-e.time/e.windup!:0,b=e.kind==='wolf',t=e.clock,go=e.phase==='strike'
 p.save();p.translate(Math.round(e.x),Math.round(e.y));p.scale(e.face,1)
 const light=e.flash?'#fff':e.awake?'#ff549f':aqua
 if(b||e.kind==='mantis'){
   if(!b)p.scale(.62,.62)
   if(b){
     dial(p,0,-43,e.awake?53:44,t*(e.awake?-1:1),e.awake?'#ff8eba':gold)
     if(e.shift)dial(p,0,-43,49+e.shift*40,t*3,ivory)
   }
   for(const d of [-1,1]){
     const y=-29-((e.attack===3||e.attack===2)?w*39:0)+(go&&e.attack===3?15:0)
     const x=d*(31+5*Math.sin(t*4+d)+(e.attack===0&&go&&d===1?15:0))
     line(p,ink,d*12,-37,x,y,18)
     poly(p,ink,[x-15,y-13,x+10,y-17,x+17,y+10,x+3,y+19,x-14,y+13])
     rect(p,bronze,x-11,y-11,23,22);rect(p,gold,x-10,y-10,21,6)
     dial(p,x,y,10,t*2*d,light);star(p,x,y,5,ivory)
     rect(p,ink,13*d-8,-19,16,19);rect(p,gold,13*d-6,-6,13,4)
   }
   poly(p,ink,[-28,-50,-17,-64,16,-64,27,-46,15,-12,-13,-12])
   poly(p,bronze,[-24,-47,-14,-60,14,-60,23,-46,10,-18,-10,-18])
   poly(p,gold,[-23,-46,-18,-54,0,-39,21,-55,24,-47,1,-24])
   oval(p,ink,0,-33,11);star(p,0,-33,9,light)
   poly(p,ink,[-19,-76,-4,-61,18,-76,13,-48,0,-43,-14,-48])
   rect(p,light,-8,-55,20,4);star(p,1,-63,7,gold)
   if(w)glow(p,0,-33,w*38,'#ffef8bf4')
 }else if(e.kind==='owl'){
   for(const d of [-1,1]){line(p,ink,0,-19,d*26,-20+8*Math.sin(t*14),5);star(p,d*24,-20+8*Math.sin(t*14),5,ivory)}
   oval(p,ink,0,-19,16);dial(p,0,-19,13,t*3,gold);oval(p,w?'#ff3157':light,2,-19,6)
 }else{
   p.translate(0,-15);p.rotate(t*(go?12:3))
   oval(p,ink,0,0,16);dial(p,0,0,15,t*2,gold)
   for(let i=0;i<6;i++){p.rotate(Math.PI/3);poly(p,ink,[12,-6,21,1,12,6]);rect(p,gold,12,-2,6,4)}
   star(p,0,0,8,w?'#ff5052':light)
 }
 p.restore()
}
export function orb(p:Pen,shot:Run['bullets'][number],t:number){
 p.save();p.translate(shot.x,shot.y);p.rotate(Math.atan2(shot.vy,shot.vx))
 poly(p,'#ad1346',[-23,0,0,-7,0,7]);oval(p,ink,0,0,shot.radius+2);oval(p,'#fa2758',0,0,shot.radius)
 p.rotate(6*t);star(p,0,0,5,ivory);p.restore()
}

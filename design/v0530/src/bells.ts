import type {Note} from './score'
import {rect,glow,line,type Pen} from './pixels'

// 长夜未尽. Four questions, answered by the station bell. 68 bpm.
const progress=[[38,53,57,62],[34,53,57,62],[41,53,60,67],[36,52,55,62],
 [31,50,58,62],[38,53,57,64],[33,52,55,62],[33,52,57,61]]
const calls=[
 [69,0,0,76,77,0,0,72,0,0,74,0,0,0,69,0],
 [65,0,72,0,0,69,0,0,67,0,0,64,0,0,0,0],
 [62,0,0,69,70,0,0,74,0,0,72,0,70,0,65,0],
 [64,0,0,0,62,0,0,0,61,0,0,0,0,0,0,0]]
export function prelude(index:number,t:number,n:Note){
 const i=index%32,m=i%8,verse=Math.floor(i/8),q=30/68
 const [b,lo,mi,hi]=progress[m]
 n('bow',b,t,8.6*q,.107,-.12)
 ;[lo,mi,hi].forEach((pitch,k)=>n('mist',pitch,t+.065*k,8.4*q,.046,(k-1)*.35))
 n('felt',b+12,t,3.75*q,.135,-.34)
 const phrase=calls[Math.floor(m/2)]
 for(let j=0;j<8;j++){
  const pitch=phrase[j+8*(m%2)]
  if(pitch){
   n(verse===2?'flute':'felt',pitch,t+j*q,3.7*q,.184,.13)
   if(verse===1||verse===2)n('bow',pitch-12,t+j*q+.055,3.2*q,.085,-.29)
  }
  if(verse!==0&&j%2===1)n('harp',[lo,hi,mi,hi][Math.floor(j/2)],t+j*q,2.55*q,.076,.38)
 }
 if(m===0&&verse<3)n('dial',[62,69,77][verse],t+.13,4,.088,-.25)
 if(m===7&&verse===3)n('felt',62,t+5*q,3*q,.127,.18)
}

const coverKey='fernfall.title.hour'
let cover=-1
try{cover=Number(localStorage.getItem(coverKey)??-1)}catch{}
export const backdrops=['随进度','汐灯街口','熔炉余光','木偶与断线','蜜阳花瓣','云市绯灯','天衡星蚀','早班晨光']
export function chooseBackdrop(i:number){
 cover=i-1
 try{localStorage.setItem(coverKey,String(cover))}catch{}
}
// Signal gantry, bell, wind-blown particles and seven states of the railway.
export function platform(p:Pen,t:number,flags:number){
 if((flags&512)&&cover>=0&&cover<7)flags=[0,7,15,63,255,511,1023][cover]
 const dawn=!!(flags&512),eclipse=!dawn&&!!(flags&256)
 if(dawn||eclipse){
   const wash=p.createLinearGradient(0,0,0,260)
   wash.addColorStop(0,dawn?'#f8af7588':'#26154366');wash.addColorStop(.62,dawn?'#ffdb8877':'#aa415515');wash.addColorStop(1,'#47333e00')
   p.fillStyle=wash;p.fillRect(0,0,640,268)
   if(eclipse){p.fillStyle='#16152be0';p.beginPath();p.arc(434,73,49,0,Math.PI*2);p.fill()}
 }
 if(flags&4)glow(p,345,204,104,'#ff613d52')
 const x=325,y=35
 line(p,'#0a1723',x-42,0,x+35,0,8)
 line(p,'#101a26',x,0,x,y,3)
 for(let i=0;i<4;i++)rect(p,'#a67a48',x-1,i*8+4,2,3)
 p.save();p.translate(x,y);p.rotate(Math.sin(t*.88)*.049)
 rect(p,'#101725',-6,-4,12,7);rect(p,'#f3b65b',-4,-3,8,2)
 for(let j=0;j<19;j++){
  const w=6+Math.floor(j*.19+(j>13?(j-13)*.88:0))
  rect(p,'#101b28',-w,j,w*2,1);rect(p,'#895333',1-w,j,w,1)
  rect(p,'#fdce76',2-w,j,2,1)
 }
 rect(p,'#d49145',-15,18,30,3);rect(p,'#ffe6ac',-15,18,30,1)
 rect(p,'#b57541',-3,21,6,4);rect(p,'#ffefb7',-2,22,2,2)
 if(flags&8)for(let i=0;i<2;i++){
   const u=9+i*4
   line(p,'#977248',u,21,u+3,43+i*8,1);rect(p,'#b65a42',u,43+i*8,7,4)
 }
 p.restore()
 if(flags&128)for(let i=0;i<4;i++){
   const u=351+i*61,v=32+i*4+Math.sin(t+i)*2
   line(p,'#1a2636',u,0,u,v,1);rect(p,'#ab412e',u-4,v,9,13)
   rect(p,'#ffc262',u-2,v+1,5,10);rect(p,'#e55836',u,v+14,1,6)
   glow(p,u,v+6,21,'#ff9e4b66')
 }
 for(let i=1;i<39;i++){
   const u=275+(i*107+t*(3+i%6))%380,v=(i*31+Math.sin(i+t)*4+t*(3+i%5))%285
   const flower=flags&32&&i%3===0
   rect(p,flower?'#ffd57ec9':i%2?'#d4ffed95':'#ffcf817c',u,v,flower?3:1,flower?2:1)
 }
}

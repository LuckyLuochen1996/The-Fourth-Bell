import type {Run,Enemy} from './run'
import type {View} from './view'
import {colors} from './metamorph'
import {bosses} from './expedition'

const names=['月影巨狼',...bosses,'执幕人','逐日鸢','曦鬃狮','洄潮螺母','织霞狐','天衡巨像','烬冕巨龙']
const acts=['破月','风铎','炉心','起幕','掠日','焚花','回潮','幻镜','星衡','霜降']
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)}
const {sin,cos,PI}=Math
const duration=3.2

// A separate clock and actor keep the entire sequence outside Run.tick.
export class Entrance {
 private shown=new WeakSet<Enemy>()
 private seen=new Set<number>()
 private actor?:Enemy
 private time=0
 private skip=false
 private readonly layer=document.querySelector<HTMLCanvasElement>('#entrance')!
 private readonly button=document.querySelector<HTMLButtonElement>('#passIntro')!
 private readonly pen=this.layer.getContext('2d')!
 constructor(){
   this.button.onclick=()=>this.requestSkip()
 }
 get active(){return !!this.actor}
 requestSkip(){
   if(this.actor&&!this.button.hidden)this.skip=true
 }
 private key(g:Run){return 'fernfall.entrance.'+(document.body.dataset.trial?'trial0501.':'story.')+g.chapter}
 private close(){
   this.actor=undefined;this.button.hidden=this.layer.hidden=true
   document.body.classList.remove('introducing')
 }
 frame(g:Run,view:View,delta:number){
   const e=g.boss
   if(g.mode!=='play'||!e||g.dummy||e.awake||e.shift||e.hp!==e.max||this.shown.has(e)){
     if(this.actor)this.close()
     return false
   }
   if(this.actor!==e){
     this.actor=e;this.time=0;this.skip=false
     let repeat=this.seen.has(g.chapter)
     try{repeat ||= localStorage.getItem(this.key(g))==='1'||sessionStorage.getItem(this.key(g))==='1'}catch{}
     this.button.hidden=!repeat
     this.layer.hidden=false
     document.body.classList.add('introducing')
   }
   if(!document.hidden)this.time+=Math.min(delta,50)/1000
   if(this.skip||this.time>=duration){
     this.shown.add(e);this.seen.add(g.chapter)
     try{sessionStorage.setItem(this.key(g),'1')}catch{}
     try{localStorage.setItem(this.key(g),'1')}catch{}
     this.close()
     return true
   }
   this.paint(g,e,view,this.time/duration)
   return true
 }
 private paint(g:Run,source:Enemy,view:View,u:number){
   const n=g.chapter,t=this.time,settle=ease((u-.66)/.34),show=1-settle
   const e={...source,clock:source.clock+t,target:{...source.target}}
   const scene:Run=Object.assign(Object.create(g),{time:g.time+t,enemies:[e],player:{...g.player},shake:0})
   const fly=1-ease(u/.49),arc=sin(PI*clamp(u/.49))
   // Damped settling on the presentation copy only, leaving AI clocks untouched.
   const phase=clamp((u-.49)/.17)
   const settleWeight=sin(PI*phase)**2
   if(n===2||n===8||n===9)e.y+=4*settleWeight
   else if(n===0||n===1||n===5||n===7)e.x+=e.face*5*settleWeight
   switch(n){
    case 0: e.x+=100*fly;e.y-=74*fly+91*arc;break
    case 1: e.x+=56*fly;e.y-=18*Math.abs(sin(fly*PI*2));break
    case 2: e.y-=115*fly*fly;e.flash=u>.43&&u<.48?.05:0;break
    case 3: e.y-=145*fly-12*sin(PI*u*5)*show;break
    case 4: e.x-=250*fly;e.y-=168*fly+45*arc;break
    case 5: e.x+=130*fly;e.y-=55*arc;break
    case 6: e.x+=85*fly;e.y+=98*fly;break
    case 7: e.x-=130*fly;e.y-=64*arc;break
    case 8: e.y-=170*fly*fly;break
    case 9: e.x+=65*fly;e.y-=192*fly+36*arc;break
   }
   view.render(scene,scene.time)
   const p=this.pen,ink=colors[n],scale=1+show*(n===9?.65:1.03)
   const w=640/scale,h=360/scale
   const left=Math.min(640-w,Math.max(0,source.x-g.camera-w*.72))
   const top=Math.min(360-h,Math.max(0,source.y-g.cameraY-h*.72))
   const x=(e.x-g.camera-left)*scale,y=(e.y-g.cameraY-top)*scale
   p.setTransform(2,0,0,2,0,0)
   p.drawImage(view.pen.canvas,left*view.pen.canvas.width/640,top*view.pen.canvas.height/360,w*view.pen.canvas.width/640,h*view.pen.canvas.height/360,0,0,640,360)
   p.save()
   p.globalAlpha=show
   const shade=p.createLinearGradient(0,0,366,0)
   shade.addColorStop(0,'#030719ed');shade.addColorStop(1,'#070b1b00')
   p.fillStyle=shade;p.fillRect(0,0,640,360)
   p.strokeStyle=ink;p.fillStyle=ink;p.lineWidth=1
   const line=(a:number,b:number,c:number,d:number)=>{p.beginPath();p.moveTo(a,b);p.lineTo(c,d);p.stroke()}
   const ring=(a:number,b:number,r:number,start=0,end=2*PI)=>{p.beginPath();p.arc(a,b,r,start,end);p.stroke()}
   p.save();p.globalAlpha=show*.74
   if(n===0){
     for(let i=0;i<3;i++)ring(x,y-66,79+i*5,-2.6+t*.5,-1+t*.5)
   }else if(n===1){
     for(let i=0;i<5;i++){const v=(t*.55+i/5)%1;p.globalAlpha=(1-v)*show;ring(x,y-96,30+v*86,-2.8,-.34)}
   }else if(n===2){
     const a=clamp((u-.32)*5);p.shadowColor=ink;p.shadowBlur=16
     for(let i=0;i<8;i++)ring(x,y-67,22+a*36,i*PI/4+t,i*PI/4+t+a*.56)
   }else if(n===3){
     for(const side of [-1,1])for(let i=0;i<4;i++)line(x+side*(50+i*43),0,x+side*(15+i*11),y-100+i*17)
   }else if(n===4){
     for(let i=0;i<7;i++)line(x-48-i*12,y-72-i*3,x-177-i*17,y-127-i*6)
   }else if(n===5){
     for(let i=0;i<48;i++){const a=(t*.49+i*.618)%1;p.fillRect(x+sin(i*17)*124+a*32,y-169*a,1+i%3,5*(1-a))}
   }else if(n===6){
     for(let i=0;i<4;i++)for(let j=0;j<640;j+=4){
       const wave=(v:number)=>y+10+i*5+sin(v*.034+t*5+i)*6
       line(j,wave(j),j+4,wave(j+4))
     }
   }else if(n===7){
     for(let i=0;i<3;i++){const a=28+i*19+sin(t*4)*7;p.beginPath();p.ellipse(x,y-75,a,87,t*.57+i*PI/3,0,PI*2);p.stroke()}
   }else if(n===8){
     for(let i=0;i<24;i++){const a=i*PI/12+t*.45;line(x+88*cos(a),y-78+88*sin(a),x+100*cos(a),y-78+100*sin(a))}
   }else{
     for(let i=0;i<65;i++){const b=(i*53+t*(28+i%7*6))%360,a=(i*149+sin(i+t)*12)%640;p.fillStyle=i%3?ink:'#fff';p.fillRect(a,b,1+i%2,1+i%2)}
   }
   p.restore()
   p.fillStyle='#040715';p.fillRect(0,0,640,25);p.fillRect(0,335,640,25)
   p.translate(48-20*(1-ease(u*4)),0);p.globalAlpha=show*ease(u*5)
   p.fillStyle=ink;p.font='bold 12px Microsoft YaHei,sans-serif'
   p.fillText('夜 班   /   '+String(n+1).padStart(2,'0')+'     ·     '+acts[n],0,133)
   p.font='bold 35px Microsoft YaHei,sans-serif';p.fillStyle='#fff5d9'
   p.fillText(names[n],-2,185)
   line(0,204,156*ease(u*3),204)
   p.fillStyle='#c5d6e3';p.font='13px Microsoft YaHei,sans-serif';p.fillText(g.map.name,0,230)
   p.restore()
 }
}

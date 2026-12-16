import type {Run,Enemy} from './run'

export const forms=['赤月狂狼','森息再生','熔甲过载','十偶夜宴','日轮星雨','烈阳火狮','回潮双浪','镜影分身','逆时星轨','白霜龙冕']
export const colors=['#ff3636','#54ff99','#ffae49','#ff759d','#fff391','#ff6321','#47faff','#ff9bd5','#ffde69','#98eaff']
export type Pattern='sun'|'iceArrow'|'iceFlame'|'crown'|'spark'|'tide'|'mirror'|'reverse'
export function landCast(g:Run,b:Orb,end:{x:number,y:number}){
 end.y=276-b.radius;b.grounded=true;b.gravity=b.wave=undefined
 const rebound=b.pattern==='iceArrow'||b.pattern==='spark'||b.style==='pearl'
 b.vx=(Math.sign(b.vx)||Math.sign(320-b.x)||1)*Math.max(154,Math.abs(b.vx))
 b.vy=rebound?-Math.max(90,Math.abs(b.vy)*.65):0
 b.life=Math.max(b.life,rebound?.54:1.05)
 g.burst(end.x,end.y,b.pattern==='iceArrow'?'#aaffff':'#ffcf86',4)
}
export type Orb=Run['bullets'][number]
export function orb(g:Run,pattern:Pattern,x:number,y:number,vx:number,vy:number,radius=5,light=false){
 g.bullets.push({pattern,x,y,vx,vy,life:5,age:0,radius,light,hostile:true,fxTier:'boss',style:'orb'})
}
export function startShift(g:Run,e:Enemy){
 if(e.awake||e.shift||!e.hp)return
 Object.assign(e,{shift:2,eclipseAt:g.time,phase:'idle',time:0,round:0,rotation:0,speed:0,attack:0,launchX:e.x,launchY:e.y,
  echo:false,followUp:false,high:undefined,perch:undefined,frozen:0,burn:undefined,recoveryHold:undefined,barrier:0})
 for(const b of g.bullets)if(b.hostile)b.life=0
 g.heat.length=0
 if(g.valley){g.valley.wake.length=0;g.valley.impact=undefined}
 g.sound((['howl','bell','forge','snapStrings','kiteRise','corona','undertow','nine','zenith','eclipse'] as const)[g.chapter])
}
function troupe(g:Run,e:Enemy){
 g.theatre!.director=e
 g.target=undefined
 g.enemies=Array.from({length:10},(_,i):Enemy=>{
   const x=41+i*62,hp=g.budget.hp
   return {x,y:276,home:276,face:g.player.x<x?-1:1,phase:'idle',kind:i===1||i===8?'sentry':'hound',
     fxTier:'ordinary',spawn:100+i,counted:true,summon:true,clock:i,flash:0,hp,max:hp,time:.32+i%4*.16,round:0,attack:0,
     min:24,maxX:616,patrol:1,followUp:false,speed:0,target:{x,y:276}}
 })
 g.burst(e.x,e.y-47,'#ffa17a',25)
}
export function returnDirector(g:Run){
 const s=g.theatre,e=s?.director
 if(!s||!e||g.enemies.filter(b=>b.summon&&b.hp>0).length>2)return
 s.director=undefined
 e.x=g.player.x<320?510:130;e.y=276;e.time=0
 g.enemies.push(e);g.sound('stageFall');g.burst(e.x,226,'#ffc07c',26)
}
export function transform(g:Run,e:Enemy){
 const n=g.chapter
 if(!e.awake&&e.hp<=e.max/2&&!e.shift)startShift(g,e)
 if(e.shift){
   const u=Math.min(1,(g.time-e.eclipseAt!+1e-9)/2),k=u*u*(3-2*u)
   e.clock+=1/120;e.shift=2*(1-u);e.flash=Math.max(0,e.flash-1/120)
   e.y=e.launchY!+((n===3?102:n===4?124:276)-e.launchY!)*k
   if(n===3||n===4)e.x=e.launchX!+(320-e.launchX!)*k
   if(u<1)return true
   e.awake=true;e.shift=undefined;e.awakeAt=g.time;e.time=.08
   if(n===2)e.barrier=g.budget.barrier
   if(n===3)troupe(g,e)
   if(n===9)e.hp=e.max
   g.burst(e.x,e.y-41,colors[n],24)
   g.sound((['snarl','chime','flare','winch','kiteWing','flare','surgeSea','nine','tickStar','iceDragon'] as const)[n])
   return true
 }
 if(!e.awake||e.awakeAt===undefined)return false
 const f=Math.round((g.time-e.awakeAt)*120)
 if(n===1&&f>0&&f%600===0){
   e.hp=Math.min(e.max,Math.round((e.hp+e.max*.02)*1000)/1000)
   g.burst(e.x,e.y-33,'#62ff97',13);g.sound('chime')
 }
 if(n===5)e.burn=undefined
 return false
}
// Keep the burst outside the projectile filter so new arrows survive the current frame.
export function flight(g:Run,b:Orb,next:Orb[]){
 if(!b.pattern)return
 const t=b.age=(b.age??0)+1
 if(b.pattern==='reverse'&&t===103){b.vx*=-1;b.vy*=-1;g.burst(b.x,b.y,'#ffe274',5)}
 if(b.pattern==='crown'&&t===84){
   g.sound('iceBreak');g.burst(320,53,'#a2f4ff',28);g.shake=.13
   for(let i=0;i<24;i++){
     const a=(i+.5)*Math.PI/12
     next.push({x:320,y:53,vx:250*Math.cos(a),vy:250*Math.sin(a),hostile:true,fxTier:'boss',pattern:'iceArrow',light:true,radius:4,life:3,age:0})
   }
   return true
 }
 return false
}

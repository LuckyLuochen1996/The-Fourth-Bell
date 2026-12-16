import {extend} from './skyways'
import {orb} from './metamorph'
import {castle,torches,embers,castleStep} from './finale'
import {zenith,dials,stars,solarStep} from './zenith'
import {market,shrines,knots,spin} from './cloud'
import {buoys,pearls,harbor,docks} from './harbor'
import {lanterns,buds,sprays,meadow} from './bloom'
import type {Block,MapData} from './maps'
import type {Run,Enemy} from './run'

export const flags=[1390,2870,4410]
export const drafts=[594,1716,3030,3820]
export const feathers=[[1030,119],[2260,123],[3480,112]]
export const cliffs=[1148,1972,2780,3340,4168]
export const falling=(t:number,i:number)=>{const u=(t+.86*i)%3.8;return u>=2.3&&u<=3.02}
export function stone(t:number,i:number){
 const u=(t+.86*i)%3.8
 return u<1.55?-60:u<2.3?22+Math.sin(u*51)*2:u<3.02?22+246*((u-2.3)/.72)**2:268+510*(u-3.02)
}
export type PassId=5|6|7|8|9|10
export const nextPass=(id:PassId):PassId|undefined=>id===10?undefined:id===9?10:id===8?9:id===7?8:id===6?7:6
export const routes={
  5:{name:'晴岚峡道',boss:'逐日鸢',phase:'烈风',beacon:'风标',entry:'谷口',gem:'风羽',hp:350,atk:100,prior:'执幕人',gain:120,power:40,flags,items:feathers,ore:3,prize:90},
  6:{name:'蜜阳花田',boss:'曦鬃狮',phase:'日冕',beacon:'蜜灯',entry:'田埂',gem:'蜜晶',hp:490,atk:150,prior:'逐日鸢',gain:140,power:50,flags:lanterns,items:buds,ore:4,prize:110},
  7:{name:'霞帆盐港',boss:'洄潮螺母',phase:'满潮',beacon:'潮灯',entry:'盐埠',gem:'潮珠',hp:650,atk:210,prior:'曦鬃狮',gain:160,power:60,flags:buoys,items:pearls,ore:5,prize:130},
  8:{name:'绯灯云市',boss:'织霞狐',phase:'九焰',beacon:'绫灯',entry:'云阶',gem:'霞结',hp:830,atk:280,prior:'洄潮螺母',gain:180,power:70,flags:shrines,items:knots,ore:6,prize:150},
  9:{name:'金曜星台',boss:'天衡巨像',phase:'逆时',beacon:'星钟',entry:'星轨',gem:'星钥',hp:1030,atk:360,prior:'织霞狐',gain:200,power:80,flags:dials,items:stars,ore:7,prize:170},
  10:{name:'星烬王城',boss:'烬冕巨龙',phase:'天蚀',beacon:'龙炬',entry:'城门',gem:'焰晶',hp:1250,atk:450,prior:'天衡巨像',gain:220,power:90,flags:torches,items:embers,ore:8,prize:200}
}
export const passId=(s:{routeId?:PassId,bloom?:boolean}):PassId=>s.routeId??(s.bloom?6:5)
function canyon(arena:boolean){
 const blocks:Block[]=[]
 const add=(left:number,right:number,top:number,ledge=false,fragile=false)=>blocks.push({left,right,top,ledge,fragile})
 if(arena){
   add(0,640,276)
 }else{
   for(const [l,r,y] of [[0,710,276],[842,1480,276],[1480,1680,235],[1680,1830,276],[1950,2380,276],[2380,2550,228],[2550,3110,276],[3250,3600,276],[3600,3750,237],[3750,3940,276],[4060,4620,276]])add(l,r,y)
   for(const [l,r,y] of [[242,445,211],[506,652,165],[720,873,134],[965,1108,119],[1198,1354,197],
     [1480,1657,156],[1785,1946,147],[1998,2152,181],[2187,2332,123],[2388,2542,151],[2594,2720,209],[2800,2905,141],
     [2955,3076,204],[3130,3272,135],[3390,3540,112],[3608,3768,178],[3910,4088,110],[4234,4360,184]])add(l,r,y,true)
   for(const [x,end,count] of [[710,842,3],[1830,1950,2],[3110,3250,4],[3940,4060,3]]){ const w=(end-x)/count; for(let i=0;i<count;i++)add(x+i*w,x+(i+1)*w,276,true,true) }
 }
 const map:MapData={number:'05',name:arena?'回风崖':'晴岚峡道',width:arena?640:4620,required:0,blocks,boards:[],spikes:[],
   boxes:arena?[[36,276],[604,276]]:[[395,211],[931,276],[1580,235],[2080,181],[2700,276],[3510,276],[4036,110],[4400,276]],
   foes:arena?[['wolf',468,276]]:[
    ['hound',434,276],['owl',820,134],['hound',1300,197],['owl',1607,156],
    ['hound',1784,276],['hound',2098,181],['owl',2490,151],['hound',2706,276],
    ['owl',2840,141],['hound',3536,276],['owl',3688,178],['hound',3892,276],['owl',4280,184]]}
 return map
}
export function valley(arena=false,id:PassId=5){
 const map=id===10?castle(arena):id===9?zenith(arena):id===8?market(arena):id===7?harbor(arena):id===6?meadow(arena):canyon(arena)
 if(!arena)extend(map,id)
 return {id,side:0,relics:0,route:routes[id],wake:[] as {x:number,y:number,t:number}[],impact:undefined as undefined|{x:number,y:number,t:number,kind:number},map,arena,flag:0,plumes:0,campaign:false,direct:false}
}
export type Valley=ReturnType<typeof valley>

export function passStep(g:Run,hurt:()=>void){
 const s=g.valley!,a=g.player
 if(s.arena||s.side)return
 if(s.id===10)castleStep(g,hurt)
 else if(s.id===9)solarStep(g,hurt)
 else if(s.id===8)spin(g,hurt)
 else if(s.id===7)docks(g,hurt)
 else if(s.id===6)sprays(g,hurt)
 else for(const [i,x] of cliffs.entries()){
   if(Math.abs(a.x-x)>370)continue
   const y=stone(g.time,i)
   if(y>0&&stone(g.time-1/120,i)<0)g.sound('crack')
   if(y>=268&&stone(g.time-1/120,i)<268){g.sound('slam');g.burst(x,272,'#f9c27b',10)}
   if(falling(g.time,i)&&Math.abs(a.x-x)<20&&a.y>=y-13&&a.y-33<=y+13&&!a.roll)hurt()
 }
 if(!a.hp)return
 for(const [i,[x,y]] of s.route.items.entries()){
   if(!(s.plumes&(1<<i))&&Math.abs(a.x-x)<21&&Math.abs(a.y-y)<25){
     s.plumes|=1<<i;g.shield++;g.sound('archive');g.burst(x,y-20,'#fff9b1',16)
   }
 }
 for(const x of s.route.flags)if(x>s.flag&&a.floor&&a.y===276&&Math.abs(x-a.x)<32){
   s.flag=x
   g.sound('ignite');g.burst(x,231,'#ffe790',16);g.notify(s.route.beacon+' · '+g.map.name)
 }
}

// A folded wing commits the dive. A spread wing announces a volley.
export function kite(g:Run,e:Enemy,hit:(heavy:boolean)=>void){
 const dt=1/120,a=g.player,s=g.valley!
 while(s.wake.length&&g.time-s.wake[0].t>.21)s.wake.shift()
 if(e.phase==='strike'&&e.attack!==1){
   const prev=s.wake[s.wake.length-1]
   if(!prev||g.time-prev.t>=.016)s.wake.push({x:e.x,y:e.y-28,t:g.time})
 }
 e.clock+=dt;e.flash=Math.max(0,e.flash-dt);e.time=Math.max(0,e.time-dt)
 const needles=(indices:number[],light=false)=>{
   const angle=Math.atan2(e.target.y-e.y+26,e.target.x-e.x)
   for(const i of indices)g.bullets.push({x:e.x,y:e.y-26,vx:224*Math.cos(angle+i*.29),vy:224*Math.sin(angle+i*.29),life:3,radius:light?4:5,light,style:'feather',fxTier:'boss',hostile:true})
 }
 const rest=(n:number)=>{e.phase='rest';e.time=n;e.recoveryHold=undefined}
 if(e.phase==='rest'){
   if(!e.time&&e.recoveryHold){e.time=e.recoveryHold;e.recoveryHold=0}
   else if(!e.time){e.phase='idle';e.time=.22}
   return
 }
 if(e.phase==='idle'){
   e.face=a.x<e.x?-1:1
   if(e.time)return
   e.attack=(e.awake?[1,0,2,0,1]:[0,1,2])[e.round++%(e.awake?5:3)]
   e.phase='warn';e.time=e.windup=e.attack===1?1.02:e.awake?.71:.9
   e.launchX=e.x;e.launchY=e.y
   e.target={x:Math.max(55,Math.min(585,a.x+e.face*65)),y:a.y-18}
   g.sound(e.attack===1?'kiteFan':'kiteWing');return
 }
 if(e.phase==='warn'){
   const u=1-e.time/e.windup!
   e.y=e.launchY!-(e.launchY!-(e.attack===2?175:124))*Math.sin(u*Math.PI/2)
   if(e.attack===1&&e.awake)e.x=e.launchX!+(320-e.launchX!)*u*u*(3-2*u)
   if(e.time>.35)e.target={x:Math.max(45,Math.min(595,a.x+(e.attack===0?e.face*65:0))),y:a.y-18}
   if(e.time)return
   e.phase='strike';e.time=e.attack===0?.56:.42
   if(e.attack===1){
     if(e.awake)e.time=1.55
     else needles([-2,-1,0,1,2])
     s.impact={x:e.x,y:e.y-26,t:g.time,kind:1};g.sound('kiteVolley')
   }else g.sound('kiteDive')
   return
 }
 if(e.attack===1&&e.awake){
   for(let row=0;row<5;row++){
     const at=1.5-row*.31
     if(e.time>at||e.time+dt<=at)continue
     for(let j=-5;j<=5;j++){
       const angle=Math.PI/2+j*.227+Math.sin(row*1.7)*.113
       orb(g,'spark',e.x,e.y-32,196*Math.cos(angle),196*Math.sin(angle),3,true)
     }
     g.sound('kiteVolley')
   }
 }
 if(e.attack===0){
   const u=1-e.time/.56
   e.x=e.launchX!+(e.target.x-e.launchX!)*u
   e.y=124+152*Math.min(1,Math.sin(u*Math.PI*.7)/Math.sin(Math.PI*.7))
   if(!a.roll&&Math.abs(a.x-e.x)<43&&a.y>e.y-49&&a.y<e.y+27)hit(true)
 }else if(e.attack===2)e.y=175+101*(1-e.time/.42)**2
 if(e.time)return
 if(e.attack!==1)s.impact={x:e.x,y:276,t:g.time,kind:e.attack}
 if(e.attack===2){
   g.sound('slam');g.shake=.11
   for(const d of [-1,1])g.bullets.push({x:e.x,y:263,vx:268*d,vy:0,life:3,radius:6,hostile:true,style:'blade',fxTier:'boss'})
   if(!a.roll&&Math.abs(a.x-e.x)<58&&a.y>235)hit(true)
 }
 rest(e.attack===1?.67:1.02)
}

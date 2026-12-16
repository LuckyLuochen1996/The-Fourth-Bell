import type {MapData} from './maps'
import type {Run} from './run'
import {line,glow,poly,type Pen} from './pixels'
// x, landing height, half width, occupant. Branches start at a spine index.
type Step=[number,number,number,('hound'|'owl'|'mantis')?]
type Plan={path:Step[],spurs:[number,Step[]][],color:string,name:string}
export const plans:Record<number,Plan>={
 5:{name:'回风泉',color:'#70fff4',
 path:[[1030,-8,61],[1210,-77,64],[1400,-145,92,'hound'],[1620,-113,45],[1820,-52,56],[2040,-91,86,'owl'],[2260,-9,62],[2450,-65,47],[2640,-125,65],[2860,-172,88,'hound'],[3070,-114,45],[3280,-65,85,'owl'],[3480,-16,65]],
 spurs:[[2,[[1220,-205,54],[1030,-190,81]]],[9,[[2680,-221,49],[2470,-195,73]]]]},
 6:{name:'蜜萼',color:'#ffdb61',
 path:[[864,16,64],[1060,-42,73],[1250,-102,82,'owl'],[1450,-47,57],[1650,6,88,'hound'],[1830,-55,46],[2000,-98,65],[2190,1,61],[2390,-67,81,'hound'],[2590,-124,64],[2800,-66,48],[2990,-18,77,'owl'],[3190,-85,81],[3380,-151,75,'mantis'],[3570,-77,56],[3750,5,68]],
 spurs:[[2,[[1440,-172,57],[1640,-206,82,'hound'],[1830,-171,55]]],[9,[[2800,-194,75],[2990,-146,65]]]]},
 7:{name:'吊索',color:'#80eaff',
 path:[[910,-5,69],[1100,-83,53],[1290,-151,72,'hound'],[1490,-90,42],[1695,-23,93],[1890,-94,54],[2090,-69,80,'owl'],[2290,-11,62],[2490,-93,54],[2690,-165,71,'mantis'],[2890,-108,52],[3090,-49,91],[3290,-122,61],[3490,-182,75,'hound'],[3690,-95,55],[3890,0,61]],
 spurs:[[2,[[1100,-220,50],[910,-161,70]]],[9,[[2490,-226,48],[2290,-165,79,'hound']]]]},
 8:{name:'绯鼓',color:'#ff9abb',
 path:[[882,-12,66],[1060,-86,60],[1240,-24,76,'hound'],[1420,-87,55],[1600,-150,78,'owl'],[1790,-84,64],[1980,-148,56],[2170,-80,50],[2360,-9,66],[2560,-79,72],[2760,-22,71,'hound'],[2960,-85,58],[3170,-157,84,'mantis'],[3380,-94,58],[3590,-164,62],[3800,-84,63],[4000,-11,68]],
 spurs:[[1,[[1240,-157,67],[1420,-218,58]]],[9,[[2760,-149,58],[2960,-216,60,'owl']]]]},
 9:{name:'星轨',color:'#ffdf7e',
 path:[[900,-10,68],[1090,-90,47],[1280,-162,74,'mantis'],[1470,-90,46],[1660,-18,64],[1850,-89,48],[2040,-160,74,'owl'],[2230,-85,45],[2430,-2,63],[2630,-80,48],[2830,-153,78,'mantis'],[3030,-83,50],[3230,-16,62],[3420,-90,58,'hound'],[3610,-164,74,'owl'],[3800,-86,48],[3990,-6,64]],
 spurs:[[2,[[1480,-226,56],[1660,-172,76,'hound'],[1850,-226,55]]],[10,[[3030,-221,55],[3230,-158,80,'mantis'],[3420,-223,54]]]]},
}
export function extend(m:MapData,id:number){
 const plan=plans[id]
 if(!plan)return
 const add=([x,y,w,kind]:Step)=>{
  const fragile=id===5&&[1620,2450,3070].includes(x)
  m.blocks.push({left:x-w,right:x+w,top:y,ledge:true,fragile})
  if(kind)m.foes.push([kind,x,y])
 }
 plan.path.forEach(add)
 // Side steps join the observation decks without covering the drop shafts.
 if(id===9){add([1566,65,43]);add([3338,66,43])}
 for(const [,branch] of plan.spurs){
  branch.forEach(add)
  const [x,y]=branch[branch.length-1]
  m.boxes.push([x,y])
 }
}
export function portEnd(s:NonNullable<Run['valley']>,i:number){
 if(s.id===8)return plans[8].path[i===0?7:13]
 return s.route.items[i+1]
}
export function spring(g:Run){
 const s=g.valley
 if(!s||s.arena||!plans[s.id])return false
 return s.route.items.slice(0,2).some(([x,y],i)=>Math.abs(g.player.x-x)<30&&g.player.y===y&&g.loot[g.loot.length-2+i]?.taken)
}
export function skyArt(p:Pen,g:Run){
 const s=g.valley
 if(!s||s.arena)return
 const plan=plans[s.id]
 if(!plan)return
 const c=plan.color
 for(const [i,[x,y]] of s.route.items.entries()){
  if(Math.abs(x-g.camera-320)>380)continue
  const active=i<2&&g.loot[g.loot.length-2+i]?.taken
  const top=plan.path.find(a=>a[0]===x)![1]
  for(const d of [-1,1]){
   line(p,c+'64',x+d*34,top+11,x+d*34,y-12)
   for(let j=0;j<5;j++){
    const v=(j*.2+g.time*(active?.95:.27))%1,Y=y-8-v*(y-top-17),X=x+d*(30+4*Math.sin(v*6.28))
    line(p,active?'#fffad9':c+'ab',X,Y,X-d*2,Y+(active?13:4),active?2:1)
   }
  }
  if(s.id!==8&&i>0&&g.loot[g.loot.length-3+i]?.taken){
   for(const d of [-1,1])poly(p,c,[x+d*42,y-46,x+d*26,y-46,x+d*34,y-30])
  }
  if(active){glow(p,x,y-4,30,c+'99');line(p,c,x-29,y-2,x+29,y-2,3)}
 }
 if(s.id===8)for(const i of [0,1]){
  const [x,y]=portEnd(s,i)
  const active=g.loot[g.loot.length-2+i]?.taken
  for(const d of [-1,1]){
   line(p,'#60223e',x+d*34,y,x+d*34,y-34,4)
   poly(p,active?'#ffefb4':'#a25572',[x+d*42,y-35,x+d*26,y-35,x+d*34,y-18])
  }
  if(active)glow(p,x,y-4,28,'#ff78a59a')
 }
 for(const [,branch] of plan.spurs){
  const [x,y]=branch[branch.length-1]
  if(Math.abs(x-g.camera-320)>396)continue
  for(const d of [-1,1]){
   line(p,'#261930',x+d*45,y,x+d*45,y-44,4)
   poly(p,c,[x+d*53,y-43,x+d*37,y-43,x+d*45,y-27])
  }
  line(p,c,x-52,y-43,x+52,y-43,2)
 }
}

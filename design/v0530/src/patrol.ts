import type {MapData} from './maps'
import type {Zone} from './expedition'
export const names=['原境','雾枝','潮痕','余照','星隙']
export const valid=(n:number)=>Number.isInteger(n)&&n>=0&&n<names.length
export const locations=['汐灯街口','断电高架','暗渠泵站','风铎林海','苔井回廊','熔潮船坞','赤锈沉舱']
export const colors=['','#6affd3','#72d6ff','#ffba73','#de9bff']
export const badge=(route:number,name:string)=>route*10+locations.indexOf(name)
const archive=new Set<number>()
const key='fernfall.patrol.1'
try{
 const list=JSON.parse(localStorage.getItem(key)||'[]')
 if(Array.isArray(list))for(const n of list)if(Number.isInteger(n)&&n>=10&&n<47&&n%10<7)archive.add(n)
}catch{}
export const found=(route:number,name:string)=>archive.has(badge(route,name))
export function stamp(route:number,name:string){
 archive.add(badge(route,name))
 try{localStorage.setItem(key,JSON.stringify([...archive]));return true}catch{return false}
}
export const progress=(route:number)=>locations.filter(name=>found(route,name)).length
// Use four disjoint bands of supported ledges. Never put a collectible on a moving or fragile platform.
export function perch(z:MapData,route:number){
 const i=locations.indexOf(z.name)
 if(!route||i<0)return
 const decks=z.blocks.filter(b=>b.ledge&&!b.fragile&&b.top>=(i<3?100:125)&&b.top<=220&&b.right-b.left>=70&&b.left<((z as Zone).ascent??z.width)&& !('patrol' in b)).sort((a,b)=>a.left-b.left)
 const b=decks[Math.floor((((route-1+i)%4)+.5)*decks.length/4)]
 if(!b)return
 const x=Math.round((b.left+b.right)/2)
 return {x,y:i<3?b.top:b.top-55}
}
export function vary(z:Zone,route:number):Zone{
 const point=perch(z,route)
 if(!point)return z
 const {x,y}=point
 const branch={left:x-40,right:x+40,top:y,ledge:true,patrol:true}
 const foes=structuredClone(z.foes)
 // Swap perches of airborne enemies without changing species, IDs or totals.
 const air=foes.map(([kind],i)=>kind==='eye'||kind==='owl'?i:-1).filter(i=>i>=0)
 const a=air[(route-1)%air.length],b=air[route%air.length]
 if(a!==b){
   const [,ax,ay]=foes[a]
   foes[a]=[foes[a][0],foes[b][1],foes[b][2]]
   foes[b]=[foes[b][0],ax,ay]
 }
 return {...z,foes,blocks:[...z.blocks,branch]}
}

import {valid} from './patrol'
import {fresh,worlds,beacons,retreat,type Journey} from './expedition'
import {traits,type Growth,type Trait} from './traits'
import type {freshBoons} from './run'
export type Crossing={boons?:ReturnType<typeof freshBoons>,owned?:Trait[],trip:Journey,upgrades:Growth[],shield:number,kills:number,elapsed:number,melee:boolean,ammo:number,reserve:number}
export const slot='fernfall.crossing.1'
export function initial(world=0):Crossing{
 return {trip:fresh(world),upgrades:[],shield:0,kills:0,elapsed:0,melee:false,ammo:12,reserve:48}
}
export function readTrip(key=slot):Crossing|undefined{
 try{
  const data=JSON.parse(localStorage.getItem(key)||'null') as Crossing
  if(!data)return
  const j=data.trip,z=worlds[j.world]?.[j.layer]
  // V0.20 checkpoints predate survey data and the hidden passage.
    if(!valid(j.patrol??0))throw Error()
  j.depth??=0
  j.seen??=[]
  j.lit??=[]
  j.credited??=Array.isArray(j.slain)?[...j.slain]:[]
  if(!Number.isInteger(j.world)||!Number.isInteger(j.layer)||![0,1,2].includes(j.depth)||
    (j.layer===3&&!j.depth)||!Array.isArray(j.seen)||j.seen.length>1200||
    !j.seen.every(n=>Number.isInteger(n)&&n>=0&&n<3500))return
  if(data.owned&&(!Array.isArray(data.owned)||!data.owned.every(k=>Object.hasOwnProperty.call(traits,k))))return
  if(!z||j.ride||![0,1,2,3].includes(j.keys)||![j.spent,j.slain,j.taken,data.upgrades].every(Array.isArray)||
    ![data.shield,data.kills,data.elapsed,data.ammo,data.reserve,j.spawn].every(n=>Number.isFinite(n)&&n>=0)||
    !z.blocks.some(b=>j.spawn>=b.left&&j.spawn<=b.right&&(b.top===276||j.depth>0&&z.sites.some(s=>s.kind==='pass'&&s.x===j.spawn&&s.y===b.top)))||
    !data.upgrades.every(k=>['ember','force','mag','vigor'].includes(k)))return
  const lamps=beacons(j.world)
  if(!Array.isArray(j.lit)||new Set(j.lit).size!==j.lit.length||!j.lit.every(x=>lamps.some(b=>b.x===x))||
     !Array.isArray(j.credited)||!j.credited.every(v=>typeof v==='string'))return
  if(j.layer===2){retreat(j);j.slain=[]}
  return data
 }catch{return}
}

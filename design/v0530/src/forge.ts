import {newGrowth,giftFactor} from './progression'
export type Tool='gun'|'blade'
export type Forge=Record<Tool,number>
export type Stat='attack'|'life'|'crit'
export type Track=Tool|Stat
export const attributes=()=>({...newGrowth(),clears:0,defeated:0,attack:0,life:0,crit:0,revive:false,moons:0,skinGun:0,skinBlade:0,tonics:0})
export type Attributes=ReturnType<typeof attributes>
export const stageOf=(level:number)=>Math.min(9,Math.floor(level/10))
export const levelLabel=(level:number)=>stageOf(level)+'阶 '+(level%10)+'级'
export const cap=90
export const rounds=(level:number)=>level>=10?3:0
export function growthAt(lv:number){
  const k=stageOf(lv)
  return 5*k*(k+1)+(lv%10)*(k+1)
}
export const weapon=(tool:Tool,lv:number)=>5+growthAt(lv)+(tool==='blade'?lv*.5:0)
export const attack=(a:Attributes)=>(10+growthAt(a.attack))*giftFactor(a,3)
export const health=(a:Attributes)=>Math.round((100+10*a.life)*giftFactor(a,2))
export const critical=(a:Attributes)=>20+a.crit+(a.crit>=15?10:0)
export const severity=(a:Attributes)=>a.crit>=20?2.25:a.crit>=10?2:a.crit>=5?1.9:1.75
export const might=(a:Attributes)=>Math.min(20,Math.floor(a.attack/5)*5)
export const limit=(a:Attributes)=>Math.min(cap,10*stageOf(Math.min(a.attack,a.life))+9)
export const cost=(k:Track,lv:number)=>{
  if(lv>=(k==='crit'?20:cap))return 0
  return (k==='crit'?6:k==='attack'?4:3)*2**stageOf(lv)
}
export function requirement(a:Attributes,k:Track,next:number){
  if(next>(k==='crit'?20:cap))return '已达试玩上限'
  if((k==='gun'||k==='blade')&&next>limit(a))return '角色阶位不足 · 攻击、生命均需达到 Lv.'+(stageOf(next)*10)
  return ''
}
// Fixed encounter budgets by chapter. No equipment reads in this table.
export const chapters=[
 // ordinary HP, shot, melee, elite, boss, heavy, boss HP, barrier, fracture
 [125,13,18,29,37,59,3600,1400,12],
 [330,19,25,39,50,83,7600,6000,36],
 [760,28,36,56,72,117,15500,19200,90],
 [1560,38,48,75,104,155,32000,26400,155],
 [2700,48,60,94,132,188,52000,26000,155],
 [4100,60,75,115,162,230,83000,39000,155],
 [5900,73,91,138,196,278,132000,55000,155],
 [8100,88,109,165,232,330,204000,74000,155],
 [10500,105,130,196,270,384,306000,96000,155],
 [13400,124,153,230,320,456,450000,120000,155]
].map(([hp,ranged,melee,elite,boss,heavy,durability,barrier,fracture])=>({hp,ranged,melee,elite,boss,heavy,durability,barrier,fracture,trap:melee}))

// A random phase of a renewal process. A length-biased starting interval
// prevents either an opening guaranteed crit or a penalty on short fights.
export class Rhythm{
  left=0
  private rate=0
  next(rate:number){
    const avg=100/rate,low=Math.floor(avg),p=avg-low
    if(rate!==this.rate){
      this.rate=rate
      const u=Math.random()
      const interval=rate===20?(u<.2?4:u<.7?5:6):low+Number(u<p*(low+1)/avg)
      this.left=1+Math.floor(Math.random()*interval)
    }
    if(--this.left>0)return false
    const u=Math.random()
    this.left=rate===20?(u<.25?4:u<.75?5:6):low+Number(u<p)
    return true
  }
}

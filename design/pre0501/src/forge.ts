export type Tool='gun'|'blade'
export type Forge=Record<Tool,number>
export type Stat='attack'|'life'|'crit'
export type Track=Tool|Stat
export const attributes=()=>({clears:0,defeated:0,attack:0,life:0,crit:0,revive:false,moons:0,skinGun:0,skinBlade:0,tonics:0})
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
export const attack=(a:Attributes)=>10+growthAt(a.attack)
export const health=(a:Attributes)=>100+10*a.life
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
  [100, 8,10,15,14],
  [300,17,21,32,34],
  [720,26,32,48,58],
  [1500,36,45,68,104],
  [2600,46,58,87,132],
  [3900,57,71,108,162],
  [5500,69,86,130,196],
  [7400,82,102,153,232],
  [9600,96,120,180,270],
  [12000,110,138,207,320]
].map(([hp,ranged,melee,elite,boss],i)=>({durability:i===8?115200:([450,3600,10800,21000][i]??hp*10),barrier:[1200,6000,19200,26400][i]??hp*10,fracture:[12,36,90,155,155][i]??0,hp,ranged,melee,trap:melee,elite,boss,heavy:[15,37,64][i]??Math.round(boss*1.1)}))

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

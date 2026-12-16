import type {Tool,Attributes,Forge} from './forge'
export const skillTitles={gun:['火球','火龙','焰圣剑'],blade:['回锋·折月','霜天·坠星','终钟·月蚀']}
export const ratios={
 blade:[[200,240,280,330,380,440,510,590,680],[350,410,470,550,630,720,830,950,1100],[550,640,730,850,970,1100,1250,1420,1600]],
 gun:[[180,215,250,295,340,395,450,525,600],[300,355,410,480,550,640,730,840,950],[480,560,640,745,850,975,1100,1250,1400]]
}
export const abilityCost=(i:number,n:number)=>n===0?[8,16,26][i]:n<9?15*2**(n-1):0
export const powerRatio=(k:Tool,i:number,n:number)=>(ratios[k][i][n-1]??0)/100
export const giftNames=['伤害 +5%','生命 +10%','攻击 +5%']
export const newGrowth=()=>({skills:{gun:[0,0,0],blade:[0,0,0]},gifts:Array<number>(10).fill(0)})
export function migrate(a:Attributes,f:Forge){
 if(a.skills===undefined){
  a.skills=newGrowth().skills
  for(const k of ['gun','blade'] as const){
   const rank=Math.floor(f[k]/10)
   a.skills[k]=[1,4,7].map(gate=>Math.max(0,rank-gate+1))
  }
 }
 if(a.gifts===undefined)a.gifts=newGrowth().gifts
 for(const k of ['gun','blade'] as const){
  const row=a.skills?.[k]
  if(!Array.isArray(row)||row.length!==3||row.some((n,i)=>!Number.isInteger(n)||n<0||n>9||n&&i&&!row[i-1]))throw Error('技能记录损坏')
 }
 if(!Array.isArray(a.gifts)||a.gifts.length!==10||a.gifts.some((n,i)=>!Number.isInteger(n)||n<0||n>3||n&&!(a.defeated&(1<<i))))throw Error('赐福记录损坏')
}
export const countGift=(a:Attributes,id:number)=>a.gifts.reduce((n,v)=>n+Number(v===id),0)
export const giftFactor=(a:Attributes,id:number)=>1+countGift(a,id)*(id===2?.10:.05)
export const giftSummary=(a:Attributes)=>'伤害 +'+countGift(a,1)*5+'%　生命 +'+countGift(a,2)*10+'%　攻击 +'+countGift(a,3)*5+'%'
// Rewards per map. Permanent choices and introductory prizes are granted only once.
export const payouts=[
 [1,3,20,10],[2,5,30,16],[3,8,50,22],[4,12,80,32],[6,18,125,50],
 [9,27,190,75],[15,45,310,120],[25,75,520,200],[44,132,940,360],[80,240,1650,650]
].map(([normal,elite,boss,first])=>({normal,elite,boss,first}))

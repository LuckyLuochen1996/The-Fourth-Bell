import {abilityCost,migrate} from './progression'
import type {Tool} from './forge'
import {valid} from './patrol'
import {attributes,requirement,cap,cost,limit,rounds,type Forge,type Track,type Attributes} from './forge'
import {detours} from './detours'
import {lamps as stageLamps,pulls} from "./theatre"
import {passId,valley} from './valley'
import {lamps,type PassSave,type Playbill,type Checkpoint} from './run'
import {maps,type Area} from './maps'
import {traits,isGrowth} from './traits'

import {districts,type Stash} from './satchel'
type Profile=Stash & {morningTrain?:boolean,stage?:Playbill,valley?:PassSave,stats:Attributes} & {areas:Area[],wolf:boolean,forge:Forge}
type FileData={version:1,profile:Profile,point:Checkpoint|null}
const key='fernfall.ember.v1'
function hash(text:string){
  let h=2166136261
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
  return h>>>0
}
function decode(raw:string):FileData{
  const {body,check}=JSON.parse(raw)
  if(typeof body!=='string'||hash(body)!==check)throw Error()
  const data:FileData=JSON.parse(body)
  const s=data.point
  if(data.version!==1||!Array.isArray(data.profile.areas)||!data.profile.areas.every(a=>Object.hasOwnProperty.call(maps,a)))throw Error()
  const p=data.profile
  p.forge??={gun:0,blade:0}
  for(const k of ['gun','blade'] as const){
    const n=p.forge[k]??=0
    if(!Number.isInteger(n)||n<0||n>cap)throw Error()
  }
  // Legacy forge levels keep their purchased rank, including the character prerequisite.
  const legacy=Math.max(p.forge.gun,p.forge.blade)
  p.stats??={...attributes(),clears:p.wolf?1:0,attack:legacy,life:legacy}
  const a=p.stats
  a.defeated??=(1<<a.clears)-1
  if(!Number.isInteger(a.defeated)||a.defeated<0||a.defeated>1023||a.revive&&a.life<10||a.tonics>9)throw Error()
  if(![a.life,a.attack,a.crit].every(v=>Number.isInteger(v)&&v>=0&&v<=cap)||
     ![0,1,2,3,4,5,6,7,8,9,10].includes(a.clears)||a.crit>20||legacy>limit(a)||typeof a.revive!=='boolean'||![a.moons,a.tonics].every(v=>Number.isSafeInteger(v)&&v>=0)||
     ![a.skinGun,a.skinBlade].every(v=>[0,1,2].includes(v)))throw Error()
  migrate(a,p.forge)
  const t=p.stage
  if(t!==undefined){
    if(![0,...stageLamps].includes(t.checkpoint)||![t.taken,t.slain,t.trail].every(row=>Array.isArray(row)&&row.length<500&&row.every(Number.isSafeInteger))||
      !Array.isArray(t.release)||t.release.length!==pulls.length||t.release.some(v=>typeof v!=='boolean')||
      !Array.isArray(t.owned)||!t.owned.every(k=>Object.hasOwnProperty.call(traits,k))||
      !Array.isArray(t.upgrades)||!t.upgrades.every(isGrowth)||typeof t.melee!=='boolean'||
      ![t.elapsed,t.shield,t.kills].every(n=>Number.isFinite(n)&&n>=0)||
      !Array.isArray(t.boons.paid)||!t.boons.paid.every(k=>typeof k==='string'))throw Error()
  }
  const v=p.valley
  if(v!==undefined){
    if(v.bloom!==undefined&&typeof v.bloom!=='boolean')throw Error()
    if(v.routeId!==undefined&&![5,6,7,8,9,10].includes(v.routeId))throw Error()
    const id=passId(v),{map,route}=valley(false,id)
    if(v.relics!==undefined&&(id!==10||![0,1,2,3].includes(v.relics)))throw Error()
    const indices=(row:number[],limit:number)=>Array.isArray(row)&&new Set(row).size===row.length&&row.every(n=>Number.isInteger(n)&&n>=0&&n<limit)
    if(t||!(a.defeated&(1<<(id-2)))||![0,...route.flags].includes(v.checkpoint)||!Number.isInteger(v.plumes)||v.plumes<0||v.plumes>7||
       !indices(v.slain,map.foes.length)||!indices(v.taken,map.boxes.length)||!Array.isArray(v.trail)||v.trail.length>500||!v.trail.every(Number.isSafeInteger)||
       !Array.isArray(v.owned)||!v.owned.every(k=>Object.hasOwnProperty.call(traits,k))||
       !Array.isArray(v.upgrades)||!v.upgrades.every(isGrowth)||typeof v.melee!=='boolean'||
       ![v.kills,v.shield].every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isFinite(v.elapsed)||v.elapsed<0||
       !Array.isArray(v.boons.paid)||!v.boons.paid.every(k=>typeof k==='string'))throw Error()
  }
  p.ore??=0
  if(p.morningTrain!==undefined&&typeof p.morningTrain!=="boolean")throw Error()
  p.archive??=[]
  if(!Number.isSafeInteger(p.ore)||p.ore<0||!Array.isArray(p.archive)||
     !p.archive.every(k=>districts.includes(k))||p.archive.length!==new Set(p.archive).size)throw Error()
  if(s!==null){
    if(!valid(s.patrol??0))throw Error()
    s.trails??={}
    s.towerReady??=false
    if(typeof s.towerReady!=='boolean'||typeof s.trails!=='object'||Array.isArray(s.trails)||
      !Object.values(s.trails).every(row=>Array.isArray(row)&&row.length<500&&row.every(Number.isInteger)))throw Error()
    s.shortcut??=false
    s.gemTaken??=false
    s.pathKills??=[]
    const count=detours[s.area]?.map.foes.length??0
    if(typeof s.shortcut!=='boolean'||typeof s.gemTaken!=='boolean'||!Array.isArray(s.pathKills)||
      new Set(s.pathKills).size!==s.pathKills.length||s.pathKills.some(i=>!Number.isInteger(i)||i<0||i>=count)||
      s.shortcut&&(!count||s.pathKills.length!==count))throw Error()
    s.opened??=false
    s.secured??=0
    if(typeof s.opened!=='boolean'||!Number.isSafeInteger(s.secured)||s.secured<0)throw Error()
    s.upgrades??=[]
    s.marks??=[]
    if(!Array.isArray(s.marks)||!s.marks.every(v=>Number.isFinite(v.left)&&Array.isArray(v.hits)&&
      v.hits.every(m=>Number.isFinite(m.x)&&Number.isFinite(m.y)&&typeof m.blade==='boolean')))throw Error()
    if(!Array.isArray(s.boards)||!s.boards.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&v[1]>0&&v[1]<=3))throw Error()
    if(!Array.isArray(s.upgrades)||!s.upgrades.every(isGrowth)||new Set(s.upgrades).size!==s.upgrades.length||
      !Object.hasOwnProperty.call(maps,s.area)||s.mid&&!lamps[s.area]||
      !Number.isInteger(s.layout)||s.layout<0||s.layout>7||
      !Array.isArray(s.owned)||!s.owned.every(k=>Object.hasOwnProperty.call(traits,k))||
      !Array.isArray(s.credited)||!Array.isArray(s.boards)||!Array.isArray(s.loot)||
      ![s.elapsed,s.ammo,s.reserve,s.shield,s.kills,s.broken,s.repairHits,s.hitCount].every(v=>Number.isFinite(v)&&v>=0))throw Error()
  }
  for(const b of [v?.boons,t?.boons,s?.boons])if(b){b.bonusHp=0;b.bonusAtk=0}
  return data
}
export class Journal{
  data:FileData={version:1,profile:{stats:attributes(),ore:0,archive:[],areas:[],wolf:false,forge:{gun:0,blade:0}},point:null}
  warning=''
  private damaged:Record<string,string>={}
  constructor(private storage:()=>Storage=()=>localStorage){
    for(const suffix of ['','.bak']){
      try{
        const raw=this.storage().getItem(key+suffix)
        if(raw===null)continue
        try{this.data=decode(raw)}catch{this.damaged[key+suffix]=raw;continue}
        this.damaged={}
        if(suffix)this.warning='已从备份恢复'
        return
      }catch{this.warning='存档不可读取'}
    }
    if(Object.keys(this.damaged).length)this.warning='存档不可读取，写入前将保留损坏记录'
  }
  write(point:Checkpoint|null){
    const profile=this.data.profile
    if(point){
      if(!profile.areas.includes(point.area))profile.areas.push(point.area)
    }else profile.wolf=true
    this.data.point=point
    this.persist(this.data)
  }
  sync(){return this.persist(this.data)}
  change(delta:Partial<Attributes>){
    const profile=this.data.profile,stats={...profile.stats,...delta}
    if(!this.persist({...this.data,profile:{...profile,stats}}))return false
    Object.assign(profile.stats,stats)
    return true
  }
  exchange(k:'skinGun'|'skinBlade'|'tonics'){
    const a=this.data.profile.stats,price=k==='tonics'?3:12
    if(k!=='tonics'&&a[k])return this.change({[k]:3-a[k]})
    if(a.moons<price||k==='tonics'&&a.tonics>=9)return false
    return this.change({moons:a.moons-price,[k]:a[k]+1})
  }
  learn(k:Tool,i:number,expected:number){
    const p=this.data.profile,row=p.stats.skills[k]
    if(!row||![0,1,2].includes(i)||row[i]!==expected||expected>=9||i>0&&!row[i-1])return false
    const cost=abilityCost(i,expected)
    if(p.ore<cost)return false
    const skills={...p.stats.skills,[k]:row.map((n,j)=>n+Number(i===j))}
    const ore=p.ore-cost
    if(!this.persist({...this.data,profile:{...p,ore,stats:{...p.stats,skills}}}))return false
    p.ore=ore;p.stats.skills=skills;return true
  }
  bless(index:number,id:number){
    const a=this.data.profile.stats
    if(!Number.isInteger(index)||index<0||index>9||!(a.defeated&(1<<index))||![1,2,3].includes(id))return false
    return this.change({gifts:a.gifts.map((v,i)=>i===index?id:v)})
  }
  upgrade(tool:Track,expected:number){
    const current=this.data.profile
    const price=cost(tool,expected)
    const gear=tool==='gun'||tool==='blade'
    if(requirement(current.stats,tool,expected+1)||!price||current.ore<price||(gear?current.forge[tool]:current.stats[tool])!==expected||
       gear&&expected>=limit(current.stats))return false
    const forge=gear?{...current.forge,[tool]:expected+1}:current.forge
    const stats=gear?current.stats:{...current.stats,[tool]:expected+1}
    const delta=rounds(forge.gun)-rounds(current.forge.gun)
    const point=this.data.point?{...this.data.point,ammo:this.data.point.ammo+delta}:null
    const profile={...current,forge,stats,ore:current.ore-price}
    if(!this.persist({...this.data,profile,point}))return false
    Object.assign(current.forge,forge)
    Object.assign(current.stats,stats)
    current.ore=profile.ore
    this.data.point=point
    return true
  }
  private persist(data:FileData){
    const body=JSON.stringify(data)
    const raw=JSON.stringify({body,check:hash(body)})
    try{
      const storage=this.storage()
      // Keep the unreadable pair before a fresh save replaces it.
      if(Object.keys(this.damaged).length){
        storage.setItem(key+'.recovery.'+Date.now(),JSON.stringify(this.damaged))
        this.damaged={}
      }
      storage.setItem(key,raw)
      try{storage.setItem(key+'.bak',raw)}catch{this.warning='主档已写入，备份未更新';return true}
      this.warning=''
      return true
    }catch{this.warning='无法写入完整存档，请勿关闭页面';return false}
  }
}

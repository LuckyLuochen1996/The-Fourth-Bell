import {giftFactor,payouts,powerRatio,skillTitles} from './progression'
import {eliteMove,flightLane,flank,disengage} from './tactics'
import {observeFoe} from './foePose'
import {feedback,advanceFeedback,type DamageFloat} from './damage'
import {landCast,flight,startShift,transform,returnDirector,type Pattern,type Orb} from './metamorph'
import {spring,plans,portEnd} from './skyways'
import {iceHalf,iceTip,fireRadius,field,decree,stepRites,type Rite} from './rites'
import {castle,crownScale,finalAI,seals,treasures} from './finale'
import {zenithAI} from './zenith'
import {cloudAI,drums} from './cloud'
import {harborAI} from './harbor'
import {flowerEnemy} from './bloom'
import {routes,passId,type PassId,valley,passStep,kite,drafts,type Valley} from './valley'
import {theatre,cue,cut,rig,pulls,puppet,conduct,lamps as lamps4,type Stage} from './theatre'
import {beats,ringLife,portions,intercept,type Spell,type DragonLock} from './dragonStrike'
import type {MapData} from './maps'
import {perch,found,stamp,colors} from './patrol'
import {type Form,type Journey,action,worlds,zoneOf,trapPose,latch,survey,beacons,retreat,cofferKey,cell} from './expedition'
import type {Block} from './maps'
import {arenaStep} from './awakening'
import {blocking} from './ward'
import {initial,type Crossing} from './crossing'
import {advanceFoe} from './denizens'
import {shotLook,shownStage,paletteKey} from './wardrobe'
import type {ShotLook} from './dot/projectile-visual'
import {stageOf,rounds,attack,health,attributes,weapon,critical,severity,might,chapters,Rhythm,type Tool} from './forge'
import {detours} from './detours'
import {caches,Satchel} from './satchel'
import {deviceFrame,flameHeight,ignite,inMud,jet,jetTime,type Heat} from './hazards'
import {bladePose,cuts,drawTime} from './strikes'
import {maps,buildArea,exitPoint,vault,belfry,type Area,type Species} from './maps'

import {aimPoint,boardInFront,lockTarget,bodyHeight,firingHeight,launchHeight,reach} from './targeting'
import {isBoard,makeBoard,obstacle,shotFan,type Surface,type Board} from './terrain'
import {draw,pickup,growth,isGrowth,type Growth,traits,offerTraits,linked,type Trait} from './traits'

type Mode = 'title'|'play'|'pause'|'choice'|'trait'|'dying'|'waking'|'won'
type Point = {x:number,y:number}
type Control = {slot?:number,skill?:boolean,guard?:boolean,axis:number,jump:boolean,holdingJump?:boolean,roll:boolean,fire:boolean,holdingFire?:boolean,reload:boolean,down:boolean,tapDown?:boolean,pulse?:boolean,secret?:boolean,swap?:boolean}
type FxTier='ordinary'|'elite'|'boss'
type Bullet = Point & {pattern?:Pattern,age?:number,grounded?:boolean,light?:boolean,wave?:number,note?:'high'|'low',look?:ShotLook,tint?:number,ritual?:boolean,fxTier?:FxTier,vx:number,vy:number,hostile:boolean,life:number,radius:number,trailX?:number,gravity?:number,style?:'orb'|'silk'|'pearl'|'ice'|'fireball'|'ember'|'feather'|'blade'|'quake'|'charged'}
export const pulseRadius=148
type Pulse=Point & {life:number,targets:Point[]}
type Impact={direct:boolean,vertical:number,at:number,side:number,strength:number,x:number,y:number}
export type Enemy = Point & {
 response?:Reaction
  summon?:boolean
  awakeAt?:number
  perch?:{left:number,ticks:number}
  high?:Point & {at?:number}
  rotation?:number
  barrier?:number
  frozen?:number
  frostLock?:number
  form?:Form
  launchX?:number
  launchY?:number
  braced?:number
  impact?:Impact
  recoil?:{at:number,side:number,breaks:boolean}
  burn?:{ability?:number,factor?:number,fire?:boolean,ticks:number,next:number}
  fxTier?:FxTier
  echo?:boolean
  awake?:boolean
  shift?:number
  windup?:number
  eclipseAt?:number
  lastDirect?:{blade:boolean,at:number}
  openedAt?:number
  recoveryHold?:number
  paired?:boolean
  spawn:number
  counted?:boolean
  kind:Species,slice?:number,home:number,hp:number,max:number,face:number,flash:number,clock:number,
  phase:'idle'|'warn'|'strike'|'rest',time:number,attack:number,round:number,
  lastHit?:{melee:boolean,time:number},min:number,maxX:number,speed:number,target:Point,followUp:boolean,patrol:number
}
export type Sound = 'finishCut'|'perfect'|'armorPop'|'castCoal'|'breakCoal'|'sunRay'|'zenith'|'tickStar'|'silk'|'nine'|'rushFox'|'drum'|'octave'|'shell'|'peal'|'surgeSea'|'undertow'|'prism'|'prowl'|'corona'|'pounce'|'bloom'|'chime'|'kiteDive'|'kiteVolley'|'kiteFan'|'kiteWing'|'kiteRise'|'snapStrings'|'stageFall'|'winch'|'fireDragon'|'iceDragon'|'fireBreak'|'iceBreak'|'bronze'|'forge'|'volthit'|'moonhit'|'cache'|'archive'|'ignite'|'kneel'|'wake'|'jump'|'boost'|'roll'|'fire'|'hit'|'danger'|'reload'|'loot'|'kill'|'hurt'|'door'|'empty'|'shield'|'crack'|'splinter'|'clink'|'pulse'|'owl'|'slam'|'howl'|'switch'|'slash'|'cleave'|'link'|'bell'|'lift'|'finish'|'slice'|'gust'|'bolt'|'flick'|'freeze'|'furnace'|'coil'|'flare'|'snarl'|'shatter'|'douse'|'collapse'|'eclipse'
export type Effect = Point & {crest?:number,element?:boolean,color:string,life:number,max:number,vx:number,vy:number}
export const clipSize=12
export const stepTime=1/120
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value))
const until=(seconds:number)=>Math.max(0,seconds-stepTime)
const distance=(one:Point,two:Point)=>Math.hypot(one.x-two.x,one.y-two.y)
const hero=()=>({ward:-1,wardCD:0,guardHealed:false,airRestored:false,flaming:false,x:82,y:276,vx:0,vy:0,hp:100,face:1,floor:true,roll:0,cooldown:0,immune:0,stagger:0,
  melee:false,groundSpent:false,flow:false,airUp:false,cut:0,swing:0,chain:0,connected:false,queued:false,turn:0,switchPending:false,
  follow:false,draw:0,windFrom:0,
  airJump:true,rise:0,landing:0,boost:0,rollDirection:1,
  crouch:false,downHeld:false,tapWindow:0,tapFloor:-1,dropFloor:-1,
  coyote:0,jumpBuffer:0,stride:0,angle:0,ammo:clipSize,reserve:36,reload:0,kick:0,fireDelay:0,drop:0,aimLock:0})
export const lamps:Partial<Record<Area,Point>>={street:{x:1422,y:276},roof:{x:1375,y:185},drain:{x:1146,y:222}}
export type Checkpoint=ReturnType<Run['snapshot']>
type Relic=Point & {key:Growth}
const relics:Record<Area,Relic[]>={
  street:[{key:'ember',x:350,y:218},{key:'vigor',x:1010,y:172},{key:'mag',x:2590,y:203}],
  roof:[{key:'force',x:456,y:183},{key:'ember',x:893,y:201},{key:'mag',x:1595,y:135},{key:'vigor',x:2277,y:140}],
  drain:[{key:'force',x:203,y:213},{key:'ember',x:614,y:216},{key:'mag',x:1260,y:164},{key:'vigor',x:2587,y:209}],
  tower:[]
}
const none:Relic[]=[]
export const freshBoons=()=>({bonusHp:0,bonusAtk:0,tonic:false,reflow:false,force:0,gun:0,blade:0,life:0,eye:0,guarded:false,revived:false,paid:[] as string[]})
export type Playbill={boons:ReturnType<typeof freshBoons>,owned:Trait[],upgrades:Growth[],kills:number,elapsed:number,
  melee:boolean,checkpoint:number,release:boolean[],taken:number[],slain:number[],trail:number[],shield:number}
export type PassSave=Omit<Playbill,'release'> & {plumes:number,relics?:number,bloom?:boolean,routeId?:PassId}
export class Run {
  guardBloom=0
  ribbons:{from:Point,to:Point,at:number,arc:boolean}[]=[]
  private linkStar(enemy:Enemy){
    const from=aimPoint(enemy)
    let closest=240,other:Enemy|undefined
    for(const candidate of this.enemies){
      if(candidate===enemy||candidate.hp<=0)continue
      const p=aimPoint(candidate),d=distance(from,p)
      if(d<=closest&&!obstacle(this.surfaces,from,p)){closest=d;other=candidate}
    }
    if(other){
      const to=aimPoint(other)
      this.ribbons.push({from,to,at:this.time,arc:false})
      this.hitEnemy(other,this.base('gun')*.8,to,'#ffed9b')
    }
  }
  flares:{kind:'life'|'attack'|'gun'|'blade',at:number,face:number,rank:number}[]=[]
  private flare(kind:'life'|'attack'|'gun'|'blade'){
    const a=this.player
    const rank=stageOf(kind==='gun'||kind==='blade'?this.forge[kind]:this.stats[kind])
    if(rank>=6)this.sound(rank>=9?'tickStar':rank>=8?'octave':rank===7?'prism':'chime')
    this.flares.push({kind,rank,at:this.time,face:a.face})
    if(this.flares.length>10)this.flares.shift()
  }
  liftStops=new Map<number,number>()
  // Per visit. Never mutate the shared zone geometry or snapshot a missing floor.
  fractures=new Map<Block,number>()
  private scalded=new Map<Enemy,number>()
  cameraY=0
  journey?:Journey
  get skyway(){return !!(this.valley&&!this.valley.arena&&plans[this.valley.id])}
  get highTrail(){
    if(this.skyway)return true
    const from=this.journey&&zoneOf(this.journey).ascent
    return from!==undefined&&this.player.x>from-80
  }
  get atBeacon(){
    const j=this.journey,s=action(this)
    return j&&s?.kind==='camp'&&j.lit.includes(s.x)?s.x:undefined
  }
  warp(x:number){
    const j=this.journey,from=this.atBeacon
    if(!j||!from||x===from||!j.lit.includes(x)||!['play','pause'].includes(this.mode))return false
    const dest=beacons(j.world).find(b=>b.x===x)
    if(!dest)return false
    j.lit=j.lit.filter(v=>v!==x).concat(x)
    this.visit(dest.layer,x)
    this.sound('archive');this.burst(x,252,'#a5fff6',28)
    return true
  }
  tripSave?:Crossing
  onTrip:(s?:Crossing)=>void=()=>{}
  beginTrip(data:Crossing={...initial(),ammo:clipSize+rounds(this.forge.gun)},patrol=0){
    this.valleySave=undefined;this.valley=undefined;this.theatre=undefined;this.theatreSave=undefined
    const s=structuredClone(data)
    if(patrol)s.trip.patrol=patrol
    s.trip.lit??=[]
    s.trip.credited??=[...s.trip.slain]
    this.tripSave=structuredClone(s)
    this.checkpoint=undefined
    this.resumeRoute=undefined
    this.patrol=s.trip.patrol??0;this.perchMap=undefined
    this.journey=s.trip
    this.beginFlags(s.boons)
    this.upgrades=s.upgrades
    this.reroll=false
    this.owned=s.owned??[];this.offers=[]
    this.bag.reset()
    this.bag.opened=false
    this.vaultDone=this.belfryDone=this.shortcut=this.charged=false
    this.pulseWait=this.hitCount=this.repairHits=this.broken=0
    this.shield=s.shield;this.kills=s.kills;this.elapsed=s.elapsed
    this.player={...hero(),melee:s.melee,ammo:Math.min(this.capacity,s.ammo),reserve:s.reserve,hp:this.maxHp}
    this.visit(s.trip.layer,s.trip.spawn)
  }
  nextChapter(world:number):Crossing{
    const boons={...structuredClone(this.boons),guarded:false,reflow:false}
    const s={...initial(world),boons,owned:[...this.owned],upgrades:[...this.upgrades],kills:this.kills,
      elapsed:this.elapsed,melee:this.player.melee,ammo:this.capacity}
    if(this.patrol)s.trip.patrol=this.patrol
    return s
  }
  get atForge(){return (this.journey?.layer===0||this.theatre&&!this.theatre.arena||this.valley?.campaign&&!this.valley.arena&&!this.valley.side)&&this.player.x<=145&&this.player.floor&&!this.journey?.ride}
  recordForge(){if(this.atForge&&this.journey)this.markTrip()}
  private markTrip(){
    if(this.bag.pending){this.bag.deposit();this.onBank()}
    const a=this.player,j=this.journey!
    const s={boons:structuredClone(this.boons),owned:[...this.owned],trip:structuredClone(j),elapsed:this.elapsed,kills:this.kills,upgrades:[...this.upgrades],shield:this.shield,
      ammo:a.ammo,reserve:a.reserve,melee:a.melee}
    // The arena is transient. Even quitting during a fight returns to the approach.
    if(j.layer===2){retreat(s.trip);s.trip.slain=[]}
    this.tripSave=s;this.onTrip(s)
  }
  private spring(){
    const key=this.map.name+'/spring'
    if(this.stats.life<30||this.boons.paid.includes(key))return
    this.boons.paid.push(key)
    this.player.hp=Math.min(this.maxHp,this.player.hp+Math.round(this.maxHp*.15))
  }
  private visit(layer:number,x:number){
    const j=this.journey!
    j.layer=layer;j.spawn=x;j.ride=undefined
    this.area='tower';this.mode='play';this.stage=0;this.fell=false
    this.map=this.baseMap=zoneOf(j)
    this.credited.clear();this.loadRoom()
    if(layer===1||layer===3)this.spring()
    this.enemies=this.enemies.filter(e=>!j.slain.includes(layer+'-'+e.spawn))
    for(const e of this.enemies)e.counted=j.credited.includes(layer+'-'+e.spawn)
    for(const [i,b] of this.loot.entries())b.taken=j.taken.includes(layer+'-'+i)
    const y=zoneOf(j).sites.find(s=>s.kind==='pass'&&s.x===x)?.y??276
    this.lastSafe={x,y}
    Object.assign(this.player,{x,y,immune:1.2})
    this.doorLock=zoneOf(j).sites.find(s=>(s.kind==='door'||s.kind==='pass')&&s.x===x)?.x
    survey(j,x,y)
    this.camera=clamp(x-243,0,this.map.width-640)
    this.markTrip()
  }
  private openPass(point:Point){
    const j=this.journey!
    j.depth=1
    this.burst(point.x,point.y,'#ffe596',22)
    this.sound(j.world?'coil':'splinter')
    this.notify(worlds[j.world][3].name+'  ·  暗门开启')
  }
  private useSite(down:boolean){
    const j=this.journey!,s=action(this),a=this.player
    if(!s)return false
    const bit=1<<s.id
    if(s.kind==='pass'){
      const inside=j.layer===3,direct=!inside&&j.depth===2&&(down||a.crouch)
      const next=inside?s.id:direct?1-j.layer:3
      if(inside&&s.id)j.depth=2
      const id=direct?next:s.id
      const dest=worlds[j.world][next].sites.find(p=>p.kind==='pass'&&p.id===id)!
      this.visit(next,dest.x)
      this.sound('door')
      if(inside&&s.id)this.notify('捷径贯通')
      return true
    }
    if(s.kind==='coffer'){
      const key=cofferKey(s)
      if(!j.spent.includes(key)){
        const before=this.bag.pending
        this.prize(key,s.x,s.y-10,j.world?10:8);j.spent.push(key);this.shield+=2;a.reserve+=24
        this.sound('cache');this.burst(s.x,s.y-12,'#ffe08a',24)
        this.notify('巡卫箱  ·  护盾 +2  备弹 +24'+(this.bag.pending>before?'  星砂 +'+(this.bag.pending-before):''))
        this.markTrip()
      }
      return true
    }
    if(s.kind==='door'){
      const next=1-j.layer
      this.visit(next,worlds[j.world][next].sites.find(site=>site.kind==='door'&&site.id===s.id)!.x)
      this.sound('door');return true
    }
    if(s.kind==='gate'){
      if(j.keys!==3){this.notify('还缺'+(j.keys===0?'上下两枚':j.keys===1?'下层':'上层')+'封印');return true}
      a.hp=this.maxHp;a.reserve=Math.max(a.reserve,240);a.ammo=this.capacity
      this.visit(2,82);this.sound(j.world?'furnace':'bell');return true
    }
    if(s.kind==='camp'){
      const lit=j.lit.includes(s.x)
      j.lit=j.lit.filter(x=>x!==s.x).concat(s.x)
      j.spawn=s.x;a.hp=this.maxHp;a.reserve=Math.max(a.reserve,36)
      this.markTrip();this.notify(lit?'休整':'巡夜灯已点亮');this.sound('ignite')
    }else if(s.kind==='seal'){
      if(!(j.keys&bit)){
        j.keys|=bit
        this.prize('seal'+s.id,s.x,s.y-10,j.world?5:4)
        this.offers=draw((['life','might','gun','blade','eye'] as Trait[]).filter(k=>this.allowed(k)))
        this.mode='trait'
        this.sound('archive')
        this.notify(j.keys===3?'双印共鸣':'封印已激活')
      }
    }else if(s.kind==='spring'){
      if(!j.spent.includes(String(s.x))){
        j.spent.push(String(s.x));a.hp=this.maxHp;this.shield+=2;this.sound('cache');this.notify('回声泉  ·  生命恢复  护盾 +2')
      }
    }else if(s.top&&!a.roll){
      j.ride={s,from:a.y,to:a.y===s.top?s.y:s.top,age:0}
      a.swing=a.draw=a.vx=a.vy=0;a.queued=a.follow=a.switchPending=false
      this.sound('lift')
    }
    return true
  }
  private travel(input:Control){
    const j=this.journey!,r=j.ride!,p=this.player
    const rope=r.s.kind==='rope'
    r.age+=stepTime
    const u=Math.min(1,r.age/(rope?.85:1.32)),h=u*u*(3-2*u)
    p.x=r.s.x;p.y=r.from+(r.to-r.from)*h;p.vy=0;p.vx=0;p.crouch=false;p.floor=!rope
    p.immune=until(p.immune);p.cooldown=until(p.cooldown);p.kick=until(p.kick)
    p.stride+=rope?.23:0
    if(u===1||input.jump){
      if(!rope)this.liftStops.set(r.s.x,r.to)
      j.ride=undefined;p.floor=true;p.airJump=true
      if(input.jump)this.move(input)
      else{p.y=r.to;this.sound('clink')}
    }
  }
  private fragileFloors(){
    const p=this.player
    for(const b of this.map.blocks){
      if(!b.fragile)continue
      const start=this.fractures.get(b)
      if(start===undefined){
        if(p.floor&&p.y===b.top&&p.x>b.left-7&&p.x<b.right+7){
          this.fractures.set(b,this.time);this.sound('crack')
        }
      }else if(this.time-start>=2.6){
        this.surfaces.push(b);this.fractures.delete(b)
      }else if(this.time-start>=.48&&this.surfaces.includes(b)){
        this.surfaces.splice(this.surfaces.indexOf(b),1)
        this.burst((b.left+b.right)/2,b.top,'#ce9b60',18)
        this.sound('splinter')
      }
    }
  }
  private tripTick(){
    const j=this.journey!
    if(survey(j,this.player.x,this.player.y)&&j.layer!==2&&this.tripSave){
      // Reconnaissance survives a fall, unbanked rewards still roll back.
      this.tripSave.trip.seen=[...j.seen]
      this.onTrip(this.tripSave)
    }
    this.loot.forEach((b,i)=>{
      const key=j.layer+'-'+i
      if(b.taken&&!j.taken.includes(key))j.taken.push(key)
    })
    if(j.layer===2&&!this.boss){
      this.finishArena();this.sound('door')
      this.complete()
      this.tripSave=j.world?undefined:this.nextChapter(1)
      this.onTrip(this.tripSave)
    }
  }

  forge={gun:0,blade:0}
  stats=attributes()
  get chapter(){return this.valley?this.valley.id-1:this.theatre?3:this.journey?this.journey.world+1:0}
  get budget(){
    const b=chapters[this.theatre?3:this.chapter],s=this.valley
    if(s?.id!==10||!s.arena||!s.relics)return b
    const f=crownScale(s.relics)
    return {...b,durability:b.durability*f,boss:b.boss*f,heavy:b.heavy*f}
  }
  get crit(){return critical(this.stats)+this.boons.eye*5}
  base(tool:Tool,stats=this.stats,level=this.forge[tool]){
    const bonus=12*(this.power+this.boons.force)+20*this.boons[tool]
    return (attack(stats)+weapon(tool,level))*(1+might(stats)/100)*(1+bonus/100)
  }
  rhythm={gun:new Rhythm(),blade:new Rhythm()}
  numbers:DamageFloat[]=[]
  direct(tool:Tool,multiplier:number){return this.strikeRoll(tool,multiplier).amount}
  private strikeRoll(tool:Tool,multiplier:number){
    const crit=this.rhythm[tool].next(this.crit)
    return {amount:this.base(tool)*multiplier*(crit?severity(this.stats):1),crit}
  }
  boons=freshBoons()
  onBank=()=>{}
  private checkpointFlags(){
    // A survival perk persists immediately. Pending payouts roll back with the room.
    const saved=this.valley?this.valleySave:this.theatre?this.theatreSave:this.journey?this.tripSave:this.checkpoint
    const paid=this.bag.pending?(saved?.boons?.paid??[]):this.boons.paid
    const boons=structuredClone({...this.boons,paid})
    if(this.valley&&this.valleySave){
      this.valleySave.boons=boons
      if(this.valley.campaign)this.onValley(this.valleySave)
      return
    }
    if(this.theatre&&this.theatreSave){
      this.theatreSave.boons=boons
      this.onTheatre(this.theatreSave);return
    }
    if(this.journey&&this.tripSave){
      this.tripSave.boons=boons
      this.onTrip(this.tripSave)
    }else if(this.checkpoint){
      this.checkpoint.boons=boons
      this.onSave(this.checkpoint)
    }
  }
  private beginFlags(saved?:ReturnType<typeof freshBoons>,id:PassId=5){
    this.boons={...freshBoons(),...structuredClone(saved),bonusHp:0,bonusAtk:0}
    if(!Array.isArray(this.boons.paid))this.boons.paid=[]
    for(const key of ['bonusHp','bonusAtk','force','gun','blade','life','eye'] as const){
      const n=this.boons[key]
      if(!Number.isSafeInteger(n)||n<0||n>({bonusHp:0,bonusAtk:0,force:5,gun:3,blade:3,life:5,eye:4})[key])this.boons[key]=0
    }
    this.rhythm={gun:new Rhythm(),blade:new Rhythm()}
    this.skillWait=0
  }
  private prize(id:string,x:number,y:number,value:number){
    const key=this.map.name+'/'+id
    if(!this.boons.paid.includes(key)){
      this.boons.paid.push(key)
      this.bag.award(x,y,this.time,value)
    }
  }
  // Only after victory has been decided. No extra kills, drops or bank writes.
  private finishArena(){
    if(this.lab.cast){
      const a=this.lab.cast
      Object.assign(this.player,{x:a.x,y:a.y,floor:true,vy:0,swing:0,crouch:false,face:a.dir,switchPending:false})
      this.lab.reset()
    }
    this.mode='won'
    this.bullets=[]
    this.heat=[]
    this.target=this.boardAim=undefined
    if(this.valley){this.valley.wake=[];this.valley.impact=undefined}
    if(this.theatre){
      this.enemies=this.enemies.filter(e=>!e.summon)
      this.theatre.cues=[]
    }
  }
  settlement={first:0,boss:0}
  private complete(){
    const reward=payouts[this.chapter]
    const first=(this.stats.defeated&(1<<this.chapter))?0:reward.first
    this.settlement={first,boss:reward.boss}
    this.bag.pending+=first
    this.bag.deposit()
    this.stats.moons+=this.chapter+1
    this.stats.defeated|=((1<<this.stats.clears)-1)|(1<<this.chapter)
    while(this.stats.clears<10&&(this.stats.defeated&(1<<this.stats.clears)))this.stats.clears++
    this.onBank()
  }
  get skillTool():Tool{return this.player.melee?'blade':'gun'}
  get skillRanks(){return this.stats.skills[this.skillTool]}
  get maxSlot(){return this.skillRanks.filter(Boolean).length}
  get skill(){return skillTitles[this.skillTool][this.maxSlot-1]||''}
  get rank(){return this.skillRanks[(this.slot||this.maxSlot)-1]||0}
  skillPower(k:Tool,i:number,n=this.stats.skills[k][i]){
    return this.base(k)*powerRatio(k,i,n)*(k==='gun'&&this.stats.attack>=30?1.2:1)
  }
  rites:Rite[]=[]
  shotsFX:Spell[]=[]
  slot=0
  burstLeft=0
  nextShot=0
  castFire=false
  quick=false
  lab=new Combat()
  moonHit(e:Enemy,s:number){
    const at=aimPoint(e)
    if(e.kind==='wolf'&&this.lab.cast?.i===1&&this.player.y<this.lab.cast.y-40){
      at.y=e.y-(this.valley?62:43);at.x+=e.face*(this.valley?12:28)
    }
    this.hitEnemy(e,this.base('blade') * s,at,'#a6faff',true)
  }
  dummy=false
  trialDamage=0
  signal?:{at:number,x:number,y:number,x2:number,y2:number,fire:boolean}
  clearArts(){
    this.lab.reset()
    this.signal=undefined
    this.slot=this.nextShot=this.burstLeft=this.wind=this.skillWait=0
    this.rites=[];this.shotsFX=[];this.rings=[];this.spell=undefined
  }
  drop(x:number,y:number,fire:boolean,n:number,sword:boolean){
    const f=field(this,x,y,fire,n,sword)
    if(f)this.rites.push(f)
    return f
  }
  dialTotal=960
  skillWait=0
  wind=0
  rings:{x:number,y:number,at:number,fire:boolean,wall:boolean,shatter?:boolean,front?:number[],beat?:number,angle?:number}[]=[]
  private clash(x:number,y:number,fire:boolean,wall=false,shatter=false,blast=false){
    if(this.rings.length>=8)this.rings.shift()
    if(wall){
      const wood=this.planks.some(b=>x>=b.left-6&&x<=b.right+6&&y>=b.top-6&&y<=b.bottom+6)
      this.mark(wood?'wood':'stone',{x,y},Math.atan2(-(this.spell?.vy||0),-(this.spell?.vx||this.player.face)))
    }
    // Snapshot the same line of sight used by the damage pass, once per blast.
    const front=blast?Array.from({length:64},(_,i)=>{
      const t=i*Math.PI/32
      const hit=obstacle(this.surfaces,{x,y},{x:x+fireRadius*Math.cos(t),y:y+fireRadius*Math.sin(t)})
      return hit?Math.max(0,Math.hypot(hit.x-x,hit.y-y)-1):fireRadius
    }):undefined
    this.rings.push({x,y,at:this.time,fire,wall,shatter,front})
    this.burst(x,y,fire?'#ffb542':'#97faff',wall?9:6)
    if(!fire)this.sound('shatter')
  }
  spell?:Spell
  private element(e:Enemy,fire:boolean,dragon:boolean,ability:number){
    if(!e.hp||e.shift||fire&&e.awake&&this.valley?.id===6)return
    if(fire)e.burn={ticks:5,next:49,fire:true,ability:ability/5}
    else if(!e.frostLock){
      e.frozen=e.kind==='wolf'?60:e.fxTier==='elite'?144:240
      e.frostLock=e.frozen+(e.kind==='wolf'?480:0)
    }
  }
  private rupture(s:Spell,lock:DragonLock){
    const e=lock.target,t=s.age-lock.at,i=lock.next
    if(!lock.lost){
      const contact={x:e.x+lock.dx,y:e.y+lock.dy}
      if(!e.hp||!this.enemies.includes(e)||obstacle(this.surfaces,s,contact)||obstacle(this.surfaces,contact,aimPoint(e)))lock.lost=true
      else Object.assign(s,contact)
    }
    if(i>=beats.length){if(t>=beats[beats.length-1]+6)this.spell=undefined;return}
    if(t!==beats[i])return
    lock.next++
    const last=i===beats.length-1
    if(this.rings.length>=8)this.rings.shift()
    this.rings.push({x:s.x,y:s.y,at:this.time,fire:s.fire,wall:false,beat:i,angle:Math.atan2(s.vy,s.vx)})
    this.sound(s.fire?'fireBreak':'iceBreak',i)
    const color=s.fire?'#ffb339':'#9dfbff'
    this.burst(s.x,s.y,color,last?16:i?4:10)
    if(last&&(s.rank??0)>=5)this.drop(s.x,s.y,s.fire,s.rank!,false)
    if(lock.lost)return
    // Only the original target receives the charge. Death leaves a visual afterburst.
    const point={x:s.x,y:s.y,vx:s.vx,vy:s.vy,dragon:true}
    this.skillHit(e,lock.power*portions[i],point,color,s.fire,Math.atan2(s.vy,s.vx))
    if(!i)this.element(e,s.fire,true,this.skillPower('gun',1,s.rank)*.12)
    if(e.impact)e.impact.strength=last?2:i?1.1:1.75
    if(e.hp)e.flash=last?.105:i?.072:.09
  }
  private magic(cast:boolean,slot=0){
    if(this.skillWait)this.skillWait--
    if(this.signal&&this.time-this.signal.at>.24)this.signal=undefined
    const p=this.player
    while(this.rings.length&&this.time-this.rings[0].at>ringLife(this.rings[0].beat))this.rings.shift()
    stepRites(this,(e,d,f)=>this.skillHit(e,d,aimPoint(e),f?'#ff9b54':'#93faff',f,-Math.PI/2))
    const ready=this.mode==='play'&&!p.roll&&!p.switchPending&&!p.follow&&p.ward<0&&!this.journey?.ride&&!p.stagger&&!p.draw&&!p.reload
    if(!ready||this.castFire===p.melee)this.wind=this.burstLeft=this.nextShot=0
    const release=!!this.wind&&!--this.wind
    const repeat=this.nextShot>0&&!--this.nextShot&&this.burstLeft>0
    const first=!release&&!repeat&&!this.wind&&!this.nextShot&&cast&&ready&&!this.skillWait&&this.maxSlot&&slot<=this.maxSlot
    if(first&&p.melee){if(p.floor)this.lab.begin(this,slot||this.maxSlot);return}
    if(first){
      this.slot=slot||this.maxSlot
      this.castFire=!p.melee
      this.burstLeft=this.slot===1?Math.min(this.rank,3):1
    }
    if((first||repeat)&&p.melee){
      p.windFrom=bladePose(p).angle
      p.cut=this.slot===1?[2,1,0][this.burstLeft-1]:2
      p.swing=cuts[p.cut].span;p.connected=true;p.queued=p.flow=false;p.chain=0
      this.wind=Math.round(cuts[p.cut].contact/stepTime)
      this.sound(p.cut===2?'cleave':'slash')
    }
    if(release||(first||repeat)&&!p.melee){
      const fire=!p.melee,dragon=this.slot===2
      const origin={x:p.x,y:p.y-firingHeight(p)}
      const target=lockTarget(this)
      const selected=this.slot===3?decree(this):undefined
      const dest=selected?selected:target?aimPoint(target):{x:p.x+p.face*300,y:origin.y}
      if(selected?.target)p.face=dest.x>=p.x?1:-1
      const angle=Math.atan2(dest.y-origin.y,dest.x-origin.x)
      if(fire){p.kick=.085;p.angle=angle;p.aimLock=.11}
      if(this.slot===3){
        const law=this.drop(dest.x,dest.y,fire,this.rank,true)
        if(law)law.target=selected?.target
        const d=Math.min(fire?35:52,distance(origin,dest))
        this.signal={at:this.time,x:origin.x+d*Math.cos(angle),y:origin.y+d*Math.sin(angle),x2:dest.x,y2:dest.y,fire}
        this.sound(fire?'flare':'freeze')
      }else{
        if(this.spell)this.shotsFX.push(this.spell)
        this.spell={...origin,vx:Math.cos(angle)*3.6,vy:Math.sin(angle)*3.6,fire,dragon,rank:this.rank,age:0,hit:new Set()}
        this.sound(dragon?(fire?'fireDragon':'iceDragon'):(fire?'castCoal':'freeze'))
      }
      if(!this.dummy&&!this.skillWait){this.dialTotal=this.quick?324:(this.slot+1)*240;this.skillWait=this.dialTotal}
      if(--this.burstLeft>0)this.nextShot=fire?17:24
    }
    const lead=this.spell
    let live=0
    for(const other of this.shotsFX){
      this.spell=other
      this.advanceSpell()
      if(this.spell)this.shotsFX[live++]=this.spell
    }
    this.shotsFX.length=live
    this.spell=lead
    this.advanceSpell()
  }
  private advanceSpell(){
    const s=this.spell
    if(!s)return
    s.age++
    if(s.lock){this.rupture(s,s.lock);return}
    if(this.mode==='won'&&!s.end)s.end=s.age
    if(s.end){if(s.age-s.end>=28)this.spell=undefined;return}
    // Track the leading edge from the hand to the muzzle / blade on the release tick.
    const travel=s.age===1?(s.fire?28:44)/3.6:1
    const to={x:s.x+s.vx*travel,y:s.y+s.vy*travel}
    const wall=obstacle(this.surfaces,s,to)
    if(s.dragon){
      const span=wall?Math.max(0,distance(s,wall)/3.6-.01):travel
      const power=this.skillPower('gun',1,s.rank)*((s.rank??0)>=5?.76:.88)
      const lock=intercept(s,span,this.enemies,this.surfaces,power)
      if(lock){this.rupture(s,lock);return}
    }
    // Sweep each ice edge, including its 44px launch step. A wall wins ties.
    if(!s.dragon&&!s.fire){
      const ux=s.vx/3.6,uy=s.vy/3.6,span=travel*3.6
      let nearest=Infinity,victim:Enemy|undefined
      for(const e of this.enemies){
        if(e.hp<=0)continue
        const q=aimPoint(e),dx=q.x-s.x,dy=q.y-s.y
        const ahead=dx*ux+dy*uy,side=dx*uy-dy*ux,pad=e.kind==='wolf'?20:0
        const entry=ahead-iceTip-pad
        if(ahead< -12-pad||entry>span||entry>=nearest||Math.abs(side)>=iceHalf+pad)continue
        if(wall&&Math.max(0,entry)>=distance(s,wall)||obstacle(this.surfaces,s,q))continue
        nearest=entry;victim=e
      }
      if(victim){
        const point=aimPoint(victim),d=Math.max(0,nearest)
        const edge={x:s.x+ux*d,y:s.y+uy*d}
        const contact=Math.min(1,(victim.kind==='wolf'?30:victim.fxTier==='elite'?15:9)/Math.max(1,distance(edge,point)))
        this.clash(point.x+(edge.x-point.x)*contact,point.y+(edge.y-point.y)*contact,false,false,true)
        this.skillHit(victim,this.base('blade')*2,point,'#66eeff',false,Math.atan2(s.vy,s.vx))
        this.element(victim,false,false,0)
        this.spell=undefined
        return
      }
      if(wall||s.age>=115){
        this.clash(wall?.x??to.x,wall?.y??to.y,false,!!wall,true)
        this.spell=undefined
      }else Object.assign(s,to)
      return
    }
    if(wall||s.age>=115){
      if(wall){s.x=wall.x-s.vx*.01;s.y=wall.y-s.vy*.01}
      s.end=s.age
    }else Object.assign(s,to)
    if(s.dragon){if(s.end&&(s.rank??0)>=5)this.drop(s.x,s.y,s.fire,s.rank!,false);if(s.end){this.clash(s.x,s.y,s.fire,!!wall);if(s.fire)this.sound('flare')}return}
    const color=s.fire?'#ff9143':'#66eeff'
    const close=(e:Enemy,r:number)=>{
      if(e.hp<=0||s.hit.has(e))return false
      const q=aimPoint(e),dx=q.x-s.x,dy=q.y-s.y
      const along=(dx*s.vx+dy*s.vy)/3.6,across=(dx*s.vy-dy*s.vx)/3.6
      const extra=e.kind==='wolf'?20:0
      if(s.fire&&s.end)return Math.hypot(dx,dy)<r+extra&&!obstacle(this.surfaces,s,q)
      const behind=s.age===1?travel*3.6:10
      return along>=-behind-12-extra&&along<=15+extra&&Math.abs(across)<r+extra&&!obstacle(this.surfaces,s,q)
    }
    if(s.fire&&this.enemies.some(e=>close(e,17)))s.end=s.age
    if(s.end){this.clash(s.x,s.y,s.fire,!!wall,false,s.fire);this.sound('breakCoal')}
    if(!s.end&&s.fire)return
    for(const e of this.enemies){
      if(!close(e,s.fire?fireRadius:iceHalf))continue
      s.hit.add(e)
      const point=aimPoint(e)
      const mult=this.skillPower('gun',0,s.rank)*.84/Math.min(s.rank||1,3)
      this.skillHit(e,mult,point,color,s.fire,Math.atan2(s.vy,s.vx))
      const edge=e.kind==='wolf'?30:e.fxTier==='elite'?15:9
      const reach=Math.max(1,distance(s,point))
      this.clash(point.x+(s.x-point.x)*Math.min(1,edge/reach),point.y+(s.y-point.y)*Math.min(1,edge/reach),s.fire)
      this.element(e,s.fire,false,this.skillPower('gun',0,s.rank)*.16)
    }
  }
  impacts:{shell?:1|2,rank?:number,moon?:number,look?:ShotLook,tint?:number,ritual?:boolean,angle:number,up:boolean,horizontal:boolean,kind:Species,x:number,y:number,at:number,side:number,blade:boolean,special:boolean,heavy:boolean}[]=[]
  bag=new Satchel()
  get discovery(){
    if(this.theatre||this.valley)return
    if(!this.journey&&!this.inSideRoom)return this.bag.near(this.area,this.player.x,this.player.y)
  }
  private collect(){
    const kind=this.discovery
    if(!kind||this.area==='tower')return
    const spot=caches[this.area]
    if(kind==='box'){
      if(!this.player.crouch)return
      this.bag.opened=true
      this.bag.openedAt=this.time
      this.prize('box',spot.box[0],spot.box[1]-14,4)
      this.sound('cache')
      this.notify('星砂簇  ·  星砂 +4')
    }else{
      this.bag.award(spot.relic[0],this.bag.relicY(this.area,this.player.x,this.player.y,this.time),this.time,3,this.area)
      this.sound('archive')
      this.notify(spot.name+'  ·  星砂 +3')
    }
  }
  upgrades:Growth[]=[]
  gained?:{key:Growth,at:number}
  heal(amount:number){this.player.hp=Math.min(this.maxHp,this.player.hp+Math.round(amount*(this.stats.life>=20?1.25:1)))}
  get maxHp(){return health(this.stats)+15*(Number(this.upgrades.includes('vigor'))+this.boons.life)}
  get capacity(){return rounds(this.forge.gun)+(this.upgrades.includes('mag')?16:clipSize)}
  get power(){return Number(this.upgrades.includes('force'))}
  get relics(){return this.valley||this.theatre?none:this.journey?zoneOf(this.journey).gifts:this.inSideRoom?none:relics[this.area]}
  get nearby(){
    const p=this.player
    return this.relics.find(r=>!this.upgrades.includes(r.key)&&Math.abs(r.x-p.x)<=23&&Math.abs(r.y-p.y)<23)
  }
  private gain(key:Growth){
    if(this.upgrades.includes(key))return
    this.upgrades.push(key)
    if(key==='vigor')this.player.hp=Math.min(this.maxHp,this.player.hp+15)
    if(key==='mag'){this.player.ammo+=4;this.supply=0}
    if(key==='ember')this.player.flaming=true
    this.gained={key,at:this.time}
    this.notify(growth[key].name+'  ·  '+(key==='ember'?'挥刀点燃':growth[key].badge))
    this.sound(key==='ember'?'ignite':'link')
  }
  deathOre=0
  mode:Mode='title'
  area:Area='street'
  map=maps.street
  baseMap=maps.street
  footfall?:Point & {at:number,left:number,right:number,power:number,ledge:boolean}
  player=hero()
  lastSafe:Point={x:82,y:276}
  camera=0
  time=0
  elapsed=0
  kills=0
  cleared=0
  route=''
  supply=0
  autoAim=true
  target?:Enemy
  boardAim?:Board
  surfaces:Surface[]=[]
  planks:Board[]=[]
  broken=0
  chips:(Effect & {spin:number})[]=[]
  owned:Trait[]=[]
  offers:Trait[]=[]
  shield=0
  repairHits=0
  hitCount=0
  charged=false
  relayTaken=false
  reroll=false
  patrol=0
  private perchMap?:MapData
  private perchPoint?:{x:number,y:number}
  get token(){
    if(!this.patrol||found(this.patrol,this.map.name))return
    if(this.perchMap!==this.map){
      this.perchMap=this.map
      this.perchPoint=perch(this.map,this.patrol)
    }
    return this.perchPoint
  }
  layout=0
  pulse?:Pulse
  pulseWait=0
  vaultDone=false
  private vaultBoxTaken=false
  belfryDone=false
  private resumeRoute?:()=>void
  shortcut=false
  gemTaken=false
  pathKills=new Set<number>()
  arrived=-5
  get detour(){return this.valley||this.theatre?undefined:detours[this.area]}
  get inDetour(){return this.map===this.detour?.map}
  get entryVisible(){return this.area!=='drain'||!!this.checkpoint?.mid}
  private raiseLift(){
    if(this.area!=='drain')return
    const {x,y}=this.detour!.entry
    this.addDeck(x,y)
  }
  get passageEnd(){
    const d=this.detour,a=this.player
    if(!d||!this.entryVisible||this.inSideRoom||!a.floor)return
    if(Math.abs(a.x-d.entry.x)<23&&a.y===d.entry.y)return 'entry'
    if(this.shortcut&&Math.abs(a.x-d.exit.x)<23&&a.y===d.exit.y)return 'exit'
  }
  private extendBridge(){
    const d=this.detour
    if(!d)return
    const {x,y}=d.exit
    this.addDeck(x,y)
  }
  private addDeck(x:number,y:number){
    if(this.map.blocks.some(b=>b.top===y&&x>b.left&&x<b.right))return
    const bridge={left:x-36,right:x+36,top:y,ledge:true}
    this.map={...this.map,blocks:[...this.map.blocks,bridge]}
    this.surfaces=[...this.map.blocks,...this.planks]
  }
  private landAt(point:Point){
    const a=this.player
    Object.assign(a,point,{vy:0,vx:0,roll:0,immune:Math.max(a.immune,.85),floor:true,airJump:true,aimLock:0})
    this.target=this.boardAim=undefined
    this.lastSafe={...point}
    this.camera=clamp(a.x-243,0,this.map.width-640)
    this.arrived=this.time
  }
  get inVault(){return this.map===vault}
  get inBelfry(){return this.map===belfry}
  get inSideRoom(){return this.inVault||this.inBelfry||this.inDetour}
  get pulseTime(){return this.vaultDone?6:8}
  get hatchX(){return (this.map.boards[0]?.[0]??0)+16}
  get hatchOpen(){
    if(this.inSideRoom||!this.map.boards.length)return false
    const completed=this.area==='street'?this.vaultDone:this.belfryDone
    return !completed&&!this.planks.some(board=>board.left===this.map.boards[0][0])
  }
  get nearHatch(){return this.hatchOpen&&Math.abs(this.player.x-this.hatchX)<26&&this.player.floor&&this.player.y===276}
  get nearReturn(){return this.inSideRoom&&Math.abs(this.player.x-62)<31&&this.player.floor&&this.player.y===276}
  private nextArea:Area='tower'
  private towerReady=false
  trails:Record<string,number[]>={}
  private recordTrail(){
    const a=this.player,row=this.trails[this.map.name]??=[]
    const key=cell(0,a.x,a.y)
    if(!row.includes(key))row.push(key)
  }
  get rollTime(){return 3}
  get combo(){return linked(this.owned)}
  enemies:Enemy[]=[]
  heat:Heat[]=[]
  bullets:Bullet[]=[]
  loot:(Point & {taken:boolean,shield?:boolean})[]=[]
  sparks:Effect[]=[]
  fallen:{body:Enemy,life:number,max:number}[]=[]
  message=''
  messageTime=0
  shake=0
  traces:import('./contact043').Trace[]=[]
  private mark(kind:import('./contact043').Trace['kind'],p:Point,angle:number){
    if(this.traces.length>=32)this.traces.shift()
    this.traces.push({kind,x:p.x,y:p.y,angle,at:this.time})
  }
  private skillHit(e:Enemy,d:number,p:Point,color:string,fire:boolean,angle:number){
    const hp=e.hp
    this.hitEnemy(e,d,p,color)
    if(e.hp<hp)this.mark(fire?'fire':'ice',p,angle)
  }
  parryAt=-10
  lastAccent=-10
  private accent(type:'perfect'|'armorPop'|'finishCut',e?:Enemy){
    if(e&&type==='armorPop')this.mark('armor',{x:e.x,y:e.y-24},0)
    if(e)e.recoil={at:this.time,side:Math.sign(e.x-this.player.x)||this.player.face,breaks:type==='armorPop'}
    if(type==='perfect')this.parryAt=this.time
    if(this.time-this.lastAccent<.065&&type==='finishCut')return
    this.lastAccent=this.time;this.sound(type)
  }
  foley:(type:string,side:number)=>void=()=>{}
  sound:(type:Sound,beat?:number)=>void=()=>{}
  checkpoint?:Checkpoint
  onSave:(s:Checkpoint|null)=>void=()=>{}
  credited=new Set<number>()
  stage=0
  fell=false
  fallFace=1
  litAt=-10
  get lamp(){
    return this.valley||this.theatre||this.inSideRoom?undefined:lamps[this.area]
  }
  get nearLamp(){
    const l=this.lamp,a=this.player
    return !!l&&!this.checkpoint?.mid&&a.floor&&Math.abs(a.x-l.x)<26&&a.y===l.y
  }
  snapshot(mid:boolean){
    const {layout,area,route,elapsed,kills,broken,shield,hitCount,repairHits,charged,relayTaken,reroll,vaultDone,belfryDone,vaultBoxTaken}=this
    const {ammo,reserve,melee}=this.player
    return {boons:structuredClone(this.boons),patrol:this.patrol,layout,area,route,elapsed,kills,broken,shield,hitCount,repairHits,charged,relayTaken,reroll,vaultDone,belfryDone,vaultBoxTaken,
      towerReady:this.towerReady,trails:structuredClone(this.trails),
      shortcut:this.shortcut,gemTaken:this.gemTaken,pathKills:[...this.pathKills],
      opened:this.bag.opened,secured:this.bag.secured,
      mid,ammo,reserve,melee,upgrades:[...this.upgrades],owned:[...this.owned],credited:[...this.credited],
      marks:this.planks.map(b=>({left:b.left,hits:b.marks.map(m=>({...m}))})),
      boards:this.planks.map(b=>[b.left,b.hp]),loot:this.loot.map(b=>({...b}))}
  }
  save(mid=false){
    if(this.inSideRoom)return
    this.bag.deposit()
    if(mid)this.raiseLift()
    if(this.area==='tower')return
    this.recordTrail()
    this.checkpoint=this.snapshot(mid)
    this.onSave(this.checkpoint)
  }
  restore(s:Checkpoint){
    // Legacy wolf-room saves lack the previous scene. Rebuild a cleared return route.
    if(s.area==='tower'){
      const area=s.route===maps.drain.name?'drain':'roof'
      const map=buildArea(area,!!(s.layout&(area==='drain'?4:2)))
      s={...s,area,mid:true,towerReady:true,credited:map.foes.map((_,i)=>i),
        boards:[],marks:[],loot:map.boxes.map(([x,y])=>({x,y,taken:true})),opened:true}
      this.onSave(s)
    }
    this.beginFlags(s.boons)
    this.towerReady=s.towerReady??false
    this.trails=structuredClone(s.trails??{})
    this.upgrades=[...(s.upgrades??[])]
    this.patrol=s.patrol??0;this.perchMap=undefined
    this.layout=s.layout
    this.enter(s.area)
    this.bag.reset(s.secured)
    this.bag.opened=!!s.opened||this.boons.paid.includes(this.map.name+'/box')
    this.checkpoint=s
    this.offers=[]
    this.owned=[...s.owned]
    this.credited=new Set(s.credited)
    this.shortcut=s.shortcut??false
    if(s.mid)this.raiseLift()
    if(this.shortcut)this.extendBridge()
    this.gemTaken=!!s.gemTaken
    this.pathKills=new Set(s.pathKills??[])
    this.cleared=this.credited.size+(this.shortcut?this.pathKills.size:0)
    for(const e of this.enemies)e.counted=this.credited.has(e.spawn)
    for(const k of ['elapsed','kills','broken','shield','hitCount','repairHits'] as const)this[k]=s[k]
    for(const k of ['charged','relayTaken','reroll','vaultDone','belfryDone'] as const)this[k]=s[k]
    this.vaultBoxTaken=s.vaultBoxTaken
    this.route=s.route
    this.pulseWait=0
    this.loot=s.loot.map(b=>({...b}))
    this.planks=this.planks.filter(b=>{
      b.hp=s.boards.find(([x])=>x===b.left)?.[1]??0
      b.marks=s.marks?.find(v=>v.left===b.left)?.hits.map(m=>({...m}))??[]
      return b.hp>0
    })
    this.surfaces=[...this.map.blocks,...this.planks]
    const at=s.mid&&this.lamp?this.lamp:{x:82,y:276}
    this.lastSafe={...at}
    Object.assign(this.player,{...at,hp:this.maxHp,ammo:s.ammo,reserve:s.reserve,melee:s.melee,immune:1.5})
    this.camera=clamp(at.x-243,0,this.map.width-640)
    this.mode='waking';this.stage=0;this.fell=false;this.litAt=0
    this.sound('wake')
  }
  skip(){
    if(this.mode==='dying')this.stage=2.4
    else if(this.mode==='waking')this.stage=Math.max(this.stage,.99)
  }
  constructor(){this.enter('street');this.mode='title'}
  start(layout=Math.floor(Math.random()*8),patrol=0,stage=false){
    this.patrol=patrol;this.perchMap=undefined
    this.tripSave=undefined
    this.bag.reset()
    this.towerReady=false;this.trails={}
    this.upgrades=[]
    this.layout=layout
    this.belfryDone=this.vaultDone=this.vaultBoxTaken=false
    this.pulseWait=0
    this.beginFlags()
    this.player=hero()
    if(!stage&&this.stats.tonics>0){
      this.stats.tonics--;this.boons.tonic=true;this.boons.life++
    }
    this.player.hp=this.maxHp
    this.player.ammo=this.capacity
    this.owned=[]
    this.offers=[]
    this.charged=false
    this.shield=this.hitCount=this.repairHits=0
    this.elapsed=this.kills=this.broken=0
    this.route=''
    this.enter('street')
    if(!stage)this.save()
  }
  valley?:Valley
  valleySave?:PassSave
  onValley:(data:PassSave)=>void=()=>{}
  passEntry(carry=false,id:PassId=5):PassSave{
    const {release,...p}=this.playbill(carry)
    return {...p,routeId:id,plumes:0,boons:{...p.boons,bonusHp:0,bonusAtk:0}}
  }
  playValley(direct=false,retry=false,data?:PassSave,id:PassId=5){
    const p=structuredClone(retry?this.valleySave!:data??this.passEntry(false,id))
    const campaign=retry?this.valley!.campaign:!!data
    this.start(0,0,true)
    this.checkpoint=undefined;this.theatreSave=undefined;this.valleySave=p
    this.beginFlags(p.boons,passId(p))
    this.upgrades=[...p.upgrades];this.owned=[...p.owned]
    this.kills=p.kills;this.elapsed=p.elapsed;this.shield=p.shield
    const s=this.valley=valley(direct,passId(p))
    s.direct=direct;s.campaign=campaign;s.flag=p.checkpoint;s.plumes=p.plumes;s.relics=s.id===10?p.relics??0:0
    this.map=this.baseMap=s.map
    this.trails[this.map.name]=[...p.trail]
    this.loadRoom()
    const x=direct?82:s.flag||82
    this.lastSafe={x,y:276}
    Object.assign(this.player,{x,hp:this.maxHp,ammo:this.capacity,reserve:240,melee:p.melee,immune:1})
    this.camera=clamp(x-243,0,this.map.width-640)
    this.enemies=this.enemies.filter(e=>!p.slain.includes(e.spawn))
    for(const e of this.enemies)e.counted=this.boons.paid.includes(this.map.name+'/enemy'+e.spawn)
    this.loot.forEach((b,i)=>b.taken=p.taken.includes(i))
    if(campaign)this.onValley(p)
  }
  private markPass(){
    const s=this.valley!
    this.bag.deposit()
    const p=this.valleySave={...this.passEntry(true,s.id),boons:structuredClone(this.boons),
      ...(s.id===10?{relics:s.relics}:{}),checkpoint:s.flag,plumes:s.plumes,shield:this.shield,
      taken:this.loot.flatMap((b,i)=>b.taken?[i]:[]),
      slain:this.map.foes.flatMap((_,i)=>this.enemies.some(e=>e.spawn===i)?[]:[i]),
      trail:[...this.trails[this.map.name]]}
    if(s.campaign)this.onValley(p)
  }
  get skyPort(){
    const a=this.player
    if(!this.skyway||!a.floor||a.roll||a.stagger||this.time-this.skyArrival<1.5)return
    const s=this.valley!,name=plans[s.id].name
    for(let i=0;i<2;i++){
      const b=this.loot[this.loot.length-2+i]
      if(!b?.taken)continue
      const [x,y]=portEnd(s,i)
      if(a.y===b.y&&Math.abs(a.x-b.x)<28)return {x,y,label:name+' '+(i+1)+' · 下行'}
      if(a.y===y&&Math.abs(a.x-x)<28)return {x:b.x,y:b.y,label:name+' '+(i+1)+' · 上行'}
    }
  }
  skyArrival=-10
  get vaultAction(){
    const s=this.valley,a=this.player
    if(s?.id!==10||s.arena||!a.floor||a.y!==276)return
    if(s.side){
      if(a.x<95)return '返回王城'
      if(!this.enemies.length&&Math.abs(a.x-570)<42)return '领取'+treasures[s.side-1]
    }else if(seals.some((x,i)=>!(s.relics&1<<i)&&Math.abs(a.x-x)<29))return '触碰残印'
  }
  private useVault(){
    const s=this.valley!
    if(!s.side){
      this.markPass()
      s.side=1+seals.findIndex(x=>Math.abs(this.player.x-x)<29)
      this.descend(false,castle(false,s.side))
      return
    }
    const claim=this.player.x>95,side=s.side
    if(claim)s.relics|=1<<(side-1)
    this.resumeRoute!();s.side=0
    this.markPass()
    this.sound(claim?'archive':'door')
    if(claim)this.notify(treasures[side-1]+' · 烬冕巨龙生命与攻击 −10%')
  }
  private valleyTick(){
    const s=this.valley!
    if(s.side)return
    this.recordTrail()
    if(s.arena){
      if(!this.boss){
        this.finishArena();this.sound('door')
        this.valleySave=undefined
        if(s.campaign)this.complete()
      }
    }else if(this.nearExit){
      s.flag=s.route.flags[s.route.flags.length-1];this.markPass()
      const next=this.valley=valley(true,s.id)
      next.relics=s.relics;next.flag=s.flag;next.plumes=s.plumes;next.campaign=s.campaign
      this.map=this.baseMap=next.map;this.loadRoom()
      Object.assign(this.player,{hp:this.maxHp,ammo:this.capacity,reserve:240})
      this.skillWait=0;this.sound('gust')
    }else if(s.flag!==this.valleySave?.checkpoint)this.markPass()
  }
  theatre?:Stage
  theatreSave?:Playbill
  onTheatre:(p?:Playbill)=>void=()=>{}
  playbill(carry=false):Playbill{
    return {boons:{...structuredClone(carry?this.boons:freshBoons()),bonusHp:0,bonusAtk:0,guarded:false,reflow:false},
      owned:carry?[...this.owned]:[],upgrades:carry?[...this.upgrades]:[],
      kills:carry?this.kills:0,elapsed:carry?this.elapsed:0,melee:carry&&this.player.melee,
      checkpoint:0,release:pulls.map(()=>false),taken:[],slain:[],trail:[],shield:0}
  }
  playTheatre(retry=false,data?:Playbill){
    const p=structuredClone(retry?this.theatreSave!:data??this.playbill())
    this.start(0,0,true)
    this.theatreSave=p
    this.resumeRoute=undefined
    this.checkpoint=undefined
    this.beginFlags(p.boons)
    this.upgrades=[...p.upgrades];this.owned=[...p.owned];this.kills=p.kills;this.elapsed=p.elapsed
    this.shield=p.shield
    const s=this.theatre=theatre()
    this.map=this.baseMap=s.map
    this.trails[this.map.name]=[...p.trail]
    this.loadRoom()
    s.checkpoint=p.checkpoint;s.lit=!!p.checkpoint
    s.release=p.release.map(v=>v?0:-1)
    s.struck=s.release[0]>=0
    if(s.struck)s.lift.top=268
    if(p.release[2])s.tilt.forEach((b,i)=>b.top=178+(3-i)*11)
    if(p.release[3])s.ferry.top=157
    const x=p.checkpoint||82
    Object.assign(this.player,{x,hp:this.maxHp,ammo:this.capacity,reserve:240,melee:p.melee,immune:1})
    this.camera=clamp(x-243,0,this.map.width-640)
    this.enemies=this.enemies.filter(e=>!p.slain.includes(e.spawn))
    for(const e of this.enemies)e.counted=this.boons.paid.includes(this.map.name+'/enemy'+e.spawn)
    this.loot.forEach((b,i)=>b.taken=p.taken.includes(i))
    this.lastSafe={x,y:276}
    this.onTheatre(p)
  }
  openStage(){
    this.theatre=theatre(true)
    this.map=this.baseMap=this.theatre.map
    this.loadRoom()
    Object.assign(this.player,{hp:this.maxHp,ammo:this.capacity,reserve:240})
    this.boss!.y=177;this.skillWait=0;this.sound('bell')
  }
  private theatreTick(){
    const s=this.theatre!,a=this.player
    this.recordTrail()
    if(s.arena){
      if(!this.boss&&!s.director){
        this.finishArena();this.sound('door')
        this.theatreSave=undefined;this.onTheatre(undefined)
        this.complete()
      }
      return
    }
    const lamp=lamps4.find(x=>x>s.checkpoint&&Math.abs(a.x-x)<32&&a.floor&&a.y===276)
    if(lamp||this.nearExit){
      s.checkpoint=lamp??lamps4[2];s.lit=true
      this.bag.deposit()
      const p=this.theatreSave={...this.playbill(true),boons:structuredClone(this.boons),
        checkpoint:s.checkpoint,release:s.release.map(t=>t>=0),shield:this.shield,
        taken:this.loot.flatMap((b,i)=>b.taken?[i]:[]),
        slain:this.map.foes.flatMap((_,i)=>this.enemies.some(e=>e.spawn===i)?[]:[i]),
        trail:[...this.trails[this.map.name]]}
      this.onTheatre(p)
      if(this.nearExit)this.openStage()
      else{cue(this,'lamp',s.checkpoint,224);this.sound('ignite');this.notify('幕间灯已点亮')}
    }
  }
  enter(area:Area){
    this.valleySave=undefined;this.valley=undefined;this.theatre=undefined
    this.journey=undefined
    this.mode='play'
    this.area=area
    this.shortcut=this.gemTaken=false;this.pathKills.clear()
    this.bag.opened=false;this.bag.openedAt=-10
    this.credited.clear();this.litAt=-10;this.fell=false;this.stage=0
    this.resumeRoute=undefined
    const bit={street:1,roof:2,drain:4,tower:0}[area]
    this.map=buildArea(area,Boolean(this.layout&bit))
    this.baseMap=this.map
    this.loadRoom()
  }
  private loadRoom(){
    this.guardBloom=0;this.ribbons=[]
    this.flares=[]
    this.skyArrival=-10;this.traces=[];this.cameraY=0;this.parryAt=this.lastAccent=-10
    this.liftStops.clear()
    this.fractures.clear();this.scalded.clear()
    this.arrived=-5
    this.clearArts()
    this.footfall=undefined;this.impacts=[]
    this.bag.flights=[]
    this.gained=undefined
    this.pulse=undefined
    this.target=this.boardAim=undefined
    this.relayTaken=this.reroll=false
    this.planks=this.map.boards.map(makeBoard)
    this.surfaces=[...this.map.blocks,...this.planks]
    this.chips=[]
    const {hp,ammo,reserve,melee,wardCD,cooldown}=this.player
    this.player={...hero(),hp,ammo,reserve,melee,wardCD,cooldown,flaming:this.upgrades.includes('ember')}
    this.lastSafe={x:82,y:276}
    this.numbers=[]
    this.cleared=this.time=this.camera=this.supply=this.shake=this.messageTime=0
    this.fallen=[]
    this.heat=[]
    this.bullets=[]
    this.sparks=[]
    this.loot=this.map.boxes.map(([x,y])=>({x,y,taken:this.inVault&&this.vaultBoxTaken}))
    if(this.map.cache){
      const [x,y]=this.map.cache
      this.loot.push({x,y,taken:false,shield:true})
    }
    this.enemies=this.map.foes.map(([kind,x,y],index)=>{
      const block=this.map.blocks.find(part=>part.left<=x && part.right>=x && part.top===y)!
      const form=this.journey?zoneOf(this.journey).forms[index]:undefined
      const fxTier:FxTier=form==='crab'||form==='warden'||form==='snail'?'elite':kind==='wolf'?'boss':kind==='mantis'||kind==='owl'&&this.inVault?'elite':'ordinary'
      const hp=fxTier==='boss'?this.budget.durability:this.budget.hp*(fxTier==='elite'?2:1)
      return {spawn:index,kind,form,fxTier,x,y:this.valley?.id===5&&kind==='owl'&&y<50?y-34:y,home:y,hp,max:hp,face:-1,flash:0,clock:index*2,phase:'idle',
        time:kind==='wolf'?1.2:.45,attack:0,round:0,min:block.left+14,maxX:block.right-14,
        speed:0,target:{x,y},followUp:false,patrol:index%2===0?-1:1}
    })
  }
  private descend(hidden=false,room?:MapData){
    const {map,player,planks,surfaces,enemies,loot,cleared,time,camera,lastSafe,relayTaken,reroll}=this
    this.resumeRoute=()=>{
      const {hp,ammo,reserve,melee,wardCD,cooldown}=this.player
      Object.assign(this,{map,planks,surfaces,enemies,loot,cleared,time,camera,lastSafe,relayTaken,reroll})
      this.player={...hero(),hp,ammo,reserve,melee,wardCD,cooldown,flaming:this.upgrades.includes('ember'),x:player.x,y:player.y,immune:1}
      this.resumeRoute=undefined
      this.clearArts()
      this.footfall=undefined;this.impacts=[]
      this.bag.flights=[]
      this.numbers=[]
      this.fallen=[]
      this.bullets=[];this.sparks=[];this.chips=[];this.heat=[]
      this.pulse=this.target=this.boardAim=undefined
      this.supply=this.shake=0
    }
    this.map=room??(hidden?this.detour!.map:this.area==='street'?vault:belfry)
    this.loadRoom()
    if(hidden){
      this.enemies=this.enemies.filter(e=>!this.pathKills.has(e.spawn))
      this.cleared=this.pathKills.size
      this.arrived=0
    }
    this.player.x=62
    this.sound('door')
  }
  private leaveSideRoom(through=false){
    const path=this.inDetour?this.detour:undefined
    const won=this.ready,foundry=this.inBelfry
    if(this.inVault)this.vaultBoxTaken=this.loot.some(box=>box.taken)
    this.resumeRoute?.()
    this.messageTime=0
    if(path){
      this.arrived=this.time
      if(through&&won&&!this.shortcut){
        this.shortcut=true
        this.extendBridge()
        this.cleared+=this.pathKills.size
        this.landAt(path.exit)
        this.bag.award(this.player.x,this.player.y-16,this.time,3)
        this.notify('捷径已贯通  ·  星砂 +3')
        this.sound('archive')
        this.save(this.checkpoint?.mid)
      }else this.sound('door')
      return
    }
    if(won&&foundry){
      this.belfryDone=true
      this.shield++
      this.sound('shield')
      this.notify('铜钟螳  ·  护盾 +1  ·  星砂 +5')
    }else if(won){
      this.vaultDone=true
      this.pulseWait=0
      this.player.reserve+=12
      this.sound('loot')
      this.notify('脉冲 6 秒  ·  备弹 +12  ·  星砂 +5')
    }
    if(won){
      this.bag.award(this.player.x,this.player.y-12,this.time,5)
      this.save(this.checkpoint?.mid)
    }
  }
  choose(area:'roof'|'drain'){
    if(this.mode!=='choice')return
    this.route=maps[area].name
    this.draft(area)
  }
  private allowed(k:Trait){
    const b=this.boons
    if(k==='life')return b.life<5
    if(k==='might')return b.force<5
    if(k==='eye')return b.eye<4
    return k!=='gun'&&k!=='blade'||b[k]<3
  }
  private draft(area:Area){
    this.nextArea=area
    this.offers=offerTraits([...this.owned,...this.upgrades])
    this.mode='trait'
  }
  refreshTraits(){
    if(this.mode!=='trait'||!this.reroll)return
    this.reroll=false
    this.offers=offerTraits([...this.owned,...this.upgrades],this.offers)
    this.sound('loot')
  }
  pick(index:number){
    const key=this.offers[index]
    if(this.mode!=='trait'||!key)return
    if(key==='life'||key==='might'||key==='gun'||key==='blade'||key==='eye'){
      this.boons[key==='might'?'force':key]++
      if(key==='life')this.player.hp+=15
    }
    if(!this.owned.includes(key))this.owned.push(key)
    this.offers=[]
    if(this.journey){
      this.mode='play';this.markTrip()
      this.notify('双印赐福 · '+traits[key].badge);this.sound('link')
      return
    }
    const tower=this.nextArea==='tower'
    if(!tower){this.enter(this.nextArea);this.spring()}
    const actor=this.player
    if(tower)actor.reserve=Math.max(36,actor.reserve)
    else if(this.area==='roof')actor.reserve+=24
    else if(this.area==='drain')this.heal(20)
    if(key==='guard')this.shield+=2
    if(key==='repair'){this.heal(20);this.repairHits=0}
    if(isGrowth(key))this.gain(key)
    else this.sound('loot')
    if(!isGrowth(key))this.notify(this.combo?'联动激活  ·  '+this.combo.name:'特性已激活  ·  '+traits[key].name)
    if(tower)this.enterTower()
    else this.save()
  }
  private enterTower(){
    // Bank the second trait once, while the preceding district and its lamp still exist.
    this.towerReady=true
    this.save(true)
    this.enter('tower')
    this.spring()
    this.player.reserve=Math.max(36,this.player.reserve)
  }
  notify(text:string){this.message=text;this.messageTime=1.7}
  burst(x:number,y:number,color:string,count:number){
    for(let index=0;index<count;index++){
      const angle=Math.random()*Math.PI*2,speed=20+Math.random()*88,life=.12+Math.random()*.28
      this.sparks.push({x,y,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle),life,max:life,color})
    }
  }
  get nearExit(){
    if(this.area==='tower'||this.theatre?.arena||this.valley?.arena||this.valley?.side)return false
    const exit=exitPoint(this.map)
    return Math.abs(this.player.x-exit.x)<=23+7 && this.player.y>=exit.y-68 && this.player.y-bodyHeight(this.player)<=exit.y
  }
  get ready(){return this.cleared>=this.map.required}
  get boss(){return this.enemies.find(enemy=>enemy.kind==='wolf')}
  tick(input:Control & {guard?:boolean}){
    if(this.numbers.length&&(this.mode==='play'||this.mode==='won'||this.mode==='dying'))advanceFeedback(this,stepTime)
    if(this.mode==='dying'||this.mode==='waking'){
      this.stage+=stepTime
      for(const s of this.sparks){s.x+=s.vx*stepTime;s.y+=s.vy*stepTime;s.life-=stepTime}
      if(this.sparks.length)this.sparks=this.sparks.filter(s=>s.life>0)
      if(this.stage>.25){this.bullets=[];this.chips=[];this.pulse=undefined;this.fallen=[]}
      if(this.stage>.19)this.traces=[]
      this.shake=until(this.shake)
      if(this.mode==='dying'){
        const a=this.player
        if(this.stage>=.98&&this.stage-stepTime<.98&&!this.fell)this.sound('kneel')
        if(!a.floor&&!this.fell){
          a.vy+=1200*stepTime
          const y=a.y+a.vy*stepTime
          const ground=this.map.blocks.filter(b=>a.x>=b.left&&a.x<=b.right&&a.y<=b.top&&y>=b.top).sort((a,b)=>a.top-b.top)[0]
          a.y=ground?.top??y
          if(ground)a.floor=true
          if(a.y>376)this.fell=true
        }
        if(this.stage>=2.4){
          const elapsed=this.elapsed
          if(this.valley){this.playValley(this.valley.direct,true);this.mode='waking';this.stage=0;this.sound('wake')}
          else if(this.theatre){const direct=this.theatre.arena&&!this.theatreSave?.checkpoint;this.playTheatre(true);if(direct)this.openStage();this.mode='waking';this.stage=0;this.sound('wake')}
          else if(this.journey&&this.tripSave){
            this.tripSave.trip.slain=[]
            this.tripSave.elapsed=elapsed
            this.beginTrip(this.tripSave);this.mode='waking';this.stage=0;this.sound('wake')
          }
          else if(this.checkpoint)this.restore(this.checkpoint)
          else this.start(this.layout)
          this.elapsed=elapsed
        }
      }else if(this.stage>=1){this.mode='play';this.stage=0}
      return
    }
    if(this.mode!=='play'&&this.mode!=='won')return
    if(this.fallen.length)this.fallen=this.fallen.filter(remnant=>(remnant.life-=stepTime)>0)
    if(this.mode==='won'){
      if(this.lab.cast)this.lab.reset()
      this.time+=stepTime
      this.magic(false)
      this.sparks=[]
      this.bullets=[]
      this.heat=[]
      this.pulse=undefined
      this.shake=0
      this.player.kick=this.player.roll=this.player.boost=0
      this.player.swing=until(this.player.swing)
      this.player.draw=until(this.player.draw)
      this.player.stagger=until(this.player.stagger)
      return
    }
    if(this.lab.stop>0)this.lab.stop--
    const hero=this.player
    if(this.lab.cast){
      if(input.swap){hero.switchPending=!hero.switchPending;hero.follow=false}
      if(hero.switchPending&&input.fire)hero.follow=true
      input={axis:0,fire:false,jump:false,roll:false,reload:false,down:false}
    }
    if(hero.wardCD)hero.wardCD--
    if(hero.ward>=0&&++hero.ward>=36)hero.ward=-1
    if(input.guard&&hero.ward<0&&!hero.wardCD&&!hero.roll&&!hero.stagger&&!this.journey?.ride){
      hero.guardHealed=false;hero.ward=0;hero.wardCD=this.dummy?0:120;hero.face=input.axis||hero.face
      hero.swing=hero.draw=hero.chain=hero.turn=hero.kick=hero.aimLock=0
      hero.queued=hero.follow=hero.switchPending=false
      this.target=this.boardAim=undefined
      this.sound('lift')
    }
    if(hero.ward>=0)input={...input,fire:false,holdingFire:false,roll:false,pulse:false,swap:false,secret:false,down:false,tapDown:false}
    if(input.secret&&this.skyPort){
      const {x,y}=this.skyPort
      this.landAt({x,y});this.cameraY=clamp(y-167,-375,0)
      this.skyArrival=this.time
      this.sound('lift');this.burst(x,y-16,plans[this.valley!.id].color,15)
    }
    if(input.secret&&this.vaultAction){this.useVault();return}
    if(this.journey){
      const site=action(this)
      if(this.doorLock!==undefined&&Math.abs(hero.x-this.doorLock)>28)this.doorLock=undefined
      if(site?.kind==='door'||site?.kind==='pass'){
        if(this.doorLock===undefined&&this.useSite(input.down||!!input.tapDown))return
      }else if(site?.kind!=='coffer'&&input.secret&&this.useSite(input.down||!!input.tapDown))return
    }
    if(input.secret&&this.passageEnd){
      if(!this.shortcut)this.descend(true)
      else{
        this.landAt(this.passageEnd==='entry'?this.detour!.exit:this.detour!.entry)
        this.sound('door')
      }
      return
    }
    if(input.secret&&this.nearLamp){
      this.litAt=this.time
      this.sound('ignite')
      this.notify(this.area==='drain'?'巡夜灯已点亮  ·  检修台通电':'巡夜灯已点亮')
      this.save(true)
    }
    if(input.secret&&this.nearHatch){this.descend();return}
    if(input.secret&&this.nearReturn){this.leaveSideRoom();return}
    this.time+=stepTime
    if(this.footfall&&this.time-this.footfall.at>=.24)this.footfall=undefined
    this.elapsed+=stepTime
    while(this.impacts.length&&this.time-this.impacts[0].at>.19)this.impacts.shift()
    while(this.bag.flights.length&&this.time-this.bag.flights[0].at>1.1)this.bag.flights.shift()
    this.pulseWait=until(this.pulseWait)
    if(this.pulse&&(this.pulse.life-=stepTime)<=0)this.pulse=undefined
    this.messageTime=until(this.messageTime)
    if(this.guardBloom)this.guardBloom=until(this.guardBloom)
    while(this.traces.length&&this.time-this.traces[0].at>.19)this.traces.shift()
    while(this.ribbons.length&&this.time-this.ribbons[0].at>.26)this.ribbons.shift()
    this.shake=until(this.shake)
    for(const plank of this.planks)plank.flash=until(plank.flash)
    this.chips=this.chips.filter(piece=>{
      piece.x+=piece.vx*stepTime;piece.y+=piece.vy*stepTime
      piece.vy+=490*stepTime
      return (piece.life-=stepTime)>0
    })
    if(this.theatre)rig(this,e=>this.hitEnemy(e,e.hp,aimPoint(e),'#ffcf85'),()=>this.hurt())
    if(this.journey?.layer===3||this.valley&&!this.valley.arena)this.fragileFloors()
    if(this.valley){passStep(this,()=>this.hurt());if(!hero.hp)return}
    if(this.journey?.ride)this.travel(input)
    else if(this.lab.cast){
      this.lab.step(this)
      if(this.map.spikes.some(([x,r,y])=>hero.x>=x-3&&hero.x<=r+3&&hero.y>y-11&&hero.y<=y+8))this.hurt()
    }else this.move(input)
    if(this.player.hp<=0)return
    const focus=this.lab.cast,px=this.player.x
    // A crossing cut should pass through the frame without dragging the background on each stroke.
    const follow=focus?.i===1?.4+.6*clamp((focus.f-136)/23,0,1):.4
    const anchor=focus?clamp(focus.x+(px-focus.x)*follow,px-282,px+167):px
    this.camera=clamp(anchor-243,0,this.map.width-640)
    if(this.highTrail||this.cameraY){
      const y=this.player.y
      const target=this.highTrail?clamp(y-167,-375,0):0
      this.cameraY=Math.min(0,clamp(this.cameraY+(target-this.cameraY)*.092,y-284,y-87))
      if(this.cameraY>-.25)this.cameraY=0
    }
    this.magic(!!input.skill,input.slot)
    if(input.pulse&&!this.pulseWait)this.castPulse()
    for(const enemy of this.enemies){
      if(enemy.hp<=0)continue
      if(!this.dummy&&enemy.kind==='wolf'&&transform(this,enemy))continue
      const burn=enemy.burn
      if(burn&&--burn.next<=0){
        this.hitEnemy(enemy,burn.ability??this.base(burn.fire?'gun':'blade')*(burn.factor??.28)*(burn.fire&&(burn.factor??0)>.18&&this.stats.attack>=30?1.2:1),aimPoint(enemy),'#ff9a47',false,true)
        if(--burn.ticks<=0||!enemy.hp)enemy.burn=undefined
        else burn.next=48
      }
      if(enemy.shift)continue
      if(enemy.frostLock)enemy.frostLock--
      const fromX=enemy.x
      if(this.lab.lifted.has(enemy)){enemy.flash=until(enemy.flash);continue}
      if(enemy.frozen){
        enemy.frozen--;enemy.flash=until(enemy.flash)
        if(!enemy.frozen)this.burst(enemy.x,enemy.y-14,'#bbffff',8)
      }
      else if(enemy.hp>0){
        if(this.skyway&&enemy.phase==='idle'&&(enemy.home<50||hero.y<35)&&Math.abs(hero.y-enemy.home)>159){
          enemy.flash=until(enemy.flash);observeFoe(enemy,fromX);continue
        }
        if(this.valley&&this.valley.id!==5)(this.valley.id===10?finalAI:this.valley.id===9?zenithAI:this.valley.id===8?cloudAI:this.valley.id===7?harborAI:flowerEnemy)(this,enemy,damage=>{
          if(hero.ward>=0&&(enemy.x-hero.x)*hero.face>=0){if(!hero.immune)this.sound('clink');hero.immune=Math.max(hero.immune,.26)}
          else if(this.valley?.id===9&&enemy.kind==='wolf'&&enemy.attack===2)
            this.hurt(false,damage,{x:hero.x,y:hero.y-30,vx:0,vy:1})
          else this.hurt(false,damage,enemy)
        })
        else if(this.valley&&enemy.kind==='wolf')kite(this,enemy,heavy=>this.hurt(false,heavy?this.budget.heavy:this.budget.boss,enemy))
        else if(this.theatre){
          const strike=(damage:number)=>{
            if(hero.immune)return
            if(hero.ward>=0&&(enemy.x-hero.x)*hero.face>=0){this.sound('clink');hero.immune=.32}
            else this.hurt(false,damage,enemy)
          }
          if(enemy.kind==='wolf')conduct(this,enemy,heavy=>strike(heavy?this.budget.heavy:this.budget.boss))
          else puppet(this,enemy,()=>strike(this.incoming(enemy.fxTier,enemy.kind==='sentry')))
        }
        else if(this.dummy)enemy.flash=until(enemy.flash)
        else this.enemyStep(enemy)
        disengage(this,enemy,fromX)
      }
      observeFoe(enemy,fromX)
    }
    this.dangers()
    this.projectiles()
    if(this.player.hp<=0)return
    if(this.journey&&hero.crouch&&action(this)?.kind==='coffer')this.useSite(true)
    this.collect()
    for(const r of this.relics){
      if(this.upgrades.includes(r.key)||Math.abs(r.x-this.player.x)>23||Math.abs(r.y-this.player.y)>=23)continue
      if(pickup[r.key]==='touch'||this.player.crouch)this.gain(r.key)
    }
    for(const box of this.loot){
      if((box.shield||this.player.crouch)&&!box.taken && Math.abs(this.player.x-box.x)<19 && Math.abs(this.player.y-box.y)<25){
        box.taken=true
        if(this.skyway&&box.y<0)this.notify(plans[this.valley!.id].name+' · 已开启')
        if(box.shield){
          this.shield++

        }else{
          this.player.reserve+=12
          this.supply=0

        }
        this.sound('loot')
        this.burst(box.x,box.y-8,box.shield?'#8defff':'#ffe584',12)
      }
    }
    this.sparks=this.sparks.filter(spark=>{
      spark.x+=spark.vx*stepTime;spark.y+=spark.vy*stepTime
      spark.vy+=200*stepTime
      return (spark.life-=stepTime)>0
    })
    const token=this.token
    if(token&&this.player.floor&&this.player.y===token.y&&Math.abs(this.player.x-token.x)<20){
      const saved=stamp(this.patrol,this.map.name)
      this.burst(token.x,token.y-16,colors[this.patrol],14);this.sound('archive')
      this.notify(saved?'巡迹留印　·　'+this.map.name:'巡迹留印　·　仅本次有效')
    }
    const relay=this.map.relay
    if(relay&&!this.relayTaken&&Math.abs(this.player.x-relay[0])<=18&&Math.abs(this.player.y-relay[1])<22){
      this.reroll=this.relayTaken=true
      this.sound('loot')
      this.burst(relay[0],relay[1]-14,'#d5aaff',22)
      this.notify('信标已连接')
    }
    if(this.valley){this.valleyTick();return}
    if(this.theatre){this.theatreTick();return}
    if(this.journey){this.tripTick();return}
    this.recordTrail()
    if(this.inSideRoom){
      if(this.inDetour&&!this.gemTaken){
        const gem=this.detour!.gem
        if(Math.abs(this.player.x-gem.x)<17&&Math.abs(this.player.y-gem.y)<21){
          this.gemTaken=true
          this.prize('gem',gem.x,gem.y-12,3)
          this.notify('星砂簇  ·  星砂 +3')
          this.sound('cache')
        }
      }
      if(this.ready&&this.nearExit)this.leaveSideRoom(true)
      return
    }
    if(this.area==='tower'&&!this.boss){
      this.finishArena()
      this.complete()
      this.tripSave=this.nextChapter(0)
      this.onTrip(this.tripSave)
      this.checkpoint=undefined;this.onSave(null)
      this.sound('door')
    }else if(this.nearExit&&this.ready){
      this.sound('door')
      if(this.area==='street')this.mode='choice'
      else if(this.towerReady)this.enterTower()
      else this.draft('tower')
    }
  }
  private move(input:Control){
    const actor=this.player
    actor.cooldown=actor.cooldown<=stepTime+1e-9?0:until(actor.cooldown)
    actor.immune=actor.immune<=stepTime+1e-9?0:until(actor.immune)
    actor.stagger=until(actor.stagger)
    actor.roll=until(actor.roll)
    actor.drop=until(actor.drop)
    actor.coyote=actor.floor?.11:until(actor.coyote)
    actor.jumpBuffer=input.jump?.15:until(actor.jumpBuffer)
    actor.boost=until(actor.boost)
    actor.landing=until(actor.landing)
    actor.tapWindow=until(actor.tapWindow)
    const tapped=input.tapDown??(input.down&&!actor.downHeld)
    actor.downHeld=input.down
    const onLedge=actor.floor&&this.map.blocks.some(block=>block.ledge&&block.top===actor.y&&actor.x>block.left-7&&actor.x<block.right+7)
    if(!onLedge||actor.tapFloor!==actor.y)actor.tapWindow=0
    if(onLedge&&!actor.roll&&((input.down&&input.jump)||(tapped&&actor.tapWindow>0))){
      actor.drop=.22;actor.dropFloor=actor.y
      actor.jumpBuffer=actor.coyote=actor.tapWindow=0
      actor.vy=86
      actor.floor=false
    }else if(onLedge&&tapped){
      actor.tapWindow=.32;actor.tapFloor=actor.y
    }
    if(input.roll&&!actor.cooldown){
      actor.roll=.265;actor.cooldown=this.dummy?0:this.rollTime
      actor.face=actor.rollDirection=input.axis||actor.face
      if(this.owned.includes('slide')){
        if(this.owned.includes('surge'))this.charged=true
        const amount=Math.min(6,actor.reserve,this.capacity-actor.ammo)
        actor.reserve-=amount;actor.ammo+=amount
        if(amount)actor.reload=0
      }
      actor.immune=Math.max(actor.immune,.2)
      this.sound('roll')
    }
    if(actor.jumpBuffer>0&&(actor.coyote>0||actor.airJump)&&!actor.roll){
      const extra=!actor.coyote
      if(extra){
        actor.airJump=false
        actor.boost=.22
        if(this.owned.includes('vault'))this.charged=true
      }
      actor.vy=extra?-382:-432
      if(!extra&&this.valley?.id===8&&!this.valley.arena&&actor.y===276&&drums.some(x=>Math.abs(actor.x-x)<=39)){
        actor.vy=-602;actor.boost=.25;this.sound('drum')
        this.valley.impact={x:actor.x,y:276,t:this.time,kind:0}
      }
      if(this.valley?.id===5&&!this.valley.arena&&drafts.some(x=>Math.abs(x-actor.x)<47)){
        actor.vy=-615;actor.boost=.25;this.sound('gust')
      }
      if(!extra&&spring(this)){actor.vy=-885;actor.boost=.28;this.sound('gust')}
      actor.jumpBuffer=actor.coyote=actor.landing=actor.drop=0
      actor.rise=.125
      this.sound(extra?'boost':'jump')
      this.burst(actor.x,actor.y,extra?'#8effed':'#78cacc',extra?12:5)
    }
    actor.crouch=input.down&&actor.floor&&actor.vy===0&&!actor.roll
    actor.vx=actor.roll?actor.rollDirection*350:input.axis*(actor.crouch?82:204)
    if(!actor.roll&&!actor.vy&&inMud(this.map,actor))actor.vx*=.68
    actor.aimLock=until(actor.aimLock)
    // Lock the current slash. Remember the latest direction for the next free tick.
    if(actor.roll||actor.ward>=0)actor.turn=0
    else if(input.axis)actor.turn=input.axis
    const oldX=actor.x
    actor.x=clamp(actor.x+actor.vx*stepTime,9,this.map.width-9)
    for(const block of this.surfaces){
      if(block.ledge||actor.y<=block.top)continue
      if(oldX+7<=block.left && actor.x+7>block.left)actor.x=block.left-7
      if(oldX-7>=block.right && actor.x-7<block.right)actor.x=block.right+7
    }
    actor.stride+=(actor.x-oldX)*actor.face*Math.PI/32
    const oldY=actor.y
    actor.rise=until(actor.rise)
    const shortJump=input.holdingJump===false&&!actor.rise&&actor.vy<0
    const gravity=shortJump?2040:Math.abs(actor.vy)<74?835:actor.vy>0?1190:1080
    actor.vy=Math.min(600,actor.vy+gravity*stepTime)
    actor.y+=actor.vy*stepTime
    const ceiling=this.highTrail?-277:Math.min(62,Math.max(-277,oldY))
    if(actor.y<ceiling){actor.y=ceiling;actor.vy=0}
    actor.floor=false
    for(const block of this.surfaces){
      if(block.ledge&&actor.drop&&actor.dropFloor===block.top)continue
      if(actor.x+7>block.left && actor.x-7<block.right && oldY<=block.top && actor.y>=block.top){
        if(actor.vy>180){
          this.footfall={at:this.time,x:actor.x,y:block.top,left:block.left,right:block.right,
            power:clamp((actor.vy-180)/330,0,1),ledge:!!block.ledge}
          actor.landing=.12
          this.burst(actor.x,block.top,block.ledge?'#8be0bb':this.inSideRoom||this.area==='drain'?'#ab9f87':'#76c5d8',4)
        }
        actor.floor=true;actor.y=block.top;actor.vy=0;actor.airJump=true;actor.airRestored=false
      }
    }
    const spike=this.map.spikes.some(([left,right,y])=>actor.x>=left-3&&actor.x<=right+3&&actor.y>y-11&&actor.y<=y+8)
    if(actor.y>376){
      this.hurt(true)
      if(!actor.hp)return
      Object.assign(actor,this.lastSafe,{vy:0,roll:0,floor:true,airJump:true,jumpBuffer:0})

    }else if(spike&&!actor.immune){
      this.hurt()
      actor.vy=-224
    }else if(actor.floor&&!spike&&this.map.blocks.some(block=>!block.fragile&&block.top===actor.y&&actor.x>block.left+12&&actor.x<block.right-12)){
      this.lastSafe={x:actor.x,y:actor.y}
    }
    actor.crouch=actor.floor&&!!(input.down||input.tapDown)&&!actor.roll&&actor.vy===0
    if(actor.ward>=0)actor.fireDelay=until(actor.fireDelay)
    if(actor.hp>0&&actor.ward<0)this.weapon(input)
  }
  private closeCombat(input:Control){
    const actor=this.player
    this.target=this.boardAim=undefined
    actor.chain=until(actor.chain)
    if(actor.roll){
      actor.swing=actor.chain=0
      actor.queued=false
      return
    }
    // One hold buys one grounded string. Air repeats stop when the feet touch down.
    if(!actor.floor||!input.holdingFire)actor.groundSpent=false
    if(actor.floor&&actor.cut===3&&input.holdingFire&&!input.fire)actor.groundSpent=true
    if(input.fire)actor.groundSpent=false
    const finishing=actor.floor&&actor.cut===2&&actor.swing>0
    if(finishing)actor.groundSpent=true
    const held=!!input.holdingFire&&!actor.switchPending&&!actor.groundSpent
    actor.flow=held
    if(input.fire&&(!finishing||actor.swing<=.10+1e-9))actor.queued=true
    const changeLevel=actor.floor===(actor.cut===3)
    if(actor.swing&&actor.connected&&changeLevel&&(actor.queued||held)&&
       cuts[actor.cut].span-actor.swing>=cuts[actor.cut].contact+.025)actor.swing=0
    if(!actor.swing&&!actor.queued&&held)actor.queued=true
    if(!actor.swing&&actor.queued){
      if(actor.turn){actor.face=actor.turn;actor.turn=0}
      if(!actor.chain||actor.draw)actor.windFrom=bladePose(actor).angle
      actor.airUp=!actor.floor&&(actor.cut===3&&actor.chain>0?!actor.airUp:actor.vy<0)
      actor.cut=!actor.floor?3:actor.chain&&actor.cut<2?actor.cut+1:0
      const action=cuts[actor.cut]
      actor.queued=false
      actor.connected=false
      actor.swing=action.span
      actor.groundSpent=actor.cut===2
      actor.chain=actor.cut===2?0:action.span+.26
      this.sound(actor.cut===2?'finish':actor.cut===0||actor.cut===3&&actor.airUp?'lift':'slash')
    }
    const action=cuts[actor.cut]
    if(!actor.swing||actor.connected||action.span-actor.swing+1e-9<action.contact)return
    actor.connected=true
    const origin={x:actor.x,y:actor.y-firingHeight(actor)}
    const inside=(point:Point,padding:number)=>{
      const ahead=(point.x-origin.x)*actor.face,height=point.y-origin.y
      return ahead>=-7&&Math.abs(height)<=(actor.cut===3?65:46)&&
        Math.hypot(ahead,height)<=action.reach+padding&&!obstacle(this.surfaces,origin,point)
    }
    const knot=this.journey?.world===0?latch(this.journey):undefined
    if(knot&&inside(knot,7))this.openPass(knot)
    if(this.owned.includes('tide')||this.forge.blade>=90&&actor.cut===2){
      let cleared=false
      this.bullets=this.bullets.filter(shot=>{
        if(!shot.hostile||shot.pattern==='crown'||shot.style==='quake'||!inside(shot,shot.radius+(this.forge.blade>=90&&actor.cut===2?66:0)))return true
        if(shot.style==='ice'||shot.fxTier==='boss')this.splinter(shot,shot)
        else this.burst(shot.x,shot.y,'#89ffff',12)
        cleared=true
        return false
      })
      if(cleared){
        if(this.forge.blade>=90&&actor.cut===2)this.flare('blade')
        this.pulseWait=Math.max(0,this.pulseWait-1)
        if(this.owned.includes('moon'))actor.cooldown=0
        this.sound('shield')
      }
    }
    const heavy=actor.cut>=2,boost=heavy&&this.owned.includes('moon')
    let landed=false
    if(this.theatre&&!this.theatre.arena)pulls.forEach((p,i)=>{if(inside(p,11))cut(this,i)})
    for(const enemy of this.enemies){
      const point=aimPoint(enemy)
      if(enemy.hp<=0||enemy.shift)continue
      if(!inside(point,enemy.kind==='wolf'?24:enemy.kind==='mantis'?15:6)){
        if(this.forge.blade>=80&&actor.cut===2&&inside(point,66)){
          this.ribbons.push({from:origin,to:point,at:this.time,arc:true})
          this.hitEnemy(enemy,this.base('blade')*1.2,point,'#83ffec')
          landed=true
        }
        continue
      }
      const bonus=this.weave(enemy,true)
      const beforeHit=enemy.hp
      const roll=this.strikeRoll('blade',action.damage*1.5+.5*(Number(boost)+bonus))
      if(this.forge.blade>=30)roll.amount+=this.base('blade')*.35
      this.hitEnemy(enemy,roll,point,actor.flaming?'#ff9850':actor.cut===2?'#ffcd75':'#78fff4',true)
      if(this.forge.blade>=30)this.clash(point.x,point.y,false)
      if(!enemy.shift&&!(enemy.awake&&this.valley?.id===6)&&actor.flaming&&!enemy.burn?.fire&&enemy.hp&&enemy.hp<beforeHit)enemy.burn={ticks:3,next:enemy.burn?.next??49}
      landed=true
    }
    // Resolve cover before damaging the nearest plank so the breaking cut never passes through.
    for(const board of this.planks){
      const edge={x:clamp(origin.x,board.left,board.right),y:clamp(origin.y,board.top,board.bottom)}
      if((edge.x-origin.x)*actor.face<0||distance(origin,edge)>action.reach||
         Math.abs(edge.y-origin.y)>(actor.cut===3?65:46))continue
      if(obstacle(this.surfaces,origin,edge)?.block!==board)continue
      this.breakWood(board,edge.x,edge.y,true)
      break
    }
    if(landed){
      if(this.forge.blade>=70&&actor.cut===3&&!actor.floor&&!actor.airJump&&!actor.airRestored){
        actor.airJump=true;actor.airRestored=true;this.flare('blade')
      }
      if(this.forge.blade>=40&&actor.cut===2){
        actor.cooldown=Math.max(0,actor.cooldown-(this.forge.blade>=50?.5:.3))
        if(this.forge.blade>=60)actor.wardCD=0
        this.flare('blade')
      }
      if(boost)actor.cooldown=Math.max(0,actor.cooldown-.3)
      this.regenerate()
    }
  }
  private weave(enemy:Enemy,melee:boolean){
    const last=enemy.lastHit
    enemy.lastHit={melee,time:this.elapsed}
    if(!last||last.melee===melee||this.elapsed-last.time>1.2)return 0
    if(this.stats.attack>=40){
      this.pulseWait=Math.max(0,this.pulseWait-(this.stats.attack>=50?1:.5))
      if(this.stats.attack>=80)this.player.cooldown=Math.max(0,this.player.cooldown-.6)
      if(this.stats.attack>=60)this.skillWait=Math.max(0,this.skillWait-78)
      this.flare('attack')
    }
    const prism=this.stats.attack>=70?.8:0
    if(!this.owned.includes('weave'))return prism
    if(this.owned.includes('slide'))this.player.cooldown=Math.max(0,this.player.cooldown-.3)
    this.burst(enemy.x,aimPoint(enemy).y,'#dca5ff',9)
    this.sound('link')
    return 1+prism
  }
  private regenerate(){
    if(this.player.hp<=0)return
    if(!this.owned.includes('repair')||++this.repairHits%8)return
    const actor=this.player
    if(actor.hp===this.maxHp&&this.owned.includes('guard')&&this.shield<3&&!this.boons.reflow){
      this.boons.reflow=true;this.shield++;this.checkpointFlags()
    }
    else this.heal(4)
    this.burst(actor.x,actor.y-16,'#76ffbc',12)
  }
  private weapon(input:Control){
    const actor=this.player
    actor.kick=until(actor.kick)
    actor.fireDelay=until(actor.fireDelay)
    if(actor.swing>0&&actor.swing<=stepTime+1e-9)actor.windFrom=bladePose(actor).angle
    actor.swing=actor.swing<=stepTime+1e-9?0:until(actor.swing)
    if(!actor.swing&&!actor.queued&&!input.holdingFire&&actor.melee&&!actor.draw)actor.windFrom=actor.crouch?-.25:actor.floor?.22:-.42
    actor.draw=until(actor.draw)
    if(this.wind||this.nextShot||input.skill&&this.maxSlot&&!this.skillWait&&(input.slot||0)<=this.maxSlot)input={...input,fire:false,holdingFire:false,reload:false}
    if(input.swap){
      actor.switchPending=!actor.switchPending
      actor.queued=actor.follow=false
    }
    // A tap after U belongs to the incoming weapon, even during a roll.
    if(actor.switchPending){
      if(input.fire)actor.follow=true
      input={...input,fire:false}
      const action=cuts[actor.cut]
      if(!actor.roll&&(!actor.swing||(actor.connected&&action.span-actor.swing>=action.contact+.033))){
        actor.windFrom=actor.melee?bladePose(actor).angle:-1.48
        actor.melee=!actor.melee
        actor.switchPending=false
        actor.swing=actor.chain=actor.aimLock=actor.reload=actor.kick=0
        actor.draw=drawTime
        this.sound('switch')
      }
    }
    if(!actor.melee&&actor.draw&&input.fire)actor.follow=true
    if(actor.follow&&!actor.switchPending&&!actor.roll&&(actor.melee||(!actor.draw&&!actor.fireDelay))){
      input={...input,fire:true}
      actor.follow=false
    }else if(!actor.melee&&actor.draw)input={...input,fire:false}
    if(!actor.roll&&actor.turn&&!actor.swing){
      if(actor.face!==actor.turn)actor.aimLock=0
      actor.face=actor.turn
      actor.turn=0
    }
    if(actor.melee){this.closeCombat(input);return}
    if(actor.reload>0){
      actor.reload=until(actor.reload)
      if(!actor.reload){
        const amount=Math.min(this.capacity-actor.ammo,actor.reserve)
        actor.ammo+=amount;actor.reserve-=amount;this.sound('reload')
      }
    }
    if(!actor.ammo&&!actor.reserve){
      if(!this.supply){this.supply=4;this.notify('弹药耗尽  ·  等待应急补给')}
      this.supply=until(this.supply)
      if(!this.supply){actor.reserve=6;this.sound('loot')}
    }
    if(!actor.reload && (input.reload||!actor.ammo) && actor.ammo<this.capacity&&actor.reserve)actor.reload=.86
    if(actor.roll){this.target=this.boardAim=undefined;return}
    const origin={x:actor.x,y:actor.y-firingHeight(actor)}
    if(actor.aimLock&&!input.fire&&this.target?.hp!==0&&
       (!this.target||((this.target.x-actor.x)*actor.face>0&&distance(origin,aimPoint(this.target))<=reach&&!obstacle(this.surfaces,origin,aimPoint(this.target)))))return
    this.target=lockTarget(this)
    this.boardAim=this.autoAim?boardInFront(this):undefined
    if(this.boardAim)this.target=undefined
    const aim=this.boardAim?{x:this.boardAim.left+16,y:Math.max(this.boardAim.top+4,Math.min(this.boardAim.bottom-4,origin.y))}:this.target?aimPoint(this.target):undefined
    actor.angle=aim?Math.atan2(aim.y-origin.y,aim.x-origin.x):actor.face===1?0:Math.PI
    if(!input.fire||actor.fireDelay)return
    if(!actor.ammo||actor.reload){this.sound('empty');return}
    actor.aimLock=.12
    actor.ammo--;actor.kick=.085;actor.fireDelay=.105
    const dx=Math.cos(actor.angle),dy=Math.sin(actor.angle)
    this.bullets.push({...origin,look:shotLook(),tint:shownStage('gun'),ritual:!!paletteKey('gun'),vx:dx*690,vy:dy*690,life:reach/690,radius:2,hostile:false,style:this.charged?'charged':undefined})
    const flash={x:origin.x+dx*27,y:origin.y+dy*27}
    if(!obstacle(this.surfaces,origin,flash))this.burst(flash.x,flash.y,'#ffdf77',5)
    this.sound('fire')
  }
  private castPulse(){
    const origin={x:this.player.x,y:this.player.y-16}
    const visible=(point:Point)=>distance(origin,point)<=pulseRadius&&!obstacle(this.surfaces,origin,point)
    this.pulseWait=this.dummy?0:this.pulseTime
    this.pulse={...origin,targets:[],life:.42}
    this.sound('pulse')
    this.bullets=this.bullets.filter(shot=>{
      if(!shot.hostile||shot.pattern==='crown'||!visible(shot))return true
      if(shot.style==='ice'||shot.fxTier==='boss')this.splinter(shot,shot)
      else this.burst(shot.x,shot.y,'#88fff0',6)
      return false
    })
    const targets=this.enemies.filter(enemy=>enemy.hp>0&&visible(aimPoint(enemy)))
      .sort((first,second)=>distance(origin,aimPoint(first))-distance(origin,aimPoint(second))).slice(0,3)
    if(targets.length&&this.stats.life>=90&&this.player.hp<this.maxHp){
      this.player.hp=Math.min(this.maxHp,this.player.hp+36);this.flare('life')
    }
    if(targets.length&&this.stats.attack>=90)this.flare('attack')
    for(const enemy of targets){
      const point=aimPoint(enemy)
      this.pulse.targets.push(point)
      const damage=this.base(this.player.melee?'blade':'gun')*((this.owned.includes('surge')?2.5:2)+(this.stats.attack>=90?1:0))
      this.hitEnemy(enemy,damage,point,'#74fff5')
    }
    if(this.owned.includes('slide'))this.player.cooldown=0
  }
  private hitEnemy(enemy:Enemy,hit:number|{amount:number,crit:boolean},point:Point,color:string,blade=false,burning=false,gun=false,look?:ShotLook,tint?:number,ritual?:boolean){
    const crit=typeof hit!=='number'&&hit.crit
    let damage=typeof hit==='number'?hit:hit.amount
    if(enemy.hp<=0)return
    damage=Math.round(damage*giftFactor(this.stats,1)*1000)/1000
    const half=enemy.max/2
    if(this.dummy){
      this.trialDamage+=damage


    }
    const immuneFire=enemy.awake&&this.valley?.id===6
    if(enemy.shift||this.theatre?.director===enemy||burning&&immuneFire)return
    if(!this.dummy&&enemy.kind==='wolf'&&!enemy.awake&&enemy.hp-damage<=half){
      damage=Math.max(0,enemy.hp-half)
      startShift(this,enemy)
    }
    if((enemy.form==='warden'||this.theatre&&enemy.kind==='hound')&&(gun||blade)&&enemy.phase==='idle'&&
       (gun&&'vx' in point?Number(point.vx)*enemy.face<0:(this.player.x-enemy.x)*enemy.face>0)){
      enemy.braced=(enemy.braced??0)+(blade?2:1)
      this.sound('clink');this.burst(enemy.x+16*enemy.face,enemy.y-18,'#ffdb8a',7)
      if(enemy.braced>=4){enemy.braced=0;enemy.phase='rest';enemy.time=1.45;this.accent('armorPop',enemy)}
      return
    }
    const hpBefore=enemy.hp,armorBefore=enemy.barrier||0
    const armored=!!enemy.barrier
    if(enemy.barrier){
      // A direct strike fractures the shell. Excess fracture never damages the boss.
      if((gun||blade)&&damage>0){
        const opening=enemy.phase==='rest'
        const crack=this.budget.fracture*(blade?1.6:1)*(opening?2:1)
        enemy.barrier=Math.max(0,enemy.barrier-crack)
      }
      const blocked=Math.min(damage,enemy.barrier)
      damage-=blocked
      enemy.barrier=Math.round((enemy.barrier-blocked)*1000)/1000
      if(!enemy.barrier){if(this.theatre)cue(this,'break',enemy.x,enemy.y-35);this.accent('armorPop',enemy);this.burst(enemy.x,enemy.y-25,'#ffdc86',14)}
    }
    enemy.hp=this.dummy?enemy.max:Math.max(0,Math.round((enemy.hp-damage)*1000)/1000)
    const loss=this.dummy?damage:hpBefore-enemy.hp
    const boss=enemy.fxTier==='boss'
    const anchor=enemy.y-(boss?(this.valley?.id===10?108:85):enemy.fxTier==='elite'?50:38)
    const sideOut=Math.sign(enemy.x-this.player.x)||this.player.face
    if(loss>0&&!burning){
      const pan=Math.max(-.7,Math.min(.7,(enemy.x-this.player.x)/320))
      this.foley(armored||this.valley?.id===9||enemy.kind==='sentry'||enemy.kind==='mantis'?'metal':enemy.kind==='eye'?'stone':'flesh',pan)
      if(crit)this.foley('crit',pan)
    }
    if(loss>0)feedback(this,enemy.x,anchor,loss,burning?'tick':crit?'crit':'hit',sideOut,boss,gun||blade?{x:point.x,y:point.y}:aimPoint(enemy))
    else if(armorBefore>(enemy.barrier||0))feedback(this,enemy.x,anchor,armorBefore-(enemy.barrier||0),'armor',sideOut,boss)
    if(!immuneFire&&!enemy.shift&&enemy.hp>0&&gun&&this.forge.gun>=30&&(!enemy.burn?.fire||!enemy.burn.ability&&(enemy.burn.factor??0)<=.18))
      enemy.burn={ticks:3,next:enemy.burn?.next??49,fire:true,factor:.18}
    if(burning&&enemy.hp){
      this.burst(point.x,point.y,'#ff9846',3)
      return
    }
    enemy.flash=.09
    // Store the incoming direction at contact. A turn or roll must not reverse the recoil.
    const vx='vx' in point&&typeof point.vx==='number'?point.vx:0
    const side=Math.sign(vx||enemy.x-this.player.x)||this.player.face
    const vy='vy' in point&&typeof point.vy==='number'?point.vy:0
    const up=blade&&(this.player.cut===0||this.player.cut===3&&this.player.airUp)
    const horizontal=blade&&this.player.cut===2
    if(horizontal&&!armored&&damage>0)this.accent('finishCut',enemy)
    const vertical=blade?(horizontal?0:up?-.72:.72):vy/Math.max(1,Math.hypot(vx,vy))
    if(blade||gun){
      if(enemy.hp>0&&(enemy.fxTier==='elite'||enemy.fxTier==='boss')){
        const last=enemy.lastDirect
        // Only delay the next decision. Never interrupt a committed attack or extend its hitbox.
        if(enemy.phase==='rest'&&enemy.recoveryHold===undefined&&last&&last.blade!==blade&&this.time-last.at<=1.2){
          enemy.recoveryHold=.22
          enemy.openedAt=this.time
          this.sound('link')
        }
        enemy.lastDirect={blade,at:this.time}
      }
      const special=blade?stageOf(this.forge.blade)>0&&this.player.cut>=2:stageOf(this.forge.gun)>0&&this.hitCount%3===0
      this.impacts.push({shell:armored?(enemy.barrier?1:2):undefined,rank:stageOf(this.forge[blade?'blade':'gun']),moon:blade?shownStage('blade'):undefined,look,tint,ritual,angle:Math.atan2(vy,vx||side*.001),up,horizontal,kind:enemy.kind,x:point.x,y:point.y,at:this.time,side:blade?this.player.face:side,blade,special,heavy:damage>=30||!enemy.hp})
      if(special)this.sound(blade?'moonhit':'volthit')
    }
    if(blade||gun)this.lab.respond(this,enemy,side,vertical,blade,crit,point)
    enemy.impact={direct:blade||gun,vertical,at:this.time,side,strength:Math.min(1.55,.74+.012*damage),
      x:point.x-enemy.x,y:point.y-enemy.y}
    this.burst(point.x,point.y,color,blade?4:damage>1?8:5)
    if(blade){
      enemy.slice=this.player.face*(up?-1:1)
      this.sound('slice')
    }else enemy.slice=0
    if(!blade&&enemy.hp&&!('dragon' in point))this.sound('hit')
    if(!enemy.hp){
      enemy.burn=undefined
      const j=this.journey
      const key=j?j.layer+'-'+enemy.spawn:''
      if(j)j.slain.push(key)
      if(!enemy.counted){
        if(j)j.credited.push(key)
        else if(!this.inSideRoom)this.credited.add(enemy.spawn)
        if(!enemy.summon&&(!this.valley||this.valley.campaign)){
          const r=payouts[this.chapter]
          this.prize('enemy'+enemy.spawn,enemy.x,enemy.y-15,enemy.kind==='wolf'?r.boss:enemy.fxTier==='elite'?r.elite:r.normal)
        }
        if(this.inDetour)this.pathKills.add(enemy.spawn)
        this.cleared++;this.kills++
        if(enemy.kind!=='wolf'&&this.player.reserve<36)this.player.reserve+=3
      }
      const duration={wolf:1.02,mantis:.68,owl:.63,hound:.43,eye:.46,sentry:.52}[enemy.kind]
      this.sound(enemy.kind==='wolf'?'eclipse':enemy.kind==='eye'?'shatter':
        enemy.kind==='owl'?'douse':enemy.kind==='mantis'?'bronze':enemy.kind==='sentry'?'collapse':'kill')
      this.fallen.push({body:{...enemy,flash:0},life:duration,max:duration})
    }
  }
  private incoming(tier?:FxTier,ranged=false){
    const b=this.budget
    return tier==='boss'?b.boss:tier==='elite'?b.elite:ranged?b.ranged:b.melee
  }
  invincible=false
  private doorLock?:number
  private hurt(force=false,damage=this.budget.trap,source?:Point & {vx?:number,vy?:number}){
    const actor=this.player
    if(this.invincible || actor.hp<=0 || (!force&&actor.immune))return
    if(source){
      const angle=source.vx!==undefined?Math.atan2(source.vy||0,source.vx):Math.atan2(actor.y-18-source.y,actor.x-source.x)
      this.mark(!force&&this.shield?'shield':'hurt',source.vx!==undefined?source:{x:actor.x,y:actor.y-18},angle)
    }
    if(!force&&this.shield>0){
      feedback(this,actor.x,actor.y-51,0,'guard',-actor.face)
      this.shield--;if(!this.shield)this.foley("breakShield",0);actor.immune=1.15
      if(!this.shield&&this.stats.life>=40&&(actor.hp<this.maxHp||this.stats.life>=60)){
        if(this.stats.life>=60)actor.immune=1.65
        actor.hp=Math.min(this.maxHp,actor.hp+(this.stats.life>=50?20:10))
        this.flare('life')
      }
      this.burst(actor.x,actor.y-16,'#81efff',18)
      this.sound('shield')
      return
    }
    const before=actor.hp
    actor.hp=Math.max(0,actor.hp-damage);actor.immune=1.15;actor.stagger=.16
    if(before>actor.hp){
      const side=source?.vx? -Math.sign(source.vx):Math.sign((source?.x??actor.x)-actor.x)
      feedback(this,actor.x,actor.y-51,before-actor.hp,'hurt',side)
    }
    this.shake=.14
    this.burst(actor.x,actor.y-18,'#ff4965',15)
    this.sound('hurt')
    if(!actor.hp){
      if(this.stats.revive&&this.stats.life>=10&&!this.boons.revived){
        this.boons.revived=true
        actor.hp=Math.ceil(this.maxHp/2)
        this.checkpointFlags();this.sound('wake');this.notify('残月 · 恢复一半生命')
        return
      }
      this.deathOre=this.bag.pending=this.bag.retained
      this.bag.deposit()
      if(this.checkpoint)this.checkpoint.secured=this.bag.secured
      this.checkpointFlags();this.onBank()
      this.clearArts()
      this.mode='dying';this.stage=0;this.fell=force
      this.bag.flights=[]
      actor.roll=actor.swing=actor.draw=actor.kick=actor.immune=0
      actor.boost=actor.landing=actor.vx=0
      const wall=obstacle(this.surfaces,{x:actor.x,y:actor.y-6},{x:actor.x+actor.face*37,y:actor.y-6})
      this.fallFace=wall||actor.x+actor.face*30>this.map.width||actor.x+actor.face*30<0?-actor.face:actor.face
      actor.vy=actor.floor?0:Math.max(-90,actor.vy)
      this.messageTime=0
    }else if(this.stats.life>=5&&!this.stats.revive&&!this.boons.guarded&&before>this.maxHp*.35&&actor.hp<=this.maxHp*.35){
      this.boons.guarded=true
      this.shield++;this.notify('护心 · 护盾 +1');this.sound('shield')
      this.checkpointFlags()
    }
  }
  private breakWood(board:Board,x:number,y:number,blade=false){
    board.hp=Math.max(0,board.hp-(blade?1.5:1))
    board.flash=.1
    board.marks.push({blade,x:clamp(x,board.left+6,board.right-6),y:clamp(y,board.top+8,board.bottom-8)})
    this.sound(board.hp?'crack':'splinter')
    for(let index=0;index<(board.hp?6:blade?21:32);index++){
      const life=.3+Math.random()*.32
      this.chips.push({x:board.hp?x:board.left+Math.random()*32,
        y:board.hp?y:board.top+Math.random()*(board.bottom-board.top),
        color:['#ffc483','#d48046','#92512c'][index%3],life,max:life,
        vx:blade?this.player.face*(28+Math.random()*121):(Math.random()-.5)*220,vy:-35-Math.random()*132,spin:Math.random()*24-12})
    }
    if(board.hp)return
    this.broken++
    if(!blade)this.shake=.065
    else this.burst(x,y,'#ffd697',8)
    this.boardAim=undefined
    this.surfaces=this.surfaces.filter(part=>part!==board)
    this.planks=this.planks.filter(part=>part!==board)
    if(board.reward)this.loot.push({x:board.left+16,y:board.bottom,taken:false,shield:board.reward==='shield'})
  }
  private mantisStep(enemy:Enemy){
    const actor=this.player
    const dx=actor.x-enemy.x
    enemy.time=until(enemy.time)
    enemy.clock+=stepTime
    enemy.flash=until(enemy.flash)
    if(enemy.phase==='idle'){
      // Alternating long and short strides. Give the player time to leave at the hatch.
      if(enemy.x<=115||enemy.x>=525)enemy.patrol=enemy.x<=115?1:-1
      enemy.speed=enemy.patrol*(56+35*Math.sin(enemy.clock*10))
      enemy.x+=enemy.speed*stepTime
      enemy.face=enemy.patrol
      if(!enemy.time&&Math.abs(dx)<315){
        enemy.speed=0
        enemy.face=dx<0?-1:1
        enemy.target={x:clamp(actor.x-enemy.face*27,36,604),y:enemy.home}
        enemy.phase='warn';enemy.attack=eliteMove(this,enemy,0,1,98);enemy.time=.7
        this.sound('bell')
      }
    }else if(enemy.phase==='warn'&&!enemy.time){
      enemy.phase='strike'
      enemy.time=enemy.attack===0?.48:.18
      if(enemy.attack===0)enemy.speed=(enemy.target.x-enemy.x)/enemy.time
      else this.sound('cleave')
    }else if(enemy.phase==='strike'&&enemy.attack===0){
      const progress=1-enemy.time/.48
      enemy.x=enemy.target.x-enemy.speed*enemy.time
      enemy.y=enemy.home-4*98*progress*(1-progress)
      if(!enemy.time){
        enemy.y=enemy.home;enemy.speed=0
        this.sound('slam')
        this.burst(enemy.x,enemy.y,'#ffbc64',20)
        const offset=actor.x-enemy.x
        if(Math.abs(offset)<=40&&actor.y>enemy.home-28)this.hurt(false,this.budget.elite,enemy)
        enemy.phase='warn';enemy.attack=1;enemy.time=.52
        if(Math.abs(offset)>2)enemy.face=offset<0?-1:1
      }
    }else if(enemy.phase==='strike'){
      const ahead=dx*enemy.face
      if(ahead>=-12&&ahead<=98&&actor.y>enemy.home-39)this.hurt(false,this.budget.elite,enemy)
      if(!enemy.time){
        // Commit once at the turn. A second dodge goes unpunished.
        if(!enemy.echo&&enemy.hp<=enemy.max/2&&ahead< -12&&ahead>=-106){
          enemy.echo=true
          enemy.face*=-1
          enemy.phase='warn';enemy.time=.52
          this.sound('bell')
        }else{
          enemy.phase='rest';enemy.time=enemy.echo?1.37:1.05;enemy.echo=false
        }
      }
    }else if(enemy.phase==='rest'&&!enemy.time){
      enemy.phase='idle';enemy.time=.52
      enemy.patrol=dx<0?1:-1
    }
  }
  // Reserve a short gap between nearby casts. Delay only the start of the tell,
  // never shorten the reaction window or redirect a committed strike.
  private partnerGap(foe:Enemy,windup:number){
    let gap=0
    for(const ally of this.enemies){
      if(ally===foe||ally.hp<=0||(!ally.paired&&ally.phase!=='warn')||Math.abs(ally.x-foe.x)>322||
         Math.abs(ally.y-foe.y)>144||ally.x<this.camera||ally.x>this.camera+640)continue
      if(foe.kind==='hound'&&ally.kind==='hound'&&(foe.maxX<ally.min||ally.maxX<foe.min))continue
      if(obstacle(this.surfaces,aimPoint(ally),aimPoint(foe)))continue
      const pause=ally.kind==='hound'?.46:ally.attack===3?.55:foe.kind==='hound'?.38:.32
      const release=ally.time+(ally.paired?(ally.kind==='owl'?.9:ally.kind==='sentry'?.83:.57):0)
      const last=release+(ally.kind==='owl'&&!ally.followUp?.55:0)
      if(windup>=release-pause&&windup<last+pause){
        // The gap between two volleys belongs to the owl.
        gap=Math.max(gap,Math.min(.72,last+pause-windup))
      }
    }
    return gap
  }
  private enemyStep(enemy:Enemy){
    if(enemy.phase!=='rest')enemy.recoveryHold=undefined
    else if(enemy.time<=stepTime&&enemy.recoveryHold){
      enemy.time+=enemy.recoveryHold
      enemy.recoveryHold=0
    }
    if(enemy.kind==='wolf'){
      if(enemy.form){arenaStep(this,enemy,()=>this.hurt(false,enemy.attack===0?this.budget.heavy:this.budget.boss,enemy));return}
    }
    if(enemy.form){advanceFoe(this,enemy,()=>this.hurt(false,this.incoming(enemy.fxTier),enemy));return}
    if(enemy.kind==='mantis'){this.mantisStep(enemy);return}
    const actor=this.player
    const wolf=enemy.kind==='wolf',eye=enemy.kind==='eye',sentry=enemy.kind==='sentry'
    const owl=enemy.kind==='owl'
    const ranged=eye||sentry||owl
    let dx=actor.x-enemy.x
    let dy=actor.y-enemy.y
    const fast=wolf&&!!enemy.awake
    enemy.clock+=stepTime
    let left=enemy.min,right=enemy.maxX
    if(!wolf){
      for(const board of this.planks){
        if(enemy.home<=board.top||enemy.home>board.bottom)continue
        if(board.right<enemy.x)left=Math.max(left,board.right+18)
        if(board.left>enemy.x)right=Math.min(right,board.left-18)
      }
    }
    enemy.flash=until(enemy.flash)
    const alert=owl?280:eye?274:260
    const point={x:actor.x,y:actor.y-26}
    if(ranged){
      if(enemy.phase==='idle'||enemy.phase==='rest'){
        if(owl){
          const clearance=this.skyway&&enemy.home<50?34:Math.min(34,enemy.home-113)
          enemy.y=flightLane(this,enemy,enemy.home-clearance,Math.min(14,clearance-8),Math.sin(enemy.clock*3))
        }else if(eye)enemy.y=enemy.home-23+Math.sin(enemy.clock*3)*9
        const cooling=enemy.paired||sentry&&enemy.phase==='rest'&&enemy.attack===3
        const patrolSpeed=cooling?0:owl?71:eye?53:41
        const next=enemy.x+enemy.patrol*patrolSpeed*stepTime
        if(next<=left||next>=right)enemy.patrol*=-1
        enemy.x=clamp(next,left,right)
        enemy.speed=enemy.patrol*patrolSpeed
        if(!cooling)enemy.face=enemy.patrol
        dx=actor.x-enemy.x;dy=actor.y-enemy.y
      }
      const origin={x:enemy.x,y:enemy.y-launchHeight(enemy)}
      const visible=enemy.x>=this.camera+8&&enemy.x<=this.camera+632
      const inRange=visible&&distance(origin,point)<=alert
      if(enemy.phase==='idle'&&(!inRange||obstacle(this.surfaces,origin,point))){
        enemy.paired=false
        enemy.time=Math.max(.12,until(enemy.time))
        return
      }
      if(enemy.phase==='warn'&&(!visible||distance(origin,point)>alert+44||obstacle(this.surfaces,origin,enemy.target))){
        enemy.phase='rest';enemy.time=.42;enemy.followUp=false;return
      }
    }else if(!wolf&&Math.abs(dx)>250&&enemy.phase==='idle'){enemy.paired=false;enemy.speed=0;return}
    if(wolf&&enemy.followUp&&enemy.phase==='warn'&&enemy.attack===0){
      if(dx)enemy.face=Math.sign(dx)
      enemy.target.x=clamp(actor.x+enemy.face*42,40,this.map.width-40)
    }
    if(enemy.paired&&enemy.kind==='hound'&&(Math.abs(dx)>=108||Math.abs(dy)>=57))enemy.paired=false
    enemy.time=until(enemy.time)
    if(enemy.phase==='idle'){
      enemy.face=dx<0?-1:1
      enemy.speed=0
      if(!wolf&&!ranged && Math.abs(dx)>50){
        enemy.speed=enemy.face*57
        enemy.x=clamp(enemy.x+enemy.speed*stepTime,left,right)
      }
      if(!enemy.time && (wolf || ranged || (Math.abs(dx)<108&&Math.abs(dy)<57))){
        if(!wolf&&!ranged&&obstacle(this.surfaces,aimPoint(enemy),{x:actor.x,y:actor.y-16})){enemy.paired=false;return}
        const windup=wolf?(fast?.66:.88):owl?.9:sentry?.83:.57
        if(!wolf&&!enemy.paired){
          const gap=this.partnerGap(enemy,windup)
          if(gap>0){
            enemy.paired=true
            enemy.time=gap
            return
          }
        }
        const highShot=eye&&enemy.paired&&this.enemies.some(other=>
          other.kind==='hound'&&other.hp>0&&(other.phase==='strike'||other.phase==='warn')&&
          Math.abs(other.x-actor.x)<126&&Math.abs(other.y-actor.y)<40&&
          other.x>=this.camera&&other.x<=this.camera+640&&
          !obstacle(this.surfaces,aimPoint(other),aimPoint(enemy))&&
          !obstacle(this.surfaces,aimPoint(other),{x:actor.x,y:actor.y-16}))
        enemy.paired=false
        enemy.phase='warn';enemy.time=windup
        if(owl)this.sound('owl')
        if(enemy.kind==='hound')this.sound('snarl')
        enemy.attack=wolf?enemy.round++%3:ranged?1:0
        // Commit to this facing so a close target can cross behind the vents.
        if(sentry&&Math.abs(dx)<122&&Math.abs(dy)<29)enemy.attack=3
        enemy.target=ranged?point:{x:actor.x,y:actor.y-16}
        // A pouncing hound takes the ground. Cover the space above it with a
        // single locked shot. Never track the player after the cast starts.
        if(highShot&&actor.floor){
          const high={x:actor.x,y:actor.y-44}
          if(!obstacle(this.surfaces,{x:enemy.x,y:enemy.y-launchHeight(enemy)},high))enemy.target=high
        }
        enemy.speed=0
        if(enemy.attack===0){
          const reach=wolf?490:106
          enemy.target.x=clamp(enemy.x+enemy.face*Math.min(reach,Math.abs(dx)+38),wolf?40:left,wolf?this.map.width-40:right)
        }
        if(!wolf&&enemy.attack===0)enemy.target.x=flank(this,enemy,enemy.target.x,106)
        if(wolf)this.sound(enemy.attack===2?'howl':'danger')
      }
    }else if(enemy.phase==='warn'&&!enemy.time){
      if(enemy.attack===0){
        enemy.phase='strike';enemy.time=wolf?(enemy.followUp?.59:fast?.43:.54):.32
        enemy.speed=(enemy.target.x-enemy.x)/enemy.time
      }else{
        if(sentry&&enemy.attack===3){
          enemy.phase='strike';enemy.time=jetTime
          this.sound('furnace')
          return
        }
        const ring=enemy.attack===2
        const y=enemy.y-launchHeight(enemy)
        const split=wolf&&fast&&!ring
        const center=Math.atan2(enemy.target.y-y,enemy.target.x-enemy.x)
        // Interleave two sets along the original locked axis, seven blades in total.
        const fan=split?(enemy.echo?[-2,0,2]:[-3,-1,1,3]).map(n=>center+.25*n):
          shotFan(enemy.kind,enemy.attack,fast,{x:enemy.x,y},enemy.target)
        for(const [index,angle] of fan.entries()){
          const speed=ring?260:wolf?192:owl?174:sentry?168:142
          const style=ring?'quake':wolf?'blade':owl?(enemy.followUp&&index===1?'ember':'feather'):eye?'ice':'fireball'
          this.bullets.push({x:enemy.x,y,wave:split&&enemy.echo&&index!==1?Math.sign(Math.sin(angle))*9:undefined,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:3,radius:ring?7:4,hostile:true,style,fxTier:enemy.fxTier})
        }
        this.sound(ring?'slam':wolf?'gust':owl?'owl':sentry?'flare':'freeze')
        if(split&&!enemy.echo){
          enemy.echo=true
          enemy.phase='warn';enemy.time=.46
        }else if(owl&&!enemy.followUp){
          enemy.followUp=true
          const straight={x:actor.x,y:actor.y-16}
          const lead={x:clamp(actor.x+clamp(actor.vx*.23,-44,44),12,this.map.width-12),y:straight.y}
          enemy.target=enemy.fxTier==='elite'&&!obstacle(this.surfaces,{x:enemy.x,y},lead)?lead:straight
          enemy.phase='warn';enemy.time=.55
        }else{
          enemy.echo=false
          enemy.followUp=false
          enemy.phase='rest';enemy.time=wolf?(fast?.67:.96):owl?1.6:sentry?1.16:1.03
        }
      }
    }else if(enemy.phase==='strike'&&sentry){
      const flame=jet(enemy,this.surfaces)
      if(flame){
        const ahead=(actor.x-flame.x)*flame.face
        if(ahead>=-7&&ahead<flame.width+7&&actor.y>flame.y-10&&actor.y-bodyHeight(actor)<flame.y+9&&
           !obstacle(this.surfaces,flame,{x:actor.x,y:actor.y-bodyHeight(actor)/2}))this.hurt()
      }
      if(!enemy.time){enemy.phase='rest';enemy.time=1.16}
    }else if(enemy.phase==='strike'){
      enemy.x=clamp(enemy.x+enemy.speed*stepTime,enemy.min,enemy.maxX)
      enemy.y=enemy.home-(wolf?(enemy.followUp?123:20):11)*Math.sin(Math.PI*enemy.time/(wolf?(enemy.followUp?.59:fast?.43:.54):.32))
      if(!enemy.time){
        enemy.x=enemy.target.x;enemy.y=enemy.home
        enemy.phase='rest';enemy.time=wolf?(fast?.65:.95):.85;enemy.speed=0
        if(wolf)this.sound('slam')
        this.burst(enemy.x,enemy.y,'#ef835a',wolf?22:9)
        if(fast&&!enemy.followUp){
          enemy.followUp=true
          enemy.phase='warn';enemy.time=.76
          enemy.face=actor.x<enemy.x?-1:1
          // The second pounce tracks through windup and commits on takeoff.
          this.sound('danger')
        }else enemy.followUp=false
      }
    }else if(enemy.phase==='rest'&&!enemy.time){
      enemy.phase='idle';enemy.time=wolf?(fast?.25:.5):.42
    }
    if(!eye&&!owl&&(!wolf||enemy.phase==='strike') && Math.abs(actor.x-enemy.x)<(wolf?32:16)&&actor.y>enemy.y-(wolf?41:20)&&actor.y-bodyHeight(actor)<enemy.y&&
       !obstacle(this.surfaces,aimPoint(enemy),{x:actor.x,y:actor.y-bodyHeight(actor)/2}))this.hurt(false,wolf&&enemy.followUp?this.budget.heavy:this.incoming(enemy.fxTier),enemy)
  }
  private dangers(){
    const p=this.player
    if(this.journey)for(const h of zoneOf(this.journey).traps){
      const f=trapPose(h,this.time)
      if(f.high&&Math.abs(p.x-f.x)<f.half+5&&p.y>f.y-f.high&&p.y-bodyHeight(p)<f.y)this.hurt()
      if(h.type==='steam'&&f.high&&Math.abs(p.x-f.x)<360){
        for(const e of this.enemies){
          if(e.hp<=0||Math.abs(e.x-f.x)>=f.half+10||e.y<=f.y-f.high||e.y-25>=f.y||
            (this.scalded.get(e)??0)>this.time)continue
          this.scalded.set(e,this.time+1)
          if(e.form==='snail'&&e.phase!=='rest'){e.phase='rest';e.time=1.35;this.sound('douse')}
          this.hitEnemy(e,this.budget.hp*.4,aimPoint(e),'#9befff')
        }
      }
    }
    for(const f of this.heat){
      f.life=until(f.life)
      if(p.x+5>f.left&&p.x-5<f.right&&p.y>f.y-flameHeight(f)&&p.y<=f.y+4)this.hurt()
    }
    if(this.heat.length)this.heat=this.heat.filter(f=>f.life>0)
    for(const device of this.map.devices??[]){
      if(Math.abs(p.x-device.x)>335)continue
      const s=deviceFrame(device,this.time)
      if(!s?.active)continue
      if(!deviceFrame(device,this.time-stepTime)?.active)this.sound(s.kind==='coil'?'coil':'furnace')
      if(s.radius<=0)continue
      const dx=Math.abs(p.x-s.x)
      if(s.kind==='vent'){
        if(dx<19&&p.y>s.y-s.radius&&p.y<=s.y+3)this.hurt()
      }else{
        const dy=Math.max(0,s.y-p.y,p.y-bodyHeight(p)-s.y)
        if(Math.hypot(Math.max(dx-7,0),dy)<s.radius)this.hurt()
      }
    }
  }
  private splinter(shot:Bullet,point:Point){
    if(Math.abs(point.x-this.player.x)>440)return
    if(shot.style==='ice')this.sound('shatter')
    const cold=shot.style==='ice'||shot.style==='blade'||shot.pattern==='iceArrow'||shot.pattern==='iceFlame'||shot.pattern==='tide'
    const rotation=Math.atan2(-shot.vy,-shot.vx)
    const fragments=shot.fxTier==='ordinary'||shot.style==='ice'||shot.style==='fireball'?4:shot.fxTier==='elite'?7:10
    for(let i=0;i<fragments;i++){
      const a=rotation+((i*7%10)-4.5)*.37
      const speed=43+i*13,life=.17+(i*17%10)*.018
      this.sparks.push({x:point.x,y:point.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-(cold?18:49),
        life,max:life,crest:shot.fxTier==='boss'?this.chapter+1:undefined,color:cold?'#a1f6ff':'#ff943c',element:true})
    }
  }
  private projectiles(){
    const actor=this.player,next:Orb[]=[]
    this.bullets=this.bullets.filter(shot=>{
      if(shot.life<=1e-9||flight(this,shot,next))return false
      const travel=Math.min(stepTime,shot.life)
      if(shot.gravity)shot.vy+=shot.gravity*travel
      // Integrate the transverse displacement, keeping collision and drawing on the same path.
      const drift=shot.wave?shot.wave*(Math.sin((shot.life-travel)*9)-Math.sin(shot.life*9)):0
      const end={x:shot.x+shot.vx*travel,y:shot.y+shot.vy*travel+drift}
      if(shot.hostile&&shot.fxTier==='boss'&&!shot.grounded&&end.y>=276-shot.radius&&shot.vy>0)landCast(this,shot,end)
      const hit=obstacle(this.surfaces,shot,end)
      if(hit){
        if(!shot.hostile&&isBoard(hit.block))this.breakWood(hit.block,hit.x,hit.y)
        else{
          if(shot.style==='ember'&&shot.vy>0&&Math.abs(hit.y-hit.block.top)<1e-6){
            const fire=ignite(this.surfaces,hit.x,hit.block.top,46,.84)
            if(fire){this.heat.push(fire);this.sound('flare')}
          }
          if(shot.hostile)this.splinter(shot,hit)
          else this.burst(hit.x,hit.y,'#b6d8ec',4)
          if(!shot.hostile)this.sound('clink')
        }
        return false
      }
      shot.x=end.x;shot.y=end.y
      shot.life-=travel
      if(shot.x<0 || shot.x>this.map.width || shot.y>367 || shot.y<(this.highTrail?-398:0))return false
      if(!shot.hostile&&this.theatre&&!this.theatre.arena){
        const i=pulls.findIndex((p,n)=>this.theatre!.release[n]<0&&distance(shot,p)<13)
        if(i>=0){cut(this,i);return false}
      }
      if(!shot.hostile&&this.journey?.world===1){
        const relay=latch(this.journey)
        if(relay&&distance(shot,relay)<12){this.openPass(relay);return false}
      }
      if(shot.style==='quake'&&(shot.trailX===undefined||Math.abs(shot.x-shot.trailX)>=16)){
        shot.trailX=shot.x
        const fire=ignite(this.surfaces,shot.x,Math.round(shot.y+7),10,.42)
        if(fire)this.heat.push(fire)
      }
      if(shot.pattern==='crown')return true
      if(shot.hostile){
        const half=bodyHeight(actor)/2
        if(blocking(actor.ward)&&shot.style!=='quake'&&shot.vx*actor.face<0&&
          (shot.x-shot.vx*travel-actor.x)*actor.face>=0&&Math.hypot(shot.x-actor.x,shot.y-actor.y+18)<=29+shot.radius&&
          !obstacle(this.surfaces,shot,{x:actor.x,y:actor.y-18})){
          const bloom=this.stats.life>=80&&!this.guardBloom&&actor.ward<12&&!this.shield
          if(bloom){this.shield=1;this.guardBloom=8}
          if(this.stats.life>=70&&!actor.guardHealed&&(actor.hp<this.maxHp||bloom)){
            actor.guardHealed=true;actor.hp=Math.min(this.maxHp,actor.hp+24)
            this.flare('life')
          }
          if(shot.fxTier==='boss')this.splinter(shot,shot)
          this.burst(shot.x,shot.y,'#aaffff',11)
          if(actor.ward<12){if(this.time-this.parryAt>.12)this.accent('perfect')}
          else this.sound('shield')
          return false
        }
        const gapX=Math.max(0,Math.abs(shot.x-actor.x)-8)
        const gapY=Math.max(0,Math.abs(shot.y-actor.y+half)-half)
        if(gapX*gapX+gapY*gapY<shot.radius*shot.radius){
          if(!obstacle(this.surfaces,shot,{x:actor.x,y:actor.y-half})){
            this.splinter(shot,shot)
            this.hurt(false,this.incoming(shot.fxTier,true)*(shot.light?.5:1),shot)
          }
          return false
        }
        if(actor.crouch&&this.owned.includes('counter')&&!this.charged&&Math.abs(shot.x-actor.x)<2&&
           actor.y-shot.y>=18+shot.radius&&actor.y-shot.y<34+shot.radius){
          this.charged=true
          this.sound('loot')
          this.burst(actor.x,actor.y-16,'#ffcf74',10)
        }
      }else{
        for(const enemy of this.enemies){
          const wolf=enemy.kind==='wolf'
          const offset=(shot.x-enemy.x)*enemy.face
          const height=enemy.y-shot.y
          const head=wolf&&(this.valley?.id===10?offset>=24&&offset<=74&&height>=34&&height<=63:this.valley?Math.abs(offset)<29&&height>=28&&height<=57:this.theatre?Math.abs(offset)<18&&height>=45&&height<=69:enemy.form==='kiln'?Math.abs(offset)<43&&height>14&&height<58:offset>22&&offset<(enemy.form?49:57)&&height>18&&height<(enemy.form?64:53))
          const mantis=enemy.kind==='mantis'
          if(enemy.hp<=0||(!head&&(Math.abs(offset)>(wolf?33:mantis?19:16)||height>(wolf?52:mantis?45:this.theatre?42:enemy.form==='warden'?40:enemy.form==='snail'?35:26)||height< -1)))continue
          if(obstacle(this.surfaces,shot,aimPoint(enemy)))continue
          if(enemy.shift){this.burst(shot.x,shot.y,'#a2ddff',3);return false}
          this.hitCount++
          const nova=this.forge.gun>=90&&this.hitCount%6===0
          const star=this.forge.gun>=70&&this.hitCount%5===0
          if(this.forge.gun>=40&&this.hitCount%(this.forge.gun>=50?3:4)===0&&actor.reserve&&actor.ammo<this.capacity){
            const fill=Math.min(this.forge.gun>=60?2:1,actor.reserve,this.capacity-actor.ammo)
            actor.ammo+=fill;actor.reserve-=fill;if(!star&&!nova)this.flare('gun')
          }
          const surge=this.owned.includes('surge')&&this.hitCount%3===0
          const amplified=surge&&this.charged&&this.owned.includes('vault')
          const extra=Number(surge)+Number(this.charged)+Number(amplified)
          this.charged=false
          this.regenerate()
          if(star||nova){if(star&&this.forge.gun>=80)this.linkStar(enemy);this.flare('gun');this.burst(shot.x,shot.y,'#fffa90',10)}
          const roll=this.strikeRoll('gun',1+Number(nova)+(star?.75:0)+extra*.6+this.weave(enemy,false)*.5)
          this.hitEnemy(enemy,roll,shot,extra?'#67fff3':'#ffc881',false,false,true,shot.look,shot.tint,shot.ritual)
          return false
        }
      }
      return true
    })
    if(!this.boss?.shift)this.bullets.push(...next)
    this.enemies=this.enemies.filter(enemy=>enemy.hp>0)
    returnDirector(this)
  }
}





import {Combat,type Reaction} from './combat'

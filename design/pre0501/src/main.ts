import {Night as Soundtrack} from './soundtrack'
import {chapters} from './chapterMusic'
import {routeSummary,purse} from './survey'
import {Entrance} from './entrance'
import {CastInput} from './castInput'
import {chapterOf,prepareChapter} from './chapters'
import {forms} from './metamorph'
import {prepareJoints} from './rig'
import {names as skillNames} from './rites'
import {reward} from './grove'
import {nextPass,passId,routes,type PassId} from './valley'
import {clearSilhouette,light,editing,closePad,setupControls} from './mobile'
import {names,colors,found,locations,progress as totalMarks} from './patrol'
import {chart,type Stop} from './atlas'
import {action,label,bosses,zoneOf} from './expedition'
import {initial,slot,readTrip} from './crossing'
import {plate} from './treasureArt'
import {caches,districts} from './satchel'
import {workshop} from './workshop'
import {fitting} from './fitting'
import {appearance,skins,equipped,followJourney} from './wardrobe'
import Phaser from 'phaser'
import {Run,stepTime} from './run'
import {Feedback} from './audio'
import {cardArt,hues} from './relics'
import {traits,linked,isGrowth} from './traits'
import {View} from './view'
import {canvas} from './art'

const el=(selector:string)=>document.querySelector<HTMLElement>(selector)!
import {Journal} from './journal'
import {maps} from './maps'
const game=new Run()
const entrance=new Entrance()
let acquired:{key:keyof typeof traits,at:number}|undefined
function selectGift(i:number){
 const key=game.offers[i]
 game.pick(i)
 if(key&&!isGrowth(key))acquired={key,at:game.time}
}
const relaySlot='fernfall.campaign.1'
let crossing=readTrip(),campaign=readTrip(relaySlot),linkedTrip=false,expanded=false
game.onTrip=s=>{
 if(!game.journey&&game.mode==='won')linkedTrip=true
 const key=linkedTrip?relaySlot:slot
 if(linkedTrip)campaign=s
 else crossing=s
 try{if(s)localStorage.setItem(key,JSON.stringify(s));else localStorage.removeItem(key)}
 catch{game.notify('浏览器无法保存远征进度')}
}
let selection=0
try{selection=Number(localStorage.getItem('fernfall.paths'))||0}catch{}
if(!Number.isInteger(selection)||selection<0||selection>5)selection=0
const nextPath=()=>selection===5?1+Math.floor(Math.random()*4):selection
const pathNames=[...names,'随机巡迹']
function paths(){
 el('#paths').textContent='巡迹手札　·　'+pathNames[selection]
 el('#pathList').replaceChildren()
 pathNames.forEach((name,i)=>{
  const b=document.createElement('button')
  b.style.setProperty('--tint',colors[i]||'#ffde94')
  b.setAttribute('aria-pressed',String(selection===i))
  b.innerHTML='<b>'+name+(i&&i<5?'　'+totalMarks(i)+' / 7':'')+'</b>'+
    (i===0?'保留原有路线与遭遇':i===5?'新出发时从四种巡迹中随机选择':locations.map(l=>'<span class="'+(found(i,l)?'marked':'')+'">'+(found(i,l)?'◆ ':'◇ ')+l+'</span>').join(''))
  b.onclick=()=>{selection=i;try{localStorage.setItem('fernfall.paths',String(i))}catch{}paths();el('#folio').hidden=true}
  el('#pathList').append(b)
 })
}
el('#paths').onclick=()=>{paths();el('#folio').hidden=false}
el('#closePaths').onclick=()=>{el('#folio').hidden=true}
paths()
function travel(){unlock();linkedTrip=false;game.beginTrip(crossing,crossing?0:nextPath());refresh()}
el('#trip').onclick=travel
let stops:Stop[]=[],selected=-1
function redrawMap(){
 stops=chart(game,true,selected)
 el('#atlas footer').textContent=stops.length?(touch?'轻触光环跃迁':'←   →　选择巡夜灯　　　Enter　跃迁'):''
 const lamp=stops.find(s=>s.id===selected)
 if(lamp)el('#atlas footer').textContent=lamp.zone+'　'+el('#atlas footer').textContent
 el('#atlas .survey').textContent=purse(game)
 el('#atlas footer').textContent=[routeSummary(game),el('#atlas footer').textContent].filter(Boolean).join('　·　')
 el('#atlas canvas').style.cursor=stops.length?'pointer':'default'
}
function jumpTo(id:number){
 if(expanded&&game.warp(id))toggleMap()
}
function toggleMap(){
 if(!expanded&&game.mode!=='play')return
 expanded=!expanded
 game.mode=expanded?'pause':'play'
 refresh()
 el('#atlas').hidden=!expanded
 if(expanded){
   el('#dialog').hidden=true
   el('#atlas b').textContent=game.map.name
   selected=-1
   redrawMap()
 }
}
el('#mini').onclick=el('#fold').onclick=toggleMap
el('#atlas canvas').onclick=e=>{
 const map=e.currentTarget as HTMLCanvasElement,b=map.getBoundingClientRect()
 const x=(e.clientX-b.left)*map.width/b.width,y=(e.clientY-b.top)*map.height/b.height
 const hit=stops.find(s=>Math.hypot(s.x-x,s.y-y)<(touch?37:25))
 if(hit)jumpTo(hit.id)
 else toggleMap()
}
const journal=new Journal()
game.bag.stash=journal.data.profile
game.stats=journal.data.profile.stats
skins.gun=game.stats.skinGun===1;skins.blade=game.stats.skinBlade===1
const profile=journal.data.profile
const practice=false
let fullTrial=false
let restartTrial:(()=>void)|undefined
game.onTheatre=p=>{
  profile.stage=p
  if(p&&!journal.sync())game.notify(journal.warning)
}
game.onValley=p=>{
  profile.valley=p
  if(!journal.sync())game.notify(journal.warning)
}
game.onBank=()=>{
  if(game.mode==='won'&&game.theatre&&(!practice||fullTrial))profile.valley=game.passEntry(true)
  if(game.mode==='won'&&game.valley?.campaign){
    const next=nextPass(game.valley.id)
    profile.valley=next?game.passEntry(true,next):undefined
  }
  if(linkedTrip&&game.journey?.world===1&&game.mode==='won')profile.stage=game.playbill(true)
  if(!journal.sync())game.notify(journal.warning)
}
function fourth(){
  unlock();linkedTrip=true
  const saved=profile.stage
  game.playTheatre(false,saved)
  game.notify(saved?.checkpoint?'幕间灯 · 继续行动':saved?'铸主赐福 · 生命 +100　攻击 +30':'历代赐福 · 生命 +230　攻击 +60')
  refresh()
}
function playPass(id:PassId){
  unlock();linkedTrip=true
  const saved=profile.valley,r=routes[id]
  game.playValley(false,false,saved??game.passEntry(false,id))
  game.notify(journal.warning||(saved?.checkpoint?r.beacon+' · 继续行动':saved?r.prior+'赐福 · 生命 +'+r.gain+'　攻击 +'+r.power:'历代赐福 · 生命 +'+r.hp+'　攻击 +'+r.atk))
  refresh()
}
el('#tenth').onclick=()=>playPass(10)
el('#ninth').onclick=()=>playPass(9)
el('#eighth').onclick=()=>playPass(8)
el('#seventh').onclick=()=>playPass(7)
el('#sixth').onclick=()=>playPass(6)
el('#fifth').onclick=()=>playPass(5)
el('#fourth').onclick=fourth
game.forge=journal.data.profile.forge
Object.assign(equipped,game.forge)
game.onSave=point=>{
  journal.write(point)
  if(journal.warning)game.notify(journal.warning)
}
function resume(){
  const point=journal.data.point
  linkedTrip=false
  if(profile.valley){playPass(passId(profile.valley));return}
  if(profile.stage){fourth();return}
  if(!point&&campaign){unlock();linkedTrip=true;game.beginTrip(campaign);refresh();return}
  if(!point){start();return}
  unlock();game.restore(point);refresh()
}
el('#newRun').onclick=()=>{
  if(confirm('重新行动将覆盖本局存档。保留已解锁区域、收容记录、已入库星砂和遗物。'))start()
}
el('#skip').onclick=()=>game.skip()
const held=new Set<string>(),pressed=new Set<string>()
const touch=matchMedia('(pointer:coarse)').matches
const clock=(seconds:number)=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(value=>String(value).padStart(2,'0')).join(':')
let feedback:Feedback|undefined
let muted=false,night:Soundtrack|undefined
const defaults=[80,60,90,45],levels=defaults.slice()
const pref=(document.body.dataset.trial?'test049.':'')+'fernfall.mix.v1'
try{
 const a=JSON.parse(window.localStorage.getItem(pref)||'null')
 if(Array.isArray(a)&&a.length===4&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=100))levels.splice(0,4,...a)
}catch{}
function saveMix(){
 night?.mix(levels,muted)
 try{window.localStorage.setItem(pref,JSON.stringify(levels))}catch{}
}
const panel=el('#mixPanel') as HTMLDialogElement
el('#mixOpen').onclick=()=>{
 if(game.mode==='play')pause()
 panel.querySelector('p')!.textContent=game.chapter===0?'月下孤灯　／　月影猎杀':chapters[game.chapter+1].road.title+'　／　'+chapters[game.chapter+1].hunt.title
 panel.showModal()
}
const sliders=['总音量','配乐','音效','环境'].map((name,i)=>{
 const row=document.createElement('label')
 row.innerHTML=name+'<input type="range" min="0" max="100" step="1"><output></output>'
 const slider=row.querySelector('input')!
 function show(){slider.value=String(levels[i]);row.querySelector('output')!.textContent=levels[i]+'%'}
 slider.oninput=()=>{levels[i]=+slider.value;show();saveMix()}
 show();el('#tracks').append(row);return show
})
el('#mixReset').onclick=()=>{levels.splice(0,4,...defaults);sliders.forEach(fn=>fn());saveMix()}
let frozen=false
function syncAudio(){
 if(!night)return
 const freeze=document.hidden||game.mode==='pause'&&!expanded
 if(freeze!==frozen){
   frozen=freeze
   if(frozen)void night.c.suspend()
   else void night.c.resume()
 }
 if(!frozen)night.update(entrance.active,expanded)
}
let record=0
const recordKey='fernfall.nightshift.relay.best'
try{record=Number(localStorage.getItem(recordKey))||0}catch{}
function unlock(){
  if(!muted&&window.AudioContext){
    if(!night){
      night=new Soundtrack(new AudioContext(),game)
      night.mix(levels,muted)
      feedback=new Feedback(night.c,night.fx)
    }
    if(!frozen&&night.c.state==='suspended')void night.c.resume()
  }
}
game.foley=(type,side)=>{if(!muted)night?.play(type,side)}
game.sound=(type,beat)=>{
 if(muted||!night||type==='slice'||type==='hit'||type==='howl'&&game.boss?.shift)return
 if(!night.play(type))feedback?.play(type,beat)
}
const shop=workshop(game,journal,unlock,()=>refresh())
const castInput=new CastInput()
let pauseOnWake=false
function onFocusLoss(){
  castInput.clear();clearPad();held.clear();pressed.clear()
  if(game.mode==='play'&&!entrance.active&&!quickWait)pause()
  if(game.mode==='waking'||game.mode==='dying')pauseOnWake=true
}
function audioIcon(){
  el('#audio').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9 H7 L13 4 V20 L7 15 H3 Z"/><path d="'+(muted?'M16 9L22 15M22 9L16 15':'M16 9Q19 12 16 15 M19 5Q25 12 19 19')+'"/></svg>'
}
function full(){
  if(document.fullscreenElement)void document.exitFullscreen()
  else if(document.documentElement.requestFullscreen)void document.documentElement.requestFullscreen().catch(()=>{})
}
let clearPad=()=>{}
let lastChart=-Infinity
let trying=false
let reading=false
function pause(){
  if(trying){trying=false;refresh();return}
  if(reading){reading=false;refresh();return}
  if(game.mode==='pause')game.mode='play'
  else if(game.mode==='play')game.mode='pause'
  else return
  refresh()
}
function start(){unlock();linkedTrip=false;profile.stage=undefined;profile.valley=undefined
 if(campaign){try{localStorage.removeItem(relaySlot)}catch{}campaign=undefined}
 game.start(undefined,nextPath());game.sound('door');refresh()}
function home(){game.enter('street');game.mode='title';refresh()}
el('#start').onclick=resume
el('#pause').onclick=pause
el('#reroll').onclick=()=>{game.refreshTraits();refresh()}
el('#lock').onclick=()=>{
  game.autoAim=!game.autoAim
  game.target=game.boardAim=undefined
  game.player.aimLock=0
  el('#lock').textContent=game.autoAim?'辅助':'平射'
  el('#lock').setAttribute('aria-pressed',String(game.autoAim))
  if(game.mode==='play')game.notify(game.autoAim?'只辅助瞄准面向前方的目标':'水平射击 · 左右键控制朝向')
}
el('#audio').onclick=()=>{muted=!muted;unlock();night?.mix(levels,muted);audioIcon();game.sound('loot')}
el('#fullscreen').onclick=full
audioIcon()
function option(label:string,action:()=>void,style='action'){
  const item=document.createElement('button')
  item.className=style
  item.innerHTML=label
  item.onclick=action
  el('#options').append(item)
  return item
}
function dialog(kicker:string,title:string,description:string){
  el('#kicker').textContent=kicker
  el('#heading').textContent=title
  el('#info').textContent=description
  el('#options').replaceChildren()
}
let previous=''
function ledger(){
  const bag=game.bag
  const count=bag.stash.archive.length+bag.collected.length
  dialog('FERNFALL   /   巡卫档案','夜巡拾遗',
    '星砂入库  '+bag.stash.ore+'　　随身  +'+bag.pending+'　　遗物  '+count+' / 3')
  for(const id of districts){
    const item=caches[id],known=bag.has(id)
    const entry=document.createElement('article')
    entry.style.setProperty('--tint',known?item.color:'#85a1b5')
    const state=bag.collected.includes(id)?'随身':known?'已入库':'未发现'
    entry.innerHTML='<b>'+maps[id].name+'<i>'+state+'</i></b><strong>'+(known?item.name:'未辨识遗物')+'</strong><span>'+(known?item.story:'')+'</span>'
    entry.insertBefore(plate(id,known),entry.children[1])
    el('#entries').append(entry)
  }
  option('返回暂停 <kbd>Esc</kbd>',pause)
}
function refresh(){
  el('nav').classList.remove('avoid')
  castInput.clear();clearPad();held.clear();pressed.clear();lastChart=-Infinity
  const mode=game.mode
  previous=mode
  if(mode!=='pause')reading=trying=false
  if(mode==='title')followJourney(0)
  el('#options').classList.toggle('fitting',trying)
  el('#entries').hidden=!reading
  el('#entries').replaceChildren()
  el('#home').hidden=mode!=='title'
  el('#record').textContent=record?'最佳收容时间  '+clock(record):''
  const point=journal.data.point
  if(mode==='title'){
    paths()
    el('#trip').textContent=crossing?'继续远征 · '+zoneOf(crossing.trip).name:'双境远征　▶ 风铎林海'
    el('#tenth').hidden=!(game.stats.defeated&256)||!!profile.valley||!!profile.stage
    el('#ninth').hidden=!(game.stats.defeated&128)||!!profile.valley||!!profile.stage
    el('#eighth').hidden=!(game.stats.defeated&64)||!!profile.valley||!!profile.stage
    el('#seventh').hidden=!(game.stats.defeated&32)||!!profile.valley||!!profile.stage
    el('#sixth').hidden=!(game.stats.defeated&16)||!!profile.valley||!!profile.stage
    el('#fifth').hidden=!(game.stats.defeated&8)||!!profile.valley||!!profile.stage
    el('#fourth').hidden=!(game.stats.defeated&4)||!!profile.stage||!!profile.valley
    el('#fourth').textContent='悬丝剧场　▶ 仅固定赐福'
    el('#newRun').hidden=!point&&!campaign&&!profile.stage&&!profile.valley
    el('#start').innerHTML='<b>▶</b> '+(point||campaign||profile.stage||profile.valley?'继续行动':'开始行动')+' <kbd>ENTER</kbd>'
    const route=profile.valley&&routes[passId(profile.valley)]
    const info=route?'主线 · '+route.name+' '+(profile.valley?.checkpoint?route.beacon:route.entry):profile.stage?'主线 · 悬丝剧场 '+(profile.stage.checkpoint?'幕间灯':'前厅'):point?maps[point.area].name+' · '+(point.mid?'巡夜灯':'入口')+'　'+clock(point.elapsed):campaign?'主线 · '+zoneOf(campaign.trip).name:''
    const {ore,archive}=game.bag.stash
    el('#record').textContent=[info,journal.warning,el('#record').textContent].filter(Boolean).join('　')+
      ('\n星砂 '+ore+'　月印 '+game.stats.moons+'　遗物 '+archive.length+' / 3')
  }
  const scene=mode==='dying'||mode==='waking'
  el('#skip').hidden=!scene
  el('#share').hidden=mode!=='dying'||!game.deathOre
  if(mode==='dying')el('#share').textContent='星砂入库  +'+game.deathOre+'　·　库存 '+game.bag.stash.ore
  el('#dialog').hidden=scene||mode==='title'||mode==='play'
  el('#hud').hidden=mode!=='play'
  if(mode==='play')display()
  el('#pause').hidden=mode!=='play'
  el('#world').style.cursor=mode==='play'?'pointer':'default'
  el('#reroll').hidden=mode!=='trait'||!game.reroll
  el('#options').classList.toggle('traits',mode==='trait')
  if(mode==='trait'){
    dialog('FERNFALL   /   0'+(game.owned.length+1),'选择本局强化',
      '生命 '+game.player.hp+' / '+game.maxHp+'　　 弹匣 '+game.capacity+'　　 攻击 '+game.base('gun').toFixed(1)+'　　 '+(game.player.flaming?'火焰月刃':'普通月刃'))
    game.offers.forEach((key,index)=>{
      const item=traits[key]
      const combo=linked([...game.owned,key])
      const link=combo?'<small>联动 · '+combo.name+'<br>'+combo.detail+'</small>':''
      const card=option('<b><kbd>'+(index+1)+'</kbd>'+item.badge+'</b><strong>'+item.name+'</strong><span>'+(key==='mag'?'弹匣容量从 '+game.capacity+' 提升至 '+(game.capacity+4)+' 发，立即补入 4 发。':item.description)+'</span>'+link+'<b>激活  →</b>',()=>{selectGift(index);refresh()},'route')
      card.style.setProperty('--hue',hues[key])
      card.insertBefore(cardArt(key),card.children[1])
    })
  }else if(mode==='choice'){
    dialog('01   /   汐灯街口','选择下一条路线','生命 '+game.player.hp+' / '+game.maxHp+'　备弹 '+game.player.reserve+'　·　两路汇入月蚀天台')
    option('<kbd>1</kbd><strong>断电高架</strong><span>连续断桥 · 远程异常体较多</span><b>备弹 +24  →</b>',()=>{game.choose('roof');refresh()},'route')
    option('<kbd>2</kbd><strong>暗渠泵站</strong><span>地刺密集 · 沿途补给较多</span><b>恢复 20 生命  →</b>',()=>{game.choose('drain');refresh()},'route')
  }else if(trying){
    dialog('FERNFALL   /   月相图录','双武器试装','枪刀可分别试装。外观仅在本次打开游戏期间生效，不消耗星砂，不改变属性。')
    fitting(el('#options'),refresh,game.kills)
    option('返回暂停 <kbd>Esc</kbd>',pause,'secondary')
    option('继续行动',()=>{trying=false;pause()})
  }else if(reading){
    ledger()
  }else if(mode==='pause'){
    const guide=touch?'左右键控制枪刀朝向。按 ↓ 蹲下拾取补给、星砂簇与强化，双按 ↓ 下穿悬空踏板。挡键瞬开光罩，拦截正面飞弹 0.3 秒，冷却 1 秒。跳可连按两次。持刀长按地面三连，松开再按。空中可持续挥刀。':'A / D 或 ← → 移动与转向　 空格二段跳　 H 瞬挡 0.3 秒（冷却 1 秒）　K / Shift 翻滚　 S 或 ↓ 下蹲拾取补给、星砂簇与强化\n双按 S 或 ↓ 穿过悬空踏板　 清除目标后触碰出口自动进入\nJ / 左键朝面向攻击　 U 切换枪刀　 Q 前方辅助 / 平射　 R 换弹\n持刀长按地面三连，松开再按。空中可持续挥刀。挥刀或翻滚中按 U 再按 J 可接招。'
    const combo=game.combo?'\n'+game.combo.name+'　'+game.combo.detail:''
    dialog('FERNFALL   /   '+game.map.name,'行动暂停',guide+'\n'+(touch?'脉冲':'L 潮汐脉冲')+' 清除近身弹幕，打击最多 3 个目标。冷却 '+game.pulseTime+' 秒。\n悬空踏板挡弹。暗道尽头可开双向捷径。紫色信标可刷新特性。'+game.owned.filter(k=>!isGrowth(k)).map(key=>'\n'+traits[key].name+'　'+traits[key].description).join('')+combo+(game.upgrades.length?'\n本局强化　'+game.upgrades.map(k=>traits[k].badge).join('　'):''))
    if(game.valley)el('#info').textContent=game.valley.route.name+' · '+(practice?'试炼进度仅本页有效。':game.valley.route.beacon+'自动存档。')+'\nA / D 移动　空格二段跳　J 攻击　U 换武器　K 翻滚'
    if(game.theatre)el('#info').textContent='幕间灯保存进度。下蹲拾取弹药，沿后台进入主舞台。\nA / D 移动　空格二段跳　J 攻击　U 换武器　K 翻滚　Q 平射'
    if(game.journey)el('#info').textContent=guide.replace('清除目标后触碰出口自动进入','触门换层　下蹲开箱　E 设施　Tab 地图')+'\n巡夜灯可保存进度，已点亮的灯之间可以跃迁。'+(touch?'点右上角展开地图，点场景互动按钮使用设施。':'')
    el('#info').textContent+='\n'+(game.skill?'1 / 2 / 3 选技　I '+game.skill+' · 枪刀共用 8 秒冷却':'一阶武器解锁元素技 I')+'　枪 '+game.base('gun').toFixed(1)+'　刀 '+(game.base('blade')*(game.forge.blade>=30?1.85:1.5)).toFixed(1)+'　暴击 '+game.crit+'%　星砂 '+game.bag.stash.ore+'　月印 '+game.stats.moons+(game.boss?'\n首领收招时破盾更快，月刃破盾更强。':'')
    option('继续行动 <kbd>Esc</kbd>',pause)
    for(const item of ['gun','blade'] as const){
      const label=item==='gun'?'枪 · ':'刀 · '
      const button=document.createElement('button')
      button.className='secondary look'
      button.textContent=label+appearance(item)
      button.onclick=()=>{button.textContent=label+appearance(item,true)}
      el('#options').append(button)
    }
    option('试装 <kbd>V</kbd>',()=>{trying=true;refresh()},'secondary fitting-open')
    if(game.journey)option('重开远征',()=>{
      if(confirm(linkedTrip?'放弃当前赐福，从风铎林海重新出发？':'从风铎林海重新出发？当前远征进度会被覆盖，主线存档保留。')){game.beginTrip(undefined,nextPath());refresh()}
    },'secondary')
    else option('拾遗录 <kbd>I</kbd>',()=>{reading=true;refresh()},'secondary logbook')
    if((game.theatre||game.valley)&&practice){
      if(restartTrial)option('重试当前起点',restartTrial,'secondary')
      option('重新选关',()=>location.reload(),'secondary')
    }
    else option('返回营地',home,'secondary')
  }else if(mode==='won'&&game.valley){
    const {route:r,id,plumes}=game.valley
    dialog(String(id).padStart(2,'0')+'　/　'+r.name,game.map.name+' · '+r.boss+'已击败',r.gem+' '+[1,2,4].filter(bit=>plumes&bit).length+' / 3　·　击破 '+game.kills+'　·　'+clock(game.elapsed))
    if(restartTrial){
      option('重试当前起点',restartTrial)
      option('重新选关',()=>location.reload(),'secondary')
    }else{
      el('#info').textContent+='\n'+r.boss+'奖励　'+r.prize+' 星砂 · '+id+' 月印　　库存 '+profile.ore+' 星砂 · '+game.stats.moons+' 月印'+(journal.warning?'\n'+journal.warning:'')
      option('返回营地',home)
      option('再走'+r.name+' · 仅固定赐福',()=>playPass(id),'secondary')
    }
  }else if(mode==='won'&&game.theatre){
    dialog('04　/　悬丝剧场','终幕 · 执幕人已击败','击破 '+game.kills+'　·　'+clock(game.elapsed)+'　·　首领奖励 70 星砂　4 月印')
    if(practice){
      if(restartTrial)option('重试当前起点',restartTrial)
      option('重新选关',()=>location.reload(),'secondary')
    }else{
      option('返回营地',home)
      option('再演一次 · 仅固定赐福',fourth,'secondary')
    }
  }else if(mode==='won'&&game.journey){
    dialog('双境远征　/　'+game.map.name,'双境平定',bosses[1]+' 已击败　·　星砂 '+game.bag.stash.ore+'　月印 '+game.stats.moons+' 　·　累计击破 '+game.kills+'　·　'+clock(game.elapsed))
    option('再次远征',travel)
    option('返回营地',home,'secondary')
  }
}
function continueCampaign(){
  if(!game.journey&&(!record||game.elapsed<record)){
    record=game.elapsed
    try{localStorage.setItem(recordKey,String(record))}catch{}
  }
  const fromWolf=!game.journey
  if(fromWolf)linkedTrip=true
  game.beginTrip(game.tripSave,game.patrol)
  game.notify(fromWolf?'巨狼赐福 · 生命 +50　攻击 +10':'鹿王赐福 · 生命 +80　攻击 +20')
  refresh()
}
refresh()
const health=el('#health')
for(let index=0;index<10;index++)health.append(document.createElement('i'))
function set(selector:string,value:string){
  const target=el(selector)
  if(target.textContent!==value)target.textContent=value
}
const lifeIcons=Array.from(health.children)
const wardDials=Array.from(document.querySelectorAll<HTMLElement>('.ward'))
const dials=Array.from(document.querySelectorAll<HTMLElement>('.pulseDial'))
let lastDial=''
function pulseGauge(){
  const ticks=Math.ceil(game.pulseWait*10)
  const total=game.pulseTime
  const key=ticks+'/'+total
  if(lastDial===key)return
  lastDial=key
  const seconds=ticks>10?String(Math.ceil(ticks/10)):(ticks/10).toFixed(1)
  const label=(game.vaultDone?'潮汐脉冲⁺':'潮汐脉冲')+(ticks?' 冷却 '+seconds+' 秒':' 已就绪')
  for(const dial of dials){
    dial.classList.toggle('wait',ticks>0)
    dial.classList.toggle('plus',game.vaultDone)
    dial.style.setProperty('--sweep',(360*(1-Math.min(1,ticks/(10*total)))).toFixed(2)+'deg')
    dial.querySelector('span')!.textContent=ticks?seconds:''
    dial.setAttribute('aria-label',label)
    dial.title=label
  }
}
function progress(selector:string,value:number){
  const style=el(selector).style
  const width=Math.round(value*1000)/10+'%'
  if(style.width!==width)style.width=width
}
function display(){
  if(previous!==game.mode)return refresh()
  if(game.mode!=='play')return
  const actor=game.player,boss=game.boss??game.theatre?.director
  lifeIcons.forEach((item,index)=>item.classList.toggle('empty',index>=10*actor.hp/game.maxHp))
  el('#fieldForge').hidden=!game.atForge
  const spell=game.skill
  const titles=skillNames(!actor.melee,game.rank)
  for(let i=0;i<3;i++){
   const b=skills[i]
   b.disabled=i>=game.maxSlot||!!game.skillWait
   const text=(i+1)+'　'+titles[i]
   if(b.textContent!==text)b.textContent=text
  }
  el('#skills').hidden=!game.maxSlot;el('#skills').classList.toggle('flame',!actor.melee)

  const cd=game.skillWait?(Math.ceil(game.skillWait/12)/10).toFixed(1):''
  const tag=spell?(cd||spell):'锁'
  set('#magic',spell?'I · '+tag:'')
  set('.cast',tag)
  el('.cast').classList.toggle('ice',actor.melee)
  el('.cast').classList.toggle('locked',!spell)
  el('#magic').classList.toggle('ice',actor.melee)
  set('#hp',Math.ceil(actor.hp)+'/'+game.maxHp)
  set('.shot',actor.melee?'斩':'射')
  set('#clip',String(actor.ammo))
  set('#reserve','/ '+actor.reserve)
  set('#reload',actor.reload?'装填':game.supply?Math.ceil(game.supply)+'s':'')
  set('#guard',(game.charged?'◆ ':'')+(game.shield?'⬡ '+game.shield:''))
  progress('#cool i',1-actor.cooldown/game.rollTime)
  pulseGauge()
  for(const dial of wardDials){
    dial.style.setProperty('--ready',(360-actor.wardCD*3)+'deg')
    const value=actor.wardCD?(Math.ceil(actor.wardCD/12)/10).toFixed(1):dial.id?'H':'挡'
    if(dial.textContent!==value)dial.textContent=value
  }
  const screenX=actor.x-game.camera,screenY=actor.y-game.cameraY
  if(touch)clearSilhouette(screenX,screenY,game.valley||game.theatre?boss:undefined)
  el('#stats').classList.toggle('overlap',screenX<(touch?185:166)&&screenY<(touch?118:108))
  el('#area').classList.toggle('clear',screenX>218&&screenX<421&&screenY<89||!!boss?.awake&&game.valley?.id===10&&(boss.attack===3||game.bullets.some(b=>b.pattern==='crown')))
  el('#notice').classList.toggle('low',screenY<135)
  el('nav').classList.toggle('avoid',screenX>484&&screenY<97)
  const now=performance.now()
  if(!touch||now-lastChart>=(light()?100:50)){
    chart(game);lastChart=now
  }
  el('#mini').classList.toggle('dim',screenX>510&&screenY<115)
  const site=game.journey&&!['door','pass','coffer'].includes(action(game)?.kind||'')?label(game):''
  const gate=game.passageEnd
  el('#secret').classList.toggle('raised',screenY>245)
  el('#secret').hidden=game.journey?!site:!game.skyPort&&!game.vaultAction&&!gate&&!game.nearLamp&&!game.nearHatch&&!game.nearReturn
  set('#secret',(touch?'':'E　')+(game.skyPort?game.skyPort.label:game.vaultAction?game.vaultAction:site?site:gate?(game.shortcut?'穿行 · '+(gate==='entry'?'前往远端':'返回近端'):'探入暗道'):game.nearLamp?'点灯':game.nearHatch?'进入':'返回'))
  const badges=game.owned.filter(key=>key!=='guard'&&!isGrowth(key)).map(key=>traits[key].badge)
  const level=actor.melee?game.forge.blade:game.forge.gun
  if(level)badges.push((actor.melee?'月刃':'巡卫枪')+' +'+level)
  if(game.power)badges.push('攻击 +12%')
  if(game.capacity>12&&!actor.melee)badges.push('弹匣 '+game.capacity)
  if(actor.flaming)badges.push('燃刃')
  if(game.combo)badges.push('✦ '+game.combo.name)
  if(game.reroll)badges.push('信标 ×1')
  set('#perks',badges.join('　'))
  const stones=game.valley?.id===10?[1,2].filter(k=>game.valley!.relics&k).length:0
  const goal=game.valley?.id===10&&!boss?'　宝物 '+stones+'/2'+(game.valley.side?'　余 '+game.enemies.length:'　晶 '+[1,2,4].filter(k=>game.valley!.plumes&k).length+'/3'):game.valley?(boss?'':('　'+game.valley.route.gem.slice(-1)+' ')+[1,2,4].filter(bit=>game.valley!.plumes&bit).length+'/3'):game.theatre&&!boss?(game.player.x<3200?'　前厅':'　后台'):boss?'':game.journey?'　◆ '+[0,1,1,2][game.journey.keys]+' / 2':game.ready?'  ◆':game.inSideRoom&&!game.inDetour?'':'　·　'+game.cleared+' / '+game.map.required
  set('#area',(game.invincible?'无敌　':'')+game.map.number+'　'+game.map.name+goal+(game.patrol&&!boss?'　'+names[game.patrol]+' '+totalMarks(game.patrol)+'/7':''))
  el('#boss').hidden=!boss
  if(boss){
    progress('#boss i',boss.barrier?boss.barrier/game.budget.barrier:boss.hp/boss.max)
    el('#boss').classList.toggle('barrier',!!boss.barrier)
    set('#boss b',(game.valley?game.valley.route.boss+(stones?' 血攻−'+stones*10+'%':''):game.theatre?'执幕人':game.journey?bosses[game.journey.world]:'月影巨狼')+(game.theatre?.director?' · 傀儡 '+(10-game.enemies.length)+'/8':boss.shift?' · 变身':boss.awake?' · '+forms[game.chapter]:''))
    set('#boss small',boss.barrier?'盾 '+Math.ceil(boss.barrier):Math.ceil(boss.hp)+' / '+boss.max)
  }
  set('#notice',game.messageTime>0?game.message:'')
}
function input(code:string){
  if(code==='KeyM'){el('#audio').click();return}
  if(entrance.active){
    if(['Enter','Space','Escape','KeyJ'].includes(code))entrance.requestSkip()
    return
  }
  if(editing()){if(code==='Escape')closePad();return}
  if(!el('#folio').hidden){if(code==='Escape')el('#folio').hidden=true;return}
  if(expanded){
    if(stops.length&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code)){
      const right=code==='ArrowRight'||code==='KeyD'
      const i=stops.findIndex(s=>s.id===selected)
      selected=stops[(i<0?(right?0:stops.length-1):i+(right?1:-1)+stops.length)%stops.length].id
      redrawMap()
    }else if(code==='Enter'&&selected>=0)jumpTo(selected)
    else if(['Escape','Tab','Enter'].includes(code))toggleMap()
    return
  }

  if(code==='Tab'&&game.mode==='play'){toggleMap();return}
  unlock()
  if(shop.key(code))return
  if((game.mode==='dying'||game.mode==='waking')&&['Enter','Space','KeyJ'].includes(code)){game.skip();return}
  if(code==='Escape'||code==='KeyP'){pause();return}
  if(code==='KeyV'&&(game.mode==='play'||game.mode==='pause')){
    reading=false;trying=!trying;game.mode='pause';refresh();return
  }
  if(code==='KeyI'&&!game.journey&&game.mode==='pause'&&!trying){reading=!reading;refresh();return}

  if(code==='KeyQ'){el('#lock').click();return}
  if(game.mode==='trait'&&code==='KeyR'&&game.reroll){game.refreshTraits();refresh();return}
  if(game.mode==='trait'&&/^Digit[123]$/.test(code)){
    selectGift(Number(code.slice(-1))-1);refresh();return
  }
  if(code==='KeyF'){full();return}
  if(code==='Enter'){
    if(game.mode==='won'&&(game.fallen.length||!game.journey?.world||linkedTrip))return
    if(game.mode==='title')resume()
    else if(game.mode==='won')travel()
    else if(game.mode==='pause')pause()
    return
  }
  if(game.mode==='choice'&&(code==='Digit1'||code==='Digit2')){
    game.choose(code==='Digit1'?'roof':'drain');refresh();return
  }
  if(game.mode!=='play')return
  if(!held.has(code))pressed.add(code)
  held.add(code)
}
window.addEventListener('keydown',event=>{
  if(panel.open||event.target instanceof HTMLSelectElement||!loaded)return
  if(quickWait){if(event.code==='Enter'||event.code==='Space'){event.preventDefault();el('#readyAudio').click()}return}
  if(event.ctrlKey||event.altKey||event.metaKey)return
  if((event.code==='Tab'&&(expanded||game.mode==='play'))||event.code==='Space'||event.code.startsWith('Arrow')||event.code==='Enter')event.preventDefault()
  if(event.repeat)return
  if(event.code==='Enter'&&event.target instanceof HTMLButtonElement&&event.target.matches(':focus-visible')&&game.mode!=='play'){
    event.target.click();return
  }
  input(event.code)
})
window.addEventListener('keyup',event=>held.delete(event.code))
window.addEventListener('blur',onFocusLoss)
document.addEventListener('visibilitychange',()=>{if(document.hidden)onFocusLoss();syncAudio()})
el('#world').addEventListener('pointerdown',event=>{
  if(game.mode!=='play'||event.button!==0||event.pointerType==='touch')return
  el('#world').setPointerCapture(event.pointerId)
  input('Mouse')
})
el('#world').addEventListener('lostpointercapture',()=>held.delete('Mouse'))
clearPad=setupControls(()=>{if(game.mode==='play')pause()},input,code=>held.delete(code))
window.addEventListener('pagehide',onFocusLoss)
const portrait=matchMedia('(orientation:portrait)')
portrait.addEventListener('change',()=>{if(touch&&portrait.matches)onFocusLoss()})
const has=(keys:Set<string>,...codes:string[])=>codes.some(code=>keys.has(code))
class Night extends Phaser.Scene {
  private lastPaint=''
  private view!:View
  private bank=0
  private titleTime=0
  create(){
    const pen=canvas(1280,720);pen.scale(2,2)
    this.textures.addCanvas('district',pen.canvas)
    this.add.image(0,0,'district').setOrigin(0)
    this.view=new View(pen)
    // Present the first scene behind the loading cover before accepting gameplay input.
    this.view.lite=light()
    this.view.render(game,game.time)
    requestAnimationFrame(()=>{
      this.view.render(game,game.time+game.stage)
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        this.bank=0
        loaded=true;el('#loading').hidden=true
      }))
    })
  }
  update(_now:number,delta:number){
    if(!loaded||quickWait)return
    if(trial)el('#trial').hidden=!(game.mode==='title'||game.mode==='pause'||game.mode==='won'&&!game.fallen.length)
    syncAudio();if(shop.draw())return
    this.view.lite=light()
    if(game.mode==='title')this.titleTime+=Math.min(delta,60)/1000
    if(entrance.frame(game,this.view,delta)){
      this.bank=0
      castInput.clear();clearPad();held.clear();pressed.clear()
      if(!entrance.active){this.view.render(game,game.time);display()}
      return
    }
    this.bank+=Math.min(delta,80)/1000
    while(this.bank>=stepTime){
      if(game.mode==='play'&&!game.player.swing&&!game.player.kick&&!game.player.draw)followJourney(game.kills)
      this.bank-=stepTime
      const choosing=game.mode==='play'&&pressed.has('KeyE')&&game.atBeacon&&game.journey!.lit.length>1
      const readyCast=castInput.poll(game,pressed)
      game.tick({
        axis:Number(has(held,'KeyD','ArrowRight')||has(pressed,'KeyD','ArrowRight'))-
             Number(has(held,'KeyA','ArrowLeft')||has(pressed,'KeyA','ArrowLeft')),
        jump:has(pressed,'Space','KeyW','ArrowUp'),holdingJump:has(held,'Space','KeyW','ArrowUp'),
        down:has(held,'KeyS','ArrowDown'),tapDown:has(pressed,'KeyS','ArrowDown'),
        guard:pressed.has('KeyH'),roll:has(pressed,'KeyK','ShiftLeft','ShiftRight'),fire:has(pressed,'KeyJ','Mouse'),
        holdingFire:has(held,'KeyJ','Mouse'),
        reload:pressed.has('KeyR'),
        slot:castInput.slot,skill:readyCast,swap:pressed.has('KeyU'),pulse:pressed.has('KeyL'),secret:pressed.has('KeyE')
      })
      pressed.clear()
      if(choosing)toggleMap()
      if(game.boss&&entrance.frame(game,this.view,0)){
        this.bank=0
        castInput.clear();clearPad();held.clear();pressed.clear()
        return
      }
    }
    if(pauseOnWake&&game.mode==='play'){pauseOnWake=false;pause()}
    if(game.mode==='won'&&game.fallen.length){
      el('#hud').hidden=true
      this.view.render(game,game.time)
      return
    }
    if(game.mode==='won'&&game.valley?.campaign){
      const next=nextPass(game.valley.id)
      if(next)playPass(next)
    }
    if(game.mode==='won'&&game.theatre&&(!practice||fullTrial))playPass(5)
    if(game.mode==='won'&&!game.theatre&&!game.valley){
      if(!game.journey?.world)continueCampaign()
      else if(linkedTrip)fourth()
    }
    if(game.mode!=='dying'&&game.mode!=='waking'&&game.mode===this.lastPaint&&game.mode!=='play'&&game.mode!=='title')return
    this.lastPaint=game.mode
    this.view.render(game,game.mode==='title'?this.titleTime:game.time+game.stage)
    if(acquired){
      const u=(game.time-acquired.at)/.72
      if(u>=1||u<0)acquired=undefined
      else if(game.mode==='play')reward(this.view.pen,acquired.key,game.player.x-game.camera,game.player.y-game.cameraY,u,hues[acquired.key])
    }
    display()
  }
}
function boot(){new Phaser.Game({type:Phaser.CANVAS,parent:'world',width:1280,height:720,scene:Night,pixelArt:true,
  audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false},banner:false,backgroundColor:'#050e20'})
}

const skills=['#s1','#s2','#s3'].map((id,i)=>{
 const b=el(id) as HTMLButtonElement
 b.onpointerdown=e=>{e.preventDefault();if(!b.disabled&&game.mode==='play'){unlock();pressed.add('Digit'+(i+1))}}
 return b
})

const trial=document.body.dataset.trial==='1'
let loaded=false,quickWait=false
el('#readyAudio').onclick=()=>{
 unlock();quickWait=false;el('#readyAudio').hidden=true;el('#readyAudio').blur()
}
const picker=el('#jump') as HTMLSelectElement
function setupTrial(){
  game.invincible=true
  const names=['汐灯街口','风铎林海','熔潮船坞','悬丝剧场','晴岚峡道','蜜阳花田','霞帆盐港','绯灯云市','金曜星台','星烬王城']
  for(const mode of ['stage','boss','phase'])names.forEach((text,i)=>picker.add(new Option((mode==='stage'?'选关 ':mode==='phase'?'半血演示 ':'首领 ')+(i+1)+' · '+text,mode+(i+1))))
  picker.value=location.hash.slice(1)||'story'
  el('#jumpGo').onclick=()=>{if(picker.value==='story'&&!location.hash&&game.mode==='title'){resume();return}location.hash=picker.value;location.reload()}
  el('#safe').onclick=()=>{game.invincible=!game.invincible;set('#safe',game.invincible?'无敌 · 开':'无敌 · 关')}
  const match=/^#(stage|boss|phase)([1-9]|10)$/.exec(location.hash)
  if(!match)return
  quickWait=true
  el('#readyAudio').hidden=false
  const chapter=Number(match[2]),direct=match[1]!=='stage'
  Object.assign(game.stats,{life:90,attack:90,crit:20,clears:9})
  Object.assign(game.forge,{gun:90,blade:90});Object.assign(equipped,game.forge)
  linkedTrip=true
   if(chapter===1){game.start(undefined,nextPath());if(direct){game.enter('tower');game.player.reserve=240}}
 else if(chapter<=3){
  const data=initial(chapter-2)
  if(chapter===3)data.boons={...game.playbill().boons,bonusHp:130,bonusAtk:30}
  if(direct){data.trip.keys=3;data.trip.layer=2;data.reserve=240}
  game.beginTrip(data,nextPath());game.player.ammo=game.capacity;if(game.tripSave)game.tripSave.ammo=game.capacity
 }else if(chapter===4){game.playTheatre();if(direct)game.openStage()}
 else game.playValley(direct,false,direct?undefined:game.passEntry(false,chapter as PassId),chapter as PassId)

  if(match[1]==='phase'&&game.boss)game.boss.hp=game.boss.max/2
  refresh()
}
Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>('#sheets img')).map(i=>i.decode())).then(()=>{
 prepareJoints()
 if(trial)setupTrial()
 const chapter=chapterOf(game)
 prepareChapter(chapter)
 boot()
 // Cache at most one chapter per idle period. Never start work during combat.
 const queue=[3,4,5,6,7,8,9,10].filter(n=>n!==chapter)
 const warm=()=>{
   if(!queue.length||document.hidden)return
   if(game.mode!=='title'&&game.mode!=='pause')return
   prepareChapter(queue.shift()!)
   if(queue.length&&'requestIdleCallback' in window)window.requestIdleCallback(warm)
 }
 if('requestIdleCallback' in window)window.requestIdleCallback(warm)
}).catch(err=>{el('#loading').textContent='美术资源未能载入，请重新打开游戏';console.error(err)})

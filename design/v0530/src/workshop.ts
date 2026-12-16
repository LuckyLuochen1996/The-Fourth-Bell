import {giftFactor} from './progression'
import {prefs} from './preferences'
import type {Journal} from './journal'
import type {Run} from './run'
import {equipped,skins} from './wardrobe'
import {canvas} from './pixels'

import {cost,requirement,health,attack,critical,severity,might,weapon,type Track} from './forge'

const tracks:Track[]=['attack','life','crit','gun','blade']
const titles={gun:'巡卫枪',blade:'月刃',attack:'攻击',life:'生命',crit:'暴击'}
const talents={
  gun:['弹匣 +3','提高单发伤害','普通射击附加灼烧','每命中 4 发，从备弹补 1 发','每命中 3 发补 1 发','每 3 次最多从备弹补 2 发','第五次命中追加 75% 基础倍率','每五次命中弹射至近敌 ×0.8','每六次命中追加 100% 基础倍率'],
  blade:['强化刀身与攻击','提高挥砍伤害','普攻附加 35% 冰伤','第三刀命中减翻滚冷却 0.3 秒','第三刀改为减少 0.5 秒','第三刀命中刷新格挡','二段跳后空斩命中续跳一次','第三刀外圈斩击 ×1.2','第三刀斩除前方可挡飞弹'],
  attack:['每 5 级伤害 +5%，至 20%','一阶后每级 +2 基础攻击','焰心 · 主动火系伤害 +20%','交辉 · 1.2 秒内枪刀同敌减脉冲冷却 0.5 秒','共鸣 · 改为减少 1 秒','合璧 · 交替命中另减元素技冷却 0.65 秒','叠光 · 交替命中增加 40% 基础倍率','流转 · 交替命中减翻滚冷却 0.6 秒','耀脉 · 脉冲追加 100% 基础倍率'],
  life:['护心 · 降至 35% 获盾，每关一次','残月 · 每局一次半血复活','生息 · 治疗 +25%','灵泉 · 首入分路与侧区回复 15%','回春 · 最后一层盾消耗时恢复 10 生命','长青 · 改为恢复 20 生命','金茧 · 末盾破碎额外延长无敌 0.5 秒','凝露 · 每次格挡飞弹最多回复 24','缀玉 · 无盾精准挡弹补盾，冷却 8 秒','星泉 · 脉冲命中恢复 36 生命'],
  crit:['锐眼 · 暴伤 190%','洞察 · 暴伤 200%','猎手 · 永久暴击率 +10%','致命 · 暴伤 225%']
}
import {stageOf} from './forge'
import {paint} from './wardrobe'
const rankName=(n:number)=>'零一二三四五六七八九'[n]+'阶'
export function workshop(game:Run,j:Journal,unlock:()=>void,refresh:()=>void,promote:()=>void,tree:(k:'gun'|'blade',after:()=>void)=>void){
 const panel=document.querySelector<HTMLElement>('#shop')!,home=document.querySelector<HTMLElement>('#home')!
 const profile=j.data.profile,a=profile.stats,p=canvas(960,740)
 let item:Track='attack',confirmed=false,at=-10000,note='',field=false,market=false,album=false,rank=0,advance=false,last=0
 let trade:'skinGun'|'skinBlade'|'tonics'='skinGun'
 const q=(s:string)=>panel.querySelector<HTMLButtonElement>(s)!
 const lv=(k:Track)=>k==='gun'||k==='blade'?profile.forge[k]:a[k]
 const on=(s:string,fn:()=>void)=>{const e=q(s);if(e)e.onclick=fn}
 const max=()=>item==='crit'?2:9
 const tool=()=>market?trade==='skinGun'?'gun':trade==='skinBlade'?'blade':'life':item
 function value(n:number){
  const b={...a,[item]:n}
  if(item==='attack')return Number(attack(b).toFixed(2))
  if(item==='life')return health(b)+(field?game.maxHp-health(a):0)
  if(item==='crit')return (critical(b)+(field?game.boons.eye*5:0))+'%'
  const v=field?game.base(item,b,n):(attack(b)+weapon(item,n))*(1+might(b)/100)
  return Number((v*giftFactor(a,1)*(item==='gun'?1:n>=30?1.85:1.5)).toFixed(2))
 }
 function show(){
  const n=lv(item),limit=max()*10,next=Math.min(limit,n+1),price=cost(item,n),step=stageOf(n)!==stageOf(next)
  const tier=stageOf(n),block=n===limit?'已满阶':requirement(a,item,next)
  const thresholds=item==='life'?[5,10,20,30,40,50,60,70,80,90]:item==='attack'?[5,10,30,40,50,60,70,80,90]:item==='crit'?[5,10,15,20]:[10,20,30,40,50,60,70,80,90]
  const k=tool(),color={attack:'#ff8a3e',life:'#94ff80',crit:'#d299ff',blade:'#68ffec',gun:'#ffc763'}[k]
  const art=tracks.indexOf(k)
  panel.style.setProperty('--hue',color)
  const tabs=tracks.map(t=>'<button id="'+t+'" aria-pressed="'+(!market&&item===t)+'">'+titles[t]+'</button>').join('')
  const tabMarket=(['skinGun','skinBlade','tonics'] as const).map((t,i)=>'<button id="'+t+'" aria-pressed="'+(trade===t)+'">'+['赤晶','金月','生命果实'][i]+'</button>').join('')
  const tips=thresholds.map((x,i)=>'<p class="'+(x<=n?'got':'')+'"><b>'+x+'</b>'+talents[item][i]+'</p>').join('')
  const owned=trade!=='tonics'&&a[trade],pay=owned?0:trade==='tonics'?3:12
  const fail=trade==='tonics'&&a.tonics>=9?'已满 9 枚':a.moons<pay?'月印不足':''
  const title=market?trade==='skinGun'?'赤晶':trade==='skinBlade'?'金月':'生命果实':titles[item]
  const name=['基础攻击','生命上限','暴击率','单发伤害','首刀伤害'][tracks.indexOf(item)]
  const caption=market?trade==='tonics'?'下次主线生命 +15':'永久外观 · 属性不变':item==='crit'?'暴伤 '+Math.round(severity(a)*100)+'%':item==='attack'?'增伤 '+might(a)+'%':''
  panel.innerHTML=`
   <div class="foundry"><img alt=""><canvas></canvas></div>
   <div class="fTop"><strong><svg viewBox="0 0 48 32"><path fill="#efb65e" d="M1 8H47L41 16H31L28 22L36 27V30H12V27L20 22L17 16H10ZM12 0L13 3L17 4L13 5L12 8L11 5L7 4L11 3Z"/></svg>${field?'途中锻造':'星砂锻炉'}</strong><span>✦ 星砂 ${profile.ore}</span><button id="market">☾ 月印 ${a.moons}　${market?'回锻炉':'商店'}</button><button id="back">◂ ${field?'继续':'返回'}</button></div>
   ${!market&&(item==='gun'||item==='blade')?'<button id="tree">✧　主动技能树　›</button>':''}
   <div class="fTabs">${market?tabMarket:tabs}</div>
   <div class="ticket">
   <div class="fTitle">${title}<small>${market?trade==='tonics'?'消耗品':titles[k]:rankName(tier)}</small>${market?'':'<button id="album">'+(album?'收起 ×':'各阶 ›')+'</button>'}</div>
   ${market?`<div class="amount">${trade==='tonics'?'持有 '+a.tonics+'/9':owned?owned===1?'已装备':'已入库':'未兑换'}</div>
   <div class="measure">${caption}</div><div class="fCost">${pay?'☾ 月印　'+pay:'已拥有'}</div>`:
   album?`<div class="ranks">${Array.from({length:max()+1},(_,i)=>'<button data-r="'+i+'" class="'+(rank===i?'chosen':'')+'">'+rankName(i)+'</button>').join('')}</div>
   <div class="perksList">${tips}</div>`:
   `<div class="amount">${n} ${n===limit?'':'<i>→　'+next+'</i>'}</div>
   <div class="measure"><span>${name}</span>${value(n)} ${n===limit?'':'<i>→ '+value(next)+'</i>'}</div>
   <div class="steps">${Array.from({length:10},(_,i)=>'<b class="'+(i<(n===limit?10:n%10)?'done':'')+'"></b>').join('')}</div>
   <div class="fCost">${price?'✦ 星砂　'+price:'已达上限'}</div>`}
   ${album?'':`<div class="fNote" role="status">${j.warning||note||(market?fail:block)||caption}</div>
   <div class="fActions">${confirmed?'<button id="cancel">取消</button>':''}<button id="buy" ${(market?fail:block||profile.ore<price)?'disabled':''}>${market?fail||(confirmed?'确认': '')+(owned?owned===1?'卸下':'装备':'兑换'):block?'不可强化':profile.ore<price?'还差 '+(price-profile.ore)+' 星砂':(confirmed?'确认':'')+(step?'升阶':'强化')}</button></div>`}
   </div>
   ${item==='life'&&!market&&a.life>=10?'<button id="survival">'+(a.revive?'残月':'护心')+(field?'':' ⇄')+'</button>':''}
   ${album?'<b class="previewRank">外观预览　'+rankName(rank)+'</b>':''}`
  const img=panel.querySelector('img')!
  img.src=scenery[10+Math.min(3,art)]
  img.className=art<3?'concept':''
  panel.querySelector('canvas')!.replaceWith(p.canvas)
  for(const t of tracks)on('#'+t,()=>select(t))
  on('#tree',()=>{if(item==='blade'||item==='gun'){confirmed=false;tree(item,()=>{show();q('#tree')?.focus()})}})
  on('#back',close)
  on('#market',()=>{market=!market;reset()})
  for(const t of ['skinGun','skinBlade','tonics'] as const)on('#'+t,()=>{trade=t;reset()})
  const revealRank=()=>{
   const list=panel.querySelector<HTMLElement>('.perksList')
   if(!list)return
   const rows=Array.from(list.querySelectorAll('p'))
   const active=rows.filter((_,i)=>thresholds[i]<=rank*10).pop()
   rows.forEach(row=>row.classList.toggle('previewing',row===active))
   if(!active){list.scrollTop=0;return}
   const from=active.getBoundingClientRect().top-list.getBoundingClientRect().top
   list.scrollTop+=from-(list.clientHeight-active.offsetHeight)/2
  }
  if(album)revealRank()
  on('#album',()=>{album=!album;confirmed=false;rank=tier;show()})
  panel.querySelectorAll<HTMLButtonElement>('[data-r]').forEach(btn=>btn.onclick=()=>{
   rank=Number(btn.dataset.r);q('.chosen').classList.remove('chosen');btn.classList.add('chosen')
   q('.previewRank').textContent='外观预览　'+rankName(rank);revealRank()
  })
  on('#survival',()=>{if(!field){j.change({revive:!a.revive});show()}})
  on('#cancel',reset)
  on('#buy',()=>{
   if(!confirmed){confirmed=true;note='';show();return}
   confirmed=false
   const hp=game.maxHp,mag=game.capacity
   if(market?j.exchange(trade):j.upgrade(item,n)){
    Object.assign(equipped,profile.forge);skins.gun=a.skinGun===1;skins.blade=a.skinBlade===1
    if(!market){
     if(field){game.player.hp+=game.maxHp-hp;game.player.ammo+=game.capacity-mag;game.recordForge()}
     else game.checkpoint=j.data.point??undefined
    }
    advance=!market&&step;at=performance.now();game.sound('forge');if(advance)promote()
    note=market?'已保存':advance?'升阶成功　'+rankName(stageOf(next)):'强化完成　Lv.'+next
   }else note=j.warning||'未能保存'
   show()
  })
  last=0;draw()
 }
 function reset(){album=confirmed=false;note='';at=-10000;show()}
 function select(t:Track){item=t;market=false;reset()}
 function close(){panel.hidden=true;home.inert=false;if(field)game.mode='play';refresh()}
 function open(){
  field=game.mode==='play'&&!!game.atForge
  if(game.mode!=='title'&&!field)return
  unlock()
  if(field){game.mode='pause';refresh()}
  panel.hidden=false;home.hidden=true;home.inert=true;select(item)
 }
 function draw(){
  if(panel.hidden)return false
  const now=performance.now()
  if(last&&now-last<32)return true
  last=now
  const k=tool(),lvNow=market?k==='blade'?90:60:album?rank*10:lv(item)+Number(confirmed)
  renderForge(p,k,lvNow,now/1000,(now-at)/(advance?1220:620),advance,panel.style.getPropertyValue('--hue'))
  return true
 }
 document.getElementById('smith')!.onclick=open
 document.getElementById('fieldForge')!.onclick=open
 return {draw,key(code:string){
  if(panel.hidden){
   if(code==='KeyB'&&(game.mode==='title'||game.mode==='play'&&game.atForge)){open();return true}
   return false
  }
  if(code==='Escape')confirmed||album?reset():close()
  if(/^Digit[1-5]$/.test(code))select(tracks[Number(code.slice(-1))-1])
  if(code==='Enter')q('#buy')?.click()
  if(album&&['ArrowLeft','ArrowRight'].includes(code))q('[data-r="'+((rank+max()+1+(code==='ArrowLeft'?-1:1))%(max()+1))+'"]').click()
  return true
 }}
}
function renderForge(p:CanvasRenderingContext2D,k:Track,n:number,t:number,u:number,ascend:boolean,c:string){
 const gun=k==='gun',tier=stageOf(n),v=k==='crit'?tier*4:tier
 p.clearRect(0,0,960,740)
 p.save()
 function star(x:number,y:number,r:number,color:string){
  p.fillStyle=color;p.beginPath()
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,d=j%2?r*.24:r
   p.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*1.4)
  }
  p.fill()
 }
 p.globalCompositeOperation='lighter'
 const g=p.createRadialGradient(494,491,0,494,491,240)
 g.addColorStop(0,c+'bc');g.addColorStop(1,c+'00')
 p.save();p.translate(0,375);p.scale(1,.24);p.fillStyle=g;p.fillRect(250,240,490,500);p.restore()
 if(gun||k==='blade'){
  p.save();p.translate(496,308+Math.sin(2*t)*7);p.rotate(gun?-.23:-.3)
  p.globalCompositeOperation='source-over'
  p.shadowBlur=0
  const s=gun?19:14.6;p.scale(s,s);p.translate(gun?-11:-14,gun?0:1)
  const base={tier:'base' as const,draw:0,airborne:false,crouch:false,time:t}
  paint(p,gun?{...base,layer:'gun',loading:0,shotAge:-1}:
   {...base,layer:'blade',move:'idle',elapsed:0,duration:0,contact:0,reach:0,length:39,drive:0,angle:0,sweep:0,start:0,end:0,handX:0,handY:0},n)
  p.restore()
 }else{
  for(const s of [-1,1]){
   p.save();p.translate(480,306);p.scale(s,1)
   for(let i=0;i<v;i++){
    const a=i*.225-.89
    p.save();p.rotate(a);p.translate(263+Math.sin(t+i)*4,0)
    p.beginPath();p.moveTo(-6,0)
    if(k==='life'){p.bezierCurveTo(13,-35,27,-23,28,-34);p.quadraticCurveTo(36,7,-6,0)}
    else if(k==='crit'){p.lineTo(9,-30);p.lineTo(22,-12);p.lineTo(16,15);p.lineTo(6,26)}
    else{p.lineTo(28+i*3,-35);p.lineTo(13,5);p.lineTo(0,22)}
    p.closePath()
    p.fillStyle=c+'b0';p.fill();p.lineWidth=2;p.strokeStyle='#ffdf9d';p.stroke()
    star(35,-12,5,'#fffac1');p.restore()
   }
   p.restore()
  }
 }
 for(let i=0;i<42+v*6;i++){
  const z=(t*.32+i*.618)%1
  p.globalAlpha=Math.sin(Math.PI*z)
  star(485+(i*137%480-240)*(1+z*.44),503-z*(150+i%5*55),i%8===0?9:2.6,i%3?c:'#fff7af')
 }
 if(u<1&&!prefs.calm){
  p.globalAlpha=1-u
  if(ascend){
   p.save();p.translate(485,302);p.rotate(u*.58)
   p.strokeStyle='#ffca6a';p.lineWidth=4
   for(let i=0;i<12;i++){
    p.rotate(Math.PI/6);const r=175+u*165
    p.beginPath();p.arc(0,0,r,.03,.48);p.stroke()
    star(r,0,14,'#fff2ad')
   }
   p.restore()
  }
  const r=50+u*390
  p.strokeStyle=c;p.lineWidth=7;p.beginPath();p.ellipse(485,341,r,r*.56,0,0,7);p.stroke()
  for(let i=0;i<(ascend?116:42);i++){
   const a=i*2.4,d=(i%11*27+250)*u
   star(485+Math.cos(a)*d,380+Math.sin(a)*d-140*u+120*u*u,i%3?5:13,i%2?c:'#ffc057')
  }
 }
 p.restore()
}

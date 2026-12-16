import type {Journal} from './journal'
import type {Run} from './run'
import {equipped,skins} from './wardrobe'
import {canvas} from './pixels'
import {showcase} from './smithArt'
import {levelLabel,cost,requirement,health,attack,critical,severity,might,weapon,limit,type Track} from './forge'

const tracks:Track[]=['attack','life','crit','gun','blade']
const titles={gun:'巡卫枪',blade:'月刃',attack:'攻击',life:'生命',crit:'暴击'}
const talents={
  gun:['火球弹 ×2.5 · 灼烧 5 次 · 弹匣 +3','火球二连 · 每发附灼烧','火球三连 · 普通射击附加灼烧','赤焰龙六段 · 每命中 4 发，从备弹补 1 发','火地 · 每命中 3 发补 1 发','炎柱 · 每 3 次最多从备弹补 2 发','焰圣剑 · 第五次命中追加 75% 基础倍率','圣剑扩 · 每五次命中弹射至近敌 ×0.8','圣剑阵 · 每六次命中追加 100% 基础倍率'],
  blade:['挥出寒冰刀气 ×2 · 冻结','寒冰刀气二连 · 附冻结','刀气三连 · 斩击附加 35% 冰伤','霜月龙六段 · 第三刀命中减翻滚冷却 0.3 秒','霜地 · 第三刀改为减少 0.5 秒','冰锥 · 第三刀命中刷新格挡','冰圣剑 · 二段跳后空斩命中续跳一次','圣剑扩 · 第三刀外圈斩击 ×1.2','圣剑阵 · 第三刀斩除前方可挡飞弹'],
  attack:['每 5 级伤害 +5%，至 20%','一阶后每级 +2 基础攻击','焰心 · 主动火系伤害 +20%','交辉 · 1.2 秒内枪刀同敌减脉冲冷却 0.5 秒','共鸣 · 改为减少 1 秒','合璧 · 交替命中另减元素技冷却 0.65 秒','叠光 · 交替命中增加 40% 基础倍率','流转 · 交替命中减翻滚冷却 0.6 秒','耀脉 · 脉冲追加 100% 基础倍率'],
  life:['护心 · 降至 35% 获盾，每关一次','残月 · 每局一次半血复活','生息 · 治疗 +25%','灵泉 · 首入分路与侧区回复 15%','回春 · 最后一层盾消耗时恢复 10 生命','长青 · 改为恢复 20 生命','金茧 · 末盾破碎额外延长无敌 0.5 秒','凝露 · 每次格挡飞弹最多回复 24','缀玉 · 无盾精准挡弹补盾，冷却 8 秒','星泉 · 脉冲命中恢复 36 生命'],
  crit:['锐眼 · 暴伤 190%','洞察 · 暴伤 200%','猎手 · 永久暴击率 +10%','致命 · 暴伤 225%']
}

export function workshop(game:Run,j:Journal,unlock:()=>void,refresh:()=>void){
 const panel=document.querySelector<HTMLElement>('#shop')!,home=document.querySelector<HTMLElement>('#home')!
 const profile=j.data.profile,a=profile.stats,p=canvas(272,164)
 let item:Track='attack',confirmed=false,at=-10000,note='',field=false,market=false
 const q=(s:string)=>panel.querySelector<HTMLButtonElement>(s)!
 const lv=(k:Track)=>k==='gun'||k==='blade'?profile.forge[k]:a[k]
 function show(){
   const n=lv(item),price=cost(item,n),next=n+Number(confirmed)
   const block=requirement(a,item,n+1),gear=item==='gun'||item==='blade'
   const stats={...a,[item]:next}
   const base=attack(stats)
   const damage=(k:'gun'|'blade')=>{
     const l=k===item?next:lv(k)
     const value=field?game.base(k,stats,l):(base+weapon(k,l))*(1+might(stats)/100)
     return Number((value*(k==='gun'?1:l>=30?1.85:1.5)).toFixed(2))
   }
   const thresholds=item==='life'?[5,10,20,30,40,50,60,70,80,90]:item==='attack'?[5,10,30,40,50,60,70,80,90]:item==='crit'?[5,10,15,20]:[10,20,30,40,50,60,70,80,90]
   panel.style.setProperty('--accent',item==='gun'?'#ffb978':item==='blade'?'#8edbff':'#81ffda')
   panel.innerHTML=`<div class="smithTop"><b>${field?'途中锻造':'星火营地'}　/　${market?'月印商店':'锻炉'}</b><span>◆ 星砂 ${profile.ore}　☽ 月印 ${a.moons}</span>
   <button id="market">${market?'返回锻炉':'月印商店'}</button><button id="back">${field?'继续行动':'返回营地'} <kbd>Esc</kbd></button></div>
   <div class="bench"><div><div class="tabs">${tracks.map((k,i)=>'<button id="'+k+'" aria-pressed="'+(!market&&item===k)+'">'+titles[k]+'<small>Lv.'+lv(k)+'</small></button>').join('')}</div>
   <div id="blueprint"></div><div class="numbers">单发 ${damage('gun')}　首刀 ${damage('blade')}　生命 ${health(stats)+(field?game.maxHp-health(a):0)}</div></div>
   <div class="recipe">${market?`<div class="brand">MOON　/　EXCHANGE</div><h2>月印兑换</h2>
   ${(['skinGun','skinBlade','tonics'] as const).map((k,i)=>'<button class="tier trade" id="'+k+'">'+['赤晶 · 枪皮肤','金月 · 刀皮肤','生命果实 · 下次主线 +15 生命'][i]+'<b>'+(i===2?'3 ☽ ×'+a.tonics:!a[k]?'12 ☽':a[k]===1?'卸下':'装备')+'</b></button>').join('')}
   <div class="result">${note||'皮肤永久保存，与实际阶数和属性独立。'}</div>`:`
   <div class="brand">基础攻击 ${base}　增伤 ${might(stats)}%　暴击 ${critical(stats)+(field?game.boons.eye*5:0)}%　暴伤 ${Math.round(severity(stats)*100)}%</div>
   <h2>${titles[item]} <small>${item==='crit'?'Lv.'+next:levelLabel(next)}</small></h2>
   ${talents[item].map((s,i)=>'<div class="tier '+(next>=thresholds[i]?'done':'')+'"><b>'+thresholds[i]+'</b><span>'+s+'</span></div>').join('')}
   ${item==='life'&&a.life>=10?'<button id="survival">生存能力　'+(a.revive?'残月':'护心')+(field?'　·　营地可切换':'　⇄ 切换')+'</button>':''}
   <div class="result" role="status">${j.warning||block||note||(confirmed?'确认消耗 '+price+' 星砂 · 永久提升一级':gear?'角色允许 Lv.'+limit(a)+'　·　I 释放，共用冷却 8 秒':'星砂直接升阶 · 武器跟随攻击与生命的较低阶')}</div>
   <div class="buy"><button class="action" id="buy" ${block||profile.ore<price?'disabled':''}>${block?'暂不可强化':profile.ore<price?'还差 '+(price-profile.ore)+' 星砂':confirmed?'确认强化　−'+price:'预览下一级　◆ '+price}</button>${confirmed?'<button id="cancel">取消</button>':''}</div>`}</div></div>`
   q('#blueprint').append(p.canvas)
   for(const k of tracks)q('#'+k).onclick=()=>select(k)
   q('#back').onclick=close
   q('#market').onclick=()=>{market=!market;note='';confirmed=false;show()}
   if(market){
     for(const k of ['skinGun','skinBlade','tonics'] as const)q('#'+k).onclick=()=>{
       note=j.exchange(k)?'已保存':j.warning||'月印不足或已达持有上限'
       skins.gun=a.skinGun===1;skins.blade=a.skinBlade===1
       if(k!=='tonics')item=k==='skinGun'?'gun':'blade'
       show()
     }
     return
   }
   if(q('#survival'))q('#survival').onclick=()=>{
     if(field){note='返回营地后可切换生存能力'}else j.change({revive:!a.revive})
     show()
   }
   if(confirmed)q('#cancel').onclick=()=>select(item)
   q('#buy').onclick=()=>{
     if(!confirmed){confirmed=true;note='';show();return}
     const hp=game.maxHp,mag=game.capacity
     if(j.upgrade(item,n)){
       Object.assign(equipped,profile.forge)
       if(field){
         game.player.hp+=game.maxHp-hp;game.player.ammo+=game.capacity-mag
         game.recordForge()
       }else game.checkpoint=j.data.point??undefined
       game.sound('forge');at=performance.now()
       note=j.warning||'强化完成　·　Lv.'+(n+1)
     }else note='强化未保存，未扣除星砂'
     confirmed=false;show()
   }
 }
 function select(k:Track){item=k;market=false;confirmed=false;note='';show()}
 function close(){panel.hidden=true;home.inert=false;if(field)game.mode='play';refresh()}
 function open(){
   field=game.mode==='play'&&!!game.atForge
   if(game.mode!=='title'&&!field)return
   unlock()
   if(field){game.mode='pause';refresh()}
   panel.hidden=false;home.hidden=true;home.inert=true;select(item)
 }
 document.querySelector<HTMLButtonElement>('#smith')!.onclick=open
 document.querySelector<HTMLButtonElement>('#fieldForge')!.onclick=open
 return {
   key(code:string){
     if(panel.hidden){
       if(code==='KeyB'&&(game.mode==='title'||game.mode==='play'&&game.atForge)){open();return true}
       return false
     }
     if(code==='Escape')confirmed?select(item):close()
     if(/^Digit[1-5]$/.test(code))select(tracks[Number(code.slice(-1))-1])
     if(code==='Enter'&&!market)q('#buy').click()
     return true
   },
   draw(){
     if(panel.hidden)return false
     const t=performance.now(),tool=item==='blade'||item==='life'?'blade':'gun'
     showcase(p,tool,market?(tool==='gun'?60:90):lv(tool)+Number(confirmed&&item===tool),t/1000,(t-at)/550)
     return true
   }
 }
}

import {canvas,rect,glow} from './pixels'
import {paint,trial,stages,chooseSample,journey,setJourney} from './wardrobe'
import {paintProjectileStudy} from './dot/projectile-visual'

export function fitting(root:HTMLElement,refresh:()=>void,kills:number){
  const names={blade:['默认','石墨青','靛银','翡翠','冰钢','琥珀','血月','余烬','紫晶','金月'],gun:['默认','暖铜','靛银','琥珀','寒钢','曜金','赤晶','余烬','紫晶','冰芯']}
  for(const item of ['blade','gun'] as const){
    const gun=item==='gun'
    const row=document.createElement('div')
    row.className='samples'
    const tag=document.createElement('strong')
    tag.textContent=gun?'巡卫枪':'月刃'
    row.append(tag)
    for(const [i,stage] of stages.entries()){
      const btn=document.createElement('button')
      btn.dataset.item=item
      btn.dataset.stage=String(stage)
      btn.setAttribute('aria-pressed',String(trial[item]===stage))
      const pen=canvas(100,42)
      const tint=['#6caabe','#95fedb','#849cff','#6cdcfc','#29dfff','#ffad26','#ff6363','#f9873c','#b75dff','#ffce5b'][i]
      glow(pen,50,23,30,tint+'31')
      rect(pen,tint,46,40,8,1)
      pen.save()
      pen.translate(gun?26:21,25)
      pen.rotate(gun?-.12:-.24)
      pen.scale(1.38,1.38)
      const base={tier:'base' as const,draw:0,airborne:false,crouch:false,time:1.2}
      paint(pen,gun?{...base,layer:'gun',loading:0,shotAge:-1}:
        {...base,layer:'blade',move:'idle',elapsed:0,duration:0,contact:0,reach:0,length:39,drive:0,angle:0,sweep:0,start:0,end:0,handX:0,handY:0},stage*10)
      pen.restore()
      if(gun&&stage){
        pen.translate(91,32)
        paintProjectileStudy(pen,{stage,style:stage>=9?'lance':stage>=6?'fracture':stage>=3?'heavy':'standard',phase:'flight',age:.5})
      }
      btn.append(pen.canvas,(stage?stage+'阶 · ':'')+names[item][i])
      btn.onclick=()=>{chooseSample(item,stage);refresh();root.querySelector<HTMLButtonElement>('[data-item="'+item+'"][data-stage="'+stage+'"]')?.focus({preventScroll:true})}
      row.append(btn)
    }
    root.append(row)
  }
  const toggle=document.createElement('button')
  toggle.className='journey'
  toggle.setAttribute('aria-pressed',String(journey))
  toggle.textContent='随战演示  '+(journey?'已开启':'已关闭')+'　·　以 1 阶出发，击败 5 / 10 / 15 名敌人后换为 3 / 6 / 9 阶'
  toggle.onclick=()=>{setJourney(!journey,kills);refresh();root.querySelector<HTMLButtonElement>('.journey')?.focus({preventScroll:true})}
  root.append(toggle)
}

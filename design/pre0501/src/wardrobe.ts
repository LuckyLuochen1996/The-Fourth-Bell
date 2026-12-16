import {createFernfallWeaponArt} from './dot/art'
import {stageOf} from './forge'
import {paintStage} from './dot/stages'
export const skins={gun:false,blade:false}
export const equipped={gun:0,blade:0}
export const stages=[0,1,2,3,4,5,6,7,8,9] as const
export type Milestone=0|1|2|3|4|5|6|7|8|9
export const trial:{gun:Milestone,blade:Milestone}={gun:0,blade:0}
export const milestone=(s:number):Milestone=>Math.max(0,Math.min(9,Math.floor(s))) as Milestone
// Cosmetic playback is session-local. Forge levels, costs and checkpoints never read it.
export let journey=false
export const sampleAt=(kills:number):Milestone=>kills>=15?9:kills>=10?6:kills>=5?3:1
export function followJourney(kills:number){
  if(journey)trial.blade=trial.gun=sampleAt(kills)
}
export function setJourney(on:boolean,kills=0){
  journey=on
  if(on)followJourney(kills)
  else trial.blade=trial.gun=0
}
const style={gun:0,blade:0}
export function resetLook(item:keyof typeof style){style[item]=0}
export function chooseSample(item:keyof typeof trial,stage:Milestone){
  journey=false
  if(!stage)resetLook(item)
  trial[item]=stage
}
const names=['基础','强化外观','夜祀']
const render=[createFernfallWeaponArt(),createFernfallWeaponArt({gunSkin:true,bladeSkin:true})]
export function appearance(item:keyof typeof style,cycle=false){
  if(cycle&&journey)journey=false
  if(cycle&&trial[item]){trial[item]=0;style[item]=0;return appearance(item)}
  if(trial[item])return trial[item]+'阶试装'
  if(skins[item]&&!style[item]&&!cycle)return item==='gun'?'赤晶':'金月'
  if(cycle)style[item]=equipped[item]?(style[item]===2?0:2):(style[item]+1)%names.length
  return (equipped[item]?'+'+equipped[item]+' ':'')+(equipped[item]&&style[item]!==2?'锻造':names[style[item]])
}
export function shownStage(item:'gun'|'blade'){
  return trial[item]||(skins[item]&&!style[item]?(item==='gun'?6:9):0)||(style[item]===2?0:milestone(stageOf(equipped[item])))
}
export function paletteKey(item:keyof typeof style){
  return !trial[item]&&style[item]===2?'night-rite' as const:undefined
}
export function shotLook(){
  const stage=shownStage('gun')
  return stage>=9?'lance':stage>=6?'fracture':stage>=3?'heavy':'standard'
}
export function paint(p:CanvasRenderingContext2D,frame:WeaponFrame,rank?:number){
  const gun=frame.layer==='gun'||frame.layer==='flash'
  const item=gun?'gun':'blade'
  const selected=rank!==undefined||trial[item]?0:style[item]
  const stage=rank===undefined?shownStage(item):milestone(stageOf(rank))
  const tier=stage||selected===1?'upgrade':'base'
  const horizontal=!gun&&'move' in frame&&frame.move==='finish'
  if(stage&&selected!==2){
    p.save()
    try{if(paintStage(p,{...frame,tier,stage,horizontal}))return}
    finally{p.restore()}
  }
  render[selected===2?1:0](p,{...frame,tier})
}

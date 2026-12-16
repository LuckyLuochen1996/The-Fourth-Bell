import type {Enemy,Run} from './run'
import {isBoard,obstacle} from './terrain'

export const reach=230
export const firingHeight=(player:Run['player'])=>player.crouch?10:20
export const bodyHeight=(player:Run['player'])=>player.crouch?18:34
export const launchHeight=(enemy:Enemy)=>enemy.attack===2?7:enemy.kind==='wolf'?29:enemy.kind==='sentry'?25:12

export function aimPoint(enemy:Enemy){
  return {x:enemy.x,y:enemy.y-(enemy.kind==='wolf'?25:enemy.kind==='mantis'?24:12)}
}

export function lockTarget(run:Run){
  if(!run.autoAim)return
  const {player,camera,surfaces}=run
  const startY=player.y-firingHeight(player)
  let pick:Enemy|undefined
  let best=Infinity
  for(const enemy of run.enemies){
    const {x,y}=aimPoint(enemy)
    const dx=x-player.x,dy=y-startY
    const length=Math.hypot(dx,dy)
    if(dx*player.face<=0||enemy.hp<=0||x<camera||x>camera+640||length>reach)continue
    if(obstacle(surfaces,{x:player.x,y:startY},{x,y}))continue
    const score=length-(run.target===enemy?24:0)
    if(score<best){best=score;pick=enemy}
  }
  return pick
}

export function boardInFront(run:Run){
  const {player,surfaces}=run
  const from={x:player.x,y:player.y-firingHeight(player)}
  const facing=player.face
  const hit=obstacle(surfaces,from,{x:from.x+facing*200,y:from.y})
  if(!hit||!isBoard(hit.block))return
  if(run.target){
    const ahead=(run.target.x-player.x)*facing
    if(ahead>0&&ahead<Math.abs(hit.x-from.x))return
  }
  return hit.block
}

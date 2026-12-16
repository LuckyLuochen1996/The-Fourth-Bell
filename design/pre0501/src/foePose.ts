import type {Enemy} from './run'

// Only the renderer consumes these observations. Never overwrite a committed velocity.
type Motion={walk:number,face:number,prior:number,wind?:number,lastTime?:number}
const motion=new WeakMap<Enemy,Motion>()
export function observeFoe(e:Enemy,from:number){
  if(e.kind==='wolf')return
  let m=motion.get(e)
  if(!m){m={walk:0,face:e.face,prior:e.face};motion.set(e,m)}
  if(e.phase!=='warn')m.wind=undefined
  else if(!m.wind||e.time>(m.lastTime??0))m.wind=e.time
  m.lastTime=e.time
  m.walk=e.frozen?0:(e.x-from)*120
  // Suppress a one-step reversal in idle only. Telegraphs use live facing immediately.
  if(e.phase!=='idle'||e.face===m.prior||e.form==='warden'||e.kind==='hound')m.face=e.face
  m.prior=e.face
}
export function foePose(e:Enemy){
  const m=motion.get(e)
  if(!m||e.kind==='wolf')return e
  const face=e.phase==='idle'?m.face:e.face
  const speed=e.phase==='strike'?e.speed:m.walk
  return face===e.face&&speed===e.speed?e:{...e,face,speed}
}

export function windSpan(e:Enemy){
  return motion.get(e)?.wind||e.windup||e.time
}

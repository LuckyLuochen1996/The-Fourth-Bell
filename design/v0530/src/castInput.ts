import type {Run} from './run'

// One key edge, consumed once within the original keyboard/touch window.
export class CastInput {
  slot=0
  private ttl=0
  clear(){this.ttl=0;this.slot=0}
  poll(g:Run,keys:Set<string>){
    if(g.mode!=='play'){this.clear();return false}
    const key=['Digit1','Digit2','Digit3','KeyI'].find(k=>keys.has(k))
    if(key){
      this.slot=key==='KeyI'?0:Number(key.slice(-1))
      this.ttl=g.dummy?90:22
    }
    if(!this.ttl)return false
    this.ttl--
    const p=g.player
    if((p.melee&&!p.floor)||p.draw||p.switchPending||p.follow||p.roll||p.ward>=0||p.stagger||p.reload||
       g.journey?.ride||g.wind||g.nextShot||g.skillWait>1||keys.has('KeyU')||
       keys.has('KeyH')||keys.has('KeyK')||keys.has('ShiftLeft')||keys.has('ShiftRight'))return false
    this.ttl=0
    return true
  }
}

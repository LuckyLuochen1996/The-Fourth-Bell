import type {Run,Enemy} from './run'

// Count support, not altitude. A jump past a platform never arms a retaliation.
export function watchLedge(g:Run,e:Enemy){
 const p=g.player
 const ledge=p.floor&&g.map.blocks.find(b=>b.ledge&&b.top===p.y&&p.x+7>b.left&&p.x-7<b.right)
 if(!ledge){e.perch=undefined;return}
 if(e.perch?.left===ledge.left)e.perch.ticks=Math.min(180,e.perch.ticks+1)
 else e.perch={left:ledge.left,ticks:1}
}

// Called at windup or the existing volley aim cutoff. The attack can't follow a dodge.
export function commitLedge(g:Run,e:Enemy,eligible:boolean){
 e.high=eligible&&e.perch?.ticks===180?{x:g.player.x,y:g.player.y}:undefined
 if(e.high)e.perch=undefined
}

export const descent=.26
export const rainHeight=102
export function rainOrigin(x:number,n:number,i:number,second:boolean){
 // Fold the fan inward at the screen edges without losing the central drop.
 const side=x<80?1:x>560?-1:0
 const lane=side?side*(i+n):i
 return Math.max(6,Math.min(634,x+lane*19+(second?side*7:0)))
}

import {rod} from './rig'
import {shownStage,paletteKey} from './wardrobe'
import type {Pen} from './pixels'

// Local origin is the scabbard mouth. Positive X points toward the free hand.
export function scabbard(p:Pen,x:number,y:number,angle:number,grip:number,fire:boolean){
 const rank=shownStage('blade')
 const gem=fire?'#ff8151':paletteKey('blade')?'#d197ff':rank>=9?'#fff2a8':rank>=6?'#9acaff':'#64e9df'
 const trim=rank>=9?'#ffcc55':'#d79950'
 p.save();p.translate(x,y);p.rotate(angle);p.lineJoin='round'
 p.beginPath();p.moveTo(0,-2.1);p.quadraticCurveTo(-22,-2.3,-38,-4.7)
 p.quadraticCurveTo(-37,-2,-35,-1.6);p.quadraticCurveTo(-22,1.8,0,2.1);p.closePath()
 p.strokeStyle='#080c1c';p.lineWidth=1.5;p.stroke()
 const g=p.createLinearGradient(0,-2,0,2)
 g.addColorStop(0,'#457282');g.addColorStop(.42,'#112238');g.addColorStop(1,'#090c20')
 p.fillStyle=g;p.fill()
 p.beginPath();p.moveTo(-35,-3.5);p.quadraticCurveTo(-14,-.9,-1,-1.2)
 p.strokeStyle=gem;p.lineWidth=.53;p.stroke()
 for(const [u,v,r] of [[-35,-3,1],[-29,-2,1.1],[-10,-.4,1.9],[-7,-.2,1.9],[-1,0,2.1]]){
  rod(p,u+.5,v-r,u-.4,v+r,1.55,'#22142a',trim)
 }
 rod(p,-38,-4.5,-35,-2.1,1.7,'#472535',trim)
 // Alternating thread and brass keep the waist attachment visible at small scales.
 rod(p,-17,-.4,-15,-.3,1.4,gem)
 rod(p,-8.5,-1.7,-6.8,.85,.85,'#ffdc91')
 rod(p,-7.1,-1.65,-8.9,.8,.85,'#cd7542')
 rod(p,-33,-3.6,-30,-3.1,.7,'#ffe4aa')
 if(grip>0){
  p.globalAlpha*=grip
  rod(p,0,0,11,0,3.6,'#060919','#79333b')
  for(let i=3;i<10;i+=2)rod(p,i,-.9,i-1,.9,.72,'#ffbc70')
  rod(p,11,-.9,11,.9,1.9,trim)
  rod(p,.8,-4,.8,3.7,2.4,'#171124',trim)
  rod(p,.8,-1,.8,.7,1.2,gem)
 }
 p.restore()
}

import {glow,line,rect,type Pen} from './art'
import type {Enemy} from './run'

const night='#090d20',deep='#131933',shadow='#22294a',slate='#3a4871',steel='#6077a3'
const frost='#9ab5d5',silver='#cee4f4',snow='#fff9e7',brass='#bd7040',sun='#ffcb74'

function shard(pen:Pen,color:string,...points:number[]){
  let top=Infinity,bottom=-Infinity
  for(let index=0;index<points.length;index+=2){
    points[index]=Math.round(points[index])
    const row=points[index+1]=Math.round(points[index+1])
    top=Math.min(top,row);bottom=Math.max(bottom,row)
  }
  pen.fillStyle=color
  const cuts:number[]=[]
  for(let row=top;row<bottom;row++){
    cuts.length=0
    for(let index=0;index<points.length;index+=2){
      const next=(index+2)%points.length
      const start=points[index+1],end=points[next+1]
      if((row<start)===(row<end))continue
      const column=Math.round(points[index]+(row+.5-start)*(points[next]-points[index])/(end-start))
      if(!cuts.length||column>=cuts[cuts.length-1])cuts.push(column)
      else cuts.splice(cuts.findIndex(previous=>previous>column),0,column)
    }
    for(let index=0;index<cuts.length;index+=2)pen.fillRect(cuts[index],row,cuts[index+1]-cuts[index],1)
  }
}

function plume(pen:Pen,clock:number,raised:number,tint:string){
  const sweep=Math.round(Math.sin(clock*3.4)*5)-raised
  const tip=Math.round(Math.sin(clock*3.4-1.3)*7)-raised
  const blade=(color:string,...vertices:number[])=>shard(pen,color,...vertices)
  blade(night,-22,-42,-44,-34,-60,-35+sweep,-74,-45+sweep,-84,-64+tip,-86,-45+tip,-81,-35+tip,-93,-42+tip,-82,-24+sweep,-73,-18+sweep,-79,-17+sweep,-65,-10+sweep,-42,-16,-27,-29)
  blade(slate,-28,-38,-49,-30,-65,-33+sweep,-78,-44+sweep,-83,-55+tip,-82,-42+tip,-73,-30+sweep,-89,-38+tip,-77,-23+sweep,-56,-18+sweep,-38,-24)
  blade(frost,-37,-34,-58,-32+sweep,-74,-41+sweep,-84,-60+tip,-79,-39+tip,-68,-29+sweep,-57,-25+sweep,-61,-29+sweep,-49,-28)
  blade(silver,-83,-56+tip,-74,-41+sweep,-60,-33+sweep,-74,-38+sweep)
  blade(shadow,-29,-34,-51,-24,-65,-24+sweep,-76,-29+sweep,-69,-22+sweep,-57,-17+sweep,-71,-17+sweep,-56,-14+sweep,-38,-21)
  blade(tint,-79,-32+tip,-66,-25+sweep,-55,-24+sweep,-68,-23+sweep)
}
function paw(pen:Pen,front:boolean,near:boolean,foot:number,lift:number,shoulder:number){
  const base=front?16:-23
  const elbow=front?8:-13
  const heel=front?foot-3:foot-7
  const joint=-22+Math.round(lift*.45+shoulder*.25)
  const tone=near?slate:shadow,light=near?steel:slate
  const blade=(color:string,...vertices:number[])=>shard(pen,color,...vertices)
  blade(night,base-11,-39+shoulder,base+10,-38+shoulder,elbow+8,joint,heel+4,lift-11,foot+9,lift-8,foot+13,lift,foot-6,lift,heel-5,lift-11,elbow-9,joint+3)
  blade(tone,base-9,-37+shoulder,base+7,-34+shoulder,elbow+6,joint,heel+2,lift-9,foot+6,lift-7,foot-4,lift-3,heel-3,lift-11,elbow-6,joint+2)
  blade(deep,elbow-7,joint-6,elbow+2,joint,heel,lift-9,foot-3,lift-3,heel-4,lift-10,elbow-7,joint+2)
  blade(light,elbow+5,joint-4,heel+3,lift-9,foot+8,lift-6,foot+3,lift-5,heel,lift-8)
  if(front&&near){
    blade(brass,heel-4,lift-14,heel+3,lift-16,heel+5,lift-12,heel-3,lift-10)
    line(pen,sun,heel-3,lift-14,heel+3,lift-16)
  }
  for(let toe=0;toe<3;toe++){
    const start=foot+toe*4
    blade(tone,start-3,lift-5,start,lift-8+toe,start+3,lift-5,start+4,lift-2,start-2,lift-2)
    line(pen,near?frost:steel,start,lift-5,start+2,lift-5+toe)
    blade(near?snow:frost,start+2,lift-4,start+5,lift-1,start+3,lift-1)
  }
}
function mask(pen:Pen,jaw:number,tint:string,angry:boolean){
  const blade=(color:string,...vertices:number[])=>shard(pen,color,...vertices)
  blade(night,-13,-7,-12,-31,1,-19,9,-29,12,-14,18,-7,21,0,35,4,34,11,30,15,10,12,-8,15,-18,7)
  blade(steel,1,-14,9,-25,9,-13,14,-8)
  blade(silver,4,-15,9,-24,8,-14)
  blade(night,3,5,32,9,28,17+jaw,20,18+jaw,10,15+jaw,-5,14)
  blade('#6d1c39',9,9,26,11,24,14+jaw,15,13+jaw)
  blade('#d94744',12,12,20,11+jaw,25,15+jaw,19,16+jaw)
  blade(steel,6,11,19,16+jaw,28,14+jaw,25,18+jaw,16,19+jaw,6,15+jaw)
  blade(frost,9,14,21,17+jaw,27,15+jaw,25,17+jaw,18,19+jaw)
  for(const tooth of [14,18,23,27]){
    blade(snow,tooth,15+jaw,tooth+1,11+jaw,tooth+2,15+jaw)
    blade(snow,tooth-1,9,tooth+2,9,tooth+(tooth===23?-1:0),tooth===23?17:13)
  }
  blade(shadow,-17,1,-9,-17,3,-20,13,-13,19,-4,20,1,31,6,27,10,13,8,8,12,-5,10,-16,15,-13,7,-21,8)
  blade(frost,-19,-12,-4,-14,2,-18,11,-12,17,-6,9,-8,12,-3,4,-6,-8,-5,-3,-8)
  blade(snow,-10,-14,3,-19,10,-14,1,-15,11,-10,1,-11,-5,-8)
  blade(slate,-8,-11,-17,-32,-5,-26,4,-14,0,-10)
  blade(silver,-16,-32,-4,-25,2,-15,-6,-22)
  blade(night,-13,-28,-6,-23,-2,-13,-9,-18)
  blade(brass,-11,-25,-6,-21,-5,-17)
  blade(steel,1,-6,-12,-4,-18,4,-10,2,-15,11,-3,6,-6,10,5,9,10,4)
  blade(silver,4,-6,-9,-2,-15,3,-6,0,-12,7,3,2,-1,6,9,2)
  blade(frost,7,2,13,-1,17,-4,21,1,32,4,30,8,20,6,14,8,10,6,4,10)
  blade(snow,17,-4,21,1,32,4,24,4,18,2,15,4)
  blade(night,28,4,35,3,33,9,29,10,27,8)
  rect(pen,steel,29,4,4,1)
  line(pen,night,17,7,26,9,2)
  blade(night,0,-7,12,-5,17,-6,14,0,9,2,10,0,4,1)
  blade('#f6273d',3,-5,15,-4,13,-1,9,-1)
  line(pen,'#ff613e',-8,-8,13,-3)
  rect(pen,snow,10,-4,3,2)
  blade(snow,-2,-10,11,-8,16,-5,7,-6)
  blade(tint,1,4,9,1,4,5,-3,8)
  glow(pen,11,-3,angry?17:10,'#ff322990')
  rect(pen,'#fffacf',11,-4,2,2)
}
export function moonwolf(pen:Pen,enemy:Enemy,jolt=0,fall=0){
  const clock=enemy.clock
  const angry=!!enemy.awake
  const tint=angry?'#ff6043':'#69ecff'
  const warn=enemy.phase==='warn',strike=enemy.phase==='strike'
  const progress=warn?Math.max(0,1-enemy.time/(enemy.echo?.46:enemy.followUp?.76:angry?.66:.88)):0
  const charge=enemy.attack===0?progress:0
  const howl=enemy.shift?Math.sin(Math.PI*enemy.shift/2):enemy.attack===2?progress:0
  const wind=enemy.attack===1?progress:0
  const jump=strike?Math.sin(Math.PI*enemy.time/(enemy.followUp?.59:enemy.awake?.43:.54)):0
  const land=enemy.phase==='rest'&&enemy.attack===0?Math.max(0,(enemy.time-.61)/.34):0
  const recoil=enemy.phase==='rest'&&enemy.attack!==0?Math.max(0,1-(.96-enemy.time)/.29):0
  const release=enemy.attack===1?recoil:0
  const breath=Math.sin(clock*3.4)+recoil*5
  const shoulder=Math.round((breath*1.5+charge*(enemy.followUp?19:12)+land*9-jump*2-howl*8-wind*4-(enemy.shift?12:0))*(1-fall)+fall*16+jolt*3)
  const reach=Math.round(jump*19+charge*6+land*6+fall*12)
  const blade=(color:string,...vertices:number[])=>shard(pen,color,...vertices)
  if(strike){
    for(let i=0;i<7;i++){
      const t=(i*.137+clock*3.5)%1
      blade(i%2?'#81bad47a':'#abaef576',-17,-39-i*4,-61-58*t,-45-i*4,-33,-44-i*4)
    }
  }
  glow(pen,8,-37,74,angry?'#ff462c52':'#4eb8f22c')
  // Layered glass spines lift in sequence just before the howl.
  for(let i=0;i<6;i++){
    const x=-33+i*9, y=-41+shoulder*.54-i*1.6
    const h=(angry?23:15)+7*Math.sin(i*.7)+Math.sin(clock*5+i)*2+howl*12+wind*7
    const u=x-h*.92+charge*5
    blade(night,x-4,y+5,u-2,y-h,x+6,y-5,x+9,y+4)
    blade(angry?'#9c3951':'#418bbc',x-2,y+3,u,y-h+3,x+4,y-5)
    blade(tint,x,y-7,u,y-h+1,x+5,y-3)
    blade(snow,u,y-h+2,u+4,y-h+4,x+2,y-6)
    if(angry||howl>.35)glow(pen,u,y-h,12,'#ff692e77')
  }
  plume(pen,clock,Math.round(charge*9+jump*4),tint)
  paw(pen,false,false,-15-Math.round(jump*9),Math.round(-jump*18),0)
  paw(pen,true,false,9+Math.round(jump*34-charge*6),Math.round(-jump*15),shoulder)
  blade(night,-41,-26,-40,-39,-27,-50,-8,-51,6,-61+shoulder,28,-53+shoulder,36,-32+shoulder,22,-15+shoulder,3,-20+shoulder,-14,-22,-25,-13,-36,-17)
  blade(shadow,-39,-33,-32,-45,-9,-48,7,-57+shoulder,26,-48+shoulder,26,-27+shoulder,7,-20+shoulder,-14,-28,-24,-16,-33,-19)
  paw(pen,false,true,-33-reach,Math.round(-jump*9),0)
  blade(slate,-41,-30,-39,-40,-27,-48,-14,-45,-9,-36,-16,-24,-27,-18,-21,-26,-36,-22,-32,-30)
  blade(steel,-39,-37,-32,-45,-24,-46,-16,-42,-28,-40,-35,-34)
  blade(frost,-40,-38,-30,-48,-16,-46,-27,-44)
  blade(shadow,-11,-30,-30,-37,-24,-31,-32,-33,-23,-26)
  for(let i=0;i<3;i++){
    const x=-32+i*6
    blade(i===1?steel:slate,x,-42-i,x+8,-38,x+13,-29,x+6,-34,x,-35)
    line(pen,i===1?tint:frost,x,-41,x+6,-38)
  }
  paw(pen,true,true,26+reach-Math.round(wind*7),Math.round(-jump*6-wind*15),shoulder)
  pen.save()
  pen.translate(0,shoulder)
  blade(night,-3,-50,17,-60,32,-42,36,-20,30,-23,29,-12,19,-21,15,-14,8,-24,0,-23,-14,-37)
  blade(slate,5,-46,23,-51,31,-36,32,-25,25,-31,28,-18,16,-27,16,-20,1,-34)
  blade(frost,15,-39,29,-40,31,-29,25,-34,26,-24,19,-31,18,-26)
  for(let row=0;row<6;row++){
    const rootX=22-row*2
    const rootY=-55+row*6
    const reach=[39,56,62,54,46,30][row]
    const crest=rootY-[21,17,9,3,-2,-4][row]+Math.round(3*Math.sin(clock*5-row*.85)+charge*4)
    const end=rootX-reach
    const light=row<2?snow:row<4?silver:steel
    const shade=row<2?frost:row<4?steel:slate
    blade(night,rootX+5,rootY+4,rootX-7,rootY-11,end+18,crest+1,end,crest,end+10,crest+9,end+6,crest+9,end+25,crest+16,rootX-9,rootY+10)
    blade(shade,rootX+3,rootY+2,rootX-7,rootY-9,end+19,crest+3,end+4,crest+2,end+15,crest+10,end+10,crest+10,end+30,crest+14,rootX-7,rootY+8)
    blade(light,rootX-3,rootY-3,rootX-10,rootY-9,end+18,crest+2,end+2,crest+1,end+15,crest+7,end+25,crest+7,end+18,crest+5)
    blade(row<3?slate:shadow,rootX,rootY+4,end+18,crest+8,end+30,crest+13,rootX-5,rootY+5)
    line(pen,row%2?tint:silver,end+2,crest+1,end+13,crest+3)
    line(pen,light,end+12,crest+4,end+20,crest+6)
    const loose=5*Math.sin(clock*6+row*.83)
    blade(shade,end+19,crest+7,end-6,crest+loose,end+13,crest+10)
    line(pen,row<2?snow:tint,end-5,crest+loose,end+10,crest+5)
    if(angry)line(pen,'#ff8755',end+20,crest+8,rootX-6,rootY+3)
  }
  blade(shadow,-7,-34,0,-46,15,-42,19,-30,13,-23,10,-17,4,-25,-10,-27,-3,-29)
  blade(steel,-7,-36,3,-46,12,-44,4,-41,-1,-32,4,-27,-11,-32)
  blade(brass,15,-47,20,-39,17,-29,11,-24,5,-24,-2,-30,6,-26,14,-30,16,-39)
  line(pen,sun,14,-29,8,-26,2)
  blade(tint,8,-39,11,-34,8,-29,5,-34)
  rect(pen,snow,7,-36,2,3)
  glow(pen,8,-34,15+progress*14,tint+'65')
  for(let i=0;i<4;i++){
    const x=-3+i*5,y=-27+Math.sin(i)*3
    rect(pen,brass,x,y,3,3)
    rect(pen,sun,x,y,2,1)
  }
  for(let k=0;k<3;k++){
    const x=-31+k*7,y=-34+shoulder*.45
    blade(angry?'#ff9259':'#65dcff',x,y,x+3,y-3,x+7,y+4,x+5,y+3)
    blade(snow,x+2,y,x+3,y-2,x+5,y+1)
  }
  pen.translate(30+Math.round(jump*6-charge*3-recoil*8-jolt*4-fall*4),-43+Math.round(charge*6+breath-5*howl))
  pen.rotate((-howl*.85-wind*.18+charge*.19+recoil*.26-release*.18)*(1-fall)+.22*fall-.1*jolt)
  mask(pen,Math.round(1+howl*9+wind*5+jump*5+charge*3+recoil*7),tint,angry)
  if(wind>.18||release>0){
    const power=Math.max(wind,release)
    glow(pen,26,17,5+power*14,'#3baeffbe')
    line(pen,'#adf8ff',14,14,18+power*11,16+power*3,1)
  }
  pen.restore()
  if(angry||warn)for(let index=0;index<18;index++){
    const age=(clock*(angry?1.6:1)+index*.173)%1
    const column=26-index*4-age*19
    const row=-40+shoulder-(index%3)*9-age*33
    rect(pen,index%3?tint:snow,column,row,age<.6?3:1,1)
  }
}

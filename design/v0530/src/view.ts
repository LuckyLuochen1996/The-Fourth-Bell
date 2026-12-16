import {prefs} from './preferences'
import {platform} from './bells'
import {paintHero,damageArt,hitGlints} from './damage'
import {phaseArt,castArt,body as phaseBody} from './phaseArt'
import {skyArt} from './skyways'
import {traces} from './contact043'
import {sprite} from './roster'

import {gateArt} from './mechanisms'
import {ensemble,painted,vista,surface} from './chapters'
import {icon} from './grove'
import {detail,inlay,paving,portal,supplies} from './filigree'
import {weather,wakes,moonDust,lunar,shimmer,chamber} from './night'
import {ritesArt,handArt} from './riteArt'
import {labArt} from './rig'
import {titan} from './titans'
import {castExtension} from './combat'
import {sentinel,sample} from './sentinel'
import {arenaTrim,signature,shard} from './signatures'
import {mastery} from './mastery'
import {finaleArt,dragonArt,cinder} from './finaleArt'
import {zenithArt,zenithCreature,orb} from './zenithArt'
import {cloudArt} from './cloudArt'
import {cloudCreature,cloudWake,silkShot} from './foxArt'
import {portArt} from './portArt'
import {tideCreature,tides,brine} from './tideArt'
import {bloomArt} from './bloomArt'
import {solarCreature,solarShot} from './solarArt'
import {valleyArt,valleyCreature,windShot,airEffects} from './valleyArt'
import {auditorium,director,rigArt,puppetArt,stageWave,stageDoor,drawCues} from './theatreArt'
import {moonBack} from './moon'
import {magicArt,statusArt,clashArt} from './dragon'
import {colors} from './patrol'
import {bossFlare} from './awakeningArt'
import {landscape} from './horizons'
import {structures} from './weathering'
import {landingTrace} from './footfall'
import {gallery,trailArt,arrival} from './trailArt'
import {hearth,impactArt} from './smithArt'
import {treasures,flights} from './treasureArt'
import {finds,acquisition,burning} from './relics'
import {dissolve,contact} from './remnants'
import {prepareFlames} from './combustion'
import {lights,fade} from './lantern'
import {lastBreath} from './actors'
import {environment} from './elements'
import {distantMotion,fern,surfaceMotion} from './district'
import {brassSweep,embers,foundry} from './belfry'
import {crescent,bladeMask} from './strikes'
import {canvas,glow,ink,line,poly,mint,gold,rect,sign,skyline,streetArt,towerBlock,wire,masonry,seed,type Pen} from './art'
import {creature,ranger} from './actors'
import {firingHeight} from './targeting'
import {barricade,depot} from './wood'
import {obstacle} from './terrain'
import {exitPoint,type MapData} from './maps'
import {coolant,machineRoom,passage,wolfBreath,wave,missile,slipstream} from './fx'
import type {Run} from './run'

function titleLayer(){
  const pen=canvas()
  towerBlock(pen,2,128,75,'#ea7c50')
  towerBlock(pen,548,82,94,'#ee774f')
  towerBlock(pen,600,17,60,'#e35947')
  wire(pen,230,-15,618,29,64)
  wire(pen,290,-16,618,46,38)
  wire(pen,440,-6,611,42,38)
  wire(pen,298,212,590,159,58)
  sign(pen,541,73,'汐灯街','#ff7856')
  for(let index=0;index<17;index++){
    const x=418+index*11
    const y=221+Math.sin(index*.3)*8
    rect(pen,ink,x,y,3,68)
    line(pen,'#0d2435',x,y,x+11,221+Math.sin((index+1)*.3)*8,3)
  }
  line(pen,ink,526,286,591,183,5)
  for(let col=594;col<=644;col+=13)rect(pen,ink,col,173,4,120)
  rect(pen,ink,587,183,60,5)
  masonry(pen,{left:316,right:640,top:275,ledge:false})
  for(let index=0;index<6;index++){
    rect(pen,'#071629',312+index*4,280+index*9,14,7)
    line(pen,'#255568',317+index*4,286+index*9,329+index*4,289+index*9)
  }
  rect(pen,'#27283b',563,245,77,30)
  for(let col=563;col<639;col+=17)line(pen,'#c77041',col+3,260,col+10,247,6)
  for(let i=0;i<7;i++){
    fern(pen,319+i*4,274,13+(i*17%29),i%2?1:-1,i%3===0)
    fern(pen,596+i*6,273,19+(i*9%26),-1,i%4===0)
  }
  glow(pen,561,133,93,'#ff431827')
  return pen.canvas
}
function rainfall(pen:Pen,run:Run,time:number,camera:number){
  for(const block of run.map.blocks){
    if(block.left>camera+640||block.right<camera)continue
    for(let index=0;index<Math.ceil((block.right-block.left)/32);index++){
      const phase=time*1.7+index*3.37+block.left*.73
      const age=phase%1
      if(age>.34)continue
      const column=block.left+((index*53+Math.floor(phase)*113)%(block.right-block.left))
      const rise=age*(.34-age)*86
      for(const side of [-1,1])rect(pen,block.ledge?'#cafff1a3':'#dadcefa6',column+age*side*9,block.top-rise-1,1,1)
    }
  }
}
function floorShade(p:CanvasRenderingContext2D,x:number,y:number,w:number,opacity:number){
  p.save();p.translate(x,y);p.scale(w,Math.min(4,w*.18));p.globalAlpha*=opacity
  for(const radius of [1,.72,.42]){
    p.fillStyle='#03071577';p.beginPath();p.ellipse(0,0,radius,radius,0,0,Math.PI*2);p.fill()
  }
  p.restore()
}
export class View {
  sky:HTMLCanvasElement
  layer:HTMLCanvasElement
  title=titleLayer()
  private fine=true
  current?:MapData
  private stageLayers=new Map<number,HTMLCanvasElement>()
  private scenery=new WeakMap<MapData,HTMLCanvasElement>()
  private skyArea:Run['area']='street'
  private rainStrokes=canvas(6*24,17)
  drops:{x:number,y:number,depth:number}[]
  constructor(public pen:Pen){
    this.sky=skyline('street')
    this.layer=this.title
    // Quantize stroke shape only. Depth, parallax and speed remain continuous.
    for(let i=0;i<24;i++){
      const depth=(i+.5)/24
      const x=i*6+4.5
      line(this.rainStrokes,depth>.7?'#bef5ff63':'#77bccd47',x,.5,x-1-depth*2,3.5+depth*11)
    }
    const rand=seed(10)
    this.drops=Array.from({length:240},()=>({x:rand()*660,y:rand()*395,depth:rand()}))
  }
  private hurtLayer=canvas(320,320)
  lite=false
  render(run:Run,time:number){
    const pen=this.pen
    sample(run)
    const home=run.mode==='title'
    prepareFlames()
    const camera=home?0:Math.round(run.camera)
    if(this.fine!==detail.on){this.current=undefined;this.scenery=new WeakMap();this.fine=detail.on}
    if(this.current!==run.map){
      this.current=run.map
      if(this.skyArea!==run.area){
        this.skyArea=run.area
        this.sky=skyline(run.area)
      }
      const key=run.inSideRoom?run.map:run.baseMap
      const stored=this.scenery.get(key)
      if(run.journey||run.valley)this.layer=this.title
      else if(run.theatre&&painted(run))this.layer=this.title
      else if(run.theatre){
        const layer=this.stageLayers.get(key.width)??auditorium(key.width)
        this.stageLayers.set(key.width,layer);this.layer=layer
      }
      else if(stored)this.layer=stored
      else{
        this.layer=run.inDetour?gallery(run.area,key):run.inBelfry?foundry():run.inVault?machineRoom():streetArt(run.area,key.blocks,key.width,key.spikes)
        if(run.inSideRoom){
          chamber(this.layer,run)
          if(detail.on){
           const hi=canvas(key.width*2,720);hi.scale(2,2);hi.drawImage(this.layer,0,0)
           inlay(hi,run);this.layer=hi.canvas
          }
        }
        this.scenery.set(key,this.layer)
      }
    }
    pen.save()
    pen.fillStyle=ink;pen.fillRect(0,0,640,360)
    if(home||!(run.valley||run.theatre||run.journey)||!painted(run))pen.drawImage(this.sky,-Math.floor(camera*.25),0)
    if(!home&&!run.journey)lunar(pen,run)
    if(!this.lite&&!home&&!run.valley&&!run.theatre&&!run.inSideRoom&&!run.journey)distantMotion(pen,run.area,time,camera)
    if(!prefs.calm&&(run.shake>0||run.lab.stop>0)&&!home)pen.translate(Math.round(Math.cos(time*103)*2),Math.round(Math.sin(time*79)*2))
    pen.translate(-camera,0)
    if(home){
      platform(pen,time,run.stats.defeated)
      pen.drawImage(this.title,0,0)
      hearth(pen,583,275,time)
      glow(pen,425,216,110,'#7fffee38')
      pen.save();pen.translate(428,275);pen.scale(2.65,2.65);sentinel(pen,{...run.player,flaming:false,x:0,y:0,melee:true,swing:0,cut:0,draw:0,kick:0,stagger:0,angle:.2,vx:0,vy:0,roll:0,reload:0,immune:0,floor:true,face:1},time);pen.restore()
      for(let index=0;index<20;index++){
        const x=356+(index*71%160),y=276+(index*17%12)
        rect(pen,index%2?'#67f5ed62':'#ffb47873',x+Math.sin(time*2+index)*6,y,3+index%9,1)
      }
      for(let index=0;index<6;index++){
        const x=(time*11+index*13)%710-45,y=110+Math.sin(index*12)*15
        const wing=Math.sin(time*4+index)*2
        line(pen,ink,x-4,y+wing,x,y+1);line(pen,ink,x+4,y+wing,x,y+1)
      }
    }else{
      if(run.valley?.id===10)finaleArt(pen,run,this.lite)
      else if(run.valley?.id===9)zenithArt(pen,run,this.lite)
      else if(run.valley?.id===8)cloudArt(pen,run,this.lite)
      else if(run.valley?.id===7)portArt(pen,run,this.lite)
      else if(run.valley?.id===6)bloomArt(pen,run,this.lite)
      else if(run.valley)valleyArt(pen,run,this.lite)
      else if(run.journey)landscape(pen,run,time,camera)
      else if(run.theatre&&painted(run)){
        vista(pen,run);for(const b of run.map.blocks)surface(pen,run,b)
      }else pen.drawImage(this.layer,0,0,this.layer.width*(360/this.layer.height),360)
      if(!run.inSideRoom&&run.map!==run.baseMap){
        for(let i=run.baseMap.blocks.length;i<run.map.blocks.length;i++){
          const block=run.map.blocks[i]
          if(block.right>=camera&&block.left<=camera+640){if(detail.on)paving(pen,[block],run.area);else masonry(pen,block)}
        }
      }
      if(run.theatre)rigArt(pen,run,this.lite)
      skyArt(pen,run)
      arenaTrim(pen,run)
      if(!run.valley&&!run.theatre&&!run.journey)structures(pen,run)
      if(!run.valley&&!run.theatre&&!run.journey)trailArt(pen,run)
      if(run.inVault)coolant(pen,time)
      if(!run.valley&&!run.theatre&&!run.inSideRoom&&!run.journey)surfaceMotion(pen,run.area,time,camera,run.map.blocks)
      if(run.inBelfry)embers(pen,time)
      if(!painted(run)&&(run.inSideRoom||run.hatchOpen))passage(pen,run.inSideRoom,time,run.hatchX,run.inVault)
      const exit=exitPoint(run.map)
      if(painted(run)&&!run.journey&&!run.valley?.arena&&!run.valley?.side&&!run.theatre?.arena&&Math.abs(exit.x-camera-320)<395)gateArt(pen,run,exit.x,exit.y,run.ready)
      else if(run.theatre&&!run.theatre.arena&&exit.x-camera<700)stageDoor(pen,exit.x,exit.y,time)
      else if(!run.valley?.arena&&!run.valley?.side&&!run.theatre&&run.area!=='tower'&&Math.abs(exit.x-camera-320)<378){
        const color=run.ready?mint:'#ff964e'
        rect(pen,ink,exit.x-23,exit.y-68,46,68)
        rect(pen,'#22384b',exit.x-19,exit.y-64,38,64)
        if(run.ready){
          rect(pen,'#0d2732',exit.x-17,exit.y-61,34,61)
          for(const side of [-1,1])rect(pen,mint,exit.x+side*17,exit.y-62,2,62)
          glow(pen,exit.x,exit.y-4,51,'#64edbd85')
          const shift=Math.round(Math.sin(time*4)*2)
          for(let index=0;index<2;index++){
            const x=exit.x-10+shift+index*10
            line(pen,mint,x,exit.y-31,x+7,exit.y-24,3)
            line(pen,mint,x+7,exit.y-24,x,exit.y-17,3)
          }
        }else{
          for(let index=0;index<6;index++)rect(pen,'#0c1d31',exit.x-16,exit.y-55+index*9,32,8)
        }
        rect(pen,color,exit.x-21,exit.y-67,42,3)
        glow(pen,exit.x,exit.y-63,50,color+'55')
        if(detail.on)portal(pen,exit.x,exit.y)
      }
      if(run.map.relay&&Math.abs(run.map.relay[0]-camera-320)<362){
        const [x,y]=run.map.relay
        const color=run.relayTaken?'#589998':'#f3b0ff'
        rect(pen,ink,x-9,y-24,18,24)
        rect(pen,'#463355',x-7,y-22,14,20)
        rect(pen,color,x-5,y-20,10,5)
        rect(pen,ink,x-4,y-10,8,6)
        line(pen,color,x,y-24,x,y-33,2)
        glow(pen,x,y-27,26,run.relayTaken?'#4ddcc63a':'#d357ffc4')
        if(!run.relayTaken){
          for(let pulse=0;pulse<2;pulse++){
            const cycle=(time*1.3+pulse*.5)%1
            pen.globalAlpha=1-cycle
            pen.beginPath();pen.arc(x,y-33,5+cycle*13,-2.73,-.41)
            pen.strokeStyle=color;pen.lineWidth=2;pen.stroke()
          }
          pen.globalAlpha=1;pen.lineWidth=1
        }
      }
      for(const [left,bottom,height,reward] of run.map.boards){
        if(reward==='shield'&&left+56>=camera&&left<camera+664)depot(pen,left,bottom,height)
      }
      if(!run.valley&&!run.theatre)treasures(pen,run)
      finds(pen,run)
      const token=run.token
      if(token&&Math.abs(token.x-camera-320)<350){
        const x=token.x,y=token.y-19+Math.sin(time*3)*2,c=colors[run.patrol]
        glow(pen,x,y,22,c+'77')
        poly(pen,ink,[x,y-12,x+8,y,x,y+12,x-8,y])
        poly(pen,c,[x,y-10,x+6,y,x,y+10,x-6,y])
        poly(pen,ink,[x,y-6,x+3,y,x,y+6,x-3,y])
        rect(pen,'#fffbd2',x-1,y-2,2,4)
      }
      for(const box of run.loot){
        if(box.taken||box.x<camera-24||box.x>camera+664)continue
        const y=box.y-12+Math.sin(time*4)*1.5
        
        for(let k=0;k<4;k++){
          const f=(run.time*1.25+k*.25)%1
          const x=box.x+Math.sin(6*f+2*k)*9
          rect(pen,box.shield?'#7bfbff':'#ffde8e',x,y-5-12*f,1,2)
        }
        if(!box.shield&&detail.on){
          // Three loose rounds are the ordinary reserve pickup.
          for(let i=-1;i<=1;i++){
            pen.save();pen.translate(box.x+5*i,y+3+Math.abs(i)*2);pen.rotate(i*.17)
            rect(pen,'#251c2a',-2.5,-8,5,13);rect(pen,'#c07936',-2,-5,4,8)
            rect(pen,'#ffed97',-1,-5,1,8);rect(pen,'#ffda76',-2,3,4,1.5)
            poly(pen,'#ffc477',[-2,-5,0,-10,2,-5]);pen.restore()
          }
          continue
        }
        if(box.shield&&detail.on){glow(pen,box.x,y,23,'#5ac7ff8a');icon(pen,'guard',box.x,y,21);continue}
        if(box.shield){
          glow(pen,box.x,y,27,'#46eaffbc')
          for(const side of [-1,1]){
            line(pen,'#e5ffff',box.x,y-9,box.x+side*8,y-6,2)
            line(pen,'#abffff',box.x+side*8,y-6,box.x+side*6,y+4,2)
            line(pen,'#63dcff',box.x+side*6,y+4,box.x,y+9,2)
          }
          rect(pen,'#d2ffff',box.x-1,y-5,2,8)
          rect(pen,'#d2ffff',box.x-4,y-2,8,2)
          continue
        }
        glow(pen,box.x,y,19,'#ffc45970')
        if(detail.on){supplies(pen,box.x,y);continue}
        rect(pen,ink,box.x-9,y-7,18,14)
        rect(pen,gold,box.x-8,y-6,16,12)
        rect(pen,'#644239',box.x-7,y-4,14,9)
        for(let col=-4;col<=4;col+=4)rect(pen,gold,box.x+col-1,y-3,2,6)
      }
      if(!this.lite&&!run.valley&&!run.theatre&&!run.inSideRoom&&!run.journey&&run.area!=='drain')rainfall(pen,run,time,camera)
      for(const piece of run.chips){
        pen.save()
        pen.translate(Math.round(piece.x),Math.round(piece.y))
        pen.rotate((piece.max-piece.life)*piece.spin)
        pen.globalAlpha=Math.min(1,piece.life*5)
        rect(pen,piece.color,-4,-1,8,3)
        rect(pen,'#ffe49c',-3,-1,6,1)
        pen.restore()
      }
      dissolve(pen,run)
      if(!run.journey&&run.area==='tower'){
        for(let index=0;index<42;index++){
          const phase=(time*.25+index*.137)%1
          const column=(index*91+phase*52)%640
          rect(pen,index%3?'#ff95567d':'#ffe1a7a6',column,272-phase*161,1+index%2,1)
        }
      }
      if(!run.valley&&!run.theatre&&!run.journey)lights(pen,run,time)
      if(!run.journey)weather(pen,run);environment(pen,run)
      if(run.valley?.id===8)cloudWake(pen,run)
      if(run.valley?.id===7)tides(pen,run)
      if(run.valley?.arena&&run.valley.id===5)airEffects(pen,run,this.lite)
      ritesArt(pen,run);moonBack(pen,run)
      if(!run.valley)magicArt(pen,run,this.lite)
      for(const enemy of run.enemies){
        if(enemy.x<camera-80||enemy.x>camera+720)continue
        if(enemy.kind!=='eye'&&enemy.kind!=='owl'){
          const ground=run.surfaces.find(b=>enemy.x>=b.left&&enemy.x<=b.right&&b.top>=enemy.y-2&&b.top<enemy.y+26)
          if(ground)floorShade(pen,enemy.x,ground.top+1,enemy.kind==='wolf'?44:enemy.kind==='mantis'?18:12,1-Math.max(0,ground.top-enemy.y)/26)
        }
        if(enemy.kind==='wolf'){
          if(enemy.eclipseAt!==undefined){
            const t=(run.time-enemy.eclipseAt)/.76
            if(t>=0&&t<1){
              pen.save();pen.globalAlpha=(1-t)**1.4
              for(let i=0;i<22;i++){
                const a=i*2.4,r=(26+Math.sqrt(t)*(34+i%4*12))
                const x=enemy.x+r*Math.cos(a),y=enemy.y-41+r*.63*Math.sin(a)-t*27
                line(pen,i%3?'#fa633b':'#ffed99',x,y,x+Math.sin(a)*7,y-5*Math.cos(a),2)
              }
              pen.restore()
            }
          }
          if(!run.valley&&!run.theatre){if(!run.journey)moonDust(pen,enemy);bossFlare(pen,enemy)}
          if(!run.valley&&!run.theatre&&!enemy.form&&(!labArt.on||enemy.attack===0))wolfBreath(pen,enemy)
        }
        if(!run.valley&&!run.theatre&&enemy.kind==='mantis')brassSweep(pen,enemy)
        if(run.theatre&&painted(run)&&enemy.kind==='wolf')director(pen,enemy,true)
        if(run.theatre&&enemy.kind==='sentry'&&(enemy.phase==='strike'||enemy.phase==='warn')&&painted(run)){
          const {x,y}=enemy.target,dt=enemy.phase==='strike'?0:enemy.time
          const h=y-112*Math.min(1,dt/.32)**.8
          line(pen,'#ffdc8c',enemy.x,enemy.y-(enemy.summon?28:26),x,h-28)
          line(pen,'#efb869',x,0,x,h-27,1.5)
          sprite(pen,36,x,h,52,36,0,1)
        }
        if(run.chapter===7&&enemy.awake&&enemy.attack===2&&enemy.phase==='warn'){
          pen.save();pen.globalAlpha=.56;ensemble(pen,run,{...enemy,x:640-enemy.x,face:-enemy.face});pen.restore()
        }
        const k=enemy.recoil,t=k?(run.time-k.at)/.145:2
        pen.save()
        if(k&&t>=0&&t<1){
          const kick=Math.sin(Math.PI*Math.sqrt(t))*(1-t)*(enemy.kind==='wolf'?.52:1)
          pen.translate(k.side*kick*(k.breaks?6:4),-kick*(k.breaks?3:1))
        }
        run.lab.pose(pen,run,enemy)
        phaseBody(pen,run,enemy,pen=>{
        if(ensemble(pen,run,enemy)){}
        else if(labArt.on&&enemy.kind==='wolf'&&(run.valley?.id===10||!run.valley&&!enemy.form&&!run.theatre))titan(pen,run,enemy)
        else if(run.valley?.id===10)dragonArt(pen,enemy)
        else if(run.valley?.id===9)zenithCreature(pen,enemy)
        else if(run.valley?.id===8)cloudCreature(pen,enemy)
        else if(run.valley?.id===7)tideCreature(pen,enemy)
        else if(run.valley?.id===6)solarCreature(pen,enemy)
        else if(run.valley)valleyCreature(pen,enemy)
        else if(run.theatre)puppetArt(pen,enemy)
        else creature(pen,enemy,run.time)
        })
        pen.restore()
        phaseArt(pen,run,enemy)
        if(enemy.kind==='wolf'&&!(labArt.on&&((!run.valley&&!run.theatre&&!enemy.form)||(run.valley?.id===10&&enemy.attack===2))))signature(pen,run,enemy,this.lite)
        if(enemy.openedAt!==undefined){
          const k=(run.time-enemy.openedAt)/.26
          if(k>=0&&k<1){
            const y=enemy.y-(enemy.kind==='wolf'?31:enemy.kind==='mantis'?26:16)
            const r=8+Math.sqrt(k)*19
            pen.save();pen.globalAlpha=(1-k)**1.5
            for(const s of [-1,1]){
              line(pen,s<0?'#ffbf59':'#6ffff2',enemy.x-r,y-s*r*.64,enemy.x+r,y+s*r*.64,3)
              line(pen,'#fffee9',enemy.x-r,y-s*r*.64,enemy.x+r,y+s*r*.64)
            }
            pen.restore()
          }
        }
        if(enemy.burn)burning(pen,enemy,run.time)
        if(enemy.impact)contact(pen,enemy,run.time-enemy.impact.at)
      }
      if(run.valley)magicArt(pen,run,this.lite)
      if(run.theatre)drawCues(pen,run,this.lite)
      impactArt(pen,run)
      hitGlints(pen,run)
      statusArt(pen,run)
      clashArt(pen,run,this.lite)
      ritesArt(pen,run,true)
      if(run.pulse)wave(pen,run)
      shimmer(pen,run)
      const actor=run.player
      mastery(pen,run,this.lite)
      arrival(pen,run)
      if(run.mode==='play')acquisition(pen,run)
      if(run.mode==='dying'||run.mode==='waking')paintHero(pen,this.hurtLayer,run,p=>labArt.on&&!run.fell?sentinel(p,{...actor,face:run.mode==='waking'?actor.face:run.fallFace},time,false,run.mode==='waking'?(1-run.stage)*1.45:run.stage):lastBreath(p,run))
      else{
        if(actor.floor){
          floorShade(pen,actor.x,actor.y,14+actor.landing*24,1)
          if(!run.valley&&!run.inSideRoom){
            const ground=run.map.blocks.find(b=>!b.ledge&&b.top===actor.y&&actor.x>=b.left&&actor.x<=b.right)
            if(ground){
              pen.save()
              pen.beginPath();pen.rect(ground.left,ground.top+8,ground.right-ground.left,38);pen.clip()
              for(let i=0;i<13;i++){
                const shift=Math.sin(i*1.3+time*4)*3
                const x=actor.x+shift-(i*17%9)
                rect(pen,i<5?'#4a94ac47':i<9?'#ff784345':'#6eefe94d',x,actor.y+9+2*i,5+i%8,1)
                if(actor.swing)rect(pen,'#70ffe350',x+actor.face*(17+i*2),actor.y+9+2*i,8-i%5,1)
              }
              pen.restore()
            }
            if(actor.vx&&!actor.crouch){
              const direction=Math.sign(actor.vx)
              for(let i=0;i<7;i++){
                const t=(time*3.8+i*.219)%1
                const x=actor.x-direction*(5+t*29)
                const y=actor.y-2-4*t*(1-t)*(i%4+3)
                rect(pen,'#8ed8ef9a',x,y,1+i%2,1)
              }
            }
          }
        }
        landingTrace(pen,run)
        if(actor.boost>0){
          const spread=1-actor.boost/.22
          pen.globalAlpha=1-spread
          for(const side of [-1,1]){
            for(let row=0;row<3;row++){
              const x=actor.x+side*(4+spread*13+row*4),y=actor.y+spread*22+row*3
              line(pen,mint,x,y,x+side*(13-row*3),y-5,2)
            }
          }
          pen.globalAlpha=1
        }
        if(run.shield){
          glow(pen,actor.x,actor.y-18,31,'#60ffff50')
          pen.strokeStyle='#9cfcff9f';pen.beginPath();pen.arc(actor.x,actor.y-18,23,0,Math.PI*2);pen.stroke()
        }
        if(run.charged)glow(pen,actor.x,actor.y-16,31,'#ffd07473')
        run.lab.trail(pen,run)
        if(actor.roll)slipstream(pen,actor)
        if(actor.roll)for(let index=1;index<=3;index++){
          pen.globalAlpha=.34/index
          labArt.on?sentinel(pen,{...actor,x:actor.x-actor.face*index*9},time):ranger(pen,{...actor,x:actor.x-actor.face*index*9},time)
          pen.globalAlpha=1
        }
        const from={x:actor.x,y:actor.y-firingHeight(actor)}
        const to={x:actor.x+Math.cos(actor.angle)*42,y:from.y+Math.sin(actor.angle)*42}
        const blocked=actor.kick>0&&!!obstacle(run.surfaces,from,to)
        pen.save()
        const parry=(run.time-run.parryAt)/.13
        if(parry>=0&&parry<1){
          const x=actor.x+actor.face*21,y=actor.y-21
          pen.translate(-actor.face*Math.sin(parry*Math.PI)*3,0)
          for(const d of [-1,1])line(pen,'#acffff',x,y+d*parry*17,x+actor.face*5,y+d*(parry*17+8*(1-parry)),2)
        }
        if(actor.melee&&!actor.roll){
          pen.save()
          bladeMask(pen,run)
          crescent(pen,run);handArt(pen,run)
          paintHero(pen,this.hurtLayer,run,p=>labArt.on?sentinel(p,actor,time,false,0,run.lab.cast?castExtension(run.lab.cast.i,run.lab.cast.f):undefined):ranger(p,actor,time))
          pen.restore()
        }else paintHero(pen,this.hurtLayer,run,p=>labArt.on?sentinel(p,actor,time,blocked):ranger(p,actor,time,1,false,blocked))
        pen.restore()
      }
      run.lab.paint(pen,run)
      for(const board of run.planks)if(board.right+18>=camera&&board.left<camera+646){
        pen.save()
        if(actor.x>board.left-6&&actor.x<board.right+6&&actor.y>board.top&&actor.y-28<board.bottom)pen.globalAlpha=.46
        barricade(pen,board)
        pen.restore()
      }
      for(const spark of run.sparks){
        pen.globalAlpha=spark.life/spark.max*(Math.abs(spark.x-actor.x)<15&&Math.abs(spark.y-actor.y+19)<18?.34:1)
        if(spark.crest)shard(pen,spark)
        else if(spark.element){
          const {x,y,vx,vy}=spark
          const ice=spark.color==='#a1f6ff'
          if(ice){
            const t=1-spark.life/spark.max
            const a=t*5+vx*.07
            const u=(4-t*3)*Math.cos(a),v=(4-t*3)*Math.sin(a)
            poly(pen,'#a0eaff',[x-u,y-v,x-v*.52,y+u*.52,x+u,y+v,x+v*.52,y-u*.52])
            if(t<.4)line(pen,'#ffffff',x-u,y-v,x+u,y+v)
            poly(pen,'#67aaff',[x-vx*.08,y-vy*.08,x+2,y-2,x+vx*.04,y+vy*.04,x-2,y+2])
            line(pen,'#ecffff',x,y,x-vx*.06,y-vy*.06)
          }else{
            line(pen,'#ff6541',x,y,x-vx*.08,y-vy*.08,2)
            rect(pen,'#ffe687',x-1,y-1,2,2)
          }
        }else rect(pen,spark.color,spark.x,spark.y,2,2)
      }
      pen.globalAlpha=1
      flights(pen,run)
      // Keep hostile cores legible over loot flights and sparks.
      for(const hostile of [false,true])for(const shot of run.bullets){
        if(shot.hostile!==hostile||shot.x<camera-52||shot.x>camera+692)continue
        if(hostile){
          glow(pen,shot.x,shot.y,shot.radius+7,'#080e22df')
          if(run.chapter>=7){
            pen.beginPath();pen.arc(shot.x,shot.y,shot.radius+1.3,0,Math.PI*2)
            pen.strokeStyle='#15142fde';pen.lineWidth=2.6;pen.stroke()
          }
        }
        if(!hostile&&run.forge.gun>=30){
          const d=Math.sign(shot.vx)
          rect(pen,'#ff602ca8',shot.x-9*d,shot.y-1,8*d,3)
          rect(pen,'#ffda67',shot.x-5*d,shot.y-2,4*d,2)
        }
        wakes(pen,shot,run.time)
        if(shot.light){
          pen.save();pen.translate(shot.x,shot.y);pen.scale(.76,.76);pen.translate(-shot.x,-shot.y)
        }
        if(shot.pattern)castArt(pen,shot,run.time)
        else if(run.theatre&&hostile&&shot.style==='silk'){
          line(pen,'#5d182e',shot.x,shot.y,shot.x-shot.vx*.12,shot.y-shot.vy*.12,5)
          line(pen,'#ffb785',shot.x,shot.y,shot.x-shot.vx*.12,shot.y-shot.vy*.12,2)
          rect(pen,'#ffefe2',shot.x-3,shot.y-3,6,6)
        }
        else if(run.valley?.id===10&&hostile)cinder(pen,shot,time)
        else if(run.valley?.id===9&&hostile)orb(pen,shot,time)
        else if(run.valley?.id===8&&hostile)silkShot(pen,shot,time)
        else if(run.valley?.id===7&&hostile)brine(pen,shot)
        else if(run.valley?.id===6&&hostile)solarShot(pen,shot,time)
        else if(run.valley&&hostile&&(shot.style==='blade'||shot.style==='feather'))windShot(pen,shot,time)
        else if(run.theatre&&shot.style==='quake')stageWave(pen,shot,time)
        else missile(pen,shot)
        if(shot.light)pen.restore()
      }
      traces(pen,run)
    }
    pen.restore()
    if(home||(!run.valley&&!run.theatre&&!run.journey&&!run.inSideRoom&&run.area!=='drain')){
      for(const drop of this.drops){
        if(this.lite&&drop.depth<.68)continue
        const speed=drop.depth*120+120
        const x=((drop.x-time*speed*.2-camera*.45)%660+660)%660
        const y=(drop.y+time*speed)%395-20
        // Fade foreground streaks over the silhouette and boots, without a visible halo.
        const dx=x+camera-run.player.x,dy=y+7-run.player.y+17
        const dist=dx*dx/1024+dy*dy/1600
        if(!home&&dist<1)pen.globalAlpha=.12+.88*dist
        pen.drawImage(this.rainStrokes.canvas,6*Math.floor(drop.depth*24),0,6,17,Math.floor(x)-4,Math.floor(y),6,17)
        if(!home&&dist<1)pen.globalAlpha=1
      }
    }
    if(!home&&prefs.numbers)damageArt(pen,run,this.lite||prefs.calm)
    fade(pen,run)
  }
}



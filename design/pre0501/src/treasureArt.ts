import {icon} from './grove'
import {detail} from './filigree'
import type {Run} from './run'
import {caches,type District} from './satchel'
import {canvas,glow,ink,line,poly,rect,seed,text,type Pen} from './pixels'

const forms={
  street:[
    '......333......',
    '.....32.33.....',
    '.....2...2.....',
    '....3333333....',
    '..23222422232..',
    '.3223333333223.',
    '...1.11111.1...',
    '...2.1.31..2...',
    '...2..232..2...',
    '...2.23432.2...',
    '...2.34443.2...',
    '...1.23332.1...',
    '..33322222333..',
    '...122232221...',
    '......121......'],
  roof:[
    '.......4.......',
    '..........33334',
    '4.......233332.',
    '33.....2332..1.',
    '.332..1332333..',
    '.3232.232332...',
    '..3223432..1...',
    '...21343113....',
    '..33.232.2.....',
    '....2331.......',
    '...231.........',
    '..231...3......',
    '.23............',
    '.2...2.........',
    '1..............'],
  drain:[
    '...............',
    '......33332....',
    '....34443332...',
    '...3432112332..',
    '..342.3332.22..',
    '..32.341.32.31.',
    '.232.32.232.21.',
    '.132.13332.231.',
    '..132.....2321.',
    '..12333333321..',
    '.14321122211...',
    '.332133221.....',
    '232.221........',
    '3211...........',
    '1..............']
}
function glyph(p:Pen,id:District,x:number,y:number,known=true){
  if(known&&detail.on){icon(p,id,x,y,19);return}
  const palette=['','#264156',id==='street'?'#c5653e':id==='roof'?'#685baf':'#168792',caches[id].color,'#ffffdc']
  const rows=forms[id]
  for(const outline of [true,false])for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    const v=rows[j][i]
    if(v==='.')continue
    if(outline)rect(p,ink,x+i-8,y+j-8,3,3)
    else rect(p,known?palette[Number(v)]:Number(v)>2?'#385468':'#1d3549',x+i-7,y+j-7,1,1)
  }
}
function star(p:Pen,x:number,y:number,n:number,c:string){
  rect(p,c,x-n,y,n*2+1,1);rect(p,c,x,y-n,1,n*2+1)
  rect(p,'#fffbe1',x,y,1,1)
}
export function plate(id:District,known:boolean){
  const p=canvas(152,70),rand=seed(451+id.length),c=known?caches[id].color:'#547789'
  rect(p,'#081729',0,0,152,70)
  glow(p,76,35,70,c+'54')
  for(let i=0;i<74;i++){
    const x=rand()*152,y=rand()*70
    rect(p,c+'57',x,y,1,1)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<16;i++){
      const x=76+sign*(29+3*i)
      const y=44+rand()*18
      if(id==='street'){
        rect(p,'#0b1c2d',x,y-11,5,40)
        rect(p,c+'78',x+1,y-8,1,rand()*3)
      }else if(id==='roof'){
        rect(p,'#0a1728',x,48+Math.sin(i/7)*9,3,25)
        if(i%6===0)rect(p,'#0b1c2d',x,36+i,2,22)
        rect(p,c+'68',x,36+i,3,1)
      }else{
        rect(p,'#0a1929',x,y,4,30)
        rect(p,c+'69',x,y,3,1)
      }
    }
    line(p,c+'99',76,6,76+sign*29,35)
    line(p,c+'99',76,64,76+sign*29,35)
    line(p,c+'44',76+sign*34,35,76+sign*64,35)
    star(p,76+sign*37,35,2,c)
    rect(p,c,76+sign*29-1,34,3,3)
  }
  poly(p,'#08172bbb',[76,9,102,35,76,61,50,35])
  if(known)glow(p,76,35,23,c+'77')
  p.scale(2,2);glyph(p,id,38,17,known)
  return p.canvas
}
function chest(p:Pen,x:number,y:number,t:number,open:boolean,age:number){
  if(detail.on){
    const q=open?Math.max(0,1-age/.44):0
    glow(p,x,y-13,30+q*14,open?'#82ffe85a':'#ffd16598')
    icon(p,open?'open':'chest',x,y,34,30,0,.5,1)
    if(q)for(let i=0;i<8;i++)star(p,x+Math.cos(i*5)*22*(1-q),y-17-(1-q)*(30+i%4*8),1+q*2,'#fff6b0')
    return
  }
  const k=open?Math.min(1,age/.27):0
  const a=k*k*(3-2*k)*Math.PI*.76
  const h=Math.round(7*Math.cos(a)),rim=-11-Math.round(Math.sin(a)*9)
  const metal=open?'#637c8c':'#ffd580'
  p.save()
  p.translate(x,y)
  if(!open)glow(p,0,-10,25,'#ffbc583d')
  rect(p,ink,-16,-13,32,13)
  rect(p,'#753e35',-14,-10,28,8)
  rect(p,'#bb623c',-13,-9,26,3)
  rect(p,'#472639',-13,-6,26,1)
  for(const x of [-12,9]){
    rect(p,'#162c40',x-1,-11,5,10)
    rect(p,metal,x,-10,3,8)
    rect(p,'#8a4d38',x+1,-5,2,3)
  }
  rect(p,ink,-16,rim-Math.max(h,0)-1,32,Math.abs(h)+3)
  rect(p,k>.68?'#333d53':'#8e4736',-14,rim-Math.max(h,0),28,Math.abs(h)+1)
  rect(p,metal,-14,rim-h,28,2)
  for(const x of [-12,9])rect(p,metal,x,rim-Math.max(h,0),3,Math.abs(h)+1)
  if(open){
    rect(p,ink,-14,-13,28,4)
    rect(p,'#7b8997',-15,-10,30,1)
    if(age<.67){
      p.globalAlpha=Math.sin(age/.67*Math.PI)
      poly(p,'#ffcf6366',[-12,-10,-19,-36,19,-36,12,-10])
      glow(p,0,-16,35,'#ffb750cc')
      rect(p,'#fff8c4',-13,-13,26,3)
    }
  }else{
    rect(p,'#ffe198',-15,-12,30,1)
    rect(p,ink,-5,-15,10,9)
    rect(p,'#d18539',-4,-14,8,7)
    rect(p,'#fff5bd',-3,-14,6,2)
    rect(p,ink,-1,-12,2,4)
    const sweep=(t%3.3)*40
    if(sweep<26)star(p,sweep-13,-18,2,'#fff1b1')
  }
  p.restore()
}
export function treasures(p:Pen,g:Run){
  if(g.inSideRoom||g.area==='tower')return
  const id=g.area,{box,relic:[x,y],color}=caches[id],t=g.time,b=g.bag
  if(!b.opened&&Math.abs(box[0]-g.camera-320)<360){
    const u=box[0],v=box[1]-13+Math.sin(t*3)*2
    glow(p,u,v,17,'#ffba4061')
    for(const j of [-1,1,0])p.drawImage(shard('#ffcd72'),u+j*6-10,v+Math.abs(j)*5-10,20,20)
    star(p,u,v-5,3,'#fffad1')
  }
  if(b.has(id)||Math.abs(x-g.camera-320)>346)return
  const d=Math.hypot(x-g.player.x,y-g.player.y)
  if(d<100){
    p.save()
    p.globalAlpha=Math.min(1,(100-d)/43)
    const v=b.relicY(id,g.player.x,g.player.y,t)
    for(let i=0;i<3;i++){
      const u=(t*1.15+i/3)%1
      rect(p,color+'97',x+Math.sin(i+t*4)*4,y-4+(v+14-y)*u,1,2)
    }
    glow(p,x,v,21,color+'82')
    glyph(p,id,x,v)
    p.restore()
  }
  if(d>60){
    const shine=Math.sin(t*3+x)
    if(shine>.35)star(p,x,y-6,Math.round(shine*3),color)
  }
}
// Four tints, shared by every pickup and defeat.
const shards=new Map<string,HTMLCanvasElement>()
function shard(c:string){
  let image=shards.get(c)
  if(!image){
    const p=canvas(20,20)
    glow(p,10,10,10,c+'75')
    poly(p,c,[10,6,13,10,10,14,7,10])
    rect(p,'#fffde1',9,8,2,3)
    image=p.canvas
    shards.set(c,image)
  }
  return image
}
export function flights(p:Pen,g:Run){
  for(const f of g.bag.flights){
    const age=g.time-f.at
    if(age<0||age>=1.08)continue
    const c=f.relic?caches[f.relic].color:'#ffcd72'
    p.save()
    const count=f.value===1?1:5
    for(let i=0;i<count;i++){
      const t=(age-i*.028)/.67
      if(t<0||t>=1)continue
      const arc=Math.sin(t*Math.PI),u=t*t*(3-2*t)
      const x=f.x+(g.player.x-f.x)*u+arc*(i-(count-1)*.5)*10
      const y=f.y+(g.player.y-17-f.y)*u-arc*Math.min(27+12*(i%2),Math.max(10,f.y-86))
      if(x<g.camera-12||x>g.camera+652)continue
      if(f.relic&&!i){
        glow(p,x,y,10,c+'75')
        glyph(p,f.relic,x,y)
      }else if(detail.on)icon(p,'star',x,y,10)
      else p.drawImage(shard(c),Math.round(x)-10,Math.round(y)-10)
    }
    if(age>.43&&f.value===1){
      p.globalAlpha=Math.min(1,(age-.43)*8,(1.08-age)*5)
      const x=f.x+4,y=f.y-34-age*11,label='+'+f.value
      p.drawImage(shard(c),Math.round(x)-22,Math.round(y)-10)
      text(p,label,x+1,y+1,10,ink,'center')
      text(p,label,x,y,10,c,'center')
    }
    p.restore()
  }
}

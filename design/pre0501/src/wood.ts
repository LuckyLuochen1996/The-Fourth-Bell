import {detail,door} from './filigree'
import {canvas,glow,ink,line,poly,rect,seed,text,type Pen} from './art'
import type {Board} from './terrain'

export function depot(pen:Pen,left:number,bottom:number,height:number){
  pen.save()
  pen.translate(left-12,bottom-height)
  rect(pen,ink,0,-25,56,height+25)
  rect(pen,'#183b48',2,-23,52,height+23)
  rect(pen,'#071729',10,-3,36,height+3)
  for(let row=2;row<height;row+=8){
    rect(pen,'#0d2736',12,row,32,4)
    rect(pen,'#21515b',8,row,3,3)
    rect(pen,'#21515b',45,row,3,3)
  }
  for(const side of [2,48]){
    rect(pen,'#376377',side,-3,5,height+3)
    rect(pen,'#88b2b5',side,1,1,height-2)
    for(let row=5;row<height;row+=14)rect(pen,ink,side,row,5,2)
  }
  rect(pen,ink,-3,-26,62,5)
  rect(pen,'#335666',-3,-26,62,2)
  rect(pen,'#0f293b',4,-21,48,15)
  glow(pen,25,-14,30,'#47eee633')
  rect(pen,'#93ffdd',10,-15,9,3)
  rect(pen,'#93ffdd',13,-18,3,9)
  text(pen,'补给',35,-14,10,'#acfde6','center')
  rect(pen,'#306067',0,-6,56,4)
  pen.restore()
}

const sprites=new WeakMap<Board,{hp:number,image:HTMLCanvasElement}>()
export function barricade(pen:Pen,board:Board){
  const height=board.bottom-board.top
  if(detail.on){
    door(pen,board.left,board.top,height)
    if(board.hp<3){
      const x=board.left+16,y=board.top
      for(const d of [-1,1]){line(pen,ink,x,y+height*.46,x+d*11,y+height*.32,2);line(pen,ink,x+d*11,y+height*.32,x+d*6,y+height*.16,2)}
      for(const m of board.marks)line(pen,ink,m.x-4,m.y+3,m.x+4,m.y-3,2)
    }
  }else{
  let frame=sprites.get(board)
  if(!frame||frame.hp!==board.hp){
    const layer=canvas(44+Math.ceil(height*.14),height+12)
    layer.translate(5-board.left,5-board.top)
    paintBoard(layer,board)
    frame={hp:board.hp,image:layer.canvas}
    sprites.set(board,frame)
  }
  pen.drawImage(frame.image,board.left-5,board.top-5)
  }
  if(board.flash>0){
    pen.save()
    pen.globalAlpha=board.flash*5
    rect(pen,'#ffe4a5',board.left,board.top,32,height)
    pen.restore()
  }
}
function paintBoard(pen:Pen,board:Board){
  const {left,top,hp,bottom,marks}=board
  const height=bottom-top
  const random=seed(left)
  pen.save()
  pen.translate(left,top)
  rect(pen,'#150f1c',-1,-1,34,height+1)
  for(const side of [0,28]){
    rect(pen,'#6d3829',side,0,4,height)
    rect(pen,'#c97b45',side,0,1,height)
  }
  const rows=Math.floor(height/10)
  for(let index=0;index<rows;index++){
    const start=Math.floor(index*height/rows)
    const size=Math.floor((index+1)*height/rows)-start
    const loose=hp<=1.5&&index===rows-2
    const tones=['#b46233','#bf6e3f','#9d492a']
    pen.save()
    if(loose){pen.translate(0,4);pen.rotate(-.13)}
    rect(pen,'#4c2825',1,start,30,size-1)
    rect(pen,tones[index%3],1,start,30,size-3)
    rect(pen,'#fac282',1,start,30,1)
    for(let stroke=0;stroke<5;stroke++){
      rect(pen,stroke%2?'#da9551':'#823927',4+random()*15,start+2+random()*(size-6),3+random()*7,1)
    }
    for(const nail of [3,28]){
      rect(pen,ink,nail-1,start+3,3,3)
      rect(pen,'#adcbd0',nail,start+3,1,2)
    }
    pen.restore()
  }
  for(const side of [0,1]){
    if(side&&hp<=1.5)continue
    const start=side?height-7:6,stop=side?6:height-7
    line(pen,'#562822',5,start,27,stop,6)
    line(pen,'#e49a52',5,start,27,stop,4)
    line(pen,'#ffcd83',4,start,26,stop)
    for(const [x,y] of [[5,start],[27,stop]])rect(pen,ink,x-1,y-1,3,3)
  }
  
  for(const u of [1,27]){
    rect(pen,'#323047',u,2,4,height-4)
    for(let v=4;v<height-2;v+=13)rect(pen,'#efb863',u+1,v,2,2)
  }
  const mid=height>>1
  poly(pen,'#542339',[16,mid-10,25,mid,16,mid+10,7,mid])
  poly(pen,'#ffbf6c',[16,mid-8,23,mid,16,mid+8,9,mid])
  poly(pen,'#872c26',[16,mid-6,21,mid,16,mid+6,11,mid])
  line(pen,'#ffe193',14,mid+3,18,mid-3,2)
  if(hp<3){
    const high=Math.round(height*.28)
    const path=[15,10,19,high,12,high+9,18,high+16,10,height-12,13,height-3]
    for(let index=0;index<path.length-2;index+=2){
      const [x,y,endX,endY]=path.slice(index)
      line(pen,'#ffb866',x+2,y,endX+2,endY,hp<=1.5?5:3)
      line(pen,'#221425',x,y,endX,endY,hp<=1.5?5:2)
    }
    if(hp<=1.5){
      line(pen,ink,2,high+2,15,high+9,3)
      line(pen,ink,15,high+9,28,high-6,3)
      line(pen,ink,14,height-19,30,height-8,4)
      rect(pen,ink,9,height-25,12,6)
    }
    marks.forEach((mark,index)=>{
      const x=mark.x-left+index*4,y=mark.y-top-index*6
      if(mark.blade){
        const center=Math.min(height-12,Math.max(12,y))
        line(pen,'#fdb675',2,center+10,29,center-8,5)
        line(pen,'#260f1f',1,center+9,30,center-9,3)
        line(pen,'#fff2bf',4,center+5,27,center-10)
        return
      }
      rect(pen,'#ffcc81',x-3,y-3,7,7)
      rect(pen,'#2c1721',x-3,y-2,6,5)
      line(pen,'#210f1e',x,y,16,height*.61,2)
    })
  }

  pen.restore()
}


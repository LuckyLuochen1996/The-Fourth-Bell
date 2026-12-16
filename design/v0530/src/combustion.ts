import {canvas,glow,rect,seed,type Pen} from './pixels'

// A repeating temperature field, sampled along the stream. Increasing phase
// transports hot pockets out of the source instead of jittering their position.
const rng=seed(601)
const noiseGrid=Float32Array.from({length:4096},()=>rng()*2-1)
const smooth=(n:number)=>n*n*(3-2*n)
function noise(x:number,y:number,period:number){
  const i=Math.floor(x),j=Math.floor(y)
  const u=smooth(x-i),v=smooth(y-j)
  const a=i&63,b=(i+1)&63,c=(j&(period-1))*64,d=((j+1)&(period-1))*64
  return (1-v)*(noiseGrid[c+a]*(1-u)+noiseGrid[c+b]*u)+v*(noiseGrid[d+a]*(1-u)+noiseGrid[d+b]*u)
}
const count=40
const plume={w:40,h:68,frames:[] as HTMLCanvasElement[]}
const stream={w:114,h:54,frames:[] as HTMLCanvasElement[]}
type Atlas=typeof plume
const ramp=[
  [140,29,63,46],[201,25,51,150],[240,42,34,225],[255,68,22,248],
  [255,102,17,255],[255,149,24,255],[255,194,41,255],[255,226,90,255],
  [255,244,160,255],[255,255,225,255]
]
function tile(atlas:Atlas,index:number){
  const cached=atlas.frames[index]
  if(cached)return cached
  const {w,h}=atlas,side=atlas===stream
  const p=canvas(w,h),frame=p.createImageData(w,h)
  const phase=index/count*64
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=side?x/w:1-(y+.5)/h
    const offset=side?(y-32+6*a*a)/19:(x-19.5)/19
    const flow=a*13-phase*.25
    const drift=noise(a*2.2+21,flow*.25,4)*a*.58
    const bend=offset+drift
    const radius=side?.34+.69*a:.71-.33*a
    const n=noise(11+bend*2.8,flow*.5,8)
    const fine=noise(31+bend*6.4,flow,16)
    const thread=Math.abs(bend+n*(side?.16:.34)*a+fine*.065)/radius
    const base=side?1.06-a*.46:1.02-a*.95
    const field=base-thread*.94+(n*.41+fine*.19+noise(bend*12,flow*2,32)*.09)*(.45+a)
    const end=side?Math.min(1,(1-a)*8):Math.min(1,(1-a)*9)
    const heat=field-(1-end)*.96
    if(heat<-.13)continue
    const color=ramp[Math.min(9,Math.floor((heat+.13)*8.7))]
    const k=(x+y*w)*4
    frame.data[k]=color[0];frame.data[k+1]=color[1];frame.data[k+2]=color[2]
    frame.data[k+3]=color[3]*Math.min(1,(1-Math.abs(offset))*7)
  }
  p.putImageData(frame,0,0)
  return atlas.frames[index]=p.canvas
}

let warm=0
export function prepareFlames(){
  if(warm>=count*2)return
  tile(warm%2?stream:plume,Math.floor(warm/2))
  warm++
}
const fract=(n:number)=>n-Math.floor(n)
export function flame(p:Pen,x:number,y:number,w:number,h:number,t:number){
  const img=tile(plume,Math.floor(fract(t)*count))
  p.drawImage(img,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h))
}
export function blaze(p:Pen,left:number,right:number,y:number,h:number,t:number){
  if(h<.6)return
  const width=right-left,center=(left+right)*.5
  const jets=h>28,n=jets?2:Math.max(2,Math.ceil(width/10)),span=width/n
  glow(p,center,y-5,Math.max(width*.64,h*.88),'#ff3b1585')
  rect(p,'#ff431e88',left,y-3,width,5)
  p.save()
  p.beginPath();p.rect(left-2,y-h*1.8-4,width+4,h*1.8+4);p.clip()
  for(let i=0;i<n;i++){
    const x=left+span*(i+.5)
    const phase=t*.84+x*.137
    const size=h*(1.15+.13*Math.sin(t*11+x))
    flame(p,x,y,span*(jets?2.05:2.35),size,phase)
    if(jets)flame(p,x+3,y,span*1.25,h*.79,phase+.37)
    for(let j=0;j<2;j++){
      const age=fract(x*.37+t*1.67+j*.53)
      rect(p,j?'#ff8a39':'#fff390',x+4*Math.sin(phase*7+age*3),y-h*(age+.44),2-age,3-age*2)
    }
  }
  p.restore()
  rect(p,'#ffdf67',left+1,y-2,width-2,2)
  for(let j=0;j<3;j++){
    const u=fract(t*1.8+j*.33)
    rect(p,'#ff76305a',center-width*.32+2*Math.sin(left+t*9+j),y+4+u*10,width*(.75-u*.5),1)
  }
}

export function spray(p:Pen,width:number,t:number){
  p.beginPath();p.rect(0,-38,width,62);p.clip()
  const img=tile(stream,Math.floor(fract(t*1.25)*count))
  glow(p,width*.45,0,27,'#ff421e42')
  p.drawImage(img,0,-32,Math.ceil(width),54)
  // The narrow inner stream runs faster and burns out before the outer plume.
  p.save()
  p.rotate(Math.PI/2)
  flame(p,0,0,11,width*.75,t*1.6)
  p.restore()
  for(let i=0;i<4;i++){
    const u=fract(t*2.1+i*.618),x=width*u
    const y=(i%2?-1:1)*(4+u*(5+i*.43))-u*u*6+Math.sin(u*10+i)*2
    rect(p,i%3?'#ff9029':'#fff9bc',x,y,4-u*3,1)
  }
}

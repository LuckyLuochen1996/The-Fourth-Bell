export type Pen = CanvasRenderingContext2D
export const ink='#091327'
export const mint='#76ffdd'
export const gold='#ffd074'
export const red='#ff5169'
export const paper='#ecfff2'
export function canvas(width=640,height=360){
  const surface=document.createElement('canvas')
  surface.width=width;surface.height=height
  const pen=surface.getContext('2d')!
  pen.imageSmoothingEnabled=false
  return pen
}
export function rect(pen:Pen,color:string,x:number,y:number,width:number,height:number){
  pen.fillStyle=color;pen.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))
}
export function line(pen:Pen,color:string,x:number,y:number,endX:number,endY:number,width=1){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(endX-x),Math.abs(endY-y))))
  const size=Math.round(width)
  pen.fillStyle=color
  for(let index=0;index<=steps;index++){
    const frac=index/steps
    pen.fillRect(Math.round(x+(endX-x)*frac-width/2),Math.round(y+(endY-y)*frac-width/2),size,size)
  }
}
export function poly(pen:Pen,color:string,coords:number[]){
  pen.beginPath()
  for(let index=0;index<coords.length;index+=2)pen.lineTo(Math.round(coords[index]),Math.round(coords[index+1]))
  pen.closePath();pen.fillStyle=color;pen.fill()
}
export function glow(pen:Pen,x:number,y:number,radius:number,color:string){
  const light=pen.createRadialGradient(x,y,0,x,y,radius)
  light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00')
  pen.fillStyle=light;pen.fillRect(x-radius,y-radius,radius*2,radius*2)
}
export function text(pen:Pen,label:string,x:number,y:number,size:number,color=paper,align:CanvasTextAlign='left',weight=700){
  pen.font=weight+' '+size+'px "Microsoft YaHei",sans-serif'
  pen.textAlign=align;pen.textBaseline='middle';pen.fillStyle=color;pen.fillText(label,x,y)
}
export function seed(seedValue:number){
  let value=seedValue
  return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296}
}
export function wire(pen:Pen,x:number,y:number,end:number,low:number,sag:number,color=ink){
  const span=end-x
  for(let index=0;index<span;index++){
    const frac=index/span
    rect(pen,color,x+index,y+(low-y)*frac+4*sag*frac*(1-frac),1,1.6)
  }
}

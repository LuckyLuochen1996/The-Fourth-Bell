import {groveInit} from './grove'
import {prepareFine} from './filigree'
import {canvas,type Pen} from './pixels'
export const labArt={on:true}
export const sat=(x:number)=>Math.max(0,Math.min(1,x))
export const ease=(x:number)=>sat(x)**2*(3-2*sat(x))
export const mix=(a:number,b:number,u:number)=>a+(b-a)*u
export const {sin,cos,PI}=Math
export function rod(p:Pen,x:number,y:number,u:number,v:number,r:number,...colors:string[]){
 p.lineCap='round'
 for(const c of colors){
  p.strokeStyle=c;p.lineWidth=r;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke();r*=.69
 }
}
// Authoring coordinates match 330x330, 510x255, 510x255. Bake masks only once.
type Part=(p:Pen,x:number,y:number,angle?:number,s?:number,h?:number)=>void
function cut(i:number,ax:number,ay:number,...pts:number[]):Part{
 let tile:HTMLCanvasElement|null=null,dx=0,dy=0,w=0,h=0
 return (p,x,y,a=0,s=1,z=s)=>{
  if(!tile){
   const im=document.querySelector<HTMLImageElement>('#source'+i)!
   const xx=pts.filter((_,j)=>!(j%2)),yy=pts.filter((_,j)=>j%2)
   const l=Math.min(...xx),t=Math.min(...yy)
   w=Math.max(...xx)-l;h=Math.max(...yy)-t;dx=l-ax;dy=t-ay
   const q=canvas(w*2,h*2);tile=q.canvas
   q.scale(2,2);q.translate(-l,-t);q.beginPath()
   for(let j=0;j<pts.length;j+=2)q.lineTo(pts[j],pts[j+1])
   q.closePath();q.clip();q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high'
   if(!i)q.filter='brightness(1.5) saturate(1.23)'
   q.drawImage(im,0,0,i?510:330,i?255:330)
   // Prune detached slivers of adjacent feathers inside a joint mask.
   if(i){
    const W=tile.width,H=tile.height,pixels=q.getImageData(0,0,W,H)
    const alpha=pixels.data,seen=new Uint8Array(W*H),queue=new Int32Array(W*H)
    for(let j=0;j<seen.length;j++){
     if(seen[j]||!alpha[j*4+3])continue
     let n=1;queue[0]=j;seen[j]=1
     for(let k=0;k<n;k++){
      const u=queue[k]
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
       const v=u+dy*W+dx
       if(!seen[v]&&alpha[v*4+3]){seen[v]=1;queue[n++]=v}
      }
     }
     if(n<420)for(let k=0;k<n;k++)alpha[queue[k]*4+3]=0
    }
    q.putImageData(pixels,0,0)
   }
  }
  p.save();p.translate(x,y);p.rotate(a);p.scale(s,z);p.drawImage(tile,dx,dy,w,h);p.restore()
 }
}
export const hero={
 helm:cut(0,136,120,79,43,182,42,185,126,151,137,129,126,100,111,101,82,81,76),
 chest:cut(0,119,183,91,116,119,106,160,128,161,152,147,165,145,186,95,192,95,155,80,137),
 belt:cut(0,118,185,93,174,145,174,151,199,176,220,151,222,135,209,111,234,99,225,71,233,86,203),
 guard:cut(0,104,140,76,143,93,131,106,119,130,136,118,155,91,156),
 boot:cut(0,162,242,140,243,160,229,176,235,174,257,197,273,195,287,148,287,149,260),
 fist:cut(0,76,190,62,183,80,176,91,191,82,202,64,201),
 lantern:cut(0,119,187,111,185,128,185,128,216,110,216)
}
export const wolf={
 tail:cut(1,343,113,336,102,361,72,424,71,438,0,510,0,510,184,409,186,390,155,368,137,350,130),
 haunch:cut(1,308,120,224,114,298,83,353,112,387,159,369,185,319,167,288,155,245,187),
 rib:cut(1,228,123,149,65,226,41,299,92,315,129,284,158,239,151,209,165,169,162,128,139),
 mane:cut(1,192,95,75,66,74,0,346,0,343,88,305,117,265,98,235,119,195,140,187,180,142,215,113,171,109,114),
 moon:cut(1,217,111,175,101,186,67,233,61,263,79,264,124,237,147,203,156,178,135),
 face:cut(1,130,116,25,132,49,98,48,35,91,69,132,26,147,86,181,125,161,165,147,188,109,159,96,160,87,141,73,139,56,151,37,151),
 jaw:cut(1,92,144,47,151,56,150,69,165,82,142,94,135,114,155,79,192,61,181),
 paw:cut(1,203,231,149,232,178,211,214,197,236,217,238,255,146,255),
 arm:cut(1,247,146,214,145,257,122,271,151,236,210,223,224,184,214),
 hind:cut(1,401,181,359,157,405,157,426,213,452,226,452,255,381,255,388,214)
}
export const drake={
 tail:cut(2,150,185,0,104,84,104,61,170,94,175,115,166,159,150,158,195,104,229,0,234),
 throat:cut(2,366,143,313,109,358,102,394,121,426,137,410,152,384,162,364,189,341,209,331,169),
 shin:cut(2,396,198,367,184,387,170,420,197,441,226,424,236,395,222),
 torso:cut(2,272,163,146,192,191,147,248,115,324,104,394,126,377,174,344,222,309,204,254,194,204,190,163,218),
 wing:cut(2,270,126,0,0,317,0,314,34,284,39,242,88,284,122,270,139,211,126,185,139,160,126,132,135,103,150,63,181,91,111,75,103,94,86,76,65,0,100),
 back:cut(2,301,111,254,82,320,36,392,24,395,52,359,55,345,91,355,102,318,117,286,114),
 skull:cut(2,488,161,350,54,510,54,510,167,492,159,480,155,467,164,432,146,394,121,366,116,371,87),
 jaw:cut(2,464,151,435,145,466,142,478,170,498,164,493,195,468,190),
 paw:cut(2,290,231,253,230,262,212,287,212,321,228,333,255,253,255),
 arm:cut(2,262,160,222,169,254,125,285,114,306,159,277,194,288,223,247,208),
 thigh:cut(2,188,174,126,191,157,162,211,136,247,145,196,206,159,226)
}

export function prepareJoints(){
 prepareFine();groveInit()
 const scratch=canvas(2,2)
 for(const parts of [hero,wolf,drake])for(const draw of Object.values(parts))draw(scratch,0,0)
}

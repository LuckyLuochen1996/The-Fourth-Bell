import type {Area} from './maps'

export const districts=['street','roof','drain'] as const
export type District=typeof districts[number]
export const caches={
  street:{box:[1320,202],relic:[2430,146],name:'守灯人的火种',color:'#ffb675',story:'灯芯裹着一张旧车票。末班车停运那晚，街口的灯一直亮到天明。'},
  roof:{box:[2540,128],relic:[1066,132],name:'折翼风标',color:'#b6a6ff',story:'风标的一侧刻着归途。哪怕接错了电线，它仍指向旧车站。'},
  drain:{box:[925,170],relic:[2356,174],name:'潮汐螺',color:'#6cf4e2',story:'贴近耳边，能听见水泵停转之后，从隧道深处传来的三声钟响。'}
} as const
export type Stash={ore:number,archive:District[]}
type Flight={x:number,y:number,at:number,value:number,relic?:District}
export class Satchel{
  stash:Stash={ore:0,archive:[]}
  get retained(){return Math.floor(this.pending*.7)}
  pending=0
  collected:District[]=[]
  secured=0
  opened=false
  openedAt=-10
  flights:Flight[]=[]
  has(id:District){return this.stash.archive.includes(id)||this.collected.includes(id)}
  reset(secured=0){
    this.pending=0
    this.collected=[]
    this.secured=secured
  }
  // Banking and updating the checkpoint share a single Journal write.
  deposit(){
    this.stash.ore+=this.pending
    this.stash.archive.push(...this.collected)
    this.reset(this.secured+this.pending)
  }
  award(x:number,y:number,at:number,value:number,relic?:District){
    if(relic){
      if(this.has(relic))return
      this.collected.push(relic)
    }
    this.pending+=value
    this.flights.push({x,y,at,value,relic})
  }
  relicY(id:District,x:number,y:number,t:number){
    const [u,v]=caches[id].relic
    const rise=Math.min(1,Math.max(0,(94-Math.hypot(x-u,y-v))/62))
    return v-14-36*rise*rise*(3-2*rise)+Math.sin(t*3)*2
  }
  near(area:Area,x:number,y:number){
    if(area==='tower')return
    const {box,relic}=caches[area]
    if(!this.opened&&Math.abs(box[0]-x)<=26&&Math.abs(box[1]-y)<18)return 'box'
    if(!this.has(area)&&Math.abs(relic[0]-x)<=19&&Math.abs(relic[1]-y)<18)return 'relic'
  }
}

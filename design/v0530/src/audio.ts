import type {Sound} from './run'
import {dragonSound} from './dragonSound'

const cues={
  jump:[245,510,.11],boost:[410,890,.15],roll:[360,70,.16],danger:[210,67,.38],
  reload:[900,510,.09],loot:[560,988,.14],hurt:[142,39,.24],door:[392,784,.4],
  link:[1175,1760,.17],empty:[95,85,.05],shield:[1180,320,.26]
}

export class Feedback {
  private output: DynamicsCompressorNode
  private noise: AudioBuffer

  constructor(public context:AudioContext,destination:AudioNode=context.destination){
    this.output=context.createDynamicsCompressor()
    this.output.threshold.value=-12
    this.output.knee.value=8
    this.output.ratio.value=5
    this.output.attack.value=.002
    this.output.release.value=.09
    this.output.connect(destination)
    this.noise=context.createBuffer(1,Math.ceil(context.sampleRate*.35),context.sampleRate)
    const samples=this.noise.getChannelData(0)
    let seed=492;for(let index=0;index<samples.length;index++)samples[index]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
  }
  private envelope(duration:number,volume:number,delay:number){
    const start=this.context.currentTime+delay
    const gain=this.context.createGain()
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(volume,start+.002)
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
    gain.connect(this.output)
    return {gain,start}
  }
  private tone(from:number,to:number,duration:number,volume:number,delay=0){
    const {gain,start}=this.envelope(duration,volume,delay)
    const osc=this.context.createOscillator()
    osc.type='triangle'
    osc.frequency.setValueAtTime(from,start)
    osc.frequency.exponentialRampToValueAtTime(to,start+duration*.78)
    osc.connect(gain)
    osc.start(start);osc.stop(start+duration)
  }
  private texture(frequency:number,duration:number,volume:number,delay=0){
    const {gain,start}=this.envelope(duration,volume,delay)
    const source=this.context.createBufferSource()
    const filter=this.context.createBiquadFilter()
    source.buffer=this.noise
    filter.type='lowpass'
    filter.frequency.setValueAtTime(frequency,start)
    filter.frequency.exponentialRampToValueAtTime(320,start+duration)
    source.connect(filter);filter.connect(gain)
    source.start(start);source.stop(start+duration)
  }
  private lastImpact=new Map<Sound,number>()
  private dragons=new Map<number,AudioBuffer>()
  private dragon(fire:boolean,beat:number){
    const id=(fire?10:0)+beat
    let clip=this.dragons.get(id)
    if(!clip){
      clip=dragonSound(this.context,fire,beat)
      this.dragons.set(id,clip)
    }
    const source=this.context.createBufferSource()
    source.buffer=clip
    source.connect(this.output)
    source.start()
  }
  // Separate transients, body and hot gas so the three casts stay intelligible.
  private coals=new Map<boolean,AudioBuffer>()
  private coal(hit:boolean){
    const ac=this.context,sr=ac.sampleRate
    let b=this.coals.get(hit)
    if(!b){
      b=ac.createBuffer(1,Math.round(sr*(hit?.42:.225)),sr)
      const a=b.getChannelData(0)
      let seed=7241,low=0,body=0,phase=0,air=0
      for(let i=0;i<a.length;i++){
        const t=i/sr,n=((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
        const env=(1-Math.exp(-t*780))*Math.exp(-t*(hit?11:21))
        phase+=6.283185*(hit?55+142*Math.exp(-t*36):101+250*Math.exp(-t*42))/sr
        low+=(n-low)*(1-Math.exp(-6.28*420/sr))
        body+=(n-body)*(1-Math.exp(-6.28*(800+1400*Math.exp(-t*19))/sr))
        air+=(n-air)*(1-Math.exp(-6.28*4800/sr))
        const crack=(air-body)*Math.exp(-t*87)*.87
        const roar=(body-low)*1.24+low*1.75
        a[i]=Math.tanh(env*(Math.sin(phase)*.56+roar)+crack+(air-low)*.29*Math.exp(-((t-.062)**2)/.0017))*.86
      }
      this.coals.set(hit,b)
    }
    const src=ac.createBufferSource()
    src.buffer=b;src.connect(this.output);src.start()
  }
  play(type:Sound,beat=0){
    if(type==='castCoal'||type==='breakCoal'){this.coal(type==='breakCoal');return}
    if(type==='sunRay'||type==='zenith'||type==='tickStar'){
      const rise=type==='zenith',ray=type==='sunRay'
      for(let i=0;i<(rise?6:3);i++){
        const f=(ray?1200:rise?192:746)*[1,1.5,2,2.25,3,4][i]
        this.tone(f,ray?110:f*.96,rise?.43:.15,.044,i*(rise?.1:.035))
      }
      if(ray)this.texture(2250,.3,.11)
      return
    }
    if(type==='drum'||type==='rushFox'){
      const drum=type==='drum'
      this.texture(drum?890:3600,.22,.125)
      this.tone(drum?172:790,drum?52:165,.24,.115)
      this.tone(drum?104:256,64,.23,.069,.08)
      return
    }
    if(type==='octave'||type==='nine'||type==='silk'){
      const rise=type==='nine',short=type==='octave'
      const f=rise?262:short?1050:660
      for(let i=0;i<(rise?6:short?2:3);i++){
        const k=f*[1,1.125,1.25,1.5,1.67,2][i]
        this.tone(k,k*(short?1.07:.977),rise?.36:.13,rise?.066:.043,i*(rise?.119:.039))
      }
      if(!short)this.texture(2250,.21,.073)
      return
    }
    if(type==='shell'||type==='surgeSea'){
      const wet=type==='surgeSea'
      for(let j=0;j<4;j++){
        this.texture(wet?3600-j*460:720+j*170,.21,.105,.06*j)
        this.tone(wet?122:225-j*24,wet?55:86,.14,.062,.06*j)
      }
      return
    }
    if(type==='prism'||type==='peal'||type==='undertow'){
      const low=type==='undertow',high=type==='prism'
      const f=low?147:high?988:523
      for(let j=0;j<(low?5:high?2:3);j++){
        const k=f*[1,1.25,1.5,1.875,2][j]
        this.tone(k,low?k*.73:1.07*k,low?.34:.16,low?.083:.047,j*(low?.106:.043))
      }
      if(low)this.texture(1880,.33,.12,.29)
      return
    }
    if(type==='chime'||type==='bloom'){
      const f=type==='chime'?1160:587
      this.tone(f,f*1.28,.13,.045);this.tone(f*1.5,f*1.4,.18,.032,.043)
      if(type==='bloom')this.texture(2800,.18,.08)
      return
    }
    if(type==='prowl'||type==='pounce'||type==='corona'){
      const leap=type==='pounce',rise=type==='corona'
      for(let i=0;i<(rise?5:3);i++){
        this.tone(rise?220+i*110:135+i*24,leap?51:rise?330+i*110:74,.25,.069,i*.065)
        this.texture(leap?3300:840,.21,.115,i*.065)
      }
      return
    }
    if(type==='kiteWing'||type==='kiteFan'||type==='kiteRise'){
      const rise=type==='kiteRise'
      for(let j=0;j<(rise?4:2);j++){
        this.texture(980+j*490,.26,.16,j*.175)
        this.tone(166+j*66,92+j*31,.21,.08,j*.175)
      }
      if(type!=='kiteWing')this.tone(rise?392:681,rise?1175:864,.46,.073,.08)
      return
    }
    if(type==='kiteVolley'||type==='kiteDive'){
      const dive=type==='kiteDive'
      this.texture(dive?1600:4600,.32,.24)
      if(dive)this.tone(470,62,.47,.14)
      else for(let j=0;j<4;j++)this.tone(1300-107*j,470,.19,.05,j*.026)
      return
    }
    if(type==='snapStrings'){
      for(const [i,f] of [1175,880,659,440].entries()){
        this.texture(5700,.068,.13,i*.061)
        this.tone(f,f*.47,.39,.11,i*.061)
      }
      this.tone(147,73,.88,.18,.11)
      return
    }
    if(type==='winch'){
      for(let i=0;i<5;i++){
        this.tone(180+i*46,150+i*44,.105,.071,.087*i)
        this.texture(1300,.08,.078,.087*i)
      }
      return
    }
    if(type==='stageFall'){
      this.texture(3300,.28,.31)
      this.tone(154,39,.48,.34)
      this.tone(294,147,.32,.11,.028)
      this.texture(1550,.19,.09,.12)
      return
    }
    if(type==='fireBreak'||type==='iceBreak'){this.dragon(type==='fireBreak',beat);return}
    if(type==='fireDragon'||type==='iceDragon'){this.dragon(type==='fireDragon',-1);return}
    // A sweeping cut can strike a group on a single tick.
    if(type==='slice'||type==='volthit'||type==='moonhit'||type==='hit'){
      const now=this.context.currentTime
      if(now-(this.lastImpact.get(type)??-1)<.028)return
      this.lastImpact.set(type,now)
    }
    if(type==='bronze'){
      this.texture(2100,.18,.24)
      this.tone(248,84,.19,.21)
      for(const [i,f] of [294,588,871].entries())this.tone(f,f*.97,.59,.097/(1+i),.04+i*.046)
      return
    }
    if(type==='forge'||type==='moonhit'||type==='volthit'){
      const forge=type==='forge',low=type==='moonhit'
      this.tone(forge?240:145,55,.13,forge?.32:.13)
      this.texture(forge?6100:3300,.09,forge?.24:.10)
      if(!forge){
        if(low){this.tone(1090,370,.23,.09,.026);this.tone(392,388,.33,.067,.054)}
        else{this.texture(7600,.034,.15);this.tone(1920,780,.063,.075,.032)}
      }
      const base=forge?660:low?494:880
      this.tone(base,base*.99,forge?.6:.22,.085,.014)
      this.tone(base*1.5,base*1.51,forge?.78:.18,.061,forge?.115:.032)
      return
    }
    if(type==='cache'){
      this.texture(920,.09,.08)
      this.tone(236,88,.15,.14)
      this.tone(659,662,.38,.073,.1)
      this.tone(988,985,.51,.056,.19)
      return
    }
    if(type==='archive'){
      for(const [i,hz] of [392,587,740,1175].entries())this.tone(hz,hz*1.003,.76,.075-i*.012,i*.085)
      return
    }
    if(type==='kneel'){this.tone(115,39,.32,.16);this.tone(390,170,.13,.045,.09);return}
    if(type==='wake'||type==='ignite'){
      const base=type==='wake'?220:440
      for(const [i,n] of [1,1.5,2,3].entries())this.tone(n*base,n*base*.998,.65,.09/(1+i*.45),i*.093)
      return
    }
    if(type==='slash'||type==='lift'||type==='finish'){
      const low=type==='finish',up=type==='lift'
      this.texture(up?8100:6300,low?.126:.087,.27)
      this.tone(up?480:790,up?1180:245,.086,.085)
      this.tone(low?1540:1870,980,.09,.047,.023)
      if(low)this.tone(350,138,.11,.16,.018)
    }else if(type==='slice'){
      this.texture(7500,.076,.24)
      this.tone(212,49,.115,.16,.012)
      this.texture(1120,.073,.12,.016)
      this.tone(1180,455,.07,.17)
      this.tone(174,62,.095,.18,.008)
      this.tone(2100,1630,.09,.058,.015)
    }else if(type==='gust'){
      this.texture(4800,.32,.32)
      this.tone(615,180,.32,.18)
      this.tone(920,420,.23,.08,.048)
    }else if(type==='bolt'){
      this.texture(3400,.14,.32)
      this.tone(570,92,.16,.23)
      this.tone(1140,420,.1,.09,.036)
    }else if(type==='flick'){
      this.tone(860,260,.13,.13)
      this.texture(2700,.08,.13)
    }else if(type==='bell'){
      for(const [pitch,level] of [[196,.26],[392,.15],[583,.11],[805,.08],[1185,.055]]){
        this.tone(pitch*1.018,pitch,.86,level)
      }
      this.texture(2900,.095,.28)
    }else if(type==='switch'){
      this.tone(660,1174,.12,.13)
      this.texture(2800,.065,.22)
    }else if(type==='cleave'){
      this.texture(2900,.27,.42,.03)
      this.tone(330,68,.26,.26,.027)
      this.tone(1460,900,.11,.064,.08)
    }else if(type==='pulse'){
      this.texture(3400,.32,.33)
      this.tone(310,48,.42,.48)
      this.tone(392,784,.29,.17,.024)
      this.tone(587,1174,.36,.14,.085)
    }else if(type==='shatter'){
      this.texture(5800,.08,.14)
      for(const [i,freq] of [2100,3100,1470].entries())this.tone(freq,freq*.76,.13,.053,i*.024)
    }else if(type==='douse'){
      this.texture(2400,.31,.29)
      this.tone(523,131,.25,.16)
      this.texture(910,.27,.14,.09)
    }else if(type==='collapse'){
      this.tone(210,52,.22,.28)
      this.texture(2300,.2,.34)
      this.tone(940,620,.18,.08,.034)
      this.tone(470,318,.19,.075,.143)
    }else if(type==='eclipse'){
      this.tone(134,38,.72,.32)
      this.texture(1600,.32,.34)
      this.tone(370,96,.53,.16,.08)
      this.texture(4300,.33,.15,.31)
      this.tone(784,588,.36,.087,.49)
    }else if(type==='freeze'){
      this.texture(6200,.14,.16)
      this.tone(1760,920,.17,.1)
      this.tone(2700,1460,.12,.06,.038)
    }else if(type==='snarl'){
      this.texture(680,.22,.22)
      this.tone(132,58,.22,.14)
    }else if(type==='furnace'||type==='flare'){
      const jet=type==='furnace'
      this.texture(1350,.29,.36)
      this.tone(200,54,.24,.25)
      if(jet){
        this.texture(930,.34,.42,.17)
        this.texture(1950,.23,.24,.39)
      }
    }else if(type==='coil'){
      this.texture(4800,.18,.23)
      for(let i=0;i<4;i++)this.tone(360+140*i,1210,.085,.085,i*.042)
    }else if(type==='owl'){
      this.tone(560,325,.18,.18)
      this.tone(710,445,.22,.14,.1)
      this.texture(2900,.15,.17)
    }else if(type==='howl'){
      this.tone(146,392,.59,.24)
      this.tone(196,493,.49,.13,.105)
    }else if(type==='slam'){
      this.texture(1850,.33,.62)
      this.tone(155,39,.46,.55)
      this.texture(860,.29,.38,.09)
    }else if(type==='crack'||type==='splinter'){
      const broken=type==='splinter'
      this.tone(430,126,.105,.36)
      this.texture(2300,.12,.42)
      for(let index=0;index<(broken?5:1);index++){
        const delay=.027+index*.04
        this.texture(3800-index*440,.13,.29,delay)
        this.tone(295+index*81,85,.1,.21,delay)
      }
    }else if(type==='finishCut'){
      this.tone(185,48,.105,.29);this.texture(1480,.054,.19)
    }else if(type==='armorPop'){
      this.texture(3500,.084,.32);this.tone(730,159,.11,.21)
      this.texture(1400,.07,.16,.046)
    }else if(type==='perfect'){
      this.tone(1280,1580,.086,.15);this.tone(2370,2260,.13,.092,.018)
    }else if(type==='clink'){
      this.tone(1540,890,.11,.14)
      this.texture(4800,.055,.19)
    }else if(type==='fire'){
      this.texture(5700,.105,.55)
      this.tone(222,54,.17,.38)
      this.texture(1600,.19,.21,.036)
    }else if(type==='hit'||type==='kill'){
      const finish=type==='kill'
      if(!finish){this.tone(1810,630,.039,.092);this.texture(8900,.032,.12)}
      this.tone(330,finish?46:101,finish?.28:.15,.42)
      this.texture(4100,finish?.122:.065,finish?.46:.34)
      this.tone(1000,530,.065,.16,.012)
      if(finish){
        this.texture(1800,.28,.38,.045)
        this.tone(147,51,.32,.29,.04)
      }
    }else{
      const [from,to,duration]=cues[type]
      this.tone(from,to,duration,type==='hurt'?.28:.16)
      if(type==='roll'||type==='boost'||type==='hurt')this.texture(1700,.18,.23)
    }
  }
}

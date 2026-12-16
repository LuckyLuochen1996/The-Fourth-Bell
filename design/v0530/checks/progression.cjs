const assert=require('node:assert/strict'),es=require('esbuild'),m={}
Function('module',es.buildSync({stdin:{contents:"export {Run} from './run';export {Journal} from './journal';export * from './forge';export * from './progression';export {initial} from './crossing'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(m)
const {Run,Journal,attack,health,initial,ratios,chapters,payouts}=m.exports
const store=new Map(),storage=()=>({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)})
const j=new Journal(storage),p=j.data.profile,a=p.stats
assert(!j.bless(0,1));assert(!j.learn('gun',0,0))
p.ore=23050
for(const k of ['gun','blade']){
 assert(!j.learn(k,1,0))
 for(let i=0;i<3;i++)for(let n=0;n<9;n++){
  assert(j.learn(k,i,n));assert(!j.learn(k,i,n))
  const g=new Run();g.stats=a;g.start(0);g.player.melee=k==='blade'
  assert(Math.abs(g.skillPower(k,i)-15*ratios[k][i][n]/100)<1e-6)
  g.tick({axis:0,skill:true,slot:i+1});assert.equal(g.skillWait,(i+2)*240)
 }
}
assert.equal(p.ore,0);assert.deepEqual(new Journal(storage).data.profile,p)
a.defeated=1023;a.clears=10
for(let i=0;i<10;i++)assert(j.bless(i,2))
assert.equal(health(a),200);assert(j.bless(0,3));assert(j.bless(1,1));assert.equal(attack(a),10.5);assert.equal(health(a),180)
const g=new Run();g.stats=a;g.start(0);const e=g.enemies[0],hp=e.hp
g.hitEnemy(e,20,e,'#fff');assert.equal(hp-e.hp,21)
const broken=new Journal(()=>({setItem(){throw Error()}}));broken.data.profile.ore=8;assert(!broken.learn('blade',0,0));assert.equal(broken.data.profile.ore,8)
delete a.skills;delete a.gifts;p.forge={gun:40,blade:70};a.life=a.attack=70;assert(j.sync())
store.set('fernfall.ember.v1','corrupt')
const restored=new Journal(storage);assert.deepEqual(restored.data.profile.stats.skills,{gun:[4,1,0],blade:[7,4,1]});assert.equal(restored.data.profile.stats.gifts.join(''),'0000000000')
const lost=new Map([['fernfall.ember.v1','truncated'],['fernfall.ember.v1.bak','corrupt']])
const isolated=new Journal(()=>({getItem:k=>lost.get(k)??null,setItem:(k,v)=>lost.set(k,v)}))
assert.match(isolated.warning,/不可读取/);assert(isolated.sync())
const copy=[...lost].find(([k])=>k.includes('.recovery.'))
assert.deepEqual(Object.values(JSON.parse(copy[1])),['truncated','corrupt'])
console.log('PASS 54 casts/costs, gifts, atomicity, migration and backup')
for(let id=1;id<=10;id++){
 const r=payouts[id-1],b=chapters[id-1]
 if(id>1)for(const k of ['hp','ranged','melee','elite','boss','heavy','durability'])assert(b[k]>chapters[id-2][k])
 const j=new Journal(()=>({getItem(){return null}})),p=j.data.profile
 for(const first of [true,false]){
 const g=new Run();g.stats=p.stats;g.bag.stash=p
 if(id===1){g.start(0);g.enter('tower')}
 else if(id<4){g.beginTrip(initial(id-2));g.visit(2,82)}
 else if(id===4){g.playTheatre();g.openStage()}
 else g.playValley(true,false,g.passEntry(false,id),id)
 const e=g.boss;assert.equal(g.chapter,id-1)
 const before=p.ore
 e.awake=true;e.barrier=0;g.hitEnemy(e,e.hp*2,e,'#fff');g.tick({axis:0})
 console.log(id,first,e.max,g.mode,p.ore-before,g.settlement)
 assert.equal(g.mode,'won');assert.equal(p.ore-before,r.boss+(first?r.first:0))
 }
}
for(const k of ['gun','blade'])for(let i=0;i<3;i++)for(let n=1;n<=9;n++){
 const g=new Run();g.stats.skills[k]=[n,n,n];g.start(0);g.enter('tower');g.dummy=true
 const e=g.boss;Object.assign(e,{x:310,y:276,home:276,barrier:0,phase:'rest',time:80})
 Object.assign(g.player,{x:210,y:276,face:1,floor:true,melee:k==='blade'})
 g.tick({axis:0,skill:true,slot:i+1})
 for(let f=0;f<450;f++)g.tick({axis:0})
 assert(Math.abs(g.trialDamage-g.skillPower(k,i))<.02,[k,i,n,g.trialDamage,g.skillPower(k,i)].join(' '))
}

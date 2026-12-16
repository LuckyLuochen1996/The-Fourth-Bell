const assert=require('node:assert/strict'),es=require('esbuild'),m={}
Function('module',es.buildSync({stdin:{contents:"export {Run} from './run';export {CastInput} from './castInput';export {castExtension} from './combat'",resolveDir:'src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(m)
const {Run,CastInput,castExtension}=m.exports
const g=new Run();g.start(0)
const p=g.player;p.melee=true
const start=[]
for(let i=0;i<110;i++){
 g.tick({axis:0,holdingFire:true,fire:i===0})
 if(p.swing>.299)start.push([i,p.cut])
}
console.log(start)
assert.deepEqual(start.slice(0,3),[[0,0],[36,1],[72,2]])
for(const [i,last] of [106,139,191].entries()){
 for(let j=0;j<=last;j++)assert.equal(castExtension(i,j),1)
 assert.equal(castExtension(i,last+22),0)
}
for(const air of [1,12,21,22,26]){
 const q=new CastInput();p.floor=false
 for(let k=0;k<air;k++)assert.equal(q.poll(g,new Set(k?[]:['Digit1'])),false)
 p.floor=true
 assert.equal(q.poll(g,new Set()),air<22)
 assert.equal(q.poll(g,new Set()),false)
}
console.log('PASS held chain, skill extension and landing input expiry')

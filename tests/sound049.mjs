import {buildSync} from 'esbuild'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const js=buildSync({stdin:{contents:"export * from './chapterMusic';export {bar} from './score'",resolveDir:'src',loader:'ts'},platform:'node',format:'cjs',bundle:true,write:false})
const api={}
Function('module',js.outputFiles[0].text)(api)
const {chapters,duration,bars,arrange,bar}=api.exports
const bank=JSON.parse(readFileSync('voices.js','utf8').trim().slice('window.fernVoices='.length,-1))
const names=new Set(),sequences=new Set()
for(let id=1;id<=10;id++){
 const score=chapters[id]
 if(id>1){
  assert(score)
  for(const k of [score.floor,'bed'+id,score.call[0],...score.details.map(x=>x[0]),...Object.values(score.hits).map(x=>x[0])])assert(bank[k],k)
  for(const p of [score.road,score.hunt]){assert(!names.has(p.title));names.add(p.title)}
 }
 for(const mode of ['road','hunt','rage']){
  const boss=mode!=='road',p=score?.[boss?'hunt':'road']
  const n=p?bars(p,boss):boss?144:64,d=p?duration(p):240/(boss?138:76)
  const sequence=[]
  assert(n*d>=(boss?120:180)&&n*d<=(boss?260:300))
  for(let i=0;i<=n;i++){
   const sheet=[]
   const emit=(v,k,t,l,a,x,z=0)=>{
    assert(bank[v]&&k>=16&&k<108&&t>=0&&t<d&&l>0&&a>0&&Math.abs(x)<=1&&[0,1,2].includes(z),[id,mode,i,v,k,t])
    sheet.push([v,k,t,l,a,x,z])
   }
   if(p)arrange(id,mode,i,0,emit)
   else bar(i,mode,0,emit)
   assert(sheet.length>0)
   if(i===n)assert.deepEqual(sheet,sequence[0])
   else sequence.push(sheet)
  }
  const key=JSON.stringify(sequence)
  assert(!sequences.has(key));sequences.add(key)
  if(!boss)for(const layer of [1,2])assert(sequence.some(m=>m.some(e=>e[6]===layer)))
 }
}
console.log('10 chapters, 30 full score cycles and 20 combat layers verified')

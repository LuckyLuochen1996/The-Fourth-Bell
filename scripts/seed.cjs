// Child process only. Set BELL_SEED=random to sample uncontrolled play.
if(process.env.BELL_SEED!=='random'){
 let s=Number(process.env.BELL_SEED||20261216)
 if(!Number.isSafeInteger(s)||s<0||s>4294967295)throw Error('Use a uint32 seed')
 Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}

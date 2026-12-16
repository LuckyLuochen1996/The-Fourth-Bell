const sharp=require('sharp')
;(async()=>{
for(const type of ['field','boss']){
 const layers=await Promise.all(Array.from({length:10},async(_,i)=>({input:await sharp('checks/'+type+(i+1)+'.jpg').resize(480,270,{fit:'contain'}).toBuffer(),left:i%2*480,top:Math.floor(i/2)*270})))
 await sharp({create:{width:960,height:1350,channels:3,background:'#101620'}}).composite(layers).jpeg({quality:93}).toFile('checks/'+type+'-grid.jpg')
}
})()

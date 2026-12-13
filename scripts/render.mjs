// Orthographic studio render of a decorative lattice. No external image assets.
import {deflateSync,crc32} from 'node:zlib'
import {writeFileSync} from 'node:fs'
const sq=x=>x*x,add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,t)=>a.map(v=>v*t),sub=(a,b)=>add(a,scale(b,-1))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=v=>Math.sqrt(dot(v,v)),unit=v=>scale(v,1/norm(v))
const white=[1,1,1],silver=[.74,.77,.98],violet=[.26,.114,.90],purple=[.43,.34,1],blue=[.105,.21,.92]
const balls=[
 [60,123,-52,19,silver],[131,79,-20,32,purple],[116,16,-84,17,silver],[202,117,26,24,white],
 [278,70,5,46,violet],[268,0,-65,23,silver],[349,117,4,30,blue],[415,81,38,21,white],
 [441,11,-30,29,purple],[352,198,-60,17,silver],[475,137,-13,15,silver],[200,199,-40,37,purple],
 [335,4,54,20,white],[37,37,0,7,purple],[395,181,30,7,violet],[153,152,25,6,white],[515,40,-55,8,silver]
].map(([x,y,z,r,col])=>({p:[x,y,z],r,col}))
const scene=[...balls]
for(const [a,b,r] of [[0,1,6],[1,2,7],[1,3,8],[3,4,10],[4,5,8],[4,6,9],[6,7,7],[7,8,7],[6,9,7],[7,10,6],[3,11,9],[4,12,8]]){
 const p=balls[a].p,v=sub(balls[b].p,p),u=unit(v)
 scene.push({p,r,col:[.76,.78,.96],u,len:norm(v)})
}
function trace(o,d,depth=0){
 let t=Infinity,hit
 for(const obj of scene){
  const w=sub(o,obj.p)
  let a=1,b=dot(w,d),c=dot(w,w)-obj.r**2,v=0,k=0
  if(obj.u){v=dot(obj.u,d);k=dot(obj.u,w);a-=v*v;b-=v*k;c-=k*k}
  const h=b*b-a*c
  if(h<=0||a<.0001)continue
  const l=(-b-Math.sqrt(h))/a
  if(l<.01||l>t||obj.u&&(k+l*v<0||k+l*v>obj.len))continue
  t=l;hit=obj
 }
 if(!hit)return null
 const p=add(o,scale(d,t)),q=sub(p,hit.p),n=unit(hit.u?sub(q,scale(hit.u,dot(q,hit.u))):q)
 const r=sub(d,scale(n,2*dot(n,d))),[x,y,z]=r
 const key=Math.max(0,dot(n,[-.47,-.78,.4])),rim=(1+dot(n,d))**3
 let ao=0
 for(const obj of balls)if(obj!==hit){
  const v=sub(obj.p,p)
  ao+=Math.max(0,dot(unit(v),n)+.25)*sq(obj.r/norm(v))
 }
 const brightness=Math.max(.15,1-ao*.62)*(.285+.72*key+.16*n[2]+.15*Math.max(0,n[1]))
 let env=scale([.55,.62,1],.12-.16*y)
 const light=(X,Y,Z,width,height,strength)=>strength*Math.exp(-sq((x-X)/width)-sq((y-Y)/height)-sq((z-Z)/.6))
 const spec=light(-.54,-.72,.45,.39,.19,.78)+light(-.38,-.52,.78,.16,.09,.92)+light(.68,-.54,.49,.12,.42,.49)+light(.42,.75,-.5,.58,.28,.52)
 env=add(env,scale(white,spec))
 const bounce=depth<1?trace(p,r,depth+1):null
 const base=scale(hit.col,brightness)
 const gloss=(hit.u?.39:.13)+rim*.68
 const col=add(scale(base,1-rim*.56),bounce?scale(bounce,gloss):add(scale(env,hit.u?1.55:1),scale([.64,.71,1],rim*.9)))
 return col.map(v=>Math.max(0,Math.min(1,v)))
}
const W=1080,H=420,buf=Buffer.alloc((4*W+1)*H)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let color=[0,0,0],hits=0
 for(let a=0;a<4;a++){
  const shade=trace([(i+(a%2)*.5)/2,(j+Math.floor(a/2)*.5)/2,500],[0,0,-1])
  if(shade){color=add(color,shade);hits++}
 }
 const p=(4*W+1)*j+1+i*4
 if(hits)for(let k=0;k<3;k++)buf[p+k]=Math.round(255*Math.pow(color[k]/hits,.76))
 buf[p+3]=Math.round(hits*255/4)
}
const int=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
const chunk=(tag,v)=>{const b=Buffer.concat([Buffer.from(tag),v]);return Buffer.concat([int(v.length),b,int(crc32(b))])}
writeFileSync('assets/lattice.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(W),int(H),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]))

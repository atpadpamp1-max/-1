import {parse} from './formula.js'
const abs=n=>n<0n?-n:n
const gcd=(a,b)=>b===0n?abs(a):gcd(b,a%b)
const reduceRow=r=>{const d=r.reduce(gcd,0n)||1n;return r.map(x=>x/d)}
// Fraction-free elimination. A single free variable fixes all coefficient ratios.
export function nullVector(matrix){
 let a=matrix.map(r=>r.map(BigInt)),n=a[0].length,pivots=[]
 for(let j=0;j<n;j++){
  let i=pivots.length,k=a.findIndex((r,t)=>t>=i&&r[j]!==0n)
  if(k<0)continue
  ;[a[i],a[k]]=[a[k],a[i]]
  for(let t=0;t<a.length;t++)if(t!==i&&a[t][j]){
   a[t]=reduceRow(a[t].map((x,c)=>a[i][j]*x-a[t][j]*a[i][c]))
  }
  pivots.push(j)
 }
 if(pivots.length!==n-1)throw Error('No unique balance. Check species, charge and reaction sides.')
 const free=a[0].findIndex((_,j)=>!pivots.includes(j))
 let v=Array(n).fill(0n)
 v[free]=pivots.reduce((m,j,i)=>m*abs(a[i][j]),1n)
 pivots.forEach((j,i)=>v[j]=-v[free]*a[i][free]/a[i][j])
 return reduceRow(v).map(x=>{if(!Number.isSafeInteger(Number(x)))throw Error('Coefficients too large');return Number(x)})
}
export function matrixOf(species,leftCount){
 const signs=species.map((s,i)=>i<leftCount?1:-1)
 const keys=[...new Set(species.flatMap(s=>Object.keys(s.atoms)))]
 return [...keys.map(e=>species.map((s,i)=>signs[i]*(s.atoms[e]||0))),species.map((s,i)=>signs[i]*s.q)]
}
export function verify(left,right,coeff){
 const species=[...left,...right].map(parse)
 const matrix=matrixOf(species,left.length)
 const masses=species.map((s,i)=>s.mass*coeff[i])
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const before=sum(masses.slice(0,left.length)),after=sum(masses.slice(left.length))
 const rows=matrix.map(row=>row.reduce((n,x,i)=>n+BigInt(x)*BigInt(coeff[i]),0n)===0n)
 const charge=rows.pop()
 return {atoms:rows.every(Boolean),charge,mass:Math.abs(before-after)<1e-10*Math.max(before,1),before,after}
}
export function balance(left,right){
 if(!left.length||!right.length)throw Error('Both sides are required')
 const c=nullVector(matrixOf([...left,...right].map(parse),left.length))
 if(c.some(x=>x<=0))throw Error('No positive balance with these species')
 const check=verify(left,right,c)
 if(!check.atoms||!check.charge||!check.mass)throw Error('Conservation check failed')
 return {left,right,c,check}
}
// Add solvent species and electrons on whichever side is required by conservation.
export function half(from,to,medium='acidic'){
 const supplied=[...from,...to].map(x=>parse(x).key)
 const helpers=['H2O',medium==='acidic'?'H^+':'OH^-','e^-'].filter(f=>!supplied.includes(f)&&!(f==='H2O'&&supplied.includes('H2O2')&&supplied.includes('O2')))
 const all=[...supplied,...helpers]
 const c=nullVector(matrixOf(all.map(parse),from.length))
 if(c[0]<0)c.forEach((v,i)=>c[i]=-v)
 if(c.slice(0,supplied.length).some(v=>v<=0))throw Error('Check half-reaction direction')
 const l=[...from],r=[...to]
 helpers.forEach((f,i)=>{const v=c[i+supplied.length];if(v)(v<0?l:r).push(f)})
 return balance(l,r)
}
export function combine(h1,h2){
 const net=new Map()
 const signed=h=>h.c[h.left.concat(h.right).indexOf('e^-')]*(h.left.includes('e^-')?1:-1)
 const a=signed(h1),b=signed(h2)
 if(!(a*b<0))throw Error('One half must release electrons and the other consume them')
 const e=Math.abs(a*b)/Number(gcd(BigInt(a),BigInt(b)))
 for (const h of [h1,h2]) h.left.concat(h.right).forEach((f,i)=>net.set(f,(net.get(f)||0)+h.c[i]*e/Math.abs(signed(h))*(i<h.left.length?1:-1)))
 const side=s=>[...net].filter(([,n])=>s*n>0).map(([f])=>f)
 return {equation:balance(side(1),side(-1)),e}
}

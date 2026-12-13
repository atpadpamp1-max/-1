import {parse} from './formula.js'
import {lookup,stateFor} from '../data/species.js'
import {checkChoice} from './oxidation.js'
export const NA=6.02214076e23, Rgas=.08205736608
export const units=['mol','mmol','g','mg','L','mL','mol/L']
const positive=v=>Number.isFinite(+v)&&+v>0
export function quantity(row,env){
 const s=lookup(row.f)
 checkChoice(s,row.ox)
 const state=s.phase||row.state||stateFor(s.key)
 const C=Number(row.C),amount=Number(row.amount),u=row.unit,T=+env.temp+273.15,P=+env.pressure
 if(!positive(amount)||!units.includes(u))throw Error('Enter a positive quantity and a valid unit')
 if(!positive(T)||!positive(P))throw Error('Temperature or pressure out of range')
 const gasPerMol=Rgas*T/P
 let n,volume
 if(u==='g'||u==='mg')n=amount/(u==='mg'?1000:1)/s.mass
 if(u==='mol'||u==='mmol')n=amount/(u==='mmol'?1000:1)
 if(u==='L'||u==='mL'){
  volume=amount/(u==='mL'?1000:1)
  if(state==='g')n=volume/gasPerMol
  else if(state==='aq'&&positive(C))n=C*volume
  else throw Error('Volume requires a gas or an aqueous solution with molarity')
 }
 if(u==='mol/L'){
  if(state!=='aq'||!positive(row.ml))throw Error('Molarity needs aqueous state and solution volume in mL')
  volume=+row.ml/1000;n=amount*volume
 }
 if(state==='aq'&&positive(C)&&!volume)volume=n/C
 if(state==='g')volume=n*gasPerMol
 if(!positive(n)||!positive(n*s.mass)||!positive(n*NA)||volume!=null&&!positive(volume))throw Error('Quantity out of numerical range')
 return {...s,state,n,volume,conc:state==='aq'&&volume?n/volume:null,massG:n*s.mass,particles:n*NA,row}
}
export function convert(row,u,env){
 const a=quantity(row,env)
 const v={mol:a.n,mmol:a.n*1000,g:a.massG,mg:a.massG*1000,L:a.volume,mL:a.volume*1000,'mol/L':a.conc}[u]
 if(!positive(v))throw Error('Conversion requires a compatible phase and concentration')
 return {...row,unit:u,amount:+v.toPrecision(13),C:a.conc??row.C,ml:a.conc?+(a.volume*1000).toPrecision(13):row.ml}
}
export function stoich(eq,inputs,env,rule={}){
 const left=eq.left.map((f,i)=>{
  const items=inputs.filter(s=>s.key===f)
  if(!items.length)throw Error('Missing amount')
  const n=items.reduce((a,b)=>a+b.n,0),c=eq.c[i]
  return {...items[0],n,c,items,ratio:n/c,massG:items[0].mass*n,particles:n*NA}
 })
 const extent=left.reduce((x,s)=>Math.min(x,s.ratio),Infinity)
 for(const a of left){
  a.limiting=Math.abs(a.ratio/extent-1)<1e-10
  a.remaining=a.limiting?0:Math.max(0,a.n-a.c*extent)
 }
 const basis=left.reduce((sum,s)=>sum+s.c*s.mass,0)
 const right=eq.right.map((f,i)=>{
  const s=parse(f),c=eq.c[i+left.length],n=c*extent,state=stateFor(f,rule)
  return {...s,state,c,n,massG:n*s.mass,particles:n*NA,economy:100*c*s.mass/basis,gas:state==='g'?n*Rgas*(+env.temp+273.15)/env.pressure:null}
 })
 const solutions=inputs.filter(a=>a.state==='aq')
 const liters=solutions.length&&solutions.every(s=>s.volume)?solutions.reduce((v,s)=>v+s.volume,0):null
 if(liters)for(const s of right)if(s.state==='aq')s.conc=s.n/liters
 return {left,right,extent,basis,liters}
}

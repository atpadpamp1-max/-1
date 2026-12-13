import {parse} from './formula.js'
import {half,combine} from './balance.js'
import {periodic} from '../data/elements.js'
const special={
 H2O2:{H:1,O:-1},'Fe3O4':{Fe:[2,3],O:-2},'NH4NO3':{N:[-3,5],H:1,O:-2},'C2H4':{C:-2,H:1},'[CH2CH2]':{C:-2,H:1},
 'CH3COOH':{C:[-3,3],H:1,O:-2},'CH3COO^-':{C:[-3,3],H:1,O:-2},CH3COONa:{C:[-3,3],H:1,O:-2,Na:1},
 C2H5OH:{C:[-3,-1],H:1,O:-2},CH3COOC2H5:{C:[-3,3,-1,-3],H:1,O:-2},
 'K4[Fe(CN)6]':{K:1,Fe:2,C:2,N:-3},'[Fe(CN)6]^4-':{Fe:2,C:2,N:-3},
 '[Fe(CN)6]^3-':{Fe:3,C:2,N:-3},'[Ag(NH3)2]^+':{Ag:1,N:-3,H:1},
 'NH4Cl':{N:-3,H:1,Cl:-1},'CuSO4·5H2O':{Cu:2,S:6,O:-2,H:1},
 'Cu(NO3)2':{Cu:2,N:5,O:-2},AgNO3:{Ag:1,N:5,O:-2},AgCl:{Ag:1,Cl:-1}
}
export const alternatives={Fe:[2,3],Cu:[1,2],Mn:[2,3,4,6,7],Cr:[2,3,6],S:[-2,0,4,6],N:[-3,-2,-1,0,1,2,3,4,5],O:[-2,-1,0],H:[-1,0,1]}
export function choices(e){return [...new Set([0,...(alternatives[e]||periodic[e].ox.split(',').map(Number))])].sort((a,b)=>a-b)}
export function oxidation(input){
 const {key,atoms,q}=parse(input)
 if(special[key])return special[key]
 const keys=Object.keys(atoms)
 if(keys.length===1)return {[keys[0]]:q/atoms[keys[0]]}
 const fixed={K:1,Na:1,Li:1,Mg:2,Ba:2,Ca:2,Zn:2,Al:3,F:-1}
 if(!atoms.F)fixed.O=-2
 if(keys.some(k=>['O','Cl','Br','I','N','C','S','F','P'].includes(k)))fixed.H=1
 if(!atoms.O&&!atoms.F)Object.assign(fixed,{Cl:-1,Br:-1,I:-1})
 if(/^(Cu|Fe)SO4$/.test(key))fixed.S=6
 if(/^(Na|K|Ba)2?SO4$/.test(key))fixed.S=6
 const unknown=keys.filter(k=>fixed[k]==null)
 let rest=q
 const out={}
 for(const k of keys)if(fixed[k]!=null){out[k]=fixed[k];rest-=fixed[k]*atoms[k]}
 if(unknown.length===1){
  const k=unknown[0],v=rest/atoms[k]
  if(Number.isInteger(v)&&choices(k).includes(v))out[k]=v
 }
 if(!unknown.length&&rest!==0)return {}
 return out
}
export function checkChoice(s,choice){
 if(!choice)return
 const [atom,v]=choice.split(':')
 if(![oxidation(s.key)[atom]].flat().includes(+v))throw Error('Oxidation state conflicts with the species or cannot be assigned. Change the formula or charge.')
}
export function analyzeRedox(rule){
 if(!rule.redox)return null
 const [a,b,c,d,Ea,Ec]=rule.redox
 const ox=half([a],[b],rule.medium||'acidic'),red=half([c],[d],rule.medium||'acidic')
 const {e,equation}=combine(ox,red)
 const changes=[[a,b],[c,d]].map(([f,g])=>{
  const before=oxidation(f),after=oxidation(g)
  const el=Object.keys(before).find(k=>after[k]!=null&&after[k]!==before[k])
  if(!el)throw Error('Missing redox assignment for '+f)
  return {el,start:before[el],end:after[el],delta:after[el]-before[el]}
 })
 return {ox,red,e,equation,changes,reducer:a,oxidizer:c,Ea,Ec,E:Ea==null||Ec==null?null:Ec-Ea}
}

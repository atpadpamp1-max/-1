import {periodic} from '../data/elements.js'
export const chargeText=q=>q?'^'+(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'-'):''
export function normalize(raw){
 return String(raw).trim().replace(/−/g,'-').replace(/[₀-₉]/g,d=>d.charCodeAt(0)-8320)
 .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g,s=>'^'+[...s].map(c=>'0123456789+-'['⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'.indexOf(c)]).join(''))
 .replace(/[.⋅]/g,'·')
}
const fail=msg=>{throw Error(msg)}
function count(s){
 if(!s)return 1
 if(s[0]==='0'||!Number.isSafeInteger(+s))fail('Invalid atom count')
 return +s
}
export function parse(input){
 let body=normalize(input)
 const phase=body.match(/\((aq|g|l|s)\)$/)?.[1]
 if(phase)body=body.slice(0,-phase.length-2).trim()
 if(body==='e^-'||body==='e-')return {key:'e^-',body:'e',atoms:{},mass:0,q:-1}
 let q=0
 const suffix=body.match(/\^(\d*)([-+])$/)||body.match(/(?<=^(?:[A-Z][a-z]?|\[.+\]))(\d+)([-+])$/)||body.match(/()([-+])$/)
 if(suffix){
  q=count(suffix[1])*(suffix[2]==='+'?1:-1)
  body=body.slice(0,suffix.index)
 }
 if(!body||body.length>4096)fail('Enter a formula of 1–4096 characters')
 const atoms={}
 function merge(target,items,k){
  for(const [symbol,n] of Object.entries(items)){
   const sum=(target[symbol]||0)+k*n
   if(!Number.isSafeInteger(sum))fail('Atom count exceeds numerical precision')
   target[symbol]=sum
  }
 }
 for(const [i,part] of body.split('·').entries()){
  let p=0
  function number(){
   const digits=part.slice(p).match(/^\d+/)?.[0]||''
   p+=digits.length
   return count(digits)
  }
  function group(end='',depth=0){
   if(depth>64)fail('Groups nested too deeply')
   const a={}
   while(p<part.length&&part[p]!==end){
    const close=part[p]==='('?')':part[p]==='['?']':''
    if(close){
     p++
     const nested=group(close,depth+1)
     merge(a,nested,number())
    }else{
     const sym=part.slice(p).match(/^[A-Z][a-z]?/)?.[0]
     if(!sym||!periodic[sym])fail('Unknown element or invalid formula syntax')
     p+=sym.length
     merge(a,{[sym]:1},number())
    }
   }
   if(!Object.keys(a).length||end&&part[p++]!==end)fail('Empty or unclosed group')
   return a
  }
  const k=i?number():1
  merge(atoms,group(),k)
 }
 const mass=Object.entries(atoms).reduce((m,[e,n])=>m+n*periodic[e].mass,0)
 if(q>Object.entries(atoms).reduce((z,[e,n])=>z+n*periodic[e].z,0))fail('Charge exceeds total nuclear charge')
 return {key:body+chargeText(q),body,atoms,mass,q,phase}
}
export const splitSide=s=>s.trim().split(/\s+\+\s+/).map(f=>f.replace(/^\d+\s*/,''))

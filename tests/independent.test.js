import test from 'node:test'
import assert from 'node:assert/strict'
import {rules,categories} from '../data/rules.js'
import {predict,rowFor,example,UNKNOWN,MISSING,NO} from '../engine/predict.js'
import {parse} from '../engine/formula.js'
import {oxidation} from '../engine/oxidation.js'
const near=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<tol,`${x} ≠ ${y}`)
const run=(s,opts={})=>predict(s.split(' ').map(f=>rowFor(f)),opts)
const named=s=>{const r=rules.find(r=>r.left.join(' ')===s),{rows,env}=example(r);return predict(rows,env)}
test('all categories have at least one model and all input signatures are unique',()=>{
 assert.deepEqual(Object.keys(categories).filter(k=>!rules.some(r=>r.cats.includes(k))),[])
 assert.equal(new Set(rules.map(r=>[...r.left].sort().join())).size,rules.length)
})
test('mole, particle and mass inventory with deliberate excess across the full library',()=>{
 for(const model of rules){
  const {rows,env}=example(model)
  if(model.diprotic||model.carbonate)rows[1].amount*=1.2
  else if(rows.length>1&&!model.weak)rows[0].amount*=1.2
  const res=predict([...rows].reverse(),env)
  assert.equal(res.status,'ok',String(model.left))
  const {left,right,basis}=res.st
  const sum=(a,key)=>a.reduce((s,x)=>s+x[key],0)
  const remaining=left.reduce((s,x)=>s+x.remaining*x.mass,0)
  near(sum(left,'massG'),sum(right,'massG')+remaining)
  near(sum(right,'economy'),100)
  for(const item of right){
   near(item.massG/item.mass,item.n)
   near(item.particles/6.02214076e23,item.n)
   near(item.economy*.01*basis,item.mass*item.c)
  }
  const charge=atoms=>atoms.reduce((v,s)=>v+s.c*parse(s.key).q,0)
  assert.equal(charge(left),charge(right))
  const total=(atoms,e)=>atoms.reduce((v,s)=>v+s.c*(parse(s.key).atoms[e]||0),0)
  for(const e of new Set(left.concat(right).flatMap(a=>Object.keys(a.atoms))))assert.equal(total(left,e),total(right,e))
 }
})
test('independent reference calculations and equilibrium roots',()=>{
 const r=named('CH4 O2')
 near(r.t.H,-890.57)
 near(r.t.S,-243)
 near(r.t.G,-818.117,.01)
 near(named('N2 H2').t.H,-91.8)
 near(named('C2H4 H2O').t.H,-44.17)
 near(named('C2H5OH').t.H,44.17)
 near(named('N2 H2').t.K,5.6e5,4e4)
 near(named('Zn CuSO4').t.G,-212.04,.1)
 const a=named('AgNO3 CaCl2')
 near(a.t.Qsp,(2/30)**2)
 near(a.t.eqMol,2-30*Math.sqrt(1.6e-10))
 near(named('Na2CO3 HCl').st.right[2].gas,24.4654,.001)
 const b=named('NH3 H2O')
 near(b.t.pH,11.125,.001)
 near(b.t.eqMol**2/(.1-b.t.eqMol),1.8e-5,1e-12)
})
test('input, light, pressure, medium, solvent and catalyst change outcomes',()=>{
 for(const [s,env,status] of [
  ['AgNO3 NaCl',{light:true},UNKNOWN],['AgNO3 NaCl',{temp:50},UNKNOWN],['HCl NaOH',{pressure:0},MISSING],
  ['Cu HCl',{},NO],['Cu HCl',{oxygen:true},UNKNOWN],['NaCl KCl',{solvent:'ethanol'},UNKNOWN],
  ['MnO4^- Fe^2+ H^+',{medium:'neutral'},UNKNOWN],['HCl NaOH',{medium:'acidic',pH:10},MISSING],
  ['CuSO4 Zn',{catalyst:'unspecified'},UNKNOWN],['HCl NaOH',{temp:0},UNKNOWN]
 ])assert.equal(run(s,env).status,status)
 const a=run('NaOH NaOH HCl')
 near(a.st.left[1].remaining,1)
 assert.equal(run('MnO4^- SO3^2- H2O',{medium:'neutral'}).z.e,6)
 assert.equal(oxidation('Cr2O7^2-').Cr,6)
 assert.equal(oxidation('[Fe(CN)6]^3-').Fe,3)
 assert.equal(oxidation('NH4^+').N,-3)
 assert.equal(oxidation('SO3^2-').S,4)
 assert.equal(oxidation('MnO4^2-').Mn,6)
})
test('manual equations do not inherit prediction status',()=>{
 const res=predict([rowFor('Fe'),rowFor('O2')],{},['Fe2O3'])
 assert.deepEqual(res.eq.c,[4,3,2]);assert.ok(res.manual)
 assert.equal(res.status,UNKNOWN)
 near(res.st.right[0].massG,79.8435)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {rules} from '../data/rules.js'
import {elements} from '../data/elements.js'
import {example,predict,rowFor,defaults,MISSING,UNKNOWN,NO} from '../engine/predict.js'
import {parse} from '../engine/formula.js'
import {balance,half,verify} from '../engine/balance.js'
import {oxidation} from '../engine/oxidation.js'
import {quantity,convert} from '../engine/stoich.js'
import {nernst,strongPH} from '../engine/thermo.js'
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,`${x} ≠ ${y}`)
const run=(...f)=>predict(f.map(s=>rowFor(s)))
test('periodic data, grouping, hydrates and charges',()=>{
 assert.equal(elements.length,118)
 elements.forEach((e,i)=>{assert.equal(e.z,i+1);assert.ok(parse(e.symbol).mass>0)})
 near(parse('CuSO4·5H2O').mass,249.677)
 near(parse('Ca(OH)₂').mass,74.092)
 assert.deepEqual(parse('K4[Fe(CN)6]').atoms,{K:4,Fe:1,C:6,N:6})
 for(const [s,q] of [['[Fe(CN)6]4-',-4],['SO₄²⁻',-2],['NH4+',1],['Fe3+',3],['Cl-(aq)',-1]])assert.equal(parse(s).q,q)
 for(const s of ['Mg()2','H2O·','Zz4','Mg[Cl)','h2o','2Na','C0','H^2+','<br>','H++'])assert.throws(()=>parse(s))
})
test('every preset conserves atoms, charge, mass and electrons',()=>{
 for(const rule of rules){
  const {rows,env}=example(rule),r=predict(rows,env)
  assert.equal(r.status,'ok',rule.left+' '+r.reason)
  for(const e of [r.eq,r.ions.full,r.ions.net,...(r.z?[r.z.ox,r.z.red,r.z.equation]:[])]){
   const v=verify(e.left,e.right,e.c)
   assert.ok(v.atoms&&v.charge&&v.mass)
  }
  if(r.z){
   const dict=e=>Object.fromEntries(e.left.concat(e.right).map((k,i)=>[k,e.c[i]*(i<e.left.length?1:-1)]))
   assert.deepEqual(dict(r.ions.net),dict(r.z.equation))
  }
  for(const f of rule.left.concat(rule.right)){
   const s=parse(f),states=oxidation(f)
   assert.equal(Object.entries(s.atoms).reduce((v,[e,n])=>v+(Array.isArray(states[e])?states[e].reduce((a,b)=>a+b):n*states[e]),0),s.q,f)
  }
 }
})
test('independent acid quantities and conversions',()=>{
 const acid={...rowFor('HCl'),unit:'mL',amount:50,C:.2},base={...rowFor('NaOH'),unit:'mmol',amount:15}
 const r=predict([base,acid])
 near(r.st.extent,.01);near(r.st.right[0].massG,.5844);near(r.st.left[1].remaining,.005)
 near(r.t.pH,12.39794,1e-5);near(r.t.H,-55.83);near(r.t.G,-79.891,0.01)
 near(run('HCl','NaOH').t.pH,7)
 near(strongPH(.1),1)
 for(const u of ['g','mg','mmol','L','mol/L'])near(quantity(convert(acid,u,defaults),defaults).n,.01)
 near(quantity({...rowFor('O2'),unit:'L',amount:24.4654},defaults).n,1,1e-5)
 assert.equal(run('H2SO4','NaOH').status,UNKNOWN)
 assert.deepEqual(run('HCl','NaOH').ions.spectators,['Cl^-','Na^+'])
})
test('precipitation, dilution and no reaction',()=>{
 const r=run('AgNO3','NaCl')
 near(r.t.Qsp,.0025);near(r.t.eqMol, .9997470178);near(r.st.right[0].massG,143.32)
 assert.equal(predict(['AgNO3','NaCl'].map(f=>({...rowFor(f),C:1e-6}))).status,NO)
 assert.equal(run('NaCl','KNO3').status,NO)
 assert.equal(run('Cu','ZnSO4').status,NO)
 assert.equal(run('NaCl','AgNO3','KCl').matches.length,2)
})
test('balanced redox potentials, acidic, neutral and basic',()=>{
 const r=run('Zn','CuSO4')
 near(r.z.E,1.0988);near(nernst(r.z.E,2,100,298.15),1.03964,1e-5)
 assert.equal(run('MnO4^-','Fe^2+','H^+').z.e,5)
 assert.deepEqual(run('MnO4^-','Fe^2+','H^+').eq.c,[1,5,8,1,5,4])
 assert.equal(run('MnO4^-','SO3^2-','H2O').z.e,6)
 assert.deepEqual(half(['MnO4^-'],['MnO2'],'basic').c,[1,2,3,1,4])
 assert.equal(run('Cu^+').z.e,1)
 assert.equal(oxidation('K4[Fe(CN)6]').Fe,2)
 assert.equal(oxidation('KMnO4').Mn,7)
 assert.equal(oxidation('FeCl3').Fe,3)
 assert.equal(predict([{...rowFor('FeCl2'),ox:'Fe:3'},rowFor('NaOH')]).status,MISSING)
 assert.throws(()=>balance(['Fe^2+'],['Fe^3+']))
 assert.throws(()=>balance(['C','O2'],['CO','CO2']))
})
test('equilibrium, insufficient and unsupported inputs',()=>{
 const r=predict([{...rowFor('CH3COOH'),amount:.1},{...rowFor('H2O'),amount:55.5}])
 near(r.t.pH,2.87528,.001);assert.ok(r.t.eqMol<r.st.extent)
 assert.equal(run('MnO4^-','Fe^2+').status,MISSING)
 assert.equal(run('He','C6H12O6').status,UNKNOWN)
 assert.equal(run('Xx1','NaOH').status,MISSING)
 assert.equal(run('Fe^9+').status,MISSING)
 assert.equal(predict([rowFor('NaOH'),rowFor('HCl')],{temp:-300}).status,MISSING)
 assert.deepEqual(balance(['C2H6','O2'],['CO2','H2O']).c,[2,7,4,6])
})

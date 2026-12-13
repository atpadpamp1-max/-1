import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Molecule,inspect,loadStructure,getInchi,conformer,catalog} from '../engine/molecules.js'
import {models,organicPredict,preset,smilesFor,pathway} from '../engine/carbon.js'
import {parse} from '../engine/formula.js'
test('graph checks, stereochemistry and format round trips',async()=>{
 for(const sample of catalog)assert.ok(inspect(Molecule.fromSmiles(sample.smiles)).mass>0)
 for(const [s,group] of [['CCO','Alcohol'],['COC','Ether'],['CC(=O)O','Carboxylic acid'],['Oc1ccccc1','Phenol'],['CC(C)=O','Ketone'],['C#CC','Alkyne'],['CC(=O)[O-]','Carboxylate'],['CCN','Amine'],['C1CO1','Epoxide']]){
  const m=await loadStructure(s),r=inspect(m);assert.ok(r.groups.includes(group))
  const restored=await loadStructure(r.mol);assert.equal(inspect(restored).id,r.id)
 }
 for(const s of ['CCO','C[C@H](O)C(=O)O','C/C=C/C','C/C=C\\C','CC=CC','c1ccccc1']){
  const m=await loadStructure(s),out=await getInchi(m)
  assert.equal((await getInchi(await loadStructure(out.inchi))).inchi,out.inchi)
 }
 await assert.rejects(loadStructure('C(C)(C)(C)(C)C'))
 await assert.rejects(loadStructure('C1CC'))
 assert.equal(inspect(await loadStructure('CC(=O)[O-]')).q,-1)
 assert.match(inspect(await loadStructure('C[C@H](O)C(=O)O')).stereo[0],/S/)
 assert.match(inspect(await loadStructure('C/C=C\\C')).stereo[0],/Z/)
 const xyz=conformer(Molecule.fromSmiles('CCO'),readFileSync('vendor/resources.json','utf8'))
 assert.equal(xyz.atoms.length,9);assert.equal(xyz.bonds.length,8)
})
test('organic graph identities independently agree with both equation sides',async()=>{
 for(const [i,r] of models.entries()){
  const out=await organicPredict(preset(i))
  assert.equal(out.status,'ok');assert.ok(out.eq.check.charge&&out.eq.check.mass&&out.eq.check.atoms)
  for(const f of out.eq.left.concat(out.eq.right)){
   const mol=Molecule.fromSmiles(smilesFor(f))
   assert.deepEqual(parse(mol.getMolecularFormula().formula).atoms,parse(f).atoms)
   assert.equal(Array.from({length:mol.getAllAtoms()},(_,a)=>mol.getAtomCharge(a)).reduce((x,y)=>x+y),parse(f).q)
  }
  assert.notEqual((await organicPredict({...preset(i),condition:'light'})).status,'ok')
 }
 const a=await organicPredict({...preset(7),n1:.5,n2:1})
 assert.equal(a.st.extent,.5);assert.ok(Math.abs(a.st.right[0].massG-44.053)<.001)
 assert.notEqual((await organicPredict({...preset(0),text:'C1CC1'})).status,'ok')
 assert.equal(pathway({power:'strong',substrate:'tertiary',beta:true})[0],'E2')
 assert.equal(pathway({power:'nuc',substrate:'methyl',beta:false})[0],'SN2')
})

import {mechanisms,trace,grade,validateStep,applyPairs} from '../engine/arrows.js'
import {lessons} from '../data/lessons.js'
import {problems} from '../ui/org3d.js'
test('mapped electron-pair steps and invalid alternatives',()=>{
 for(const m of mechanisms){
  const states=trace(m),first=validateStep(m,states[0])
  for(const [i,s] of m.steps.entries()){
   const v=validateStep(m,states[i+1])
   assert.equal(v.q,first.q);assert.deepEqual(v.counts,first.counts)
   const q=states[i+1].charges[s.move[0][0]]
   assert.equal(grade(m,i,s.move,q,s.kind),'')
   assert.ok(grade(m,i,s.move,q+1,s.kind))
   assert.ok(grade(m,i,s.move,q,'wrong'))
   assert.throws(()=>applyPairs(m,states[i],s.move.slice(0,1)))
  }
 }
 assert.deepEqual(trace(mechanisms[4]).at(-1).bonds,{ab:1,bc:2,de:1,bf:1,dg:1})
})
test('stereochemical key and curriculum records',async()=>{
 for(const [s,k] of problems)assert.ok(inspect(await loadStructure(s)).stereo[0].endsWith(k))
 for(const l of lessons)assert.ok(l.title&&l.en&&l.ar&&l.question&&l.answer&&l.advanced)
})

import {spectra,composition,weak,activation,optics,inferCHO} from '../engine/analysis.js'
import {edges,groups,routes} from '../data/transform.js'
import {named} from '../data/named.js'
test('reference links, spectral formulas and mathematical checks',()=>{
 assert.equal(new Set(named.map(x=>x.id)).size,174)
 for(const [a,b,,m] of edges)assert.ok(groups[a]&&groups[b]&&(m===undefined||models[m]))
 for(const r of routes)assert.ok(models[r.steps[0]].products.some(k=>[models[r.steps[1]].from,models[r.steps[1]].reagent].includes(k)))
 for(const [s,,smi,h] of spectra){assert.equal(parse(s).atoms.H,h.reduce((v,p)=>v+p[1],0));assert.ok(Math.abs(inspect(Molecule.fromSmiles(smi)).mass-parse(s).mass)<0.03)}
 assert.equal(composition('C6H6').dbe,4);assert.equal(composition('C6H6').emp,'CH')
 assert.equal(inferCHO(.46,.88,.54,46.07).f,'C2H6O')
 assert.ok(Math.abs(weak(.01,4.76,9.25).pH-3.389)<.002)
 assert.equal(optics(8,2,4,2,.1).ee,60);assert.ok(Math.abs(activation(.01,298,.02,310)-44.37)<.05)
})

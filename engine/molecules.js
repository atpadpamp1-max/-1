import * as OCL from '../vendor/openchemlib.js'
import {inchiFromMolfile,oclMoleculeFromInchi} from '../vendor/inchi-js.js'
import {chargeText,parse} from './formula.js'
export const {Molecule,CanvasEditor}=OCL
const isomers=new Map()
export const catalog=[]
function register(smiles,name,condensed='',key=condensed){
 const m=Molecule.fromSmiles(smiles)
 const entry={smiles,name,condensed,key}
 isomers.set(m.getIDCode(),entry)
 catalog.push(entry)
}
const roots='meth eth prop but pent hex hept oct non dec undec dodec'.split(' ')
for(const [i,root] of roots.entries()){
 const c='C'.repeat(i+1),prefix=i===0?'':i===1?'CH3':i===2?'CH3CH2':'CH3(CH2)'+(i-1)
 register(c,root+'ane',i?prefix+'CH3':'CH4')
 register(c+'O',root+(i<2?'anol':'an-1-ol'),(i?prefix+'CH2':'CH3')+'OH')
 register(c+'=O',root+'anal',(prefix||'H')+'CHO')
 register(c+'(=O)O',root+'anoic acid',(prefix||'H')+'COOH')
 if(i){
  const p=i===1?'':i===2?'CH3':i===3?'CH3CH2':'CH3(CH2)'+(i-2)
  register(c.slice(1)+'=C',root+(i===1?'ene':i===2?'ene':'-1-ene'),p+'CH=CH2')
  register(c.slice(1)+'#C',root+(i===1?'yne':i===2?'yne':'-1-yne'),p+'C≡CH')
 }
 if(i>=2)register('C1'+c.slice(1)+'1','cyclo'+root+'ane','cyclo-(CH2)'+(i+1))
}
for(const l of `
CCO|ethanol|CH3CH2OH|C2H5OH
C=C|ethene|CH2=CH2|C2H4
C=CC|propene|CH2=CHCH3|C3H6
CC|ethane|CH3CH3|C2H6
CCC|propane|CH3CH2CH3|C3H8
C=O|methanal|HCHO
CC(=O)O|ethanoic acid|CH3COOH
CC=O|ethanal|CH3CHO
CO|methanol|CH3OH
C#C|ethyne|HC≡CH|C2H2
COC|methoxymethane|CH3OCH3
CCOCC|ethoxyethane|CH3CH2OCH2CH3
CCOC|methoxyethane|CH3OCH2CH3
CC(C)O|propan-2-ol|CH3CH(OH)CH3
CC(C)=O|propan-2-one|CH3COCH3
CCOC(C)=O|ethyl ethanoate|CH3COOCH2CH3|CH3COOC2H5
COC(C)=O|methyl ethanoate|CH3COOCH3
CCC(=O)OC|methyl propanoate|CH3CH2COOCH3
CC(=O)[O-]|ethanoate|CH3COO⁻|CH3COO^-
CC(=O)N|ethanamide|CH3CONH2
CC#N|ethanenitrile|CH3CN
CC(C)C|2-methylpropane|(CH3)3CH
CC(C)(C)O|2-methylpropan-2-ol|(CH3)3COH
CC(C)=C|2-methylpropene|(CH3)2C=CH2|C4H8
CC(C)Br|2-bromopropane|CH3CHBrCH3
CCBr|bromoethane|CH3CH2Br
CBr|bromomethane|CH3Br
CCCl|chloroethane|CH3CH2Cl
C/C=C/C|(E)-but-2-ene|trans-CH3CH=CHCH3
C/C=C\\C|(Z)-but-2-ene|cis-CH3CH=CHCH3
CCC(C)O|butan-2-ol|CH3CH(OH)CH2CH3
CCC(C)=O|butan-2-one|CH3COCH2CH3
CC(O)CC=O|3-hydroxybutanal|CH3CH(OH)CH2CHO
CC(O)C(=O)O|2-hydroxypropanoic acid|CH3CH(OH)COOH
C[C@@H](O)C(=O)O|(2R)-2-hydroxypropanoic acid|CH3CH(OH)COOH
C[C@H](O)C(=O)O|(2S)-2-hydroxypropanoic acid|CH3CH(OH)COOH
NCC(=O)O|2-aminoethanoic acid|H2NCH2COOH
C[C@@H](C(=O)O)N|(2S)-2-aminopropanoic acid|CH3CH(NH2)COOH
CCN|ethanamine|CH3CH2NH2
c1ccccc1|benzene|C6H6
Cc1ccccc1|methylbenzene|C6H5CH3
Oc1ccccc1|phenol|C6H5OH
Nc1ccccc1|aniline|C6H5NH2
O=C(O)c1ccccc1|benzoic acid|C6H5COOH
O=Cc1ccccc1|benzaldehyde|C6H5CHO
n1ccccc1|pyridine|C5H5N
c1ccoc1|furan|C4H4O
C1CO1|oxirane|(CH2)2O
OCCO|ethane-1,2-diol|HOCH2CH2OH
OCC(O)CO|propane-1,2,3-triol|HOCH2CH(OH)CH2OH
C=CC=C|buta-1,3-diene|CH2=CHCH=CH2|C4H6
C1=CCCCC1|cyclohexene|cyclo-(CH2)4CH=CH|C6H10
`.trim().split('\n'))register(...l.split('|'))
export const identify=m=>isomers.get(m.getIDCode())
export function inspect(m){
 if(!m||!m.getAllAtoms())throw Error('Draw or import a molecule.')
 if(m.getAllAtoms()>350)throw Error('Editor analysis is limited to 350 explicit atoms.')
 m.ensureHelperArrays(Molecule.cHelperCIP)
 let q=0
 const atoms=[],groups=new Set(),stereo=[]
 for(let i=0;i<m.getAllAtoms();i++){
  const label=m.getAtomLabel(i),charge=m.getAtomCharge(i)
  if(!/^[A-Z][a-z]?$/.test(label)||!m.getAtomicNo(i)||m.getAtomMass(i))throw Error('Query atoms and isotopic labels are outside the mass model.')
  q+=charge
  const a={i,label,charge,h:m.getAllHydrogens(i),ar:m.isAromaticAtom(i),edges:[]}
  atoms.push(a)
  const p=m.getAtomCIPParity(i)
  if(p)stereo.push(label+(i+1)+' · '+(['','R','S','?'][p]))
 }
 for(let i=0;i<m.getAllBonds();i++){
  const a=atoms[m.getBondAtom(0,i)],b=atoms[m.getBondAtom(1,i)],n=m.getBondOrder(i),ar=m.isAromaticBond(i)
  a.edges.push({a:b,n});b.edges.push({a,n})
  if(ar)groups.add('Aromatic ring')
  if(!ar&&a.label==='C'&&b.label==='C'&&n>1)groups.add(n===2?'Alkene':'Alkyne')
  const p=m.getBondCIPParity(i)
  if(p)stereo.push((a.i+1)+'–'+(b.i+1)+' · '+(['','E','Z','?'][p]))
 }
 try{m.validate()}catch(err){if(!q||!String(err.message).includes('unbalanced atom charge'))throw Error(String(err.message).split(': ').pop())}
 const has=(a,l,n=1)=>a.edges.some(x=>x.a.label===l&&x.n===n)
 const carbonyl=a=>a.label==='C'&&has(a,'O',2)
 for(const a of atoms){
  const {label:l,edges:e,h,charge}=a,cs=e.filter(x=>x.a.label==='C'&&x.n===1).map(x=>x.a)
  const v=e.reduce((s,x)=>s+x.n,0)
  if(l==='C'&&v>4||l==='N'&&v>(charge===1?4:3)||l==='O'&&v>2+charge||l==='H'&&v>1)
   throw Error('Valence exceeded at '+l+(a.i+1))
  if(l==='O'){
   if(h&&cs.length&&!cs.some(carbonyl))groups.add(cs[0].ar?'Phenol':'Alcohol')
   if(cs.length===2){
    if(cs.every(carbonyl))groups.add('Anhydride')
    else if(cs.some(carbonyl))groups.add('Ester')
    else if(!a.ar)groups.add(m.getAtomRingSize(a.i)===3?'Epoxide':'Ether')
   }
  }
  if(l==='C'){
   if(carbonyl(a)){
    const ox=e.find(x=>x.n===1&&x.a.label==='O')?.a
    if(ox?.h)groups.add('Carboxylic acid')
    else if(ox?.charge===-1)groups.add('Carboxylate')
    else if(has(a,'N'))groups.add('Amide')
    else if(has(a,'Cl'))groups.add('Acyl chloride')
    else if(!ox){if(h&&h+cs.length===2)groups.add('Aldehyde');else if(cs.length===2)groups.add('Ketone');else groups.add('Carbonyl')}
   }else{
    if(has(a,'N',3))groups.add('Nitrile')
    if(!a.ar&&has(a,'N',2))groups.add('Imine')
    if(e.some(x=>['F','Cl','I','Br'].includes(x.a.label)))groups.add(a.ar?'Aryl halide':'C–halogen')
    const os=e.filter(x=>x.a.label==='O'&&x.n===1)
    if(os.length===2&&os.some(x=>x.a.edges.filter(y=>y.a.label==='C').length===2))groups.add(os.some(x=>x.a.h)?'Hemiacetal':'Acetal')
   }
  }
  if(l==='N'){
   if(a.ar)groups.add('Aromatic nitrogen')
   else if(charge===1&&e.filter(x=>x.a.label==='O').length===2)groups.add('Nitro')
   else if(cs.length&&!cs.some(carbonyl)&&e.every(x=>x.n===1&&['C','H'].includes(x.a.label)))groups.add(charge>0?'Ammonium':'Amine')
  }
 }
 if(atoms.every(a=>['C','H'].includes(a.label))&&!groups.size)groups.add(m.getRingSet().getSize()?'Cycloalkane':'Alkane')
 const formula=m.getMolecularFormula().formula,details=parse(formula+chargeText(q))
 return {...details,q,formula,groups:[...groups],stereo,entry:identify(m),smiles:m.toIsomericSmiles(),mol:m.toMolfile(),id:m.getIDCode()}
}
export async function loadStructure(text){
 const s=text.trim()
 if(!s||s.length>100000)throw Error('Enter a single structure.')
 let m
 if(s.startsWith('InChI=')){
  const out=await oclMoleculeFromInchi(s,OCL)
  if(!out.molecule||out.returnCode<0)throw Error('Invalid InChI')
  m=out.molecule
  // InChI normalization can omit geometry. Never accept a changed stereo layer.
  const same=async x=>{
   try{const a=inspect(x);return (await getInchi(x)).inchi===s&&(await getInchi(Molecule.fromSmiles(a.smiles))).inchi===s}catch{return false}
  }
  if(!await same(m)){
   const copy=Molecule.fromMolfile(m.toMolfile())
   copy.ensureHelperArrays(Molecule.cHelperCIP)
   const candidates=[copy]
   if(!s.includes('/b')){
    const unknown=Molecule.fromSmiles(m.toIsomericSmiles())
    candidates.push(unknown)
   }else{
    for(let i=0;i<copy.getBonds();i++)if(copy.getBondOrder(i)===2&&!copy.isRingBond(i)){
     // Reflect one branch about the double bond, then verify the exact identifier.
     const x=copy.getCompactCopy(),a=x.getBondAtom(0,i),b=x.getBondAtom(1,i)
     x.ensureHelperArrays(Molecule.cHelperCIP)
     const dx=x.getAtomX(b)-x.getAtomX(a),dy=x.getAtomY(b)-x.getAtomY(a)
     const seen=new Set([a,b]),todo=[b]
     for(const u of todo)for(let j=0;j<x.getConnAtoms(u);j++){
      const k=x.getConnAtom(u,j);if(!seen.has(k)){seen.add(k);todo.push(k)}
     }
     for(const k of todo.slice(1)){
      const f=2*((x.getAtomX(k)-x.getAtomX(a))*dy-(x.getAtomY(k)-x.getAtomY(a))*dx)/(dx*dx+dy*dy)
      x.setAtomX(k,x.getAtomX(k)-f*dy);x.setAtomY(k,x.getAtomY(k)+f*dx)
     }
     candidates.push(Molecule.fromMolfile(x.toMolfile()))
    }
   }
   m=null
   for(const candidate of candidates)if(await same(candidate)){m=candidate;break}
   if(!m)throw Error('InChI did not round-trip with its original stereo and charge. Import an isomeric SMILES or MOL instead.')
  }
 }else if(/V[23]000/.test(s)){
  if(s.includes('$$$$'))throw Error('Import one MOL record at a time.')
  m=Molecule.fromMolfile(text)
 }else{
  const entry=catalog.find(x=>x.name.toLowerCase()===s.toLowerCase()||x.condensed===s)
  if(!entry&&(/\s|>|[<>*]/.test(s)||s.length>1200))throw Error('Check the SMILES or select a listed name.')
  m=Molecule.fromSmiles(entry?.smiles||s)
 }
 inspect(m)
 return m
}
export const getInchi=async m=>{
 const result=await inchiFromMolfile(m.toMolfile())
 if(!result.inchi)throw Error(result.message||'No InChI available.')
 return result
}
let initialized=false
export function conformer(m,data,seed=42){
 if(!initialized){OCL.Resources.register(data);initialized=true}
 if(m.getAtoms()>65||m.getFragments().length!==1)throw Error('Choose a single structure with at most 65 heavy atoms.')
 const c=new OCL.ConformerGenerator(seed).getOneConformerAsMolecule(m.getCompactCopy())
 if(!c)throw Error('No conformer found.')
 const atoms=Array.from({length:c.getAllAtoms()},(_,i)=>({el:c.getAtomLabel(i),xyz:[c.getAtomX(i),c.getAtomY(i),c.getAtomZ(i)]}))
 const bonds=Array.from({length:c.getAllBonds()},(_,i)=>[c.getBondAtom(0,i),c.getBondAtom(1,i),c.getBondOrder(i)])
 return {atoms,bonds,mol:c.toMolfile()}
}

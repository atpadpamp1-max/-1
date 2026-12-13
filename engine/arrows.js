import {parse} from './formula.js'
// Vertex keys are stable atom maps. Each vertex includes spectator hydrogens or a fixed methyl group.
const O=(x,y,l='O')=>[l,x,y],step=(move,kind,note)=>({move:move.split(' '),kind,note})
export const mechanisms=[
 {name:'SN2 · methyl displacement|إحلال الميثيل',v:{a:O(104,132,'OH'),b:O(329,132,'CH3'),c:O(557,132,'Br')},edges:['bc'],q:{a:-1},steps:[
 step('a>b bc>c','concerted','A hydroxide lone pair enters the C–Br antibonding orbital as bromide departs. Backside geometry inverts the center, but three equal H atoms make this methyl center achiral.|يدخل زوج من الهيدروكسيد في المدار المضاد للترابط ويغادر البروميد. يحدث انقلاب هندسي لكن الكربون هنا غير كيرالي.')],transition:'[ HO ⋯ CH₃ ⋯ Br ]⁻‡'},
 {name:'Proton transfer · ethanoic acid|انتقال البروتون',v:{a:O(70,150,'CH3'),b:O(206,150,'C'),c:O(206,46),d:O(328,150),e:O(430,150,'H'),f:O(575,150,'OH')},edges:['ab','bc','bc','bd','de'],q:{f:-1},steps:[
 step('f>e de>d','proton','Hydroxide takes the acidic proton while the O–H pair stays on the carboxyl oxygen. The negative charge is delocalized in ethanoate.|يأخذ الهيدروكسيد البروتون ويستقر زوج الرابطة على أكسجين الكربوكسيل. تتوزع الشحنة في الإيثانوات.')]},
 {name:'Resonance · ethanoate|رنين الإيثانوات',v:{a:O(122,130,'CH3'),b:O(315,130,'C'),c:O(477,54),d:O(477,206)},edges:['ab','bc','bc','bd'],q:{d:-1},steps:[
 step('d>b bc>c','resonance','Form a π bond with one oxygen pair while the other π pair returns to oxygen. Nuclei are fixed. These are contributors to a single hybrid, not sequential species.|يشكّل زوج الأكسجين رابطة باي ويعود زوج باي الآخر إلى الأكسجين. الأنوية ثابتة والصيغ تمثل هجينًا واحدًا.')]},
 {name:'Carbonyl hydration · ethanal|إماهة الإيثانال',v:{a:O(74,174,'CH3'),b:O(230,174,'CH'),c:O(230,64),d:O(421,174,'OH'),e:O(375,64,'H'),f:O(535,64,'OH')},edges:['ab','bc','bc','ef'],q:{d:-1},steps:[
 step('d>b bc>c','tetrahedral','Hydroxide adds to the electrophilic carbon. Move the π electrons onto oxygen in the same step to preserve the octet.|يضيف الهيدروكسيد إلى الكربون الفقير بالإلكترونات. انقل زوج باي إلى الأكسجين في الخطوة نفسها لحفظ الثمانية.'),
 step('c>e ef>f','proton','The tetrahedral alkoxide takes a proton from water. This regenerates hydroxide and gives a geminal diol. Hydration is reversible.|يأخذ الألكوكسيد بروتونًا من الماء فيتجدد الهيدروكسيد ويتكون ثنائي كحول على الكربون نفسه. الإماهة عكوسة.')]},
 {name:'Ester hydrolysis · methyl ethanoate|حلمهة إيثانوات الميثيل',v:{a:O(150,76,'CH3'),b:O(262,142,'C'),c:O(291,39),d:O(440,142),e:O(558,142,'CH3'),f:O(250,240),g:O(417,240,'H')},edges:['ab','bc','bc','bd','de','fg'],q:{f:-1},steps:[
 step('f>b bc>c','tetrahedral','Hydroxide adds, producing a tetrahedral oxyanion. Both oxygen substituents are still attached.|يضيف الهيدروكسيد مكونًا وسيطًا رباعي السطوح. تظل المجموعتان الأكسجينيتان مرتبطتين.'),
 step('c>b bd>d','collapse','A lone pair restores the carbonyl as the acyl–O bond releases methoxide. This is acyl substitution.|يعود زوج حر لتكوين الكربونيل وتُكسر رابطة الأسيل مع الأكسجين ويغادر الميثوكسيد.'),
 step('d>g fg>f','proton','Methoxide deprotonates the acid. The carboxylate and methanol are the basic-medium endpoint.|ينزع الميثوكسيد بروتون الحمض. الكربوكسيلات والميثانول ناتجا الوسط القاعدي.')]}
]
const key=(a,b)=>[a,b].sort().join('')
export const initialState=m=>({bonds:m.edges.reduce((v,id)=>({...v,[id]:(v[id]||0)+1}),{}),charges:{...m.q}})
export function validateStep(m,state){
 const q=Object.values(state.charges).reduce((s,n)=>s+n,0),start=Object.values(m.q).reduce((s,n)=>s+n,0)
 if(q!==start)throw Error('Charge is not conserved.')
 const counts={},pairs={}
 for(const [id,[frag]] of Object.entries(m.v)){
  const atoms=parse(frag).atoms
  for(const [el,n] of Object.entries(atoms))counts[el]=(counts[el]||0)+n
  const bonds=Object.entries(state.bonds).reduce((s,[k,n])=>s+(k.includes(id)?n:0),0)
  const expected=atoms.C?4-(atoms.H||0):atoms.O?2-(atoms.H||0)+(state.charges[id]||0):atoms.Br?1+(state.charges[id]||0):1
  if(bonds!==expected||atoms.C&&state.charges[id])throw Error('Incorrect valence at '+id.toUpperCase()+' · '+frag)
  pairs[id]=atoms.O?2-(state.charges[id]||0):atoms.Br?3-(state.charges[id]||0):0
 }
 return {q,counts,pairs}
}
export function applyPairs(m,state,moves){
 const {counts,pairs}=validateStep(m,state),bonds={...state.bonds},charges={...state.charges}
 for(const move of moves){
  const [s,d]=move.split('>')
  if(!m.v[d]||s===d)throw Error('Finish at a different atom.')
  if(s.length===1){
   if(!pairs[s])throw Error('Start at an available lone pair or bond.')
   pairs[s]--
   const k=key(s,d);bonds[k]=(bonds[k]||0)+1
   charges[s]=(charges[s]||0)+1
  }else{
   if(!state.bonds[s]||!bonds[s]||!s.includes(d))throw Error('Return a breaking bond pair to one of its atoms.')
   if(--bonds[s]===0)delete bonds[s]
   const other=s.replace(d,'');charges[other]=(charges[other]||0)+1
  }
  charges[d]=(charges[d]||0)-1
 }
 const result={bonds,charges}
 if(JSON.stringify(counts)!==JSON.stringify(validateStep(m,result).counts))throw Error('Atoms changed.')
 return result
}
export const trace=m=>m.steps.reduce((acc,s)=>[...acc,applyPairs(m,acc.at(-1),s.move)],[initialState(m)])
export function grade(m,i,moves,q,kind){
 const state=trace(m)[i],expected=m.steps[i]
 if(!moves.length)return 'Draw the two electron-pair arrows first.|ارسم سهمي الزوجين أولًا.'
 try{applyPairs(m,state,moves)}catch(e){return e.message}
 if(moves.slice().sort().join()!==expected.move.slice().sort().join())return 'Conservation alone is insufficient. Recheck donor and acceptor.|تحقق من المانح والمستقبل بعد فحص الحفظ.'
 const next=trace(m)[i+1],at=expected.move[0][0]
 if(q===''||+q!==(next.charges[at]||0))return 'Recount nonbonding electrons and half of bonding electrons on the marked atom.|أعد عد الإلكترونات الحرة ونصف إلكترونات الروابط على الذرة المحددة.'
 if(kind!==expected.kind)return 'Check for an intermediate, proton movement or inversion. Which bonds change together?|افحص الوسيط أو انتقال البروتون أو الانقلاب. أي روابط تتغير معًا؟'
 return ''
}

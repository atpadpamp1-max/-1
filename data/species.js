import {elements,periodic} from './elements.js'
import {parse,normalize} from '../engine/formula.js'
export const species={}
for(const e of elements)species[e.symbol]={name:e.name,state:e.state.toLowerCase().includes('gas')?'g':e.state==='Liquid'?'l':'s'}
const lines=`
HCl|Hydrochloric acid|حمض الهيدروكلوريك|H^+ Cl^-
HNO3|Nitric acid|حمض النيتريك|H^+ NO3^-
H2SO4|Sulfuric acid|حمض الكبريتيك|H^+ H^+ SO4^2-
NaOH|Sodium hydroxide|هيدروكسيد الصوديوم|Na^+ OH^-
KOH|Potassium hydroxide|هيدروكسيد البوتاسيوم|K^+ OH^-
Ca(OH)2|Calcium hydroxide|هيدروكسيد الكالسيوم|Ca^2+ OH^- OH^-
NaCl|Sodium chloride|كلوريد الصوديوم|Na^+ Cl^-
KCl|Potassium chloride|كلوريد البوتاسيوم|K^+ Cl^-
NaNO3|Sodium nitrate|نترات الصوديوم|Na^+ NO3^-
KNO3|Potassium nitrate|نترات البوتاسيوم|K^+ NO3^-
Ca(NO3)2|Calcium nitrate|نترات الكالسيوم|Ca^2+ NO3^- NO3^-
Ba(NO3)2|Barium nitrate|نترات الباريوم|Ba^2+ NO3^- NO3^-
Mg(NO3)2|Magnesium nitrate|نترات المغنيسيوم|Mg^2+ NO3^- NO3^-
Zn(NO3)2|Zinc nitrate|نترات الزنك|Zn^2+ NO3^- NO3^-
CaCl2|Calcium chloride|كلوريد الكالسيوم|Ca^2+ Cl^- Cl^-
Na2SO4|Sodium sulfate|كبريتات الصوديوم|Na^+ Na^+ SO4^2-
K2SO4|Potassium sulfate|كبريتات البوتاسيوم|K^+ K^+ SO4^2-
AgNO3|Silver nitrate|نترات الفضة|Ag^+ NO3^-
BaCl2|Barium chloride|كلوريد الباريوم|Ba^2+ Cl^- Cl^-
Na2CO3|Sodium carbonate|كربونات الصوديوم|Na^+ Na^+ CO3^2-
NaHCO3|Sodium bicarbonate|بيكربونات الصوديوم|Na^+ HCO3^-
CuSO4|Copper(II) sulfate|كبريتات النحاس الثنائي|Cu^2+ SO4^2-
ZnSO4|Zinc sulfate|كبريتات الزنك|Zn^2+ SO4^2-
MgSO4|Magnesium sulfate|كبريتات المغنيسيوم|Mg^2+ SO4^2-
FeSO4|Iron(II) sulfate|كبريتات الحديد الثنائي|Fe^2+ SO4^2-
Cu(NO3)2|Copper(II) nitrate|نترات النحاس الثنائي|Cu^2+ NO3^- NO3^-
CuCl2|Copper(II) chloride|كلوريد النحاس الثنائي|Cu^2+ Cl^- Cl^-
FeCl2|Iron(II) chloride|كلوريد الحديد الثنائي|Fe^2+ Cl^- Cl^-
FeCl3|Iron(III) chloride|كلوريد الحديد الثلاثي|Fe^3+ Cl^- Cl^- Cl^-
MgCl2|Magnesium chloride|كلوريد المغنيسيوم|Mg^2+ Cl^- Cl^-
ZnCl2|Zinc chloride|كلوريد الزنك|Zn^2+ Cl^- Cl^-
CH3COONa|Sodium acetate|أسيتات الصوديوم|Na^+ CH3COO^-
NH4Cl|Ammonium chloride|كلوريد الأمونيوم|NH4^+ Cl^-
CH3COOH|Acetic acid|حمض الخليك
NH3|Ammonia|الأمونيا
H2O2|Hydrogen peroxide|فوق أكسيد الهيدروجين
AgCl|Silver chloride|كلوريد الفضة||s
BaSO4|Barium sulfate|كبريتات الباريوم||s
CaCO3|Calcium carbonate|كربونات الكالسيوم||s
Cu(OH)2|Copper(II) hydroxide|هيدروكسيد النحاس الثنائي||s
Fe(OH)2|Iron(II) hydroxide|هيدروكسيد الحديد الثنائي||s
Fe(OH)3|Iron(III) hydroxide|هيدروكسيد الحديد الثلاثي||s
MnO2|Manganese dioxide|ثاني أكسيد المنغنيز||s
CuSO4·5H2O|Copper(II) sulfate pentahydrate|كبريتات النحاس خماسية الماء||s
K4[Fe(CN)6]|Potassium ferrocyanide|فيروسيانايد البوتاسيوم||s
KMnO4|Potassium permanganate|برمنغنات البوتاسيوم
H2O|Water|الماء||l
H2|Hydrogen gas|الهيدروجين||g
N2|Nitrogen gas|النيتروجين||g
O2|Oxygen gas|الأكسجين||g
CO2|Carbon dioxide|ثاني أكسيد الكربون||g
CH4|Methane|الميثان||g
C2H4|Ethene|الإيثين||g
[CH2CH2]|Polyethylene repeat unit|وحدة تكرار البولي إيثيلين||s
C2H5OH|Ethanol|الإيثانول||l
CH3COOC2H5|Ethyl acetate|أسيتات الإيثيل||l
C6H12O6|Glucose (composition)|الغلوكوز||s
I2|Iodine|اليود||s
H^+|Hydrogen ion|أيون الهيدروجين
H3O^+|Hydronium|الهيدرونيوم
OH^-|Hydroxide|الهيدروكسيد
Fe^2+|Iron(II) ion|أيون الحديد الثنائي
Fe^3+|Iron(III) ion|أيون الحديد الثلاثي
Zn^2+|Zinc ion|أيون الزنك
Mg^2+|Magnesium ion|أيون المغنيسيوم
Cu^+|Copper(I) ion|أيون النحاس الأحادي
Cu^2+|Copper(II) ion|أيون النحاس الثنائي
Mn^2+|Manganese(II) ion|أيون المنغنيز الثنائي
MnO4^-|Permanganate|البرمنغنات
MnO4^2-|Manganate|المنغنات
Cr2O7^2-|Dichromate|ثنائي الكرومات
Cr^3+|Chromium(III) ion|أيون الكروم الثلاثي
Ag^+|Silver ion|أيون الفضة
Cl^-|Chloride|الكلوريد
I^-|Iodide|اليوديد
SO4^2-|Sulfate|الكبريتات
SO3^2-|Sulfite|الكبريتيت
CO3^2-|Carbonate|الكربونات
NH4^+|Ammonium|الأمونيوم
CH3COO^-|Acetate|الأسيتات
[Ag(NH3)2]^+|Diamminesilver(I)|ثنائي أمين الفضة
[Fe(CN)6]^4-|Hexacyanidoferrate(II)|سداسي سيانيد الحديد الثنائي
NO3^-|Nitrate|النترات
`
for(const line of lines.trim().split('\n')){
 const [key,name,ar,ions,state='aq']=line.split('|')
 species[key]={name,ar,state,ions:ions?.split(' ')}
}
const aliases={'hydrogen':'H2','oxygen':'O2','nitrogen':'N2','iodine':'I2','baking soda':'NaHCO3','salt':'NaCl','sodium hydrogen carbonate':'NaHCO3','copper sulfate':'CuSO4','ethanoic acid':'CH3COOH','acetate ion':'CH3COO^-','ammonium ion':'NH4^+','aluminium':'Al','sulphur':'S'}
export function resolve(input){
 const v=normalize(input)
 if(Object.hasOwn(species,v))return v
 const name=v.toLowerCase().replaceAll('sulph','sulf')
 return Object.hasOwn(aliases,name)?aliases[name]:Object.keys(species).find(k=>species[k].name.toLowerCase()===name||species[k].ar===v)||v
}
export function stateFor(f,rule){
 return rule?.states?.[f]||species[f]?.state||(/[-+−⁺⁻]$/.test(f)?'aq':'s')
}
export function lookup(f){
 const s=parse(resolve(f))
 if(s.body==='e')throw Error('Electrons belong in half-equations')
 if(s.q&&periodic[s.body]&&!species[s.key]&&!periodic[s.body].ox.split(',').map(Number).includes(s.q))
  throw Error('Unlisted monatomic charge. Check the ion.')
 const known=Object.keys(species).filter(k=>k.includes('^')&&k.split('^')[0]===s.body)
 if(s.q&&known.length&&!known.includes(s.key)&&!periodic[s.body])throw Error('Charge conflicts with the listed ion')
 return s
}
export function ionic(eq,rule){
 const expand=(list,offset)=>{
  const result=new Map()
  list.forEach((f,i)=>{
   const parts=(stateFor(f,rule)==='aq'&&species[f]?.ions)||[f]
   parts.forEach(k=>result.set(k,(result.get(k)||0)+eq.c[i+offset]))
  })
  return result
 }
 const a=expand(eq.left,0),b=expand(eq.right,eq.left.length)
 const pack=()=>({left:[...a.keys()],right:[...b.keys()],c:[...a.values(),...b.values()]})
 const full=pack(),spectators=[]
 for(const [k,v] of a)if(b.has(k)){
  const n=Math.min(v,b.get(k))
  spectators.push(k)
  for(const m of [a,b])if(m.get(k)===n)m.delete(k);else m.set(k,m.get(k)-n)
 }
 const net=pack()
 function gcd(x,y){return y?gcd(y,x%y):x}
 const d=net.c.reduce(gcd,0)||1
 net.c=net.c.map(x=>x/d)
 return {full,net,spectators}
}

import {rules,signature,noReaction} from '../data/rules.js'
import {stateFor,ionic,lookup} from '../data/species.js'
import {balance,verify} from './balance.js'
import {quantity,stoich} from './stoich.js'
import {analyzeRedox} from './oxidation.js'
import {thermo} from './thermo.js'
export const defaults={temp:25,pressure:1,solvent:'water',pH:'',medium:'auto',oxygen:false,light:false,catalyst:''}
export const rowFor=(f='',rule)=>({f,state:f?stateFor(f,rule):'aq',unit:'mol',amount:1,C:f==='Ca(OH)2'?0.01:0.1,ml:100,ox:''})
export function example(rule){
 const {c}=balance(rule.left,rule.right)
 return {rows:rule.left.map((f,i)=>({...rowFor(f,rule),amount:rule.weak?(f==='H2O'?55.5:0.1):c[i]})),env:{...defaults,oxygen:rule.left.includes('O2'),medium:rule.medium||'auto',solvent:rule.dry?'none':'water'}}
}
export const NO='NO REACTION EXPECTED',UNKNOWN='PREDICTION NOT VERIFIED',MISSING='INSUFFICIENT INFORMATION'
const stop=(status,reason,extra)=>({status,reason,...extra})
export function predict(rows,settings={},products=null){
 const env={...defaults,...settings}
 try{
  if(!rows.length||rows.some(r=>!r.f.trim()))return stop(MISSING,'Enter a formula in every row.|أدخل صيغة في كل صف.')
  if(env.temp===''||!Number.isFinite(+env.temp)||+env.temp<=-273.15||!(+env.pressure>0)||!Number.isFinite(+env.pressure))return stop(MISSING,'Check temperature and pressure.|تحقق من الحرارة والضغط.')
  const inputs=rows.map(r=>quantity(r,env)),keys=[...new Set(inputs.map(s=>s.key))],id=signature(keys)
  const find=rules.find(r=>signature(r.left)===id)
  if(products){
   products.forEach(lookup)
   const eq=balance(keys,products)
   return {status:UNKNOWN,manual:true,eq,inputs,st:stoich(eq,inputs,env),rule:{left:keys,right:products,cats:[]},env}
  }
  if(env.pH!==''&&(!Number.isFinite(+env.pH)||+env.pH<0||+env.pH>14))return stop(MISSING,'This dilute model accepts pH 0 to 14.|نطاق النموذج المخفف من صفر إلى ١٤.')
  const medium=env.pH===''?'auto':+env.pH===7?'neutral':+env.pH<7?'acidic':'basic'
  if(medium!=='auto'&&env.medium!=='auto'&&medium!==env.medium)return stop(MISSING,'pH and medium conflict.|تعارض بين قيمة الأس الهيدروجيني والوسط.')
  const actual=medium==='auto'?env.medium:medium
  if(env.solvent==='water'&&(+env.temp<1||+env.temp>95||env.pressure<.9||+env.pressure>10))return stop(UNKNOWN,'Liquid-water conditions are outside this classroom model.|الظروف خارج نطاق نموذج الماء السائل.')
  if(!find){
   if(env.solvent==='water'&&noReaction.some(k=>signature(k.split(' '))===id)&&inputs.every(a=>a.state===stateFor(a.key))&&!env.catalyst){
    if(keys.some(k=>k==='Ag'||k==='Cu')){
     if(env.oxygen&&keys.includes('HCl'))return stop(UNKNOWN,'Dissolved oxygen can enable corrosion. The nonoxidizing acid model excludes oxygen.|قد يسبب الأكسجين الذائب تآكلًا خارج نموذج الحمض غير المؤكسد.')
     return stop(NO,'The metal cannot spontaneously displace this ion under standard nonoxidizing conditions.|لا يزيح الفلز هذا الأيون تلقائيًا في الظروف القياسية غير المؤكسدة.')
    }
    return stop(NO,'The proposed salts remain dissolved. All ions cancel and there is no net ionic change.|تبقى الأملاح ذائبة وتُختزل جميع الأيونات دون تغير صافٍ.')
   }
   const matches=rules.filter(r=>r.left.every(k=>keys.includes(k)))
   if(matches.length)return stop(UNKNOWN,'Possible competing pathways. Select a subset to study it independently. Mixture selectivity is unknown.|توجد مسارات محتملة. اختبر كل مجموعة منفصلة إذ لا يُعرف انتقاء المزيج.',{matches})
   const more=rules.filter(r=>keys.every(k=>r.left.includes(k)))
   if(more.length)return stop(MISSING,'Additional species or medium required. Select a compatible example below.|تحتاج إلى أنواع أخرى أو تحديد الوسط. اختر مثالًا متوافقًا أدناه.',{matches:more})
   return stop(UNKNOWN,'No validated rule for this combination. Formula validity does not establish reactivity.|لا توجد قاعدة موثقة لهذا المزيج. صحة الصيغة لا تثبت التفاعل.')
  }
  const rule=find
  if(env.solvent!==(rule.dry?'none':'water')||inputs.some(s=>s.state!==stateFor(s.key,rule)))
   return stop(UNKNOWN,'Phase or solvent differs from the reference model. Load the reference conditions below.|يختلف الطور أو المذيب عن النموذج. حمّل الظروف المرجعية أدناه.',{matches:[rule]})
  if(env.catalyst.trim())return stop(UNKNOWN,'Catalyst-specific selectivity and kinetics have not been modeled.|لم تُنمذج حركية المحفز وانتقائيته.')
  if(env.light&&rule.right.includes('AgCl'))return stop(UNKNOWN,'Light can alter silver chloride. Photochemistry is outside the precipitation model.|يمكن للضوء تغيير كلوريد الفضة والكيمياء الضوئية خارج نموذج الترسيب.')
  if(actual==='acidic'&&(rule.Kf||rule.right.includes('CaCO3')||rule.right.some(k=>k.includes('(OH)'))))
   return stop(UNKNOWN,'Acid can consume the free base or ligand. Coupled equilibria are not quantified.|قد يستهلك الحمض القاعدة أو الربيطة الحرة. الاتزانات المترابطة غير محسوبة.')
  if(actual==='basic'&&(rule.left.includes('HCl')&&rule.redox||rule.left.includes('Fe^3+')||rule.left.some(k=>['CuSO4','Cu^2+','AgNO3','Cu^+'].includes(k))&&!rule.left.includes('NaOH')))
   return stop(UNKNOWN,'Hydroxide can compete for metal ions. This medium needs a separate speciation model.|قد ينافس الهيدروكسيد على الأيونات الفلزية. يلزم نموذج منفصل لهذا الوسط.')
  if(rule.medium==='acidic'&&env.pH!==''&&+env.pH>2)return stop(UNKNOWN,'The acidic redox model assumes a strongly acidic medium. Competing hydrolysis and oxides are unresolved.|يفترض نموذج الأكسدة والاختزال وسطًا شديد الحموضة. التحلل المائي والأكاسيد المنافسة غير محسوبة.')
  if(rule.medium==='acidic'&&['basic','neutral'].includes(actual)||rule.medium==='basic'&&(actual==='acidic'||+env.pH>11))
   return stop(UNKNOWN,'The oxidant can give different products in this medium.|قد يعطي المؤكسد نواتج مختلفة في هذا الوسط.')
  if(rule.dry&&(+env.temp!==25||actual!=='auto'))return stop(UNKNOWN,'Only the 25 °C reference endpoint without aqueous pH is tabulated.|يتوفر الحد المرجعي عند ٢٥ درجة دون أس هيدروجيني مائي.')
  if(rule.left.includes('O2')&&!env.oxygen)return stop(MISSING,'Oxygen is both excluded and listed.|الأكسجين مستبعد ومذكور في الوقت نفسه.')
  const eq=balance(rule.left,rule.right),st=stoich(eq,inputs,env,rule),ions=ionic(eq,rule),z=analyzeRedox(rule)
  for(const x of [ions.full,ions.net]){
   const v=verify(x.left,x.right,x.c)
   if(!v.atoms||!v.mass||!v.charge)throw Error('Ionic balance failed')
  }
  const t=thermo(rule,ions.net,z,st,env)
  if(rule.Ksp&&inputs.some(a=>a.conc>1))return stop(UNKNOWN,'Concentrated stocks are outside the ideal precipitation model.|المحاليل المركزة خارج نطاق نموذج الترسيب المثالي.')
  if(rule.Ksp&&!st.liters)return stop(MISSING,'Set each stock concentration to compare the ion product with Ksp.|أدخل التراكيز لمقارنة حاصل الأيونات بثابت الإذابة.')
  if(rule.Ksp&&t.Qsp!=null&&t.Qsp<=rule.Ksp)return stop(NO,'The mixed solution is unsaturated or just saturated. Qsp ≤ Ksp.|المحلول غير مشبع أو عند حد التشبع.',{t,rule})
  if(rule.Ksp&&!t.ref)return stop(UNKNOWN,'Ksp is only tabulated at 25 °C.|ثابت الإذابة متوفر عند ٢٥ درجة فقط.')
  if((rule.diprotic||rule.carbonate)&&st.left[1].ratio<st.left[0].ratio&&st.left[1].c>1)
   return stop(UNKNOWN,'Partial neutralization can leave intermediate ions. A single endpoint would be misleading.|قد يترك التعادل الجزئي أيونات وسيطة.')
  return {status:'ok',rule,eq,st,inputs,env,ions,z,t}
 }catch(error){return stop(MISSING,error.message,{invalid:true})}
}

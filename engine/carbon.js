import {balance} from './balance.js'
import {quantity,stoich} from './stoich.js'
import {parse} from './formula.js'
import {defaults,rowFor} from './predict.js'
import {loadStructure,inspect,Molecule,catalog} from './molecules.js'
export const modes={
 acid:'Acid catalysis|حفز حمضي',base:'Base catalysis|حفز قاعدي',none:'No added catalyst|دون محفز',surface:'Metal surface model|نموذج سطح فلزي'
}
export const media={water:'Aqueous|مائي',alcohol:'Alcohol-rich|غني بالكحول',ideal:'Formal model|نموذج صوري'}
export const systems={
 hydration:['Hydration','acid','water','Alkene protonation favors the more stable cation when there is a choice. Water captures it and deprotonation restores the catalyst.','تفضّل البروتنة الكربوكاتيون الأكثر استقرارًا عند وجود خيار. يهاجم الماء ثم يستعاد المحفز بفقد بروتون.','Alkene','Alcohol','Elimination competes. Rearrangements are possible in larger skeletons.'],
 hydrogen:['Hydrogenation','surface','ideal','Adsorption presents one alkene face to hydrogen on the surface. The simple model describes net syn addition.','يواجه أحد وجهي الألكين الهيدروجين على السطح. يصف النموذج إضافة من الوجه ذاته.','Alkene','Alkane','A second unsaturated group could compete for the surface.'],
 ester:['Fischer esterification','acid','alcohol','Carbonyl protonation facilitates alcohol addition. Proton transfers in a tetrahedral intermediate permit water loss and catalyst regeneration.','تسهل بروتنة الكربونيل إضافة الكحول. يسمح انتقال البروتونات في وسيط رباعي السطوح بفقد الماء واسترجاع المحفز.','Carboxylic acid','Ester','Reversible. Water and the free alcohol affect the reaction quotient.'],
 hydrolysis:['Ester hydrolysis','acid','water','Addition of water to the activated carbonyl and loss of alcohol through a tetrahedral intermediate reverse Fischer esterification.','تُعكس الأسترة بإضافة الماء إلى الكربونيل المنشط وخروج الكحول عبر وسيط رباعي السطوح.','Ester','Carboxylic acid','Esterification is the reverse pathway.'],
 sap:['Saponification','none','water','Hydroxide adds at acyl carbon. Collapse expels alkoxide. Proton transfer traps the carboxylate and produces alcohol.','يهاجم الهيدروكسيد كربون الأسيل ويخرج الألكوكسيد. ينتج عن انتقال البروتون الكربوكسيلات والكحول.','Ester','Carboxylate','Hydroxide is consumed. A neutral acid is not the final basic-medium product.'],
 sn2:['SN2 substitution','none','water','The nucleophile approaches opposite the leaving group. Bond formation and cleavage are concerted with inversion at the attacked carbon.','يقترب النيوكليوفيل من الجهة المقابلة للمجموعة المغادرة. تتكون رابطة وتنكسر أخرى بالتزامن مع انقلاب الترتيب.','Alkyl halide','Alcohol','β-Elimination needs a β-hydrogen. Solvation can slow anionic nucleophiles.'],
 aldol:['Aldol addition','base','water','A small equilibrium population of enolate attacks the carbonyl of a second ethanal. Proton transfer gives a β-hydroxy aldehyde.','يهاجم الإينولات كربونيل جزيء إيثانال ثان. يعطي انتقال البروتون ألدهيد بيتا هيدروكسي.','Aldehyde','β-Hydroxy aldehyde','Reversal and dehydration compete. The addition model does not give an isolated yield.'],
 da:['Diels–Alder','none','ideal','The diene must access s-cis. A concerted thermal [4+2] cycloaddition creates two σ bonds and one new π bond.','يجب أن يتخذ الدايين وضع s-cis. يُنشئ التفاعل الحلقي المتزامن رابطتي سيغما ورابطة باي جديدة.','Diene','Cycloalkene','Unactivated partners may react too slowly. This is a connectivity exercise.'],
 neutral:['Proton transfer','none','water','The acid transfers its carboxyl proton to hydroxide. The conjugate base delocalizes charge across both oxygen atoms.','ينتقل بروتون الكربوكسيل إلى الهيدروكسيد وتتوزع الشحنة على ذرتي الأكسجين.','Carboxylic acid','Carboxylate','Acidification restores the neutral acid.']
}
export const models=[]
const add=(kind,from,reagent,products,select,eq=false)=>models.push({kind,from,reagent,products:products.split(' '),select,eq})
add('hydration','C3H6','H2O','CH3CH(OH)CH3','Markovnikov connectivity favors propan-2-ol via the secondary cation. No new stereocenter.|رجحان بروبان-2-ول وفق ماركوفنيكوف عبر كربوكاتيون ثانوي. لا يتشكل مركز فراغي.',true)
add('hydration','C2H4','H2O','C2H5OH','The two alkene carbons are equivalent.|ذرتا كربون الرابطة المزدوجة متكافئتان.',true)
add('hydration','C4H8','H2O','(CH3)3COH','The tertiary carbocation gives the branched tertiary alcohol.|يعطي الكربوكاتيون الثالثي الكحول الثالثي المتفرع.',true)
for(const [a,b] of [['C2H4','C2H6'],['C3H6','C3H8'],['C4H8','(CH3)3CH'],['C6H10','C6H12']])
 add('hydrogen',a,'H2',b,'One isolated π bond. Addition from either face gives the same unlabeled product.|رابطة باي واحدة والوجهان يعطيان الناتج ذاته دون وسم.')
for(const [a,b,c] of [['CH3COOH','C2H5OH','CH3COOC2H5'],['CH3COOH','CH3OH','CH3COOCH3'],['CH3CH2COOH','CH3OH','CH3CH2COOCH3']]){
 add('ester',a,b,c+' H2O','One carboxyl group and one alcohol. The alcohol oxygen enters the ester in the standard pathway.|مجموعة كربوكسيل واحدة وكحول واحد. يدخل أكسجين الكحول في الإستر.',true)
 add('hydrolysis',c,'H2O',a+' '+b,'Acyl substitution restores the acid and alcohol.|يعيد الاستبدال الأسيلي الحمض والكحول.',true)
 if(a==='CH3COOH')add('sap',c,'OH^-','CH3COO^- '+b,'The acyl carbon accepts the nucleophile. Charge remains on ethanoate.|يستقبل كربون الأسيل النيوكليوفيل وتبقى الشحنة على الإيثانوات.')
}
add('neutral','CH3COOH','OH^-','CH3COO^- H2O','Proton transfer at O–H dominates over acyl substitution.|يغلب انتقال بروتون الهيدروكسيل على الاستبدال الأسيلي.')
add('sn2','CH3Br','OH^-','CH3OH Br^-','Methyl has no β-carbon and no stereocenter.|لا تحتوي مجموعة الميثيل على كربون بيتا أو مركز فراغي.')
add('sn2','CH3CH2Br','OH^-','C2H5OH Br^-','Primary carbon favors substitution. Ethene is a competing E2 product. No branching ratio is assumed.|يفضل الكربون الأولي الاستبدال. ينافسه تكوّن الإيثين بالحذف دون افتراض نسبة.')
add('aldol','CH3CHO','','CH3CH(OH)CH2CHO','One new stereocenter. Both enantiomers are expected with achiral partners.|مركز فراغي جديد. يُتوقع كلا المتماكبين المرآتيين في وسط غير كيرالي.',true)
add('da','C4H6','C2H4','C6H10','Symmetric partners give a single constitutional cycloadduct.|يؤدي التناظر إلى اتصال حلقي واحد.')
const mapping={
 'C6H12':'C1CCCCC1','H2O':'O','OH^-':'[OH-]','H2':'[H][H]','Br^-':'[Br-]'
}
export const smilesFor=f=>mapping[f]||catalog.find(c=>c.key===f)?.smiles
export const labelFor=f=>catalog.find(c=>c.key===f)?.name||({C6H12:'cyclohexane',H2O:'water','OH^-':'hydroxide',H2:'hydrogen','Br^-':'bromide'}[f]||f)
export const reactants=[...new Set(models.map(m=>m.from))]
export const reagents=[...new Set(models.map(m=>m.reagent))]
export function preset(index=0){
 const model=models[index], [,cat,medium]=systems[model.kind]
 return {text:smilesFor(model.from),reagent:model.reagent,cat,medium,condition:'standard',n1:1,n2:1,u1:'mol',u2:'mol'}
}
export async function organicPredict(v){
 const m=await loadStructure(v.text),s=inspect(m)
 const from=s.entry?.key
 const related=models.filter(r=>r.from===from)
 const rule=related.find(r=>r.reagent===v.reagent)
 const stop=reason=>({status:'PREDICTION NOT VERIFIED',s,reason,related})
 if(!rule)return stop('This structure and reagent pair has no reviewed model. A shared molecular formula does not identify an isomer.|لا يوجد نموذج لهذا التركيب والكاشف. الصيغة الجزيئية وحدها لا تحدد المتماكب.')
 const [title,cat,medium]=systems[rule.kind]
 if(v.cat!==cat||v.medium!==medium||v.condition!=='standard')return stop('The catalyst, medium or activation is outside this model. Other pathways may compete.|المحفز أو الوسط أو التنشيط خارج النموذج وقد تنافس مسارات أخرى.')
 const left=[from,v.reagent].filter(Boolean),eq=balance(left,rule.products)
 const rows=left.map((f,i)=>({...rowFor(f),unit:v['u'+(i+1)],amount:v['n'+(i+1)]}))
 const env={...defaults,solvent:medium==='water'?'water':'none'}
 const inputs=rows.map(r=>quantity(r,env))
 const st=stoich(eq,inputs,env,rule)
 // The formal organic models do not assign product phases, gas volumes or solution volumes.
 for(const a of st.right){a.gas=null;a.conc=null}
 return {s,eq,st,env,rule,title,rows,inputs,status:'ok'}
}
export function pathway({substrate,power,solvent,beta,anti=true,stabilized=false}){
 const methyl=substrate==='methyl',crowded=substrate==='tertiary'
 const ion=crowded||substrate==='secondary'||substrate==='benzylic'
 const basic=['strong','bulky'].includes(power),elim=beta&&!methyl
 if(stabilized&&basic&&elim)return ['E1cB','A stabilized carbanion and poor leaving group make stepwise elimination plausible. Confirm that proton loss can precede departure.|استقرار الكربانيون مع مجموعة مغادرة ضعيفة يسمح بحذف تدريجي. تحقق من إمكان نزع البروتون أولًا.']
 if(basic&&elim&&anti&&(crowded||power==='bulky'||substrate==='secondary'))return ['E2','A strong base and an anti-periplanar β-H support concerted elimination. Bulky bases often favor a less substituted alkene. Smaller bases often favor Zaitsev products.|تساعد القاعدة القوية والوضع المتعاكس على الحذف المتزامن. قد تفضل القواعد الضخمة الألكين الأقل استبدالًا.']
 if(!crowded&&power!=='weak'&&power!=='bulky')return ['SN2','Backside attack is accessible. A polar aprotic solvent often accelerates anionic attack. Inversion describes geometry, not an automatic R/S label change.|الهجوم الخلفي متاح. قد يسرّع المذيب القطبي غير البروتوني هجوم الأنيون. لا يستلزم الانقلاب تغيير رمز التهيئة.']
 if(ion&&solvent==='protic'&&power==='weak')return [elim?'SN1 / E1':'SN1','Solvent stabilization assists ionization. Rearrangements and ion pairs can alter substitution stereochemistry. E1 needs a β-H.|يساعد المذيب على التأين وقد تغير إعادة الترتيب والأزواج الأيونية النواتج. يلزم هيدروجين بيتا للحذف.']
 return ['Unresolved|غير محسوم','No robust preference. Check the leaving group, accessible geometry, steric crowding and solvent. Missing anti geometry suppresses ordinary E2.|تحقق من المجموعة المغادرة والوضع الفراغي والمذيب. غياب الوضع المتعاكس يضعف الحذف المتزامن المعتاد.']
}

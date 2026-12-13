import {read,save,t,esc,fmt,opts,head,kv,field,btn,$} from './common.js'
const topics=['Prediction|التنبؤ','Balancing|الوزن','Oxidation states|أعداد التأكسد','Redox balancing|وزن الأكسدة والاختزال','Limiting reagent|المتفاعل المحدد','Thermodynamics|الحرارة','Electrochemistry|الكهرباء','Equilibrium|الاتزان','Inorganic chemistry|الكيمياء غير العضوية']
const questions=[
 [0,'Which solid forms when equal volumes of 0.1 M AgNO₃ and NaCl mix? Enter its formula.|ما صيغة الراسب عند خلط حجمين متساويين من نترات الفضة وكلوريد الصوديوم بتركيز ٠٫١ مولاري؟','AgCl','Ag⁺ + Cl⁻ → AgCl. Qsp = 0.05² ≫ Ksp.','Compare free ion concentrations after mixing.|قارن تراكيز الأيونات الحرة بعد الخلط.'],
 [1,'Smallest coefficients in order, separated by spaces|المعاملات الصحيحة بالترتيب مفصولة بفراغات','4 3 2','2 × Fe₂O₃ = 4 Fe atoms + 6 O atoms','Start with the least common multiple of 2 and 3 oxygen atoms.|ابدأ بالمضاعف المشترك الأصغر لعددي ذرات الأكسجين.','Fe + O₂ → Fe₂O₃'],
 [2,'Oxidation number of Mn in permanganate?|عدد تأكسد المنغنيز في البرمنغنات؟',7,'x + 4(−2) = −1','The sum equals the ionic charge.|المجموع يساوي شحنة الأيون.','MnO₄⁻'],
 [3,'How many electrons does one dichromate ion accept when reduced to Cr(III) in acid?|كم إلكترونًا يكتسب أيون ثنائي الكرومات عند اختزاله إلى كروم ثلاثي في وسط حمضي؟',6,'2 × (6 − 3) = 6','Count both chromium atoms.|احسب ذرتي الكروم.','Cr₂O₇²⁻ → 2 Cr³⁺'],
 [4,'Maximum moles of water from 3 mol H₂ and 1 mol O₂?|أقصى مولات الماء من ٣ مول هيدروجين ومول أكسجين؟',2,'ξ = min(3/2,1/1) = 1 mol','Oxygen limits the extent. Multiply by the coefficient of water.|الأكسجين هو المحدد. اضرب في معامل الماء.','2 H₂ + O₂ → 2 H₂O'],
 [5,'Calculate ΔG° in kJ/mol at 300 K.|احسب طاقة غيبس بالكيلوجول لكل مول عند ٣٠٠ كلفن.',-20,'−50 − 300 × (−0.100) = −20','Convert J to kJ before using ΔG° = ΔH° − TΔS°.|حوّل الجول إلى كيلوجول أولًا.','ΔH° = −50 kJ/mol · ΔS° = −100 J/(mol K)'],
 [6,'Cell voltage for zinc oxidation and copper(II) reduction? Use the rounded data.|ما جهد الخلية لأكسدة الزنك واختزال النحاس الثنائي حسب القيم المقربة؟',1.10,'0.34 − (−0.76) = 1.10 V','Subtract the anode reduction potential without multiplying by coefficients.|اطرح جهد اختزال المصعد دون ضربه بمعامل.','E°(Cu²⁺/Cu) = +0.34 V · E°(Zn²⁺/Zn) = −0.76 V'],
 [7,'If K = 25, what is K for the reversed reaction?|إذا كان ثابت الاتزان ٢٥ فما قيمته للتفاعل العكسي؟',.04,'K′ = 1/25','Reversing the reaction inverts the activity ratio.|يعكس التفاعل نسبة الأنشطة.'],
 [8,'Coordination number of iron in hexacyanidoferrate(II)?|ما عدد التناسق للحديد في المعقد؟',6,'6 × 1 = 6','Six monodentate ligands each provide one donor atom.|تمنح كل ربيطة أحادية السن ذرة مانحة واحدة.','[Fe(CN)₆]⁴⁻'],
 [0,'Give the formula of the gas from bicarbonate and excess strong acid.|ما صيغة الغاز الناتج من البيكربونات وفائض الحمض القوي؟','CO2','HCO₃⁻ + H⁺ → CO₂ + H₂O','Protonation is followed by loss of carbon dioxide.|تتبع البروتنة عملية تحرر ثاني أكسيد الكربون.'],
 [1,'Smallest coefficients in order, separated by spaces|المعاملات الصحيحة بالترتيب مفصولة بفراغات','1 2 1 2','1 Ca, 2 Cl, 2 O, 4 H','Two hydroxides consume two protons.|تستهلك مجموعتا الهيدروكسيد بروتونين.','Ca(OH)₂ + HCl → CaCl₂ + H₂O'],
 [2,'Oxidation number of nitrogen in ammonium?|ما عدد تأكسد النيتروجين في الأمونيوم؟',-3,'x + 4 = 1','Hydrogen contributes +1 each.|يسهم كل هيدروجين بموجب واحد.','NH₄⁺'],
 [3,'Coefficient of H⁺ in the smallest balanced equation?|ما معامل البروتون بأصغر أعداد صحيحة؟',8,'MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O','Four oxygens require four waters and eight protons.|تحتاج ذرات الأكسجين الأربع إلى أربعة جزيئات ماء وثمانية بروتونات.','MnO₄⁻ + H⁺ + e⁻ → Mn²⁺ + H₂O'],
 [4,'Moles of ammonia left at maximum conversion of 2 mol NH₃ with 1.5 mol HCl?|كم مولًا من الأمونيا يبقى بعد التفاعل الكامل لمولين مع ١٫٥ مول من الحمض؟',.5,'2 − 1.5 = 0.5 mol','The reaction has a 1:1 ratio.|يتفاعل مول مقابل مول.','NH₃ + HCl → NH₄Cl'],
 [5,'At what T in K is ΔG° zero if ΔH° and ΔS° are constant?|عند أي حرارة بالكلفن تصبح طاقة غيبس القياسية صفرًا مع ثبات الإنثالبي والإنتروبيا؟',400,'T = 40000 / 100','At the crossover ΔH° = TΔS°.|عند هذه النقطة يتساوى الإنثالبي مع حاصل ضرب الحرارة والإنتروبيا.','ΔH° = 40 kJ/mol · ΔS° = 100 J/(mol K)'],
 [6,'How many moles of electrons reduce 0.35 mol Cu²⁺ to copper metal?|كم مول إلكترونات يلزم لاختزال ٠٫٣٥ مول نحاس ثنائي إلى فلز؟',.7,'0.35 × 2 = 0.70 mol','Each copper ion accepts two electrons.|يكتسب كل أيون نحاس إلكترونين.'],
 [7,'Estimate the molar solubility of a 1∶1 salt with Ksp = 10⁻⁸ in pure water.|قدّر الذائبية المولارية لملح أحادي التكافؤ بنسبة واحد لواحد وحاصل إذابة ١٠ أس سالب ثمانية في الماء النقي.',.0001,'s² = 10⁻⁸','Both ions have concentration s. Assume ideal behavior.|تركيز كلا الأيونين يساوي الذائبية في الحالة المثالية.'],
 [8,'Oxidation number of the silver center?|ما عدد تأكسد ذرة الفضة المركزية؟',1,'x + 2(0) = 1','Ammonia is a neutral ligand.|الأمونيا ربيطة متعادلة.','[Ag(NH₃)₂]⁺']
]
let idx=0,filter='all',answered=null
const log=()=>read('attempts',[])
export function training(){
 const history=log(),correct=history.filter(v=>v.ok).length,completed=new Set(history.map(v=>v.i))
 const errors=topics.map((_,j)=>history.filter(v=>!v.ok&&questions[v.i]?.[0]===j).length)
 const worst=errors.indexOf(Math.max(...errors)),[topic,title,answer,work,why,eq]=questions[idx]
 const stats={}
 history.forEach(a=>{const d=new Date(a.time).toLocaleDateString();stats[d]??=[0,0];stats[d][1]++;stats[d][0]+=Number(a.ok)})
 return `<section class="card content"><div class="metrics">${kv('Accuracy|الدقة',history.length?Math.round(correct/history.length*100)+'%':'—')}${kv('Completed|المكتملة',completed.size+' / '+questions.length)}${kv('Mistakes|الأخطاء',history.length-correct)}</div>
 <div class="spread">${field('Topic|الموضوع','<select id="topic">'+opts([['all','All topics|جميع المواضيع'],...topics.map((s,i)=>[i,s])],filter)+'</select>')}<span class="tag">${t(topics[topic])}</span></div>
 <h3>${idx+1}. ${t(title)}</h3>
 ${eq?`<div class="equation" dir="ltr">${eq}</div>`:''}
 ${answered==null?`<form id="answerForm"><input id="answer" class="wide" required aria-label="Answer" autocomplete="off" placeholder="${t('Your answer|إجابتك')}"><button class="primary">${t('Check answer|تحقق من الإجابة')}</button></form>`:`<div class="feedback"><h3>${t(answered.ok?'Correct|إجابة صحيحة':'Review the solution|راجع الحل')}</h3>${kv('Your answer|إجابتك',esc(answered.raw))}${kv('Solution|الحل',answer)}<p dir="ltr">${work}</p><p>${t(why)}</p>${btn('next','arrow','Next problem|السؤال التالي','primary')}</div>`}
 <h3>${t('Recommended practice|التدريب المقترح')}</h3>${errors[worst]?btn('practice:'+worst,'cap',topics[worst]+''):'<p>'+t('Complete a mixed set to identify weak topics.|أكمل مجموعة متنوعة لتحديد نقاط الضعف.')+'</p>'}
 ${errors.map((n,i)=>n?kv(topics[i],n+' ×'):'').join('')}
 <details><summary>${t('Progress by day · correct / attempts|التقدم اليومي · الصحيح / المحاولات')}</summary>${Object.entries(stats).map(([d,v])=>kv(d,v.join(' / '))).join('')}</details></section>`
}
export function practice(which,render){
 if(which==='next'){
  do{idx=(idx+1)%questions.length}while(filter!=='all'&&questions[idx][0]!==+filter)
 }else{filter=which;idx=filter==='all'?0:questions.findIndex(a=>a[0]===+filter)}
 answered=null;render()
}
export function trainingEvents(render){
 $('topic').onchange=e=>practice(e.target.value,render)
 if($('answerForm'))$('answerForm').onsubmit=e=>{
  e.preventDefault()
  const raw=$('answer').value.trim().replace(/−/g,'-').replace(/[₀-₉]/g,d=>d.charCodeAt(0)-8320).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace('٫','.').replace(/\s+/g,' ')
  if(!raw)return
  const target=questions[idx][2],ok=typeof target==='number'?Math.abs(Number(raw)-target)<1e-8:raw===target
  answered={ok,raw}
  save('attempts',[...log(),{ok,i:idx,time:Date.now()}]);render()
 }
}

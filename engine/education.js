import {categories} from '../data/rules.js'
export function explanation(r,level){
 const {eq,rule,st,t,z,ions}=r
 const labels=['Identify the reactants|تحديد المتفاعلات','Chemical properties|الخصائص الكيميائية','Predict the products|توقّع النواتج','Driving force|القوة الدافعة','Balance the equation|وزن المعادلة','Oxidation states|حالات التأكسد','Stoichiometry|الحسابات الكيميائية','Thermodynamics|الديناميكا الحرارية','Experimental conditions|الظروف التجريبية','Common mistakes|أخطاء شائعة','Important exceptions|استثناءات مهمة','Advanced connection|مفهوم متقدم']
 const steps=[
  [eq.left.join(' + ')],
  rule.cats.map(c=>categories[c].split('|').slice(2).join('|')),
  ['Reference products for this model|النواتج المرجعية لهذا النموذج',eq.right.join(' + ')],
  [rule.why],
  ['Keep subscripts fixed. Count each element, then impose charge conservation. The smallest integer ratio is|ثبّت الأرقام السفلية واحسب ذرات كل عنصر ثم وازن الشحنة. أصغر نسبة صحيحة هي',eq.c.join(' ∶ ')],
  [z?z.changes.map(x=>x.el+' '+x.start+' → '+x.end).join(', '):rule.cats.includes('elim')||rule.left.includes('H2O')&&rule.cats.includes('add')?'The carbon sites change between (−2, −2) and (−3, −1). The average is unchanged.|تتغير مواقع الكربون بين حالتين متساويتين وحالتين مختلفتين مع ثبات المتوسط.':'No formal electron transfer is required.|لا يتطلب التفاعل انتقالًا صوريًا للإلكترونات.'],
  ['Divide the amount of each reactant by its coefficient. The smallest result sets the ceiling.|اقسم كمية كل متفاعل على معامله. تحدد أصغر قيمة الحد الأعلى.',...st.left.map(a=>a.key+' '+ +a.n.toPrecision(5)+' / '+a.c+' mol')],
  [t.G==null?'Data are incomplete. Balance alone cannot establish feasibility.|البيانات غير مكتملة ولا يكفي اتزان المعادلة لإثبات إمكانية التفاعل.':(t.G<0?'Forward direction favored in standard states at 25 °C.|الاتجاه الأمامي مفضل في الحالة القياسية عند ٢٥ درجة.':'Reactants favored in standard states at 25 °C. Some product may still form.|المتفاعلات مفضلة في الظروف القياسية وقد يتكون بعض الناتج.')],
  [rule.slow?'A kinetic barrier can prevent observable conversion.|قد يمنع الحاجز الحركي تحولًا ملحوظًا.':rule.Ksp?'Dilution lowers the ion product and may prevent precipitation.|يقلل التخفيف حاصل الأيونات وقد يمنع الترسيب.':'Concentrations change collision frequency and the reaction quotient.|تؤثر التراكيز في تواتر التصادمات وحاصل التفاعل.'],
  [z?'Multiply half-equations, never the electrode potentials.|اضرب معاملات أنصاف التفاعلات دون جهود الأقطاب.':rule.eq?'Do not equate maximum conversion with equilibrium yield.|لا تساوِ التحول الأقصى بمردود الاتزان.':'Use moles for the coefficient ratio, not grams.|استخدم المولات لحساب النسب بين المعاملات.'],
  [rule.diprotic?'Bisulfate may persist. Complete dissociation is endpoint bookkeeping.|قد يبقى البيكبريتات والتفكك الكامل تقريب عند نقطة النهاية.':rule.Ksp||rule.Kf?'Ligands, pH and competing equilibria can change free ion concentrations.|قد تغيّر الربيطات والأس الهيدروجيني والاتزانات المنافسة تراكيز الأيونات الحرة.':'An unlisted solvent, side reaction or surface barrier can change the outcome.|قد تتغير النتيجة بتغير المذيب أو وجود تفاعل جانبي أو حاجز سطحي.'],
  [z?'Connect electrical work and chemical potential through ΔG° = −nFE°.|تربط العلاقة ΔG° = −nFE° الشغل الكهربائي بالكمون الكيميائي.':'At equilibrium the forward and reverse rates match and Q = K.|تتساوى سرعتا التفاعل الأمامي والعكسي عند الاتزان ويصبح Q = K.']
 ]
 if(level!=='Beginner'){
  steps[4].push(...Object.keys(eq.left.reduce((obj,k,i)=>Object.assign(obj,st.left[i].atoms),{})).map(e=>{
   const terms=list=>list.filter(a=>a.atoms[e]).map(a=>a.c+'×'+a.atoms[e]).join(' + ')
   return e+'   '+terms(st.left)+' = '+terms(st.right)
  }))
  if(ions.spectators.length)steps[1].push('Cancel unchanged ions|احذف الأيونات المتفرجة',ions.spectators.join(', '))
  steps[7].push('A negative ΔG favors forward progress but supplies no rate constant.|تفضل طاقة غيبس السالبة الاتجاه الأمامي لكنها لا تحدد ثابت السرعة.')
  steps[6].push('ξmax = '+ +st.extent.toPrecision(6)+' mol')
 }
 if(level==='IChO'){
  steps[4].push('The composition and charge matrix A satisfies Aν = 0 with signed stoichiometric numbers ν.|تحقق مصفوفة التركيب والشحنة A العلاقة Aν = 0 بمعاملات موقعة.')
  steps[5].push(z?'Match total increases and decreases in oxidation number to the common electron count.|ساو مجموع الزيادة والنقص في عدد التأكسد بعدد الإلكترونات المشتركة.':'Assign bonding electrons to the more electronegative atom. Formal charge is a different convention.|انسب إلكترونات الرابطة للذرة الأعلى كهرسلبية. تختلف الشحنة الصورية عن عدد التأكسد.')
  steps[7].push('ΔᵣG = ΔᵣG° + RT ln Q. Q = ∏ aᵢ^νᵢ. Pure phases have unit activity.|احسب حاصل التفاعل من الأنشطة بأسس المعاملات الموقعة. نشاط كل طور نقي واحد. ΔᵣG = ΔᵣG° + RT ln Q')
  steps[11].push(rule.Ksp?'For a 1∶1 salt solve (A − x)(B − x) = Ksp after mixing and reject roots outside [0,min(A,B)].|للملح بنسبة ١ إلى ١ حل معادلة الإذابة بعد الخلط واستبعد الجذور خارج حدود التركيز.':z?'Use E = E° − RT ln(Q)/(nF). At equilibrium E vanishes. Reversing the equation inverts K.|استخدم معادلة نرنست. ينعدم جهد الخلية عند الاتزان ويُقلب ثابت الاتزان بعكس المعادلة.':'Activity coefficients approach unity in the dilute limit. At fixed temperature changing composition affects Q, not K.|تقترب معاملات النشاط من الواحد عند التخفيف. عند ثبات الحرارة يغير التركيب حاصل التفاعل ويبقى ثابت الاتزان ثابتًا.')
 }
 return labels.map((label,i)=>({label,lines:steps[i]}))
}

export const categories={
 acid:'Acid–base neutralization|تعادل حمض وقاعدة|A base accepts a proton from an acid.|تستقبل القاعدة بروتونًا من الحمض.',
 double:'Double displacement|إحلال مزدوج|Ionic partners exchange in the molecular equation.|تتبادل الأيونات شركاءها في المعادلة الجزيئية.',
 precip:'Precipitation|ترسيب|Dissolved ions form a sparingly soluble solid.|تكوّن الأيونات راسبًا شحيح الذوبان.',
 single:'Single displacement|إحلال بسيط|One element replaces another in a compound.|يحل عنصر محل عنصر آخر في مركب.',
 redox:'Oxidation–reduction|أكسدة واختزال|Oxidation numbers change in opposite directions.|تتغير أعداد التأكسد في اتجاهين متعاكسين.',
 cell:'Electrochemical|كهروكيميائي|The electron transfers can be analyzed as electrode couples.|يمكن تحليل انتقال الإلكترونات كأزواج أقطاب.',
 gas:'Gas evolution|تصاعد غاز|A gaseous product can escape an open system.|يمكن أن يغادر ناتج غازي النظام المفتوح.',
 split:'Decomposition|تفكك|One starting species yields several products.|يتفكك نوع واحد إلى عدة نواتج.',
 dis:'Disproportionation|عدم تناسب|One oxidation state gives a higher and a lower state.|يعطي عدد تأكسد واحد حالتين أعلى وأدنى.',
 com:'Comproportionation|تناسب مشترك|Two states of one element converge to an intermediate state.|تتحول حالتان لعنصر واحد إلى حالة وسطية.',
 form:'Complex formation|تكوين معقد|A metal center accepts ligand electron pairs.|يستقبل الفلز أزواج إلكترونات من الربيطات.',
 ligand:'Ligand substitution|استبدال ربيطة|A ligand replaces coordinated solvent around the ion.|تحل ربيطة محل جزيئات المذيب المنسقة.',
 hydro:'Hydrolysis|تحلل مائي|An ion or molecule reacts with water.|يتفاعل الأيون أو الجزيء مع الماء.',
 synthesis:'Synthesis|اتحاد|Several reactants form one product species.|تتحد عدة مواد لتكوين ناتج واحد.',
 combustion:'Combustion|احتراق|Complete oxidation of the fuel gives stable oxides.|ينتج عن التأكسد الكامل للوقود أكاسيد مستقرة.',
 ester:'Esterification|أسترة|An acid and alcohol form an ester and water.|يتكون إستر وماء من حمض وكحول.',
 sub:'Organic substitution|استبدال عضوي|One group replaces another at carbon.|تحل مجموعة محل أخرى على الكربون.',
 add:'Organic addition|إضافة عضوية|New bonds form across a multiple bond.|تتكون روابط عبر رابطة متعددة.',
 elim:'Organic elimination|حذف عضوي|Loss of groups produces a multiple bond.|يزيل التفاعل مجموعات وينشئ رابطة متعددة.',
 polymer:'Polymerization|بلمرة|Repeating units combine into a chain.|تتصل الوحدات المتكررة في سلسلة.',
 ion:'Acid–base equilibrium|اتزان حمضي قاعدي|Reversible proton transfer establishes conjugate pairs.|ينشئ انتقال البروتون العكسي أزواجًا مترافقة.'
}
export const potentials={Mg:-2.372,Zn:-0.7618,Fe:-0.447,H:0,Cu:0.337,Ag:0.7996}
export const rules=[]
const add=(input,output,cats,why,options={})=>rules.push({left:input.split(' '),right:output.split(' '),cats:cats.split(' '),why,...options})
const neutral='Protons and hydroxide form water. The very small ion product of water favors removal of both ions.|تكوّن البروتونات والهيدروكسيد الماء. يدفع صغر حاصل تأين الماء التفاعل نحو استهلاك الأيونين.'
for(const acid of ['HCl','HNO3','H2SO4'])for(const m of ['Na','K']){
 const salt=m+({HCl:'Cl',HNO3:'NO3',H2SO4:'2SO4'})[acid]
 add(acid+' '+m+'OH',salt+' H2O','acid double',neutral,{strong:true,diprotic:acid==='H2SO4'})
}
add('HCl Ca(OH)2','CaCl2 H2O','acid double',neutral,{strong:true})
add('H^+ OH^-','H2O','acid synthesis',neutral,{strong:true})
add('CH3COOH NaOH','CH3COONa H2O','acid double','Hydroxide removes the carboxyl proton. Acetate is resonance stabilized and can hydrolyze at equivalence.|ينزع الهيدروكسيد بروتون الكربوكسيل. يستقر الأسيتات بالرنين وقد يتحلل مائيًا عند التكافؤ.',{Ka:1.8e-5})
add('NH3 HCl','NH4Cl','acid synthesis','Ammonia accepts a proton on nitrogen. Ammonium is a weak acid, so equivalence need not mean pH 7.|تستقبل الأمونيا بروتونًا على النيتروجين. الأمونيوم حمض ضعيف وقد يختلف الأس الهيدروجيني عند التكافؤ عن سبعة.',{Kb:1.8e-5})
const ppt='The ion activity product must exceed the solubility product. Dissolved ions remain in equilibrium with the crystal.|لا يبدأ الترسيب إلا عند تجاوز حاصل النشاط حاصل الإذابة. تبقى أيونات مذابة في اتزان مع البلورة.'
for(const [a,b,Ksp] of [['AgNO3 NaCl','AgCl NaNO3',1.6e-10],['AgNO3 KCl','AgCl KNO3',1.6e-10],['AgNO3 HCl','AgCl HNO3',1.6e-10],['Ag^+ Cl^-','AgCl',1.6e-10],['BaCl2 Na2SO4','BaSO4 NaCl',1.08e-10],['BaCl2 K2SO4','BaSO4 KCl',1.08e-10],['CaCl2 Na2CO3','CaCO3 NaCl',3.36e-9],['CuSO4 NaOH','Cu(OH)2 Na2SO4'],['FeCl3 NaOH','Fe(OH)3 NaCl'],['FeCl2 NaOH','Fe(OH)2 NaCl']])
 add(a,b,b.includes(' ')?'precip double':'precip synthesis',ppt,{Ksp,eq:true})
// Extend the ion-product rules only over explicitly soluble, non-redox partner salts.
for(const metal of ['Ca','Ba','Mg','Zn','Cu']){
 add('AgNO3 '+metal+'Cl2','AgCl '+metal+'(NO3)2','precip double',ppt,{Ksp:1.6e-10,eq:true,anions:2})
}
for(const metal of ['Mg','Zn','Cu']){
 add('BaCl2 '+metal+'SO4','BaSO4 '+metal+'Cl2','precip double',ppt,{Ksp:1.08e-10,eq:true})
}
for(const metal of ['Na','K','Mg','Zn','Cu']){
 const m=metal==='Na'||metal==='K'
 add('Ba(NO3)2 '+metal+(m?'2':'')+'SO4','BaSO4 '+metal+(m?'NO3':'(NO3)2'),'precip double',ppt,{Ksp:1.08e-10,eq:true})
}
add('HNO3 Ca(OH)2','Ca(NO3)2 H2O','acid double',neutral,{strong:true})
for(const [base,salt] of [['NaHCO3','NaCl'],['Na2CO3','NaCl'],['CaCO3','CaCl2']])
 add(base+' HCl',salt+' H2O CO2','gas acid','Protonated carbonate can release carbon dioxide. Loss of gas favors further conversion in an open system.|يطلق الكربونات بعد البروتنة ثاني أكسيد الكربون. يدفع خروج الغاز التفاعل إلى الأمام.',{carbonate:true})
const drive='The electron acceptor has the more positive standard reduction potential. Surface films and competing proton reduction can slow metal deposition.|لمستقبل الإلكترونات جهد اختزال قياسي أعلى. قد تبطئ الطبقات السطحية واختزال البروتونات المنافس ترسيب الفلز.'
for(const m of ['Zn','Fe','Mg']){
 const ion=m+'^2+',pair=[m,ion,'Cu^2+','Cu',potentials[m],potentials.Cu]
 add(m+' CuSO4',m+'SO4 Cu','single redox cell',drive,{redox:pair})
 add(m+' Cu^2+',ion+' Cu','single redox cell',drive,{redox:pair})
 add(m+' HCl',m+'Cl2 H2','single redox gas cell','The metal donates electrons to aqueous protons. Hydrogen can leave the solution as a gas.|يمنح الفلز الإلكترونات للبروتونات المائية ويتحرر الهيدروجين كغاز.',{redox:[m,ion,'H^+','H2',potentials[m],0]})
}
add('Cu AgNO3','Cu(NO3)2 Ag','single redox cell',drive,{redox:['Cu','Cu^2+','Ag^+','Ag',.337,.7996]})
add('Fe Fe^3+','Fe^2+','com redox cell','Fe(III) accepts electrons from metallic iron. Both iron sources reach the intermediate +2 state.|يستقبل الحديد الثلاثي الإلكترونات من الحديد الفلزي ويصل كلاهما إلى الحالة الثنائية.',{redox:['Fe','Fe^2+','Fe^3+','Fe^2+',-.447,.771]})
add('Fe^3+ I^-','Fe^2+ I2','redox cell','Iron(III) oxidizes iodide. Excess iodide can bind iodine as triiodide, which this two-couple model omits.|يؤكسد الحديد الثلاثي اليوديد، وقد يرتبط اليود باليوديد الزائد ليكون ثلاثي اليوديد خارج النموذج.',{redox:['I^-','I2','Fe^3+','Fe^2+',.5355,.771]})
add('Cu^+','Cu^2+ Cu','dis redox cell','Aqueous copper(I) acts as both donor and acceptor. Complexing ligands can instead stabilize Cu(I).|يتصرف النحاس الأحادي كمانح ومستقبل. قد تثبّته الربيطات المعقدة.',{redox:['Cu^+','Cu^2+','Cu^+','Cu',.153,.521]})
for(const [ox,prod,E] of [['MnO4^-','Mn^2+',1.507],['Cr2O7^2-','Cr^3+',1.232]])
 add(ox+' Fe^2+ H^+',prod+' Fe^3+ H2O','redox cell','Protons supply hydrogen for water formation. The oxidant gains electrons from Fe(II). At higher pH oxide or hydroxide formation may compete.|توفر البروتونات الهيدروجين لتكوين الماء ويتأكسد الحديد الثنائي. قد تتكون أكاسيد أو هيدروكسيدات عند رفع الأس الهيدروجيني.',{medium:'acidic',redox:['Fe^2+','Fe^3+',ox,prod,.771,E]})
add('MnO4^- SO3^2- H2O','MnO2 SO4^2- OH^-','redox precip','In neutral to moderately basic water, manganese(IV) oxide can separate as sulfite loses electrons. Strongly alkaline solutions can favor manganate.|في الماء المتعادل أو القاعدي المعتدل ينفصل أكسيد المنغنيز الرباعي ويتأكسد الكبريتيت. قد تتكون المنغنات في الوسط شديد القاعدية.',{medium:'basic',redox:['SO3^2-','SO4^2-','MnO4^-','MnO2',null,.558]})
add('H2O2','H2O O2','split dis redox gas','Oxygen in peroxide is at −1. Some oxygen is reduced to −2 and some oxidized to zero. Decomposition can be slow.|عدد تأكسد الأكسجين في البيروكسيد سالب واحد. يختزل جزء ويتأكسد آخر وقد يكون التفكك بطيئًا.',{redox:['H2O2','O2','H2O2','H2O'],slow:true})
add('Ag^+ NH3','[Ag(NH3)2]^+','form ligand','Ammonia donates lone pairs to solvated silver(I). Protonation reduces the free ligand available for binding.|تمنح الأمونيا أزواج الإلكترونات للفضة الأحادية المميهة. تقلل البروتنة مقدار الربيطة الحرة.',{Kf:1.7e7,eq:true})
for(const [a,b,kind,k] of [['CH3COOH','CH3COO^- H3O^+','Ka',1.8e-5],['NH3','NH4^+ OH^-','Kb',1.8e-5],['CH3COO^-','CH3COOH OH^-','Kb',1e-14/1.8e-5],['NH4^+','NH3 H3O^+','Ka',1e-14/1.8e-5]])
 add(a+' H2O',b,a.includes('^')?'ion hydro':'ion','A proton transfers reversibly between the solute and water. A small equilibrium constant implies partial ionization at ordinary concentrations.|ينتقل بروتون عكسيًا بين المذاب والماء. يدل ثابت الاتزان الصغير على التأين الجزئي في التراكيز المعتادة.',{[kind]:k,weak:true,eq:true})
const gasModel={dry:true,slow:true}
add('N2 H2','NH3','synthesis redox','Formation of ammonia is exothermic. Gas molecules decrease from four to two. Breaking the nitrogen triple bond presents a large kinetic barrier.|تكوين الأمونيا طارد للحرارة وتنخفض جزيئات الغاز من أربعة إلى اثنين. للرابطة الثلاثية في النيتروجين حاجز حركي مرتفع.',{...gasModel,states:{NH3:'g'},eq:true,redox:['H2','H^+','N2','NH3']})
for(const fuel of ['CH4','H2'])add(fuel+' O2',fuel==='CH4'?'CO2 H2O':'H2O',fuel==='H2'?'synthesis combustion redox':'combustion redox','Complete oxidation is a thermodynamic endpoint. A kinetic barrier prevents inferring ignition or rate. Oxygen deficiency can invalidate complete combustion.|الأكسدة الكاملة حد ديناميكي حراري. يمنع حاجز حركي استنتاج الاشتعال أو السرعة وقد يعيق نقص الأكسجين الاحتراق الكامل.',{...gasModel,redox:[fuel,fuel==='H2'?'H^+':'CO2','O2','H2O']})
add('CH3COOH C2H5OH','CH3COOC2H5 H2O','ester sub','A carboxylic acid and an alcohol can equilibrate with ester and water. Hydrolysis competes and conversion depends on activities.|قد يتزن الحمض الكربوكسيلي والكحول مع الإستر والماء. ينافس التحلل المائي وتعتمد النسبة على الأنشطة.',{...gasModel,states:{CH3COOH:'l'},eq:true})
add('C2H4 H2O','C2H5OH','add synthesis','Formal hydration adds the elements of water across the double bond. The reverse reaction is elimination. Neither rate nor conversion follows from the equation.|تضيف الإماهة عناصر الماء عبر الرابطة الثنائية. العكس تفاعل حذف. لا تحدد المعادلة سرعة التفاعل أو مقدار التحول.',{...gasModel,eq:true})
add('C2H5OH','C2H4 H2O','elim split','Formal dehydration forms a carbon double bond and water. Hydration reverses the change. This is a classification example only.|يؤدي نزع الماء صوريًا إلى تكوين رابطة كربونية ثنائية. الإماهة تفاعل عكسي. هذا مثال للتصنيف فقط.',{...gasModel,eq:true})
add('C2H4','[CH2CH2]','polymer add','One ethene molecule contributes one repeat unit to polyethylene. Only the stoichiometry of repeating units can be inferred. Chain length, end groups and conversion are unknown.|يساهم كل جزيء إيثين بوحدة تكرار في البولي إيثيلين. الحساب لوحدات التكرار فقط. طول السلسلة والمجموعات الطرفية والتحول مجهولة.',{...gasModel,polymer:true})
export const noReaction=['NaCl KNO3','NaNO3 KCl','NaCl KCl','NaNO3 KNO3','NaCl NaNO3','KCl KNO3','Cu ZnSO4','Cu HCl','Ag HCl','Ag CuSO4']
export const signature=keys=>[...keys].sort().join('|')

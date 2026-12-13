import {t,$,icon,opts,esc} from './common.js'
const pages={
 organic:['atom','Organic Chemistry|الكيمياء العضوية','Explore structures, reactions and Olympiad problems.|استكشف البنى والتفاعلات ومسائل الأولمبياد.'],
 draw:['atom','Structure Editor|محرر البنية','Draw a molecule and inspect its connectivity.|ارسم جزيئًا وافحص ترابط ذراته.'],
 organicLab:['flask','Organic Reactions|التفاعلات العضوية','Compare structure-specific pathways and yields.|قارن مسارات التفاعل والمردود حسب البنية.'],
 viewer:['atom','3D Molecular Viewer|عارض الجزيئات','Rotate a generated conformer and export its coordinates.|دوّر البنية واعرض إحداثياتها.'],
 mechanisms:['redox','Mechanism Laboratory|مختبر الآليات','Move electron pairs and check every step.|حرّك أزواج الإلكترونات وتحقق من كل خطوة.'],
 stereo:['atom','Stereochemistry|الكيمياء الفراغية','Assign R/S and E/Z on rotatable structures.|عيّن التهيئة على نماذج قابلة للدوران.'],
 textbook:['book','Organic Textbook|الكتاب العضوي','Study by topic, write a solution and review it.|ادرس الموضوع واكتب الحل ثم راجعه.'],
 bio:['flask','Biomolecular Chemistry|الكيمياء الحيوية','Relate functional groups to biological structures.|اربط المجموعات الوظيفية بالبنى الحيوية.'],
 named:['book','Named Reactions|التفاعلات المسماة','Search reaction families and recall a product class.|ابحث في عائلات التفاعلات وتدرّب على تحديد النواتج.'],
 reagents:['tubes','Reagent Database|دليل الكواشف','Compare selectivity and functional group compatibility.|قارن الانتقائية وتوافق المجموعات الوظيفية.'],
 map:['redox','Functional Group Map|خريطة المجموعات الوظيفية','Follow transformations between functional groups.|تتبع التحولات بين المجموعات الوظيفية.'],
 retro:['history','Retrosynthesis|التخطيط العكسي','Disconnect a target and propose a sequence.|فكّك المركب الهدف واقترح تسلسلًا.'],
 spectra:['chart','Spectroscopy Lab|مختبر الأطياف','Combine four simulated spectra to identify an unknown.|حلّل أربعة أطياف تعليمية لتحديد مركب مجهول.'],
 math:['calc','Organic Calculators|الحاسبات العضوية','Work through formulas, kinetics and optical purity.|احسب الصيغ والحركية والنقاوة الضوئية.'],
 practical:['tubes','Virtual Laboratory|المختبر الافتراضي','Interpret TLC and separation data.|حلّل بيانات الفصل والكروماتوغرافيا.'],
 questions:['book','IChO Question Bank|بنك أسئلة الأولمبياد','Original exercises at five levels.|تمارين أصلية بخمسة مستويات.'],
 mock:['gauge','Mock Examination|اختبار تجريبي','Complete a timed problem set.|اختبار قصير بوقت محدد.'],
 progress:['chart','Personal Progress|تقدمي','Review accuracy and weak topics.|راجع الدقة ونقاط الضعف.'],
 tutor:['cap','Study Tutor|مرشد الدراسة','Explore explanations and spaced review.|شروحات ومراجعة متباعدة.'],
}
export const organicPages=pages
let cleanup,last=0
export function organicUnmount(){last++;cleanup?.();cleanup=null}
export async function organicMount(page,context){
 const host=$('organicRoot'),serial=last
 const index=Object.keys(pages).indexOf(page)
 host.innerHTML=`<div class="orgnav"><a href="#organic">${icon('atom')}${t('Organic Chemistry Center|مركز الكيمياء العضوية')}</a><select id="orgJump" aria-label="Organic sections">${opts(Object.entries(pages).map(([k,v])=>[k,v[1]]),page)}</select></div><div id="orgContent"></div>`
 $('orgJump').onchange=e=>{location.hash=e.target.value}
 const root=$('orgContent')
 try{
  if(index===0){
   root.innerHTML=`<div class="orgLaunch">${Object.entries(pages).slice(1).map(([k,[ic,title,desc]],i)=>`<a href="#${k}" class="card content"><div class="spread"><span class="tile c${i%4}">${icon(ic,24)}</span>${icon('arrow',17)}</div><h3>${t(title)}</h3><p>${t(desc)}</p></a>`).join('')}</div>`
   return
  }
  const mod=['practical','questions','mock','progress','tutor'].includes(page)?await import('./orgTrain.js'):['named','reagents','map','retro','spectra','math'].includes(page)?await import('./orgPhase3.js'):['viewer','mechanisms','stereo','textbook','bio'].includes(page)?await import('./orgPhase2.js'):await import('./orgStructure.js')
  if(last!==serial)return
  cleanup=await mod.mount(root,page,{...context,alive:()=>last===serial})
 }catch(error){if(serial===last)root.innerHTML='<div class="card content" role="alert">'+esc(error.message)+'</div>';console.error(error)}
}

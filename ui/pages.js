import {t,ar,read,save,esc,fmt,signed,icon,ib,btn,kv,head,opts,field,chem,equation,modal,$} from './common.js'
import {elements,periodic as pt} from '../data/elements.js'
import {categories,potentials,rules} from '../data/rules.js'
import {species} from '../data/species.js'
import {examples} from './editor.js'
import {training,practice,trainingEvents} from './training.js'
import {gibbs,equilibriumK,nernst,R,F} from '../engine/thermo.js'
import {half,combine} from '../engine/balance.js'
import {splitSide} from '../engine/formula.js'
let renderPage
const groups=[...new Set(elements.map(x=>x.group))]
const groupNames={'Nonmetal':'لافلز','Noble gas':'غاز نبيل','Alkali metal':'فلز قلوي','Alkaline earth metal':'فلز قلوي ترابي','Transition metal':'فلز انتقالي','Post-transition metal':'فلز بعد انتقالي','Metalloid':'شبه فلز','Halogen':'هالوجين','Lanthanide':'لانثانيد','Actinide':'أكتينيد'}
const groupName=g=>ar?groupNames[g]||g:g
function pos(n){
 if(n>56&&n<72)return [9,n-54]
 if(n>88&&n<104)return [10,n-86]
 const period=[2,10,18,36,54,86,118].findIndex(x=>n<=x)+1
 const j=n-[0,2,10,18,36,54,86][period-1]
 return [period,j===2&&n===2?18:period<=3&&j>2?j+10:j>17&&period>5?j-14:j]
}
export function periodic(){
 return `<input class="wide" id="elementFilter" aria-label="Search elements" placeholder="${t('Find an element by name, symbol or number|ابحث عن عنصر بالاسم أو الرمز أو الرقم')}">
 <div class="scroll"><div class="periodic" dir="ltr">${elements.map(e=>{
  const [r,c]=pos(e.z)
  return `<button class="el g${groups.indexOf(e.group)}" style="grid-area:${r}/${c}" data-do="inspect:${e.symbol}" title="${e.name}"><small>${e.z}</small>${e.symbol}</button>`
 }).join('')}</div></div>
 <div class="legend">${groups.map((g,i)=>`<span class="g${i}">${groupName(g)}</span>`).join('')}</div><div id="element"></div>`
}
const commonIons={H:'H^+ H^-',Li:'Li^+',Na:'Na^+',K:'K^+',Rb:'Rb^+',Cs:'Cs^+',Mg:'Mg^2+',Ca:'Ca^2+',Sr:'Sr^2+',Ba:'Ba^2+',Al:'Al^3+',O:'O^2- OH^-',F:'F^-',Cl:'Cl^-',Br:'Br^-',I:'I^-',Cu:'Cu^+ Cu^2+',Ag:'Ag^+',Fe:'Fe^2+ Fe^3+',Zn:'Zn^2+',Mn:'Mn^2+ MnO4^-',Cr:'Cr^3+ CrO4^2-',Co:'Co^2+',Ni:'Ni^2+',Cd:'Cd^2+',Pb:'Pb^2+',Sn:'Sn^2+ Sn^4+',S:'S^2- SO4^2-',N:'NH4^+ NO3^-',C:'CO3^2-',P:'PO4^3-'}
function element(k){
 const e=pt[k],v=(x,u)=>x?x+' '+u:'—'
 $('element').innerHTML=`<div class="spread"><h2>${e.z} · ${e.name} (${k})</h2>${btn('element:'+k,'plus','Add to simulator|إضافة للمحاكي','primary')}</div>
 <div class="grid2"><div>
 ${kv('Classification|التصنيف',groupName(e.group))}${kv(e.isotope?'Reference isotope mass|كتلة نظير مرجعي':'Atomic weight|الوزن الذري',e.mass)}
 ${kv('Electron configuration|التوزيع الإلكتروني',e.config||'—') }${kv('Listed oxidation states|أعداد التأكسد المدرجة',e.ox||'—')}
 ${kv('Selected common ions|أيونات شائعة مختارة',commonIons[k]?.split(' ').map(chem).join(' · ')||'—')}</div><div>
 ${kv('Electronegativity (Pauling)|الكهرسلبية',e.en||'—') }${kv('Atomic radius|نصف القطر',v(e.radius,'pm'))}
 ${kv('First ionization energy|طاقة التأين الأولى',v(e.energy,'eV'))}${kv('Standard state|الحالة القياسية',e.state||'—')}
 ${kv('Melting / boiling point|الانصهار والغليان',v(e.mp,'K')+' / '+v(e.bp,'K'))}</div></div>
 <p class="note">${t('CIAAW abridged weights and PubChem properties. Dashes mark unlisted data. Heavy-element properties can be predicted. Some ions are stable only in compounds. H, N, O and I are added as diatomic forms.|بيانات الأوزان من الهيئة الدولية وخصائص العناصر من بَب كِم. الشرطة للبيانات غير المدرجة. بعض بيانات العناصر الثقيلة متوقعة. بعض الأيونات مستقرة فقط في المركبات. تضاف بعض العناصر كجزيئات ثنائية.')}</p>`
}
const dedication=()=>`<section class="card dedication"><img src="assets/logo.svg" width="44" alt=""><h2 dir="rtl" lang="ar">إهداء إلى نخبة طلاب العلم والطموح</h2><ul dir="rtl" lang="ar">${['آسر برناوي','عثمان الغامدي','سالم خياط','خالد باحشوان','بتال العلوي','ماهر نسفر القارحي','عبدالله السلمي'].map(n=>'<li>'+n+'</li>').join('')}</ul><p lang="en" dir="ltr">Dedicated to curious minds who believe that science is not merely a subject to study, but a powerful way to understand the universe.</p></section>`
const num=(name,id,value)=>field(name,`<input type="number" step="any" id="${id}" value="${value}">`)
const couples=Object.entries(potentials).map(([k,v])=>[k,k+' · '+signed(v)+' V'])
function calculator(cell){
 return `<section class="card">${head(cell?'bolt':'thermo',cell?'Standard cells & Nernst equation|الخلايا ومعادلة نرنست':'Gibbs energy & equilibrium|طاقة غيبس والاتزان')}
 <div class="content"><div class="grid2" id="calc">
 ${cell?field('Anode couple|زوج المصعد','<select id="anode">'+opts(couples,'Zn')+'</select>')+field('Cathode couple|زوج المهبط','<select id="cathode">'+opts(couples,'Cu')+'</select>'):num('ΔH° (kJ/mol)','H',-55.83)+num('ΔS° (J/mol K)','S',80.7)}
 ${num('T (K)','T',298.15)}${num('Q · dimensionless|حاصل التفاعل','Q',1)}</div>
 <div id="answers" aria-live="polite"></div>
 <p>${t(cell?'Reduction potentials at 298.15 K. Hydrogen denotes H⁺/H₂, silver Ag⁺/Ag, other metals M²⁺/M. Enter Q for the balanced cell. Outside 298.15 K the calculation holds E° fixed as an approximation.|جهود الاختزال عند ٢٩٨٫١٥ كلفن. الهيدروجين مرجع قياسي والفضة أحادية وبقية الفلزات ثنائية. أدخل حاصل التفاعل للخلية الموزونة. يُفترض ثبات الجهد القياسي عند تغيير الحرارة.':'The default values describe net strong acid–base neutralization. Temperature changes assume constant ΔH° and ΔS°. Enter a trial Q built from activities. Positive ΔG favors the reverse direction.|تمثل القيم الأولية تعادل حمض وقاعدة قويين. يفترض ثبات الإنثالبي والإنتروبيا مع الحرارة. أدخل حاصل الأنشطة. تفضل طاقة غيبس الموجبة الاتجاه العكسي.')}</p>
 <a href="SOURCES.md">${t('Data references|مراجع البيانات')}</a></div></section>`
}
function calculate(cell){
 const val=k=>+$(k).value,T=val('T'),Q=val('Q'),a=$('anode')?.value,b=$('cathode')?.value
 if(!(Q>0&&T>0)||cell&&a===b||[...$('calc').querySelectorAll('input')].some(x=>x.value==='')){
  $('answers').textContent=t('Check inputs, T > 0, Q > 0 and distinct couples.|تحقق من المدخلات وإيجابية الحرارة وحاصل التفاعل واختلاف الزوجين.');return
 }
 const n=cell?[a,b].every(k=>k==='Ag')?1:2:null,E=potentials[b]-potentials[a]
 const g=cell?-n*F*E/1000:gibbs(val('H'),val('S'),T),G=g+R*T*Math.log(Q)/1000,K=equilibriumK(g,T)
 $('answers').innerHTML=(cell?kv('E° = E°c − E°a',fmt(E)+' V')+kv('Electrons|إلكترونات',n+' e⁻')+kv('E = E° − RT ln Q / nF',fmt(nernst(E,n,Q,T))+' V'):'')+kv(cell?'ΔG° = −nFE°':'ΔG° = ΔH° − TΔS°',fmt(g)+' kJ/mol')+kv('K = exp(−ΔG°/RT)',Number.isFinite(K)&&K>0?fmt(K):'log₁₀ K ≈ '+fmt(-1000*g/(R*T*Math.LN10)))+kv('ΔG = ΔG° + RT ln Q',fmt(G)+' kJ/mol')+kv('Direction|الاتجاه',t(Math.abs(G)<1e-9?'Equilibrium|اتزان':G<0?'Forward|أمامي':'Reverse|عكسي'))
}
function halfTool(){
 const item=(id,v)=>`<input id="${id}" dir="ltr" value="${v}" required>`
 return `<details class="card content half"><summary>${t('Balance two half-reactions|وزن نصفي التفاعل')}</summary>
 <p>${t('Supply skeleton species only. Separate species with spaced + signs. Water, electrons and acid or base are balanced automatically. This tool tests conservation only.|أدخل الأنواع الأساسية فقط وافصل بينها بعلامة جمع محاطة بفراغات. تتم موازنة الماء والإلكترونات والوسط تلقائيًا. الأداة تختبر الحفظ فقط.')}</p>
 <form id="halves"><div class="grid2">${field('Oxidation · from|الأكسدة من',item('oa','Fe^2+'))}${field('To|إلى',item('ob','Fe^3+'))}${field('Reduction · from|الاختزال من',item('ra','MnO4^-'))}${field('To|إلى',item('rb','Mn^2+'))}</div>
 <div class="spread"><select id="hm" aria-label="Medium">${opts([['acidic','Acidic|حمضي'],['basic','Basic|قاعدي'],['neutral','Neutral|متعادل']],'acidic')}</select><button class="primary">${t('Balance|موازنة')}</button></div></form><div id="halfOut"></div></details>`
}
const links=[
 ['Reaction Simulator|محاكي التفاعلات','simulator','flask'],['Periodic Table|الجدول الدوري','periodic','table'],['IChO Training|تدريب الأولمبياد','training','cap']
]
function knowledge(){
 return `<section class="card content">
 <h2>${icon('book')}${t('Reference library|مكتبة المراجع')}</h2>
 <details><summary>${t('Solubility & acid–base strength|الذوبانية وقوة الأحماض والقواعد')}</summary>
 <p>${t('Many nitrates and alkali metal salts dissolve in water. Chlorides have exceptions including silver chloride. Compare Qsp to Ksp after dilution. Strong acids and bases dissociate extensively. Weak conjugate pairs obey KaKb = Kw.|تذوب معظم النترات وأملاح الفلزات القلوية. للكلوريدات استثناءات مثل كلوريد الفضة. قارن حاصل الأيونات بحاصل الإذابة بعد التخفيف. تتفكك الأحماض والقواعد القوية بدرجة كبيرة.')}</p>
 ${kv('Ksp · 298 K','AgCl 1.6×10⁻¹⁰ · BaSO₄ 1.08×10⁻¹⁰ · CaCO₃ 3.36×10⁻⁹') }${kv('Ka(CH₃COOH) · Kb(NH₃)','1.8×10⁻⁵')}</details>
 <details><summary>${t('Activity series & reduction potentials|سلسلة النشاط وجهود الاختزال')}</summary>
 <p>Mg > Zn > Fe > H₂ > Cu > Ag</p>${couples.map(([k,v])=>kv(k,v)).join('')}<a href="#electro">${t('Cell calculator|حاسبة الخلية')}</a></details>
 <details><summary>${t('Coordination & equilibrium|التناسق والاتزان')}</summary><p>${t('Neutral NH₃ donates a lone pair. Binding to Ag⁺ yields a linear two-coordinate complex with Kf ≈ 1.7 × 10⁷. Protonation competes for free ammonia. Equilibrium constants multiply when reactions are added.|تمنح الأمونيا زوجًا إلكترونيًا للفضة وتكوّن معقدًا خطيًا ثنائي التناسق. تنافس البروتنة على الأمونيا الحرة. تُضرب ثوابت الاتزان عند جمع التفاعلات.')}</p></details>
 <details><summary>${t('Reaction classes & organic transformations|التصنيف والتحولات العضوية')}</summary>
 ${Object.entries(categories).map(([k,c])=>`<p><b>${t(c)}</b> · ${t(c.split('|').slice(2).join('|'))} ${rules.some(r=>r.cats.includes(k))?'':'('+t('Reference only|للمرجع فقط')+')'}</p>`).join('')}
 <p dir="ltr">CH₂=CH₂ + H₂O ⇌ CH₃CH₂OH · n CH₂=CH₂ → [–CH₂–CH₂–]ₙ</p></details>
 <a class="wide" href="SOURCES.md">${t('Sources & scientific limits|المراجع والحدود العلمية')} ↗</a>
 <h3>${t('Reaction library|مكتبة التفاعلات')} · ${rules.length}</h3>
 <input class="wide" id="filterEx" aria-label="Filter reactions" placeholder="${t('Search formulas or categories|ابحث بالصيغة أو التصنيف')}">
 <div id="examplelist">${examples()}</div></section>`
}
export function pageBody(page){
 switch(page){
 case 'periodic':return '<section class="card content">'+periodic()+'</section>'
 case 'half':return halfTool()
 case 'training':return training()
 case 'thermo':case 'electro':return calculator(page==='electro')
 case 'knowledge':return knowledge()
 case 'history':return `<section class="card content">${read('history',[]).map((r,i)=>`<button class="listitem" data-do="restore:${i}"><b dir="ltr">${r.lab.rows.map(s=>chem(s.f)).join(' + ')}</b><span>${new Date(r.when).toLocaleString()} · ${esc(r.lab.env.temp)} °C</span>${icon('right')}</button>`).join('')||'<p>'+t('Select Predict Reaction to save a calculation here.|اختر توقّع التفاعل لحفظ الحساب هنا.')+'</p>'}</section>`
 case 'home':return `<div class="grid3">${links.map(([s,k,ic])=>`<a class="card content launch" href="#${k}">${icon(ic,28)}${t(s)}${icon('arrow')}</a>`).join('')}</div>${dedication()}`
 case 'about':return dedication()+`<section class="card content"><h2>ChemOlympiad</h2><p>${t('An independent learning project for chemistry students. It is not affiliated with the IChO organizers. Predictions are limited to listed models. A balanced equation alone never establishes that a reaction occurs. No experimental instructions are provided. History and scores stay in this browser.|مشروع تعليمي مستقل لطلاب الكيمياء غير تابع لمنظمي الأولمبياد. التوقعات محصورة بالنماذج المدرجة. وزن المعادلة لا يثبت حدوث التفاعل. لا تتضمن المنصة تعليمات مخبرية. السجل والدرجات محليان.')}</p><a href="SOURCES.md">${t('References|المراجع')}</a></section>`
 }
}
export function afterPage(page,render){
 if(render)renderPage=render
 if(page==='training')trainingEvents(renderPage)
 if(page==='periodic'){
  element('H')
  $('elementFilter').oninput=e=>{
   const v=e.target.value.trim().toLowerCase()
   const hits=elements.filter(x=>x.name.toLowerCase().includes(v)||x.symbol.toLowerCase().includes(v)||x.z.toString()===v)
   document.querySelectorAll('.el').forEach((b,i)=>b.style.opacity=hits.includes(elements[i])?'1':'.28')
   if(hits.length)element((hits.find(x=>x.symbol.toLowerCase()===v)||hits[0]).symbol)
  }
 }
 if(page==='thermo'||page==='electro'){$('calc').oninput=()=>calculate(page==='electro');calculate(page==='electro')}
 if(page==='redox')$('halves').onsubmit=e=>{
  e.preventDefault()
  try{
   const h=(a,b)=>half(splitSide($(a).value),splitSide($(b).value),$('hm').value)
   const ox=h('oa','ob'),red=h('ra','rb')
   if(!ox.right.includes('e^-')||!red.left.includes('e^-'))throw Error('Check electron direction')
   const net=combine(ox,red)
   $('halfOut').innerHTML=[ox,red,net.equation].map(a=>equation(a,{},false)).join('')+'<p>'+net.e+' e⁻ · '+t('Formal balance only. Neutral inputs may produce hydroxide.|موازنة صورية فقط. قد ينتج هيدروكسيد في الوسط المتعادل.')+'</p>'
  }catch(err){$('halfOut').textContent=ar?'تحقق من الأنواع والشحنة واتجاه الإلكترونات':err.message}
 }
}
export function extraAction(cmd,arg,render){
 if(cmd==='inspect'){element(arg);$('element').scrollIntoView({block:'nearest'})}
 if(cmd==='practice'||cmd==='next')practice(cmd==='next'?'next':arg,render)
}

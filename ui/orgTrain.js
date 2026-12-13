import {t,ar,$,read,save,esc,fmt,kv} from './common.js'
import {block,bar,button,input,select,show,jump,tags,logAttempt} from './orgKit.js'
import {lessons,units} from '../data/lessons.js'
const bank=[
 [1,'Structure','Hybridization of carbon in ethyne?|ما تهجين الكربون في الإيثاين؟','sp','Count directions of σ bonds.','Two directions give a linear sp center. Two unhybridized p orbitals remain.',['sp³','sp','sp²']],
 [1,'Spectroscopy','How many ¹³C environments in propanone?|كم بيئة للكربون في البروبانون؟',2,'Check symmetry.','The two methyl groups are equivalent. The carbonyl is distinct.'],
 [1,'Practical','Spot 24 mm, front 60 mm. Find Rf.|بقعة 24 مم وجبهة 60 مم. احسب Rf.',.4,'Use distances from the baseline.','Rf = 24/60 = 0.40. No units.'],
 [2,'Reactions','Acid hydration of propene without rearrangement favors…|الناتج المرجح لإماهة البروبين حمضيًا','propan-2-ol','Compare carbocation stability.','The pathway through a secondary center places OH at C2.',['propanal','propan-1-ol','propan-2-ol']],
 [2,'Mechanisms','What leaves in SN2 of OH⁻ with CH₃Br?|أي مجموعة تغادر في هذا الاستبدال؟','Br⁻','Follow the C–Br pair.','The pair moves onto bromine. Departure as Br⁻ conserves charge.',['Br⁺','Br⁻','H⁺']],
 [2,'Synthesis','Two consecutive yields of 80% and 75%. Overall percent?|مردود مرحلتين 80% و75%. احسب النسبة الكلية.',60,'Fractions multiply.','0.80 × 0.75 × 100 = 60%.'],
 [3,'Stereochemistry','Lowest priority points away. 1→2→3 clockwise. Configuration?|الأولوية الأخيرة للخلف والمسار مع الساعة. ما التهيئة؟','R','Check the viewing direction.','Clockwise with priority four away defines R. Rotating the page does not invert it.',['S','R']],
 [3,'Spectroscopy','C₄H₈O₂ has an ester carbonyl, 3H singlet at 3.68 ppm and an ethyl group. Which isomer?|إستر له أحادية 3H عند 3.68 ومجموعة إيثيل. أي متماكب؟','Methyl propanoate','Locate OCH₃.','The strongly shifted singlet belongs to OCH₃. An OCH₂ group would give a quartet.',['Ethyl ethanoate','Methyl propanoate']],
 [3,'Structure','DBE of C₈H₈O₂?|احسب درجات عدم الإشباع في C₈H₈O₂.',5,'Oxygen is divalent.','(2×8 + 2 − 8) / 2 = 5. A ring and four π bonds are possible.'],
 [4,'Synthesis','Ethene → X → ethyl ethanoate with ethanoic acid. Identify X.|من الإيثين إلى إيثانوات الإيثيل مع حمض الإيثانويك. ما الوسيط؟','Ethanol','Disconnect the ester acyl–oxygen bond.','The ester needs an ethoxy fragment. Hydration of ethene gives ethanol.',['Methanol','Ethanal','Ethanol']],
 [4,'Practical','D = 2. Extract 100 mL water twice with fresh 50 mL portions. Percent left in water?|معامل التوزيع للطور العضوي 2. استخلص 100 مل ماء مرتين بكل مرة 50 مل. كم بالمئة يتبقى؟',25,'D = c(org)/c(aq).','Each contact leaves 100/(100+2×50) = 1/2. Two contacts leave 25%.'],
 [4,'Stereochemistry','A mixture gives +18° versus +60° for pure (+) under identical conditions. Percent (+) if only two enantiomers?|الدوران 18+ مقابل 60+ للنقي. ما نسبة المتماكب الموجب؟',65,'ee is a difference.','ee = 30%. From x − (100 − x) = 30 obtain 65%.'],
 [5,'Mechanisms','Thermal electrocyclic closure of a 6π triene follows…|نمط الإغلاق الحراري لنظام 6π','Disrotatory','Find the 4n + 2 family.','Thermal 4n + 2 electrocyclization preserves terminal orbital overlap by opposite rotations.',['Conrotatory','Disrotatory']],
 [5,'Reactions','HA + B ⇌ A⁻ + BH⁺. pKa values 5 and 9 respectively for HA and BH⁺. Find K.|احسب K من قيمتي pKa للحمضين 5 و9.',10000,'Divide the acid constants.','K = Ka(HA)/Ka(BH⁺) = 10⁴ in a common solvent.'],
 [5,'Spectroscopy','An achiral solvent shows 4 aromatic ¹³C signals for a disubstituted benzene with unlike achiral groups, no accidental overlap. Which arrangement?|أربع إشارات كربون عطرية لبنزين ثنائي الاستبدال بمجموعتين مختلفتين غير كيراليتين دون تراكب. ما الترتيب؟','para','Look for a symmetry plane.','For para groups the two ipso carbons differ, C2 = C6 and C3 = C5.',['ortho','meta','para']]
]
const levels=['All levels|كل المستويات','Foundation|تأسيسي','National|وطني','Team selection|اختيار المنتخب','IChO','Gold preparation|إعداد ذهبي']
const links=()=>bar(jump('questions','Bank|الأسئلة'),jump('mock','Timed mock|اختبار مؤقت'),jump('progress','Progress|تقدمي'),jump('tutor','Tutor|المرشد'),jump('training','General chemistry|الكيمياء العامة'))
const list=arr=>arr.map((s,i)=>[i,s])
const topicUnit={Structure:0,Stereochemistry:1,Reactions:2,Mechanisms:3,Synthesis:4,Spectroscopy:5,Practical:7}
function assessment(root,mock){
 let state=mock?read('mockV1',null):null,ids=bank.map((_,i)=>i),pos=0,timer
 root.innerHTML=links()+block('Original practice · unofficial|تمارين أصلية غير رسمية','<div id="qControls"></div><div id="quiz"></div>','cap','<b id="clock" dir="ltr"></b>')+block('Study priorities and sources|أولويات المراجعة والمراجع',`<p>${t('These are study recommendations from selected papers. No frequency statistics are inferred.|هذه توصيات دراسية من عينة محددة، ولا تمثل إحصاءً للتكرار.')}</p>
 <p><a href="https://icho.sk/syllabus/">IChO · 8–9, practical 4.2</a> · ${t('Essential — functional groups and spectra|أساسي — المجموعات والأطياف')}</p>
 <p><a href="https://icho.sk/competition-problems/">2010 P1</a> + <a href="https://www.icho2024.sa/Documents/Practical_Solutions_Official_english_.pdf#page=19">2024 P1.11</a> · ${t('Recurring skill — TLC interpretation|مهارة متكررة — تحليل الألواح')}</p>
 <p><a href="https://icho.sk/competition-problems/">2009 T5 · 2011 T8</a> · ${t('Advanced — NMR and stereochemical sequences|متقدم — الرنين والتسلسل الفراغي')}</p>
 <p><a href="https://icho.sk/preparatory-problems/">2019 prep 1–2</a> · ${t('Challenge — π delocalization. University extension — orbital symmetry.|تحدٍّ — عدم تمركز الإلكترونات. توسع جامعي — تناظر المدارات.')}</p>`)
 function mark(i,a){const key=bank[i][3];return a!==''&&(typeof key==='number'?Math.abs(+a-key)<1e-6:a===key)}
 function feedback(i,a){const q=bank[i];return `<div class="orgInset"><b>${mark(i,a)?'✓':'✗'} ${t(q[2])}</b><p dir="ltr">${esc(a||'—')} → ${q[3]}</p><p dir="ltr">${q[5]}</p></div>`}
 function record(i,a){logAttempt(bank[i][1],'bank-'+i,mark(i,a))}
 function finish(){
  clearInterval(timer);if(!state||state.finished)return
  state.finished=true;save('mockV1',state);state.ids.forEach(i=>record(i,state.answers[i]??''));review()
 }
 function review(){
  const {ids,answers}=state
  show('clock',ids.filter(i=>mark(i,answers[i]??'')).length+' / '+ids.length)
  show('quiz',button('againMock','New exam|امتحان جديد','primary')+ids.map(i=>feedback(i,answers[i]??'')).join(''))
  $('againMock').onclick=()=>{save('mockV1',null);assessment(root,true)}
 }
 function tick(){const left=Math.ceil((state.end-Date.now())/1000);if(left<=0)finish();else $('clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')}
 function question(){
  const i=ids[pos],q=bank[i],a=state?.answers[i]??''
  show('quiz',tags([t(levels[q[0]]),q[1],(pos+1)+' / '+ids.length])+`<h3>${t(q[2])}</h3>`+(q[6]?q[6].map(v=>`<label class="quizChoice"><input type="radio" name="ans" value="${v}" ${v===a?'checked':''}>${v}</label>`).join(''):input('numberA','Numeric answer|الإجابة الرقمية',a))+
  bar(mock?button('backQ','Previous|السابق'):button('hintQ','Hint|تلميح'),button('enterQ',mock?'Next|التالي':'Check|تحقق','primary'),mock?button('submitMock','Submit exam|تسليم الاختبار'):'')+'<div role="status" id="answerQ"></div>')
  const answer=()=>q[6]?root.querySelector('[name="ans"]:checked')?.value??'':$('numberA').value
  if(mock){
   $('quiz').oninput=()=>{if(Date.now()>=state.end)return finish();state.answers[i]=answer();save('mockV1',state)}
   $('backQ').onclick=()=>{pos=(pos+ids.length-1)%ids.length;question()};$('submitMock').onclick=finish
  }else $('hintQ').onclick=()=>show('answerQ',q[4])
  $('enterQ').onclick=()=>{
   if(mock){pos=(pos+1)%ids.length;question();return}
   const a=answer();if(!a)return
   record(i,a);show('answerQ',feedback(i,a));$('enterQ').textContent=t('Next|التالي');$('hintQ').disabled=true
   $('enterQ').onclick=()=>{pos=(pos+1)%ids.length;question()}
  }
 }
 if(!mock){
  show('qControls',bar(select('difficulty','Difficulty|الصعوبة',list(levels),0),select('topicQ','Topic|الموضوع',[['','All|الكل'],...Object.keys(topicUnit)],'')))
  $('qControls').onchange=()=>{ids=bank.flatMap(([l,s],i)=>(!+$('difficulty').value||l===+$('difficulty').value)&&(!$('topicQ').value||s===$('topicQ').value)?[i]:[]);pos=0;if(ids.length)question();else show('quiz',t('No matching exercise|لا تمارين مطابقة'))};question();return
 }
 if(!state){show('quiz',bar(select('minutes','5 questions · minutes|خمسة أسئلة بالدقائق',['5','10','15'],'10'),button('startMock','Start|ابدأ','primary')))
 $('startMock').onclick=()=>{save('mockV1',{end:Date.now()+60000*+$('minutes').value,ids:[0,1,2,3,4].map(v=>v*3+Math.floor(Math.random()*3)),answers:{}});assessment(root,true)};return ()=>clearInterval(root.examTimer)}
 if(state.finished){review();return}
 ids=state.ids;question();timer=root.examTimer=setInterval(tick,500);tick();return ()=>clearInterval(timer)
}
function stats(){
 const data=read('organicAttempts',[]),rows={}
 for(const a of data){const s=rows[a.topic]??={name:a.topic,n:0,bad:0};s.n++;if(!a.ok)s.bad++}
 return {data,rows:Object.values(rows).sort((a,b)=>b.bad/b.n-a.bad/a.n)}
}
function coach(root,progress){
 const {data,rows}=stats(),weak=rows.find(s=>s.bad),unit=topicUnit[weak?.name]??0
 const plan=`<p>${weak?esc(weak.name)+' · ':''}${t('Review the prerequisite, answer a related question and retry tomorrow.|راجع الأساس ثم حل مسألة ذات صلة وكررها غدًا.')}</p>`+tags([units[unit],units[0]])+links()
 if(progress){
 const days={}
 for(const r of data){const key=new Date(r.time).toLocaleDateString();const v=days[key]??=[0,0];v[0]+=+r.ok;v[1]++}
 root.innerHTML=block('Local practice record|سجل التدريب المحلي',kv('Organic attempts|المحاولات العضوية',data.length)+kv('Distinct items|أسئلة مختلفة',new Set(data.map(x=>x.id)).size)+kv('Accuracy|الدقة',data.length?fmt(100*data.filter(x=>x.ok).length/data.length)+'%':'—')+kv('Lessons|الدروس',read('studied',[]).length+' / '+lessons.length)+kv('General attempts|المحاولات العامة',read('attempts',[]).length)+rows.map(s=>kv(esc(s.name),s.bad+' '+t('errors in|خطأ من')+' '+s.n)+`<progress value="${s.n-s.bad}" max="${s.n}"></progress>`).join('')+plan,'chart')+block('Daily correct / attempted|الصحيح يوميًا',Object.entries(days).reverse().map(([d,a])=>kv(d,a.join(' / '))).join('')||'—');return
 }
 const due=read('reviews',{});let idx=0
 root.innerHTML=block('Local study tutor · rule based|مرشد محلي قائم على قواعد',plan+bar(input('findCard','Search a concept|ابحث عن مفهوم','','search'),select('cardMode','Depth|العمق',[['simple','Simple|مبسّط'],['deep','IChO']],'simple'))+'<article id="flash"></article>')
 function render(){
 const arr=lessons.filter(l=>Object.values(l).join(' ').toLowerCase().includes($('findCard').value.trim().toLowerCase())).sort((a,b)=>((due[a.id]?.date||0)-(due[b.id]?.date||0))||+(b.unit===unit)-+(a.unit===unit))
 if(!arr.length)return show('flash',t('No matching concept.|لا يوجد مفهوم مطابق.'))
 const l=arr[idx%arr.length]
 show('flash',`<h3>${esc(l.title)}</h3><p>${ar?l.ar:l.en}</p>${$('cardMode').value==='deep'?'<p dir="ltr">'+l.advanced+'</p>':''}<p dir="ltr">${l.question}</p>`+kv('Next review|المراجعة',due[l.id]?new Date(due[l.id].date).toLocaleString():t('Now|الآن'))+bar(button('revealCard','Show reasoning|عرض التفسير','primary'),button('skipCard','Next|التالي'),jump('mechanisms','Mechanisms|الآليات'))+'<div id="recalled"></div>')
 $('skipCard').onclick=()=>{idx++;render()}
 $('revealCard').onclick=()=>{show('recalled','<p dir="ltr">'+l.answer+'</p>'+bar(button('missed','Retry in 10 min|بعد 10 دقائق'),button('knew','Remembered|تذكرت')))
 for(const k of ['missed','knew'])$(k).onclick=()=>{const d=k==='missed'?0:Math.min(60,(due[l.id]?.d||0)*2||1);due[l.id]={d,date:Date.now()+(d?86400000*d:600000)};save('reviews',due);idx=0;render()}}
 }
 root.oninput=()=>{idx=0;render()};render()
}
function practical(root){
 root.innerHTML=block('Simulated separations|محاكاة الفصل',bar(select('labChoice','Technique|التقنية',['TLC','Extraction','Recrystallization'],'TLC'))+'<div id="parameters"></div><div id="experiment"></div>'+bar(jump('questions','Practice|تدريب'),jump('textbook','Techniques|التقنيات')),'tubes')
 function load(){
 const mode=$('labChoice').selectedIndex
 const args=[[['Spot / mm',25],['Front / mm',60]],[['D = cₒ / cₐ',2],['Water / mL',100],['Total organic / mL',100],['Equal portions',2]],[['Solute / g',10],['Cold solubility / g per 100 mL',2],['Liquid / mL',100]]][mode]
 show('parameters',bar(...args.map(([s,v],i)=>input('lab'+i,s,v))))
 function update(){
 const vals=args.map((_,i)=>+$('lab'+i).value),[a,b,c,n]=vals
 if(vals.some(v=>!Number.isFinite(v)||v<=0)||(!mode&&a>b)||(mode===1&&(!Number.isInteger(n)||n>100)))return show('experiment','—')
 const frac=mode===0?a/b:mode===1?1-(b/(b+a*c/n))**n:Math.max(0,1-b*c/(100*a))
 show('experiment',`<progress value="${frac}" max="1"></progress><p class="orgFormula" dir="ltr">${mode===0?`Rf = ${a}/${b} = ${fmt(frac)}`:mode===1?`1 − (${b}/(${b} + ${a} × ${c}/${n}))^${n} = ${fmt(frac*100)}% extracted`:`max(0, ${a} − ${b}×${c}/100) = ${fmt(a*frac)} g · ${fmt(frac*100)}%`}</p>`+t(['Equal Rf does not establish identity. Compare on the same plate.|تساوي المعامل لا يثبت هوية المركب. قارن على اللوحة نفسها.','Ideal immiscible phases with constant D. Compare equal total volume split across fresh portions.|طوران غير ممتزجين ومعامل ثابت. قارن تقسيم الحجم نفسه إلى دفعات.','Assume complete hot dissolution and no filtration loss. Recovery does not measure purity.|نفترض الذوبان التام ساخنًا وانعدام فاقد الترشيح. الاسترداد لا يقيس النقاوة.'][mode]))
 }
 $('parameters').oninput=update;update()
 }
 $('labChoice').onchange=load;load()
}
export function mount(root,page){
 if(page==='practical')return practical(root)
 if(page==='mock'||page==='questions')return assessment(root,page==='mock')
 return coach(root,page==='progress')
}

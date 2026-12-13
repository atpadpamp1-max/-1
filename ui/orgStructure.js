import {t,$,fmt,esc,chem,equation,read,save,toast,kv,field,opts,icon} from './common.js'
import {Molecule,CanvasEditor,inspect,loadStructure,getInchi,catalog} from '../engine/molecules.js'
import {models,preset,organicPredict,systems,pathway,modes,media,reagents,labelFor,smilesFor} from '../engine/carbon.js'
import {button,bar,block,select,input,jump,show,download,notice,tags,dataOf} from './orgKit.js'
import {stoich,afterResults} from './results.js'
import {defaults,rowFor} from '../engine/predict.js'
export const initial='C[C@H](O)C(=O)O'
export const sketch=()=>read('drawing',initial)
export function drawing(s,hydrogen=false){
 const mol=Molecule.fromSmiles(s)
 if(hydrogen)mol.addImplicitHydrogens()
 const pic=mol.toSVG(290,128)
 return `<div class="mini" dir="ltr" aria-label="${esc(s)}">${pic}</div>`
}
const buttons=[['CCO','Ethanol'],['c1ccccc1','Benzene'],[initial,'Lactic acid'],['CC(=O)[O-]','Acetate'],['CCOC(C)=O','Ethyl ethanoate'],['C/C=C\\C','(Z)-but-2-ene']]
const hint='The drawing surface uses English tooltips. Choose a bond and drag between atoms, or click to extend. Select the charge, ring, wedge or eraser tool to edit. A blank vertex is carbon.|تظهر تلميحات الأدوات بالإنجليزية. اسحب لتكوين رابطة أو انقر للتمديد. اختر أداة الشحنة أو الحلقة أو الإسفين أو الممحاة. كل رأس بلا رمز يمثل كربونًا.'
function draw(root,ctx){
 const fragments=[['O','–OH'],['N','–NH₂'],['C(=O)O','–COOH'],['C=O','–CHO'],['C#N','–C≡N'],['C','–CH₃'],['OC','–OCH₃'],['F','–F'],['c1ccccc1','Phenyl']]
 root.innerHTML=block('Molecular sketchbook|دفتر الجزيئات',`
 <div class="sketchSplit"><div>
 <div class="orgbar">${buttons.map(([s,k])=>`<button class="chip" data-sketch="${esc(s)}">${k}</button>`).join('')}</div>
 <div id="sketchpad"></div>
 <p class="note">${t(hint)}</p>
 ${bar(select('anchor','Attach to|ذرة الارتباط',[],0),select('fragment','Functional group|المجموعة',fragments,'O'),button('attach','Attach|اربط','outline','plus'))}
 <div id="drawAlert" role="alert"></div>
 <details><summary>${t('Resonance comparison|مقارنة صيغ الرنين')}</summary>
 ${bar(button('snapshot','Pin contributor|تثبيت صيغة'),button('compare','Compare drawing|مقارنة الرسم'))}
 <div id="reference"></div><p id="comparison"></p></details>
 </div><div>
 <div id="analysis"></div>
 ${bar(button('toLab','Predict|التوقع','primary','flask'),jump('viewer','3D view|عرض ثلاثي الأبعاد'))}
 ${bar(button('toBasic','Add to reaction simulator|إضافة للمحاكي','textbtn','plus'))}
 </div></div>
 <div class="grid2"><div>
 ${field('SMILES, InChI, MOL or listed name / condensed formula|أدخل بنية أو اسمًا أو صيغة مكثفة مدرجة','<textarea id="molInput" dir="ltr" rows="3"></textarea>')}
 ${bar(button('importMol','Import|استيراد','primary'),'<label class="outline">'+t('Open file|فتح ملف')+'<input id="molFile" type="file" accept=".mol,.smi,.inchi,.txt" hidden></label>')}
 <p id="importError" role="alert"></p>
 </div><div>
 ${select('format','Export structure|تصدير البنية',[['smiles','SMILES'],['inchi','InChI'],['mol','MOL · V2000']],'smiles')}
 <textarea dir="ltr" id="molOutput" readonly aria-label="Export"></textarea>
 ${bar(button('fileOut','Download|تنزيل'),button('copyMol','Copy|نسخ','textbtn','copy'))}</div></div>
 <p class="note">${t('Standard InChI normalizes some proton and tautomer positions. Retain a MOL file for the original drawing. A molecular formula alone cannot distinguish isomers.|قد يوحّد المعرّف بعض مواضع البروتون والتوتومرات. احتفظ بملف MOL لحفظ الرسم. الصيغة الجزيئية وحدها لا تميّز المتماكبات.')}</p>`,'atom',button('clean','Clear drawing|مسح الرسم','textbtn','reset'))
 const editor=new CanvasEditor($('sketchpad'))
 let current,token=0,ref,mode='skeletal',timer
 const exportValue=()=>{const f=$('format').value;$('molOutput').value=current?.[f]||''}
 function view(){
  if(!current)return
  show('preview',drawing(current.smiles,mode==='displayed'))
  $('display').textContent=t(mode==='displayed'?'Show skeletal|عرض الهيكل':'Show all H atoms|عرض الهيدروجين')
 }
 async function refresh(){
  const n=++token
  if(!ctx.alive())return
  const mol=editor.getMolecule()
  current=null;exportValue();notice('','drawAlert')
  try{
   const r=inspect(mol);current=r
   save('drawing',r.mol)
   const anchors=Array.from({length:mol.getAtoms()},(_,i)=>[i,(i+1)+' · '+mol.getAtomLabel(i)+' (H'+mol.getImplicitHydrogens(i)+')']).filter(([i])=>mol.getImplicitHydrogens(i)>0)
   $('anchor').innerHTML=opts(anchors,anchors[0]?.[0]);$('attach').disabled=!anchors.length
   show('analysis',`<div class="spread"><h3 dir="ltr">${esc(r.entry?.name||t('Name unavailable|الاسم غير متاح'))}</h3><span class="badge">${t('Valid graph|بنية صالحة')}</span></div>
   <div id="preview"></div>${button('display','Display|عرض','textbtn')}
   ${kv('Formula|الصيغة',chem(r.key))}${kv('Condensed|مكثفة',esc(r.entry?.condensed||'—'))}
   ${kv('Molar mass|الكتلة المولية',fmt(r.mass,7)+' g/mol') }${kv('Formal charge|الشحنة الصورية',r.q)}
   ${kv('CIP',esc(r.stereo.join(', ')||'—'))}
   ${tags(r.groups.length?r.groups:['No listed motif|لا مجموعة مدرجة'])}
   <p class="note" id="inchiNote"></p>`)
   $('display').onclick=()=>{mode=mode==='skeletal'?'displayed':'skeletal';view()}
   view();exportValue()
   try{
    const data=await getInchi(mol)
    if(n!==token||!ctx.alive())return
    current.inchi=data.inchi;exportValue();$('inchiNote').textContent=data.message||''
   }catch{if(n===token&&ctx.alive())$('inchiNote').textContent=t('No InChI available.|تعذّر توليد المعرّف.')}
  }catch(e){
   show('analysis','');$('anchor').innerHTML='';$('attach').disabled=true
   notice(e.message,'drawAlert')
  }
 }
 function set(m){editor.setMolecule(m);clearTimeout(timer);refresh()}
 async function load(s){
  try{const m=await loadStructure(s);if(!ctx.alive())return;set(m);notice('','importError')}
  catch(err){if(ctx.alive())notice(t('Import failed. |تعذّر الاستيراد. ')+err.message,'importError')}
 }
 editor.setOnChangeListener(()=>{clearTimeout(timer);timer=setTimeout(refresh,90)})
 load(sketch())
 $('format').onchange=exportValue
 $('clean').onclick=()=>{editor.clearAll();save('drawing','');refresh()}
 $('importMol').onclick=()=>load($('molInput').value)
 $('molFile').onchange=async e=>{const f=e.target.files[0];if(f&&f.size<=100000){$('molInput').value=await f.text();load($('molInput').value)}else notice('One file under 100 kB.|ملف واحد أصغر من ١٠٠ كيلوبايت.','importError')}
 root.querySelectorAll('[data-sketch]').forEach(b=>b.onclick=()=>load(b.dataset.sketch))
 $('fileOut').onclick=()=>{if($('molOutput').value)download($('molOutput').value,'structure.'+({smiles:'smi',inchi:'inchi',mol:'mol'})[$('format').value])}
 $('copyMol').onclick=async()=>{try{await navigator.clipboard.writeText($('molOutput').value);toast('Copied|نُسخ')}catch{$('molOutput').select()}}
 $('attach').onclick=()=>{
  try{
   const x=editor.getMolecule().getCompactCopy(),g=Molecule.fromSmiles($('fragment').value)
   const idx=x.addMolecule(g)
   x.addBond(+$('anchor').value,idx[0]);x.inventCoordinates();inspect(x);set(x)
  }catch(e){notice(e.message,'drawAlert')}
 }
 const skeleton=()=>{
  const m=editor.getMolecule()
  return Array.from({length:m.getAtoms()},(_,i)=>[m.getAtomLabel(i),m.getAllHydrogens(i),...Array.from({length:m.getConnAtoms(i)},(_,j)=>m.getConnAtom(i,j)).sort()].join('-')).join(':')
 }
 $('snapshot').onclick=()=>{if(current){ref={...current,sigma:skeleton()};show('reference',drawing(current.smiles));notice('Edit bond orders and formal charges without moving nuclei.|غيّر رتب الروابط والشحنات دون تحريك الأنوية.','comparison')}}
 $('compare').onclick=()=>notice(!ref||!current?'Pin a valid contributor first.|ثبّت صيغة صالحة أولًا.':ref.key===current.key&&ref.sigma===skeleton()?'Atom order, H counts, σ connectivity and charge agree. Necessary checks only. Identical depictions also pass.|تطابق ترتيب الذرات والهيدروجين وروابط سيغما والشحنة. شروط لازمة فقط وقد يجتازها الرسم المطابق.':'The atom order, σ skeleton, H placement or charge differs. Recheck before treating these as resonance forms.|يختلف الترتيب أو الهيكل أو مواقع الهيدروجين أو الشحنة. راجع قبل اعتبارها صيغ رنين.','comparison')
 $('toLab').onclick=()=>{if(!current)return;const i=models.findIndex(x=>x.from===current.entry?.key);save('carbonPreset',{...preset(Math.max(i,0)),text:current.smiles});location.hash='organicLab'}
 $('toBasic').onclick=()=>{if(current){
  let key=current.entry?.key
  if(!key||/[=≡]|cyclo|cis|trans/.test(key))key=current.key
  ctx.send({rows:[rowFor(key)],env:{...defaults}})
 }}
 return ()=>{token++;clearTimeout(timer);editor.destroy()}
}
function selector(){
 return block('Substitution or elimination?|استبدال أم حذف؟',`<div id="comparePath" class="grid2">
 ${select('substrate','Carbon center|المركز الكربوني',['methyl','primary','secondary','tertiary','benzylic'],'secondary')}
 ${select('power','Attacking species|النوع المهاجم',[['strong','Strong base / nucleophile|قاعدة قوية ونيوكليوفيل'],['bulky','Bulky base|قاعدة ضخمة'],['nuc','Good nucleophile, weak base|نيوكليوفيل جيد وقاعدة ضعيفة'],['weak','Weak neutral nucleophile|نيوكليوفيل ضعيف']],'strong')}
 ${select('solvent','Polar solvent|مذيب قطبي',[['protic','Protic|بروتوني'],['aprotic','Aprotic|غير بروتوني']],'aprotic')}
 <div>${[['beta','β-H present|وجود هيدروجين بيتا'],['anti','Anti geometry accessible|وضع متعاكس متاح'],['stabilized','Anion stabilized, poor leaving group|أنيون مستقر ومجموعة مغادرة ضعيفة']].map(([id,label],i)=>`<label class="orgField"><input type="checkbox" id="${id}" ${i<2?'checked':''}>${t(label)}</label>`).join('')}</div>
 </div><div class="hint" id="pathOut"></div><p class="note">${t('Qualitative reasoning for simple sp³ centers with a leaving group. No solvent-specific rate or product ratio.|مقارنة نوعية لمراكز بسيطة ذات مجموعة مغادرة، دون حساب سرعة أو نسب.')}</p>`,'redox')
}
function simulation(root,ctx){
 const v=read('carbonPreset',preset())
 const amount=(i)=>bar(input('n'+i,'Amount '+i+'|الكمية '+i,v['n'+i]),select('u'+i,'Unit|الوحدة',['mol','mmol','g','mg'],v['u'+i]))
 root.innerHTML=block('Predict from structure|توقع من البنية',`
 ${select('exampleOrg','Study model|نموذج الدراسة',[['','Custom|مخصص'],...models.map((r,i)=>[String(i),systems[r.kind][0]+' · '+labelFor(r.from)+(r.reagent?' + '+labelFor(r.reagent):'')])],'')}
 <div id="organicForm">
 <div class="grid2"><div>${input('text','Substrate · SMILES or listed name|الركيزة · SMILES أو اسم مدرج',v.text,'text')}${amount(1)}</div>
 <div>${select('reagent','Second reactant|المتفاعل الآخر',reagents.map(f=>[f,f?labelFor(f)+' · '+f:'Self-reaction|تفاعل ذاتي']),v.reagent)}<div id="second">${amount(2)}</div></div></div>
 <div class="grid3">${select('cat','Catalyst|المحفز',Object.entries(modes),v.cat)}${select('medium','Medium|الوسط',Object.entries(media),v.medium)}${select('condition','Activation|التنشيط',[['standard','Textbook pathway|مسار الكتاب'],['light','Photochemical|ضوئي'],['other','Other conditions|ظروف أخرى']],v.condition)}</div>
 </div>
 ${bar(button('runOrg','Predict & save|توقع واحفظ','primary','play'),button('useMol','Use my drawing|استخدم رسمي','outline','atom'),jump('draw','Open editor|فتح المحرر'))}
 <p class="note">${t('Conceptual models only. No experimental yields, operating conditions or safety assurances. The structure determines the isomer.|نماذج مفاهيمية فقط دون مردود تجريبي أو ظروف تشغيل أو ضمانات سلامة. البنية تحدد المتماكب.')}</p>`,'flask')+'<div id="orgResult" aria-live="polite"></div>'+selector()
 const choose=()=>{const [path,desc]=pathway(dataOf($('comparePath')));show('pathOut','<b>'+t(path)+'</b><p>'+t(desc)+'</p>')}
 $('comparePath').oninput=choose;choose()
 let serial=0
 function setExample(i){
  const obj=preset(+i)
  for(const [k,val] of Object.entries(obj))$(k).value=val
  $('exampleOrg').value=i;run()
 }
 async function run(store=false){
  const form=dataOf($('organicForm')),n=++serial
  $('second').hidden=!form.reagent
  try{
   const r=await organicPredict(form)
   if(!ctx.alive()||serial!==n)return
   save('carbonPreset',form)
   if(!r.eq){
    show('orgResult',block(r.status,`<p>${t(r.reason)}</p>${tags(r.s.groups)}${bar(...r.related.map(m=>button('match'+models.indexOf(m),systems[m.kind][0]+' · '+labelFor(m.reagent||m.from))))}`,'info'))
    r.related.forEach(m=>$('match'+models.indexOf(m)).onclick=()=>setExample(models.indexOf(m)))
    return
   }
   const [title,,,en,arab,,,limit]=systems[r.rule.kind]
   show('orgResult',block(title,`${equation(r.eq,r.rule,false)}
   <div class="grid2"><div>${drawing(r.s.smiles)}<b>${esc(labelFor(r.rule.from))}</b></div><div>${drawing(smilesFor(r.rule.products[0]))}<b>${esc(labelFor(r.rule.products[0]))}</b></div></div>
   ${tags(['Theoretical pathway|مسار نظري',...r.s.groups])}
   <p>${t(en+'|'+arab)}</p><p>${t(r.rule.select)}</p>
   <p class="hint" dir="auto">${esc(limit)}</p>
   ${bar(button('productEdit','Inspect product|افحص الناتج','outline','atom'),button('sendCalc','Open in stoichiometry|الحسابات الكيميائية','outline','calc'),jump('mechanisms','Mechanisms|الآليات'))}
   <details open><summary>${t('Quantitative analysis|تحليل كمي')}</summary>${stoich(r)}</details>`,'chart'))
   afterResults(r)
   $('productEdit').onclick=()=>{save('drawing',smilesFor(r.rule.products[0]));location.hash='draw'}
   $('sendCalc').onclick=()=>ctx.send({rows:r.rows,env:r.env},r.rule.products.join(' + '))
   if(store){
    const history=read('history',[]);history.unshift({when:Date.now(),lab:{rows:r.rows,env:r.env},organic:form});save('history',history.slice(0,100))
    toast('Saved to reaction history|حُفظ في السجل');$('orgResult').scrollIntoView({block:'start'})
   }
  }catch(e){if(ctx.alive()&&serial===n)show('orgResult',block('INSUFFICIENT INFORMATION','<p>'+esc(e.message)+'</p>','info'))}
 }
 $('organicForm').oninput=()=>{$('exampleOrg').value='';run()}
 $('exampleOrg').onchange=e=>{if(e.target.value!=='')setExample(e.target.value)}
 $('useMol').onclick=async()=>{try{$('text').value=inspect(await loadStructure(sketch())).smiles;run()}catch(e){toast(e.message)}}
 $('runOrg').onclick=()=>run(true);run()
}
export function mount(root,page,ctx){return page==='draw'?draw(root,ctx):simulation(root,ctx)}

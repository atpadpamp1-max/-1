import {parse,chargeText} from '../engine/formula.js'
import {choices,oxidation} from '../engine/oxidation.js'
import {quantity,units,convert} from '../engine/stoich.js'
import {species,resolve,stateFor,lookup} from '../data/species.js'
import {rules,categories} from '../data/rules.js'
import {ar,esc,t,fmt,icon,ib,btn,opts,name,chem,kv,field,head,modal,signed,$} from './common.js'
export const states=[['aq','Aqueous|مائي'],['s','Solid|صلب'],['l','Liquid|سائل'],['g','Gas|غاز']]
const solutionIcon=i=>`<span class="tile c${i%4}"><svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${i%2?'<path d="M6 4h20M8 4v22q0 2 2 2h12q2 0 2-2V4M8 10h4M8 15h4M8 21h4"/><path d="M8 18Q12 16 16 18t8 0v8q0 2-2 2H10q-2 0-2-2Z" fill="currentColor" fill-opacity=".23"/>':'<path d="M11 4h10m-9 0v10L5 25q-2 3 2 3h18q4 0 2-3l-7-11V4M12 9h4"/><path d="M9 19q3-2 7 0t7 0l4 6q2 3-2 3H7q-4 0-2-3Z" fill="currentColor" fill-opacity=".23"/>'}<circle cx="19" cy="23" r="1" fill="currentColor" stroke="none"/></svg></span>`
export function rowHTML(r,i){
 const label=t('Reactant|المتفاعل')+' '+(i+1)
 return `<div class="rowwrap" data-i="${i}">${i?'<div class="join"><span>'+icon('plus',15)+'</span></div>':''}
 <div class="reactant">
 <button class="compound" data-do="edit:${i}" aria-label="${label} · ${t('Edit formula|تعديل الصيغة')}">${solutionIcon(i)}<span class="substance"><strong>${r.f?chem(r.f):t('Choose substance|اختر مادة')}</strong><small>${r.f?name(r.f):t('Name or formula|الاسم أو الصيغة')}</small></span>${icon('down',15)}</button>
 <label class="state"><select aria-label="${label} · ${t('State|الحالة')}" data-row="state">${opts(states,r.state)}</select></label>
 <div class="numberbox" dir="ltr"><input type="number" min="0" step="any" aria-label="${label} · ${t('Quantity|الكمية')}" data-row="amount" value="${esc(r.amount)}"><select aria-label="${label} · ${t('Unit|الوحدة')}" data-row="unit">${opts(units,r.unit)}</select></div>
 ${ib('remove:'+i,'x','Remove reactant|إزالة متفاعل',17)}</div>
 ${r.unit==='mol/L'||(r.state==='aq'&&['L','mL'].includes(r.unit))?`<label class="stock">${r.unit==='mol/L'?t('Volume|الحجم'):t('Stock concentration|تركيز المحلول')}<input type="number" min="0" step="any" data-row="${r.unit==='mol/L'?'ml':'C'}" value="${esc(r.unit==='mol/L'?r.ml:r.C)}">${r.unit==='mol/L'?'mL':'mol/L'}</label>`:''}</div>`
}
const solvents=[['water','Water|ماء'],['none','No solvent|دون مذيب'],['ethanol','Ethanol|إيثانول'],['other','Other non-aqueous|غير مائي آخر']]
function condition(ic,label,key,unit,v){
 return `<label class="condition">${icon(ic,18)}<span>${t(label)}</span><span class="numberbox" dir="ltr"><input type="number" step="any" placeholder="Auto" aria-label="${t(label)}" data-env="${key}" value="${esc(v)}"><b>${unit}</b></span></label>`
}
export function editor({rows,env},manual=''){
 return `<div class="workspace">
 <section class="card reactants">${head('tubes','Reactants|المتفاعلات',`<div class="tools"><button data-do="examples" class="textbtn">${icon('book',16)}${t('Load example|تحميل مثال')}${icon('down',14)}</button><i></i>${ib('reset','reset','Reset workspace|إعادة ضبط')}</div>`)}
 <div class="editorbody"><div class="rows">${rows.map(rowHTML).join('')}</div>
 <div class="rowlinks">${btn('add','plus','Add reactant|إضافة متفاعل','textbtn') }${btn('periodic','table','Periodic table|الجدول الدوري','textbtn subtle')}</div>
 ${manual}
 <button class="primary predict" data-do="predict">${icon('play',16)}${t('Predict Reaction|توقّع التفاعل')}</button></div></section>
 <section class="card conditions">${head('sliders','Conditions|الظروف',ib('defaults','reset','Reset conditions|إعادة ضبط الظروف',16))}
 <div class="condbody">
 ${condition('thermo','Temperature|درجة الحرارة','temp','°C',env.temp)}
 ${condition('gauge','Pressure|الضغط','pressure','atm',env.pressure)}
 ${condition('drop','pH|الأس الهيدروجيني','pH','pH',env.pH)}
 <label class="condition">${icon('beaker',18)}<span>${t('Solvent|المذيب')}</span><select aria-label="${t('Solvent|المذيب')}" data-env="solvent">${opts(solvents,env.solvent)}</select></label>
 ${btn('advanced','sliders','Advanced settings|إعدادات متقدمة','advanced')}</div></section>
 </div><div id="result" aria-live="polite"></div>`
}
export function advanced(env){
 modal('Advanced conditions|ظروف متقدمة',`<form id="advanced"><div class="grid2">
 ${field('Medium|الوسط',`<select name="medium">${opts([['auto','Automatic|تلقائي'],['neutral','Neutral|متعادل'],['acidic','Acidic|حمضي'],['basic','Basic|قاعدي']],env.medium)}</select>`)}
 ${field('Catalyst|المحفز',`<input name="catalyst" value="${esc(env.catalyst)}" placeholder="${t('None|لا يوجد')}">`)}
 <label><input type="checkbox" name="oxygen" ${env.oxygen?'checked':''}> ${t('Oxygen present|وجود الأكسجين')}</label>
 <label><input type="checkbox" name="light" ${env.light?'checked':''}> ${t('Light exposure|التعرض للضوء')}</label></div>
 <p>${t('pH describes the starting medium. It does not supply missing ions. Oxygen must be listed if consumed. Light is a qualitative flag. No catalyst-specific model is assumed.|يصف الأس الهيدروجيني الوسط الابتدائي ولا يضيف أيونات مفقودة. أضف الأكسجين صراحةً إذا استُهلك. الضوء عامل نوعي ولا يُفترض نموذج لمحفز محدد.')}</p>
 <p>${t('Select a reactant to edit its stock molarity, charge and oxidation state.|اختر متفاعلاً لتعديل التركيز والشحنة وعدد التأكسد.')}</p>
 <button class="primary">${t('Apply conditions|تطبيق الظروف')}</button></form>`)
}
export function examples(filter='',redoxOnly=false){
 return rules.map((r,i)=>({r,i})).filter(({r})=>(!redoxOnly||r.redox)&&(!filter||[...r.left,...r.right,...r.left.map(name),...r.cats.map(c=>categories[c])].join(' ').toLowerCase().includes(filter.toLowerCase()))).map(({r,i})=>`<button data-do="load:${i}" class="listitem"><b dir="ltr">${r.left.map(chem).join(' + ')}</b><span>${t(categories[r.cats[0]])}</span>${icon('right',15)}</button>`).join('')||t('No results|لا توجد نتائج')
}
export function showExamples(){
 modal('Load example|تحميل مثال',`<input class="wide" id="filterEx" placeholder="${t('Search by formula, name or category|ابحث بالصيغة أو الاسم أو التصنيف')}"><div id="examplelist">${examples()}</div>`)
 $('filterEx').focus()
}
export function edit(r,i,env,apply){
 modal(i<0?'Add reactant|إضافة متفاعل':'Edit reactant|تعديل المتفاعل',`<form id="editForm">
 ${field('Chemical name or formula|الاسم أو الصيغة',`<input id="formula" dir="auto" required autocomplete="off" value="${esc(r.f)}" placeholder="H2SO4, Fe^2+, NH4+, CuSO4·5H2O">`)}
 <div id="suggest"></div><div id="parsed"></div>
 <div class="grid2">
 ${field('Ionic charge|الشحنة الأيونية',`<input type="number" id="charge" step="1" dir="ltr" value="0">`)}
 ${field('Oxidation state|عدد التأكسد','<select id="oxid"></select>')}
 ${field('Physical state|الحالة الفيزيائية',`<select id="phase">${opts(states,r.state)}</select>`)}
 ${field('Stock concentration (mol/L)|تركيز المحلول (مول/لتر)',`<input type="number" step="any" min="0" id="concentration" value="${esc(r.unit==='mol/L'?r.amount:r.C)}">`)}
 </div><p class="note">${t('Use ^ for charge, e.g. SO4^2−. Choose a different ion to explore other oxidation states. Stock molarity sets aqueous volume.|استخدم ^ للشحنة، وغيّر الأيون لدراسة حالة تأكسد أخرى. يحدد التركيز حجم المحلول المائي.')}</p>
 <div id="editError" role="alert"></div><div class="spread">${btn('pick:'+i,'table','Periodic table|الجدول الدوري','textbtn')}<button class="primary">${t('Apply|تطبيق')}</button></div></form>`)
 const input=$('formula')
 function inspect(search=false,auto=false){
  const v=input.value.trim().toLowerCase()
  const suggestions=Object.keys(species).filter(k=>!v?['NaOH','HCl','H2O','CuSO4','Zn','AgNO3'].includes(k):[k,species[k].name,species[k].ar].some(l=>l?.toLowerCase().includes(v))).sort((a,b)=>Number(b.toLowerCase().startsWith(v))-Number(a.toLowerCase().startsWith(v))).slice(0,6)
  $('suggest').innerHTML=search?suggestions.map(k=>`<button type="button" data-sub="${k}">${chem(k)} <small>${name(k)}</small></button>`).join(''):''
  $('editError').textContent=''
  try{
   const s=parse(resolve(input.value))
   if(auto)$('phase').value=s.phase||stateFor(s.key)
   $('charge').value=s.q
   const states=oxidation(s.key)
   $('oxid').innerHTML=opts([['','Automatic|تلقائي'],...Object.keys(s.atoms).flatMap(e=>choices(e).map(n=>[e+':'+n,e+' '+signed(n)]))],auto?'':r.ox)
   $('parsed').innerHTML=`${chem(s.key)} · ${fmt(s.mass,7)} g/mol <small>${Object.entries(states).map(([k,v])=>k+' '+[v].flat().map(signed).join('/')).join(' · ')}</small>`
  }catch{$('parsed').textContent=v?t('Check the formula or select a result.|تحقق من الصيغة أو اختر نتيجة.'):''
   $('charge').value='';$('oxid').innerHTML=opts([['','Automatic|تلقائي']],'')}
 }
 inspect(!r.f)
 input.focus();input.select()
 input.oninput=()=>inspect(true,true)
 $('suggest').onclick=e=>{const b=e.target.closest('[data-sub]');if(b){input.value=b.dataset.sub;inspect(false,true)}}
 $('charge').onchange=()=>{try{input.value=parse(resolve(input.value)).body+chargeText(+$('charge').value);inspect(false,true)}catch{}}
 $('editForm').onsubmit=e=>{
  e.preventDefault()
  try{
   const s=lookup(input.value),state=$('phase').value,C=$('concentration').value
   const row={...r,f:s.key,state,ox:$('oxid').value,C}
   if(row.unit==='mol/L')row.amount=C
   if(s.key==='Ca(OH)2'&&r.f!==s.key&&row.unit!=='mol/L'&&+C===0.1)row.C=0.01
   if(state!=='aq'&&row.unit==='mol/L'||!['g','aq'].includes(state)&&['L','mL'].includes(row.unit)){row.unit='mol';row.amount=1}
   if(state==='aq'&&C!==''&&!(+C>0))throw Error('Check concentration')
   quantity({...row,amount:row.amount||1},env)
   apply(row)
  }catch(err){$('editError').textContent=ar?'تحقق من الصيغة والشحنة وحالة التأكسد والكمية.':err.message}
 }
}

import {t,$,ar,fmt,esc,chem,save,kv} from './common.js'
import {bar,select,block,input,button,jump,show,logAttempt} from './orgKit.js'
import {spectra,composition,weak,activation,inferCHO,optics} from '../engine/analysis.js'
const f=v=>fmt(v,6)
const math=[
 ['Composition & DBE|التركيب وعدم الإشباع',[['Formula|الصيغة','C4H8O2','text']],s=>{
 const p=composition(s),a=p.percent
 return kv('M',a.map(([e,n,m])=>n+' × '+m).join(' + ')+' = '+f(p.mass)+' g/mol')+a.map(([e,n,m,v])=>kv(e,`100 × ${n} × ${m} / ${f(p.mass)} = ${f(v)}%`)).join('')+kv('Empirical · divide by GCD|الأولية بالقاسم المشترك',chem(p.emp))+kv('DBE · neutral CHNOX|درجات عدم الإشباع',p.dbe===null?'—':'(2C + 2 + N − H − X) / 2 = '+p.dbe)
 }],
 ['Combustion · CHO|احتراق كامل',[['Sample / g',0.46],['CO₂ / g',0.88],['H₂O / g',0.54],['M / g mol⁻¹',46.07]],(m,c,h,M)=>{
 const r=inferCHO(m,c,h,M)
 return kv('n(C), n(H), n(O)',`${c}/M(CO₂), 2×${h}/M(H₂O), (${m}−mC−mH)/M(O) = ${r.arr.map(f).join(', ')} mol`)+kv('nᵢ M / m',r.counts.map(f).join(', ')+' ≈ '+chem(r.f))+kv('Empirical|الأولية',chem(r.emp))
 }],
 ['Optical activity|النشاط الضوئي',[['R / mol',8],['S / mol',2],['α / °',4],['l / dm',2],['c / g mL⁻¹',0.1]],(a,b,x,l,c)=>{
 const r=optics(a,b,x,l,c);return kv('ee',`100 × abs(${a} − ${b}) / (${a} + ${b}) = ${f(r.ee)}%`)+kv('[α] at fixed T, λ',`${x} / (${l} × ${c}) = ${f(r.rotation)} ° mL g⁻¹ dm⁻¹`)
 }],
 ['Arrhenius · first order|أرينيوس والرتبة الأولى',[['k₁ / s⁻¹',0.01],['T₁ / K',298],['k₂ / s⁻¹',0.02],['T₂ / K',310]],(a,b,c,d)=>kv('Apparent Eₐ',`8.31446 ln(${c}/${a}) / (1/${b} − 1/${d}) = ${f(activation(a,b,c,d))} kJ/mol (÷1000)`)+kv('t½ at T₁',`ln 2 / ${a} = ${f(Math.log(2)/a)} s`)],
 ['Weak acid · 25 °C|حمض ضعيف',[['C₀ HA / mol L⁻¹',0.01],['pKa HA',4.76],['pKa BH⁺',9.25]],(c,a,b)=>{
 const r=weak(c,a,b);return kv('Ideal HA alone · h = [H⁺]',`h = 10⁻¹⁴/h + ${c} × ${f(r.ka)}/(${f(r.ka)} + h) → ${f(r.h)} M`)+kv('pH','−log h = '+f(r.pH))+kv('HA + B ⇌ A⁻ + BH⁺',`K = 10^(${b} − ${a}) = ${f(r.K)}`)
 }]
]
export function mount(root,page){
 if(page==='math'){
 root.innerHTML=block('Calculations|الحسابات',select('toolMath','Model|النموذج',math.map(([l],i)=>[i,l]),0)+'<div id="args"></div><div id="steps"></div>'+bar(jump('organicLab','Yields & atom economy|المردود واقتصاد الذرات'),jump('retro','Sequence yield|المردود الكلي')),'calc')
 function render(){
 const [,fields,calc]=math[$('toolMath').value]
 show('args',bar(...fields.map(([label,v,type],i)=>input('arg'+i,label,v,type))))
 function compute(){try{show('steps',calc(...fields.map(([,v,type],i)=>{let s=$('arg'+i).value;return type?s:s===''?NaN:+s})))}catch(e){$('steps').textContent=t(e.message)}}
 $('args').oninput=compute;compute()
 }
 $('toolMath').onchange=render;render();return
 }
 const labels=['¹H NMR · δ (ppm)','¹³C NMR · δ (ppm)','IR · cm⁻¹','MS · m/z']
 root.innerHTML=block('Unknown structure|كشف المجهول',bar(select('unknown','Case|الحالة',spectra.map((s,i)=>[i,'U'+(i+1)+' · '+s[0]]),0),select('tech','Technique|التقنية',labels.map((l,i)=>[i,l]),0))+'<p class="hint">'+t('Simulated clues only. Selected signals, schematic heights and spacing. IR dips represent absorption. MS base peak = 100.|إشارات تعليمية محاكاة، ارتفاعاتها وتباعدها تخطيطي. انخفاضات IR للامتصاص وقمة الأساس في MS تساوي 100.')+'</p><div id="plot"></div>'+bar(select('guess','Identity|هوية المركب',[['','—'],...spectra.map(r=>r[1]).sort()],''),button('solveU','Submit|أرسل','primary'))+'<div id="solutionU" role="status"></div>','chart')
 function plot(){
 const i=+$('tech').value,data=spectra[$('unknown').value][3+i],max=[11,220,4000,100][i],base=i===2?24:170
 let svg='',text=''
 data.forEach(r=>{
 const [x,y,m,j]=Array.isArray(r)?r:[r,1],X=36+630*(i===3?x/max:1-x/max),multiplets={t:[1,2,1],q:[1,3,3,1]},heights=multiplets[m]||[1],h=i===0?Math.min(130,40+15*y):i===1?110:y*1.35
 svg+=heights.map((a,k)=>{let cx=X+(k-(heights.length-1)/2)*4;return `<path d="M${cx-2} ${base}l2 ${(i===2?1:-1)*h*a/Math.max(...heights)} L${cx+2} ${base}" fill="none" stroke="var(--violet)" stroke-width="2"/>`}).join('')
 text+=kv(String(x),i===0?y+'H · '+m+(j?' · J ≈ '+j+' Hz':''):i===1?'¹³C':i===2?t('Absorption|امتصاص'):y+'%')
 })
 for(let k=0;k<=5;k++)svg+=`<text x="${36+126*k}" y="195" text-anchor="middle" fill="currentColor">${fmt(max*(i===3?k/5:1-k/5))}</text>`
 show('plot',`<svg dir="ltr" viewBox="0 0 700 210" role="img" aria-label="${labels[i]}"><path d="M36 ${base}h630" stroke="currentColor"/>${svg}</svg>`+text)
 }
 $('tech').onchange=plot;$('unknown').onchange=()=>{show('solutionU','');$('guess').value='';$('solveU').disabled=false;plot()}
 $('solveU').onclick=()=>{if(!$('guess').value)return;const r=spectra[$('unknown').value],ok=$('guess').value===r[1];logAttempt('Spectroscopy',r[1],ok);$('solveU').disabled=true
 show('solutionU','<h3>'+(ok?'✓ ':'✗ ')+r[1]+'</h3><p>'+esc(r[ar?8:7])+'</p>'+button('drawU','Open in editor|افتح البنية'))
 $('drawU').onclick=()=>{save('drawing',r[2]);location.hash='draw'}}
 plot()
}

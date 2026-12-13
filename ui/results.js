import {t,ar,$,icon,ib,btn,head,esc,fmt,signed,chem,kv,equation,opts,field,name} from './common.js'
import {rules,categories} from '../data/rules.js'
import {oxidation} from '../engine/oxidation.js'
import {explanation} from '../engine/education.js'
import {periodic} from '../data/elements.js'
import {nernst} from '../engine/thermo.js'
import {visuals,activateVisuals} from './visuals.js'
const sections={overview:'Overview|نظرة عامة',stoich:'Stoichiometry|الحسابات',redox:'Redox|الأكسدة والاختزال',thermo:'Thermodynamics|الطاقة والاتزان',visual:'Visualizations|الرسوم',learn:'Explanation|الشرح'}
export const tags=rule=>rule.cats.map(c=>`<span class="tag" title="${t(categories[c].split('|').slice(2).join('|'))}">${t(categories[c])}</span>`).join('')
export function results(r,tab,level){
 if(!r.eq)return `<section class="card content notice"><h2>${icon('info')}${r.status}</h2><p>${r.invalid&&ar?'تحقق من الصيغة والكمية والوحدة والشحنة وحالة التأكسد.':esc(t(r.reason))}</p>
 ${r.t?kv('Qsp / Ksp',fmt(r.t.Qsp)+' / '+r.rule.Ksp):''}
 ${(r.inputs||[]).map(a=>kv(chem(a.key),fmt(a.mass,7)+' g/mol · '+fmt(a.n)+' mol · '+fmt(a.massG)+' g')).join('')}
 ${(r.matches||[]).map(x=>btn('load:'+rules.indexOf(x),'flask',x.left.join(' + '))).join(' ')}</section>`
 const manual=r.manual
 if(manual)tab='stoich'
 return `<section class="card output">
 ${head('chart','Reaction Analysis|تحليل التفاعل',`<div class="tools"><span class="badge">${icon('circle',15)}${t('Balanced|موزونة')}</span><i></i>${ib('copy','copy','Copy equation|نسخ المعادلة',16)}${ib('expand','expand','Expand|تكبير',17)}</div>`)}
 ${manual?'<p class="warn">PREDICTION NOT VERIFIED · '+t('User-supplied products. Conservation only.|نواتج مدخلة يدويًا. حفظ الكميات فقط.')+'</p>':''}
 ${r.rule.polymer?'<p class="warn">n CH₂=CH₂ → [–CH₂–CH₂–]ₙ · '+t('Amounts and particles below count repeat units, never polymer chains.|الكميات والجسيمات لوحدات التكرار فقط وليست للسلاسل.')+'</p>':''}
 ${r.rule.slow?'<p class="warn">'+t('Theoretical endpoint only. Kinetic barriers may prevent observable reaction.|حد نظري فقط. قد تمنع الحواجز الحركية حدوث تفاعل ملحوظ.')+'</p>':''}
 <div id="overall">${equation(r.eq,r.rule,!manual)}</div>
 ${manual?'':`<div class="tabs">${Object.keys(sections).map(k=>btn('tab:'+k,'',sections[k],k===tab?'on':'')).join('')}</div>`}
 <div class="content analysis">${({overview,stoich,redox,thermo,visual:visuals,learn})[tab](r,level)}</div>
 </section>`
}
function overview({rule,ions,t:a,env,st}){
 return `<div class="flex tags">${tags(rule)}</div>
 <p>${t(rule.why)}</p>
 ${rule.cats.some(c=>['gas','combustion','redox'].includes(c))?'<p class="note">'+t('Safety · This model cannot predict heat release rates, gas pressure buildup, exposure hazards or safe handling. Do not reproduce it experimentally.|السلامة · لا يتنبأ النموذج بمعدلات إطلاق الحرارة أو تراكم ضغط الغازات أو مخاطر التعرض أو التداول الآمن. لا تنفذ التجربة عمليًا.')+'</p>':''}
 <details><summary>${t('Classification & conservation|التصنيف والتحقق من الحفظ')}</summary>
 ${rule.cats.map(key=>'<p><b>'+t(categories[key])+'</b> · '+t(categories[key].split('|').slice(2).join('|'))+'</p>').join('')}
 ${kv('Stoichiometric mass balance|اتزان الكتلة',fmt(st.basis,8)+' g = '+fmt(st.right.reduce((v,a)=>v+a.c*a.mass,0),8)+' g')}
 ${kv('Charge balance|اتزان الشحنة',st.left.reduce((v,a)=>v+a.c*a.q,0)+' = '+st.right.reduce((v,a)=>v+a.c*a.q,0))}
 <p>${t('Mass uses neutral atomic weights. Charge is checked separately. Atom counts are shown in the advanced explanation.|الكتلة من أوزان الذرات المتعادلة. تُفحص الشحنة بشكل منفصل. يظهر عد الذرات في الشرح المتقدم.')}</p></details>
 ${rule.diprotic?'<p>'+t('Full neutralization approximation. Bisulfate speciation is omitted.|تقريب التعادل التام مع إهمال توزع البيكبريتات.')+'</p>':''}
 <div class="metrics">${kv('Maximum extent|أقصى تقدم',fmt(st.extent)+' mol') }${kv('Limiting|المحدد',st.left.filter(a=>a.limiting).map(s=>chem(s.key)).join(' + '))}${a.pH!=null?kv('Final pH ≈|الأس الهيدروجيني النهائي',fmt(a.pH)):kv('First product ceiling|الحد الأعلى للناتج الأول',fmt(st.right[0].massG)+' g')}</div>
 ${rule.eq?`<p class="note">${t('Equilibrium process. Maximum conversion is a bound.|عملية اتزان. التحول الأقصى حد أعلى.')} ${a.eqMol!=null?t('Ideal equilibrium estimate for|تقدير الاتزان المثالي لـ')+' '+chem(st.right[0].key)+' ≈ '+fmt(a.eqMol)+' mol':t('Equilibrium yield unavailable.|مردود الاتزان غير متوفر.')}</p>`:''}
 ${ions.spectators.length?`<h3>${t('Complete ionic equation|المعادلة الأيونية الكاملة')}</h3>${equation(ions.full,rule)}
 <h3>${t('Net ionic equation|المعادلة الأيونية الصافية')}</h3>${equation(ions.net,rule)}
 ${kv('Spectator ions|الأيونات المتفرجة',ions.spectators.map(chem).join(', '))}`:''}
 ${!rule.dry?`<p class="note">${t('Dilute solutions. Aqueous stocks default to 0.10 M (0.010 M for calcium hydroxide). Select a compound to edit. Volumes add ideally. Ionic inputs omit counterions.|محاليل مخففة. التركيز الافتراضي ٠٫١ مول/لتر (٠٫٠١ لهيدروكسيد الكالسيوم). اختر المركب لتعديله. تفترض الحجوم جمعية وتُحذف الأيونات المقابلة للمدخلات الأيونية.')}</p>`:''}
 ${rule.cats.includes('precip')&&!rule.Ksp?'<p>'+t('Conditional on supersaturation. No numerical Ksp check is available.|مشروط بفرط التشبع. لا تتوفر مقارنة عددية بحاصل الإذابة.')+'</p>':''}
 ${env.light?'<p>'+t('Light may open competing photochemical pathways. These are unmodeled.|قد يسبب الضوء مسارات ضوئية غير مشمولة بالنموذج.')+'</p>':''}
 ${env.oxygen&&!rule.left.includes('O2')?'<p>'+t('Dissolved oxygen may introduce competing oxidation. Shown yields exclude this side process.|قد يسبب الأكسجين الذائب أكسدة منافسة. تستبعد الحسابات هذا المسار.')+'</p>':''}
 ${env.pH!==''||env.medium!=='auto'?'<p>'+t('The selected medium is a qualitative compatibility check. Buffer capacity and final pH cannot be inferred from an initial pH.|الوسط المحدد لفحص التوافق نوعيًا فقط. لا يكفي الأس الابتدائي لحساب سعة المحلول المنظم أو الأس النهائي.')+'</p>':''}
 ${!a.ref?'<p>'+t('Standard data remain at 25 °C. Temperature-dependent equilibrium constants and rates are unavailable.|البيانات القياسية عند ٢٥ درجة فقط. لا تتوفر ثوابت اتزان أو سرعات تعتمد على الحرارة.')+'</p>':''}
 <a href="#knowledge">${t('Scientific references and model limits|المصادر وحدود النموذج')} →</a>`
}
function calc(a,env){
 const {unit:u,amount:x}=a.row
 const expr=['g','mg'].includes(u)?x+' '+u+(u==='mg'?' × 0.001 g/mg':'')+' / '+fmt(a.mass,7)+' g mol⁻¹':['mol','mmol'].includes(u)?x+' '+u+(u==='mmol'?' × 0.001 mol/mmol':''):a.state==='g'?`PV/RT = ${env.pressure} atm × ${fmt(a.volume)} L / (0.0820574 L atm mol⁻¹ K⁻¹ × ${fmt(+env.temp+273.15)} K)`:fmt(a.conc)+' mol/L × '+fmt(a.volume)+' L'
 return `<div dir="ltr">n = ${esc(expr)} = ${fmt(a.n)} mol</div>`
}
export function stoich({st,env,rule,t:th}){
 const table=(list,inputs)=>`<div class="scroll"><table><thead><tr><th>${t(inputs?'Reactant|المتفاعل':'Product|الناتج')}</th><th>M (g/mol)</th><th>n (mol)</th><th>m (g)</th><th>${t('Particles|الجسيمات')}</th><th>${t(inputs?'Remaining (mol)|المتبقي (مول)':'Atom economy|اقتصاد الذرات')}</th></tr></thead><tbody>${list.map(a=>`<tr><td>${chem(a.key)} ${inputs?'<small>'+t(a.limiting?'Limiting|محدد':'Excess|فائض')+'</small>':''}</td><td>${fmt(a.mass,7)}</td><td>${fmt(a.n)}</td><td>${fmt(a.massG)}</td><td>${fmt(a.particles)}</td><td>${inputs?fmt(a.remaining):fmt(a.economy)+'%'}</td></tr>`).join('')}</tbody></table></div>`
 return `<h3>${t('Stoichiometric ceiling|الحد الستوكيومتري الأعلى')}</h3>
 ${kv('Reaction extent|مدى التفاعل','ξmax = min(nᵢ / νᵢ) = '+fmt(st.extent)+' mol')}
 ${table(st.left,true)}<h3>${t('Theoretical yields|المردود النظري')}</h3>${table(st.right,false)}
 ${rule.eq?'<p>'+t('Remaining amounts assume maximum conversion. Equilibrium yield|تفترض الكميات المتبقية أقصى تحول. مردود الاتزان')+' · '+(th?.eqMol!=null?chem(st.right[0].key)+' ≈ '+fmt(th.eqMol)+' mol':t('Unavailable|غير متاح'))+'</p>':''}
 <div class="grid2">${field('Target product|الناتج المطلوب','<select id="target">'+opts(st.right.map((a,i)=>[i,a.key]),0)+'</select>') }${field('Actual yield (g)|المردود الفعلي (غ)','<input id="actual" min="0" step="any" type="number" placeholder="—">')}</div>
 <p id="yield" dir="ltr"></p>
 <h3>${t('Calculation steps|خطوات الحساب')}</h3>
 ${[...st.left,...st.right].map(a=>`<details><summary>${chem(a.key)} · ${fmt(a.massG)} g</summary><div dir="ltr">
 M = ${Object.entries(a.atoms).map(([k,n])=>n+' × '+periodic[k].mass).join(' + ')} = ${fmt(a.mass,7)} g/mol<br>
 ${a.items?a.items.map(x=>calc(x,env)).join('')+`n/ν = ${fmt(a.n)}/${a.c} = ${fmt(a.ratio)} mol<br>n(remaining) = ${fmt(a.n)} − ${a.c} × ${fmt(st.extent)} = ${fmt(a.remaining)} mol (${fmt(a.remaining*a.mass)} g)`:`n = νξ = ${a.c} × ${fmt(st.extent)} mol = ${fmt(a.n)} mol<br>AE = 100 × ${a.c} × ${fmt(a.mass)} / ${fmt(st.basis)} = ${fmt(a.economy)}%`}
 <br>m = nM = ${fmt(a.n)} mol × ${fmt(a.mass)} g/mol = ${fmt(a.massG)} g<br>N = nNₐ = ${fmt(a.n)} mol × 6.02214076 × 10²³ mol⁻¹ = ${fmt(a.particles)}
 ${a.gas||a.state==='g'&&a.volume?`<br>V = nRT/P = ${fmt(a.n)} × 0.0820574 × ${fmt(+env.temp+273.15)} / ${env.pressure} = ${fmt(a.gas||a.volume)} L`:''}
 ${a.conc&&(!a.items||a.items.length===1)?`<br>c = n/V = ${fmt(a.n)} mol / ${fmt(a.volume||st.liters)} L = ${fmt(a.conc)} mol/L`:''}
 </div></details>`).join('')}`
}
function redox({st,z,rule}){
 return `<div class="grid2">${[st.left,st.right].map((list,i)=>`<div><h3>${t(i?'Final oxidation states|أعداد التأكسد النهائية':'Initial oxidation states|أعداد التأكسد الابتدائية')}</h3>${list.map(s=>kv(chem(s.key),Object.entries(oxidation(s.key)).map(([e,n])=>e+' '+[n].flat().map(signed).join('/')).join(' · '))).join('')}</div>`).join('')}</div>
 ${!z?'<p>'+t('No net electron exchange between redox couples. Check individual carbon sites for organic transformations.|لا يوجد تبادل صافٍ بين أزواج الأكسدة والاختزال. افحص مواقع الكربون المنفردة في التحولات العضوية.')+'</p>':`
 <h3>${t('Oxidation-number method|طريقة أعداد التأكسد')}</h3>
 <div class="transfer" dir="ltr"><b>${chem(z.reducer)}</b><span>${z.e} e⁻ →</span><b>${chem(z.oxidizer)}</b></div>
 ${z.changes.map(({el,start,end,delta},i)=>kv(i?'Oxidizing agent|العامل المؤكسد':'Reducing agent|العامل المختزل',chem(i?z.oxidizer:z.reducer)+' · '+el+' '+signed(start)+' → '+signed(end)+' (Δ '+signed(delta)+')')).join('')}
 <p>${t('Equalize electrons lost and gained. Count atoms of each changing element, including subscripts.|ساوِ الإلكترونات المفقودة والمكتسبة واحسب عدد ذرات كل عنصر متغير.')}</p>
 <div dir="ltr">${z.changes.map(x=>z.e/Math.abs(x.delta)+' × |'+signed(x.delta)+'|').join(' = ')} = ${z.e} e⁻</div>
 <h3>${t('Half-reaction method|طريقة أنصاف التفاعلات')}</h3>
 <p>${t('Balance other atoms, then O with water, H with protons and charge with electrons. In basic medium neutralize protons with hydroxide and cancel water. Scale both halves to cancel electrons.|وازن الذرات الأخرى ثم الأكسجين بالماء والهيدروجين بالبروتونات والشحنة بالإلكترونات. في الوسط القاعدي عادل البروتونات بالهيدروكسيد واختزل الماء. اضرب النصفين لحذف الإلكترونات.')}</p>
 ${[z.ox,z.red].map((h,i)=>`<h4>${t(i?'Reduction|اختزال':'Oxidation|أكسدة')} × ${z.e/h.c[h.left.concat(h.right).indexOf('e^-')]}</h4>${equation(h,rule,false)}`).join('')}
 <h4>${t('Net reaction|التفاعل الصافي')}</h4>${equation(z.equation,rule,false)}
 ${kv('E° (reduction potentials)|جهدا الاختزال القياسيان',[z.Ea,z.Ec].map(v=>fmt(v)+' V').join(' / '))}
 ${z.E!=null?kv('E°cell',fmt(z.E)+' V · '+t(z.E>0?'Favored at standard state|مفضل قياسيًا':'Unfavored at standard state|غير مفضل قياسيًا')):''}
 <p>${t('Half-equations are formal electron bookkeeping. Blank potentials indicate missing or inapplicable aqueous data.|تمثل أنصاف المعادلات حسابًا صوريًا للإلكترونات. الفراغ يعني غياب البيانات المائية أو عدم انطباقها.')}</p>`}`
}
function thermo({t:a,z,env,rule}){
 return `<h3>${t('Standard-state reference · 298.15 K|الحالة القياسية · ٢٩٨٫١٥ كلفن')}</h3>
 <p>${t('Per mole of net reaction. Unit activities, 1 bar for gases. A dash indicates unavailable data.|لكل مول من التفاعل الصافي. نشاط يساوي واحدًا وبار واحد للغازات. الشرطة تعني غياب البيانات.')}</p>
 ${[['ΔH°',a.H,'kJ/mol'],['ΔS°',a.S,'J/(mol K)'],['ΔG°',a.G,'kJ/mol'],['K',a.K,''],['E°cell',z?.E,'V'],['Ksp',rule.Ksp,''],['Ka',rule.Ka,''],['Kb',rule.Kb,''],['Kf',rule.Kf,''],['Qsp',a.Qsp,''],['pH',a.pH,''],['pOH',a.pOH,'']].filter(([,v],i)=>i<4||v!=null).map(([key,v,unit])=>kv(key,fmt(v)+' '+unit)).join('')}
 ${a.mixed?`<p dir="ltr">Qsp ≈ [A][B] = ${a.mixed.map(x=>fmt(x)).join(' × ')} = ${fmt(a.Qsp)}<br>([A] − x)([B] − x) = ${rule.Ksp} · nₑq = xV = ${fmt(a.eqMol)} mol</p>`:''}
 ${a.diff!=null?`<p dir="ltr">D = (n(H⁺) − n(OH⁻)) / V = ${fmt(a.diff)} mol/L<br>[H⁺] = (D + √(D² + 4Kw))/2 · pH = −log₁₀([H⁺]/1 M) ≈ ${fmt(a.pH)} · pOH = 14 − pH</p>`:''}
 ${rule.weak&&a.pH!=null?`<p dir="ltr">x²/(C − x) = ${fmt(a.K)} · x = ${fmt(10**-(rule.Ka?a.pH:a.pOH))} mol/L · ${rule.Ka?'pH':'pOH'} ≈ −log₁₀(x/1 M)</p>`:''}
 ${a.H!=null?`<p dir="ltr">ΔG° = ΔH° − TΔS° = ${fmt(a.H)} − 298.15 × ${fmt(a.S)}/1000 = ${fmt(a.G)} kJ/mol</p>`:''}
 ${z?.E!=null?`<p dir="ltr">ΔG° = −nFE° = −${z.e} × 96485.33 × ${fmt(z.E)} / 1000 = ${fmt(a.G)} kJ/mol</p>`:''}
 ${a.K?`<p dir="ltr">K = exp(−ΔG°/RT) = exp(${fmt(-1000*a.G)} / (8.31446 × 298.15)) ≈ ${fmt(a.K)}</p>
 ${field('Trial reaction quotient Q (dimensionless)|حاصل التفاعل الافتراضي', '<input id="trial" type="number" min="0" step="any" value="1">')}<p id="trialOut"></p>`:''}
 <p>${t('Adding reactant generally lowers Q and favors products. Compression favors fewer gas molecules. Heating favors the endothermic direction. A catalyst changes rate without shifting K.|إضافة متفاعل تخفض حاصل التفاعل عادةً وتفضل النواتج. يفضل الضغط جهة الغاز الأقل مولات والتسخين الاتجاه الماص للحرارة. يغيّر المحفز السرعة دون تغيير ثابت الاتزان.')}</p>
 <p>${t('Ideal dilute approximation at 25 °C only. pH predictions assume unbuffered inputs. No heat-capacity, activity or kinetic corrections.|تقريب مثالي مخفف عند ٢٥ درجة فقط. تفترض حسابات الأس الهيدروجيني محاليل غير منظمة دون تصحيحات النشاط أو السعة الحرارية أو الحركية.')}</p><a href="SOURCES.md">${t('Data sources|المصادر')}</a>`
}
function learn(r,level){
 return `<h3>${t(({Beginner:'Beginner|مبتدئ',Advanced:'Advanced|متقدم',IChO:'IChO|أولمبياد'})[level])} · ${t('Worked explanation|شرح مفصل')}</h3><ol class="lesson">${explanation(r,level).map(x=>`<li><b>${t(x.label)}</b>${x.label.startsWith('Identify')?r.st.left.map(a=>kv(name(a.key),chem(a.key)+' ('+a.state+') · '+fmt(a.mass,7)+' g/mol')).join(''):''}${x.lines.map(l=>'<p dir="auto">'+esc(t(l))+'</p>').join('')}</li>`).join('')}</ol>`
}
export function afterResults(r){
 if($('actual')){
  const show=()=>{
   const a=$('actual').value,s=r.st.right[+$('target').value]
   $('yield').textContent=a===''?'% = 100 × '+t('actual / theoretical|الفعلي / النظري'):+a>=0?`100 × ${a} g / ${fmt(s.massG)} g = ${fmt(100*a/s.massG)}% `+(a>s.massG?t('Check purity and units|تحقق من النقاوة والوحدات'):''):'—'
  }
  $('actual').oninput=show;$('target').onchange=show;show()
 }
 if($('trial')){
  const show=()=>{
   const q=+$('trial').value,z=r.z
   $('trialOut').textContent=q>0?`ΔG = ΔG° + RT ln Q = ${fmt(r.t.G+2.478957*Math.log(q))} kJ/mol · `+(z?.E!=null?'E = '+fmt(nernst(z.E,z.e,q,298.15))+' V · ':'')+t(q<r.t.K?'Forward|أمامي':q>r.t.K?'Reverse|عكسي':'Equilibrium|اتزان'):'Q > 0'
  }
  $('trial').oninput=show;show()
 }
 if($('plot'))activateVisuals(r)
}

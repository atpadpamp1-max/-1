import {parse} from '../engine/formula.js'
import {species,stateFor} from '../data/species.js'
export const $=id=>document.getElementById(id)
export function read(k,def){try{return JSON.parse(localStorage.getItem('co:'+k))??def}catch{return def}}
export function save(k,v){try{localStorage.setItem('co:'+k,JSON.stringify(v))}catch{toast('Storage unavailable|التخزين غير متاح')}}
export let ar=read('ar',false)
export function language(){ar=!ar;save('ar',ar)}
export const t=(s='')=>s.split('|')[ar?1:0]||s.split('|')[0]
export const esc=v=>String(v??'').replace(/[<>&'"]/g,c=>'&#'+c.charCodeAt(0)+';')
export const fmt=(v,p=5)=>!Number.isFinite(v)?'—':v!==0&&(Math.abs(v)<1e-4||Math.abs(v)>=1e6)?v.toExponential(p-1).replace(/\.?0+e/,'e'):String(+v.toPrecision(p))
export const signed=v=>v>0?'+'+v:String(v).replace('-','−')
const icons={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 flask:'M9 3h6m-5 0v7L4 20q-.4 1 1 1h14q1.4 0 1-1l-6-10V3M7 15h10',
 redox:'M3 8h17l-4-4m5 12H4l4 4',
 calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M8 6h8M8 11h.1m4 0h.1m4 0h.1M8 15h.1m4 0h.1m4 0v4M8 19h.1m4 0h.1',
 table:'M3 4h18v16H3ZM3 9h18M3 14.5h18M9 4v16M15 4v16',
 thermo:'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM12 10v8m6-12h2m-2 4h2',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 cap:'M2 9 12 4l10 5-10 5L2 9ZM6 11v6q6 5 12 0v-6m4-2v7',
 history:'M3 5v5h5M3 10a9 9 0 1 1 2 8m7-11v5l3 2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10h.01',
 panel:'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4M9 4v16',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q9 10 0 20-9-10 0-20',
 moon:'M21 14a9.5 9.5 0 0 1-11-11A9.5 9.5 0 1 0 21 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',plus:'M5 12h14M12 5v14',x:'M6 6l12 12M6 18 18 6',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 tubes:'M3 3h7M4 3v15a2.5 2.5 0 0 0 5 0V3M4 11h5M14 3h7m-6 0v15a2.5 2.5 0 0 0 5 0V3m-5 11h5',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7ZM13 15h4v4h-4Z',
 gauge:'M3 18a10 10 0 1 1 18 0ZM12 15l5-6M6 12h1m5-5v1',
 drop:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0C19 10 14 6 12 2ZM9 14q0 3 3 3',
 chart:'M4 3v17h17M8 15l4-5 3 2 6-7',check:'m5 12 4 4L19 6',
 copy:'M8 8h13v13H8ZM4 16H3V3h13v1',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
 more:'M12 5h.05M12 12h.05M12 19h.05',arrow:'M3 12h18m-6-6 6 6-6 6',
 circle:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12l3 3 6-6',
 db:'M3 6a9 3 0 1 1 18 0 9 3 0 1 1-18 0v12a9 3 0 1 0 18 0V6M3 12a9 3 0 0 0 18 0',
 levels:'M3 20v-4h3v4Zm7 0V10h3v10Zm7 0V4h3v16Z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
 atom:'M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 9V5m3 9 4 3m-10-3-4 3M15 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M23 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 beaker:'M5 3h14M6 3v16q0 2 2 2h8q2 0 2-2V3M6 13h12m-12-4h3m-3 8h3',
 save:'M5 3h14v18l-7-4-7 4Z'
}
export const icon=(name,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="${name==='play'?'currentColor':'none'}" stroke-width="${name==='more'?3.5:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
export const ib=(action,ic,label,size=18)=>`<button type="button" class="icon" data-do="${action}" title="${t(label)}" aria-label="${t(label)}">${icon(ic,size)}</button>`
export const btn=(action,ic,label,cls='outline')=>`<button type="button" class="${cls}" data-do="${action}">${ic?icon(ic,17):''}${t(label)}</button>`
export const opts=(arr,v)=>arr.map(x=>{const [k,s]=Array.isArray(x)?x:[x,x];return `<option value="${esc(k)}" ${String(v)===String(k)?'selected':''}>${esc(t(String(s)))}</option>`}).join('')
export const name=f=>ar&&species[f]?.ar||species[f]?.name||t('Custom formula|صيغة مخصصة')
export function chem(raw){
 try{
  const {body,q}=parse(raw)
  return `<bdi class="chem" dir="ltr">${body.split('·').map((s,i)=>s.replace(/\d+/g,(v,j)=>i&&j===0?v:'<sub>'+v+'</sub>')).join('·')}${q?'<sup>'+(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'−')+'</sup>':''}</bdi>`
 }catch{return esc(raw)}
}
export function equation(eq,rule={},show=true,reverse=rule.eq){
 const side=(list,offset)=>list.map((f,i)=>`<span class="term">${eq.c[i+offset]===1?'':eq.c[i+offset]}${chem(f)}${show&&f!=='e^-'?'<small>('+esc(stateFor(f,rule))+')</small>':''}</span>`).join('<span class="op">+</span>')
 return `<div class="equation" dir="ltr">${side(eq.left,0)}<span class="arrow">${reverse?'⇌':icon('arrow',30)}</span>${side(eq.right,eq.left.length)}</div>`
}
export const kv=(label,value)=>`<div class="kv"><span>${t(label)}</span><b dir="ltr">${value}</b></div>`
export const field=(label,html)=>`<label class="field">${t(label)}${html}</label>`
export const head=(ic,label,extra='')=>`<div class="cardhead"><h2>${icon(ic,21)}${t(label)}</h2>${extra}</div>`
export function modal(title,html,cls=''){
 const d=$('dialog')
 d.className=cls
 d.innerHTML=`<div class="cardhead"><h2 id="modalTitle">${t(title)}</h2>${ib('close','x','Close|إغلاق',22)}</div><div class="content">${html}</div>`
 if(!d.open)d.showModal()
 d.scrollTop=0
}
let timer
export function toast(s){$('toast').textContent=t(s);$('toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('visible'),2400)}

import {opts,field,t,esc,icon,$,head,save,read,toast} from './common.js'
export const button=(id,label,cls='outline',ic='')=>`<button type="button" id="${id}" class="${cls}">${ic?icon(ic,16):''}${t(label)}</button>`
export const jump=(key,label)=>`<a class="outline" href="#${key}">${t(label)} ${icon('arrow',15)}</a>`
export const select=(id,label,list,v)=>field(label,`<select id="${id}">${opts(list,v)}</select>`)
export const input=(id,label,v='',type='number')=>field(label,`<input dir="ltr" id="${id}" type="${type}" step="any" value="${esc(v)}">`)
export const block=(title,body,ic='book',extra='')=>`<section class="card">${head(ic,title,extra)}<div class="content">${body}</div></section>`
export const bar=(...items)=>'<div class="orgbar">'+items.join('')+'</div>'
export const tags=list=>bar(...list.map(s=>'<span class="tag">'+esc(t(s))+'</span>'))
export const show=(id,content)=>{$(id).innerHTML=content}
export const notice=(s,id='feedback')=>{$(id).textContent=t(s)}
export function download(content,name){
 const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'})),link=document.createElement('a')
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export const dataOf=root=>Object.fromEntries([...root.querySelectorAll('input[id],select[id],textarea[id]')].map(el=>[el.id,el.type==='checkbox'?el.checked:el.value]))
export function logAttempt(topic,id,ok,detail=''){
 const data=read('organicAttempts',[])
 data.push({topic,id,ok,detail,time:Date.now()});save('organicAttempts',data.slice(-5000))
}

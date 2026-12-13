import {readFileSync,writeFileSync} from 'node:fs'
const weights=JSON.parse(readFileSync('data/weights.json','utf8'))
const rows=readFileSync('data/periodic.csv','utf8').trim().split(/\r?\n/).slice(1)
const data=rows.map(row=>{
  const [number,symbol,name,weight,,configuration,en,radius,energy,,ox,state,mp,bp,,group]=row.match(/"[^"]*"|[^,]+/g).map(s=>s.replaceAll('"',''))
  return [Number(number),symbol,name,weights[symbol]||weight,configuration,en,radius,energy,ox,state,mp,bp,group,!weights[symbol]]
})
if(data.length!==118||data.some(a=>a.length!==14||!a[3]))throw Error('Bad input data')
writeFileSync('data/elements.js','// Generated from PubChem and CIAAW. See SOURCES.md.\nexport const elements = [\n'+data.map(a=>JSON.stringify(a)).join(',\n')+'\n].map(([z,symbol,name,mass,config,en,radius,energy,ox,state,mp,bp,group,isotope])=>({z,symbol,name,mass:+mass,config,en,radius,energy,ox,state,mp,bp,group,isotope}))\nexport const periodic = Object.fromEntries(elements.map(e=>[e.symbol,e]))\n')

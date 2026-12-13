import fs from 'node:fs'
const file=fs.readFileSync('scripts/rxno.obo','utf8')
const terms=Object.fromEntries(file.split('[Term]').slice(1).filter(x=>/id: RXNO:/.test(x)&&!x.includes("is_obsolete: true")).map(x=>[+x.match(/id: RXNO:(\d+)/)?.[1],{name:x.match(/\nname: (.+)/)?.[1],def:x.match(/\ndef: "(.+?)"/)?.[1],raw:x}]))
const entries=[],ids=new Set()
let family
for(const row of fs.readFileSync('scripts/names.txt','utf8').trim().split(/\r?\n/)){
 if(row.startsWith('@')){family=row.slice(1);continue}
 const [id,scheme,principle,limit]=row.split('|')
 const item=terms[id]
 if(!item?.def||!limit||!family||ids.has(id))throw Error('Check '+row)
 ids.add(id)
 entries.push({id:'RXNO_'+id.padStart(7,'0'),name:item.name,family,scheme,principle,limit})
}
console.log(entries.length+' referenced reaction entries')
fs.writeFileSync('data/named.js','// Name and ID adapted from RSC RXNO (CC BY 4.0). See SOURCES.md. Educational annotations are original.\nexport const named = '+JSON.stringify(entries.sort((a,b)=>a.name.localeCompare(b.name)),null,1)+'\n')

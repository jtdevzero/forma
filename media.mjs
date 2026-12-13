import catalog from './catalog.js'
import {picture} from './inspector.js'
import {motions} from './motion.js'
import {writeFileSync} from 'node:fs'
const ids=new Set(catalog.map(x=>x[0]))
if(ids.size!==catalog.length||motions.some(x=>!ids.has(x)))throw Error('Atlaszazonosító')
const audit=catalog.map(x=>({id:x[0],name:x[1],image:!!picture(x[0]),motion:motions.includes(x[0]),secondary:x[7]}))
console.log('MEDIA',audit.length,audit.filter(x=>x.image).length,audit.filter(x=>x.motion).length)
writeFileSync('media-report.json',JSON.stringify(audit,null,2))

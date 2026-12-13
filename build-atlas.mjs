import catalog from './catalog.js'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const root='exercise-source/exercises/'
mkdirSync('frames',{recursive:true})
const report=[]
for(const [i,[id]] of catalog.entries()){
 if(!/^[a-zA-Z0-9._-]+$/.test(id))throw Error(id)
 const x=JSON.parse(readFileSync(root+id+'.json'))
 const frames=[]
 for(const file of x.images){
  if(!file.startsWith(id+'/')||!/^\d+\.jpg$/.test(file.split('/').at(-1)))throw Error(file)
  const data=readFileSync(root+file)
  if(data[0]!==255||data[1]!==216)throw Error(file)
  const name=i+'-'+frames.length+'.jpg'
  copyFileSync(root+file,'frames/'+name)
  frames.push(name)
 }
 report.push({id,frames,instructions:x.instructions})
}
console.log('FRAME COUNTS',report.length,report.filter(x=>x.frames.length>=2).length,report.filter(x=>!x.frames.length).map(x=>x.id),report.filter(x=>x.frames.length===1).map(x=>x.id))
writeFileSync('frames/index.json',JSON.stringify(report))

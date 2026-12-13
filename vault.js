import {parseBackup} from './backup.js'
export const key='obsidian.journal.1'
export const historyKey=key+'.previous'
export const empty=()=>({version:2,entries:[],draft:null,goal:null,plans:[],list:[],title:'',fav:[],rest:60,mobility:null,measures:[]})
export function read(raw){
 const value=JSON.parse(raw)
 return parseBackup(JSON.stringify({version:1,...value}))
}
export function write(storage,value){
 const clean=parseBackup(JSON.stringify({...value,version:2}))
 const old=storage.getItem(key)
 if(old){read(old);storage.setItem(historyKey,old)}
 storage.setItem(key,JSON.stringify(clean))
 return clean
}
export function recover(storage){
 const copy=storage.getItem(historyKey)
 if(!copy)throw Error('missing')
 const data=read(copy)
 storage.setItem(key,JSON.stringify(data))
 return data
}
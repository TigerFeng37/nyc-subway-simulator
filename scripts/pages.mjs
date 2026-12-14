// Stage a Cloudflare Pages deployment without changing the preview or Worker builds.
import {constants} from 'node:fs'
import {copyFile,cp,readdir,rm,stat} from 'node:fs/promises'
import {join} from 'node:path'

const out='dist/pages'
await rm(out,{recursive:true,force:true})
await cp('dist/client',out,{recursive:true,mode:constants.COPYFILE_FICLONE})
await cp('scripts/pages',out,{recursive:true})
await copyFile('dist/server/index.js',join(out,'_worker.js'))

// Check uncompressed assets. The dashboard and Wrangler have different file counts.
const entries=await readdir(out,{recursive:true,withFileTypes:true})
const files=entries.filter(entry=>entry.isFile())
const MiB=1024*1024
let largest=0
for(const file of files){
  const path=join(file.parentPath,file.name)
  const {size}=await stat(path)
  if(size>25*MiB)throw Error('Pages asset exceeds 25 MiB at '+path)
  largest=Math.max(largest,size)
}
if(files.length>20000)throw Error('Pages Free plan file count exceeded')
if(files.length>1000)console.warn('Use Wrangler or Git integration. Dashboard uploads allow up to 1,000 files.')
console.log(out,files.length+' files, largest asset '+(largest/MiB).toFixed(2)+' MiB')

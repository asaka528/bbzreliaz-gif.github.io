import {createHash} from 'node:crypto'
import {createReadStream,createWriteStream,existsSync} from 'node:fs'
import {rename,rm} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url))
process.chdir(here)
if(Number(process.versions.node.split('.')[0])<20)throw Error('Install Node.js 20 or newer.')
if(!existsSync('node_modules/node-llama-cpp/dist/index.js')){
 console.log('Installing the local inference engine…')
 const win=process.platform==='win32'
 const run=spawnSync(win?'npm.cmd':'npm',['ci','--ignore-scripts','--no-fund','--no-audit'],{stdio:'inherit',shell:win})
 if(run.status!==0)throw Error('npm ci failed. Check your network and Node installation.')
}
const expected='74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db'
async function valid(path){
 const h=createHash('sha256')
 for await(const chunk of createReadStream(path))h.update(chunk)
 return h.digest('hex')===expected
}
if(!existsSync('qwen.gguf')){
 console.log('Downloading Qwen2.5 0.5B Instruct from Hugging Face (491 MB, first run only)…')
 const url='https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf'
 const res=await fetch(url,{signal:AbortSignal.timeout(1800000)})
 if(!res.ok)throw Error('Download failed: '+res.status)
 try{
  await pipeline(res.body,createWriteStream('qwen.gguf.part'))
  if(!await valid('qwen.gguf.part'))throw Error('Unexpected download checksum')
  await rename('qwen.gguf.part','qwen.gguf')
 }finally{await rm('qwen.gguf.part',{force:true})}
}else if(!await valid('qwen.gguf'))throw Error('Please check local/qwen.gguf. SHA-256 mismatch.')
console.log('Qwen model verified.')

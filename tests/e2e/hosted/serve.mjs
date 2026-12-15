// INFRA-TC13 INFRA-TC14 static hosted builds served without the development proxy.
import {build,preview} from '../../../frontend/node_modules/vite/dist/node/index.js'
import {fileURLToPath} from 'node:url'

const path=p=>fileURLToPath(new URL(p,import.meta.url))
const root=path('../../../frontend/')
const configFile=root+'vite.config.ts'
export const valid={VITE_API_BASE_URL:'https://synthetic.execute-api.us-east-2.amazonaws.com',
  VITE_USER_POOL_ID:'us-east-2_Synthetic',VITE_USER_POOL_CLIENT_ID:'synthetic',VITE_AWS_REGION:'us-east-2'}
const variants=[['valid',valid,4175],['invalid',{...valid,VITE_API_BASE_URL:'http://localhost'},4176]]
for(const [name,env,port] of variants){
  const outDir=path('../../../.scratch/hosted/'+name)
  if(!process.argv.includes('--serve')){
    Object.assign(process.env,env)
    await build({root,configFile,mode:'production',logLevel:'warn',build:{outDir,emptyOutDir:true}})
    for(const key of Object.keys(env))delete process.env[key]
  }
  if(!process.argv.includes('--build'))
    await preview({root,configFile:false,build:{outDir},preview:{host:'127.0.0.1',port,strictPort:true}})
}

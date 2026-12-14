import {build,preview} from '../../../frontend/node_modules/vite/dist/node/index.js'
import vue from '../../../frontend/node_modules/@vitejs/plugin-vue/dist/index.mjs'
import {fileURLToPath} from 'node:url'

const path=p=>fileURLToPath(new URL(p,import.meta.url))
const options={configFile:false,envDir:false,root:path('./'),publicDir:path('../../../frontend/public'),
  plugins:[vue()],resolve:{alias:{vue:path('../../../frontend/node_modules/vue/dist/vue.runtime.esm-bundler.js')}},
  build:{outDir:path('../../../.scratch/auth/public'),emptyOutDir:true},
  preview:{host:'127.0.0.1',port:4174,strictPort:true,
    proxy:{'^/api/v1/demo/dashboard$':'http://127.0.0.1:8000'}}}
if(!process.argv.includes('--serve'))await build(options)
if(!process.argv.includes('--build'))await preview(options)

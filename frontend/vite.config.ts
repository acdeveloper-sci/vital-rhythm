import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

const proxy = { '^/api/v1/demo/dashboard$': 'http://127.0.0.1:8000' }

export default defineConfig(({mode})=>{
  if(Object.keys(loadEnv(mode,'.','VITE_')).some(k=>/^VITE_.*(SECRET|IDENTITY_POOL|ACCESS_KEY|PRIVATE_KEY|AWS_PROFILE|TOKEN)/i.test(k)))
    throw Error('Unsupported public build input')
  return {
  plugins: [vue()],
  server: { proxy },
  preview: { proxy },
  }
})

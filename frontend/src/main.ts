import { createApp } from 'vue'
import App from './App.vue'
import './styles/theme.css'

import { publicConfig, type Services } from './auth/config'

async function start(){
  const config=publicConfig({
    VITE_USER_POOL_ID:import.meta.env.VITE_USER_POOL_ID,
    VITE_USER_POOL_CLIENT_ID:import.meta.env.VITE_USER_POOL_CLIENT_ID,
    VITE_AWS_REGION:import.meta.env.VITE_AWS_REGION,
    VITE_API_BASE_URL:import.meta.env.VITE_API_BASE_URL
  })
  let services:Services|undefined
  if(config)try{
    const {provider}=await import('./auth/sdk')
    services={auth:provider(config,window.sessionStorage),origin:config.origin,send:window.fetch.bind(window)}
  }catch{/* Storage or SDK unavailable. Keep public replay independent. */}
  createApp(App,{services,unavailable:!!config&&!services}).mount('#app')
}
void start()

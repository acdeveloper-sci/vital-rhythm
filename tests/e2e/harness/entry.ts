import {createApp} from 'vue'
import App from '../../../frontend/src/App.vue'
import '../../../frontend/src/styles/theme.css'
import {tokenStorage,type Services} from '../../../frontend/src/auth/config'

let services:Services|undefined
try{
  const storage=tokenStorage(sessionStorage,'offline')
  services={origin:'https://personal.invalid',
    auth:{
      async act(action,input){
        const result=await window.testAccount(action,input.email.split('@')[0],input.code==='000001')
        if(result.startsWith('error:'))throw {name:result.slice(6)}
        if(result==='signedIn')await storage.setItem('subject',input.email.startsWith('b@')?'b':'a')
        return result
      },
      async session(force){
        const key=await storage.getItem('subject')
        if(!key||!await window.testSession(!!force))return
        return {sub:key.repeat(8)+'-1111-2222-3333-eeeeeeeeeeee',expires:Math.floor(Date.now()/1000)+3600,
          token:'synthetic-access-'+key,email:key+'@example.invalid'}
      },
      async logout(){await window.testAccount('logout')},
      clear:storage.clear
    },
    async send(url,init){
      const {signal,...safe}=init!
      const [status,data]=await window.testTransport(url,safe)
      signal?.throwIfAborted()
      return Response.json(data,{status})
    }}
}catch{/* denied storage */}
createApp(App,{services,unavailable:!services}).mount('#app')

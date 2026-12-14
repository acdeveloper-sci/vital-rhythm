import type { Access, Auth, Services } from './config'

// One queue per configured SDK singleton. Retiring a view never creates a second queue.
export class Sessions {
  private tail=Promise.resolve()
  blocked=false
  constructor(readonly services:Services){}
  queue<T>(run:()=>Promise<T>){
    const result=this.tail.then(()=>{
      if(this.blocked)throw Error('Storage unavailable')
      return run()
    })
    this.tail=result.then(()=>{},()=>{})
    return result
  }
  cleanup(remote=false){
    return this.queue(async()=>{
      let success=true
      if(remote)try{await this.services.auth.logout()}catch{success=false}
      try{await this.services.auth.clear()}catch{this.blocked=true;success=false}
      return success
    }).catch(()=>false)
  }
}

// Object identity is the generation, including before sign-in and on A → A transitions.
export class Owner {
  readonly controller=new AbortController()
  private signing=false
  private subject=''
  private forcing=false
  private renewal?:Promise<Access>
  private latest?:Access
  email?:string
  constructor(readonly sessions:Sessions,private expired:()=>void){}
  get live(){return !this.controller.signal.aborted}
  check(){this.controller.signal.throwIfAborted()}
  retire(logout=false){
    if(!this.live)return Promise.resolve(false)
    this.controller.abort()
    this.latest=this.email=undefined
    this.subject=''
    return this.signing||this.renewal||logout?this.sessions.cleanup(logout):Promise.resolve(true)
  }
  expire():never{
    if(this.live){
      void this.retire(true)
      this.expired()
    }
    throw Error('Session expired')
  }
  act:Auth['act']=async(action,input)=>{
    this.check()
    this.signing=action==='entrar'
    const result=await this.sessions.queue(async()=>{
      this.check()
      return this.sessions.services.auth.act(action,input)
    }).catch(async e=>{
      if(this.live&&this.signing){
        this.signing=false
        await this.sessions.cleanup()
      }
      throw e
    })
    this.check()
    if(result!=='signedIn')this.signing=false
    return result
  }
  get due(){return !!this.latest&&this.latest.expires<=Date.now()/1000+30}
  adopt(){this.signing=false}
  async access(rejected?:Access):Promise<Access>{
    this.check()
    if(rejected&&this.latest&&this.latest!==rejected&&this.latest.token!==rejected.token)return this.latest
    if(this.renewal){
      const forced=this.forcing
      const result=await this.renewal
      this.check()
      if(forced)return result
      if(rejected&&result.token===rejected.token)return this.access(rejected)
      return result
    }
    const pending=this.sessions.queue(async()=>{
      this.check()
      const a=await this.sessions.services.auth.session(!!rejected)
      this.check()
      if(!a||!a.token||/\s/.test(a.token)||!Number.isSafeInteger(a.expires)||a.expires<=Date.now()/1000||
        !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(a.sub)||
        this.subject&&a.sub!==this.subject)throw Error('Invalid session')
      this.subject=a.sub
      this.email=a.email
      this.latest=a
      return a
    }).catch(()=>this.expire())
    this.forcing=!!rejected
    this.renewal=pending
    try{return await pending}finally{if(this.renewal===pending)this.renewal=undefined}
  }
}

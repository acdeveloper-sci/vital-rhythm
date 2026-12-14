import { validRequest } from '../api/demo'
import type { DemoRequest } from '../api/types'

const prefix='ritmo:v1:'
const warning='Los cambios se perderán al recargar.'
export class DemoStorage {
  notice=''
  private memoryOnly=false
  private key=''
  private release?:()=>void

  private clear() {
    for(const key of Object.keys(sessionStorage))
      if(key.startsWith(prefix)) sessionStorage.removeItem(key)
  }
  dispose() {
    this.release?.()
    this.release=undefined
    this.key=''
  }
  exit(){
    this.dispose()
    try { this.clear() } catch { this.notice=warning }
  }
  private async acquire(key:string) {
    if(!navigator.locks) return false
    const id=this.key=key
    return new Promise<boolean>(resolve=>{
      navigator.locks.request(id,{ifAvailable:true},lock=>{
        if(!lock || this.key!==id) {resolve(false);return}
        return new Promise<void>(release=>{ this.release=release; resolve(true) })
      }).catch(()=>resolve(false))
    })
  }
  async fresh(){
    this.notice=''
    this.exit()
    try{
      if(this.memoryOnly || !this.notice && !await this.acquire(prefix+crypto.randomUUID())) this.notice=warning
    } catch { this.notice=warning }
  }
  async candidate():Promise<DemoRequest|undefined>{
    try{
      const keys=Object.keys(sessionStorage).filter(k=>k.startsWith(prefix))
      if(!keys.length) return
      const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      const key=keys[0]
      if(keys.length===1 && nav?.type==='reload' && !window.opener &&
        /^ritmo:v1:[a-f0-9-]{36}$/.test(key)){
        const value=JSON.parse(sessionStorage.getItem(key)??'null')
        if(!validRequest(value) || !value.reference_date) throw new Error('Invalid session')
        if(await this.acquire(key)) return value
      }
      this.notice=key.endsWith(':pending')?'No pudimos confirmar el cambio. Mantén las precauciones.':
        'No pudimos recuperar esta demostración de forma segura. Puedes iniciar una nueva.'
      this.exit()
    } catch { this.memoryOnly=true;this.exit();this.notice=warning }
  }
  save(log:DemoRequest,quarantine=false) {
    if(!this.release) return true
    try{
      this.clear()
      sessionStorage.setItem(this.key+(quarantine?':pending':''),JSON.stringify(log))
      return true
    } catch {
      this.notice=warning
      try {this.clear();this.dispose();return true} catch {return false}
    }
  }
}

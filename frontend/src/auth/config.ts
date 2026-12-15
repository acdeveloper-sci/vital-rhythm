export interface PublicConfig {
  origin: string
  userPoolId: string
  userPoolClientId: string
}

export function publicConfig(env: Record<string,unknown>): PublicConfig | undefined {
  const {VITE_API_BASE_URL: origin, VITE_USER_POOL_ID: userPoolId,
    VITE_USER_POOL_CLIENT_ID: userPoolClientId, VITE_AWS_REGION: region} = env
  if (Object.keys(env).some(key => /^VITE_.*(SECRET|IDENTITY_POOL|ACCESS_KEY)/i.test(key))) return
  if (region !== 'us-east-2' || typeof origin !== 'string' ||
      !/^https:\/\/[a-z0-9]+\.execute-api\.us-east-2\.amazonaws\.com$/.test(origin) ||
      typeof userPoolId !== 'string' || !/^us-east-2_[A-Za-z0-9]+$/.test(userPoolId) ||
      typeof userPoolClientId !== 'string' || !/^[a-z0-9]{1,128}$/.test(userPoolClientId)) return
  return {origin,userPoolId,userPoolClientId}
}

// Scope even the SDK's clear operation to this client. Never fall back to another store.
export function tokenStorage(store: Storage, client: string) {
  const prefix = 'ritmo:auth:'+client+':'
  const probe = prefix+'probe'
  store.setItem(probe,'1')
  const usable = store.getItem(probe)==='1'
  store.removeItem(probe)
  if (!usable || store.getItem(probe)!==null) throw new Error('Storage unavailable')
  return {
    async getItem(key:string) { return store.getItem(prefix+key) },
    async setItem(key:string,value:string) {
      store.setItem(prefix+key,value)
      if(store.getItem(prefix+key)!==value) throw new Error('Storage unavailable')
    },
    async removeItem(key:string) { store.removeItem(prefix+key) },
    async clear() {
      for (const key of Object.keys(store)) if (key.startsWith(prefix)) store.removeItem(key)
      if (Object.keys(store).some(key=>key.startsWith(prefix))) throw new Error('Storage unavailable')
    }
  }
}

export type AccountRoute = 'crear'|'confirmar'|'entrar'|'recuperar'|'restablecer'
export type AccountAction = AccountRoute|'reenviar'
export type Step = 'confirm'|'login'|'signedIn'|'reset'|'code'|'sent'|'unsupported'
export interface AccountInput { email:string; password:string; code:string }
export interface Access { sub:string; token:string; email?:string; expires:number }
export interface Auth {
  act(action:AccountAction,input:AccountInput):Promise<Step>
  session(force?:boolean):Promise<Access|undefined>
  logout():Promise<void>
  clear():Promise<void>
}
export interface Services { auth:Auth; origin:string; send:typeof fetch }

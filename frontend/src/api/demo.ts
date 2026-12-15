import rules from './rules.json' with { type:'json' }
import { offset, validDate } from '../app/dates'
import type { DemoRequest, DemoResult, ApiError } from './types'
import { publicConfig } from '../auth/config'

const path='/api/v1/demo/dashboard'
const inputs=['VITE_API_BASE_URL','VITE_USER_POOL_ID','VITE_USER_POOL_CLIENT_ID','VITE_AWS_REGION']
// INFRA-R07. No public input keeps local relative replay. Any hosted input must form a complete valid
// configuration, otherwise replay stays unavailable instead of falling back to the page origin.
export function demoEndpoint(env:Record<string,unknown>):string|undefined {
  if(inputs.every(key=>env[key]===undefined||env[key]==='')) return path
  const config=publicConfig(env)
  return config && config.origin+path
}
// Vite inlines the build inputs. Node-based contract tests import this module without them.
const env:Partial<Record<string,unknown>>=import.meta.env??{}
const endpoint=demoEndpoint({
  VITE_API_BASE_URL:env.VITE_API_BASE_URL, VITE_USER_POOL_ID:env.VITE_USER_POOL_ID,
  VITE_USER_POOL_CLIENT_ID:env.VITE_USER_POOL_CLIENT_ID, VITE_AWS_REGION:env.VITE_AWS_REGION,
})

// Closed subset of JSON Schema shared by demo and personal endpoints.
interface Rule {
  ref?:string; type?:string; oneOf?:Rule[]; enum?:unknown[]; const?:unknown
  minimum?:number; maximum?:number; minLength?:number; maxLength?:number
  pattern?:string; format?:string; required?:string[]; properties?:Record<string,Rule>
  additionalProperties?:boolean; items?:Rule; minItems?:number; maxItems?:number; uniqueItems?:boolean
  if?:Rule; then?:Rule; else?:Rule; not?:Rule; dependentRequired?:Record<string,string[]>
}
export const schemas:Record<string,Rule> = rules
export function matches(r:Rule,x:unknown):boolean {
  if(r.ref) return matches(schemas[r.ref],x)
  if(r.oneOf) return r.oneOf.filter(s=>matches(s,x)).length===1
  if(r.enum && !r.enum.includes(x) || 'const' in r && x!==r.const) return false
  if(r.not && matches(r.not,x)) return false
  if(r.if && !matches((matches(r.if,x)?r.then:r.else)??{},x)) return false
  if(r.type==='boolean') return typeof x==='boolean'
  if(r.type==='integer') return typeof x==='number' && Number.isSafeInteger(x) &&
    x >= (r.minimum??-Infinity) && x <= (r.maximum??Infinity)
  if(r.type==='string') return typeof x==='string' && [...x].length >= (r.minLength??0) &&
    [...x].length <= (r.maxLength??Infinity) && (!r.pattern || new RegExp(r.pattern).test(x)) &&
    (r.format!=='date' || validDate(x))
  if(r.type==='array' || r.minItems!==undefined)
    return Array.isArray(x) && x.length >= (r.minItems??0) && x.length <= (r.maxItems??Infinity) &&
      (!r.uniqueItems || new Set(x).size===x.length) && (!r.items || x.every(y=>matches(r.items!,y)))
  if(!r.type && !r.required && !r.properties) return true
  if(!x || typeof x!=='object' || Array.isArray(x)) return false
  const has=(k:string)=>Object.hasOwn(x,k)
  if(r.required && !r.required.every(has)) return false
  if(Object.entries(r.dependentRequired??{}).some(([k,deps])=>has(k)&&!deps.every(has))) return false
  const props=r.properties??{}
  return Object.entries(x).every(([k,v])=>Object.hasOwn(props,k)?matches(props[k],v):r.additionalProperties!==false)
}

export const limitMessage='Llegaste al límite de 32 cambios. Restablece la demostración para continuar.'
export class Problem extends Error {
  constructor(message:string,readonly code='invalid',readonly fields:ApiError['fields']=[]) {
    super(message)
  }
}
const invalid = () => new Problem('No pudimos verificar la respuesta. Inténtalo de nuevo.')
export function validRequest(x:unknown):x is DemoRequest {
  if(!matches(schemas.DemoRequest,x)) return false
  const q=x as DemoRequest
  try { new Intl.DateTimeFormat('es-CO',{timeZone:q.timezone}) } catch { return false }
  const d=q.reference_date
  if(!d) return !q.operations.length
  if(d<'0001-01-14'||d>='9999-12-31') return false
  const inRange=(date:string)=>date>=offset(d,-13)&&date<=d
  const ours=(id:string)=>id.startsWith(q.scenario+'-')||id.startsWith('new-')
  return q.operations.every(op=>{
    if('entry' in op && !inRange(op.entry.activity_date)) return false
    if('activity_id' in op && (!ours(op.activity_id)||!inRange(op.original_date))) return false
    if(op.op!=='answer') return true
    const a=op.answer
    return a.reference_date===d && (a.kind!=='discomfort'||(matches(schemas.DemoId,a.activity_id)&&
      ours(a.activity_id)&&inRange(a.original_date)))
  })
}

export function decode(q:DemoRequest,raw:unknown):DemoResult {
  if(!matches(schemas.DemoResult,raw)) throw invalid()
  const result=raw as DemoResult
  const d=result.dashboard, day=d.reference_date, choice=d.recommendation
  if(result.scenario!==q.scenario || d.timezone!==q.timezone || result.profile.timezone!==q.timezone ||
    (q.reference_date && q.reference_date!==day) || d.state_version!==q.operations.length ||
    choice.reference_date!==day || choice.target_date!==offset(day,1)) throw invalid()
  const seen=new Map<string,number>()
  for(const [i,item] of d.timeline.days.entries()){
    if(item.date!==offset(day,i-13)) throw invalid()
    for(const row of item.entries){
      if(!matches(schemas.DemoId,row.activity_id)||seen.has(row.activity_id)||
        !(row.activity_id.startsWith(q.scenario+'-')||row.activity_id.startsWith('new-'))||
        row.entry.activity_date!==item.date || row.confirmation && row.confirmation.confirmed_on!==day)
        throw invalid()
      seen.set(row.activity_id,row.revision)
    }
  }
  for(const question of choice.questions){
    if(question.kind==='discomfort' && (seen.get(question.activity_id)!==question.revision ||
      !d.timeline.days.find(v=>v.date===question.original_date)?.entries.some(row=>row.activity_id===question.activity_id)))
      throw invalid()
  }
  const active=d.alarm_state==='active'
  if(d.alarm_state!=='inactive' && !d.alarm_notice) throw invalid()
  if(active!==(choice.reason==='alarm') || active && !choice.precautions.some(p=>['urgent_attention','attention'].includes(p.code)))
    throw invalid()
  const last=[...q.operations].reverse().find(op=>op.op==='answer' &&
    (op.answer.kind==='alarm'||op.answer.kind==='alarm_closure'))
  if(last?.op==='answer' && (last.answer.kind==='alarm_closure' && d.alarm_state!=='closed_today' ||
    last.answer.kind==='alarm'&&!active)) throw invalid()
  if((choice.kind!=='activity'||choice.minutes===undefined) &&
    /referencia histórica|\d+\s*min/i.test(choice.explanation)) throw invalid()
  if(choice.kind==='activity'){
    if(choice.restrictions.some(k=>!['recent_intense','resolved_today','post_closure_today'].includes(k)) ||
      choice.questions.length || (choice.restrictions.length && choice.focus!=='gentle') ||
      (choice.minutes!==undefined && Math.round(Number(choice.historical_minutes))!==choice.minutes) ||
      (d.alarm_state==='closed_today' && (!choice.restrictions.includes('post_closure_today') ||
        !choice.precautions.some(p=>p.code==='no_progression')))) throw invalid()
  }
  return result
}

export function failure(status:number,raw:unknown) {
  const error=matches(schemas.Error,raw)?raw as ApiError:undefined
  if(error?.code==='demo_operation_limit') return new Problem(limitMessage,'limit')
  if(status===409) return new Problem('Este cambio ya no coincide con la demostración. Revisa los registros.', 'conflict')
  if(status===413) return new Problem('Los cambios ocupan demasiado espacio. Restablece la demostración.', 'size')
  if([400,415,422].includes(status)) return new Problem('Revisa los datos e inténtalo de nuevo.','fields',error?.fields)
  if(status===429) return new Problem('Hay muchas solicitudes. Espera un momento antes de reintentar.','retry')
  return new Problem('No pudimos confirmar la solicitud. Revisa la conexión e inténtalo de nuevo.','retry')
}

export async function demoDashboard(request:DemoRequest, signal:AbortSignal, send=fetch, url=endpoint):Promise<DemoResult>{
  if(!url) throw new Problem('La demostración no está disponible en esta publicación. Inténtalo más tarde.','config')
  if(request.operations.length>32) throw new Problem(limitMessage,'limit')
  if(!validRequest(request)) throw failure(422,null)
  const body=JSON.stringify(request)
  if(new TextEncoder().encode(body).length>32768) throw failure(413,null)
  const controller=new AbortController()
  const abort=()=>controller.abort()
  signal.throwIfAborted()
  signal.addEventListener('abort',abort)
  const timer=setTimeout(abort,15000)
  try{
    const response=await send(url,{
      signal:controller.signal, method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
      headers:{'Content-Type':'application/json'},body
    })
    const raw:unknown=await response.json().catch(()=>null)
    if(response.status!==200) throw failure(response.status,raw)
    return decode(request,raw)
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort',abort)
  }
}

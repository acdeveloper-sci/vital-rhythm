import type { components } from './contract'
import type { ApiError, CheckIn, Dashboard, Entry, Locator, ActivityRecord } from './types'
import { matches, schemas, Problem } from './demo'
import { offset } from '../app/dates'
import type { Owner } from '../auth/session'

type S=components['schemas']
export type ProfileInput=S['ProfileInput']
export type Profile=S['Profile']
export type Filters={from?:string;to?:string;limit?:number}
export type Intent={op:'profile';data:ProfileInput}|{op:'add';data:Entry}|
  {op:'edit';target:Locator;data:Entry}|{op:'delete';target:Locator}|{op:'answer';data:CheckIn}
type Result='Profile'|'Dashboard'|'Page'|'Acknowledgement'|'Removed'|'Mutation'
interface RequestSpec<T extends Result>{
  path:string;method:string;status:number;schema:T
  body?:string;version?:number;key?:string;owner:Owner
}
export type Command=Readonly<RequestSpec<Result>>
const invalid=()=>new Problem('No pudimos verificar la respuesta.','unknown')
function requireInput(ok:boolean){
  if(!ok)throw new Problem('Revisa los datos antes de continuar.','fields')
}
export function validProfile(x:ProfileInput){
  if(!matches(schemas.ProfileInput,x)||!x.display_name.trim()||x.display_name!==x.display_name.trim()||
    /\p{Cc}/u.test(x.display_name)||!/^[A-Za-z0-9_+./-]+$/.test(x.timezone))return false
  try{new Intl.DateTimeFormat('es-CO',{timeZone:x.timezone});return true}catch{return false}
}

export function command(owner:Owner,version:number,i:Intent):Command{
  owner.check()
  requireInput(matches(schemas.Version,version)&&(version>0||i.op==='profile'))
  let method:string,path:string,schema:Result,status=200
  if(i.op==='profile'){
    requireInput(validProfile(i.data))
    method='PUT';path='/profile';schema='Profile';status=version?200:201
  }else if(i.op==='answer'){
    requireInput(matches(schemas.CheckIn,i.data)&&(i.data.kind!=='discomfort'||
      matches(schemas.PersonalId,i.data.activity_id)))
    method='POST';path='/recommendations/check-in';schema='Acknowledgement'
  }else{
    if(i.op!=='delete')requireInput(matches(schemas.Entry,i.data))
    path='/activities'
    if(i.op==='add'){method='POST';schema='Mutation';status=201}
    else{
      const {original_date,revision,activity_id}=i.target
      requireInput(matches(schemas.Date,original_date)&&matches(schemas.Revision,revision)&&
        matches(schemas.PersonalId,activity_id))
      path+='/'+activity_id+'?'+new URLSearchParams({original_date,revision:String(revision)})
      method=i.op==='delete'?'DELETE':'PATCH'
      schema=i.op==='delete'?'Removed':'Mutation'
    }
  }
  const body=i.op==='delete'?undefined:JSON.stringify(i.data)
  requireInput(new TextEncoder().encode(body).length<=8192)
  return Object.freeze({owner,version,key:crypto.randomUUID(),path,method,status,schema,body})
}

function personal(row:ActivityRecord){
  return matches(schemas.PersonalId,row.activity_id)&&(!row.confirmation||
    row.entry.activity_type!=='rest'&&row.entry.discomfort==='mild')
}
function dashboardValid(d:Dashboard){
  const day=d.reference_date,c=d.recommendation,active=d.alarm_state==='active'
  if(c.reference_date!==day||c.target_date!==offset(day,1)||active!==(c.reason==='alarm')||
    active&&!c.precautions.some(p=>['attention','urgent_attention'].includes(p.code)))return false
  if((c.kind!=='activity'||c.minutes===undefined)&&/referencia histórica|\d+\s*min/i.test(c.explanation))return false
  if(c.kind==='activity'&&(c.questions.length||c.restrictions.some(r=>
    !['recent_intense','resolved_today','post_closure_today'].includes(r))||
    c.restrictions.length&&(c.focus!=='gentle'||c.minutes!==undefined)||
    c.minutes!==undefined&&Math.round(Number(c.historical_minutes))!==c.minutes||
    d.alarm_state==='closed_today'&&(!c.restrictions.includes('post_closure_today')||
      !c.precautions.some(p=>p.code==='no_progression'))))return false
  const seen=new Map<string,ActivityRecord>()
  for(const [index,item] of d.timeline.days.entries()){
    if(item.date!==offset(day,index-13))return false
    for(const row of item.entries){
      if(!personal(row)||seen.has(row.activity_id)||row.entry.activity_date!==item.date||
        row.confirmation&&row.confirmation.confirmed_on!==day)return false
      seen.set(row.activity_id,row)
    }
  }
  return c.questions.every(q=>{
    if(q.kind!=='discomfort')return true
    const row=seen.get(q.activity_id)
    return matches(schemas.PersonalId,q.activity_id)&&
      (!row?q.original_date<offset(day,-13):q.revision===row.revision&&q.original_date===row.entry.activity_date)
  })
}
function decode<T extends Result>(q:RequestSpec<T>,raw:unknown):S[T]{
  if(!matches(schemas[q.schema],raw))throw invalid()
  const result=raw as S[T]
  if(!result.state_version||q.version!==undefined&&result.state_version!==q.version+1)throw invalid()
  const input=q.body&&JSON.parse(q.body)
  if(q.schema==='Profile'){
    const p=raw as Profile
    const {display_name,age,timezone,preferred_activities}=p
    if(!validProfile({display_name,age,timezone,preferred_activities})||input&&(
      input.display_name!==display_name||input.age!==age||input.timezone!==timezone||
      input.preferred_activities.length!==preferred_activities.length||
      !preferred_activities.every(v=>input.preferred_activities.includes(v))))throw invalid()
  }
  if(q.schema==='Page'&&!(raw as S['Page']).items.every(personal))throw invalid()
  if(q.schema==='Dashboard'&&!dashboardValid(raw as Dashboard))throw invalid()
  if(q.schema==='Mutation'||q.schema==='Removed'){
    const row=raw as S['Mutation']
    const [path,query]=q.path.split('?')
    if(query?!path.endsWith('/'+row.activity_id):!row.activity_id.startsWith('a'+row.state_version+'-'))throw invalid()
    if(q.schema==='Mutation'&&(row.activity_date!==input.activity_date||
      row.revision!==Number(new URLSearchParams(query).get('revision'))+1))throw invalid()
  }
  if(q.schema==='Acknowledgement'){
    const a=raw as S['Acknowledgement']
    if(a.reference_date!==input.reference_date||a.outcome!==(input.kind==='alarm_closure'?'alarm_closed':'saved'))throw invalid()
  }
  return result
}

const codes:Record<number,string[]>={
  400:['malformed_request'],401:['unauthorized'],403:['forbidden'],404:['profile_missing','activity_missing'],
  409:['stale_state','revision_conflict','duplicate_key','date_changed','answer_conflict','alarm_not_active'],
  413:['payload_too_large'],415:['unsupported_media'],422:['invalid_input'],429:['rate_limited'],
  500:['internal_error'],503:['unavailable']
}
function failure(q:Command,status:number,raw:unknown){
  const e=raw as ApiError
  if(!matches(schemas.Error,e)||!codes[status]?.includes(e.code)||status===404&&q.method==='PUT'||
    status===409&&q.schema==='Profile'&&q.method==='GET'||[413,415].includes(status)&&!q.body)return invalid()
  if(status>=500)return invalid()
  const message=status===403?'No tienes permiso para esta acción.':status===429?
    'Hay muchas solicitudes. Espera un momento antes de reintentar.':status===409||status===404?
    'Los datos cambiaron. Revisa la información actual antes de continuar.':'Revisa los datos e inténtalo de nuevo.'
  return new Problem(message,e.code,e.fields)
}

export async function execute<T extends Result>(q:RequestSpec<T>):Promise<S[T]>{
  const {owner,method,body}=q
  const {origin,send}=owner.sessions.services
  let access=await owner.access()
  for(let attempt=0;;attempt++){
    owner.check()
    const headers:Record<string,string>={Authorization:'Bearer '+access.token}
    if(q.key){headers['X-State-Version']=String(q.version);headers['Idempotency-Key']=q.key}
    if(body)headers['Content-Type']='application/json'
    const signal=AbortSignal.any([owner.controller.signal,AbortSignal.timeout(15000)])
    const response=await send(origin+'/api/v1'+q.path,{method,headers,body,signal,
      credentials:'omit',cache:'no-store',redirect:'error'})
    signal.throwIfAborted()
    if(response.status===401){
      if(attempt)owner.expire()
      access=await owner.access(access)
      if(method!=='GET')throw invalid()
      continue
    }
    const raw:unknown=await response.json()
    signal.throwIfAborted()
    if(response.status!==q.status)throw failure(q,response.status,raw)
    return decode(q,raw)
  }
}
function read<T extends Result>(owner:Owner,path:string,schema:T){
  return execute({owner,path,method:'GET',schema,status:200})
}
export const profile=(owner:Owner)=>read(owner,'/profile','Profile')
export const dashboard=(owner:Owner)=>read(owner,'/dashboard','Dashboard')
export function page(owner:Owner,{from,to,limit=25}:Filters,cursor?:string){
  const params=new URLSearchParams()
  for(const [name,value] of Object.entries({from,to}))if(value!==undefined){
    requireInput(matches(schemas.Date,value))
    params.set(name,value)
  }
  requireInput(!(from&&to&&from>to)&&Number.isInteger(limit)&&limit>=1&&limit<=100)
  params.set('limit',String(limit))
  if(cursor!==undefined){requireInput(matches(schemas.Cursor,cursor));params.set('cursor',cursor)}
  return read(owner,'/activities?'+params,'Page')
}

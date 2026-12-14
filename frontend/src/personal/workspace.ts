import type { ActivityRecord, Dashboard } from '../api/types'
import { Problem } from '../api/demo'
import { profile, dashboard, page, execute, command, type Command, type Intent,
  type Filters, type Profile } from '../api/personal'
import type { Owner } from '../auth/session'

const stale=()=>new Problem('Los datos cambiaron. Revisa la información actual.','stale_state')
const conflicts=['stale_state','revision_conflict','duplicate_key','date_changed','answer_conflict',
  'alarm_not_active','activity_missing','profile_missing']
function precaution(i:Intent){
  if(i.op==='profile')return ''
  if(i.op==='answer')return i.data.kind+('activity_id' in i.data?i.data.activity_id:'')
  if(i.op==='add'&&(i.data.activity_type==='rest'||i.data.discomfort==='none'))return ''
  return i.op+('target' in i?i.target.activity_id:'')
}

// One shallow-reactive instance per protected generation. Never persist snapshots or receipts.
export class Workspace {
  profile?:Profile
  dashboard?:Dashboard
  onboarding=false
  ready=false
  busy=false
  problem?:Problem
  notice=''
  pending?:Command
  saved?:Command
  barrier=''
  review=false
  rows:ActivityRecord[]=[]
  cursor?:string
  filters:Filters={}
  listed=false
  pageFailed=false
  private cursors=new Set<string>()
  private serial=0
  private minimum=0
  constructor(readonly owner:Owner){}
  private current(ticket:number){return this.owner.live&&ticket===this.serial}
  dispose(){
    this.serial++
    this.profile=this.dashboard=this.saved=this.pending=this.problem=undefined
    this.ready=this.busy=this.onboarding=false
    this.notice=this.barrier=''
    this.filters={}
    this.resetPages()
  }
  private resetPages(){
    this.rows=[]
    this.cursor=undefined
    this.listed=this.pageFailed=false
    this.cursors.clear()
  }
  private async reconcile(ticket:number){
    this.ready=false
    this.resetPages()
    for(let attempt=0;attempt<2;attempt++){
      let p:Profile
      try{p=await profile(this.owner)}catch(e){
        if(!this.current(ticket))return false
        if(e instanceof Problem&&e.code==='profile_missing'&&!this.minimum){
          this.onboarding=this.ready=true
          return true
        }
        throw e
      }
      if(!this.current(ticket))return false
      const d=await dashboard(this.owner)
      if(!this.current(ticket))return false
      if(p.state_version!==d.state_version||p.state_version<this.minimum||
        p.reference_date!==d.reference_date||p.timezone!==d.timezone)continue
      const saved=this.saved
      const answer=saved?.schema==='Acknowledgement'&&JSON.parse(saved.body!)
      if(answer&&d.state_version===this.minimum&&(
        answer.kind==='alarm'&&d.alarm_state!=='active'||
        answer.kind==='alarm_closure'&&d.reference_date===answer.reference_date&&d.alarm_state!=='closed_today'))throw stale()
      this.profile=p
      this.dashboard=d
      this.minimum=p.state_version
      this.onboarding=false
      this.ready=true
      if(saved){
        this.saved=undefined
        this.barrier=''
        this.notice=p.state_version!==saved.version!+1?'Cambio guardado. Hay cambios posteriores. Revisa los datos.':
          answer?.kind==='alarm_closure'?'Cierre registrado.':answer?.kind==='alarm'?'Señal comunicada.':'Cambio guardado.'
      }
      return true
    }
    throw stale()
  }
  async refresh(){
    if(this.busy||this.pending||!this.owner.live)return false
    this.busy=true
    this.problem=undefined
    const ticket=++this.serial
    try{return await this.reconcile(ticket)}
    catch(e){
      if(this.current(ticket))this.problem=this.saved?new Problem('Cambio guardado. Actualiza la vista.'):
        e instanceof Problem&&e.code!=='unknown'?e:new Problem('No pudimos cargar tus datos. Revisa la conexión.')
      return false
    }finally{if(this.current(ticket))this.busy=false}
  }
  async list(filters:Filters,more=false){
    if(!this.ready||this.busy||this.pending||!this.owner.live||more&&!this.cursor)return
    if(!more){this.resetPages();this.filters={...filters}}
    const conflict=this.review?this.problem:undefined
    this.busy=true
    this.problem=undefined
    const ticket=++this.serial
    try{
      const {from,to,limit=25}=this.filters
      const result=await page(this.owner,this.filters,this.cursor)
      if(!this.current(ticket))return
      const {items,next_cursor:next}=result
      if(result.state_version!==this.minimum)throw stale()
      const ids=new Set(this.rows.map(r=>r.activity_id))
      let prev=this.rows.at(-1)
      if(items.length>limit||next&&(!items.length||this.cursors.has(next)))throw stale()
      for(const row of items){
        const date=row.entry.activity_date
        if(ids.has(row.activity_id)||from&&date<from||to&&date>to||
          prev&&prev.entry.activity_date+'#'+prev.activity_id<=date+'#'+row.activity_id)throw stale()
        ids.add(row.activity_id)
        prev=row
      }
      this.rows=[...this.rows,...items]
      this.cursor=next
      if(next)this.cursors.add(next)
      this.problem=conflict
      this.listed=true
      this.pageFailed=false
    }catch(e){
      if(!this.current(ticket))return
      if(e instanceof Problem&&[...conflicts,'invalid_input','unknown'].includes(e.code)){
        this.resetPages()
        if(conflicts.includes(e.code)){
          try{await this.reconcile(ticket)}catch{/* Leave the read gate closed. */}
          if(!this.current(ticket))return
        }
      }
      this.pageFailed=true
      this.problem=new Problem('No pudimos completar el historial. Revisa las fechas o vuelve a cargar.')
    }finally{if(this.current(ticket))this.busy=false}
  }
  async write(intent?:Intent){
    if(!this.ready||this.busy||!this.owner.live||Boolean(intent)===Boolean(this.pending))return false
    this.busy=true
    this.review=false
    this.problem=undefined
    this.notice=''
    const ticket=++this.serial
    try{
      if(intent){
        const hold=precaution(intent)
        if(this.barrier&&this.barrier!==hold&&hold!=='alarm')throw new Problem('Revisa el cambio pendiente antes de continuar.','fields')
        this.pending=command(this.owner,this.minimum,intent)
        this.barrier=hold
      }
      const frozen=this.pending!
      const result=await execute(frozen)
      if(!this.current(ticket))return false
      this.minimum=result.state_version
      this.saved=frozen
      this.pending=undefined
      return await this.reconcile(ticket)
    }catch(e){
      if(!this.current(ticket))return false
      if(this.saved)this.problem=new Problem('Cambio guardado. Actualiza la vista.')
      else if(e instanceof Problem&&e.code!=='unknown'){
        this.pending=undefined
        this.problem=e
        if(conflicts.includes(e.code)){
          this.review=true
          try{await this.reconcile(ticket)}catch{if(this.current(ticket))this.problem=stale()}
        }
      }else this.problem=new Problem('No pudimos confirmar el cambio.','unknown')
      return false
    }finally{if(this.current(ticket))this.busy=false}
  }
}

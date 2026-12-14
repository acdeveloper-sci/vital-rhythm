<script setup lang="ts">
import ActivityForm from './views/ActivityForm.vue'
import { locator, type ActivityRecord, type Entry, type Operation } from './api/types'
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue'
import BrandLockup from './components/BrandLockup.vue'
import AppNavigation from './components/AppNavigation.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import ActivityOverview from './views/ActivityOverview.vue'
import RhythmStrip from './components/rhythm/RhythmStrip.vue'
import Welcome from './views/Welcome.vue'
import ScenarioSelector from './views/ScenarioSelector.vue'
import { useNavigation } from './app/navigation'
import { useDemoSession } from './demo/session'
import { demoDashboard, limitMessage } from './api/demo'
import type { DemoResult, Scenario } from './api/types'

const session=useDemoSession()
const {data,busy,problem,notice,resume,count,atLimit,barrier}=session
const dashboard=computed(()=>data.value?.dashboard)
const preview=shallowRef<DemoResult>()
const message=ref('')
const selected=ref('')
const initialDate=ref('')
const item=shallowRef<ActivityRecord>()
const returnTo=ref<'inicio'|'historial'>('inicio')
const saved=ref(false)
const confirmMode=ref<'reset'|'exit'>()
const zone=ref(Intl.DateTimeFormat().resolvedOptions().timeZone || '')
const {route,editing,dirty,navigate}=useNavigation(target=>{
  if(!target || target==='demo'){
    if(data.value) return 'inicio'
    if(!target && busy.value && session.candidate.value) session.exit()
    return target
  }
  if(!data.value) return 'demo'
  if(target==='editar' && !item.value) return 'historial'
  if(target==='registrar' && !initialDate.value) initialDate.value=data.value.dashboard.reference_date
  return target
})
const active=computed(()=>!!data.value && route.value!=='' && route.value!=='demo')

watch([route,zone,resume],([view,tz,restoring],_,cleanup)=>{
  preview.value=undefined
  if(view || !tz || restoring || data.value) return
  const ctrl=new AbortController()
  cleanup(()=>ctrl.abort())
  demoDashboard({scenario:'DEMO-01',version:1,timezone:tz,operations:[]},ctrl.signal)
    .then(r=>{if(!ctrl.signal.aborted) preview.value=r}).catch(()=>{})
},{immediate:true})
onMounted(()=>{
  session.init()
  window.addEventListener('pagehide',()=>session.dispose())
  window.addEventListener('pageshow',event=>{if(event.persisted) leave()})
})
watch(route,(_,old)=>{
  if(old==='registrar'||old==='editar'){
    item.value=undefined
    initialDate.value=''
  }
  if(old==='inicio'||old==='historial') returnTo.value=old
  if(!editing.value && !saved.value) message.value=''
  if(old==='inicio' || old==='historial'){ saved.value=false; message.value='' }
})
const error=ref<HTMLElement>()
watch(problem,p=>{if(p) nextTick(()=>error.value?.focus())})
function openForm(date:string,row?:ActivityRecord){
  saved.value=false
  message.value=''
  item.value=row
  initialDate.value=date
  navigate(row?'editar':'registrar')
}
function cancel(){
  dirty.value=false
  navigate(returnTo.value,true)
}
async function write(op:Operation){
  const current=dashboard.value?.timeline.days.flatMap(day=>day.entries)
  if('activity_id' in op && !current?.some(row=>row.activity_id===op.activity_id &&
    row.revision===op.revision && row.entry.activity_date===op.original_date)){
    await session.refresh()
    message.value='El registro cambió. Revisa los datos.'
    return
  }
  message.value=''
  if(await session.submit(op)) committed(op)
}
function save(entry:Entry){
  write(item.value?{op:'edit',...locator(item.value),entry}:{op:'add',entry})
}
function committed(op:Operation){
  if(op.op==='answer') return
  dirty.value=false
  saved.value=true
  selected.value=op.op==='delete'?op.original_date:op.entry.activity_date
  message.value=op.op==='delete'?'Registro eliminado':op.op==='edit'?'Cambios guardados':'Actividad guardada'
  if(editing.value) navigate(returnTo.value,true)
  nextTick(()=>document.querySelector<HTMLElement>('[data-detail] h3')?.focus())
}
function skip(){document.getElementById('contenido')?.focus()}
async function start(id:Scenario){
  if(await session.select(id,zone.value)) navigate('inicio')
}
function leave(){
  dirty.value=false
  session.exit()
  saved.value=false
  selected.value=''
  message.value=''
  navigate('',true)
}
async function act(){
  const mode=confirmMode.value
  confirmMode.value=undefined
  if(mode==='exit') leave()
  else if(await session.reset()){
    dirty.value=false
    saved.value=false
    selected.value=''
    message.value='Demostración restablecida.'
    navigate('inicio',true)
  }
}
async function retry(){
  const intent=session.candidate.value
  if(await session.retry()){
    message.value='Cambio confirmado.'
    if(intent?.kind==='submit') committed(intent.request.operations.at(-1)!)
    else navigate('inicio',true)
  }
}
</script>
<template>
  <a class="skip" href="#contenido" @click.prevent="skip">Saltar al contenido</a>
  <header class="mast" :class="{active}">
    <div class="frame mast-in">
      <a :href="active?'#/inicio':'#/'" aria-label="Ritmo Vital"><BrandLockup/></a>
      <AppNavigation v-if="active && !editing" :route="route"/>
      <span class="demo"><span><span class="wide">Modo </span>demostración</span></span>
    </div>
  </header>
  <main class="frame" id="contenido" tabindex="-1">
    <div v-if="notice" role="status" class="notice">{{ notice }}</div>
    <div v-if="problem" class="error" role="alert" tabindex="-1" ref="error">
      {{ problem.message }}
      <button v-if="problem.code==='conflict' && data" class="link" @click="session.refresh">Actualizar registros</button>
      <button v-else-if="!atLimit" class="link" :disabled="busy" @click="retry">Reintentar</button>
    </div>
    <p v-if="busy" role="status">{{data?'Guardando cambios…':'Cargando demostración…'}}</p>
    <div v-else-if="message" class="notice" role="status">{{ message }}
      <div v-if="saved" class="actions">
        <a href="#/historial" class="link" @click="saved=false">Ver historial</a>
        <a href="#/inicio" class="link" @click="saved=false">Volver al inicio</a>
        <button v-if="dashboard && !atLimit" class="link" @click="openForm(dashboard.reference_date)">Registrar otra</button>
      </div>
    </div>
    <div v-if="resume" class="narrow">
      <h1 tabindex="-1">¿Quieres retomar esta demostración?</h1>
      <div class="actions rule">
        <button class="btn primary" :disabled="busy" @click="(async()=>{if(await session.recover()) navigate('inicio',true)})()">Retomar demostración</button>
        <button class="btn" @click="session.exit(); navigate('demo',true)">Iniciar una nueva</button>
      </div>
    </div>
    <Welcome v-else-if="!route">
      <h2>Mi ritmo de actividad</h2>
      <template v-if="preview">
        <p>Ejemplo con datos ficticios de {{ preview.profile.display_name }}</p>
        <RhythmStrip :days="preview.dashboard.timeline.days" compact-preview/>
      </template>
      <div v-else class="rule">Catorce días de actividad y descanso</div>
    </Welcome>
    <template v-else-if="route==='demo'">
      <button v-if="!zone" class="btn" @click="zone='America/Bogota'">Usar la hora de Bogotá</button>
      <ScenarioSelector :busy="busy || !zone" @select="start"/>
    </template>
    <template v-else-if="data && dashboard">
      <p v-if="atLimit" class="notice" role="status">{{ limitMessage }}</p>
      <p v-if="barrier" class="error" role="alert">No pudimos confirmar el cambio. Mantén las precauciones.</p>
      <ActivityOverview v-if="route==='inicio'||route==='historial'" :result="data" :history="route==='historial'"
        :disabled="busy||atLimit||barrier" :selected="selected" @select="selected=$event"
        @add="openForm" @edit="openForm($event.entry.activity_date,$event)"
        @remove="write({op:'delete',...locator($event)})"/>
      <ActivityForm v-if="editing" :day="dashboard.reference_date" :date="initialDate" :zone="dashboard.timezone"
        :row="item" :disabled="busy||atLimit||barrier" :problem="problem"
        @save="save" @dirty="dirty=true" @cancel="cancel"/>
      <footer class="rule row">
        <span class="muted">{{ count }} de 32 cambios</span>
        <div class="actions">
          <button class="link" @click="confirmMode='reset'">Restablecer demostración</button>
          <button class="link" @click="confirmMode='exit'">Salir de la demostración</button>
        </div>
      </footer>
    </template>
  </main>
  <ConfirmDialog v-if="confirmMode" :title="confirmMode==='reset'?'¿Restablecer la demostración?':'¿Salir de la demostración?'" @cancel="confirmMode=undefined">
    <p>Se perderán los cambios de este ejemplo.</p>
    <div class="actions">
      <button class="btn" @click="confirmMode=undefined">Cancelar</button>
      <button class="btn primary" @click="act">{{confirmMode==='reset'?'Restablecer':'Salir'}}</button>
    </div>
  </ConfirmDialog>
</template>

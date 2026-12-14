<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import BrandLockup from './components/BrandLockup.vue'
import AppNavigation from './components/AppNavigation.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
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
const confirmMode=ref<'reset'|'exit'>()
const zone=ref(Intl.DateTimeFormat().resolvedOptions().timeZone || '')
const {route,editing,dirty,navigate}=useNavigation(target=>{
  if(!target || target==='demo'){
    if(data.value) return 'inicio'
    if(!target && busy.value && session.candidate.value) session.exit()
    return target
  }
  return data.value ? target : 'demo'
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
function skip(){document.getElementById('contenido')?.focus()}
async function start(id:Scenario){
  if(await session.select(id,zone.value)) navigate('inicio')
}
function leave(){
  dirty.value=false
  session.exit()
  message.value=''
  navigate('',true)
}
async function act(){
  const mode=confirmMode.value
  confirmMode.value=undefined
  if(mode==='exit') leave()
  else if(await session.reset()){
    dirty.value=false
    message.value='Demostración restablecida.'
    navigate('inicio',true)
  }
}
async function retry(){
  const kind=session.candidate.value?.kind
  if(await session.retry()){
    message.value='Cambio confirmado.'
    if(kind!=='submit') navigate('inicio',true)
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
    <div v-if="problem" class="error" role="alert">
      {{ problem.message }}
      <button v-if="problem.code==='conflict' && data" class="link" @click="session.refresh">Actualizar registros</button>
      <button v-else-if="!atLimit" class="link" :disabled="busy" @click="retry">Reintentar</button>
    </div>
    <p v-if="busy" role="status">{{data?'Guardando cambios…':'Cargando demostración…'}}</p>
    <p v-else-if="message" class="notice" role="status">{{ message }}</p>
    <div v-if="resume" class="narrow">
      <h1 tabindex="-1">¿Quieres retomar esta demostración?</h1>
      <div class="actions rule">
        <button class="btn primary" :disabled="busy" @click="(async()=>{if(await session.recover()) navigate('inicio',true)})()">Retomar demostración</button>
        <button class="btn" @click="session.exit(); navigate('demo',true)">Iniciar una nueva</button>
      </div>
    </div>
    <Welcome v-else-if="!route">
      <h2>Mi ritmo de actividad</h2>
      <p v-if="preview">Ejemplo con datos ficticios de {{ preview.profile.display_name }}</p>
      <div v-else class="rule">Catorce días de actividad y descanso</div>
    </Welcome>
    <template v-else-if="route==='demo'">
      <button v-if="!zone" class="btn" @click="zone='America/Bogota'">Usar la hora de Bogotá</button>
      <ScenarioSelector :busy="busy || !zone" @select="start"/>
    </template>
    <template v-else-if="data && dashboard">
      <p v-if="atLimit" class="notice" role="status">{{ limitMessage }}</p>
      <p v-if="barrier" class="error" role="alert">No pudimos confirmar el cambio. Mantén las precauciones.</p>
      <h1 tabindex="-1">Hola, {{ data.profile.display_name }}</h1>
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

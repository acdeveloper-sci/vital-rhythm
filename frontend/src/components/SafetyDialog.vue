<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CheckIn, Dashboard, Question } from '../api/types'
import ConfirmDialog from './ConfirmDialog.vue'
const props=defineProps<{action:Question|'alarm'|'alarm_closure';dashboard:Dashboard; warning:string}>()
const emit=defineEmits<{submit:[answer:CheckIn];cancel:[]}>()
const guidance=ref(false), absent=ref(false), replacing=ref(false)
const signal=ref<'prior'|'current'|'severe'>()
const gap=ref<'return'|'missing_logs'>()
const reply=ref<'resolved'|'present'|'increased'>()
const signals={prior:'Anterior',current:'Actual',severe:'Grave'}
const gaps={return:'Hice una pausa',missing_logs:'Faltan registros'}
const replies={resolved:'Ya no las siento',present:'Todavía las siento',increased:'Han aumentado'}
const title=computed(()=>replacing.value?'¿Reemplazar la respuesta de hoy?':
  props.action==='alarm'?'Comunicar señal de alarma':
  props.action==='alarm_closure'?'Cerrar señal de alarma':props.action.text)
function send(){
  const reference_date=props.dashboard.reference_date
  const q=props.action
  if(q==='alarm_closure'){
    if(guidance.value && absent.value)
      emit('submit',{kind:q,reference_date,professional_guidance:true,signal_absent:true})
  }else if(q==='alarm'){
    if(signal.value) emit('submit',{kind:q,reference_date,signal:signal.value})
  }else if(q.kind==='gap'){
    if(gap.value) emit('submit',{kind:q.kind,reference_date,reply:gap.value})
  }else if(reply.value){
    if(q.confirmation?.confirmed_on===reference_date && !replacing.value){replacing.value=true;return}
    const {activity_id,revision,original_date}=q
    emit('submit',{kind:q.kind,reference_date,activity_id,revision,original_date,
      reply:reply.value,replace_today:replacing.value})
  }
}
</script>
<template>
  <ConfirmDialog :title="title" @cancel="$emit('cancel')">
    <p v-if="warning" class="error">{{warning}}</p>
    <form @submit.prevent="send">
      <template v-if="action==='alarm_closure'">
        <p>Este cierre se basa en tus declaraciones y no constituye una autorización médica.</p>
        <label><input v-model="guidance" type="checkbox" required>Recibí orientación favorable de un profesional de salud para retomar la actividad física.</label>
        <label><input v-model="absent" type="checkbox" required>Ahora no presento la señal de alarma que comuniqué.</label>
      </template>
      <template v-else-if="action==='alarm'">
        <label v-for="(name,key) in signals" :key="key"><input v-model="signal" type="radio" name="signal" :value="key" required>{{name}}</label>
      </template>
      <template v-else-if="action.kind==='gap'">
        <label v-for="(name,key) in gaps" :key="key"><input v-model="gap" type="radio" name="gap" :value="key" required>{{name}}</label>
      </template>
      <p v-else-if="replacing && reply" role="alert">Nueva respuesta · {{replies[reply]}}</p>
      <template v-else>
        <p v-if="action.confirmation">Respuesta actual · {{replies[action.confirmation.reply]}}</p>
        <label v-for="(name,key) in replies" :key="key"><input v-model="reply" type="radio" name="reply" :value="key" required>{{name}}</label>
      </template>
      <div class="actions">
        <button type="button" class="link" @click="$emit('cancel')">Cancelar</button>
        <button class="btn primary" :disabled="action==='alarm_closure'?!(guidance&&absent):!(gap||signal||reply)">
          {{action==='alarm_closure'?'Confirmar cierre':action==='alarm'?'Comunicar':replacing?'Reemplazar':'Enviar respuesta'}}
        </button>
      </div>
    </form>
  </ConfirmDialog>
</template>
<style scoped>
label{display:flex;align-items:baseline;gap:12px;padding:12px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;accent-color:var(--primary);margin:0;transform:translateY(4px)}
.actions{margin-top:24px;justify-content:space-between}
</style>

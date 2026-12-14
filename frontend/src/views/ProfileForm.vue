<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { validProfile, type Profile, type ProfileInput } from '../api/personal'
import type { Problem } from '../api/demo'
import { labels } from '../api/types'

const props=defineProps<{profile?:Profile;email?:string;disabled:boolean;problem?:Problem}>()
const emit=defineEmits<{dirty:[];save:[ProfileInput]}>()
const name=ref(props.profile?.display_name??'')
const age=ref(String(props.profile?.age??''))
const preferred=ref([...(props.profile?.preferred_activities??[])])
const zone=ref(props.profile?.timezone??Intl.DateTimeFormat().resolvedOptions().timeZone)
const options=['walk','light_jog','calisthenics','tai_chi'] as const
const zones=[...new Set(['UTC','America/Bogota',...Intl.supportedValuesOf('timeZone')])]
const invalid=ref('')
function fail(key:string){
  invalid.value=key
  nextTick(()=>document.getElementById(key)?.focus())
}
watch(()=>props.problem,p=>{
  for(const issue of p?.fields??[]){
    const key=issue.path.split('/').at(-1)!
    if(['display_name','age','timezone','preferred_activities'].includes(key))return fail(key)
  }
})
function save(){
  const input={display_name:name.value.trim(),age:Number(age.value),preferred_activities:preferred.value,timezone:zone.value}
  if(!input.display_name||[...input.display_name].length>80||/\p{Cc}/u.test(name.value))return fail('display_name')
  if(!/^[1-9]\d{0,2}$/.test(age.value))return fail('age')
  if(!validProfile(input))return fail('timezone')
  invalid.value=''
  emit('save',input)
}
</script>
<template>
  <form class="account" novalidate @submit.prevent="save" @input="emit('dirty')">
    <h1 tabindex="-1">{{profile?'Perfil':'Configura tu perfil'}}</h1>
    <p v-if="email">Correo verificado · {{email}}</p>
    <p role="alert" class="error" v-if="invalid" id="profile-error">{{invalid==='display_name'?'Usa un nombre de 1 a 80 caracteres.':invalid==='age'?'Escribe una edad entre 1 y 999 años.':invalid==='timezone'?'Elige una zona horaria válida.':'Revisa las actividades.'}}</p>
    <label>Nombre o alias<input id="display_name" v-model="name" required autocomplete="nickname" :disabled="disabled"
      :aria-invalid="invalid==='display_name'" aria-describedby="profile-error"></label>
    <label>Edad en años<input id="age" inputmode="numeric" v-model="age" required :disabled="disabled"
      :aria-invalid="invalid==='age'" aria-describedby="profile-error"></label>
    <fieldset id="preferred_activities" :disabled="disabled" tabindex="-1">
      <legend>Actividades preferidas (opcional)</legend>
      <label v-for="key in options" :key="key"><input type="checkbox" :value="key" v-model="preferred">{{labels[key]}}</label>
    </fieldset>
    <label>Zona horaria<input id="timezone" v-model="zone" list="zones" required :disabled="disabled"
      :aria-invalid="invalid==='timezone'" aria-describedby="zone-info profile-error"></label>
    <datalist id="zones"><option v-for="z in zones" :key="z" :value="z"/></datalist>
    <p class="muted" id="zone-info">Por ejemplo, America/Bogota. Al cambiar de zona puede cambiar el día de referencia y el aviso de cierre. Tus registros conservan sus fechas.</p>
    <button class="btn primary" :disabled="disabled">Guardar perfil</button>
  </form>
</template>

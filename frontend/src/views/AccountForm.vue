<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { AccountRoute, AccountAction, Auth, Step } from '../auth/config'
import { accountError, invalidField } from '../auth/forms'

const props=defineProps<{route:AccountRoute;email:string;act:Auth['act']}>()
const emit=defineEmits<{done:[Step,string];cancel:[]}>()
const titles={crear:'Crear cuenta',entrar:'Iniciar sesión',confirmar:'Verifica tu correo',
  recuperar:'Recuperar acceso',restablecer:'Restablecer contraseña'}
const fresh=computed(()=>props.route==='crear'||props.route==='restablecer')
const email=ref(props.email),password=ref(''),repeat=ref(''),code=ref('')
const pending=ref(false),visible=ref(false),error=ref(''),field=ref(''),notice=ref('')
const form=ref<HTMLFormElement>()
let alive=true
function clear(){password.value=repeat.value=code.value=''}
onBeforeUnmount(()=>{alive=false;clear()})
function fail(name:string,message:string){
  field.value=name
  error.value=message
  nextTick(()=>form.value?.querySelector<HTMLElement>(name?'#'+name:'[role=alert]')?.focus())
}
async function run(action:AccountAction){
  if(pending.value)return
  error.value=field.value=notice.value=''
  const input={email:email.value.trim(),password:password.value,code:code.value}
  const invalid=invalidField(action,input,repeat.value)
  if(invalid)return fail(invalid[0],invalid[1])
  pending.value=true
  try{
    const step=await props.act(action,input)
    if(!alive)return
    clear()
    if(step==='sent') notice.value='Revisa tu correo para encontrar el nuevo código.'
    else if(step==='unsupported') fail('','Este paso no está disponible. Vuelve al inicio.')
    else emit('done',step,input.email)
  }catch(e){
    if(!alive)return
    if(action==='recuperar'&&(e as Error)?.name==='UserNotFoundException')emit('done','code',input.email)
    else fail(accountError(e).startsWith('El código')?'code':'',accountError(e))
  }finally{if(alive)pending.value=false}
}
</script>
<template>
  <form class="account" ref="form" novalidate @submit.prevent="run(route)">
    <h1 tabindex="-1">{{ titles[route] }}</h1>
    <p v-if="route==='recuperar'">Si corresponde, recibirás un código por correo.</p>
    <p v-if="error" class="error" role="alert" id="failure" tabindex="-1">{{ error }}</p>
    <label>Correo electrónico
      <input v-model="email" id="email" type="email" autocomplete="username" required :disabled="pending"
        :aria-invalid="field==='email'" :aria-describedby="field==='email'?'failure':undefined">
    </label>
    <label v-if="route==='confirmar'||route==='restablecer'">Código de verificación
      <input v-model="code" id="code" autocomplete="one-time-code" required :disabled="pending"
        :aria-invalid="field==='code'" :aria-describedby="field==='code'?'failure':undefined">
    </label>
    <template v-if="fresh||route==='entrar'">
      <p v-if="fresh" id="policy">Usa al menos 12 caracteres. Se respetan los espacios y las mayúsculas.</p>
      <label>{{ fresh&&route!=='crear'?'Nueva contraseña':'Contraseña' }}
        <input id="password" v-model="password" :type="visible?'text':'password'" required :disabled="pending"
          :autocomplete="fresh?'new-password':'current-password'" :aria-invalid="field==='password'"
          :aria-describedby="field==='password'?'failure':fresh?'policy':undefined">
      </label>
      <label v-if="fresh">Repite la contraseña
        <input id="repeat" v-model="repeat" :type="visible?'text':'password'" autocomplete="new-password"
          required :disabled="pending" :aria-invalid="field==='repeat'" :aria-describedby="field==='repeat'?'failure':undefined">
      </label>
      <button type="button" class="link" :aria-pressed="visible" @click="visible=!visible">{{visible?'Ocultar':'Mostrar'}} contraseña</button>
    </template>
    <div role="status">{{pending?'Procesando solicitud…':notice}}</div>
    <button class="btn primary" :disabled="pending">{{route==='confirmar'?'Confirmar correo':route==='recuperar'?'Solicitar código':titles[route]}}</button>
    <button v-if="route==='confirmar'" type="button" class="link" :disabled="pending" @click="run('reenviar')">Reenviar código</button>
    <a v-if="route==='entrar'||route==='restablecer'" class="link" href="#/recuperar">{{route==='entrar'?'¿Olvidaste tu contraseña?':'Solicitar otro código'}}</a>
    <a v-if="route!=='entrar'" class="link" href="#/entrar">Volver a iniciar sesión</a>
    <a v-else class="link" href="#/crear">Crear cuenta</a>
    <button type="button" class="link" @click="emit('cancel')">Volver al inicio</button>
  </form>
</template>

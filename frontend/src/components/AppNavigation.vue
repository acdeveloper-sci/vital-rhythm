<script setup lang="ts">
import { House, List, BookOpen, UserRound, Plus } from 'lucide-vue-next'
defineProps<{route:string;personal?:boolean}>()
const destinations = [
  ['inicio','Inicio',House],['historial','Historial',List],['registrar','Registrar',Plus],
  ['insights','Insights',BookOpen],['perfil','Perfil',UserRound],
] as const
</script>
<template>
  <nav aria-label="Navegación principal">
    <a v-for="[id,label,icon] in destinations" :key="id" :href="(personal?'#/personal/':'#/')+id"
       :class="{btn:id==='registrar',action:id==='registrar'}"
       :aria-current="route===id?'page':undefined">
      <component :is="icon" aria-hidden="true" />
      <span>{{ label }}<span v-if="id==='registrar'" class="wide"> actividad</span></span>
    </a>
  </nav>
</template>
<style scoped>
nav{display:flex;align-items:center;gap:clamp(16px,2vw,32px);flex:1}
a{display:flex;align-items:center;justify-content:center;min-width:44px;min-height:48px;text-decoration:none;color:var(--text2);font-weight:500}
a:not(.btn) svg{display:none}
a[aria-current],a:not(.btn):hover{box-shadow:inset 0 -3px var(--primary);color:var(--primary)}
.btn{order:1;margin-left:auto}
@media(max-width:1050px){nav{gap:14px;font-size:1rem}.btn{padding:0 14px}}
@media(max-width:950px) and (min-width:861px){nav{flex-basis:100%;order:2}}
@media(max-width:860px){
  nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;position:fixed;bottom:0;left:0;right:0;background:var(--surface);padding:6px 2px calc(6px + env(safe-area-inset-bottom));border-top:1px solid var(--line2);z-index:5}
  nav a,nav a.btn{display:flex;flex-direction:column;justify-content:center;gap:4px;min-height:58px;text-align:center;font-size:.8125rem;line-height:1.15;letter-spacing:-.025em;padding:3px 0;order:0;margin:0;overflow-wrap:anywhere}
  a:not(.btn) svg{display:block}
  a.btn{margin-top:-16px;align-self:start}
}
</style>

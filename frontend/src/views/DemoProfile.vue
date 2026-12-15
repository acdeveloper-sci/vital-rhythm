<script setup lang="ts">
import { labels, type DemoResult } from '../api/types'
defineProps<{profile:DemoResult['profile']}>()
</script>
<template>
  <h1 tabindex="-1">Perfil ficticio</h1>
  <p class="lead">Usa solo datos ficticios.</p>
  <dl class="facts">
    <div><dt>Nombre</dt><dd>{{profile.display_name}}</dd></div>
    <div><dt>Edad</dt><dd>{{profile.age}} años</dd></div>
    <div><dt>Actividades preferidas</dt><dd>{{profile.preferred_activities.map(t=>labels[t]).join(', ')}}</dd></div>
    <div><dt>Zona horaria</dt><dd>{{profile.timezone}}</dd></div>
  </dl>
</template>
<style scoped>
dt{font-weight:700}
dd{margin:0}
</style>

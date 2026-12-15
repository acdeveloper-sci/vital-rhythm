<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
const choices = [
  ['DEMO-01','Carlos','Rutina variada'],
  ['DEMO-02','Elena','Prudencia'],
  ['DEMO-03','Luis','Pausa en los registros'],
] as const
defineProps<{busy:boolean}>()
defineEmits<{select:[id:typeof choices[number][0]]}>()
</script>
<template>
  <section class="narrow">
    <h1 tabindex="-1">Elige una demostración</h1>
    <p class="lead">Explora una rutina y prueba cambios. Usa solo datos ficticios.</p>
    <button v-for="[id,name,description] in choices" :key="id" :disabled="busy"
            @click="$emit('select',id)">
      <strong>{{ name }}</strong><span>{{ description }}</span><ArrowRight aria-hidden="true"/>
    </button>
    <a class="link" href="#/">Volver a la bienvenida</a>
  </section>
</template>
<style scoped>
button{display:grid;grid-template-columns:1fr 2fr auto;align-items:center;text-align:left;gap:12px;width:100%;padding:24px 8px;border-top:1px solid var(--line2)}
button:hover{background:var(--tint)}
strong{font:800 1.5rem var(--heading);color:var(--primary)}
.link{margin-top:24px}
@media(max-width:540px){button{grid-template-columns:1fr auto}svg{grid-area:1/2/3/3}}
</style>

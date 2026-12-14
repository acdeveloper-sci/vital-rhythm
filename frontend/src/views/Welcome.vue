<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
defineProps<{enabled:boolean;unavailable?:boolean}>()
function explore(){location.hash='/demo'}
</script>
<template>
  <section class="welcome grid">
    <div class="copy">
      <h1 tabindex="-1">Tu compañero para mantenerte en movimiento.</h1>
      <p class="lead">Registra tus caminatas, trotes, calistenia y tai-chi. Descubre el ritmo de tu rutina y encuentra ideas para mañana.</p>
      <a href="#/demo" @keydown.space.prevent="explore" class="btn action">Explorar demostración <ArrowRight aria-hidden="true"/></a>
      <p class="muted">Con datos ficticios, sin necesidad de cuenta.<template v-if="!enabled"><br>{{unavailable?'El acceso personal no está disponible en este navegador. Puedes explorar la demostración.':'El acceso personal aún no está disponible.'}}</template></p>
      <div v-if="enabled" class="actions"><a class="btn" href="#/entrar">Iniciar sesión</a><a class="link" href="#/crear">Crear cuenta</a></div>
    </div>
    <div class="example"><slot/></div>
  </section>
  <ul class="benefits grid">
    <li><h3>Registro sencillo</h3>Elige tu actividad, cuánto duró y cómo te sentiste.</li>
    <li><h3>Tu ritmo a la vista</h3>Observa la variedad y los descansos de las últimas dos semanas.</li>
    <li><h3>Ideas con su porqué</h3>Entiende cada sugerencia. Tú decides cómo seguir.</li>
  </ul>
</template>
<style scoped>
.welcome{align-items:center;gap:clamp(32px,5vw,72px)}
.copy{display:grid;justify-items:start;gap:24px}
.copy p{margin:0}
h1{font-size:clamp(2.5rem,5vw,4rem);letter-spacing:-.035em;line-height:1.03;text-wrap:balance}
.example{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:clamp(16px,2.4vw,32px)}
.benefits{list-style:none;margin:72px 0 0;padding:28px 0;border-top:2px solid var(--text);grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;color:var(--text2)}
.benefits h3{margin-bottom:8px;color:var(--text)}
@media(max-width:860px){.benefits{grid-template-columns:1fr;gap:24px;margin-top:40px}.btn{width:100%}}
@media(max-width:480px){.example{padding:16px 0;background:transparent;border:none}}
</style>

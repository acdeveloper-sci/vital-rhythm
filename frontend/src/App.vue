<script setup lang="ts">
import BrandLockup from './components/BrandLockup.vue'
import AppNavigation from './components/AppNavigation.vue'
import Welcome from './views/Welcome.vue'
import ScenarioSelector from './views/ScenarioSelector.vue'
import { useNavigation } from './app/navigation'

function skip(){ document.getElementById('contenido')?.focus() }
const {route, editing} = useNavigation(target => target ? 'demo' : '')
</script>
<template>
  <a class="skip" href="#contenido" @click.prevent="skip">Saltar al contenido</a>
  <header class="mast">
    <div class="frame mast-in">
      <a href="#/" aria-label="Ritmo Vital"><BrandLockup/></a>
      <AppNavigation v-if="route && route!=='demo' && !editing" :route="route"/>
      <span class="demo"><span><span class="wide">Modo </span>Demostración</span></span>
    </div>
  </header>
  <main class="frame" id="contenido" tabindex="-1">
    <Welcome v-if="!route"><h2>Mi ritmo de actividad</h2></Welcome>
    <ScenarioSelector v-else :busy="false"/>
  </main>
</template>

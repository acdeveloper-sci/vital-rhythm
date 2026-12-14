import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

const titles = {
  '':'Bienvenida', demo:'Demostración', inicio:'Inicio', historial:'Historial',
  insights:'Insights', perfil:'Perfil', registrar:'Registrar actividad', editar:'Editar actividad',
}
export type Route = keyof typeof titles

export function useNavigation(guard:(target:Route)=>Route) {
  const route = ref<Route>('')
  const editing = computed(() => ['registrar','editar'].includes(route.value))
  const dirty = ref(false)
  function navigate(target:Route, replace=false) {
    if (target !== route.value && dirty.value && !confirm('¿Descartar los cambios sin guardar?')) {
      history.replaceState(null,'','#/'+route.value)
      return
    }
    const dest = guard(target)
    if (dest !== route.value) dirty.value = false
    route.value = dest
    if (location.hash !== '#/'+dest) {
      if (replace) history.replaceState(null,'','#/'+dest)
      else history.pushState(null,'','#/'+dest)
    }
    document.title = titles[dest] + ' · Ritmo Vital'
    nextTick(() => {
      window.scrollTo(0,0)
      document.querySelector<HTMLElement>('main h1')?.focus({preventScroll:true})
    })
  }
  function sync() {
    const hash = location.hash.slice(2)
    navigate(Object.hasOwn(titles,hash) ? hash as Route : '',true)
  }
  onMounted(() => { sync(); window.addEventListener('hashchange',sync) })
  onUnmounted(() => window.removeEventListener('hashchange',sync))
  return {route, editing, dirty, navigate}
}

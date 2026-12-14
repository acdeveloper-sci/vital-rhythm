import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

export const accounts={crear:'Crear cuenta',entrar:'Iniciar sesión',confirmar:'Verifica tu correo',
  recuperar:'Recuperar acceso',restablecer:'Restablecer contraseña'}
const personal={
  'personal/inicio':'Inicio','personal/historial':'Historial','personal/perfil':'Perfil',
  'personal/insights':'Insights','personal/registrar':'Registrar actividad','personal/editar':'Editar actividad',
  'personal/configurar':'Configura tu perfil'
}
export type PrivateRoute=keyof typeof accounts|keyof typeof personal
export function isPrivate(value:string):value is PrivateRoute{
  return Object.hasOwn(accounts,value)||Object.hasOwn(personal,value)
}
const titles = {
  ...accounts,...personal,
  '':'Bienvenida', demo:'Demostración', inicio:'Inicio', historial:'Historial',
  insights:'Insights', perfil:'Perfil', registrar:'Registrar actividad', editar:'Editar actividad',
}
export type Route = keyof typeof titles

export function useNavigation(guard:(target:Route)=>Route) {
  const route = ref<Route>('')
  const editing = computed(() => ['registrar','editar'].includes(route.value))
  const dirty = ref(false)
  const unresolved=ref(false)
  function navigate(target:Route, replace=false) {
    if (target !== route.value && (dirty.value||unresolved.value) && !confirm(unresolved.value?
      'Hay cambios sin confirmar. Si sales, no podrás recuperar los datos no guardados. Mantén las precauciones y vuelve a informar cualquier señal. ¿Salir?':'¿Descartar los cambios sin guardar?')) {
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
  return {route, editing, dirty, unresolved, navigate}
}

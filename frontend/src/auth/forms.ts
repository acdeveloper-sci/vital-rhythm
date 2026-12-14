import type { AccountAction, AccountInput } from './config'

export function invalidField(action:AccountAction,input:AccountInput,repeat:string) {
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return ['email','Revisa el correo electrónico.']
  if(['confirmar','restablecer'].includes(action)&&!input.code.trim()) return ['code','Escribe el código de verificación.']
  if(action==='entrar'&&!input.password) return ['password','Escribe tu contraseña.']
  if(action==='crear'||action==='restablecer'){
    if([...input.password].length<12) return ['password','Usa al menos 12 caracteres.']
    if(input.password!==repeat) return ['repeat','Las contraseñas no coinciden.']
  }
}

export function accountError(error:unknown){
  switch((error as {name?:string})?.name){
    case 'NotAuthorizedException':case 'UserNotFoundException':return 'Revisa tu correo y contraseña.'
    case 'ExpiredCodeException':case 'CodeMismatchException':return 'El código no es válido o venció.'
    case 'LimitExceededException':case 'TooManyRequestsException':return 'Espera un momento antes de volver a intentarlo.'
    case 'UsernameExistsException':case 'InvalidParameterException':return 'Revisa los datos o intenta recuperar el acceso.'
    default:return 'No pudimos completar la solicitud. Revisa tu conexión.'
  }
}

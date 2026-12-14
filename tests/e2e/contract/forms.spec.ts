import { test, expect } from '@playwright/test'
import { invalidField, accountError } from '../../../frontend/src/auth/forms'

test('F00-TC19 F00-TC26 length only, exact repetition and codes',()=>{
  const input={email:'a@example.invalid',code:'000001',password:' abcdefghij '}
  for(const action of ['crear','restablecer'] as const){
    expect(invalidField(action,input,input.password)).toBeUndefined()
    expect(invalidField(action,input,input.password.trim())?.[0]).toBe('repeat')
    expect(invalidField(action,{...input,password:input.password.slice(1)},'')?.[0]).toBe('password')
    expect(invalidField(action,{...input,email:'bad'},'')?.[0]).toBe('email')
  }
  expect(invalidField('confirmar',{...input,code:''},'')?.[0]).toBe('code')
  expect(invalidField('reenviar',{...input,code:''},'')).toBeUndefined()
})
test('F00-TC21 F00-TC23 F00-TC25 safe failures',()=>{
  const msg=(name:string)=>accountError({name,message:'private'})
  expect(msg('NotAuthorizedException')).toBe(msg('UserNotFoundException'))
  expect(msg('ExpiredCodeException')).toBe(msg('CodeMismatchException'))
  expect(msg('LimitExceededException')).toContain('Espera')
  for(const name of ['UsernameExistsException','TimeoutError','CodeDeliveryFailureException'])
    expect(msg(name)).not.toMatch(/private|existe/)
})

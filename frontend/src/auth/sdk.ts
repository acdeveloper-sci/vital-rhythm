import { Amplify } from 'aws-amplify'
import { signUp, confirmSignUp, resendSignUpCode, signIn, resetPassword,
  confirmResetPassword, fetchAuthSession, signOut } from 'aws-amplify/auth'
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito'
import { tokenStorage, type PublicConfig, type Auth } from './config'

export function provider({userPoolId,userPoolClientId}:PublicConfig, storage:Storage):Auth {
  const store=tokenStorage(storage,userPoolClientId)
  // configure resets the singleton provider's storage, so override it immediately afterwards.
  Amplify.configure({Auth:{Cognito:{userPoolId,userPoolClientId}}})
  cognitoUserPoolsTokenProvider.setKeyValueStorage(store)
  return {
    async act(action,{email:username,password,code:confirmationCode}) {
      switch(action) {
        case 'crear': {
          const result=await signUp({username,password,options:{userAttributes:{email:username}}})
          if(result.nextStep.signUpStep==='CONFIRM_SIGN_UP') return 'confirm'
          return result.isSignUpComplete && result.nextStep.signUpStep==='DONE'?'login':'unsupported'
        }
        case 'confirmar': {
          const result=await confirmSignUp({username,confirmationCode})
          return result.isSignUpComplete && result.nextStep.signUpStep==='DONE'?'login':'unsupported'
        }
        case 'reenviar':
          await resendSignUpCode({username})
          return 'sent'
        case 'entrar': {
          const result=await signIn({username,password,options:{authFlowType:'USER_SRP_AUTH'}})
          switch(result.nextStep.signInStep) {
            case 'CONFIRM_SIGN_UP':return 'confirm'
            case 'RESET_PASSWORD':return 'reset'
            case 'DONE':if(result.isSignedIn) return 'signedIn'
          }
          return 'unsupported'
        }
        case 'recuperar': {
          const result=await resetPassword({username})
          return result.nextStep.resetPasswordStep==='CONFIRM_RESET_PASSWORD_WITH_CODE'?'code':'unsupported'
        }
        case 'restablecer':
          await confirmResetPassword({username,confirmationCode,newPassword:password})
          return 'login'
      }
    },
    async session(forceRefresh=false) {
      const {tokens}=await fetchAuthSession({forceRefresh})
      if(!tokens) return
      const {sub,token_use,client_id,iss,exp}=tokens.accessToken.payload
      if(token_use!=='access'||client_id!==userPoolClientId||
        iss!=='https://cognito-idp.us-east-2.amazonaws.com/'+userPoolId||
        typeof sub!=='string'||typeof exp!=='number') throw Error('Invalid access session')
      const id=tokens.idToken?.payload
      const email=id?.sub===sub && id.email_verified===true && typeof id.email==='string'?id.email:undefined
      return {sub,expires:exp,token:tokens.accessToken.toString(),email}
    },
    logout:()=>signOut(),
    clear:store.clear
  }
}

import { App, CfnOutput, CfnRule, Fn, Stack } from 'aws-cdk-lib'
import { validOrigin } from './origin.js'
import { gateway } from './gateway.js'
import { identity, tables } from './state.js'
import { runtime } from './runtime.js'

const local = process.argv.includes('--local')
const app = new App({ autoSynth: false, ...(local ? { outdir: 'cdk.out' } : {}) })
const origin = local ? 'https://hosting.invalid' : process.env.HOSTING_ORIGIN
if (!origin || !local && !validOrigin(origin))
  throw Error('Supply the exact approved Amplify HTTPS origin')
if (!local && (!app.node.tryGetContext('reviewedOrigin') ||
    app.node.tryGetContext('reviewedOrigin') !== origin ||
    !process.env.CDK_DEFAULT_ACCOUNT || process.env.CDK_DEFAULT_ACCOUNT !== process.env.REVIEWED_ACCOUNT || process.env.CDK_DEFAULT_REGION !== 'us-east-2'))
  throw Error('Review the assigned origin and target first')
const stack = new Stack(app, 'VitalRhythm', { env: {
  region: 'us-east-2', account: local ? undefined : process.env.CDK_DEFAULT_ACCOUNT,
} })
if (local) new CfnRule(stack, 'NeverDeployFixture', { assertions: [{
  assert: Fn.conditionEquals('offline', 'deployment'), assertDescription: 'Local synthesis only',
}] })
const data = tables(stack)
const auth = identity(stack)
const { backend, group } = runtime(stack, data, auth)
const http = gateway(stack, auth, backend, origin)
const outputs = {
  ApiOrigin: http.attrApiEndpoint, Region: stack.region, UserPoolId: auth.pool.ref,
  UserPoolClientId: auth.client.ref, Issuer: auth.issuer, HostingOrigin: origin,
  UsersTable: data.users.ref, ActivitiesTable: data.activities.ref, FunctionName: backend.ref, LogGroup: group.ref,
}
for (const [name, value] of Object.entries(outputs)) new CfnOutput(stack, name, { value })
app.synth()

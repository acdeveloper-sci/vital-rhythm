import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { ArnFormat, Stack, aws_iam as iam, aws_lambda as lambda, aws_logs as logs,
  aws_s3_assets as assets } from 'aws-cdk-lib'
import type { identity, tables } from './state.js'

const path = (file: string) => fileURLToPath(new URL('../../' + file, import.meta.url))
const sha = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex')

export function runtime(stack: Stack, data: ReturnType<typeof tables>, auth: ReturnType<typeof identity>) {
  const zip = path('.scratch/lambda/lambda.zip')
  const manifest = JSON.parse(readFileSync(path('.scratch/lambda/manifest.json'), 'utf8'))
  if (sha(zip) !== manifest.sha256 || sha(path('backend/uv.lock')) !== manifest.lock)
    throw Error('Rebuild and verify the Lambda package')
  const asset = new assets.Asset(stack, 'Package', { path: zip })
  const group = new logs.CfnLogGroup(stack, 'RuntimeLogs', { retentionInDays: 7 })
  const grant = (Resource: string, ...Action: string[]) => ({ Effect: 'Allow', Resource, Action })
  const write = (resource: string, ...actions: string[]) => ({
    ...grant(resource, ...actions),
    Condition: { StringEquals: { 'dynamodb:EnclosingOperation': 'TransactWriteItems' } },
  })
  const role = new iam.CfnRole(stack, 'RuntimeRole', {
    // Option 2 (PO, IMP-05.1): the execution policy only writes roles carrying this boundary.
    permissionsBoundary: stack.formatArn({ service: 'iam', region: '', resource: 'policy',
      resourceName: 'VitalRhythmWorkloadBoundary' }),
    assumeRolePolicyDocument: { Version: '2012-10-17', Statement: [{
      Effect: 'Allow', Principal: { Service: 'lambda.amazonaws.com' }, Action: 'sts:AssumeRole',
    }] },
    policies: [{ policyName: 'RuntimeAccess', policyDocument: {
      Version: '2012-10-17', Statement: [
        grant(data.users.attrArn, 'dynamodb:GetItem'),
        write(data.users.attrArn, 'dynamodb:PutItem'),
        grant(data.activities.attrArn, 'dynamodb:GetItem', 'dynamodb:Query'),
        write(data.activities.attrArn, 'dynamodb:PutItem', 'dynamodb:DeleteItem'),
        grant(stack.formatArn({ service: 'logs', arnFormat: ArnFormat.COLON_RESOURCE_NAME, resource: 'log-group',
          resourceName: group.ref + ':log-stream:*' }), 'logs:CreateLogStream', 'logs:PutLogEvents'),
      ],
    } }],
  })
  const backend = new lambda.CfnFunction(stack, 'Backend', {
    code: { s3Bucket: asset.s3BucketName, s3Key: asset.s3ObjectKey },
    role: role.attrArn, handler: 'main.handler', runtime: 'python3.13',
    architectures: ['arm64'], timeout: 10, memorySize: 512,
    loggingConfig: { logGroup: group.ref },
    environment: { variables: {
      USERS_TABLE: data.users.ref, ACTIVITIES_TABLE: data.activities.ref,
      JWT_ISSUER: auth.issuer, JWT_CLIENT_ID: auth.client.ref,
      // Unbound SRP access tokens have no aud. Any new claim shape requires review.
    } },
  })
  return { backend, group }
}

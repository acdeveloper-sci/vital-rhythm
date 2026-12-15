import { CfnDeletionPolicy, Stack, aws_cognito as cognito, aws_dynamodb as db } from 'aws-cdk-lib'

export function tables(stack: Stack) {
  function table(id: string, keys: string[]) {
    const resource = new db.CfnTable(stack, id, {
      billingMode: 'PAY_PER_REQUEST', deletionProtectionEnabled: true,
      attributeDefinitions: keys.map(attributeName => ({ attributeName, attributeType: 'S' })),
      keySchema: keys.map((attributeName, i) => ({ attributeName, keyType: i ? 'RANGE' : 'HASH' })),
    })
    resource.cfnOptions.deletionPolicy = CfnDeletionPolicy.RETAIN
    resource.cfnOptions.updateReplacePolicy = CfnDeletionPolicy.RETAIN
    return resource
  }
  return { users: table('Users', ['user_id']), activities: table('Activities', ['user_id', 'activity_key']) }
}

export function identity(stack: Stack) {
  const pool = new cognito.CfnUserPool(stack, 'Pool', {
    userPoolTier: 'LITE', deletionProtection: 'ACTIVE', mfaConfiguration: 'OFF',
    usernameAttributes: ['email'], autoVerifiedAttributes: ['email'],
    adminCreateUserConfig: { allowAdminCreateUserOnly: false },
    verificationMessageTemplate: { defaultEmailOption: 'CONFIRM_WITH_CODE' },
    accountRecoverySetting: { recoveryMechanisms: [{ name: 'verified_email', priority: 1 }] },
    policies: { passwordPolicy: {
      minimumLength: 12, requireLowercase: false, requireUppercase: false,
      requireNumbers: false, requireSymbols: false,
    } },
  })
  pool.cfnOptions.deletionPolicy = CfnDeletionPolicy.RETAIN
  pool.cfnOptions.updateReplacePolicy = CfnDeletionPolicy.RETAIN
  const client = new cognito.CfnUserPoolClient(stack, 'Client', {
    userPoolId: pool.ref, generateSecret: false, preventUserExistenceErrors: 'ENABLED',
    explicitAuthFlows: ['ALLOW_USER_SRP_AUTH', 'ALLOW_REFRESH_TOKEN_AUTH'],
    enableTokenRevocation: true, refreshTokenRotation: { feature: 'DISABLED' },
    accessTokenValidity: 60, idTokenValidity: 60, refreshTokenValidity: 7,
    tokenValidityUnits: { accessToken: 'minutes', idToken: 'minutes', refreshToken: 'days' },
  })
  return { pool, client, issuer: 'https://cognito-idp.us-east-2.amazonaws.com/' + pool.ref }
}

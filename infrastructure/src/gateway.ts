import { Stack, aws_apigatewayv2 as api, aws_lambda as lambda } from 'aws-cdk-lib'
import type { identity } from './state.js'

const demo = 'POST /api/v1/demo/dashboard'
const routes = [
  'GET /health', demo, 'GET /api/v1/profile', 'PUT /api/v1/profile',
  'GET /api/v1/activities', 'POST /api/v1/activities',
  'PATCH /api/v1/activities/{activity_id}', 'DELETE /api/v1/activities/{activity_id}',
  'GET /api/v1/dashboard', 'POST /api/v1/recommendations/check-in',
]

export function gateway(stack: Stack, auth: ReturnType<typeof identity>,
                        backend: lambda.CfnFunction, origin: string) {
  const http = new api.CfnApi(stack, 'Api', {
    name: stack.stackName, protocolType: 'HTTP',
    corsConfiguration: {
      allowOrigins: [origin], allowCredentials: false,
      allowHeaders: ['Authorization', 'Content-Type', 'X-State-Version', 'Idempotency-Key'],
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
  })
  const jwt = new api.CfnAuthorizer(stack, 'Jwt', {
    apiId: http.ref, name: 'Personal', authorizerType: 'JWT',
    identitySource: ['$request.header.Authorization'],
    jwtConfiguration: { issuer: auth.issuer, audience: [auth.client.ref] },
  })
  const integration = new api.CfnIntegration(stack, 'Proxy', {
    apiId: http.ref, integrationType: 'AWS_PROXY', integrationUri: backend.attrArn,
    payloadFormatVersion: '2.0',
  })
  const stage = new api.CfnStage(stack, 'Stage', {
    apiId: http.ref, stageName: '$default', autoDeploy: true,
    routeSettings: { [demo]: { ThrottlingRateLimit: 5, ThrottlingBurstLimit: 10 } },
  })
  for (const routeKey of routes) {
    const id = routeKey.replace(/[^a-z0-9]/gi, '')
    const open = routeKey === 'GET /health' || routeKey === demo
    const route = new api.CfnRoute(stack, 'Route' + id, {
      apiId: http.ref, routeKey, target: 'integrations/' + integration.ref,
      authorizationType: open ? 'NONE' : 'JWT', authorizerId: open ? undefined : jwt.ref,
    })
    const permission = new lambda.CfnPermission(stack, 'Invoke' + id, {
      functionName: backend.attrArn, action: 'lambda:InvokeFunction',
      principal: 'apigateway.amazonaws.com', sourceAccount: stack.account,
      sourceArn: stack.formatArn({ service: 'execute-api', resource: http.ref,
        resourceName: '$default/' + routeKey.replace(' ', '').replace('{activity_id}', '*') }),
    })
    route.addResourceDependency(permission)
    stage.addResourceDependency(route)
  }
  return http
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Template } from 'aws-cdk-lib/assertions'
import { validOrigin } from '../dist/origin.js'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const raw = json('cdk.out/VitalRhythm.template.json')
const template = Template.fromJSON(raw)
const resources = raw.Resources
const ref = Ref => ({ Ref })
const arn = name => ({ 'Fn::GetAtt': [name, 'Arn'] })
const join = (...parts) => ({ 'Fn::Join': ['', parts] })
const props = name => resources[name].Properties
const demo = 'POST /api/v1/demo/dashboard'
const api = json('../docs/openapi.json')
const expected = Object.entries(api.paths).flatMap(([path, ops]) =>
  Object.keys(ops).map(method => method.toUpperCase() + ' ' + path))
const issuer = join('https://cognito-idp.us-east-2.amazonaws.com/', ref('Pool'))

test('INFRA-TC03 INFRA-TC04 stable retained tables, no accidental replacement', () => {
  function audit(r) {
    for (const [id, keys] of [['Users',['user_id']],['Activities',['user_id','activity_key']]]) {
      assert.deepEqual(r[id], {
        Type:'AWS::DynamoDB::Table', DeletionPolicy:'Retain', UpdateReplacePolicy:'Retain',
        Properties:{
          BillingMode:'PAY_PER_REQUEST', DeletionProtectionEnabled:true,
          AttributeDefinitions:keys.map(AttributeName => ({AttributeName, AttributeType:'S'})),
          KeySchema:keys.map((AttributeName,i) => ({AttributeName, KeyType:i?'RANGE':'HASH'})),
        },
      })
    }
  }
  template.resourceCountIs('AWS::DynamoDB::Table',2)
  audit(resources)
  const copy = structuredClone(resources)
  copy.Users.UpdateReplacePolicy='Delete'
  assert.throws(()=>audit(copy))
  copy.Other=copy.Users
  delete copy.Users
  assert.throws(()=>audit(copy))
})

test('INFRA-TC05 INFRA-TC15 runtime, verified asset and fixture guard',()=>{
  assert.equal(Object.keys(resources).length,31)
  template.resourceCountIs('AWS::Lambda::Function',1)
  template.resourceCountIs('AWS::Lambda::Url',0)
  assert.deepEqual(props('RuntimeLogs'),{RetentionInDays:7})
  const {Code,...settings}=props('Backend')
  assert.deepEqual(settings,{
    Architectures:['arm64'],Runtime:'python3.13',Handler:'main.handler',MemorySize:512,Timeout:10,
    LoggingConfig:{LogGroup:ref('RuntimeLogs')},Role:arn('RuntimeRole'),
    Environment:{Variables:{USERS_TABLE:ref('Users'),ACTIVITIES_TABLE:ref('Activities'),
      JWT_ISSUER:issuer,JWT_CLIENT_ID:ref('Client')}},
  })
  const archive=readFileSync('cdk.out/asset.'+Code.S3Key)
  assert.equal(createHash('sha256').update(archive).digest('hex'),json('../.scratch/lambda/manifest.json').sha256)
  assert.deepEqual(raw.Rules.NeverDeployFixture.Assertions[0].Assert,{'Fn::Equals':['offline','deployment']})
  assert.deepEqual(Object.keys(raw.Outputs).sort(),
    ['ActivitiesTable','ApiOrigin','FunctionName','HostingOrigin','Issuer','LogGroup','Region','UserPoolClientId','UserPoolId','UsersTable'])
  assert.deepEqual(raw.Outputs.ApiOrigin.Value,{'Fn::GetAtt':['Api','ApiEndpoint']})
})

test('INFRA-TC06 runtime policy is closed and transaction-only for writes',()=>{
  const grant=(Resource,...Action)=>({Effect:'Allow',Resource,Action})
  const tx={Condition:{StringEquals:{'dynamodb:EnclosingOperation':'TransactWriteItems'}}}
  const statements=[
    grant(arn('Users'),'dynamodb:GetItem'),
    {...grant(arn('Users'),'dynamodb:PutItem'),...tx},
    grant(arn('Activities'),'dynamodb:GetItem','dynamodb:Query'),
    {...grant(arn('Activities'),'dynamodb:PutItem','dynamodb:DeleteItem'),...tx},
    grant(join('arn:',ref('AWS::Partition'),':logs:us-east-2:',ref('AWS::AccountId'),':log-group:',
      ref('RuntimeLogs'),':log-stream:*'),'logs:CreateLogStream','logs:PutLogEvents'),
  ]
  function audit(role){
    assert.deepEqual(role,{
      PermissionsBoundary:join('arn:',ref('AWS::Partition'),':iam::',ref('AWS::AccountId'),':policy/VitalRhythmWorkloadBoundary'),
      AssumeRolePolicyDocument:{Version:'2012-10-17',Statement:[{Effect:'Allow',
        Principal:{Service:'lambda.amazonaws.com'},Action:'sts:AssumeRole'}]},
      Policies:[{PolicyName:'RuntimeAccess',PolicyDocument:{Version:'2012-10-17',Statement:statements}}],
    })
  }
  audit(props('RuntimeRole'))
  const unbounded=structuredClone(props('RuntimeRole'))
  delete unbounded.PermissionsBoundary
  assert.throws(()=>audit(unbounded))
  for(const patch of [{Resource:'*'},{Action:['dynamodb:Scan']},{Condition:{}}]){
    const changed=structuredClone(props('RuntimeRole'))
    Object.assign(changed.Policies[0].PolicyDocument.Statement[1],patch)
    assert.throws(()=>audit(changed))
  }
})

test('INFRA-TC07 INFRA-TC08 public SRP client, delivery and explicit validity units',()=>{
  template.resourceCountIs('AWS::Cognito::IdentityPool',0)
  assert.equal(resources.Pool.DeletionPolicy,'Retain')
  assert.equal(resources.Pool.UpdateReplacePolicy,'Retain')
  assert.deepEqual(props('Pool'),{
    UserPoolTier:'LITE',DeletionProtection:'ACTIVE',MfaConfiguration:'OFF',
    UsernameAttributes:['email'],AutoVerifiedAttributes:['email'],
    AdminCreateUserConfig:{AllowAdminCreateUserOnly:false},
    VerificationMessageTemplate:{DefaultEmailOption:'CONFIRM_WITH_CODE'},
    AccountRecoverySetting:{RecoveryMechanisms:[{Name:'verified_email',Priority:1}]},
    Policies:{PasswordPolicy:{MinimumLength:12,RequireLowercase:false,RequireUppercase:false,
      RequireNumbers:false,RequireSymbols:false}},
  })
  assert.deepEqual(props('Client'),{
    UserPoolId:ref('Pool'),GenerateSecret:false,PreventUserExistenceErrors:'ENABLED',
    ExplicitAuthFlows:['ALLOW_USER_SRP_AUTH','ALLOW_REFRESH_TOKEN_AUTH'],EnableTokenRevocation:true,
    RefreshTokenRotation:{Feature:'DISABLED'},AccessTokenValidity:60,IdTokenValidity:60,
    RefreshTokenValidity:7,TokenValidityUnits:{AccessToken:'minutes',IdToken:'minutes',RefreshToken:'days'},
  })
})

test('INFRA-TC09 INFRA-TC10 explicit v2 route inventory, invoke scopes and access-token trust',()=>{
  const routes=Object.values(template.findResources('AWS::ApiGatewayV2::Route')).map(r=>r.Properties)
  const permissions=Object.values(template.findResources('AWS::Lambda::Permission')).map(r=>r.Properties)
  assert.equal(expected.length,10)
  assert.deepEqual(routes.map(r=>r.RouteKey).sort(),expected.sort())
  assert.equal(permissions.length,10)
  assert.deepEqual(props('Jwt'),{Name:'Personal',AuthorizerType:'JWT',ApiId:ref('Api'),
    IdentitySource:['$request.header.Authorization'],JwtConfiguration:{Audience:[ref('Client')],Issuer:issuer}})
  assert.deepEqual(props('Proxy'),{ApiId:ref('Api'),IntegrationType:'AWS_PROXY',
    IntegrationUri:arn('Backend'),PayloadFormatVersion:'2.0'})
  for(const route of routes){
    const key=route.RouteKey
    const open=['GET /health',demo].includes(key)
    assert.deepEqual(route,{ApiId:ref('Api'),RouteKey:key,Target:join('integrations/',ref('Proxy')),
      ...(open?{AuthorizationType:'NONE'}:{AuthorizationType:'JWT',AuthorizerId:ref('Jwt')})})
    const suffix='/$default/'+key.replace(' ','').replace('{activity_id}','*')
    const permission=permissions.find(p=>p.SourceArn['Fn::Join'][1].at(-1)===suffix)
    assert.deepEqual(permission,{Action:'lambda:InvokeFunction',FunctionName:arn('Backend'),
      Principal:'apigateway.amazonaws.com',SourceAccount:ref('AWS::AccountId'),
      SourceArn:join('arn:',ref('AWS::Partition'),':execute-api:us-east-2:',ref('AWS::AccountId'),':',ref('Api'),suffix)})
  }
})

test('INFRA-TC16 proposed execution policy matches the assembly and protects state',()=>{
  const policy=json('../specs/infrastructure/iam/VitalRhythmCfnExecution.json')
  const bounded=json('../specs/infrastructure/iam/VitalRhythmCfnExecution.bounded.json')
  const boundary=json('../specs/infrastructure/iam/VitalRhythmWorkloadBoundary.json')
  const allows=policy.Statement.filter(s=>s.Effect==='Allow')
  const granted=new Set(allows.flatMap(s=>[].concat(s.Action)))
  const services={'AWS::DynamoDB::Table':'dynamodb:CreateTable','AWS::Cognito::UserPool':'cognito-idp:CreateUserPool',
    'AWS::Cognito::UserPoolClient':'cognito-idp:CreateUserPoolClient','AWS::Logs::LogGroup':'logs:CreateLogGroup',
    'AWS::IAM::Role':'iam:CreateRole','AWS::Lambda::Function':'lambda:CreateFunction','AWS::Lambda::Permission':'lambda:AddPermission',
    'AWS::ApiGatewayV2::Api':'apigateway:POST','AWS::ApiGatewayV2::Authorizer':'apigateway:POST',
    'AWS::ApiGatewayV2::Integration':'apigateway:POST','AWS::ApiGatewayV2::Stage':'apigateway:POST','AWS::ApiGatewayV2::Route':'apigateway:POST'}
  for(const type of new Set(Object.values(resources).map(r=>r.Type))) assert.ok(granted.has(services[type]),type)
  for(const s of [...allows,...bounded.Statement,...boundary.Statement])
    assert.ok([].concat(s.Action).every(a=>!a.includes('*')),s.Sid)
  const star=allows.filter(s=>[].concat(s.Resource).includes('*'))
  assert.deepEqual(star.map(s=>s.Sid),['UserPoolCreateHasNoResourceArn','DescribeCallsHaveNoResourceArn'])
  for(const s of star) assert.deepEqual(s.Condition,{StringEquals:{'aws:RequestedRegion':'us-east-2'}})
  const named=allows.flatMap(s=>[].concat(s.Resource)).filter(r=>/:(table|role|function|log-group):/.test(r))
  assert.ok(named.every(r=>/:(table|role|function|log-group):?\/?VitalRhythm-\*/.test(r)),'stack-prefixed names')
  for(const a of ['dynamodb:DeleteTable','cognito-idp:DeleteUserPool','iam:AttachRolePolicy','iam:CreatePolicyVersion'])
    assert.ok(!granted.has(a) && policy.Statement.some(s=>s.Effect==='Deny'&&s.Action.includes(a)),a)
  const pass=allows.find(s=>[].concat(s.Action).includes('iam:PassRole'))
  assert.deepEqual(pass.Condition,{StringEquals:{'iam:PassedToService':'lambda.amazonaws.com'}})
  const guard=bounded.Statement.find(s=>s.Sid==='RuntimeRoleWritesRequireWorkloadBoundary')
  // Only actions whose request context carries iam:PermissionsBoundary (Service Authorization Reference).
  // TagRole and UntagRole lack the key, so a StringEquals guard would always deny them.
  assert.deepEqual(guard.Action,['iam:CreateRole','iam:PutRolePolicy','iam:DeleteRolePolicy',
    'iam:UpdateAssumeRolePolicy','iam:UpdateRole','iam:UpdateRoleDescription','iam:DeleteRole'])
  assert.equal(guard.Condition.StringEquals['iam:PermissionsBoundary'],'arn:aws:iam::<ACCOUNT>:policy/VitalRhythmWorkloadBoundary')
  const open=bounded.Statement.find(s=>s.Sid==='RuntimeRoleLifecycleInlineOnly').Action
  assert.ok(open.every(a=>!guard.Action.includes(a))&&open.includes('iam:TagRole'))
  // Option 2 is implemented: the synthesized role names the same boundary the guard requires.
  assert.equal(props('RuntimeRole').PermissionsBoundary['Fn::Join'][1].at(-1),':policy/VitalRhythmWorkloadBoundary')
  // Runtime permissions stay unchanged: every inline grant lies inside the boundary's actions and resources.
  const inside=new Set(boundary.Statement.flatMap(s=>s.Action))
  const runtime=props('RuntimeRole').Policies[0].PolicyDocument.Statement
  for(const s of runtime) for(const a of [].concat(s.Action)) assert.ok(inside.has(a),a)
  assert.deepEqual(runtime.filter(s=>s.Action.some(a=>a.startsWith('dynamodb:'))).map(s=>s.Resource['Fn::GetAtt'][0]),
    ['Users','Users','Activities','Activities'])
  assert.deepEqual(boundary.Statement.map(s=>s.Resource),['arn:aws:dynamodb:us-east-2:<ACCOUNT>:table/VitalRhythm-*',
    'arn:aws:logs:us-east-2:<ACCOUNT>:log-group:VitalRhythm-*:log-stream:*'])
})

test('INFRA-TC11 INFRA-TC12 explicit CORS and demo throttle only',()=>{
  for(const value of ['*','https://hosting.invalid','http://demo.example.com','https://localhost',
    'https://*.example.com','https://example.com/path','https://example.com/','https://x@example.com'])
    assert.equal(validOrigin(value),false)
  assert.ok(validOrigin('https://preview.example.com'))
  assert.equal(props('Api').ProtocolType,'HTTP')
  assert.deepEqual(props('Api').CorsConfiguration,{
    AllowOrigins:['https://hosting.invalid'],AllowCredentials:false,
    AllowMethods:['GET','POST','PUT','PATCH','DELETE'],
    AllowHeaders:['Authorization','Content-Type','X-State-Version','Idempotency-Key'],
  })
  assert.deepEqual(props('Stage'),{ApiId:ref('Api'),StageName:'$default',AutoDeploy:true,
    RouteSettings:{[demo]:{ThrottlingRateLimit:5,ThrottlingBurstLimit:10}}})
})

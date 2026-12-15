import {test,expect} from '@playwright/test'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

test('F00-TC39 preserve individual regression sources and production boundary',()=>{
  const root=fileURLToPath(new URL('../../../',import.meta.url))
  const git=(...args:string[])=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
  const files=git('ls-tree','-r','--name-only','289b1e6','--','backend/tests','tests/e2e').split('\n')
  expect(files.length).toBeGreaterThan(0)
  // Compare full test bodies, assertions, fixtures and runner configuration including parameterized cases.
  for(const file of files)expect(git('diff','--name-only','289b1e6','--',file),file).toBe('')
  expect(git('diff','--name-only','289b1e6','--','backend','docs/openapi.json')).toBe('')
  // IMP-04 froze infrastructure through d783fef, the last approved pre-implementation checkpoint.
  // INFRA-T01–T08 changes after it are separately authorized and verified by infrastructure/test.
  expect(git('diff','--name-only','289b1e6','d783fef','--','infrastructure')).toBe('')
  expect(git('hash-object','docs/openapi.json')).toBe('909470ef4a1b15b6504c652c89b576739d9569d4')
  const dir=root+'frontend/dist/assets/'
  const scripts=readdirSync(dir).filter(f=>f.endsWith('.js'))
  expect(scripts.length).toBeGreaterThan(0)
  const bundle=scripts.map(f=>readFileSync(dir+f,'utf8')).join('')
  for(const marker of ['testTransport','testAccount','testSession','synthetic-access','personal.invalid',
    'example.invalid','VITE_MOCK','VITE_TEST','playwright','127.0.0.1:4174','BEGIN PRIVATE KEY'])
    expect(bundle.includes(marker),marker).toBe(false)
  expect(/AKIA[A-Z0-9]{16}|Bearer eyJ/.test(bundle)).toBe(false)
  const manifest=JSON.parse(readFileSync(root+'frontend/package.json','utf8'))
  expect(Object.keys(manifest.dependencies).sort()).toEqual(['aws-amplify','lucide-vue-next','vue'])
})

import { readFile, writeFile } from 'node:fs/promises'
import openapiTS, { astToString } from 'openapi-typescript'

const source = new URL('../../docs/openapi.json', import.meta.url)
const api = JSON.parse(await readFile(source,'utf8'))
if (api.info.version !== '0.2.0') throw Error('Contract review required')
const types = astToString(await openapiTS(source))

// Generate only the rules reachable from public replay and personal operations.
const rules = {}
function collect(value) {
  if (Array.isArray(value)) return value.map(collect)
  if (!value || typeof value !== 'object') return value
  if (value.$ref) {
    const name = value.$ref.split('/').pop()
    if (!(name in rules)) rules[name] = collect(api.components.schemas[name])
    return {ref:name}
  }
  return Object.fromEntries(Object.entries(value)
    .filter(([k])=>!['example','examples','description'].includes(k))
    .map(([k,v])=>[k,collect(v)]))
}
for (const name of ['DemoRequest','DemoResult','Error','ProfileInput','Profile','Entry','Page','Mutation','Removed','Dashboard','CheckIn','Acknowledgement']) collect({$ref:'#/components/schemas/'+name})
for (const [file,data] of [['contract.d.ts',types],['rules.json',JSON.stringify(rules,null,2)+'\n']]) {
  const path = new URL('../src/api/'+file,import.meta.url)
  if (!process.argv.includes('--check')) await writeFile(path,data)
  else if (await readFile(path,'utf8') !== data) throw Error('Stale '+file)
}

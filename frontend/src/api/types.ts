import type { components, operations } from './contract'
type Schemas = components['schemas']
type Replay = operations['demoDashboard']
export type DemoRequest = Replay['requestBody']['content']['application/json']
export type DemoResult = Replay['responses'][200]['content']['application/json']
export type Operation = DemoRequest['operations'][number]
export type Scenario = DemoRequest['scenario']
export type Dashboard = Schemas['Dashboard']
export type Timeline = Schemas['Timeline']
export type Day = Schemas['Day']
export type ActivityRecord = Schemas['Record']
export type Entry = Schemas['Entry']
export type CheckIn = Schemas['CheckIn']
export type Question = Schemas['Question']
export type ApiError = Schemas['Error']
export type Locator = Pick<Schemas['DemoRemove'],'activity_id'|'revision'|'original_date'>

export function locator(row:ActivityRecord):Locator {
  return {activity_id:row.activity_id, revision:row.revision, original_date:row.entry.activity_date}
}
export const labels = {
  walk:'Caminata', light_jog:'Trote suave', calisthenics:'Calistenia', tai_chi:'Tai-chi', rest:'Descanso'
} as const
export const efforts = {gentle:'Suave', normal:'Normal', intense:'Intenso'}
export const discomforts = {none:'Ninguna', mild:'Leve', moderate:'Moderada', severe:'Intensa'}

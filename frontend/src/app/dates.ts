// UTC is an isolated Gregorian calendar surrogate, never the visitor's instant.
function calendar(day:string) {
  const [year,month,date] = day.split('-').map(Number)
  const value = new Date(0)
  value.setUTCFullYear(year,month-1,date)
  return value
}
export function validDate(day:string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !day.startsWith('0000') &&
    calendar(day).toISOString().slice(0,10) === day
}
export function offset(day:string, delta:number) {
  const value = calendar(day)
  value.setUTCDate(value.getUTCDate()+delta)
  return value.toISOString().slice(0,10)
}
export function formatDay(day:string, style:'full'|'short'|'weekday'='full') {
  const options:Intl.DateTimeFormatOptions = style==='full' ? {dateStyle:'full'}
    : style==='short' ? {day:'numeric',month:'short'} : {weekday:'short'}
  return calendar(day).toLocaleDateString('es-CO',{...options,timeZone:'UTC'})
}
export function localToday(zone:string,now:Date) {
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
  return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value).join('-')
}

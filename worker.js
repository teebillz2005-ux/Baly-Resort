import { service, menu } from './src/model.ts'

const demoHash = '60e92ce8dce27d40255d30e28e27c6ed954fe47e00c7bf13afb39bc5d4c9372b'
const reply = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
const fail = (error, status = 400) => reply({ error }, status)
const cookie = (id, seconds) => ({ 'Set-Cookie': 'desk=' + id + '; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=' + seconds })
const isText = (v, max) => typeof v === 'string' && v.length <= max
export default {
  fetch(request, env) {
    if (request.method !== 'POST' || request.headers.get('Origin') !== new URL(request.url).origin ||
      request.headers.get('Content-Type') !== 'application/json') return fail('Invalid request', 403)
    return env.DESK.get(env.DESK.idFromName('baly-demo')).fetch(request)
  }
}

export class ResortDesk {
  constructor(ctx, env) {
    this.sql = ctx.storage.sql
    this.env = env
    this.sql.exec('CREATE TABLE IF NOT EXISTS desk (id TEXT PRIMARY KEY, data TEXT)')
    this.sql.exec('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, expires INTEGER)')
  }
  async fetch(request) {
    const action = new URL(request.url).pathname.slice(5)
    const raw = await request.text()
    if (raw.length > 8192) return fail('Request too large', 413)
    let args
    try { args = JSON.parse(raw) } catch { return fail('Invalid data') }
    if (!Array.isArray(args)) return fail('Invalid data')
    const [a,b,c] = args
    const sid = request.headers.get('Cookie')?.match(/(?:^|; *)desk=([a-f0-9-]+)/)?.[1] || ''
    const sql = this.sql
    if (action === 'login') {
      if (!isText(a,128)) return fail('Invalid password',401)
      const hash = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a))
      const expected = this.env.ADMIN_SHA256 || demoHash
      const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2,'0')).join('')
      if (hex !== expected) return fail('Incorrect admin password.',401)
      const token = crypto.randomUUID()
      sql.exec('DELETE FROM sessions WHERE expires <= ? OR id = ?', Date.now(), sid)
      sql.exec('INSERT INTO sessions VALUES (?,?)',token,Date.now()+28800000)
      return reply(true,200,cookie(token,28800))
    }
    if (action === 'logout') {
      sql.exec('DELETE FROM sessions WHERE id = ?',sid)
      return reply(true,200,cookie('',0))
    }
    const staff = sql.exec('SELECT id FROM sessions WHERE id=? AND expires>?',sid,Date.now()).toArray().length > 0
    const db = service(JSON.parse(sql.exec("SELECT data FROM desk WHERE id='state'").toArray()[0]?.data || 'null') ?? undefined)
    const state = db.getState()
    if (action === 'public') return reply({ unavailable:state.unavailable, orders:state.orders.filter(o=>o.id===a || (Array.isArray(b) && b.slice(0,30).includes(o.id))) })
    if (action === 'admin') return staff ? reply(state) : fail('Please sign in.',401)
    let result = true
    try {
      if (action === 'createOrder') {
        if (!isText(a,3) || !/^\d{1,3}$/.test(a) || Number(a)<1 || !['cash','card_demo'].includes(c) ||
          !Array.isArray(b) || !b.length || b.length>menu.length || new Set(b.map(l=>l.id)).size!==b.length ||
          b.some(l=>!menu.some(m=>m.id===l.id)||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>99))
          return fail('Check the table number and quantities.')
        result = db.createOrder(a,b.map(({id,quantity})=>({id,quantity})),c)
      } else if (action === 'requestAssistance') {
        db.requestAssistance(a)
      } else if (action === 'makeReservation') {
        const {name,phone,date,time,guests,area} = a
        if (!isText(name,80)||!isText(phone,30)||!isText(date,10)||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Check booking details.')
        result = db.makeReservation({name,phone,date,time,guests,area})
      } else {
        if (!staff) return fail('Please sign in.',401)
        if (!['checkIn','collectCash','resolveAssistance','setAvailability','updateLine','resetDemo'].includes(action)) return fail('Unknown operation')
        if (action==='updateLine' && !Number.isInteger(b)) return fail('Invalid line')
        db[action](...args)
      }
    } catch (error) { return fail(error instanceof TypeError ? 'Invalid input' : error.message) }
    const next = db.getState()
    // Never evict a waiting ticket to make room for a newer order.
    next.orders = next.orders.filter((order,i)=>i<200 || order.assistanceRequested || order.lines.some(line=>line.status!=='delivered'))
    next.reservations = next.reservations.slice(0,100)
    sql.exec("INSERT OR REPLACE INTO desk VALUES ('state',?)", JSON.stringify(next))
    return reply(result)
  }
}

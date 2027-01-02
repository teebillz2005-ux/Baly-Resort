import { service, menu } from './src/model.ts'

import {operate,staffView,publicEvents,reserveEvent} from './operations.js'
import {clubGuestView,clubBook,clubOrder,clubCall,clubAction} from './src/club.ts'
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),byte=>byte.toString(16).padStart(2,'0')).join('')
const demoHash = '60e92ce8dce27d40255d30e28e27c6ed954fe47e00c7bf13afb39bc5d4c9372b'
const reply = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
const fail = (error, status = 400) => reply({ error }, status)
const cookie = (id, seconds) => ({ 'Set-Cookie': 'desk=' + id + '; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=' + seconds })
const isText = (v, max) => typeof v === 'string' && v.length <= max
export default {
  fetch(request, env) {
    if(request.method==='GET'&&/^\/api\/photo\/[a-f0-9-]{36}$/.test(new URL(request.url).pathname))return env.DESK.get(env.DESK.idFromName('baly-demo')).fetch(request)
    if (request.method !== 'POST' || request.headers.get('Origin') !== new URL(request.url).origin ||
      request.headers.get('Content-Type') !== 'application/json') return fail('Invalid request', 403)
    return env.DESK.get(env.DESK.idFromName('baly-demo')).fetch(request)
  }
}

export class ResortDesk {
  constructor(ctx, env) {
    this.sql = ctx.storage.sql
    this.env = env
    this.sql.exec('CREATE TABLE IF NOT EXISTS photos (path TEXT PRIMARY KEY, data BLOB)')
    this.sql.exec('CREATE TABLE IF NOT EXISTS desk (id TEXT PRIMARY KEY, data TEXT)')
    this.sql.exec('CREATE TABLE IF NOT EXISTS access_codes (station TEXT PRIMARY KEY, hash TEXT)')
    this.sql.exec('CREATE TABLE IF NOT EXISTS staff_sessions (id TEXT PRIMARY KEY, expires INTEGER, station TEXT)')
  }
  async fetch(request) {
    const action = new URL(request.url).pathname.slice(5)
    if(action.startsWith('photo/')&&request.method==='GET'){
      const data=this.sql.exec('SELECT data FROM photos WHERE path=?',new URL(request.url).pathname).toArray()[0]?.data
      return data?new Response(data,{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=86400'}}):fail('Photo not found',404)
    }
    const raw = await request.text()
    if (raw.length > (action==='photo'?360000:8192)) return fail('Request too large', 413)
    let args
    try { args = JSON.parse(raw) } catch { return fail('Invalid data') }
    if (!Array.isArray(args)) return fail('Invalid data')
    const [a,b,c] = args
    const sid = request.headers.get('Cookie')?.match(/(?:^|; *)desk=([a-f0-9-]+)/)?.[1] || ''
    const sql = this.sql
    if (action === 'login') {
      if (!isText(a,128)) return fail('Invalid password',401)
      const hash=await digest(a)
      const station=hash===(this.env.ADMIN_SHA256||demoHash)?'manager':sql.exec('SELECT station FROM access_codes WHERE hash=?',hash).toArray()[0]?.station
      if(!station)return fail('Incorrect staff password.',401)
      const token=crypto.randomUUID()
      sql.exec('DELETE FROM staff_sessions WHERE expires<=? OR id=?',Date.now(),sid)
      sql.exec('INSERT INTO staff_sessions VALUES (?,?,?)',token,Date.now()+28800000,station)
      return reply(true,200,cookie(token,28800))
    }
    if (action === 'logout') {
      sql.exec('DELETE FROM staff_sessions WHERE id = ?',sid)
      return reply(true,200,cookie('',0))
    }
    const staff=sql.exec('SELECT station FROM staff_sessions WHERE id=? AND expires>?',sid,Date.now()).toArray()[0]?.station
    if(action==='photo'){
      if(staff!=='manager')return fail('Manager only',403)
      if(typeof a!=='string'||!/^\/9j\/[A-Za-z0-9+/]+=*$/.test(a))return fail('Invalid image')
      let data
      try{data=Uint8Array.from(atob(a),c=>c.charCodeAt(0))}catch{return fail('Invalid photo')}
      if(data.length>256000||data.at(-2)!==255||data.at(-1)!==217)return fail('Invalid image size or format')
      const path='/api/photo/'+crypto.randomUUID()
      sql.exec('INSERT INTO photos VALUES (?,?)',path,data.buffer)
      return reply(path)
    }
    if(action==='issue'){
      if(staff!=='manager'||!['kitchen','bar','cashier','waiter'].includes(a))return fail('Manager only',403)
      const password=crypto.randomUUID().replaceAll('-','').slice(0,16)
      const hash=await digest(password)
      sql.exec('INSERT OR REPLACE INTO access_codes VALUES (?,?)',a,hash)
      sql.exec('DELETE FROM staff_sessions WHERE station=?',a)
      return reply(password)
    }
    const db = service(JSON.parse(sql.exec("SELECT data FROM desk WHERE id='state'").toArray()[0]?.data || 'null') ?? undefined)
    const state = db.getState()
    state.events??=[{id:'sunset-sessions',title:'Sunset Sessions · Demo',date:'2027-01-09',time:'18:00',venue:'Baly Beach · Enugu',description:'A sample evening of grilled bites, chilled drinks and music by the water. Try the guest list below. This is a demonstration only, not a scheduled event.',capacity:60,price:0,image:'/meals/sunset.webp',revision:1,hidden:false}]
    const catalog=state.catalog??menu
    if (action === 'public') return reply({ catalog,events:publicEvents(state),featured:state.featured,unavailable:state.unavailable, orders:state.orders.filter(o=>o.id===a || (Array.isArray(b) && b.slice(0,30).includes(o.id))) })
    if (action === 'clubPublic') return reply(clubGuestView(state,a))
    if (action === 'admin') return staff ? reply(staffView(state,staff)) : fail('Please sign in.',401)
    let result = true
    try {
      if(action==='clubBook')result=clubBook(state,a)
      else if(action==='clubOrder')result=clubOrder(state,a)
      else if(action==='clubCall')result=clubCall(state,a)
      else if(action==='clubAction'){
        if(!staff)return fail('Please sign in.',401)
        clubAction(state,staff,a,b,c)
      }
      else if(action==='reserveEvent')result=reserveEvent(state,a)
      else if (action === 'createOrder') {
        if (!isText(a,3) || !/^\d{1,3}$/.test(a) || Number(a)<1 || !['cash','card_demo'].includes(c) ||
          !Array.isArray(b) || !b.length || b.length>catalog.length || new Set(b.map(l=>l.id)).size!==b.length ||
          b.some(l=>!catalog.some(m=>m.id===l.id)||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>99))
          return fail('Check the table number and quantities.')
        if(b.some(l=>catalog.find(m=>m.id===l.id).price!==l.unitPrice))return fail('Menu prices changed. Review your basket and submit again.',409)
        result = db.createOrder(a.padStart(3,'0'),b.map(({id,quantity})=>({id,quantity})),c)
      } else if (action === 'requestAssistance') {
        db.requestAssistance(a)
      } else if (action === 'makeReservation') {
        const {name,phone,date,time,guests,area} = a
        if (!isText(name,80)||!isText(phone,30)||!isText(date,10)||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Check booking details.')
        result = db.makeReservation({name,phone,date,time,guests,area})
      } else {
        if (!staff) return fail('Please sign in.',401)
        operate(db,staff,action,args,path=>sql.exec('SELECT path FROM photos WHERE path=?',path).toArray().length>0)
      }
    } catch (error) { return fail(error instanceof TypeError ? 'Invalid input' : error.message) }
    const next = db.getState()
    // Never evict a waiting ticket to make room for a newer order.
    next.orders = next.orders.filter((order,i)=>i<200 || !order.closed)
    next.reservations = next.reservations.filter((r,i)=>i<100||r.eventId)
    sql.exec("INSERT OR REPLACE INTO desk VALUES ('state',?)", JSON.stringify(next))
    return reply(result)
  }
}

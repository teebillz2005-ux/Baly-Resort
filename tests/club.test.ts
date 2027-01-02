import assert from 'node:assert/strict'
import {clubAction,clubBook,clubCall,clubGuestView,clubOrder} from '../src/club.ts'
import {service} from '../src/model.ts'

const desk=service()
const state=desk.getState()
const tomorrow=new Date(Date.now()+86400000).toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})
const sample={name:'Demo Guest',phone:'00000000000',date:tomorrow,table:'V03',guests:6,requestId:crypto.randomUUID()}
const booking=clubBook(state,sample)
assert.equal(clubBook(state,sample).id,booking.id,'Retry must not double book')
assert.throws(()=>clubBook(state,{...sample,requestId:crypto.randomUUID()}),/already been reserved/)
assert.throws(()=>clubBook(state,{...sample,table:'V02',guests:8,requestId:crypto.randomUUID()}),/party size/)
assert.deepEqual(clubGuestView(state,[]).booked,[{date:tomorrow,table:'V03'}])
assert.equal(JSON.stringify(clubGuestView(state,[])).includes(sample.phone),false,'Public availability must not leak contact details')
assert.throws(()=>clubAction(state,'bar','checkIn',booking.id),/Manager/)
clubAction(state,'manager','checkIn',booking.id)
assert.equal(state.club!.bookings[0].status,'arrived')

const order=clubOrder(state,{table:'V03',requestId:crypto.randomUUID(),lines:[{id:'gold-bottle',quantity:1},{id:'mixer',quantity:2}]})
assert.equal(order.total,104000)
assert.equal(clubGuestView(state,[]).orders.length,0,'Other guests cannot browse a table’s orders')
assert.equal(clubGuestView(state,[order.id]).orders[0].reference,order.reference)
assert.throws(()=>clubAction(state,'cashier','progress',order.id),/Staff/)
clubAction(state,'bar','progress',order.id)
clubAction(state,'waiter','progress',order.id)
assert.equal(clubGuestView(state,[order.id]).orders[0].status,'served')

const help=clubCall(state,{table:'V03',requestId:crypto.randomUUID()})
assert.equal(clubCall(state,{table:'V03',requestId:crypto.randomUUID()}).id,help.id,'One open waiter call per table')
clubAction(state,'waiter','resolve',help.id)
assert.equal(clubGuestView(state,[help.id]).requests[0].status,'resolved')
assert.equal(desk.getState().orders.length,0,'Club requests never mix into resort orders')
assert.equal(desk.getState().reservations.length,0,'VIP guests never mix into resort reception')
console.log('PASS: club booking, privacy, QR orders, waiter calls, staff permissions, resort isolation')

const premium={table:'V01',requestId:crypto.randomUUID(),lines:[{id:'louis',quantity:1},{id:'don',quantity:2}]}
const bottles=clubOrder(state,premium)
assert.equal(bottles.total,11800000)
assert.equal(clubOrder(state,premium).id,bottles.id)
const fullCalendar=service().getState()
for(let i=0;i<105;i++){
 const date=new Date(Date.now()+(1+Math.floor(i/5))*86400000).toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})
 clubBook(fullCalendar,{...sample,guests:2,table:'V0'+(1+i%5),date,requestId:crypto.randomUUID()})
}
assert.equal(clubGuestView(fullCalendar,[]).booked.length,105)
assert.throws(()=>clubBook(fullCalendar,{...sample,requestId:crypto.randomUUID()}),/already been reserved/)

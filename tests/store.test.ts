import assert from 'node:assert/strict'

const values = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => values.set(key, value),
} })

const store = await import('../src/store.ts')
store.resetDemo()

const cash = store.createOrder('012', [{ id: 'wings', quantity: 1 }, { id: 'cocktail', quantity: 2 }], 'cash')
assert.equal(cash.total, 22500)
assert.equal(cash.paymentStatus, 'pending_cash')
store.updateLine(cash.id, 0, 'preparing')
assert.equal(store.getState().orders[0].lines[0].status, 'queued', 'Unpaid items never enter preparation')
store.collectCash(cash.id)
store.collectCash(cash.id)
assert.equal(store.getState().orders[0].paymentStatus, 'paid')
assert.equal(store.getState().activity.filter(a => a.message.includes('Cash recorded')).length, 1, 'Cash recording is idempotent')
store.updateLine(cash.id, 0, 'ready')
assert.equal(store.getState().orders[0].lines[0].status, 'queued', 'Cannot skip preparation')
store.updateLine(cash.id, 0, 'preparing')
store.updateLine(cash.id, 0, 'ready')
store.updateLine(cash.id, 0, 'delivered')
assert.equal(store.getState().orders[0].lines[0].status, 'delivered')
store.requestAssistance(cash.id)
store.resolveAssistance(cash.id)
assert.equal(store.getState().orders[0].assistanceRequested, false)
store.setAvailability('wings', false)
assert.throws(() => store.createOrder('012', [{ id: 'wings', quantity: 1 }], 'card_demo'), /sold out/)
store.setAvailability('wings', true)

const day = new Date(Date.now() + 86400000).toLocaleDateString('en-CA')
const booking = store.makeReservation({ name: 'Test Guest', phone: '08000000000', date: day, time: '18:00', guests: 8, area: 'Dining' })
assert.equal(booking.status, 'confirmed')
store.makeReservation({ name: 'Second Guest', phone: '08000000000', date: day, time: '18:00', guests: 8, area: 'Dining' })
assert.throws(() => store.makeReservation({ name: 'Third Guest', phone: '08000000000', date: day, time: '18:00', guests: 5, area: 'Dining' }), /full/)
store.checkIn(booking.id)
assert.equal(store.getState().reservations.find(r => r.id === booking.id)?.status, 'arrived')
assert.ok(values.size > 0, 'State persists to browser storage')
console.log('PASS: payment gate, idempotent cash collection, state transitions, availability, capacity and check-in')

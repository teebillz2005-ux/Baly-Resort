export type Department = 'kitchen' | 'bar'
export type ItemStatus = 'queued' | 'preparing' | 'ready' | 'delivered'
export type PaymentStatus = 'pending_cash' | 'paid'
export type Category = 'All' | 'Small plates' | 'Mains' | 'Drinks' | 'Desserts'

export type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  category: Exclude<Category, 'All'>
  department: Department
  image: string
  tag?: string
}

export type OrderLine = { index?:number; id: string; quantity: number; status: ItemStatus; deliveredAt?: string; unitPrice?: number; note?: string }
export type Station = 'manager'|'kitchen'|'bar'|'cashier'|'waiter'
export type Receipt = {ref:string; table:string; amount:number; tender:number; at:string; by:string}
export type Shift = {at:string; by:string; expected:number; counted:number; reason:string; receipts:Receipt[]}
export type Order = {
  closed?: boolean
  voided?: boolean
  nameTag?: string
  id: string
  reference: string
  table: string
  lines: OrderLine[]
  total: number
  paymentMethod: 'card_demo' | 'cash'
  paymentStatus: PaymentStatus
  createdAt: string
  paidAt?: string
  assistanceRequested?: boolean
}

export type BeachEvent = {
  id:string; title:string; date:string; time:string; venue:string; description:string
  capacity:number; price:number; image:string; revision:number; hidden:boolean; booked?:number; upcoming?:boolean
}
export const eventStart=(e:Pick<BeachEvent,'date'|'time'>)=>Date.parse(e.date+'T'+e.time+':00+01:00')
export type Reservation = {
  eventId?:string
  id: string
  reference: string
  name: string
  phone: string
  date: string
  time: string
  guests: number
  area: string
  status: 'confirmed' | 'arrived'
  createdAt: string
}

export type Activity = { id: string; message: string; at: string }
export type DailyItem = { units: number; cash: number; card: number }
export type DailyReport = { finished: number; items: Record<string,DailyItem> }
export function serviceDay(date = new Date()) {
  return date.toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})
}
export type DemoState = {
  club?: import('./club').ClubState
  station?: Station
  catalog?: MenuItem[]
  events?: BeachEvent[]
  featured?:string
  receipts?: Receipt[]
  shifts?: Shift[]
  assignments?: Record<string,string>
  voids?: {ref:string;reason:string;at:string;by:string}[]
   daily?: Record<string,DailyReport>; orders: Order[]; reservations: Reservation[]; activity: Activity[]; unavailable: string[] }

// Illustrative content only. Replace with the resort's approved menu and imagery.
export const menu: MenuItem[] = [
  { id: 'wings', name: 'House chicken wings', description: 'Flame finished, pepper glaze, cooling dip', price: 9500, category: 'Small plates', department: 'kitchen', tag: 'Popular', image: '/meals/wings.webp' },
  { id: 'prawns', name: 'Spiced prawns', description: 'Garlic butter, citrus, fresh herbs', price: 12500, category: 'Small plates', department: 'kitchen', image: '/meals/prawns.webp' },
  { id: 'suya', name: 'Suya platter', description: 'Grilled skewers, onions, signature spice', price: 11000, category: 'Small plates', department: 'kitchen', image: '/meals/suya.webp' },
  { id: 'fish', name: 'Coastal grilled fish', description: 'Grilled fillet, greens and pepper sauce', price: 18500, category: 'Mains', department: 'kitchen', tag: 'Chef’s pick', image: '/meals/fish.webp' },
  { id: 'rice', name: 'Smoky jollof & chicken', description: 'Party jollof, chargrilled chicken, plantain', price: 14500, category: 'Mains', department: 'kitchen', image: '/meals/rice.webp' },
  { id: 'pasta', name: 'Basil pesto pasta', description: 'Farfalle, basil, parmesan and tomatoes', price: 16500, category: 'Mains', department: 'kitchen', image: '/meals/pasta.webp' },
  { id: 'sunset', name: 'Sunset spritz', description: 'Citrus, tropical fruit, a little sparkle', price: 6500, category: 'Drinks', department: 'bar', tag: 'Signature', image: '/meals/sunset.webp' },
  { id: 'mocktail', name: 'Mango cooler', description: 'Mango, lime, soda', price: 5500, category: 'Drinks', department: 'bar', image: '/meals/mocktail.webp' },
  { id: 'cocktail', name: 'House cocktail', description: 'A bright, refreshing house mix', price: 6500, category: 'Drinks', department: 'bar', image: '/meals/cocktail.webp' },
  { id: 'lemonade', name: 'Lemon iced tea', description: 'Black tea, citrus and ice', price: 4000, category: 'Drinks', department: 'bar', image: '/meals/lemonade.webp' },
  { id: 'cake', name: 'Chocolate indulgence', description: 'Rich chocolate cake, vanilla cream', price: 7000, category: 'Desserts', department: 'kitchen', image: '/meals/cake.webp' },
  { id: 'fruit', name: 'Seasonal fruit bowl', description: 'Fresh cut fruit, a little honey', price: 5000, category: 'Desserts', department: 'kitchen', image: '/meals/fruit.webp' },
  { id: 'burger', name: 'Beach house burger', description: 'Beef patty, cheddar, tomato and house sauce', price: 12500, category: 'Mains', department: 'kitchen', image: '/meals/burger.webp' },
  { id: 'pizza', name: 'Beach club pizza', description: 'Thin crust, mozzarella and peppers', price: 15500, category: 'Mains', department: 'kitchen', image: '/meals/pizza.webp' },
  { id: 'seafood', name: 'Prawn rice skillet', description: 'Pan-fried rice, prawns, herbs and lemon', price: 18000, category: 'Mains', department: 'kitchen', image: '/meals/seafood.webp' },
  { id: 'pancakes', name: 'Berry pancakes', description: 'Fluffy stack, fresh berries and syrup', price: 8500, category: 'Desserts', department: 'kitchen', image: '/meals/pancakes.webp' },
]

export const formatNaira = (value: number) => `₦${value.toLocaleString('en-NG')}`
export const getItem = (id: string) => menu.find(item => item.id === id)
export const orderTotal = (lines: Pick<OrderLine, 'id' | 'quantity'>[]) => lines.reduce((sum, line) => sum + (getItem(line.id)?.price ?? 0) * line.quantity, 0)
export const reservationTimes = ['12:00', '14:00', '16:00', '18:00', '20:00']
export const reservationAreas = ['Dining', 'Lounge']
const stamp = () => new Date().toISOString()
const ref = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
const log = (state: DemoState, message: string) => [{ id: crypto.randomUUID(), message, at: stamp() }, ...state.activity].slice(0, 30)

export const empty = (): DemoState => ({ orders: [], reservations: [], activity: [], unavailable: [] })
export function service(snapshot = empty()) {
  const lookup = (id:string) => (snapshot.catalog ?? menu).find(m=>m.id===id)
  function commit(next: DemoState) { snapshot = next }
  function createOrder(table: string, cart: Pick<OrderLine, 'id' | 'quantity' | 'note'>[], method: Order['paymentMethod']) {
    if (cart.some(line => snapshot.unavailable.includes(line.id))) throw new Error('An item in your basket has sold out. Please remove it before ordering.')
    const lines = cart.filter(line => lookup(line.id) && line.quantity > 0 && !snapshot.unavailable.includes(line.id)).map(line => ({ ...line, unitPrice: lookup(line.id)?.price, status: 'queued' as const }))
    if (!lines.length) throw new Error('Add an available item to continue.')
    const order: Order = {
      id: crypto.randomUUID(), reference: ref('BB'), table, lines, total: lines.reduce((n,l)=>n+l.quantity*l.unitPrice!,0),
      paymentMethod: method, paymentStatus: method === 'cash' ? 'pending_cash' : 'paid',
      createdAt: stamp(), ...(method === 'card_demo' ? { paidAt: stamp() } : {}),
    }
    commit({ ...snapshot, orders: [order, ...snapshot.orders], activity: log(snapshot, `${order.reference} · ${method === 'cash' ? 'Awaiting cashier payment' : 'Demo payment confirmed'} · Table ${table}`) })
    return order
  }

  function collectCash(orderId: string, tender:number, expected:number, by:string) {
    const order = snapshot.orders.find(o => o.id === orderId)
    if (!order || order.voided || order.paymentMethod!=='cash' || order.paymentStatus !== 'pending_cash') throw Error('This ticket is no longer awaiting cash.')
    if (expected!==order.total || !Number.isSafeInteger(tender) || tender<expected || tender>100000000 || !by) throw Error('Check the cash amount and ticket total.')
    if (order.lines.some(l=>snapshot.unavailable.includes(l.id))) throw Error('Sold out. Resolve this order before taking cash.')
    const at=stamp()
    const receipt={ref:order.reference,table:order.table,amount:expected,tender,at,by}
    commit({...snapshot, receipts:[receipt,...snapshot.receipts??[]], orders:snapshot.orders.map(o=>o===order?{...o,paymentStatus:'paid',paidAt:at}:o),activity:log(snapshot,order.reference+' · Cash recorded by '+by)})
  }

  function updateLine(orderId: string, lineIndex: number, status: ItemStatus) {
    const order = snapshot.orders.find(o => o.id === orderId)
    const line = order?.lines[lineIndex]
    if (!order || order.paymentStatus !== 'paid' || !line) return
    const transitions: Record<ItemStatus, ItemStatus | null> = { queued: 'preparing', preparing: 'ready', ready: 'delivered', delivered: null }
    if (transitions[line.status] !== status) return
    const at = stamp()
    const lines = order.lines.map((l, i) => i === lineIndex
      ? {...l, status, ...(status === 'delivered' ? {deliveredAt: at} : {})} : l)
    let daily = snapshot.daily
    if (status === 'delivered') {
      const day = serviceDay(new Date(at))
      const report = daily?.[day] ?? {finished:0, items:{}}
      const row = report.items[line.id] ?? {units:0, cash:0, card:0}
      const tender = order.paymentMethod === 'cash' ? 'cash' : 'card'
      const amount = line.quantity * (line.unitPrice ?? lookup(line.id)!.price)
      const updated = {...row, units:row.units+line.quantity, [tender]:row[tender]+amount}
      daily = {...daily, [day]:{
        items:{...report.items,[line.id]:updated},
        finished:report.finished + Number(lines.every(l=>l.status==='delivered'))
      }}
      for (const old of Object.keys(daily).sort().slice(0,-31)) delete daily[old]
    }
    commit({ ...snapshot, daily, orders:snapshot.orders.map(o=>o.id===orderId ? {...o,lines} : o),
      activity:log(snapshot, `${order.reference} · ${lookup(line.id)?.name} marked ${status}`) })
  }

  function requestAssistance(orderId: string) {
    const order = snapshot.orders.find(o => o.id === orderId)
    if (!order || order.closed || order.voided || order.assistanceRequested) return
    commit({ ...snapshot, orders: snapshot.orders.map(o => o.id === orderId ? { ...o, assistanceRequested: true } : o), activity: log(snapshot, `${order.reference} · Assistance requested at Table ${order.table}`) })
  }

  function resolveAssistance(orderId: string) {
    const order = snapshot.orders.find(o => o.id === orderId)
    if (!order || !order.assistanceRequested) return
    commit({ ...snapshot, orders: snapshot.orders.map(o => o.id === orderId ? { ...o, assistanceRequested: false } : o), activity: log(snapshot, `${order.reference} · Assistance resolved`) })
  }

  function setAvailability(id: string, available: boolean) {
    if (!lookup(id)) return
    const unavailable = available ? snapshot.unavailable.filter(value => value !== id) : [...new Set([...snapshot.unavailable, id])]
    commit({ ...snapshot, unavailable, activity: log(snapshot, `${lookup(id)?.name} marked ${available ? 'available' : 'unavailable'}`) })
  }



  function makeReservation(data: Pick<Reservation, 'name' | 'phone' | 'date' | 'time' | 'guests' | 'area'>) {
    if (!data.name.trim() || !data.phone.trim()) throw new Error('Add your name and phone number.')
    if (!reservationTimes.includes(data.time) || !reservationAreas.includes(data.area) || !Number.isInteger(data.guests) || data.guests < 1 || data.guests > 8) throw new Error('Choose a valid slot and party size.')
    if (data.date < new Date().toLocaleDateString('en-CA')) throw new Error('Choose today or a later date.')
    // Demonstration capacity only; actual availability and service policy require approval.
    const occupied = snapshot.reservations.filter(r => !r.eventId && r.date === data.date && r.time === data.time && r.area === data.area).reduce((sum, r) => sum + r.guests, 0)
    if (occupied + data.guests > 20) throw new Error('This demo time slot is full. Please choose another.')
    const reservation: Reservation = { ...data, name: data.name.trim(), phone: data.phone.trim(), id: crypto.randomUUID(), reference: ref('RSV'), status: 'confirmed', createdAt: stamp() }
    commit({ ...snapshot, reservations: [reservation, ...snapshot.reservations], activity: log(snapshot, `${reservation.reference} · Reservation confirmed for ${reservation.name}`) })
    return reservation
  }

  function checkIn(id: string) {
    const reservation = snapshot.reservations.find(r => r.id === id)
    if (!reservation || reservation.status === 'arrived') return
    commit({ ...snapshot, reservations: snapshot.reservations.map(r => r.id === id ? { ...r, status: 'arrived' } : r), activity: log(snapshot, `${reservation.reference} · Guest checked in`) })
  }

  function resetDemo() { commit({...empty(), catalog:snapshot.catalog, events:snapshot.events, featured:snapshot.featured, shifts:snapshot.shifts, voids:snapshot.voids}) }

  return {getState: () => snapshot, createOrder, collectCash, updateLine, requestAssistance, resolveAssistance, setAvailability, makeReservation, checkIn, resetDemo}
}

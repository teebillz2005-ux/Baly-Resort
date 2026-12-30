import { useSyncExternalStore } from 'react'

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

export type OrderLine = { id: string; quantity: number; status: ItemStatus; note?: string }
export type Order = {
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

export type Reservation = {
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
export type DemoState = { orders: Order[]; reservations: Reservation[]; activity: Activity[]; unavailable: string[] }

// Illustrative content only. Replace with the resort's approved menu and imagery.
export const menu: MenuItem[] = [
  { id: 'wings', name: 'House chicken wings', description: 'Flame finished, pepper glaze, cooling dip', price: 9500, category: 'Small plates', department: 'kitchen', tag: 'Popular', image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=900&q=80' },
  { id: 'prawns', name: 'Spiced prawns', description: 'Garlic butter, citrus, fresh herbs', price: 12500, category: 'Small plates', department: 'kitchen', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=900&q=80' },
  { id: 'suya', name: 'Suya platter', description: 'Grilled skewers, onions, signature spice', price: 11000, category: 'Small plates', department: 'kitchen', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=900&q=80' },
  { id: 'fish', name: 'Coastal grilled fish', description: 'Whole fish, herbed potatoes, pepper sauce', price: 18500, category: 'Mains', department: 'kitchen', tag: 'Chef’s pick', image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=900&q=80' },
  { id: 'rice', name: 'Smoky jollof & chicken', description: 'Party jollof, chargrilled chicken, plantain', price: 14500, category: 'Mains', department: 'kitchen', image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=900&q=80' },
  { id: 'pasta', name: 'Creamy seafood pasta', description: 'Prawns, cream, parmesan, parsley', price: 16500, category: 'Mains', department: 'kitchen', image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=80' },
  { id: 'sunset', name: 'Sunset spritz', description: 'Citrus, tropical fruit, a little sparkle', price: 6500, category: 'Drinks', department: 'bar', tag: 'Signature', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=900&q=80' },
  { id: 'mocktail', name: 'Island cooler', description: 'Pineapple, mint, lime, soda', price: 5500, category: 'Drinks', department: 'bar', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=900&q=80' },
  { id: 'cocktail', name: 'House cocktail', description: 'A bright, refreshing house mix', price: 6500, category: 'Drinks', department: 'bar', image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=900&q=80' },
  { id: 'lemonade', name: 'Fresh lemonade', description: 'Squeezed citrus, served over ice', price: 4000, category: 'Drinks', department: 'bar', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=900&q=80' },
  { id: 'cake', name: 'Chocolate indulgence', description: 'Rich chocolate cake, vanilla cream', price: 7000, category: 'Desserts', department: 'kitchen', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&q=80' },
  { id: 'fruit', name: 'Seasonal fruit bowl', description: 'Fresh cut fruit, a little honey', price: 5000, category: 'Desserts', department: 'kitchen', image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=900&q=80' },
]

const key = 'baly-beach-demo-v1'
const empty = (): DemoState => ({ orders: [], reservations: [], activity: [], unavailable: [] })
function load(): DemoState {
  try {
    const saved = localStorage.getItem(key)
    if (saved) {
      const parsed = JSON.parse(saved) as DemoState
      if (Array.isArray(parsed.orders) && Array.isArray(parsed.reservations) && Array.isArray(parsed.activity) && Array.isArray(parsed.unavailable)) return parsed
    }
  } catch { /* Storage may be blocked; keep the demo usable in memory. */ }
  return empty()
}

let snapshot: DemoState = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(listener => listener())
function commit(next: DemoState) {
  snapshot = next
  try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* In-memory fallback. */ }
  emit()
}
if (typeof window !== 'undefined') window.addEventListener('storage', event => {
  if (event.key === key) { snapshot = load(); emit() }
})
export const getState = () => snapshot
export const useDemo = () => useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener) } }, getState)
export const formatNaira = (value: number) => `₦${value.toLocaleString('en-NG')}`
export const getItem = (id: string) => menu.find(item => item.id === id)
export const orderTotal = (lines: Pick<OrderLine, 'id' | 'quantity'>[]) => lines.reduce((sum, line) => sum + (getItem(line.id)?.price ?? 0) * line.quantity, 0)
const stamp = () => new Date().toISOString()
const ref = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
const log = (state: DemoState, message: string) => [{ id: crypto.randomUUID(), message, at: stamp() }, ...state.activity].slice(0, 30)

export function createOrder(table: string, cart: Pick<OrderLine, 'id' | 'quantity' | 'note'>[], method: Order['paymentMethod']) {
  if (cart.some(line => snapshot.unavailable.includes(line.id))) throw new Error('An item in your basket has sold out. Please remove it before ordering.')
  const lines = cart.filter(line => getItem(line.id) && line.quantity > 0 && !snapshot.unavailable.includes(line.id)).map(line => ({ ...line, status: 'queued' as const }))
  if (!lines.length) throw new Error('Add an available item to continue.')
  const order: Order = {
    id: crypto.randomUUID(), reference: ref('BB'), table, lines, total: orderTotal(lines),
    paymentMethod: method, paymentStatus: method === 'cash' ? 'pending_cash' : 'paid',
    createdAt: stamp(), ...(method === 'card_demo' ? { paidAt: stamp() } : {}),
  }
  commit({ ...snapshot, orders: [order, ...snapshot.orders], activity: log(snapshot, `${order.reference} · ${method === 'cash' ? 'Awaiting cashier payment' : 'Demo payment confirmed'} · Table ${table}`) })
  return order
}

export function collectCash(orderId: string) {
  const order = snapshot.orders.find(o => o.id === orderId)
  if (!order || order.paymentStatus !== 'pending_cash') return
  commit({ ...snapshot, orders: snapshot.orders.map(o => o.id === orderId ? { ...o, paymentStatus: 'paid', paidAt: stamp() } : o), activity: log(snapshot, `${order.reference} · Cash recorded by demo cashier`) })
}

export function updateLine(orderId: string, lineIndex: number, status: ItemStatus) {
  const order = snapshot.orders.find(o => o.id === orderId)
  const line = order?.lines[lineIndex]
  if (!order || order.paymentStatus !== 'paid' || !line) return
  const transitions: Record<ItemStatus, ItemStatus | null> = { queued: 'preparing', preparing: 'ready', ready: 'delivered', delivered: null }
  if (transitions[line.status] !== status) return
  commit({ ...snapshot, orders: snapshot.orders.map(o => o.id === orderId ? { ...o, lines: o.lines.map((l, i) => i === lineIndex ? { ...l, status } : l) } : o), activity: log(snapshot, `${order.reference} · ${getItem(line.id)?.name} marked ${status}`) })
}

export function requestAssistance(orderId: string) {
  const order = snapshot.orders.find(o => o.id === orderId)
  if (!order || order.assistanceRequested) return
  commit({ ...snapshot, orders: snapshot.orders.map(o => o.id === orderId ? { ...o, assistanceRequested: true } : o), activity: log(snapshot, `${order.reference} · Assistance requested at Table ${order.table}`) })
}

export function resolveAssistance(orderId: string) {
  const order = snapshot.orders.find(o => o.id === orderId)
  if (!order || !order.assistanceRequested) return
  commit({ ...snapshot, orders: snapshot.orders.map(o => o.id === orderId ? { ...o, assistanceRequested: false } : o), activity: log(snapshot, `${order.reference} · Assistance resolved`) })
}

export function setAvailability(id: string, available: boolean) {
  if (!getItem(id)) return
  const unavailable = available ? snapshot.unavailable.filter(value => value !== id) : [...new Set([...snapshot.unavailable, id])]
  commit({ ...snapshot, unavailable, activity: log(snapshot, `${getItem(id)?.name} marked ${available ? 'available' : 'unavailable'}`) })
}

export const reservationTimes = ['12:00', '14:00', '16:00', '18:00', '20:00']
export const reservationAreas = ['Dining', 'Lounge']
export function makeReservation(data: Pick<Reservation, 'name' | 'phone' | 'date' | 'time' | 'guests' | 'area'>) {
  if (!data.name.trim() || !data.phone.trim()) throw new Error('Add your name and phone number.')
  if (!reservationTimes.includes(data.time) || !reservationAreas.includes(data.area) || !Number.isInteger(data.guests) || data.guests < 1 || data.guests > 8) throw new Error('Choose a valid slot and party size.')
  if (data.date < new Date().toLocaleDateString('en-CA')) throw new Error('Choose today or a later date.')
  // Demonstration capacity only; actual availability and service policy require approval.
  const occupied = snapshot.reservations.filter(r => r.date === data.date && r.time === data.time && r.area === data.area).reduce((sum, r) => sum + r.guests, 0)
  if (occupied + data.guests > 20) throw new Error('This demo time slot is full. Please choose another.')
  const reservation: Reservation = { ...data, name: data.name.trim(), phone: data.phone.trim(), id: crypto.randomUUID(), reference: ref('RSV'), status: 'confirmed', createdAt: stamp() }
  commit({ ...snapshot, reservations: [reservation, ...snapshot.reservations], activity: log(snapshot, `${reservation.reference} · Reservation confirmed for ${reservation.name}`) })
  return reservation
}

export function checkIn(id: string) {
  const reservation = snapshot.reservations.find(r => r.id === id)
  if (!reservation || reservation.status === 'arrived') return
  commit({ ...snapshot, reservations: snapshot.reservations.map(r => r.id === id ? { ...r, status: 'arrived' } : r), activity: log(snapshot, `${reservation.reference} · Guest checked in`) })
}

export function resetDemo() { commit(empty()) }

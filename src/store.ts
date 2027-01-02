import { useSyncExternalStore } from 'react'
import { empty,menu as baseMenu } from './model'
import type { DemoState, Order, OrderLine, Reservation, ItemStatus } from './model'
export * from './model'

export let menu=baseMenu
export const getItem=(id:string)=>menu.find(item=>item.id===id)
export const orderTotal=(lines:Pick<OrderLine,'id'|'quantity'>[])=>lines.reduce((n,l)=>n+(getItem(l.id)?.price??0)*l.quantity,0)
let snapshot = empty()
let sequence = 0
const listeners = new Set<() => void>()
function publish(next: DemoState) {
  menu=next.catalog??menu
  snapshot = next
  listeners.forEach(fn => fn())
}
export const useDemo = () => useSyncExternalStore(listener => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}, () => snapshot)

async function api<T>(action: string, ...args: unknown[]): Promise<T> {
  const response = await fetch('/api/' + action, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(args),
    signal: AbortSignal.timeout(10000)
  })
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw Error('Order service offline. Please try again.')
  const data = await response.json()
  if (!response.ok) throw Error(data.error || 'Please try again.')
  return data
}

export const login = (password: string) => api('login', password)
export async function logout() {
  await api('logout')
  clearDesk()
  location.assign('/')
}
export function clearDesk() { sequence++; publish(empty()) }
// Hold only the guest's own unpredictable tracking IDs, never a public table lookup.
let visits: string[] = []
try { visits = JSON.parse(sessionStorage.getItem('baly-visit') || '[]') } catch { /* private mode */ }
function remember(id: string) {
  visits = [id,...visits.filter(previous=>previous!==id)].slice(0,30)
  try { sessionStorage.setItem('baly-visit',JSON.stringify(visits)) } catch { /* memory only */ }
}
export async function refresh(path: string) {
  const id = ++sequence
  const admin = ['/admin','/staff','/qr-stands'].includes(path)
  const tracking = path.startsWith('/order/') ? path.split('/')[2] : null
  const data = admin ? await api<DemoState>('admin') : await api<Partial<DemoState>>('public',tracking,visits)
  if (tracking && data.orders?.some(o=>o.id===tracking) && !visits.includes(tracking)) remember(tracking)
  if (sequence === id) publish({...empty(), ...data})
}
export async function createOrder(table: string, cart: Pick<OrderLine,'id'|'quantity'>[], method: Order['paymentMethod']) {
  const order = await api<Order>('createOrder', table, cart.map(l=>({...l,unitPrice:getItem(l.id)?.price})), method)
  remember(order.id)
  sequence++
  publish({...empty(), orders:[order]})
  return order
}
export const makeReservation = (data: Pick<Reservation,'name'|'phone'|'date'|'time'|'guests'|'area'>) => api<Reservation>('makeReservation',data)
async function change(action: string, ...args: unknown[]) {
  try { await api(action,...args); await refresh(location.pathname) }
  catch (e) { window.alert(e instanceof Error ? e.message : 'Please retry.') }
}
export const checkIn = (id:string) => change('checkIn',id)
export async function submit(action:string,...args:unknown[]){
  const result=await api<string|boolean>(action,...args)
  await refresh(location.pathname)
  return result
}
export const requestAssistance = (id:string) => change('requestAssistance',id)
export const resolveAssistance = (id:string) => change('resolveAssistance',id)
export const setAvailability = (id:string, available:boolean) => change('setAvailability',id,available)
export const updateLine = (id:string, index:number, status:ItemStatus) => change('updateLine',id,index,status)
export const resetDemo = () => change('resetDemo')

export const sendPhoto=(data:string)=>api<string>('photo',data)
export const reserveEvent=(data:object)=>api<string>('reserveEvent',data)
export const getClubPublic=(ids:string[]=[])=>api<import('./club').ClubGuestSnapshot>('clubPublic',ids)
export const bookClub=(data:object)=>api<import('./club').ClubBooking>('clubBook',data)
export const orderClub=(data:object)=>api<import('./club').ClubOrder>('clubOrder',data)
export const callClub=(data:object)=>api<import('./club').ClubRequest>('clubCall',data)

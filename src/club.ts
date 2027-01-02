// Mystery is an illustrative nightclub demo. Its prices, tables and nights need venue approval.
export const clubTables = [
  {id:'V01',minimum:250000,name:'The Front Row',seats:6,zone:'Main floor'},
  {id:'V02',minimum:500000,name:'The Velvet',seats:6,zone:'VIP lounge'},
  {id:'V03',minimum:850000,name:'The Spotlight',seats:8,zone:'VIP lounge'},
  {id:'V04',minimum:750000,name:'The Hideaway',seats:5,zone:'Private corner'},
  {id:'V05',minimum:1200000,name:'The Gallery',seats:8,zone:'Upper floor'},
] as const

export const clubMenu = [
  {id:'ace-gold',name:'Armand de Brignac Gold',kind:'Champagne',description:'Brut Gold · 75 cl',price:1850000,image:'/drinks/champagne.jpg'},
  {id:'dom',name:'Dom Pérignon',kind:'Champagne',description:'Vintage brut · 75 cl',price:1250000,image:'/drinks/champagne.jpg'},
  {id:'moet',name:'Moët & Chandon Rosé',kind:'Champagne',description:'Rosé Impérial · 75 cl',price:390000,image:'/drinks/champagne.jpg'},
  {id:'cristal',name:'Louis Roederer Cristal',kind:'Champagne',description:'Vintage brut · 75 cl',price:1650000,image:'/drinks/champagne.jpg'},
  {id:'louis',name:'Rémy Martin Louis XIII',kind:'Cognac',description:'Grande Champagne · 70 cl',price:9500000,image:'/drinks/cognac.jpg'},
  {id:'hxo',name:'Hennessy X.O',kind:'Cognac',description:'Extra old · 70 cl',price:950000,image:'/drinks/cognac.jpg'},
  {id:'hvsop',name:'Hennessy V.S.O.P',kind:'Cognac',description:'Privilège · 70 cl',price:290000,image:'/drinks/cognac.jpg'},
  {id:'clase',name:'Clase Azul Reposado',kind:'Tequila',description:'Blue agave · 75 cl',price:1250000,image:'/drinks/tequila.jpg'},
  {id:'don',name:'Don Julio 1942',kind:'Tequila',description:'Añejo · 75 cl',price:1150000,image:'/drinks/tequila.jpg'},
  {id:'patron',name:'Patrón Silver',kind:'Tequila',description:'Blanco · 75 cl',price:320000,image:'/drinks/tequila.jpg'},
  {id:'blue',name:'Johnnie Walker Blue Label',kind:'Whisky',description:'Blended Scotch · 70 cl',price:980000,image:'/drinks/whisky.jpg'},
  {id:'mac',name:'The Macallan 18',kind:'Whisky',description:'Sherry Oak · 70 cl',price:1450000,image:'/drinks/whisky.jpg'},
  {id:'gold-bottle',name:'Golden hour bottle',kind:'House',description:'House selection · 75 cl',price:95000,image:'/drinks/champagne.jpg'},
  {id:'rose-bottle',name:'Rosé for the table',kind:'House',description:'Chilled rosé · 75 cl',price:78000,image:'/drinks/champagne.jpg'},
  {id:'signature-pour',name:'Mystery signature pour',kind:'Cocktails',description:'A showstopping house mix',price:8500,image:'/meals/mocktail.webp'},
  {id:'midnight-mix',name:'Midnight mix',kind:'Cocktails',description:'Citrus, spice, something unexpected',price:7000,image:'/meals/cocktail.webp'},
  {id:'mixer',name:'Mixers & chasers',kind:'Extras',description:'Keep the night moving',price:4500,image:'/meals/lemonade.webp'},
  {id:'water',name:'Still water',kind:'Extras',description:'Chilled for the table',price:2500,image:'/meals/lemonade.webp'},
] as const

export type ClubBooking = {id:string;requestId:string;reference:string;table:string;date:string;name:string;phone:string;guests:number;status:'confirmed'|'arrived';createdAt:string}
export type ClubOrder = {id:string;requestId:string;reference:string;table:string;lines:{id:string;quantity:number;unitPrice:number}[];total:number;status:'new'|'preparing'|'served';createdAt:string}
export type ClubRequest = {id:string;requestId:string;table:string;status:'open'|'resolved';createdAt:string}
export type ClubState = {bookings:ClubBooking[];orders:ClubOrder[];requests:ClubRequest[]}
export type ClubGuestSnapshot = {booked:{table:string;date:string}[];orders:ClubOrder[];requests:ClubRequest[]}
export type ClubHost = {club?:ClubState;activity:{id:string;message:string;at:string}[]}

const idPattern=/^[0-9a-f-]{36}$/i
const day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})
const code=(prefix:string)=>`${prefix}-${crypto.randomUUID().slice(0,8).toUpperCase()}`
const at=()=>new Date().toISOString()
const log=(s:ClubHost,message:string)=>{s.activity=[{id:crypto.randomUUID(),message,at:at()},...s.activity].slice(0,30)}
export const clubOf=(s:ClubHost):ClubState=>s.club??={bookings:[],orders:[],requests:[]}
export const clubGuestView=(s:ClubHost,ids:unknown)=>{
  const club=clubOf(s)
  const own=Array.isArray(ids)?ids.filter((id):id is string=>typeof id==='string'&&idPattern.test(id)).slice(0,30):[]
  return {booked:club.bookings.filter(b=>b.date>=day()).map(b=>({date:b.date,table:b.table})),orders:club.orders.filter(o=>own.includes(o.id)),requests:club.requests.filter(r=>own.includes(r.id))}
}

export function clubBook(s:ClubHost,data:Partial<ClubBooking>){
  const club=clubOf(s)
  if(!idPattern.test(data.requestId??''))throw Error('Refresh and try the booking again.')
  const prior=club.bookings.find(b=>b.requestId===data.requestId)
  if(prior)return prior
  const table=clubTables.find(t=>t.id===data.table)
  const date=data.date??''
  if(!table||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<day()||date>new Date(Date.now()+90*86400000).toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})||
    new Date(`${date}T12:00:00+01:00`).toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})!==date)throw Error('Choose an available table and date.')
  if(typeof data.name!=='string'||!data.name.trim()||data.name.length>80||typeof data.phone!=='string'||!data.phone.trim()||data.phone.length>30||
    !Number.isInteger(data.guests)||Number(data.guests)<1||Number(data.guests)>table.seats)throw Error('Check your name, phone and party size.')
  if(club.bookings.some(b=>b.table===table.id&&b.date===date))throw Error('That table has already been reserved for this night.')
  const booking:ClubBooking={id:crypto.randomUUID(),requestId:data.requestId!,reference:code('VIP'),table:table.id,date,name:data.name.trim(),phone:data.phone.trim(),guests:data.guests!,status:'confirmed',createdAt:at()}
  club.bookings.unshift(booking);club.bookings=club.bookings.filter((b,i)=>i<100||b.date>=day())
  log(s,`Mystery · ${booking.reference} booked ${booking.table}`)
  return booking
}

export function clubOrder(s:ClubHost,data:{requestId:string;table:string;lines:{id:string;quantity:number}[]}){
  const club=clubOf(s)
  if(!idPattern.test(data?.requestId??''))throw Error('Refresh and try the order again.')
  const prior=club.orders.find(o=>o.requestId===data.requestId)
  if(prior)return prior
  if(!clubTables.some(t=>t.id===data.table)||!Array.isArray(data.lines)||!data.lines.length||data.lines.length>clubMenu.length||
    new Set(data.lines.map(l=>l.id)).size!==data.lines.length||data.lines.some(l=>!clubMenu.some(m=>m.id===l.id)||!Number.isInteger(l.quantity)||l.quantity<1||l.quantity>12))throw Error('Check the table and items in your request.')
  const lines=data.lines.map(l=>({id:l.id,quantity:l.quantity,unitPrice:clubMenu.find(m=>m.id===l.id)!.price}))
  const order:ClubOrder={id:crypto.randomUUID(),requestId:data.requestId,reference:code('MYS'),table:data.table,lines,total:lines.reduce((n,l)=>n+l.quantity*l.unitPrice,0),status:'new',createdAt:at()}
  club.orders.unshift(order);club.orders=club.orders.filter((o,i)=>i<200||o.status!=='served')
  log(s,`Mystery · ${order.reference} · Table ${order.table} requested service`)
  return order
}

export function clubCall(s:ClubHost,data:{requestId:string;table:string}){
  const club=clubOf(s)
  if(!idPattern.test(data?.requestId??'')||!clubTables.some(t=>t.id===data.table))throw Error('Check your table code and try again.')
  const prior=club.requests.find(r=>r.requestId===data.requestId||r.table===data.table&&r.status==='open')
  if(prior)return prior
  const request:ClubRequest={id:crypto.randomUUID(),requestId:data.requestId,table:data.table,status:'open',createdAt:at()}
  club.requests.unshift(request);club.requests=club.requests.slice(0,100)
  log(s,`Mystery · Table ${request.table} called a waiter`)
  return request
}

export function clubAction(s:ClubHost,station:string,action:string,id:string){
  const club=clubOf(s)
  if(action==='checkIn'){
    if(station!=='manager')throw Error('Manager access required.')
    const booking=club.bookings.find(b=>b.id===id)
    if(!booking)throw Error('Booking not found.')
    if(booking.status==='confirmed'){booking.status='arrived';log(s,`Mystery · ${booking.reference} checked in`)}
  }else if(action==='progress'){
    if(!['manager','bar','waiter'].includes(station))throw Error('Staff access required.')
    const order=club.orders.find(o=>o.id===id)
    if(!order||order.status==='served')throw Error('Order is already served or no longer available.')
    order.status=order.status==='new'?'preparing':'served'
    log(s,`Mystery · ${order.reference} marked ${order.status}`)
  }else if(action==='resolve'){
    if(!['manager','waiter'].includes(station))throw Error('Floor staff access required.')
    const request=club.requests.find(r=>r.id===id)
    if(!request)throw Error('Request not found.')
    if(request.status==='open'){request.status='resolved';log(s,`Mystery · Table ${request.table} helped`)}
  }else throw Error('Unknown club action.')
}

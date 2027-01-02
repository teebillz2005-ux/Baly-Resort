import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Bell,CalendarDays,Check,CheckCircle2,Minus,Plus,Printer,ScanLine,Ticket,Wine} from 'lucide-react'
import {QRCodeSVG} from 'qrcode.react'
import {clubMenu,clubTables} from './club'
import type {ClubBooking,ClubGuestSnapshot,ClubOrder,ClubRequest} from './club'
import {bookClub,callClub,formatNaira,getClubPublic,orderClub,submit,useDemo} from './store'
import './Club.css'

type Navigate=(path:string)=>void
const tonight=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})
const dateName=(date:string)=>new Date(`${date}T12:00:00+01:00`).toLocaleDateString('en-NG',{timeZone:'Africa/Lagos',weekday:'long',month:'long',day:'numeric'})
const clubPhoto = '/clubPhoto.jpg'
const savedIds=(table:string)=>{try{return JSON.parse(sessionStorage.getItem('mystery-'+table)??'[]') as string[]}catch{return []}}
const remember=(table:string,id:string)=>{try{sessionStorage.setItem('mystery-'+table,JSON.stringify([id,...savedIds(table)].slice(0,30)))}catch{/* Private mode */}}
export function MysteryMark(){return <span className="mystery-mark"><span>MYSTERY<small>BY BALY · ENUGU</small></span></span>}

function ClubFilm() {
 const ref = useRef<HTMLVideoElement>(null)
 useEffect(() => {
   const video = ref.current!
   const phone = matchMedia('(max-width: 767px), (orientation: portrait) and (max-width: 1024px)')
   const reduced = matchMedia('(prefers-reduced-motion: reduce)')
   let visible = false
   const sync = () => {
     if (!visible || reduced.matches || document.hidden) {
       video.pause()
       return
     }
     const source = phone.matches ? '/mystery-phone.webm' : '/mystery-desktop.webm'
     if (video.getAttribute('src') !== source) video.src = source
     // Autoplay can be blocked in low power mode. Keep the photo underneath.
     video.play().catch(() => {})
   }
   const observer = new IntersectionObserver(([entry]) => {
     visible = entry.isIntersecting
     sync()
   })
   observer.observe(video.parentElement!)
   phone.addEventListener('change', sync)
   reduced.addEventListener('change', sync)
   document.addEventListener('visibilitychange', sync)
   return () => {
     observer.disconnect()
     phone.removeEventListener('change', sync)
     reduced.removeEventListener('change', sync)
     document.removeEventListener('visibilitychange', sync)
     video.pause()
   }
 }, [])
 return <div className="club-film" aria-hidden="true" style={{backgroundImage:`url(${clubPhoto})`}}>
   <video ref={ref} muted loop playsInline preload="none" />
 </div>
}

export function NightBridge({navigate}:{navigate:Navigate}){
 const stage = useRef<HTMLElement>(null)
 useEffect(()=>{
   const node = stage.current!
   const update = ()=>{
     const {top,height} = node.getBoundingClientRect()
     const progress = Math.min(1,Math.max(0,-top/Math.max(1,height-innerHeight)))
     node.style.setProperty('--night',String(progress))
   }
   update()
   window.addEventListener('scroll',update,{passive:true})
   window.addEventListener('resize',update)
   return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
 },[])
 return <section ref={stage} className="dusk">
   <div className="horizon">
     <ClubFilm/>
     <div className="orbit" aria-hidden="true"/>
     <span>ENUGU &nbsp; / &nbsp; AFTER DARK</span>
     <h2>Mystery Club</h2>
     <div className="night-actions">
       <button className="night-primary" onClick={()=>navigate('/mystery')}>Enter Mystery <ArrowUpRight size={18}/></button>
       <button className="night-text" onClick={()=>navigate('/mystery/qr')}>Club QR codes <ScanLine size={18}/></button>
     </div>
   </div>
 </section>
}

export function ClubLanding({navigate}:{navigate:Navigate}){
 return <div className="club-page"><section className="club-hero"><ClubFilm/><div className="container club-hero-body"><span className="club-label">BALY PRESENTS / CONCEPT DEMO</span><h1>Mystery Club</h1><p>Reserve a VIP table or scan your table code for bottle service.</p><div className="club-actions"><button className="night-primary" onClick={()=>navigate('/mystery/book')}>Reserve a VIP table <ArrowUpRight size={19}/></button><button className="night-text" onClick={()=>navigate('/mystery/table/V03')}>Experience table service <ArrowRight size={18}/></button></div><span className="club-scroll">EXPLORE THE NIGHT <ArrowDown size={15}/></span></div><div className="club-hero-index">01 &nbsp;/&nbsp; THE EXPERIENCE</div></section>
 <section className="club-intro container"><div><span className="club-label">AFTER HOURS AT BALY</span><h2>The night looks<br/><i>different from here.</i></h2></div><p>Mystery has its own pulse. Browse a sample VIP experience, reserve a table for a night, and see how the club’s QR service would work from your phone. Everything here is an illustrative demo.</p></section>
 <section className="club-triptych container"><button onClick={()=>navigate('/mystery/book')}><span>01 / MAKE A PLAN</span><CalendarDays size={33}/><strong>Own the night.</strong><p>Choose a date, pick a sample VIP table and save a demo reservation.</p><ArrowUpRight size={20}/></button><button onClick={()=>navigate('/mystery/table/V03')}><span>02 / ON YOUR PHONE</span><ScanLine size={33}/><strong>Scan. Select. Sip.</strong><p>Explore a sample bottle menu and send a service request from Table V03.</p><ArrowUpRight size={20}/></button><button onClick={()=>navigate('/mystery/qr')}><span>03 / BEHIND THE SCENES</span><Ticket size={33}/><strong>Every table counts.</strong><p>Print five working demo codes and see the requests reach staff.</p><ArrowUpRight size={20}/></button></section>
 <section className="club-late-night"><div className="container"><span className="club-label">THE TABLE IS YOURS</span><h2>The night is calling.<br/><i>Pick up.</i></h2><button className="night-primary" onClick={()=>navigate('/mystery/book')}>Find a table <ArrowRight size={19}/></button><p>Sample tables, menu and pricing. No actual Baly reservation or payment is made.</p></div></section></div>
}

export function ClubBookingPage({navigate}:{navigate:Navigate}){
 const [date,setDate]=useState(tonight)
 const [table,setTable]=useState('V03')
 const [guests,setGuests]=useState(2)
 const [name,setName]=useState('')
 const [phone,setPhone]=useState('')
 const [data,setData]=useState<ClubGuestSnapshot|null>(null)
 const [confirmation,setConfirmation]=useState<ClubBooking|null>(null)
 const [error,setError]=useState('')
 const [sending,setSending]=useState(false)
 const requestId=useRef(crypto.randomUUID())
 useEffect(()=>{let active=true;getClubPublic().then(next=>{if(active)setData(next)}).catch(()=>{if(active)setError('Could not load availability. Try again.')});return()=>{active=false}},[])
 const selected=clubTables.find(t=>t.id===table)!
 const busy=(id:string)=>data?.booked.some(b=>b.table===id&&b.date===date)
 async function reserve(event:React.FormEvent){event.preventDefault();if(sending)return;setSending(true);setError('');try{setConfirmation(await bookClub({requestId:requestId.current,date,table,guests,name,phone}));window.scrollTo(0,0)}catch(e){setError(e instanceof Error?e.message:'Please try again.');getClubPublic().then(setData).catch(()=>{})}finally{setSending(false)}}
 return <div className="club-page club-subpage"><div className="club-subhead container"><button onClick={()=>navigate('/mystery')}><ArrowLeft size={16}/> Back to Mystery</button><span>VIP RESERVATIONS / DEMO</span></div><div className="container club-booking-layout">{confirmation?<div className="club-confirmation"><span className="club-glow-icon"><Check size={32}/></span><span className="club-label">YOUR NIGHT IS SET · DEMO</span><h1>See you after <i>dark.</i></h1><p>Sample booking saved. Show this reference in the demo staff screen to see how check-in works.</p><div className="club-confirm-details"><div><small>YOUR REFERENCE</small><strong>{confirmation.reference}</strong></div><div><small>YOUR TABLE</small><strong>{confirmation.table} · {clubTables.find(t=>t.id===confirmation.table)?.name}</strong></div><div><small>YOUR NIGHT</small><strong>{dateName(confirmation.date)} · {confirmation.guests} guests</strong></div></div><button className="night-primary" onClick={()=>navigate('/mystery/table/'+confirmation.table)}>Try this table’s QR <ScanLine size={17}/></button><p className="club-note">No real table was booked at Mystery. Use fictional contact details in this concept demo.</p></div>:<><div><span className="club-label">01 / RESERVE YOUR SPACE</span><h1>Find your place<br/>in the <i>night.</i></h1><p className="club-lead">Five sample VIP tables. Choose a night and see the booking flow for yourself.</p><label className="club-field club-date">YOUR NIGHT<input type="date" min={tonight()} value={date} onChange={e=>setDate(e.target.value)}/></label><div className="club-table-grid">{clubTables.map(t=><button key={t.id} type="button" disabled={!!busy(t.id)} className={table===t.id?'is-selected':''} onClick={()=>{setTable(t.id);setGuests(n=>Math.min(n,t.seats))}}><span>{t.id} <span className="table-availability">{busy(t.id)?'RESERVED':'AVAILABLE'}</span></span><strong>{t.name}</strong><small>{t.zone} · Up to {t.seats} guests</small></button>)}</div></div><form onSubmit={reserve} className="club-book-panel"><div className="club-panel-head"><span>YOUR NIGHT AT A GLANCE</span></div><div className="club-selection"><span>VIP</span><div><small>VIP TABLE {selected.id}</small><strong>{selected.name}</strong><span>{dateName(date)} · {selected.zone}</span></div></div><label className="club-field">NUMBER OF GUESTS<select value={guests} onChange={e=>setGuests(Number(e.target.value))}>{Array.from({length:selected.seats},(_,i)=><option key={i+1} value={i+1}>{i+1} {i?'guests':'guest'}</option>)}</select></label><label className="club-field">YOUR NAME<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Use a fictional name"/></label><label className="club-field">PHONE NUMBER<input required maxLength={30} type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Use a fictional number"/></label>{error&&<p role="alert" className="club-error">{error}</p>}<button className="night-primary" disabled={sending||!data||!!busy(table)}>{sending?'Saving…':'Confirm demo reservation'} <ArrowRight size={17}/></button><p className="club-note">Tables and availability are illustrative. No deposit or payment is collected. This is not a booking with Baly.</p></form></>}</div></div>
}

export function ClubTablePage({navigate,table}:{navigate:Navigate;table:string}){
 const selected=clubTables.find(t=>t.id===table)
 const [cart,setCart]=useState<Record<string,number>>({})
 const [receipt,setReceipt]=useState<ClubOrder|null>(null)
 const [help,setHelp]=useState<ClubRequest|null>(null)
 const [snapshot,setSnapshot]=useState<ClubGuestSnapshot|null>(null)
 const [error,setError]=useState('')
 const [sending,setSending]=useState(false)
 const [tab,setTab]=useState('All')
 const orderRequestId=useRef(crypto.randomUUID())
 useEffect(()=>{let active=true;let timer=0;async function sync(){try{const next=await getClubPublic(savedIds(table));if(active){setSnapshot(next);setReceipt(prev=>next.orders.find(o=>o.id===prev?.id)??prev);setHelp(prev=>next.requests.find(r=>r.id===prev?.id)??prev)}}catch{if(active)setError('Connection lost. Retry when your signal returns.')}if(active)timer=window.setTimeout(sync,4000)}void sync();return()=>{active=false;clearTimeout(timer)}},[table])
 if(!selected)return <div className="club-page club-missing"><h1>Table not found.</h1><button className="night-primary" onClick={()=>navigate('/mystery/qr')}>View sample QR codes <ArrowRight size={16}/></button></div>
 const lines=clubMenu.filter(m=>cart[m.id]).map(m=>({id:m.id,quantity:cart[m.id]}))
 const quantity=lines.reduce((n,l)=>n+l.quantity,0)
 const total=lines.reduce((n,l)=>n+l.quantity*clubMenu.find(m=>m.id===l.id)!.price,0)
 const change=(id:string,delta:number)=>setCart(previous=>({...previous,[id]:Math.max(0,Math.min(12,(previous[id]??0)+delta))}))
 async function send(){if(sending||!lines.length)return;setSending(true);setError('');try{const order=await orderClub({table,lines,requestId:orderRequestId.current});remember(table,order.id);orderRequestId.current=crypto.randomUUID();setReceipt(order);setCart({});window.scrollTo({top:0,behavior:'smooth'})}catch(e){setError(e instanceof Error?e.message:'Try again.')}finally{setSending(false)}}
 async function call(){if(sending)return;setSending(true);setError('');try{const request=await callClub({table,requestId:crypto.randomUUID()});remember(table,request.id);setHelp(request)}catch(e){setError(e instanceof Error?e.message:'Try again.')}finally{setSending(false)}}
 return <div className="club-page club-subpage club-menu-page"><div className="container club-table-top"><button onClick={()=>navigate('/mystery')}><ArrowLeft size={17}/> MYSTERY</button><span>TABLE SERVICE / LIVE DEMO</span></div><section className="container club-table-hero"><div><span className="club-label"><span className="club-live-dot"/> YOU’RE AT THE TABLE</span><h1>Let the night<br/><i>come to you.</i></h1><p>Browse, send a bottle request and follow it to service. No payment is collected in this demo.</p></div><div className="club-table-number"><small>YOUR TABLE</small><strong>{table}</strong><span>{selected.name} / {selected.zone}</span></div></section><section className="container club-service-actions"><button onClick={call} disabled={sending||help?.status==='open'}><Bell size={22}/><span><strong>{help?.status==='open'?'Waiter requested':'Call a waiter'}</strong><small>{help?.status==='open'?'The floor team can see your call':'Need a hand at your table?'}</small></span><ArrowUpRight size={18}/></button><button onClick={()=>navigate('/mystery/book')}><CalendarDays size={22}/><span><strong>Another night?</strong><small>Explore the sample VIP tables</small></span><ArrowUpRight size={18}/></button></section>
 {receipt&&<div className="container"><div className="club-receipt"><div><span className="club-glow-icon"><Check size={20}/></span><span><small>REQUEST {receipt.reference}</small><strong>{receipt.status==='new'?'Sent to the club team':receipt.status==='preparing'?'Being prepared':'Served at your table'}</strong></span></div><span>{formatNaira(receipt.total)} · {receipt.lines.reduce((n,l)=>n+l.quantity,0)} items</span></div></div>}
 {snapshot?.orders.filter(o=>o.id!==receipt?.id).slice(0,2).map(o=><div className="container" key={o.id}><div className="club-past-order">{o.reference} · {o.status} · {formatNaira(o.total)}</div></div>)}
 <section className="container club-menu-section"><div className="club-menu-heading"><div><span className="club-label">THE BOTTLE MENU / SAMPLE</span><h2>Choose your <i>moment.</i></h2></div><span>Pricing and drinks are illustrative</span></div><div className="club-tabs">{['All','Bottles','Cocktails','Extras'].map(kind=><button key={kind} className={tab===kind?'is-active':''} onClick={()=>setTab(kind)}>{kind}</button>)}</div><div className="club-products">{clubMenu.filter(m=>tab==='All'||m.kind===tab).map(m=><article key={m.id}><div className="club-product-visual"><img src={m.image} alt=""/><span>{m.kind}</span></div><div className="club-product-copy"><h3>{m.name}</h3><p>{m.description}</p><div><strong>{formatNaira(m.price)}</strong><div className="club-stepper">{!!cart[m.id]&&<><button onClick={()=>change(m.id,-1)} aria-label={'Remove '+m.name}><Minus size={15}/></button><b>{cart[m.id]}</b></>}<button onClick={()=>change(m.id,1)} aria-label={'Add '+m.name} disabled={cart[m.id]>=12}><Plus size={15}/></button></div></div></div></article>)}</div></section>
 {error&&<p role="alert" className="container club-error">{error}</p>}<div className="container club-demo-disclaimer">This is a concept demo. The sample menu and prices do not represent Mystery’s actual offerings. No money changes hands.</div>
 {quantity>0&&<div className="club-checkout"><span><small>{quantity} ITEMS · TABLE {table}</small><strong>{formatNaira(total)}</strong></span><button onClick={send} disabled={sending}>{sending?'Sending…':'Send bottle request'} <ArrowRight size={17}/></button></div>}
 </div>
}

export function ClubQrPage({navigate}:{navigate:Navigate}){
 return <div className="club-page club-qr-page"><div className="container club-qr-head"><button onClick={()=>navigate('/mystery')}><ArrowLeft size={17}/> Mystery</button><span className="club-label">THE FIVE SAMPLE TABLES</span><h1>Every table has<br/>a <i>way in.</i></h1><p>These QR codes point to this site’s current address. Scan one on a phone to send a sample bottle order or call a waiter.</p><button className="night-primary" onClick={()=>window.print()}><Printer size={18}/> Print club QR stands</button></div><div className="container club-qr-grid">{clubTables.map(t=><a key={t.id} className="club-qr-stand" href={'/mystery/table/'+t.id}><MysteryMark/><small>SCAN FOR TABLE SERVICE</small><div className="club-qr-image"><QRCodeSVG value={`${window.location.origin}/mystery/table/${t.id}`} size={160} marginSize={4} level="H" fgColor="#090911" bgColor="#ffffff"/></div><strong>TABLE {t.id}</strong><span>{t.name} / {t.zone}</span><p>Explore the menu · Request a bottle · Call your waiter</p><em>CONCEPT DEMO · NO PAYMENT</em></a>)}</div></div>
}

export function ClubDesk({station}:{station:string}){
 const {club}=useDemo()
 const [busy,setBusy]=useState('')
 const [error,setError]=useState('')
 const bookings=club?.bookings??[],orders=club?.orders??[],requests=club?.requests??[]
 async function advance(action:string,id:string){setBusy(id);setError('');try{await submit('clubAction',action,id)}catch(e){setError(e instanceof Error?e.message:'Please retry.')}finally{setBusy('')}}
 const manager=station==='manager'
 return <div className="club-desk"><div className="club-desk-head"><div><span className="club-label">MYSTERY / CLUB OPERATIONS</span><h2>Tonight, <i>in motion.</i></h2><p>Club tables, requests and reservations are separate from the resort.</p></div><a href="/mystery/qr" target="_blank" rel="noreferrer"><ScanLine size={17}/> Club QR codes <ArrowUpRight size={15}/></a></div><div className="club-desk-metrics"><div><small>VIP RESERVATIONS</small><strong>{bookings.length}</strong></div><div><small>WAITING BOTTLE REQUESTS</small><strong>{orders.filter(o=>o.status!=='served').length}</strong></div><div><small>WAITER CALLS</small><strong>{requests.filter(r=>r.status==='open').length}</strong></div></div>{error&&<p role="alert" className="club-error">{error}</p>}<div className="club-desk-columns"><section><h3><Wine size={19}/> Bottle service</h3>{orders.filter(o=>o.status!=='served').map(o=><article key={o.id}><span className="club-label">{o.table} · {o.reference}</span><strong>{o.lines.map(l=>`${l.quantity} × ${clubMenu.find(m=>m.id===l.id)?.name??l.id}`).join(', ')}</strong><p>{formatNaira(o.total)} · {o.status} · demo request, no payment</p><button disabled={busy===o.id} onClick={()=>advance('progress',o.id)}>{o.status==='new'?'Start preparing':'Mark served'} <ArrowRight size={15}/></button></article>)}{!orders.some(o=>o.status!=='served')&&<p className="club-desk-empty">Bottle requests from club QR codes appear here.</p>}</section><section><h3><Bell size={19}/> Waiter calls</h3>{requests.filter(r=>r.status==='open').map(r=><article key={r.id}><span className="club-label">SERVICE REQUEST</span><strong>Table {r.table} needs a waiter</strong><p>Sent from the table QR code</p>{station!=='bar'&&<button disabled={busy===r.id} onClick={()=>advance('resolve',r.id)}>Mark helped <Check size={15}/></button>}</article>)}{!requests.some(r=>r.status==='open')&&<p className="club-desk-empty">No tables are calling for help.</p>}</section></div>{manager&&<section className="club-desk-bookings"><h3><CalendarDays size={19}/> VIP guest list</h3><div className="club-desk-booking-grid">{bookings.map(b=><article key={b.id}><span className="club-label">{b.reference} / {b.table}</span><strong>{b.name}</strong><p>{dateName(b.date)} · {b.guests} guests · {b.phone}</p><small>{b.status==='arrived'?'CHECKED IN':'EXPECTED'}</small>{b.status==='confirmed'&&<button disabled={busy===b.id} onClick={()=>advance('checkIn',b.id)}>Check in <CheckCircle2 size={15}/></button>}</article>)}{!bookings.length&&<p className="club-desk-empty">Sample VIP reservations will appear here.</p>}</div></section>}<p className="club-desk-note">Demonstration data only. Sample prices are not receipts or verified payments.</p></div>
}

import {useEffect,useRef,useState} from 'react'
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Bell,CalendarDays,Check,CheckCircle2,Minus,Plus,Printer,ScanLine,Wine} from 'lucide-react'
import {QRCodeSVG} from 'qrcode.react'
import {clubMenu,clubTables} from './club'
import type {ClubBooking,ClubGuestSnapshot,ClubOrder,ClubRequest} from './club'
import {bookClub,callClub,formatNaira,getClubPublic,orderClub,submit,useDemo} from './store'
import './Club.css'

type Navigate=(path:string)=>void
const tonight=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'})
const dateName=(date:string)=>!date?"Select a date":new Date(`${date}T12:00:00+01:00`).toLocaleDateString('en-NG',{timeZone:'Africa/Lagos',weekday:'long',month:'long',day:'numeric'})
const clubPhoto = '/clubPhoto.jpg'
const savedIds=(table:string)=>{try{return JSON.parse(sessionStorage.getItem('mystery-'+table)??'[]') as string[]}catch{return []}}
const remember=(table:string,id:string)=>{try{sessionStorage.setItem('mystery-'+table,JSON.stringify([id,...savedIds(table)].slice(0,30)))}catch{/* Private mode */}}
export function MysteryMark(){return <span className="mystery-mark"><span>MYSTERY<small>BY BALY · ENUGU</small></span></span>}

export function ResortFilm({beach=false}:{beach?:boolean}) {
 const ref = useRef<HTMLVideoElement>(null)
 const canvasRef = useRef<HTMLCanvasElement>(null)
 useEffect(() => {
   const video = ref.current!
   const canvas = canvasRef.current!
   const context = canvas.getContext('2d', {alpha:false})
   const phone = matchMedia('(max-width: 767px), (orientation: portrait) and (max-width: 1024px)')
   const reduced = matchMedia('(prefers-reduced-motion: reduce)')
   const bounds = video.parentElement!.getBoundingClientRect()
   let visible = bounds.top < innerHeight && bounds.bottom > 0
   let frame = 0
   let drawing = false
   let lastPaint = 0
   video.defaultMuted=true
   video.muted=true
   video.setAttribute('muted','')
   video.setAttribute('webkit-playsinline','')
   const paint = (now:number) => {
     if (!drawing) return
     if (context && now-lastPaint >= 32 && video.readyState >= 2 && video.videoWidth) {
       const box = canvas.getBoundingClientRect()
       const pixelRatio = Math.min(devicePixelRatio || 1, 1.5)
       const width = Math.max(1,Math.round(box.width*pixelRatio))
       const height = Math.max(1,Math.round(box.height*pixelRatio))
       if (canvas.width!==width || canvas.height!==height) {canvas.width=width;canvas.height=height}
       const scale = Math.max(width/video.videoWidth,height/video.videoHeight)
       const drawnWidth = video.videoWidth*scale
       const drawnHeight = video.videoHeight*scale
       context.drawImage(video,(width-drawnWidth)/2,(height-drawnHeight)/2,drawnWidth,drawnHeight)
       canvas.classList.add('is-ready')
       lastPaint=now
     }
     frame=requestAnimationFrame(paint)
   }
   const stop = () => {drawing=false;cancelAnimationFrame(frame)}
   const start = () => {if (!drawing) {drawing=true;frame=requestAnimationFrame(paint)}}
   const sync = () => {
     if (!visible || reduced.matches || document.hidden) {
       stop()
       video.pause()
       return
     }
     void video.play().then(start).catch(() => {stop();canvas.classList.remove('is-ready')})
   }
   const updateSource = () => {
     const source = `/${beach?'baly':'mystery'}-${phone.matches?'phone':'desktop'}.mp4`
     if (video.getAttribute('src') !== source) {
       stop()
       canvas.classList.remove('is-ready')
       video.src = source
       video.load()
     }
     sync()
   }
   updateSource()
   const observer = new IntersectionObserver(([entry]) => {
     visible = entry.isIntersecting
     sync()
   })
   observer.observe(video.parentElement!)
   phone.addEventListener('change', updateSource)
   reduced.addEventListener('change', sync)
   document.addEventListener('visibilitychange', sync)
   video.addEventListener('canplay',sync)
   video.addEventListener('playing',start)
   return () => {
     observer.disconnect()
     stop()
     phone.removeEventListener('change', updateSource)
     reduced.removeEventListener('change', sync)
     document.removeEventListener('visibilitychange', sync)
     video.removeEventListener('canplay',sync)
     video.removeEventListener('playing',start)
     video.pause()
   }
 }, [beach])
 return <div className={beach?'club-film tide':'club-film'} aria-hidden="true" style={{backgroundImage:`url(${beach?'/heroImage.jpg':clubPhoto})`}}>
   <video ref={ref} autoPlay muted loop playsInline preload="auto" disablePictureInPicture disableRemotePlayback/>
   <canvas ref={canvasRef} className="club-film-canvas"/>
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
     <ResortFilm/>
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

function NightHighlights(){
 const pages=[
   {image:'/drinks/arrival.jpg',eyebrow:'01 / THE CELLAR',title:'Pick your poison.',alt:'Three real champagne bottles surrounded by corks'},
   {image:'/drinks/bottle-girls.jpg',eyebrow:'02 / THE ARRIVAL',title:'Here comes the table.',alt:'Bottle service team carrying champagne through a nightclub'},
   {image:'/drinks/sparklers.jpg',eyebrow:'03 / THE MOMENT',title:'Own the night.',alt:'Nightclub guests raising bottles and sparklers'}
 ]
 return <section className="club-highlights" aria-label="Mystery club atmosphere">
   <div className="container club-highlights-heading"><span className="club-label">MYSTERY / AFTER DARK</span><h2>Some nights deserve <i>an entrance.</i></h2><p>Champagne on the table. Bottles through the room. Your people right where you want them.</p></div>
   <div className="container club-highlight-stage">{pages.map(page=><figure className="club-highlight-page" key={page.eyebrow}><img src={page.image} alt={page.alt} loading="eager"/><figcaption><small>{page.eyebrow}</small><strong>{page.title}</strong></figcaption></figure>)}</div>
   <p className="club-highlight-note">Concept photography · the final experience and bottle list are subject to venue approval.</p>
 </section>
}

export function ClubLanding({navigate}:{navigate:Navigate}){
 const [date,setDate]=useState(tonight)
 const [table,setTable]=useState<string>(clubTables[0].id)
 const [availability,setAvailability]=useState<ClubGuestSnapshot|null>(null)
 const [offline,setOffline]=useState(false)
 const [lastNight]=useState(()=>new Date(Date.now()+90*86400000).toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'}))
 useEffect(()=>{
   let active=true,timer=0
   async function refresh(){try{const next=await getClubPublic();if(active){setAvailability(next);setOffline(false)}}catch{if(active)setOffline(true)}if(active)timer=window.setTimeout(refresh,15000)}
   void refresh()
   return ()=>{active=false;clearTimeout(timer)}
 },[])
 const busy=(id:string)=>availability?.booked.some(b=>b.table===id&&b.date===date)
 return <div className="club-page"><section className="club-hero"><ResortFilm/><div className="club-scatter" aria-hidden="true"><span/><span/><span/><span/><span/><span/></div><div className="container club-hero-body"><span className="club-label">BALY / AFTER DARK</span><h1>Mystery <span>Club</span></h1><p>Find your people. Take your table. Let the night go where it goes.</p><div className="club-actions"><button className="night-primary" onClick={()=>document.getElementById('vip-availability')?.scrollIntoView({behavior:'smooth'})}>Find your table <ArrowUpRight size={19}/></button><button className="night-text" onClick={()=>document.getElementById('bottles')?.scrollIntoView({behavior:'smooth'})}>Explore the bottles <ArrowRight size={18}/></button></div><span className="club-scroll">KEEP SCROLLING <ArrowDown size={15}/></span></div><div className="club-hero-index">ENUGU &nbsp; / &nbsp; AFTER DARK</div></section>
 <section id="vip-availability" className="club-booking-stub container"><div className="club-stub-title"><span className="club-label">A NIGHT WITH YOUR NAME ON IT</span><h2>Claim your <i>corner.</i></h2><p>Five sample VIP tables. Pick a night, check availability and take it through to the guest list.</p></div><form onSubmit={event=>{event.preventDefault();if(date&&!busy(table))navigate(`/mystery/book?date=${date}&table=${table}`)}}><label>YOUR NIGHT<input type="date" required min={tonight()} max={lastNight} value={date} onChange={event=>setDate(event.target.value)}/></label><label>YOUR TABLE<select value={table} onChange={event=>setTable(event.target.value)}>{clubTables.map(t=><option key={t.id} value={t.id} disabled={!!busy(t.id)}>{t.id} · {t.name}{busy(t.id)?' · Reserved':''}</option>)}</select></label><button className="night-primary" disabled={!date||!availability||offline||!!busy(table)}>Continue <ArrowRight size={17}/></button><small role="status">{offline?'Availability unavailable. Trying again…':!availability?'Checking availability…':busy(table)?'That table is taken for this date. Pick another.':'Sample availability · no deposit or payment'}</small></form></section>
 <NightHighlights/>
 <section className="club-ritual container"><div><span className="club-label">AT MYSTERY</span><h2>Your night, <i>your table.</i></h2><p>Choose your spot before you arrive. Once you’re there, a table code puts the bottle menu and a call for service in your hand.</p><button className="night-text" onClick={()=>navigate('/mystery/qr')}>See how table service works <ArrowUpRight size={18}/></button></div><div className="club-ritual-photo"><img src="/drinks/champagne.jpg" alt="Champagne bottle chilled in an ice bucket" loading="lazy"/><span>01 / THE FIRST POUR</span></div></section>
 <section id="bottles" className="container club-menu-section">
   <div className="club-photo-heading"><span className="club-label">THE TABLE / IN PICTURES</span><span>Actual bottle photography · sample menu below</span></div>
   <div className="club-bottle-gallery">{[
     {src:'/drinks/champagne.jpg',kind:'CHAMPAGNE',name:'The arrival'},
     {src:'/drinks/cognac.jpg',kind:'COGNAC',name:'The slow pour'},
     {src:'/drinks/tequila.jpg',kind:'TEQUILA',name:'The turn up'},
     {src:'/drinks/whisky.jpg',kind:'WHISKY',name:'The last round'}
   ].map((photo,i)=><figure key={photo.kind}><img src={photo.src} alt={`${photo.kind.toLowerCase()} bottle photograph`} loading="eager"/><figcaption><small>0{i+1} / {photo.kind}</small><strong>{photo.name}</strong></figcaption></figure>)}</div>
   <BottleList/>
   <div className="club-actions cellar-links">
     <button className="night-primary" onClick={()=>navigate('/mystery/book')}>Reserve a table <CalendarDays size={18}/></button>
     <button className="night-text" onClick={()=>navigate('/mystery/qr')}>Order at my table <ScanLine size={18}/></button>
   </div>
 </section></div>
}

export function ClubBookingPage({navigate}:{navigate:Navigate}){
 const [date,setDate]=useState(()=>{const value=new URLSearchParams(location.search).get('date');return value&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&value>=tonight()?value:tonight()})
 const [table,setTable]=useState(()=>{const value=new URLSearchParams(location.search).get('table');return clubTables.find(t=>t.id===value)?.id??'V03'})
 const [guests,setGuests]=useState(2)
 const [name,setName]=useState('')
 const [phone,setPhone]=useState('')
 const [data,setData]=useState<ClubGuestSnapshot|null>(null)
 const [confirmation,setConfirmation]=useState<ClubBooking|null>(null)
 const [error,setError]=useState('')
 const [sending,setSending]=useState(false)
 const requestId=useRef(crypto.randomUUID())
 const [lastNight]=useState(()=>new Date(Date.now()+90*86400000).toLocaleDateString('sv-SE',{timeZone:'Africa/Lagos'}))
 const [offline,setOffline]=useState(false)
 useEffect(()=>{
   if(confirmation)return
   let active=true
   let timer=0
   async function refresh(){
     try {
       const next=await getClubPublic()
       if(active){setData(next);setOffline(false)}
     } catch {
       if(active){setOffline(true);setData(null)}
     }
     if(active)timer=window.setTimeout(refresh,15000)
   }
   void refresh()
   return ()=>{active=false;clearTimeout(timer)}
 },[confirmation])
 const selected=clubTables.find(t=>t.id===table)!
 const busy=(id:string)=>data?.booked.some(b=>b.table===id&&b.date===date)
 async function reserve(event:React.FormEvent){event.preventDefault();if(sending||!date||!data||busy(table))return;setSending(true);setError('');try{setConfirmation(await bookClub({requestId:requestId.current,date,table,guests,name,phone}));window.scrollTo(0,0)}catch(e){setError(e instanceof Error?e.message:'Please try again.');getClubPublic().then(setData).catch(()=>{})}finally{setSending(false)}}
 return <div className="club-page club-subpage"><div className="club-subhead container"><button onClick={()=>navigate('/mystery')}><ArrowLeft size={16}/> Back to Mystery</button><span>VIP RESERVATIONS / DEMO</span></div><div className="container club-booking-layout">{confirmation?<div className="club-confirmation"><span className="club-glow-icon"><Check size={32}/></span><span className="club-label">YOUR NIGHT IS SET · DEMO</span><h1>See you after <i>dark.</i></h1><p>Sample booking saved. Show this reference in the demo staff screen to see how check-in works.</p><div className="club-confirm-details"><div><small>YOUR REFERENCE</small><strong>{confirmation.reference}</strong></div><div><small>YOUR TABLE</small><strong>{confirmation.table} · {clubTables.find(t=>t.id===confirmation.table)?.name}</strong></div><div><small>YOUR NIGHT</small><strong>{dateName(confirmation.date)} · {confirmation.guests} guests</strong></div></div><button className="night-primary" onClick={()=>navigate('/mystery/table/'+confirmation.table)}>Open table service <ScanLine size={17}/></button><p className="club-note">No real table was booked at Mystery. Use fictional contact details in this concept demo.</p></div>:<><div><span className="club-label">01 / RESERVE YOUR SPACE</span><h1>Reserve a <i>table</i></h1><p className="club-lead">Select a night in Enugu. Each table is reserved for the whole evening. Sample minimum spends apply to the group.</p><label className="club-field club-date">YOUR NIGHT<input type="date" required min={tonight()} max={lastNight} value={date} onChange={e=>{setDate(e.target.value);setError('')}}/></label>{!data&&<p role="status">{offline?'Availability unavailable. Retrying automatically…':'Checking table availability…'}</p>}<div className="club-table-grid">{clubTables.map(t=><button key={t.id} type="button" disabled={!data||!date||!!busy(t.id)} className={table===t.id?'is-selected':''} onClick={()=>{setError('');setTable(t.id);setGuests(n=>Math.min(n,t.seats))}}><span>{t.id} <span className="table-availability">{!data||!date?'—':busy(t.id)?'RESERVED':'AVAILABLE'}</span></span><strong>{t.name}</strong><small>{t.zone} · Up to {t.seats} guests</small><small className="minimum">{formatNaira(t.minimum)} minimum</small></button>)}</div></div><form onSubmit={reserve} className="club-book-panel"><div className="club-panel-head"><span>YOUR NIGHT AT A GLANCE</span></div><div className="club-selection"><span>VIP</span><div><small>VIP TABLE {selected.id}</small><strong>{selected.name}</strong><span>{dateName(date)} · {selected.zone}</span></div></div><label className="club-field">NUMBER OF GUESTS<select value={guests} onChange={e=>setGuests(Number(e.target.value))}>{Array.from({length:selected.seats},(_,i)=><option key={i+1} value={i+1}>{i+1} {i?'guests':'guest'}</option>)}</select></label><p className="minimum">{formatNaira(selected.minimum)} minimum spend · {formatNaira(Math.ceil(selected.minimum/guests))} per guest if split equally</p>
 {busy(table)&&<p role="alert">This table is booked. Select another table or night.</p>}
 <label className="club-field">YOUR NAME<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Use a fictional name"/></label><label className="club-field">PHONE NUMBER<input required maxLength={30} type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Use a fictional number"/></label>{error&&<p role="alert" className="club-error">{error}</p>}<button className="night-primary" disabled={sending||!data||!date||!!busy(table)}>{sending?'Saving…':'Confirm demo reservation'} <ArrowRight size={17}/></button><p className="club-note">Tables and availability are illustrative. No deposit or payment is collected. This is not a booking with Baly.</p></form></>}</div></div>
}

function BottleList({cart={},change}:{cart?:Record<string,number>,change?:(id:string,delta:number)=>void}){
 const [tab,setTab]=useState('All')
 return <><div className="club-menu-heading"><div><span className="club-label">THE CELLAR / SAMPLE MENU</span><h2>Bottle <i>service</i></h2></div><span>Illustrative selection, photos and prices</span></div><div className="club-tabs">{['All',...new Set(clubMenu.map(m=>m.kind))].map(kind=><button key={kind} className={tab===kind?'is-active':''} onClick={()=>setTab(kind)}>{kind}</button>)}</div><div className="club-products">{clubMenu.filter(m=>tab==='All'||m.kind===tab).map(m=><article key={m.id}><div className="club-product-visual"><img src={m.image} alt="" loading="eager"/><small className="club-photo-note">ILLUSTRATIVE PHOTO</small><span className="club-kind">{m.kind}</span></div><div className="club-product-copy"><h3>{m.name}</h3><p>{m.description}</p><div><strong>{formatNaira(m.price)}</strong>{change&&<div className="club-stepper">{!!cart[m.id]&&<><button onClick={()=>change(m.id,-1)} aria-label={'Remove '+m.name}><Minus size={15}/></button><b>{cart[m.id]}</b></>}<button onClick={()=>change(m.id,1)} aria-label={'Add '+m.name} disabled={cart[m.id]>=12}><Plus size={15}/></button></div>}</div></div></article>)}</div></>
}

export function ClubTablePage({navigate,table}:{navigate:Navigate;table:string}){
 const selected=clubTables.find(t=>t.id===table)
 const [cart,setCart]=useState<Record<string,number>>({})
 const [receipt,setReceipt]=useState<ClubOrder|null>(null)
 const [help,setHelp]=useState<ClubRequest|null>(null)
 const [snapshot,setSnapshot]=useState<ClubGuestSnapshot|null>(null)
 const [error,setError]=useState('')
 const [sending,setSending]=useState(false)
 const review=useRef<HTMLDialogElement>(null)
 const orderRequestId=useRef(crypto.randomUUID())
 useEffect(()=>{let active=true;let timer=0;async function sync(){try{const next=await getClubPublic(savedIds(table));if(active){setError(previous=>previous.startsWith('Connection lost.')?'':previous);setSnapshot(next);setReceipt(prev=>next.orders.find(o=>o.id===prev?.id)??prev);setHelp(prev=>next.requests.find(r=>r.id===prev?.id)??prev??next.requests.find(r=>r.status==='open')??null)}}catch{if(active)setError('Connection lost. Retry when your signal returns.')}if(active)timer=window.setTimeout(sync,4000)}void sync();return()=>{active=false;clearTimeout(timer)}},[table])
 if(!selected)return <div className="club-page club-missing"><h1>Table not found.</h1><button className="night-primary" onClick={()=>navigate('/mystery/qr')}>View sample QR codes <ArrowRight size={16}/></button></div>
 const lines=clubMenu.filter(m=>cart[m.id]).map(m=>({id:m.id,quantity:cart[m.id]}))
 const quantity=lines.reduce((n,l)=>n+l.quantity,0)
 const total=lines.reduce((n,l)=>n+l.quantity*clubMenu.find(m=>m.id===l.id)!.price,0)
 const change=(id:string,delta:number)=>setCart(previous=>({...previous,[id]:Math.max(0,Math.min(12,(previous[id]??0)+delta))}))
 async function send(){if(sending||!lines.length)return;setSending(true);setError('');try{const order=await orderClub({table,lines,requestId:orderRequestId.current});remember(table,order.id);orderRequestId.current=crypto.randomUUID();review.current?.close();setReceipt(order);setCart({});window.scrollTo({top:0,behavior:'smooth'})}catch(e){setError(e instanceof Error?e.message:'Try again.')}finally{setSending(false)}}
 async function call(){if(sending)return;setSending(true);setError('');try{const request=await callClub({table,requestId:crypto.randomUUID()});remember(table,request.id);setHelp(request)}catch(e){setError(e instanceof Error?e.message:'Try again.')}finally{setSending(false)}}
 return <div className="club-page club-subpage club-menu-page"><div className="container club-table-top"><button onClick={()=>navigate('/mystery')}><ArrowLeft size={17}/> MYSTERY</button><span>TABLE SERVICE / LIVE DEMO</span></div><section className="container club-table-hero"><div><span className="club-label"><span className="club-live-dot"/> YOU’RE AT THE TABLE</span><h1>Table <i>service</i></h1><p>Browse, send a bottle request and follow it to service. No payment is collected in this demo.</p></div><div className="club-table-number"><small>YOUR TABLE</small><strong>{table}</strong><span>{selected.name} / {selected.zone}</span></div></section><section className="container club-service-actions"><button onClick={call} disabled={sending||help?.status==='open'}><Bell size={22}/><span><strong>{help?.status==='open'?'Waitress requested':'Call a waitress'}</strong><small>{help?.status==='open'?'The floor team can see your call' :help?.status==='resolved'?'Previous call resolved':'Need a hand at your table?'}</small></span><ArrowUpRight size={18}/></button><button onClick={()=>navigate('/mystery/book')}><CalendarDays size={22}/><span><strong>Reserve a table</strong><small>Explore the sample VIP tables</small></span><ArrowUpRight size={18}/></button></section>
 {receipt&&<div className="container"><div className="club-receipt"><div><span className="club-glow-icon"><Check size={20}/></span><span><small>REQUEST {receipt.reference}</small><strong>{receipt.status==='new'?'Sent to the club team':receipt.status==='preparing'?'Being prepared':'Served at your table'}</strong></span></div><span>{formatNaira(receipt.total)} · {receipt.lines.reduce((n,l)=>n+l.quantity,0)} items</span></div></div>}
 {snapshot?.orders.filter(o=>o.id!==receipt?.id).slice(0,2).map(o=><div className="container" key={o.id}><div className="club-past-order">{o.reference} · {o.status} · {formatNaira(o.total)}</div></div>)}
 <section className="container club-menu-section"><BottleList cart={cart} change={change}/></section>
 {error&&<p role="alert" className="container club-error">{error}</p>}<div className="container club-demo-disclaimer">This is a concept demo. The sample menu and prices do not represent Mystery’s actual offerings. No money changes hands.</div>
 <dialog className="order-review" ref={review} aria-label="Review order">
   <span className="club-label">MYSTERY / TABLE {table}</span>
   <h2>{selected.name}</h2>
   {lines.map(line=>{
     const item=clubMenu.find(m=>m.id===line.id)!
     return <p key={line.id}><span>{line.quantity} × {item.name}</span><b>{formatNaira(item.price*line.quantity)}</b></p>
   })}
   <p>Total <b>{formatNaira(total)}</b></p>
   <small>Demo request only. No payment will be taken.</small>
   {error&&<p role="alert">{error}</p>}
   <div className="club-actions">
    <button className="night-text" disabled={sending} onClick={()=>review.current?.close()}>Edit order</button>
    <button className="night-primary" disabled={sending} onClick={send}>{sending?'Sending…':'Send request'}</button>
   </div>
 </dialog>
 {quantity>0&&<div className="club-checkout"><span><small>{quantity} ITEMS · TABLE {table}</small><strong>{formatNaira(total)}</strong></span><button onClick={()=>review.current?.showModal()} disabled={sending}>Review order <ArrowRight size={17}/></button></div>}
 </div>
}

export function ClubQrPage({navigate}:{navigate:Navigate}){
 return <div className="club-page club-qr-page"><div className="container club-qr-head"><button onClick={()=>navigate('/mystery')}><ArrowLeft size={17}/> Mystery</button><span className="club-label">TABLE SERVICE / DEMO</span><h1>Choose your <i>table</i></h1><p>Tap or scan the code matching your table to order bottles or call a waitress.</p><button className="night-primary" onClick={()=>window.print()}><Printer size={18}/> Print club QR stands</button></div><div className="container club-qr-grid">{clubTables.map(t=><a key={t.id} className="club-qr-stand" href={'/mystery/table/'+t.id}><MysteryMark/><small>SCAN FOR TABLE SERVICE</small><div className="club-qr-image"><QRCodeSVG value={`${window.location.origin}/mystery/table/${t.id}`} size={160} marginSize={4} level="H" fgColor="#090911" bgColor="#ffffff"/></div><strong>TABLE {t.id}</strong><span>{t.name} / {t.zone}</span><p>Explore the menu · Request a bottle · Call your waitress</p><em>CONCEPT DEMO · NO PAYMENT</em></a>)}</div></div>
}

export function ClubDesk({station}:{station:string}){
 const {club}=useDemo()
 const [busy,setBusy]=useState('')
 const [error,setError]=useState('')
 const bookings=club?.bookings??[],orders=club?.orders??[],requests=club?.requests??[]
 async function advance(action:string,id:string){setBusy(id);setError('');try{await submit('clubAction',action,id)}catch(e){setError(e instanceof Error?e.message:'Please retry.')}finally{setBusy('')}}
 const manager=station==='manager'
 return <div className="club-desk"><div className="club-desk-head"><div><span className="club-label">MYSTERY / CLUB OPERATIONS</span><h2>Tonight, <i>in motion.</i></h2><p>Club tables, requests and reservations are separate from the resort.</p></div><a href="/mystery/qr" target="_blank" rel="noreferrer"><ScanLine size={17}/> Club QR codes <ArrowUpRight size={15}/></a></div><div className="club-desk-metrics"><div><small>VIP RESERVATIONS</small><strong>{bookings.length}</strong></div><div><small>WAITING BOTTLE REQUESTS</small><strong>{orders.filter(o=>o.status!=='served').length}</strong></div><div><small>WAITER CALLS</small><strong>{requests.filter(r=>r.status==='open').length}</strong></div></div>{error&&<p role="alert" className="club-error">{error}</p>}<div className="club-desk-columns"><section><h3><Wine size={19}/> Bottle service</h3>{orders.filter(o=>o.status!=='served').map(o=><article key={o.id}><span className="club-label">{o.table} · {o.reference}</span><strong>{o.lines.map(l=>`${l.quantity} × ${clubMenu.find(m=>m.id===l.id)?.name??l.id}`).join(', ')}</strong><p>{formatNaira(o.total)} · {o.status} · demo request, no payment</p><button disabled={busy===o.id} onClick={()=>advance('progress',o.id)}>{o.status==='new'?'Start preparing':'Mark served'} <ArrowRight size={15}/></button></article>)}{!orders.some(o=>o.status!=='served')&&<p className="club-desk-empty">Bottle requests from club QR codes appear here.</p>}</section><section><h3><Bell size={19}/> Waiter calls</h3>{requests.filter(r=>r.status==='open').map(r=><article key={r.id}><span className="club-label">SERVICE REQUEST</span><strong>Table {r.table} needs a waitress</strong><p>Sent from the table QR code</p>{station!=='bar'&&<button disabled={busy===r.id} onClick={()=>advance('resolve',r.id)}>Mark helped <Check size={15}/></button>}</article>)}{!requests.some(r=>r.status==='open')&&<p className="club-desk-empty">No tables are calling for help.</p>}</section></div>{manager&&<section className="club-desk-bookings"><h3><CalendarDays size={19}/> VIP guest list</h3><div className="club-desk-booking-grid">{bookings.map(b=><article key={b.id}><span className="club-label">{b.reference} / {b.table}</span><strong>{b.name}</strong><p>{dateName(b.date)} · {b.guests} guests · {b.phone}</p><small>{b.status==='arrived'?'CHECKED IN':'EXPECTED'}</small>{b.status==='confirmed'&&<button disabled={busy===b.id} onClick={()=>advance('checkIn',b.id)}>Check in <CheckCircle2 size={15}/></button>}</article>)}{!bookings.length&&<p className="club-desk-empty">Sample VIP reservations will appear here.</p>}</div></section>}<p className="club-desk-note">Demonstration data only. Sample prices are not receipts or verified payments.</p></div>
}

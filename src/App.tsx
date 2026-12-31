import { useEffect, useState, useRef } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check, CheckCircle2, ChevronDown, Clock3, CreditCard, GlassWater, Heart, LayoutDashboard, MapPin, Menu as MenuIcon, Minus, Plus, Printer, ReceiptText, Search, ShieldCheck, ShoppingBag, Sparkles, UtensilsCrossed, Waves, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { refresh, clearDesk, login, logout, checkIn, collectCash, createOrder, formatNaira, getItem, makeReservation, menu, orderTotal, requestAssistance, resetDemo, reservationAreas, reservationTimes, resolveAssistance, setAvailability, updateLine, useDemo } from './store'
import type { Category, Department, Order, Reservation } from './store'
import { Visit, DailyInventory } from './Service'
import './App.css'

const heroImage = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=2000&q=85'
const loungeImage = 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1300&q=85'
const diningImage = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1300&q=85'
const today = new Date().toLocaleDateString('en-CA')
const currentYear = new Date().getFullYear()
const currentDateLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function usePath() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => { const onPop = () => setPath(window.location.pathname); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop) }, [])
  function navigate(to: string) { window.history.pushState({}, '', to); setPath(window.location.pathname); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return { path, navigate }
}

type Navigate = (to: string) => void
const dateLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const timeLabel = (date: string) => new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

function Brand({ light = false }: { light?: boolean }) { return <span className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><Waves size={21} strokeWidth={2.4} /></span><span className="brand-word">BALY<span>BEACH</span><small>RESORT</small></span></span> }
function DemoPill() { return <span className="demo-pill"><span className="pulse-dot" /> LIVE CONCEPT DEMO</span> }
function Button({ children, onClick, variant = 'dark', className = '', type = 'button', disabled = false }: { children: React.ReactNode; onClick?: () => void; variant?: 'dark' | 'light' | 'outline' | 'gold'; className?: string; type?: 'button' | 'submit'; disabled?: boolean }) { return <button type={type} className={`btn btn-${variant} ${className}`} onClick={onClick} disabled={disabled}>{children}</button> }

function Header({ navigate, active }: { navigate: Navigate; active: string }) {
  const [open, setOpen] = useState(false)
  const go = (path: string) => { setOpen(false); navigate(path) }
  return <header className="site-header"><div className="container nav-inner"><button className="plain brand-button" onClick={() => go('/')} aria-label="Baly Beach home"><Brand /></button><nav className={`nav-links ${open ? 'nav-open' : ''}`} aria-label="Main navigation"><button className={active === '/' ? 'nav-active' : ''} onClick={() => go('/')}>Discover</button><button className={active.includes('menu') || active.includes('table') ? 'nav-active' : ''} onClick={() => go('/menu')}>Food & drinks</button><button className={active === '/reserve' ? 'nav-active' : ''} onClick={() => go('/reserve')}>Reservations</button><button onClick={() => go('/staff')}>Staff demo <ArrowUpRight size={14} /></button></nav><div className="nav-actions"><span className="nav-location"><MapPin size={15} /> Enugu, Nigeria</span><Button onClick={() => go('/reserve')} className="nav-book">Book a visit <ArrowUpRight size={16} /></Button><button className="mobile-toggle plain" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <MenuIcon />}</button></div></div></header>
}

function Footer({ navigate }: { navigate: Navigate }) { return <footer className="footer"><div className="container"><div className="footer-top"><div><Brand light /><p>A little escape from the everyday.<br />A concept experience for Baly Beach Resort, Enugu.</p></div><div><small>EXPLORE</small><button onClick={() => navigate('/')}>Discover</button><button onClick={() => navigate('/menu')}>Food & drinks</button><button onClick={() => navigate('/reserve')}>Reservations</button></div><div><small>THE DEMO</small><button onClick={() => navigate('/table/012')}>Try table ordering</button><button onClick={() => navigate('/staff')}>Open staff dashboard</button><span>Enugu, Nigeria</span></div></div><div className="footer-bottom"><span>© {currentYear} Baly Beach Resort · Concept demo by Blaisetechh</span><span>Imagery, menu, facilities and prices are illustrative.</span></div></div></footer> }

function Home({ navigate }: { navigate: Navigate }) {
  const [guests, setGuests] = useState(2)
  const [date, setDate] = useState(today)
  return <><section className="hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,30,28,.58) 0%,rgba(10,30,28,.15) 72%),url(${heroImage})` }}><div className="container hero-inner"><div className="hero-copy"><span className="eyebrow eyebrow-light"><span /> YOUR ESCAPE STARTS HERE</span><h1>Meet me where<br />the <em>day slows down.</em></h1><p>Good food. Easy company. A place to forget the clock for a little while.</p><div className="hero-actions"><Button variant="light" onClick={() => navigate('/reserve')}>Plan your visit <ArrowUpRight size={18} /></Button><button className="text-link-light" onClick={() => navigate('/menu')}>Explore the menu <ArrowRight size={17} /></button></div></div><div className="hero-side-note"><span>01 / 03</span><div className="hero-line" /><span>THE BALY EXPERIENCE</span></div></div><div className="hero-bottom container"><span><MapPin size={17} /> ENUGU, NIGERIA</span><span>SCROLL TO EXPLORE <ArrowDown size={15} /></span></div></section>
    <div className="booking-strip-wrap"><div className="container"><div className="booking-strip"><div className="booking-intro"><span className="booking-icon"><CalendarDays size={23} /></span><div><strong>Make a little time for you</strong><span>Find your spot at Baly Beach.</span></div></div><label><small>WHEN</small><input aria-label="Visit date" type="date" min={today} value={date} onChange={e => setDate(e.target.value)} /></label><label><small>YOUR PEOPLE</small><select aria-label="Number of guests" value={guests} onChange={e => setGuests(Number(e.target.value))}>{Array.from({ length: 8 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} {i === 0 ? 'guest' : 'guests'}</option>)}</select></label><Button onClick={() => navigate(`/reserve?date=${date}&guests=${guests}`)}>Find a table <ArrowRight size={17} /></Button></div></div></div>
    <section className="intro-section section"><div className="container intro-grid"><div className="intro-heading"><span className="eyebrow">A DIFFERENT KIND OF DAY OUT</span><h2>Stay a little.<br /><em>Feel a lot.</em></h2></div><div className="intro-body"><p>Some places make you want to stay another hour. Baly Beach is imagined as one of them: a space to gather, eat well, and let the afternoon unfold.</p><p className="subtle">Explore the experience below, then try our working order and reservations demo.</p><button className="inline-link" onClick={() => navigate('/reserve')}>Plan a visit <ArrowUpRight size={17} /></button></div></div></section>
    <section className="experience-section section"><div className="container"><div className="section-heading-row"><div><span className="eyebrow">A PLACE FOR EVERY MOOD</span><h2>Find your <em>moment.</em></h2></div><span className="section-aside">GOOD TIMES, ON YOUR TERMS.</span></div><div className="experience-grid"><button className="experience-card experience-large" onClick={() => navigate('/reserve')} style={{ backgroundImage: `linear-gradient(0deg,rgba(12,28,25,.74),transparent 62%),url(${loungeImage})` }}><span className="card-index">01 / SPACE</span><span className="experience-content"><strong>Find your spot</strong><span>Reserve a table for your people. <ArrowUpRight size={19} /></span></span></button><button className="experience-card" onClick={() => navigate('/menu')} style={{ backgroundImage: `linear-gradient(0deg,rgba(12,28,25,.74),transparent 62%),url(${diningImage})` }}><span className="card-index">02 / TASTE</span><span className="experience-content"><strong>Good food, good mood</strong><span>Take a look at the sample menu. <ArrowUpRight size={19} /></span></span></button></div></div></section>
    <section className="menu-feature section"><div className="container menu-feature-grid"><div className="menu-feature-copy"><span className="eyebrow">FROM OUR TABLE TO YOURS</span><h2>Come hungry.<br /><em>Leave happy.</em></h2><p>Something to share, something to savour, and one more drink because the conversation is too good to end.</p><Button onClick={() => navigate('/menu')}>Explore the menu <ArrowUpRight size={17} /></Button><div className="feature-quote"><span>✳</span><p>“The best days are the ones you wish would go on a little longer.”</p></div></div><div className="menu-feature-visual"><img src={menu[3].image} alt="Illustrative plated grilled fish" /><div className="feature-float"><span>ON THE MENU</span><strong>Made for moments<br />worth sharing.</strong><ArrowUpRight size={20} /></div></div></div></section>
    <section className="how-section section"><div className="container"><div className="section-heading-row"><div><span className="eyebrow">A MORE EFFORTLESS VISIT</span><h2>It’s all <em>right here.</em></h2></div><span className="section-aside">TRY THE WORKING DEMO</span></div><div className="how-grid"><div><span className="how-icon"><CalendarDays /></span><small>01</small><h3>Save your seat</h3><p>Choose a date, party size and time, then get your reservation reference.</p></div><div><span className="how-icon"><ShoppingBag /></span><small>02</small><h3>Scan & order</h3><p>At the table, scan its QR code to browse the menu and place your order.</p></div><div><span className="how-icon"><Bell /></span><small>03</small><h3>Stay in the moment</h3><p>Follow your order from preparation to delivery without chasing anyone down.</p></div></div><div className="how-cta"><span>Curious how it works?</span><TableCode /></div></div></section>
    <section className="closing-banner" style={{ backgroundImage: `linear-gradient(90deg,rgba(10,31,28,.76),rgba(10,31,28,.18)),url(${heroImage})` }}><div className="container"><span className="eyebrow eyebrow-light">COME AS YOU ARE</span><h2>Your next good day<br /><em>starts here.</em></h2><Button variant="light" onClick={() => navigate('/reserve')}>Make a reservation <ArrowUpRight size={18} /></Button></div></section></>
}

function TableCode({number = '012'}: {number?: string}) {
  const path = '/table/' + number
  return <a className="table-code" href={path}>
    <QRCodeSVG value={window.location.origin + path} size={150} marginSize={4} level="H" />
    <span><strong>Table {number}</strong>Scan or tap to order</span>
  </a>
}

function MenuPage({ navigate, table }: { navigate: Navigate; table?: string }) {
  const demo = useDemo()
  const [category, setCategory] = useState<Category>('All')
  const key = 'basket-'+(table || '012')
  const [cart, setCart] = useState<{ id: string; quantity: number }[]>(()=>{
    try { return JSON.parse(sessionStorage.getItem(key) || '[]') } catch { return [] }
  })
  useEffect(()=>{try {sessionStorage.setItem(key,JSON.stringify(cart))} catch { /* private mode */ }},[key,cart])
  function repeat(order: Order) {
    setCart(prev=>{
      const combined=new Map(prev.map(l=>[l.id,l.quantity]))
      for(const line of order.lines) combined.set(line.id,(combined.get(line.id)??0)+line.quantity)
      return Array.from(combined,([id,quantity])=>({id,quantity}))
    })
    setError('')
    setCartOpen(true)
  }
  const [cartOpen, setCartOpen] = useState(false)
  const [method, setMethod] = useState<Order['paymentMethod']>('card_demo')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const categories: Category[] = ['All', 'Small plates', 'Mains', 'Drinks', 'Desserts']
  const visible = menu.filter(item => (category === 'All' || item.category === category) && item.name.toLowerCase().includes(search.toLowerCase()))
  const quantity = cart.reduce((n, line) => n + line.quantity, 0)
  const total = orderTotal(cart)
  function change(id: string, delta: number) { setCart(previous => { const current = previous.find(line => line.id === id)?.quantity ?? 0; return [...previous.filter(line => line.id !== id), ...(current + delta > 0 ? [{ id, quantity: current + delta }] : [])] }) }
  const [sending,setSending] = useState(false)
  async function placeOrder() {
    if (sending) return
    setSending(true)
    setError('')
    try { const order = await createOrder(table || '012', cart, method); try { sessionStorage.removeItem(key) } catch { /* private mode */ } setCartOpen(false); navigate(`/order/${order.id}`) }
    catch (err) { setError(err instanceof Error ? err.message : 'Please try again.') }
    finally { setSending(false) }
  }
  return <><div className="page-banner menu-banner"><div className="container"><div className="breadcrumbs"><button onClick={() => navigate('/')}>Home</button><span>/</span> Food & drinks</div><span className="eyebrow">GOOD THINGS ARE COOKING</span><h1>Something for<br /><em>every moment.</em></h1><p>Come for the food, stay for the feeling.</p></div></div><div className="container menu-page-content"><div className="menu-meta"><div><span className="round-icon"><UtensilsCrossed size={21} /></span><span><strong>Explore our menu</strong><small>{table ? `Ordering for Table ${table}` : 'Illustrative menu & pricing'}</small></span></div><div className="menu-meta-right"><DemoPill />{table && <span className="table-chip">TABLE {table}</span>}</div></div><Visit table={table||'012'} repeat={repeat} navigate={navigate}/><div className="menu-toolbar"><div className="category-tabs">{categories.map(c => <button key={c} onClick={() => setCategory(c)} className={category === c ? 'selected' : ''}>{c}</button>)}</div><label className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search menu" aria-label="Search menu" /></label></div><div className="menu-grid">{visible.map(item => { const unavailable = demo.unavailable.includes(item.id); return <article className={`menu-card ${unavailable ? 'menu-card-unavailable' : ''}`} key={item.id}><div className="menu-card-img"><img src={item.image} alt={item.name} loading="lazy" />{item.tag && <span className="menu-tag">{item.tag}</span>}</div><div className="menu-card-info"><span className="menu-category">{item.category}</span><h3>{item.name}</h3><p>{item.description}</p><div className="menu-card-bottom"><strong>{formatNaira(item.price)}</strong>{unavailable ? <span className="muted-label">Sold out</span> : <button className="add-button" aria-label={`Add ${item.name}`} onClick={() => { change(item.id, 1) }}><Plus size={19} /></button>}</div></div></article> })}</div>{visible.length === 0 && <p className="empty-search">No items match your search.</p>}<div className="menu-disclaimer"><Sparkles size={17} /> This is a concept menu. Dishes, prices and imagery await confirmation from the resort.</div></div>{quantity > 0 && <button className="floating-cart" onClick={() => setCartOpen(true)}><span className="cart-count">{quantity}</span><span>Review order</span><strong>{formatNaira(total)}</strong><ArrowRight size={17} /></button>}
    {cartOpen && <div className="drawer-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setCartOpen(false) }}><aside className="cart-drawer" aria-label="Your order"><div className="drawer-header"><div><small>YOUR TABLE, YOUR ORDER</small><h2>Your basket <span>({quantity})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close basket"><X /></button></div><div className="drawer-table"><MapPin size={17} /> Table {table || '012'} <span>{table ? 'QR LINK' : 'SAMPLE TABLE'}</span></div><button className="keep-shopping" onClick={() => { setCartOpen(false); setSearch(''); setCategory(cart.some(l=>getItem(l.id)?.department === 'bar') ? 'All' : 'Drinks'); document.querySelector('.menu-toolbar')?.scrollIntoView() }}>{cart.some(l=>getItem(l.id)?.department === 'bar') ? 'Continue browsing' : 'Add a drink'}</button><div className="drawer-lines">{cart.map(line => { const item = getItem(line.id); if (!item) return null; return <div className="drawer-line" key={line.id}><img src={item.image} alt="" /><div><h3>{item.name}</h3><span>{formatNaira(item.price)}</span><div className="quantity-control"><button onClick={() => change(item.id, -1)} aria-label={`Remove one ${item.name}`}><Minus size={14} /></button><strong>{line.quantity}</strong><button onClick={() => change(item.id, 1)} aria-label={`Add one ${item.name}`}><Plus size={14} /></button></div></div><strong>{formatNaira(item.price * line.quantity)}</strong></div> })}{!quantity && <p className="empty-state">Your basket is empty. Add something good from the menu.</p>}</div><div className="drawer-checkout"><div className="total-line"><span>Subtotal</span><strong>{formatNaira(total)}</strong></div><p className="checkout-note">Demo checkout only. No actual payment is taken.</p><div className="payment-options"><button className={method === 'card_demo' ? 'payment-selected' : ''} onClick={() => setMethod('card_demo')}><CreditCard size={17} /><span>Simulate card payment</span><span className="radio-dot" /></button><button className={method === 'cash' ? 'payment-selected' : ''} onClick={() => setMethod('cash')}><ReceiptText size={17} /><span>Pay cashier (demo)</span><span className="radio-dot" /></button></div>{error && <p className="form-error">{error}</p>}<Button disabled={!quantity || sending} onClick={placeOrder} className="checkout-button">{sending ? 'Sending…' : method === 'cash' ? 'Place cash order' : 'Send demo order'} <ArrowRight size={18} /></Button></div></aside></div>}</>
}

function ReservationPage({ navigate }: { navigate: Navigate }) {
  const query = new URLSearchParams(window.location.search)
  const [date, setDate] = useState(query.get('date') || today)
  const [guests, setGuests] = useState(Math.min(8, Math.max(1, Number(query.get('guests')) || 2)))
  const [time, setTime] = useState('18:00')
  const [area, setArea] = useState('Dining')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<Reservation | null>(null)
  const demo = useDemo()
  const occupied = demo.reservations.filter(r => r.date === date && r.time === time && r.area === area).reduce((n, r) => n + r.guests, 0)
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(''); try { setConfirmed(await makeReservation({ date, time, guests, area, name, phone })); window.scrollTo({ top: 0, behavior: 'smooth' }) } catch (err) { setError(err instanceof Error ? err.message : 'Please try again.') } }
  return <><div className="page-banner reserve-banner" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,30,27,.86),rgba(8,30,27,.27)),url(${loungeImage})` }}><div className="container"><div className="breadcrumbs"><button onClick={() => navigate('/')}>Home</button><span>/</span> Reservations</div><span className="eyebrow eyebrow-light">A SEAT IS WAITING</span><h1>Make time for<br /><em>the good stuff.</em></h1><p>Plan your next visit in a few simple steps.</p></div></div><div className="container reservation-layout">{confirmed ? <div className="confirmation-panel"><span className="success-icon"><Check size={32} /></span><span className="eyebrow">YOUR RESERVATION IS IN</span><h2>See you soon, <em>{confirmed.name.split(' ')[0]}.</em></h2><p>Your demo booking has been saved. Keep this reference handy to show reception.</p><div className="reference-box"><small>BOOKING REFERENCE</small><strong>{confirmed.reference}</strong></div><div className="confirmation-details"><span><CalendarDays size={17} /> {dateLabel(confirmed.date)} at {confirmed.time}</span><span><Heart size={17} /> {confirmed.guests} {confirmed.guests === 1 ? 'guest' : 'guests'} · {confirmed.area}</span></div><Button onClick={() => navigate('/')}>Back to home <ArrowRight size={17} /></Button><small className="confirmation-fine">Concept demo: no real booking or payment was sent to Baly Beach Resort.</small></div> : <><div className="reservation-form-wrap"><div className="form-heading"><DemoPill /><h2>Let’s make a <em>plan.</em></h2><p>Choose the details and we’ll save your sample reservation.</p></div><form onSubmit={submit} className="reservation-form"><div className="form-section-label"><span>01</span> YOUR VISIT</div><div className="form-row"><label>Date<input type="date" required min={today} value={date} onChange={e => setDate(e.target.value)} /></label><label>Guests<select value={guests} onChange={e => setGuests(Number(e.target.value))}>{Array.from({ length: 8 }, (_, i) => <option value={i + 1} key={i}>{i + 1} {i ? 'guests' : 'guest'}</option>)}</select></label></div><label className="field-label">Where would you like to sit?</label><div className="area-options">{reservationAreas.map(option => <button type="button" className={area === option ? 'choice-active' : ''} onClick={() => setArea(option)} key={option}><span className="radio-dot" />{option}</button>)}</div><label className="field-label">Choose a time</label><div className="time-options">{reservationTimes.map(option => <button type="button" className={time === option ? 'choice-active' : ''} onClick={() => setTime(option)} key={option}>{option}</button>)}</div><div className="form-section-label section-two"><span>02</span> YOUR DETAILS</div><div className="form-row"><label>Your name<input required placeholder="Full name" value={name} onChange={e => setName(e.target.value)} /></label><label>Phone number<input required type="tel" placeholder="0800 000 0000" value={phone} onChange={e => setPhone(e.target.value)} /></label></div>{error && <p className="form-error">{error}</p>}<Button type="submit" className="reserve-submit">Confirm demo reservation <ArrowRight size={18} /></Button><p className="form-disclaimer"><ShieldCheck size={15} /> No payment is collected. Availability and seating are illustrative.</p></form></div><aside className="reservation-summary"><div className="summary-top"><span>YOUR VISIT AT A GLANCE</span><Sparkles size={21} /></div><div className="summary-photo" style={{ backgroundImage: `url(${loungeImage})` }} /><h3>A day to look forward to.</h3><div className="summary-row"><CalendarDays size={18} /><span><small>DATE & TIME</small>{date ? dateLabel(date) : 'Choose a date'}, {time}</span></div><div className="summary-row"><Heart size={18} /><span><small>PARTY</small>{guests} {guests === 1 ? 'guest' : 'guests'} · {area}</span></div><div className="summary-row"><CheckCircle2 size={18} /><span><small>DEMO AVAILABILITY</small>{Math.max(0, 20 - occupied)} of 20 sample seats left</span></div><div className="summary-bottom"><strong>Good to know</strong><p>Use fictional details. Demo bookings are shared with staff. Actual facilities, capacity and policies await Baly Beach approval.</p></div></aside></>}</div></>
}

function OrderTracking({ navigate, reference }: { navigate: Navigate; reference: string }) {
  const demo = useDemo()
  const order = demo.orders.find(o => o.id === reference)
  if (!order) return <div className="missing-page container"><ShoppingBag size={40} /><h1>Order not found</h1><p>Check the tracking link. The demo may have been reset.</p><Button onClick={() => navigate('/table/012')}>Try Table 012 <ArrowRight size={17} /></Button></div>
  const statuses = order.lines.map(line => line.status)
  const complete = statuses.every(s => s === 'delivered')
  const ready = statuses.every(s => s === 'ready' || s === 'delivered')
  const active = statuses.some(s => s === 'preparing' || s === 'ready' || s === 'delivered')
  const heading = complete ? 'Delivered' : ready ? 'Ready for delivery' : statuses.includes('delivered') ? 'Part of your order has arrived' : statuses.includes('ready') ? 'Part of your order is ready' : active ? 'Being prepared' : 'Order received'
  const message = ready ? 'All remaining items are ready for floor staff to bring over.' : active ? 'Follow the kitchen and bar updates below.' : 'Your ticket is with the team. You’ll see updates here as staff start each item.'
  return <div className="tracking-page"><div className="container tracking-container"><button className="back-link" onClick={() => navigate(`/table/${order.table}`)}><ArrowLeft size={17} /> Back to menu</button><div className="tracking-header" aria-live="polite"><span className="success-icon"><Check size={31} /></span><DemoPill /><h1>{order.paymentStatus === 'pending_cash' ? <>Your order is <em>waiting.</em></> : <>Table {order.table} · <em>{heading}</em></>}</h1><p>{order.paymentStatus === 'pending_cash' ? 'Show your reference to the cashier. Preparation begins after they record your cash payment.' : complete ? 'Your items have been delivered. Thanks for spending some time with us.' : message}</p></div><div className="round-actions"><Button onClick={()=>navigate('/table/'+order.table)}>Order more <Plus size={16}/></Button></div><Visit table={order.table} current={order.id} navigate={navigate}/><div className="tracking-grid"><div className="tracking-main"><div className="tracking-card"><div className="tracking-card-top"><div><small>ORDER REFERENCE</small><strong>{order.reference}</strong></div><span className={`status-badge ${order.paymentStatus === 'pending_cash' ? 'status-pending' : 'status-paid'}`}>{order.paymentStatus === 'pending_cash' ? 'AWAITING CASH' : 'DEMO PAID'}</span></div><div className="progress-steps">{[['Placed', true], ['Paid', order.paymentStatus === 'paid'], ['Preparing', active], ['Ready', ready], ['Delivered', complete]].map(([label, done], i) => <div className={`progress-step ${done ? 'is-done' : ''}`} key={String(label)}><span>{done ? <Check size={14} /> : i + 1}</span><small>{label}</small></div>)}</div><div className="tracking-items"><h3>Your items</h3>{order.lines.map((line, i) => <div key={`${line.id}-${i}`}><span>{line.quantity} × {getItem(line.id)?.name}</span><span className="line-state">{order.paymentStatus === 'pending_cash' ? 'Awaiting payment' : ({queued:'Received',preparing:'Preparing',ready:'Ready',delivered:'Delivered'})[line.status]}</span></div>)}</div></div><div className="help-card"><span className="round-icon"><Bell size={20} /></span><div><strong>Need a hand?</strong><p>Let the team know you need assistance at your table.</p></div><Button variant="outline" disabled={!!order.assistanceRequested} onClick={() => requestAssistance(order.id)}>{order.assistanceRequested ? 'Request sent' : 'Request help'}</Button></div></div><aside className="tracking-side"><h3>Order details</h3><div><span>Table</span><strong>{order.table}</strong></div><div><span>Placed</span><strong>{timeLabel(order.createdAt)}</strong></div><div><span>Payment</span><strong>{order.paymentMethod === 'cash' ? 'Cash at cashier' : 'Simulated card'}</strong></div><div className="tracking-total"><span>Total</span><strong>{formatNaira(order.total)}</strong></div><div className="tracking-demo-note"><Sparkles size={17} /> Updates appear as the staff demo processes this order.</div></aside></div></div></div>
}

function QrStands({ navigate }: { navigate: Navigate }) {
  const [count, setCount] = useState(12)
  return <div className="qr-page container"><button className="back-link" onClick={() => navigate('/staff')}><ArrowLeft size={17} /> Staff demo</button><div className="qr-heading"><div><DemoPill /><h1>Every table, <em>connected.</em></h1><p>Generate numbered QR stands for the demo. Print a prototype and scan it before producing a full set.</p></div><div className="qr-controls"><label>TABLES <select value={count} onChange={e => setCount(Number(e.target.value))}>{[6, 12, 24, 36, 60].map(n => <option key={n} value={n}>{n}</option>)}</select></label><Button onClick={() => window.print()}><Printer size={17} /> Print stands</Button></div></div><div className="qr-warning"><Sparkles size={18} /> QR codes use this site’s current address. Deploy to a public URL and test on a phone before printing production stands.</div><div className="qr-grid">{Array.from({ length: count }, (_, i) => { const number = String(i + 1).padStart(3, '0'); return <div className="qr-stand" key={number}><Brand /><small>YOUR TABLE IS READY</small><QRCodeSVG value={`${window.location.origin}/table/${number}`} size={168} marginSize={4} bgColor="#ffffff" fgColor="#000000" level="H" /><h2>TABLE {number}</h2><p>Scan to view the menu<br />and order from your phone.</p><span>BALY BEACH · ENUGU</span></div> })}</div></div>
}

type StaffRole = 'overview' | 'kitchen' | 'bar' | 'waiter' | 'cashier' | 'reception' | 'inventory' | 'daily'
const roleLabels: Record<StaffRole, string> = { overview: 'Overview', kitchen: 'Kitchen', bar: 'Bar', waiter: 'Floor service', cashier: 'Cashier', reception: 'Reception', daily:'Daily inventory', inventory: 'Menu availability' }
const roles: { key: StaffRole; icon: React.ComponentType<{ size?: number }> }[] = [
  { key: 'overview', icon: LayoutDashboard }, { key: 'daily', icon: ReceiptText }, { key: 'kitchen', icon: UtensilsCrossed }, { key: 'bar', icon: GlassWater }, { key: 'waiter', icon: Bell }, { key: 'cashier', icon: CreditCard }, { key: 'reception', icon: CalendarDays }, { key: 'inventory', icon: ShoppingBag },
]

function Incoming({orders,open}: {orders: Order[];open: () => void}) {
  const seen = useRef(new Set(orders.map(o=>o.id)))
  const [notice, notify] = useState('')
  useEffect(() => {
    const fresh = orders.filter(o=>!seen.current.has(o.id))
    seen.current = new Set(orders.map(o=>o.id))
    if (fresh.length) notify(fresh.map(o=>'New order · Table '+o.table+' · '+formatNaira(o.total)).join(' / '))
  },[orders])
  return <div role="status" aria-live="polite">{notice && <div className="arrival"><Bell size={20}/><button onClick={()=>{open();notify('');window.scrollTo(0,0)}}>{notice} · View orders</button><button aria-label="Dismiss" onClick={()=>notify('')}><X size={18}/></button></div>}</div>
}

function Tickets({orders,select}: {orders: Order[];select:(role: StaffRole)=>void}) {
  const open = orders.filter(o=>o.lines.some(l=>l.status!=='delivered')).reverse()
  return <section className="tickets">
    <div className="ticket-head"><div><h2>Live orders · {open.length}</h2><p>{open.length ? 'Update each item as it moves through service.' : 'Scan Table 012 to send a test order here.'}</p></div><TableCode /></div>
    {open.map(o=><article key={o.id}><div className="ticket-row"><strong>Table {o.table} · {o.reference}</strong><span>{Math.max(0,Math.floor((Date.now()-Date.parse(o.createdAt))/60000))} min waiting · {formatNaira(o.total)}</span></div>
      {o.lines.map((l,i)=>{
        if(l.status==='delivered') return null
        const item=getItem(l.id)
        const next=({queued:'preparing',preparing:'ready',ready:'delivered',delivered:null} as const)[l.status]
        return <div className="ticket-row" key={i}><span>{l.quantity} × {item?.name}<small>{l.status==='ready' ? 'Floor service' : item?.department === 'bar' ? 'Bar' : 'Kitchen'} · {o.paymentStatus==='paid' ? l.status : 'Awaiting cash'}</small></span>
          {o.paymentStatus==='paid' && next && <button onClick={()=>updateLine(o.id,i,next)}>{next==='preparing'?'Start preparing':next==='ready'?'Mark ready':'Mark delivered'}</button>}
        </div>
      })}
      {o.paymentStatus==='pending_cash' && <button onClick={()=>select('cashier')}>Open cashier</button>}
    </article>)}
  </section>
}

function Staff({ navigate }: { navigate: Navigate }) {
  const demo = useDemo()
  const [role, setRole] = useState<StaffRole>('overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [search, setSearch] = useState('')
  const paidOrders = demo.orders.filter(o => o.paymentStatus === 'paid')
  const cashOrders = demo.orders.filter(o => o.paymentStatus === 'pending_cash')
  const revenue = paidOrders.reduce((sum, o) => sum + o.total, 0)
  const pending = paidOrders.filter(o => o.lines.some(l => l.status !== 'delivered'))
  const queue = (department: Department) => paidOrders.flatMap(order => order.lines.map((line, index) => ({ order, line, index })).filter(({ line }) => getItem(line.id)?.department === department && line.status !== 'delivered')).filter(({ order }) => order.reference.toLowerCase().includes(search.toLowerCase()) || order.table.includes(search))
  const kitchenQueue = queue('kitchen')
  const barQueue = queue('bar')
  function selectRole(next: StaffRole) { setRole(next); setMobileNav(false); setSearch('') }
  return <div className="staff-app"><aside className={`staff-sidebar ${mobileNav ? 'sidebar-open' : ''}`}><button className="plain staff-logo" onClick={() => navigate('/')}><Brand light /></button><div className="sidebar-label">WORKSPACE</div><div className="sidebar-nav">{roles.map(({ key, icon: Icon }) => <button className={role === key ? 'sidebar-selected' : ''} onClick={() => selectRole(key)} key={key}><Icon size={19} />{roleLabels[key]}{key === 'cashier' && cashOrders.length > 0 && <span className="sidebar-count">{cashOrders.length}</span>}</button>)}</div><div className="sidebar-bottom"><div className="sidebar-demo-card"><Sparkles size={20} /><strong>Explore the guest flow</strong><p>Place a sample order at Table 012 and watch it appear here.</p><button onClick={() => navigate('/table/012')}>Try as a guest <ArrowUpRight size={16} /></button></div><div className="sidebar-profile"><span>BB</span><div><strong>Baly Beach</strong><small>Concept workspace</small></div><ChevronDown size={15} /></div></div></aside><div className="staff-content"><header className="staff-header"><div className="staff-header-left"><button className="staff-mobile-button plain" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle staff navigation"><MenuIcon /></button><span>OPERATIONS <span className="header-slash">/</span> {roleLabels[role].toUpperCase()}</span></div><div><span className="staff-live"><span className="pulse-dot" /> DEMO MODE</span><button className="staff-header-icon" aria-label="Recent activity" onClick={() => selectRole('overview')}><Bell size={19} /></button><button className="plain" onClick={() => logout().catch(() => window.alert('Sign out failed. Try again.'))}>Sign out</button></div></header><main className="staff-main"><Incoming orders={demo.orders} open={()=>selectRole('overview')}/><div className="staff-title-row"><div><div className="staff-date">{currentDateLabel.toUpperCase()}</div><h1>{role === 'overview' ? <>Good day, <em>team.</em></> : roleLabels[role]}</h1><p>{role === 'overview' ? 'Here’s a live look at your concept workspace.' : role === 'cashier' ? 'Record cash before an order reaches the preparation team.' : role === 'reception' ? 'Find bookings and check guests in.' : role === 'inventory' ? 'Control which sample menu items guests can order.' : 'Keep service moving, one item at a time.'}</p></div><button className="visit-site" onClick={() => navigate('/')}><span>View guest site</span><ArrowUpRight size={18} /></button></div><div className="staff-warning"><Sparkles size={18} /><span><strong>Concept demonstration</strong> · Orders sync across devices every few seconds. Payments and staff roles are simulated.</span></div>
    {role === 'daily' && <DailyInventory/>}
    {role === 'overview' && <><Tickets orders={demo.orders} select={selectRole}/><div className="metric-grid"><Metric icon={<CreditCard size={20} />} label="PAID · RECENT ORDERS" value={formatNaira(revenue)} hint={`${paidOrders.length} paid orders`} /><Metric icon={<ShoppingBag size={20} />} label="ACTIVE ORDERS" value={String(pending.length).padStart(2, '0')} hint="In preparation or delivery" /><Metric icon={<CalendarDays size={20} />} label="RESERVATIONS" value={String(demo.reservations.length).padStart(2, '0')} hint={`${demo.reservations.filter(r => r.status === 'confirmed').length} awaiting arrival`} /><Metric icon={<Clock3 size={20} />} label="AWAITING CASH" value={String(cashOrders.length).padStart(2, '0')} hint="Not sent to kitchen or bar" /></div><div className="staff-grid"><div className="panel"><PanelHeader title="Recent orders" subtitle="A snapshot of table activity" action="See cashier" onAction={() => selectRole('cashier')} /><div className="order-table"><div className="order-table-head"><span>REFERENCE</span><span>TABLE</span><span>AMOUNT</span><span>STATUS</span></div>{demo.orders.slice(0, 6).map(o => <div className="order-table-row" key={o.id}><strong>{o.reference}</strong><span>Table {o.table}</span><span>{formatNaira(o.total)}</span><span className={`mini-status ${o.paymentStatus === 'paid' ? 'green' : 'amber'}`}>{o.lines.every(l=>l.status==='delivered') ? 'Delivered' : o.paymentStatus === 'paid' ? 'Paid' : 'Cash due'}</span></div>)}{demo.orders.length === 0 && <Empty text="No orders yet. Try the Table 012 guest demo to create one." />}</div></div><div className="panel activity-panel"><PanelHeader title="Activity" subtitle="Latest demo updates" /><div className="activity-list">{demo.activity.slice(0, 6).map(a => <div className="activity-item" key={a.id}><span className="activity-dot" /><div><strong>{a.message}</strong><small>{timeLabel(a.at)}</small></div></div>)}{demo.activity.length === 0 && <Empty text="Updates will appear here as you try the demo." />}</div></div></div><div className="quick-links"><div><span className="round-icon"><ShoppingBag size={21} /></span><strong>See it from the guest’s side</strong><p>Order something and then process it from the team view.</p></div><div className="quick-actions"><Button variant="outline" onClick={() => navigate('/table/012')}>Order at Table 012 <ArrowUpRight size={17} /></Button><Button variant="outline" onClick={() => navigate('/qr-stands')}>Table QR codes <ArrowUpRight size={17} /></Button></div></div><button className="reset-button" onClick={() => { if (window.confirm('Clear orders, daily inventory, reservations and availability for every device?')) resetDemo() }}>Reset demo data</button></>}
    {(role === 'kitchen' || role === 'bar') && <><div className="queue-top"><div className="queue-stats"><span className="round-icon">{role === 'kitchen' ? <UtensilsCrossed size={22} /> : <GlassWater size={22} />}</span><div><strong>{(role === 'kitchen' ? kitchenQueue : barQueue).length} items in queue</strong><small>Only paid items appear here</small></div></div><label className="search-box"><Search size={17} /><input placeholder="Search table or order" value={search} onChange={e => setSearch(e.target.value)} /></label></div><div className="queue-grid">{(role === 'kitchen' ? kitchenQueue : barQueue).map(({ order, line, index }) => <div className="queue-card" key={`${order.id}-${index}`}><div className="queue-card-top"><span>TABLE {order.table}</span><span className={`mini-status ${line.status === 'ready' ? 'green' : line.status === 'preparing' ? 'blue' : 'amber'}`}>{line.status}</span></div><h3>{line.quantity} × {getItem(line.id)?.name}</h3><p>{order.reference} · Ordered {timeLabel(order.createdAt)}</p><div className="queue-card-bottom"><span><Clock3 size={15} /> {timeLabel(order.paidAt || order.createdAt)}</span>{line.status !== 'ready' && <Button onClick={() => updateLine(order.id, index, line.status === 'queued' ? 'preparing' : 'ready')}>{line.status === 'queued' ? 'Start preparing' : 'Mark ready'} <ArrowRight size={16} /></Button>}{line.status === 'ready' && <span className="ready-label"><CheckCircle2 size={16} /> Awaiting waiter</span>}</div></div>)}{(role === 'kitchen' ? kitchenQueue : barQueue).length === 0 && <Empty large text="Nothing in the queue. Paid guest orders will show up here." />}</div></>}
    {role === 'waiter' && <><div className="queue-top"><div className="queue-stats"><span className="round-icon"><Bell size={22} /></span><div><strong>{paidOrders.flatMap(o => o.lines).filter(l => l.status === 'ready').length} items ready for service</strong><small>{demo.orders.filter(o => o.assistanceRequested).length} assistance requests</small></div></div></div><div className="queue-grid">{demo.orders.filter(o => o.assistanceRequested).map(o => <div className="queue-card assistance-card" key={`help-${o.id}`}><div className="queue-card-top"><span>TABLE {o.table}</span><span className="mini-status amber">NEEDS HELP</span></div><h3>Guest assistance requested</h3><p>{o.reference} · Check in with this table.</p><Button onClick={() => resolveAssistance(o.id)}>Mark resolved <Check size={16} /></Button></div>)}{paidOrders.flatMap(order => order.lines.map((line, index) => ({ order, line, index }))).filter(({ line }) => line.status === 'ready').map(({ order, line, index }) => <div className="queue-card" key={`${order.id}-${index}`}><div className="queue-card-top"><span>TABLE {order.table}</span><span className="mini-status green">READY</span></div><h3>{line.quantity} × {getItem(line.id)?.name}</h3><p>{order.reference} · Ready for collection</p><Button onClick={() => updateLine(order.id, index, 'delivered')}>Mark delivered <Check size={16} /></Button></div>)}{!demo.orders.some(o => o.assistanceRequested) && !paidOrders.some(o => o.lines.some(l => l.status === 'ready')) && <Empty large text="All clear. Ready items and guest requests will show up here." />}</div></>}
    {role === 'cashier' && <><div className="queue-top"><div className="queue-stats"><span className="round-icon"><ReceiptText size={22} /></span><div><strong>{cashOrders.length} pending cash orders</strong><small>Verify the exact amount received before recording cash</small></div></div></div><div className="queue-grid">{cashOrders.map(order => <div className="queue-card cashier-card" key={order.id}><div className="queue-card-top"><span>TABLE {order.table}</span><span className="mini-status amber">CASH DUE</span></div><h3>{order.reference}</h3><p>{order.lines.map(l => `${l.quantity} × ${getItem(l.id)?.name}`).join(', ')}</p><div className="cash-total"><span>AMOUNT TO COLLECT</span><strong>{formatNaira(order.total)}</strong></div><Button onClick={() => { if (window.confirm(`Record ${formatNaira(order.total)} cash collected for ${order.reference}?`)) collectCash(order.id) }}>Record exact cash received <Check size={16} /></Button></div>)}{cashOrders.length === 0 && <Empty large text="No cash is pending. Guests can choose cash at checkout to try this flow." />}</div></>}
    {role === 'reception' && <><div className="queue-top"><div className="queue-stats"><span className="round-icon"><CalendarDays size={22} /></span><div><strong>{demo.reservations.length} reservations</strong><small>Search a name or reference to check in</small></div></div><label className="search-box"><Search size={17} /><input placeholder="Search guest or reference" value={search} onChange={e => setSearch(e.target.value)} /></label></div><div className="queue-grid">{demo.reservations.filter(r => `${r.name} ${r.reference}`.toLowerCase().includes(search.toLowerCase())).map(r => <div className="queue-card reception-card" key={r.id}><div className="queue-card-top"><span>{r.reference}</span><span className={`mini-status ${r.status === 'arrived' ? 'green' : 'amber'}`}>{r.status}</span></div><h3>{r.name}</h3><p>{dateLabel(r.date)} · {r.time} · {r.guests} guests · {r.area}</p><p>{r.phone}</p>{r.status === 'confirmed' && <Button onClick={() => checkIn(r.id)}>Check guest in <Check size={16} /></Button>}</div>)}{demo.reservations.length === 0 && <Empty large text="No reservations yet. Make a sample booking from the guest site." />}</div></>}
    {role === 'inventory' && <><div className="queue-top"><div className="queue-stats"><span className="round-icon"><ShoppingBag size={22} /></span><div><strong>Menu availability</strong><small>{menu.length - demo.unavailable.length} of {menu.length} sample items available</small></div></div></div><div className="inventory-grid">{menu.map(item => <div className="inventory-item" key={item.id}><img src={item.image} alt="" /><div><strong>{item.name}</strong><small>{item.category} · {formatNaira(item.price)}</small></div><button className={`availability-toggle ${!demo.unavailable.includes(item.id) ? 'on' : ''}`} onClick={() => setAvailability(item.id, demo.unavailable.includes(item.id))} aria-label={`Mark ${item.name} ${demo.unavailable.includes(item.id) ? 'available' : 'unavailable'}`} aria-pressed={!demo.unavailable.includes(item.id)}><span /></button><span className="availability-text">{demo.unavailable.includes(item.id) ? 'Sold out' : 'Available'}</span></div>)}</div></>}
    </main></div>{mobileNav && <button className="mobile-nav-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}</div>
}

function Metric({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint: string }) { return <div className="metric-card"><span className="metric-icon">{icon}</span><small>{label}</small><strong>{value}</strong><span>{hint}</span></div> }
function PanelHeader({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction?: () => void }) { return <div className="panel-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <button onClick={onAction}>{action} <ArrowUpRight size={15} /></button>}</div> }
function Empty({ text, large }: { text: string; large?: boolean }) { return <div className={`empty-state ${large ? 'empty-large' : ''}`}><span className="empty-icon"><ShoppingBag size={24} /></span><p>{text}</p></div> }

function Login({onLogin}: {onLogin: () => void}) {
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  return <main className="desk-login"><form onSubmit={async e => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password'))
    setBusy(true)
    try { await login(password); onLogin() }
    catch (err) { setError(err instanceof Error ? err.message : 'Please retry.') }
    finally { setBusy(false) }
  }}>
    <Brand /><h1>Staff sign in</h1>
    <label>Admin password<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p role="alert" className="form-error">{error}</p>}
    <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
    <a href="/menu">Back to menu</a>
  </form></main>
}

function App() {
  const { path, navigate } = usePath()
  const [ready,setReady] = useState('')
  const [error,setError] = useState('')
  const [attempt,retry] = useState(0)
  const staff = ['/staff','/admin','/qr-stands'].includes(path)
  const tracked = staff || path.startsWith('/order/')
  useEffect(() => {
    let active = true
    let timer = 0
    setReady('')
    setError('')
    if (!tracked && !path.startsWith('/table/') && path !== '/menu') return
    async function sync() {
      try {
        await refresh(path)
        if (!active) return
        setReady(path)
        setError('')
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Connection lost.')
        if (staff) { clearDesk(); setReady(''); return }
      }
      timer = window.setTimeout(sync, tracked || path.startsWith('/table/') ? 3000 : 15000)
    }
    void sync()
    return () => { active = false; clearTimeout(timer); clearDesk() }
  },[path,staff,tracked,attempt])
  if (path === '/qr/012') return <main className="desk-login"><div className="solo-code"><Brand /><TableCode /><p>Choose food and drinks, then review your order.</p></div></main>
  if (tracked && ready !== path) {
    if (staff && error === 'Please sign in.') return <Login onLogin={() => retry(n => n+1)} />
    return <main className="missing-page container">{error || 'Connecting…'} {error && <Button onClick={() => retry(n=>n+1)}>Retry</Button>}</main>
  }
  if (path === '/admin' || path === '/staff') return <Staff navigate={navigate} />
  const table = path.match(/^\/table\/([A-Za-z0-9-]+)$/)?.[1]
  const orderRef = path.match(/^\/order\/([A-Za-z0-9-]+)$/)?.[1]
  return <><Header navigate={navigate} active={path} /><main>{path === '/' ? <Home navigate={navigate} /> : path === '/menu' || table ? <MenuPage key={table||'012'} navigate={navigate} table={table} /> : path === '/reserve' ? <ReservationPage navigate={navigate} /> : path === '/qr-stands' ? <QrStands navigate={navigate} /> : orderRef ? <>{error && <p role="alert">Reconnecting to the order desk…</p>}<OrderTracking navigate={navigate} reference={orderRef} /></> : <div className="missing-page container"><h1>We couldn’t find that page.</h1><Button onClick={() => navigate('/')}>Go home <ArrowRight size={17} /></Button></div>}</main><Footer navigate={navigate} /></>
}

export default App


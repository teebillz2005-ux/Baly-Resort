import {ArrowLeft,Bell,Check,Plus,ReceiptText,Utensils,GlassWater,ConciergeBell} from 'lucide-react'
import {formatNaira,getItem,requestAssistance} from './store'
import type {Order} from './model'
import {Visit} from './Service'

function Cooking({drink}:{drink:boolean}){
 return <svg className="cooking" viewBox="0 0 156 98" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <ellipse cx="78" cy="92" rx="47" ry="3" fill="#071f1b" stroke="none" opacity=".4"/>
  {drink?<g>
    <path d="M52 32H104L98 87H58Z" fill="#285e51"/>
    <path d="M57 50Q68 44 78 50T99 50L95 83H61Z" fill="#eca260" stroke="none"/>
    <path d="M79 62L94 12H112"/>
    <circle cx="54" cy="30" r="15" fill="#aec981"/><path d="M54 15V45M39 30H69M44 20L64 40M44 40L64 20"/>
    {[67,77,88].map(x=><circle className="bubble" key={x} cx={x} cy="72" r="2" style={{animationDelay:-x/13+'s'}}/>)}
  </g>:<g>
    {[51,71,91].map((x,i)=><path className="steam" key={x} d={'M'+x+' 42q8 -8 0 -15t0 -15'} style={{animationDelay:-i*.6+'s'}}/>)}
    <path d="M47 85Q54 75 60 85T73 85T86 85T99 85" stroke="#ff9d60" strokeWidth="5"/>
    <g className="simmer"><path d="M25 52H115Q111 74 90 74H50Q31 74 25 52Z" fill="#42836d"/><path d="M115 53L145 40" strokeWidth="7"/>
    <path d="M33 51Q41 32 58 48Q70 31 81 47Q96 35 108 51" fill="#e59858"/><path d="M64 47q-3-15-18-13q3 12 18 13" fill="#97bf88"/></g>
  </g>}
 </svg>
}

export function GuestTicket({order,navigate}:{order:Order;navigate:(url:string)=>void}){
 const {lines,table}=order
 const cash=order.paymentStatus==='pending_cash'
 const done=lines.every(l=>l.status==='delivered')
 const ready=lines.every(l=>l.status==='delivered'||l.status==='ready')
 const cooking=lines.filter(l=>l.status==='preparing')
 const drink=cooking.length>0&&cooking.every(l=>getItem(l.id)?.department==='bar')
 const both=!drink&&cooking.some(l=>getItem(l.id)?.department==='bar')
 const partial=lines.some(l=>l.status==='ready'||l.status==='delivered')
 const phase=cash?0:done?4:ready?3:cooking.length||partial?2:1
 const title=cash?'One last step':done?'Enjoy your order!':ready?'Ready for your table':drink?'Mixing your drinks':both?'Cooking & mixing':cooking.length?'Cooking your food':partial?'Part of your order is ready':'Order received'
 const message=cash?'Show this reference to the cashier. We’ll start once payment is confirmed.':done?'Everything has been delivered to Table '+table+'.':ready?'Your order is ready for the team to bring over.':partial?'Some items are ready or already at your table. Follow each one below.':cooking.length?'We’ll update this screen as soon as an item is ready.':'Your order is in the queue. You’ll see when preparation starts.'
 const Icon=cash?ReceiptText:done?Check:ready||partial?ConciergeBell:lines.every(l=>getItem(l.id)?.department==='bar')?GlassWater:Utensils
 const placed=new Date(order.createdAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lagos'})
 return <div className="guest-ticket">
  <div className="ticket-top"><button onClick={()=>navigate('/table/'+table)}><ArrowLeft size={16}/> Menu</button><b>Table {table}</b><span>Demo</span></div>
  <section className="tracking-header seaside" key={phase}>
   {cooking.length?<Cooking drink={drink}/>:<div className="ticket-icon"><Icon size={36} strokeWidth={1.6}/></div>}
   <div role="status"><h1>{title}</h1><p>{message}</p></div>
   {cash?<strong>{order.reference} · {formatNaira(order.total)}</strong>:<ol>{['Received','Preparing','Ready','Delivered'].map((s,i)=><li key={s} aria-current={phase===i+1?'step':undefined} className={phase>i?'reached':''}>{s}</li>)}</ol>}
  </section>
  <section className="plate-list">
   <div className="ticket-top"><b>Your order</b><small>Placed at {placed}</small></div>
   {lines.map(l=>{
     const item=getItem(l.id)
     return <div className="plate" key={l.id}><img src={item?.image} alt=""/><div><b>{l.quantity} × {item?.name}</b>
      <span aria-live="polite" data-phase={cash?'cash':l.status}>{cash?'Waiting for payment':({queued:'In the queue',preparing:item?.department==='bar'?'Mixing at the bar':'Preparing in the kitchen',ready:'Ready for pickup',delivered:'Delivered'})[l.status]}</span></div>
     </div>
   })}
   <div className="ticket-top"><small>{order.reference} · {cash?'Cash due':order.paymentMethod==='cash'?'Cash recorded':'Demo paid'}</small><b>{formatNaira(order.total)}</b></div>
  </section>
  {!order.closed&&<div className="ticket-buttons"><button disabled={!!order.assistanceRequested} onClick={()=>requestAssistance(order.id)}><Bell size={17}/>{order.assistanceRequested?'Help requested':'Request help'}</button><button onClick={()=>navigate('/table/'+table)}>Order more <Plus size={17}/></button></div>}
  <Visit table={table} current={order.id} navigate={navigate}/>
 </div>
}

import {useState} from 'react'
import {QRCodeSVG} from 'qrcode.react'
import {menu as presets,eventStart,serviceDay,type BeachEvent} from './model'
import {formatNaira,reserveEvent,sendPhoto,submit,useDemo} from './store'
import './Events.css'

const when=(e:BeachEvent)=>new Date(eventStart(e)).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lagos'})
const link=(id:string)=>location.origin+'/events/'+id
const failure=(e:unknown)=>e instanceof Error?e.message:'Please try again.'

export function PhotoPicker({image,choose,uploadState}:{image:string;choose:(s:string)=>void;uploadState:(b:boolean)=>void}){
 const [loading,set]=useState(false)
 async function upload(file:File){
  set(true);uploadState(true)
  try{
   if(file.size>15000000)throw Error('Choose a photo under 15 MB.')
   const photo=await createImageBitmap(file)
   const canvas=document.createElement('canvas'), ratio=Math.min(1,960/Math.max(photo.width,photo.height))
   canvas.width=Math.max(1,Math.round(photo.width*ratio));canvas.height=Math.max(1,Math.round(photo.height*ratio))
   canvas.getContext('2d')!.drawImage(photo,0,0,canvas.width,canvas.height);photo.close()
   let data=''
   for(const quality of [.84,.68,.48,.3]){
    data=canvas.toDataURL('image/jpeg',quality).split(',')[1]
    if(data.length<338000)break
   }
   if(!data||data.length>=338000)throw Error('Try a smaller photo.')
   choose(await sendPhoto(data))
  }catch(e){alert(failure(e))}finally{set(false);uploadState(false)}
 }
 return <div className="photo-pick"><img src={image} alt="Selected photo"/>
 <label>{loading?'Uploading…':'Upload public photo'}<input type="file" disabled={loading} accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);e.target.value=''}}/></label>
 <div className="photos">{presets.map(m=><button type="button" disabled={loading} key={m.id} aria-pressed={image===m.image} onClick={()=>choose(m.image)}><img src={m.image} alt={m.name}/></button>)}</div>
 </div>
}

function EventEditor({event,close}:{event?:BeachEvent;close:()=>void}){
 const [image,choose]=useState(event?.image||'/meals/sunset.webp')
 const [busy,lock]=useState(false)
 const [uploading,upload]=useState(false)
 const [error,show]=useState('')
 return <form className="editdish" onSubmit={async e=>{
  e.preventDefault();if(busy||uploading)return
  const f=Object.fromEntries(new FormData(e.currentTarget))
  lock(true)
  try{await submit('event',{...f,id:event?.id,revision:event?.revision,image,price:Number(f.price),capacity:Number(f.capacity)});close()}
  catch(err){show(failure(err))}finally{lock(false)}
 }}>
 <h2>{event?'Edit event':'New event'}</h2>
 <label>Event name<input required name="title" maxLength={65} defaultValue={event?.title}/></label>
 <label>What’s happening?<textarea name="description" required maxLength={300} defaultValue={event?.description}/></label>
 <div className="event-fields">
 <label>Date<input type="date" name="date" min={serviceDay()} required defaultValue={event?.date}/></label>
 <label>Start time (Enugu)<input type="time" name="time" required defaultValue={event?.time||'18:00'}/></label>
 <label>Venue<input name="venue" required maxLength={55} defaultValue={event?.venue||'Baly Beach Resort'}/></label>
 <label>Guest limit<input type="number" name="capacity" required min="1" max="500" defaultValue={event?.capacity||50}/></label>
 <label>Entry per person (₦)<input type="number" name="price" min="0" max="10000000" required defaultValue={event?.price??0}/></label>
 </div><small>Use 0 for free entry. Reservations are simulated. No payment is collected.</small>
 <PhotoPicker image={image} choose={choose} uploadState={upload}/>
 {error&&<p role="alert">{error}</p>}
 <div className="opbar"><button disabled={busy||uploading}>Publish event</button><button type="button" className="subtle" onClick={close}>Cancel</button></div></form>
}
export function EventDesk({startAdd=false}:{startAdd?:boolean}){
 const {events=[],reservations}=useDemo()
 const [editing,set]=useState<BeachEvent|null|undefined>(startAdd?null:undefined)
 const [copied,mark]=useState('')
 return <section className="ops"><div className="opbar"><h2>Event calendar</h2><button onClick={()=>set(null)}>+ Add event</button></div>
 {editing!==undefined&&<EventEditor event={editing??undefined} key={editing?.id||'add'} close={()=>set(undefined)}/>}
 {events.map(e=>{
  const list=reservations.filter(r=>r.eventId===e.id)
  const total=list.reduce((n,r)=>n+r.guests,0)
  const arrived=list.reduce((n,r)=>n+(r.status==='arrived'?r.guests:0),0)
  const live=!e.hidden&&e.upcoming
  return <article key={e.id}>
   <div className="dish"><img src={e.image} alt=""/><div><small>{e.hidden?'Hidden':live?'Published':'Past'} · {when(e)}</small><b>{e.title}</b>{e.venue} · {e.price?formatNaira(e.price):'Free'}</div></div>
   <progress value={total} max={e.capacity}/><p>{total} of {e.capacity} booked · {arrived} checked in</p>
   <div className="opbar">
    <button onClick={()=>{set(e);window.scrollTo(0,0)}}>{e.hidden?'Edit & republish':'Edit event'}</button>
    {live&&<><button className="subtle" onClick={async()=>{try{await navigator.clipboard.writeText(link(e.id));mark(e.id)}catch{prompt('Event address',link(e.id))}}}>{copied===e.id?'Copied':'Copy event link'}</button>
    <button className="subtle" onClick={()=>{if(confirm('Hide this listing? Existing reservations stay in Reception.'))submit('hideEvent',e.id,e.revision).catch(err=>alert(failure(err)))}}>Hide event</button></>}
   </div>
   {live&&<details><summary>Event QR code</summary><a href={link(e.id)} target="_blank" rel="noreferrer"><QRCodeSVG value={link(e.id)} size={192} level="H" marginSize={4}/><small>Open guest page</small></a></details>}
   <details><summary>Guest list · {list.length} reservations</summary>{list.map(r=><p key={r.id}>{r.name} · {r.guests} guests · {r.reference} · {r.status}</p>)}<small>Check guests in under Reception.</small></details>
  </article>
 })}</section>
}
function RSVP({event:e}:{event:BeachEvent}){
 const [requestId]=useState(()=>crypto.randomUUID())
 const [ref,set]=useState(''),[busy,lock]=useState(false),[err,show]=useState('')
 const [count,change]=useState(1)
 const left=e.capacity-(e.booked??0)
 if(ref)return <div className="event-receipt" role="status"><h2>You’re on the demo list</h2><b>{ref}</b><p>{count} guest{count===1?'':'s'} · Show this reference at reception. No payment taken.</p></div>
 if(left<=0)return <h2>Fully booked</h2>
 return <form className="ops" onSubmit={async ev=>{
  ev.preventDefault();if(busy)return
  const f=new FormData(ev.currentTarget)
  lock(true)
  try{set(await reserveEvent({id:e.id,revision:e.revision,requestId,name:f.get('name'),phone:f.get('phone'),guests:count}))}catch(error){show(failure(error))}finally{lock(false)}
 }}>
 <h2>Reserve a place</h2><p>Demo only. Use sample details. No payment or real booking.</p>
 <label>Name<input name="name" required maxLength={80}/></label>
 <label>Phone<input name="phone" type="tel" required maxLength={30}/></label>
 <label>Guests<select value={count} onChange={ev=>change(Number(ev.target.value))}>{Array.from({length:Math.min(left,8)},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
 {err&&<p role="alert">{err}</p>}
 <button disabled={busy||count>left}>{busy?'Saving…':'Confirm demo RSVP'} · {e.price?formatNaira(count*e.price):'Free'}</button></form>
}
export function Events({home=false,id}:{home?:boolean;id?:string}){
 const {events}=useDemo()
 const list=(events??[]).filter(e=>!id||e.id===id)
 if(home&&!list.length)return null
 return <section className="container happenings">
 <span className="eyebrow">BALY BEACH · ENUGU · DEMO</span>
 <h1>{id?list[0]?.title||'Event details':'What’s on at Baly'}</h1>
 {!events?'Loading events…':!list.length?<p>{id?'This event is no longer open.':'Check back soon for our next event.'}</p>:null}
 {list.slice(0,home?1:undefined).map(e=><article key={e.id}>
  <img src={e.image} alt=""/>
  <div><strong>{when(e)} WAT</strong>{!id&&<h2>{e.title}</h2>}
  <p>{e.description}</p><b>{e.venue}</b><p>{e.price?formatNaira(e.price)+' per guest':'Free entry'} · {e.capacity-(e.booked??0)} places left</p>
  {id?<RSVP event={e}/>:<a className="btn btn-dark" href={'/events/'+e.id}>{e.booked===e.capacity?'Fully booked':'View event & reserve'}</a>}</div>
 </article>)}
 {home&&<a href="/events">See all events →</a>}{id&&<a href="/events">← All events</a>}
 </section>
}

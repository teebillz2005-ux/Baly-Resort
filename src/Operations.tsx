import {useState} from 'react'
import {menu,getItem,formatNaira as money,useDemo,submit,setAvailability,updateLine,resolveAssistance} from './store'
import type {Order,MenuItem,Station} from './model'
import './Operations.css'
const minutes=(o:Order)=>Math.max(0,Math.floor((Date.now()-Date.parse(o.paidAt||o.createdAt))/60000))
const clock=(v:string)=>new Date(v).toLocaleString('en-GB',{timeZone:'Africa/Lagos',dateStyle:'short',timeStyle:'short'})
const error=(e:unknown)=>alert(e instanceof Error?e.message:'Check the connection.')
const sign=(n:number)=>(n>0?'+':'')+money(n)
function Filter({set}:{set:(s:string)=>void}){
 return <input type="search" aria-label="Filter tickets" placeholder="Table, reference or waiter" onChange={e=>set(e.target.value.toLowerCase().trim())}/>
}
function matches(o:Order,q:string,assigned=''){
 return [o.table,o.reference,assigned].some(s=>s.toLowerCase().includes(q))
}
export function Board({view,cash}:{view:'overview'|'kitchen'|'bar'|'waiter';cash:()=>void}){
 const {orders,assignments={}}=useDemo()
 const [q,set]=useState('')
 const [selected,pick]=useState('')
 const [stage,filter]=useState('All')
 const all=orders.filter(o=>!o.closed&&!o.voided).reverse()
 const groups=Array.from(new Set(all.map(o=>o.table))).map(table=>{
   const list=all.filter(o=>o.table===table)
   const lines=list.filter(o=>o.paymentStatus==='paid').flatMap(o=>o.lines)
   const labels=[...list.some(o=>o.assistanceRequested)?['Help']:[],...list.some(o=>o.paymentStatus==='pending_cash')?['Cash due']:[],...(['ready','queued','preparing'] as const).filter(k=>lines.some(l=>l.status===k)).map(k=>({queued:'New',preparing:'Preparing',ready:'Ready'})[k])]
   if(!labels.length)labels.push('Served')
   return {table,list,labels}
 })
 const filtered=groups.filter(g=>(stage==='All'||g.labels.includes(stage))&&g.list.some(o=>matches(o,q,assignments[o.table])))
 const focus=filtered.find(g=>g.table===selected)??filtered[0]
 const source=view==='overview'?focus?.list??[]:all.filter(o=>matches(o,q,assignments[o.table]))
 const lanes=view==='waiter'?['ready']:['queued','preparing','ready']
 const tickets=source.filter(o=>o.paymentStatus==='paid').sort((a,b)=>Date.parse(a.paidAt||a.createdAt)-Date.parse(b.paidAt||b.createdAt))
 return <section className="ops">
  <div className="opbar"><h2>{view==='overview'?groups.length+' open table'+(groups.length===1?'':'s'):'Service queue'}</h2><Filter set={set}/></div>
  {view==='overview'&&<>
    <div className="pills">{['All','New','Preparing','Ready','Cash due','Help','Served'].map(k=><button key={k} aria-pressed={stage===k} onClick={()=>filter(k)}>{k} · {groups.filter(g=>k==='All'||g.labels.includes(k)).length}</button>)}</div>
    <div className="tabletiles">{filtered.map(({table,list,labels})=><button key={table} aria-pressed={focus?.table===table} onClick={()=>pick(table)}>
      <b>Table {table}</b><small>{assignments[table]||'Unassigned'} · {list.length} order{list.length===1?'':'s'}</small>
      <strong>{money(list.reduce((n,o)=>n+o.total,0))}</strong>
      <div>{labels.map(k=><em key={k} data-state={k}>{k}</em>)}</div>
    </button>)}</div>
    {!focus?<p>No matching tables in service.</p>:<div className="opbar focusbar">
      <h2>Table {focus.table}</h2>
      <button onClick={()=>{const name=prompt('Waiter name',assignments[focus.table]||'');if(name)submit('table',focus.table,name,focus.list.at(-1)!.id).catch(error)}}>{assignments[focus.table]||'Assign waiter'}</button>
      {focus.labels.includes('Cash due')&&<button onClick={cash}>Open cashier</button>}
      {focus.labels.includes('Served')&&<button onClick={()=>{if(confirm('Close this visit and clear the table?'))submit('table',focus.table,null,focus.list.at(-1)!.id).catch(error)}}>Close visit</button>}
    </div>}
    {focus?.list.filter(o=>o.paymentStatus==='pending_cash').map(o=><p className="hold" key={o.id}>{o.reference} · {money(o.total)} awaiting cashier · {o.lines.map(l=>l.quantity+' × '+getItem(l.id)?.name).join(', ')}</p>)}
  </>}
  {(view==='overview'||view==='waiter')&&source.filter(o=>o.assistanceRequested).map(o=><div className="opbar hold" key={o.id}>Table {o.table} requested help · {o.reference}<button onClick={()=>resolveAssistance(o.id)}>Resolve</button></div>)}
  {(view!=='overview'||focus)&&<div className={'lanes '+(view==='waiter'?'floor':'')}>{lanes.map(lane=>{
   const cards=tickets.map(o=>({o,lines:o.lines.map((l,i)=>({...l,i:l.index??i})).filter(l=>l.status===lane&&(view==='overview'||view==='waiter'||getItem(l.id)?.department===view))})).filter(t=>t.lines.length)
   return <section key={lane} data-lane={lane}><h3>{lane==='queued'?'Incoming':lane==='ready'?'Ready for pickup':'Preparing'} · {cards.length}</h3>
    {!cards.length&&<small>Queue clear</small>}
    {cards.map(({o,lines})=><article key={o.id}><div className="opbar"><b>Table {o.table}</b><small className={minutes(o)>=15?'late':''}>{minutes(o)} min</small></div><small>{o.reference} · {assignments[o.table]||'Unassigned'}</small>
      {lines.map(l=><div className="prep" key={l.i}><small>{getItem(l.id)?.department}</small><strong>{l.quantity} × {getItem(l.id)?.name}</strong>
       {(lane!=='ready'||view==='overview'||view==='waiter')&&<button onClick={()=>updateLine(o.id,l.i,lane==='queued'?'preparing':lane==='preparing'?'ready':'delivered')}>{lane==='queued'?'Start preparing':lane==='preparing'?'Mark ready':'Mark delivered'}</button>}</div>)}
    </article>)}</section>
  })}</div>}
 </section>
}

function CashTicket({o}:{o:Order}){
 const [value,set]=useState('')
 const [busy,lock]=useState(false)
 const received=Number(value),change=received-o.total
 const sold=useDemo().unavailable.some(id=>o.lines.some(l=>l.id===id))
 async function pay(){
   if(busy||!confirm('Table '+o.table+' · '+o.reference+'\nReceived '+money(received)+' · Return '+money(change)+'\nConfirm cash counted and change handed back?'))return
   lock(true)
   try{await submit('collectCash',o.id,received,o.total)}catch(e){error(e)}finally{lock(false)}
 }
 return <article><div className="opbar"><b>Table {o.table}</b><strong>{money(o.total)}</strong></div><small>{o.reference} · {minutes(o)} min</small>
   {o.lines.map(l=><p key={l.id}>{l.quantity} × {getItem(l.id)?.name} · {money((l.unitPrice??getItem(l.id)!.price)*l.quantity)}</p>)}
   <label>Cash received (₦)<input type="number" value={value} min={o.total} onChange={e=>set(e.target.value)}/></label>
   <p>{sold?'Sold out · Do not collect cash':change<0?'Still due '+money(-change):'Return '+money(change)+' change'}</p>
   <div className="opbar"><button disabled={busy||sold||change<0||!Number.isSafeInteger(received)} onClick={pay}>Confirm cash</button><button className="subtle" disabled={busy} onClick={()=>{const why=prompt('Cancel unpaid ticket '+o.reference+'? Enter the reason.');if(why)submit('voidCash',o.id,why).catch(error)}}>Void unpaid</button></div>
 </article>
}
export function Cashier(){
 const {orders,assignments={},receipts=[],shifts=[],voids=[]}=useDemo()
 const [q,set]=useState(''),[count,enter]=useState('')
 const unpaid=orders.filter(o=>!o.voided&&o.paymentStatus==='pending_cash'&&matches(o,q,assignments[o.table])).reverse()
 const expected=receipts.reduce((n,r)=>n+r.amount,0),delta=Number(count)-expected
 const history=(rows:typeof receipts)=>rows.map(r=><p key={r.ref}>{clock(r.at)} · {r.ref} · Table {r.table} · {r.by} · Received {money(r.tender)} − change {money(r.tender-r.amount)} = <b>{money(r.amount)}</b></p>)
 return <section className="ops"><div className="opbar"><h2>Awaiting cash · {unpaid.length}</h2><Filter set={set}/></div>
 <div className="dishgrid">{unpaid.map(o=><CashTicket key={o.id} o={o}/>)}</div>
 <article><h2>Open drawer · {money(expected)}</h2><p>Count net cash from sales only. Exclude opening float and simulated card payments.</p>
 <div className="opbar"><input type="number" aria-label="Cash counted" placeholder="Counted cash (₦)" value={count} onChange={e=>enter(e.target.value)}/><b>{count?'Variance '+sign(delta):''}</b>
 <button disabled={!receipts.length||!count||!Number.isSafeInteger(Number(count))||Number(count)<0} onClick={async()=>{
 const why=delta?prompt('Variance '+sign(delta)+'. Explain the discrepancy.'):''
 if((delta&&!why)||!confirm('Close this cash shift? Pending orders stay unpaid.'))return
 try{await submit('closeShift',Number(count),expected,receipts[0].ref,why);enter('')}catch(e){error(e)}
 }}>Close shift</button></div>{history(receipts)}</article>
 <h2>Shift history</h2>{shifts.map(s=><details key={s.at}><summary>{clock(s.at)} · {s.by} · Expected {money(s.expected)} · Counted {money(s.counted)} · Variance {sign(s.counted-s.expected)}</summary><p>{s.reason}</p>{history(s.receipts)}</details>)}
 <details><summary>Cancelled tickets · {voids.length}</summary>{voids.map(v=><p key={v.ref}>{clock(v.at)} · {v.ref} · {v.by} · {v.reason}</p>)}</details></section>
}

function Editor({item,close}:{item?:MenuItem;close:()=>void}){
 const [choice,choose]=useState(menu[0].image)
 return <form className="editdish" onSubmit={async e=>{
  e.preventDefault()
  const f=new FormData(e.currentTarget)
  const data={id:item?.id,name:f.get('name'),description:f.get('description'),category:f.get('category'),image:choice,price:Number(f.get('price'))}
  try{await submit('publish',data,item?.price);close()}catch(e){error(e)}
 }}>
 <h2>{item?.name||'New menu item'}</h2>
 {!item&&<><label>Name<input required maxLength={55} name="name"/></label><label>Description<input required maxLength={120} name="description"/></label>
 <label>Category<select name="category">{['Mains','Small plates','Desserts','Drinks'].map(k=><option key={k}>{k}</option>)}</select></label><small>Drinks go to the bar. Food goes to the kitchen.</small>
 <div className="photos">{menu.slice(0,16).map(m=><button type="button" key={m.id} aria-pressed={choice===m.image} onClick={()=>choose(m.image)}><img src={m.image} alt={m.name}/></button>)}</div></>}
 <label>Price (₦)<input name="price" type="number" min="1" max="10000000" required defaultValue={item?.price}/></label>
 <div className="opbar"><button>Publish to menu</button><button type="button" className="subtle" onClick={close}>Cancel</button></div></form>
}
export function Catalog(){
 const {station,unavailable}=useDemo()
 const [edit,set]=useState<MenuItem|null|undefined>()
 const [filter,choose]=useState('')
 const manager=station==='manager'
 const list=menu.filter(m=>(manager||m.department===station)&&m.name.toLowerCase().includes(filter))
 return <section className="ops"><div className="opbar"><input aria-label="Find dishes" placeholder="Find a dish or drink" onChange={e=>choose(e.target.value.toLowerCase())}/>{manager&&<button onClick={()=>set(null)}>+ Add item</button>}</div>
 {edit!==undefined&&<Editor key={edit?.id||'new'} item={edit??undefined} close={()=>set(undefined)}/>}
 <div className="dishgrid">{list.map(m=>{
 const off=unavailable.includes(m.id)
 return <article key={m.id}><div className="dish"><img src={m.image} alt=""/><div><small>{m.department} · {off?'Sold out':'Available'}</small><b>{m.name}</b><strong>{money(m.price)}</strong></div></div>
 <div className="opbar"><button className={off?'':'subtle'} onClick={()=>setAvailability(m.id,off)}>{off?'Make available':'Mark sold out'}</button>{manager&&<button onClick={()=>{set(m);window.scrollTo(0,0)}}>Edit price</button>}</div></article>})}</div></section>
}
export function Access(){
 const [code,show]=useState('')
 return <section className="ops"><p>Give each station its own password. Replacing a password signs that station out immediately.</p>
 {(['kitchen','bar','cashier','waiter'] as Station[]).map(k=><article key={k} className="opbar"><strong>{k}</strong><button onClick={async()=>{
 if(!confirm('Issue a new '+k+' password and revoke existing access for that station?'))return
 try{show(k+' · '+await submit('issue',k))}catch(e){error(e)}
 }}>Issue password</button></article>)}
 {code&&<article><b>{code}</b><p>Save this password now. It is shown once.</p><button onClick={()=>show('')}>Hide</button></article>}</section>
}

import {PhotoPicker} from './Events'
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
const stages=['Help','Ready','Cash due','New','Preparing','Served'] as const
type Stage=typeof stages[number]
const action:Record<Stage,string>={Help:'Guest needs help',Ready:'Ready to deliver','Cash due':'Collect cash',New:'Start preparation',Preparing:'In preparation',Served:'Close visit'}
export function Board({view,cash}:{view:'overview'|'kitchen'|'bar'|'waiter';cash:(table:string)=>void}){
 const {orders,assignments={}}=useDemo()
 const [q,set]=useState('')
 const [stage,filter]=useState('All')
 const manager=view==='overview', floor=view==='waiter'
 const priorityOrder:readonly Stage[]=manager||floor?stages:['New','Preparing','Ready']
 const byTable=new Map<string,Order[]>()
 for(const o of orders){
   if(o.closed||o.voided)continue
   if(!byTable.has(o.table))byTable.set(o.table,[])
   byTable.get(o.table)!.push(o)
 }
 const groups=Array.from(byTable,([table,rows])=>{
   const list=rows.reverse()
   const tasks=list.flatMap(o=>{
     const labels:Stage[]=[]
     if((manager||floor)&&o.assistanceRequested)labels.push('Help')
     if(o.paymentStatus==='pending_cash'){
       if(manager)labels.push('Cash due')
     }
     const lines=o.lines.map((l,i)=>({...l,i:l.index??i})).filter(l=>o.paymentStatus==='paid'&&l.status!=='delivered'&&(manager||(floor?l.status==='ready':getItem(l.id)?.department===view))).sort((a,b)=>(manager||floor?1:-1)*(Number(b.status==='ready')-Number(a.status==='ready')))
     for(const l of lines){
       if(l.status==='ready')labels.push('Ready')
       if(l.status==='queued')labels.push('New')
       if(l.status==='preparing')labels.push('Preparing')
     }
     return labels.length?[{o,labels,lines}]:[]
   })
   const priority=(labels:Stage[])=>priorityOrder.findIndex(k=>labels.includes(k))
   tasks.sort((a,b)=>priority(a.labels)-priority(b.labels))
   const labels=priorityOrder.filter(k=>tasks.some(t=>t.labels.includes(k)))
   if(manager&&!labels.length)labels.push('Served')
   const first=tasks[0]?.o??list[0]
   return {table,list,tasks,labels,first}
 }).filter(g=>g.labels.length).sort((a,b)=>priorityOrder.indexOf(a.labels[0])-priorityOrder.indexOf(b.labels[0])||Date.parse(a.first.paidAt||a.first.createdAt)-Date.parse(b.first.paidAt||b.first.createdAt)||a.table.localeCompare(b.table))
 const visible=groups.filter(g=>g.list.some(o=>matches(o,q,assignments[g.table])))
 const filtered=visible.filter(g=>stage==='All'||g.labels.some(k=>k===stage))
 const [selected,pick]=useState(()=>matchMedia('(min-width: 961px)').matches?groups[0]?.table??'':'')
 const focus=selected?filtered.find(g=>g.table===selected):undefined
 const options=floor?stages.slice(0,2):priorityOrder
 const label=(k:Stage)=>!manager&&!floor&&k==='Ready'?'Awaiting pickup':action[k]
 const open=(table:string)=>{
   pick(table)
   if(matchMedia('(max-width: 960px)').matches)window.scrollTo(0,0)
 }
 return <section className={'ops dispatch'+(selected&&focus?' inspecting':'')}>
  <div className="rail">
   <div className="opbar"><h2>{groups.length} open table{groups.length===1?'':'s'}</h2>
    <select aria-label="Service stage" value={stage} onChange={e=>{filter(e.target.value);pick('')}}>
     <option value="All">All stages</option>
     {options.map(k=><option key={k} value={k}>{k} ({visible.filter(g=>g.labels.some(l=>l===k)).length})</option>)}
    </select>
   </div>
   <Filter set={v=>{set(v);pick('')}}/>
   <div className="tablelist">
    {filtered.map(({table,first,labels,tasks})=><button key={table} aria-pressed={focus?.table===table} onClick={()=>open(table)}>
     <span><b>Table {table}</b><small className={minutes(first)>=15?'late':''}>{labels[0]==='Served'?'Complete':minutes(first)+' min'}</small></span>
     <span><em data-state={labels[0]}>{label(labels[0])}</em><small>{tasks.length||0} active</small></span>
     <small>{assignments[table]||'Unassigned'}{labels.slice(1).map(s=>' · '+s)}</small>
    </button>)}
    {!filtered.length&&<p>{groups.length?'No matches. Try another stage or search.':'No tables waiting.'}</p>}
   </div>
  </div>
  {focus?<div className="workpad" key={focus.table}>
   <button className="backqueue subtle" onClick={()=>open('')}>← All tables</button>
   <div className="opbar"><h2>Table {focus.table}</h2>
    {manager?<button className="subtle" onClick={()=>{const name=prompt('Waiter name',assignments[focus.table]||'');if(name)submit('table',focus.table,name,focus.list.at(-1)!.id).catch(error)}}>{assignments[focus.table]||'Assign waiter'}</button>:<span>{assignments[focus.table]||'Unassigned'}</span>}
   </div>
   {focus.tasks.map(({o,labels,lines})=><article key={o.id}>
    <div className="opbar"><b>{o.reference}</b><small>{clock(o.createdAt)} · {minutes(o)} min</small></div>
    {labels.includes('Help')&&<div className="opbar hold">Guest needs help<button onClick={()=>resolveAssistance(o.id)}>Resolve</button></div>}
    {labels.includes('Cash due')&&<><p>{o.lines.map(l=>l.quantity+' × '+getItem(l.id)?.name).join(', ')}</p>
     <div className="opbar"><b>{money(o.total)} due</b><button onClick={()=>cash(o.table)}>Open cashier</button></div></>}
    {lines.map(l=><div className="taskline" key={l.i}>
     <div><small>{getItem(l.id)?.department} · {l.status}</small><strong>{l.quantity} × {getItem(l.id)?.name}</strong></div>
     {l.status==='ready'&&!manager&&!floor?<em data-state="Ready">Awaiting pickup</em>:<button onClick={()=>updateLine(o.id,l.i,l.status==='queued'?'preparing':l.status==='preparing'?'ready':'delivered')}>{l.status==='queued'?'Start preparing':l.status==='preparing'?'Mark ready':'Mark delivered'}</button>}
    </div>)}
   </article>)}
   {manager&&<div className="opbar visitfoot"><span>{focus.list.length} order{focus.list.length===1?'':'s'} · {money(focus.list.reduce((n,o)=>n+o.total,0))} total</span>
    {focus.labels.includes('Served')&&<button onClick={()=>{if(confirm('Close this visit and clear the table?'))submit('table',focus.table,null,focus.list.at(-1)!.id).then(()=>open('')).catch(error)}}>Close visit</button>}
   </div>}
  </div>:<div className="workpad idle">{filtered.length?<><h2>Next in line</h2><p>{label(filtered[0].labels[0])}</p><button onClick={()=>open(filtered[0].table)}>Open Table {filtered[0].table}</button></>:groups.length?'No matching work.':'New orders will appear here automatically.'}</div>}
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
export function Cashier({table}:{table:string}){
 const [scope,limit]=useState(table)
 const {orders,assignments={},receipts=[],shifts=[],voids=[]}=useDemo()
 const [q,set]=useState(''),[count,enter]=useState('')
 const unpaid=orders.filter(o=>(!scope||o.table===scope)&&!o.voided&&o.paymentStatus==='pending_cash'&&matches(o,q,assignments[o.table])).reverse()
 const expected=receipts.reduce((n,r)=>n+r.amount,0),delta=Number(count)-expected
 const history=(rows:typeof receipts)=>rows.map(r=><p key={r.ref}>{clock(r.at)} · {r.ref} · Table {r.table} · {r.by} · Received {money(r.tender)} − change {money(r.tender-r.amount)} = <b>{money(r.amount)}</b></p>)
 return <section className="ops"><div className="opbar">{scope&&<button className="subtle" onClick={()=>limit('')}>Table {scope} · Show all tables</button>}<h2>Awaiting cash · {unpaid.length}</h2><Filter set={set}/></div>
 <div className="dishgrid">{unpaid.map(o=><CashTicket key={o.id} o={o}/>)}</div>
 <article><h2>Open drawer · {money(expected)}</h2><p>Count net cash sales for all tables. Exclude opening float and simulated card payments.</p>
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
 const [busy,lock]=useState(false)
 const [uploading,upload]=useState(false)
 return <form className="editdish" onSubmit={async e=>{
  e.preventDefault()
  const f=new FormData(e.currentTarget)
  const data={id:item?.id,name:f.get('name'),description:f.get('description'),category:f.get('category'),image:choice,price:Number(f.get('price'))}
  if(busy||uploading)return
  lock(true)
  try{await submit('publish',data,item?.price);close()}catch(e){error(e)}finally{lock(false)}
 }}>
 <h2>{item?.name||'New menu item'}</h2>
 {!item&&<><label>Name<input required maxLength={55} name="name"/></label><label>Description<input required maxLength={120} name="description"/></label>
 <label>Category<select name="category">{['Mains','Small plates','Desserts','Drinks'].map(k=><option key={k}>{k}</option>)}</select></label><small>Drinks go to the bar. Food goes to the kitchen.</small>
 <PhotoPicker image={choice} choose={choose} uploadState={upload}/></>}
 <label>Price (₦)<input name="price" type="number" min="1" max="10000000" required defaultValue={item?.price}/></label>
 <div className="opbar"><button disabled={busy||uploading}>{item?'Save price':'Publish to menu'}</button><button type="button" className="subtle" onClick={close}>Cancel</button></div></form>
}
export function Catalog({startAdd=false}:{startAdd?:boolean}){
 const {station,unavailable,featured}=useDemo()
 const [edit,set]=useState<MenuItem|null|undefined>(startAdd?null:undefined)
 const [filter,choose]=useState('')
 const manager=station==='manager'
 const list=menu.filter(m=>(manager||m.department===station)&&m.name.toLowerCase().includes(filter))
 return <section className="ops"><div className="opbar"><input aria-label="Find dishes" placeholder="Find a dish or drink" onChange={e=>choose(e.target.value.toLowerCase())}/>{manager&&<button onClick={()=>set(null)}>+ Add meal or drink</button>}</div>
 {manager&&edit!==undefined&&<Editor key={edit?.id||'new'} item={edit??undefined} close={()=>set(undefined)}/>}
 <div className="dishgrid">{list.map(m=>{
 const off=unavailable.includes(m.id)
 return <article key={m.id}><div className="dish"><img src={m.image} alt=""/><div><small>{m.department} · {off?'Sold out':'Available'}</small><b>{m.name}</b><strong>{money(m.price)}</strong></div></div>
 <div className="opbar"><button className={off?'':'subtle'} onClick={()=>setAvailability(m.id,off)}>{off?'Make available':'Mark sold out'}</button>{manager&&<button onClick={()=>{set(m);window.scrollTo(0,0)}}>Edit price</button>}{manager&&<button className="subtle" disabled={off&&featured!==m.id} onClick={()=>submit('feature',featured===m.id?null:m.id).catch(error)}>{featured===m.id?'Remove chef’s pick':'Make chef’s pick'}</button>}</div></article>})}</div></section>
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

import {useState} from 'react'
import {formatNaira, getItem, serviceDay, useDemo} from './store'
import type {Order} from './model'

function status(o:Order) {
  if (o.paymentStatus==='pending_cash') return 'Cash due'
  if (o.lines.every(l=>l.status==='delivered')) return 'Delivered'
  if (o.lines.some(l=>l.status==='delivered')) return 'Part delivered'
  if (o.lines.every(l=>l.status==='ready')) return 'Ready'
  if (o.lines.some(l=>l.status!=='queued')) return 'In progress'
  return 'Received'
}

export function Visit({table,current,repeat,navigate}:{table:string;current?:string;repeat?:(o:Order)=>void;navigate:(url:string)=>void}) {
  const demo=useDemo()
  const orders=demo.orders.filter(o=>o.table===table&&!o.closed&&!o.voided)
  if (!orders.length || (current && orders.length===1)) return null
  const total=orders.reduce((n,o)=>n+o.total,0)
  const unpaid=orders.reduce((n,o)=>n+(o.paymentStatus==='pending_cash'?o.total:0),0)
  return <details className="visit" open={!current&&orders.length===1}><summary>My orders · {orders.length} · {formatNaira(total)}</summary>

    <small>In this tab · {unpaid ? formatNaira(unpaid)+' due at cashier':'Paid in demo'}</small>
    {orders.map(o=><div className="round-row" key={o.id}>
      <button disabled={current===o.id} onClick={()=>navigate('/order/'+o.id)}>
        <strong>{o.reference} · {status(o)}</strong>
        <span>{o.lines.map(l=>l.quantity+' × '+getItem(l.id)?.name).join(', ')}</span>
        <small>{formatNaira(o.total)} · {current===o.id?'Viewing now':'Track order →'}</small>
      </button>
      {repeat && <button className="again" disabled={o.lines.some(l=>demo.unavailable.includes(l.id))} onClick={()=>repeat(o)}>{o.lines.some(l=>demo.unavailable.includes(l.id))?'Sold out':'Order again'}</button>}
    </div>)}
  </details>
}

export function DailyInventory(){
  const {daily={}}=useDemo()
  const today=serviceDay()
  const [date,setDate]=useState('')
  const day=date || today
  const report=daily[day]
  const rows=Object.entries(report?.items??{}).map(([id,row])=>({...row,name:getItem(id)?.name??id,department:getItem(id)?.department??'',sales:row.cash+row.card})).sort((a,b)=>b.units-a.units)
  const sum=(key:'units'|'cash'|'card'|'sales')=>rows.reduce((n,r)=>n+r[key],0)
  function download(){
    const csv=['Date,Item,Station,Units delivered,Cash NGN,Demo card NGN,Total NGN',...rows.map(r=>[day,JSON.stringify(r.name),r.department,r.units,r.cash,r.card,r.sales].join(','))].join('\r\n')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
    link.download='Baly-deliveries-'+day+'.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  return <section className="daily">
    <div className="service-row"><label>Service day · Lagos <select aria-label="Service day" value={date} onChange={e=>setDate(e.target.value)}><option value="">Today · {today}</option>{Object.keys(daily).filter(d=>d!==today).sort().reverse().map(d=><option key={d}>{d}</option>)}</select></label>
    <button className="again" disabled={!rows.length} onClick={download}>Download CSV</button></div>
    <div className="sales-head"><h2>{formatNaira(sum('sales'))}</h2><p>{sum('units')} items delivered · {report?.finished??0} completed orders</p>
    <p>Cash {formatNaira(sum('cash'))} &nbsp; / &nbsp; Demo card {formatNaira(sum('card'))}</p></div>
    <h2>Items served</h2>
    {rows.length ? rows.map((r,i)=><div className="round-row" key={r.name}><div><strong>{r.name}</strong><small>{r.department} {i===0?' · Most ordered by units served':''}</small></div><b>× {r.units}</b><strong>{formatNaira(r.sales)}</strong></div>) : <p>Mark an item delivered to see it here.</p>}
    <p>Counts units as they reach the table. Orders close on the final delivery. Includes up to 31 service days since tracking began.</p>
  </section>
}

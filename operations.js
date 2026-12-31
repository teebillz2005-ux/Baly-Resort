import {menu} from './src/model.ts'

const now=()=>new Date().toISOString()
const requireThat=(ok,message='This action requires a different staff role.')=>{if(!ok)throw Error(message)}
const text=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
export function staffView(s,station){
  if(station==='manager')return {...s,station}
  const common={station,catalog:s.catalog,unavailable:s.unavailable,activity:[],reservations:[],assignments:s.assignments}
  if(station==='cashier')return {...common,orders:s.orders.filter(o=>o.paymentMethod==='cash'),receipts:s.receipts,shifts:s.shifts,voids:s.voids}
  const orders=s.orders.filter(o=>!o.closed&&!o.voided&&o.paymentStatus==='paid').map(o=>({...o,lines:o.lines.map((l,index)=>({...l,index})).filter(l=>station==='waiter'||(s.catalog??menu).find(m=>m.id===l.id)?.department===station)})).filter(o=>o.lines.length)
  if(station==='waiter')orders.push(...s.orders.filter(o=>o.assistanceRequested&&o.paymentStatus==='pending_cash'))
  return {...common,orders}
}
export function operate(db,station,action,[a,b,c,d]){
  const s=db.getState(), catalog=s.catalog??menu
  const order=s.orders.find(o=>o.id===a)
  const manager=station==='manager'
  const cashier=manager||station==='cashier'
  const log=message=>{s.activity=[{id:crypto.randomUUID(),at:now(),message},...s.activity].slice(0,30)}
  if(action==='updateLine'){
    const line=order?.lines[b]
    requireThat(Number.isInteger(b)&&line&&order.paymentStatus==='paid'&&!order.closed,'Invalid or unpaid ticket.')
    requireThat(manager||(c==='delivered'?station==='waiter':catalog.find(m=>m.id===line.id)?.department===station))
    requireThat(({queued:'preparing',preparing:'ready',ready:'delivered'})[line.status]===c && typeof c==='string','This item has changed. Refresh the queue.')
    db.updateLine(a,b,c)
  }else if(action==='setAvailability'){
    const m=catalog.find(m=>m.id===a)
    requireThat(m&&typeof b==='boolean'&&(manager||m.department===station))
    db.setAvailability(a,b)
  }else if(action==='collectCash'){
    requireThat(cashier)
    db.collectCash(a,b,c,station)
  }else if(action==='voidCash'){
    requireThat(cashier&&order?.paymentStatus==='pending_cash'&&!order.voided&&text(b,120),'Only unpaid cash tickets can be cancelled. Enter a reason.')
    order.voided=true;order.closed=true;order.assistanceRequested=false
    s.voids=[{ref:order.reference,reason:b,at:now(),by:station},...s.voids??[]].slice(0,200)
    log(order.reference+' · Cancelled by '+station+' · '+b)
  }else if(action==='closeShift'){
    requireThat(cashier)
    const receipts=s.receipts??[],expected=receipts.reduce((n,r)=>n+r.amount,0)
    requireThat(receipts.length>0&&receipts[0].ref===c&&b===expected,'Receipts changed. Count again.')
    requireThat(Number.isSafeInteger(a)&&a>=0&&(expected===a||text(d,150)),'Explain the difference before closing.')
    s.shifts=[{at:now(),by:station,expected,counted:a,reason:String(d||'').slice(0,150),receipts},...s.shifts??[]].slice(0,31)
    s.receipts=[];log('Drawer closed · variance ₦'+(a-expected))
  }else if(action==='resolveAssistance'){
    requireThat(manager||station==='waiter');db.resolveAssistance(a)
  }else{
    requireThat(manager)
    if(action==='publish'){
      const {id,name,description,price,category,image}=a
      const old=catalog.find(m=>m.id===id)
      requireThat(Number.isSafeInteger(price)&&price>0&&price<=10000000,'Enter a valid whole-naira price.')
      if(old){
        requireThat(b===old.price,'The price changed. Reopen this item.')
        s.catalog=catalog.map(m=>m===old?{...m,price}:m)
        log(old.name+' · ₦'+old.price+' → ₦'+price)
      }else{
        requireThat(!id&&text(name,55)&&text(description,120)&&['Drinks','Mains','Small plates','Desserts'].includes(category)&&menu.some(m=>m.image===image),'Check item details.')
        requireThat(!catalog.some(m=>m.name.toLowerCase()===name.trim().toLowerCase()),'That dish already exists.')
        s.catalog=[...catalog,{id:crypto.randomUUID(),name:name.trim(),description,category,price,image,department:category==='Drinks'?'bar':'kitchen'}]
        log('Published '+name+' · ₦'+price)
      }
    }else if(action==='table'){
      const group=s.orders.filter(o=>o.table===a&&!o.closed)
      requireThat(group.length&&group[0].id===c,'Table changed. Review its orders.')
      s.assignments??={}
      if(b===null){
        requireThat(group.every(o=>!o.assistanceRequested&&o.lines.every(l=>l.status==='delivered')),'Finish service before closing this visit.')
        group.forEach(o=>o.closed=true);delete s.assignments[a];log('Closed table '+a)
      }else{requireThat(text(b,36),'Enter a waiter name.');s.assignments[a]=b.trim();log('Table '+a+' · '+b)}
    }else if(action==='checkIn')db.checkIn(a)
    else if(action==='resetDemo') {
      requireThat(!s.receipts?.length,'Close the cash drawer first.')
      requireThat(!s.orders.some(o=>!o.closed&&o.paymentMethod==='cash'),'Finish or cancel open cash orders and close their tables first.')
      db.resetDemo()
    }else throw Error('Unknown operation')
  }
}

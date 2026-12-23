import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {initial,localNow,addDays,firstDay,times,schedule} from '../app/config'
import {config,write,read,owner} from '../lib/service'
const tmp=mkdtempSync(tmpdir()+'/naya-test-')
let sql=new DatabaseSync(tmp+'/test.db')
for(const f of readdirSync('drizzle').filter(i=>i.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'))
const db={prepare(q:string){const stmt=sql.prepare(q);let args:(string|number)[]=[]
 return {bind(...a:(string|number)[]){args=a;return this},async first(){return stmt.get(...args)||null},async run(){return {meta:stmt.run(...args)}},async all(){return {results:stmt.all(...args)}}}
}} as unknown as D1Database
const get=(s:string,admin=false)=>read(db,new URLSearchParams(s),admin) as Promise<any>
const post=(r:object,admin=false)=>write(db,{...r,token:crypto.randomUUID()},admin) as Promise<any>
const fake={name:"Visiteur test",email:"client@example.test",note:"",demo:true}
const today=localNow().day,day=firstDay(initial.hours,{day:addDays(today,1),minutes:0}),slot=times(initial.hours,day)[0]
const res={...fake,action:"booking",day,slot,seats:8,version:0}
assert.equal(owner(null,"a@example.test"),false)
assert.equal(owner({userId:"a",email:"bad@example.test"},"a@example.test"),false)
assert.equal(owner({userId:"a",email:"a@example.test"},undefined),false)
assert.equal(owner({userId:"a",email:"A@example.test"},"a@example.test"),true)
await assert.rejects(()=>get("action=tickets&kind=booking"),/propriétaire/)
await assert.rejects(()=>post({action:"settings",config:initial}),/propriétaire/)
await assert.rejects(()=>post({action:"status"}),/propriétaire/)
await assert.rejects(()=>post({...res,day:addDays(today,-1)}),/date/)
await assert.rejects(()=>post({...res,slot:"02:00"}),/Horaire/)
await assert.rejects(()=>post({...res,seats:9}))
let closed=day
while(schedule(initial.hours,closed).length)closed=addDays(closed,1)
await assert.rejects(()=>post({...res,day:closed}),/Horaire/)
await assert.rejects(()=>post({...res,demo:false}))
console.log("Identité, accès en lecture et écriture, dates passées, fermeture, hors service, taille de groupe, démonstration OK")
const first=(await post(res)).receipt
assert.equal(first.status,"Confirmée")
const concurrent=await Promise.allSettled([post(res),post(res)])
assert.equal(concurrent.filter(i=>i.status==="fulfilled").length,1)
const check="action=slots&day="+day+"&kind=booking&seats=1"
assert.ok(!(await get(check)).slots.includes(slot))
await post({action:"status",ref:first.ref,status:"Annulée",previous:"Confirmée"},true)
assert.ok((await get(check)).slots.includes(slot))
await post(res)
await assert.rejects(()=>post({action:"status",ref:first.ref,status:"Confirmée",previous:"Annulée"},true),/capacité/)
console.log("Concurrence sur les 8 dernières places, annulation, réouverture et refus de dépassement OK")
const order={...fake,action:"order",day,slot,version:0,total:0,lines:[{id:"yassa",qty:2,price:1},{id:"bissap",qty:1}]}
const receipt=(await post(order)).receipt
assert.equal(receipt.total,19000)
assert.equal(receipt.status,"Reçue")
await assert.rejects(()=>post({...order,lines:[{id:"yassa",qty:-1}]}))
await assert.rejects(()=>post({...order,lines:[{id:"test",qty:1}]}))
await assert.rejects(()=>post({...order,lines:[order.lines[0],order.lines[0]]}))
await post({action:"message",...fake,note:"Bonjour pour un test"})
const cfg=structuredClone(await config(db))
cfg.items.find(i=>i.id==="yassa")!.price=9000
cfg.items.find(i=>i.id==="bissap")!.available=false
cfg.hours.pickups=2
cfg.hours.closures=[addDays(day,1)]
await post({action:"settings",config:cfg},true)
await assert.rejects(()=>post({action:"settings",config:cfg},true),/changé/)
await assert.rejects(()=>post(order),/changé/)
await assert.rejects(()=>post({...order,version:1}),/indisponible/)
const next={...order,version:1,lines:order.lines.slice(0,1)}
await assert.rejects(()=>post({...next,day:addDays(day,1)}),/Horaire/)
assert.equal((await post(next)).receipt.total,18000)
await assert.rejects(()=>post(next),/rempli/)
await post({action:"status",status:"Prête",previous:"Reçue",ref:receipt.ref},true)
console.log("Totaux serveur, prix modifiés, refus de doublons, quantités invalides, indisponibilité, fermeture spéciale et capacité de retrait OK")
sql.close()
sql=new DatabaseSync(tmp+'/test.db')
const rows=await get("action=tickets&kind=order",true)
assert.equal(rows.tickets.length,2)
const saved=rows.tickets.find((r:any)=>r.ref===receipt.ref)
assert.equal(saved.total,19000)
assert.equal(saved.status,"Prête")
assert.equal((await config(db)).version,1)
assert.equal((await get("action=tickets&kind=message",true)).tickets.length,1)
assert.equal((await get("action=tickets&kind=booking",true)).tickets.length,3)
assert.ok(!JSON.stringify(await get("action=config")).includes(fake.email))
assert.ok(!JSON.stringify(await get(check)).includes(fake.email))
console.log("Réouverture base SQLite, historique des prix, statuts, réservations, commandes, messages, confidentialité des réponses publiques OK")
sql.close()
rmSync(tmp,{recursive:true})

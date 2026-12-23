import { z } from 'zod'
import {categories,diets,house,initial,times,minutes,localNow,addDays,statuses,linesFor,totalFor,type Config,type Kind,type Ticket} from '../app/config'

export class RequestError extends Error {
 code:number
 constructor(message:string,code=400){super(message);this.code=code}
}
function refuse(message:string,code?:number):never {throw new RequestError(message,code)}
export function owner(user:{userId:string,email:string}|null,allowed?:string){
 return !!(user?.userId && allowed?.trim() && user.email.trim().toLowerCase()===allowed.trim().toLowerCase())
}
const day=z.string().date()
const slot=z.string().regex(/^([01]\d|2[0-3]):(00|30)$/)
const str=(max:number,min=1)=>z.string().trim().min(min).max(max)
const key=str(50).regex(/^[a-z][a-z0-9-]*$/)
const service=z.object({from:slot,to:slot}).refine(s=>minutes(s.to)>minutes(s.from))
const hours=z.object({
  services:z.array(z.array(service).max(2).refine(xs=>xs.length<2||xs[0].to<=xs[1].from)).length(7),
  seats:z.number().int().min(1).max(250),pickups:z.number().int().min(1).max(100),closures:z.array(day).max(365)
})
const item=z.object({
 id:key,name:str(70),desc:str(200),cat:z.enum(categories),tags:z.array(z.enum(diets)).max(3),
 pic:z.string().refine(p=>house.photos.includes(p)),price:z.number().int().positive().max(1000000),available:z.boolean()
}).refine(i=>!i.tags.some(t=>t==="Végétalien")||i.tags.some(t=>t==="Végétarien"))
const version=z.number().int().nonnegative()
const settings=z.object({version,hours,items:z.array(item).min(1).max(90).refine(arr=>new Set(arr.map(i=>i.id)).size===arr.length)})
const visitor={token:z.string().uuid(),name:str(70,2),email:str(150).email(),note:str(600,0),demo:z.literal(true)}
const appointment={...visitor,day,slot,version}
const input=z.discriminatedUnion("action",[
 z.object({action:z.literal("booking"),...appointment,seats:z.number().int().min(1).max(house.maxGuests)}),
 z.object({action:z.literal("order"),...appointment,lines:z.array(z.object({id:key,qty:z.number().int().min(1).max(20)})).min(1).max(90)}),
 z.object({action:z.literal("message"),...visitor,note:str(600,5)}),
 z.object({action:z.literal("settings"),config:settings}),
 z.object({action:z.literal("status"),ref:str(32),status:str(24),previous:str(24)})
])
export async function config(db:D1Database):Promise<Config>{
 const row=await db.prepare('SELECT version,content FROM settings WHERE id=1').first<{version:number,content:string}>()
 return row?{...JSON.parse(row.content),version:row.version}:initial
}
const changed="La carte ou les horaires ont changé. Actualisez la page avant de valider."
const conflict="Ce créneau vient d’être rempli. Choisissez un autre horaire."
const capSql="COALESCE((SELECT SUM(seats) FROM tickets WHERE kind=? AND day=? AND slot=? AND status<>'Annulée'),0) + ? <= ?"
const versionSql="COALESCE((SELECT version FROM settings WHERE id=1),0)=?"
const rangeError="Choisissez une date à partir d’aujourd’hui, dans les "+house.horizon+" prochains jours."
function inRange(d:string){
 const now=localNow()
 if(!day.safeParse(d).success||d<now.day||d>addDays(now.day,house.horizon))refuse(rangeError)
}
export async function read(db:D1Database,query:URLSearchParams,admin:boolean){
 const op=query.get("action")
 if(op==="config")return {config:await config(db),now:localNow()}
 if(op==="slots"){
  const d=query.get("day")||""
  inRange(d)
  const kind=query.get("kind")
  if(kind!=="order"&&kind!=="booking")refuse("Choisissez un service.")
  const n=kind==="order"?1:Number(query.get("seats"))
  if(!Number.isInteger(n)||n<1||n>house.maxGuests)refuse("Nombre de personnes incorrect.")
  const cfg=await config(db)
  const cap=kind==="booking"?cfg.hours.seats:cfg.hours.pickups
  const used=(await db.prepare("SELECT slot,sum(seats) AS taken FROM tickets WHERE day=? AND kind=? AND status<>'Annulée' GROUP BY slot").bind(d,kind).all<{slot:string,taken:number}>()).results
  return {slots:times(cfg.hours,d).filter(t=>(used.find(u=>u.slot===t)?.taken||0)+n<=cap),version:cfg.version}
 }
 if(!admin)refuse("Accès réservé au propriétaire.",403)
 if(op!=="tickets")refuse("Page inconnue.",404)
 const kind=z.enum(["booking","order","message"]).parse(query.get("kind"))
 const offset=z.coerce.number().int().min(0).max(1000000).parse(query.get("offset")||"0")
 const date=query.get("day")||""
 if(date)day.parse(date)
 const rows=await db.prepare("SELECT ref,kind,day,slot,seats,status,name,email,note,details,total,created FROM tickets WHERE kind=? AND (?='' OR day=?) ORDER BY created DESC,ref DESC LIMIT 31 OFFSET ?").bind(kind,date,date,offset).all<Ticket & {details:string}>()
 return {more:rows.results.length>30,tickets:rows.results.slice(0,30).map(r=>({...r,details:JSON.parse(r.details)}))}
}
export async function write(db:D1Database,raw:unknown,admin:boolean){
 const action=(raw as {action?:string})?.action
 if(!["message","order","booking"].includes(action||"")&&!admin)refuse("Accès réservé au propriétaire.",403)
 const req=input.parse(raw)
 if(req.action==="settings"){
  if(!admin)refuse("Accès refusé.",403)
  const {version,...data}=req.config
  const result=await db.prepare("INSERT INTO settings (id,version,content) SELECT 1,?,? WHERE "+versionSql+" ON CONFLICT(id) DO UPDATE SET version=excluded.version,content=excluded.content").bind(version+1,JSON.stringify(data),version).run()
  if(!result.meta.changes)refuse(changed,409)
  return {config:{...data,version:version+1}}
 }
 if(req.action==="status"){
  if(!admin)refuse("Accès refusé.",403)
  const t=await db.prepare("SELECT ref,kind,status,day,slot,seats FROM tickets WHERE ref=?").bind(req.ref).first<Ticket>()
  if(!t||!statuses[t.kind].includes(req.status))refuse("Statut non autorisé.")
  let extra="",args:(string|number)[]=[]
  if(t.status==="Annulée"&&req.status!=="Annulée"){
   const cfg=await config(db)
   if(!times(cfg.hours,t.day).includes(t.slot))refuse("Ce créneau n’est plus proposé.")
   extra=" AND "+capSql+" AND "+versionSql
   args=[t.kind,t.day,t.slot,t.seats,t.kind==="booking"?cfg.hours.seats:cfg.hours.pickups,cfg.version]
  }
  const result=await db.prepare("UPDATE tickets SET status=? WHERE ref=? AND status=?"+extra).bind(req.status,t.ref,req.previous,...args).run()
  if(!result.meta.changes)refuse("Statut modifié ou capacité atteinte. Actualisez la liste.",409)
  return {ok:true}
 }
 const kind:Kind=req.action
 const ref=({booking:"RES",order:"CMD",message:"MSG"})[kind]+"-"+crypto.randomUUID().replaceAll("-","").slice(0,12).toUpperCase()
 const seats=req.action==="booking"?req.seats:req.action==="order"?1:0
 const d=req.action==="message"?localNow().day:req.day
 const time=req.action==="message"?"":req.slot
 let details:Ticket["details"]=[]
 let extra="",args:(string|number)[]=[]
 if(req.action!=="message"){
  inRange(req.day)
  const cfg=await config(db)
  if(req.version!==cfg.version)refuse(changed,409)
  if(!times(cfg.hours,d).includes(time))refuse("Horaire indisponible. Vérifiez la date et le service.")
  if(req.action==="order"){
   const basket=Object.fromEntries(req.lines.map(l=>[l.id,l.qty]))
   details=linesFor(cfg.items.filter(i=>i.available),basket)
   if(details.length!==req.lines.length)refuse("Un article est indisponible ou en double. Vérifiez le panier.")
  }
  // Le test de capacité et l’écriture ont lieu dans une seule instruction atomique.
  extra=" WHERE "+capSql+" AND "+versionSql
  args=[kind,d,time,seats,kind==="booking"?cfg.hours.seats:cfg.hours.pickups,cfg.version]
 }
 const status=statuses[kind][0],total=totalFor(details)
 const r=await db.prepare("INSERT OR IGNORE INTO tickets (ref,token,kind,day,slot,seats,status,name,email,note,details,total,created) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?"+extra)
 .bind(ref,req.token,kind,d,time,seats,status,req.name,req.email,req.note,JSON.stringify(details),total,Date.now(),...args).run()
 if(!r.meta.changes){
  const duplicate=await db.prepare("SELECT ref FROM tickets WHERE token=?").bind(req.token).first()
  if(duplicate)refuse("Cette demande a déjà été enregistrée.",409)
  if(req.action!=="message"&&(await config(db)).version!==req.version)refuse(changed,409)
  refuse(conflict,409)
 }
 return {receipt:{ref,kind,status,day:d,slot:time,seats,details,total}}
}


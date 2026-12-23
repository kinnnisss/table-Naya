import {useState,useEffect,useRef,type FormEvent} from "react"
import {Check, CalendarDays, Clock3, Users, PencilLine} from "lucide-react"
import {house,firstDay,addDays,pretty,times,schedule,money,totalFor,type Config,type Kind,type Ticket,type Line,type localNow} from "./config"
import {Demo,api,errorText} from "./common"

type Props={data:Config,kind:Kind,now:ReturnType<typeof localNow>,cart?:Line[],back?:()=>void,clear?:()=>void}
type Receipt=Omit<Ticket,"name"|"email"|"note"|"created">
function Summary({lines}:{lines:Line[]}){
 return <div className="summary">{lines.map(l=><div key={l.id}><span>{l.qty} × {l.name}</span><span>{money(l.qty*l.price)}</span></div>)}<div className="total"><span>Total à régler sur place</span><span>{money(totalFor(lines))}</span></div></div>
}
export function GuestForm({kind,data,now,cart=[],back,clear}:Props){
 const message=kind==="message",booking=kind==="booking",order=kind==="order"
 const [day,setDay]=useState(()=>firstDay(data.hours,now)),[slot,setSlot]=useState(""),[seats,setSeats]=useState(2)
 const [slots,setSlots]=useState<string[]>([]),[loading,setLoading]=useState(!message),[slotError,report]=useState(""),[retry,reload]=useState(0)
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[note,setNote]=useState(""),[busy,setBusy]=useState(false)
 const [error,alert]=useState(""),[done,finish]=useState<Receipt|null>(null)
 const token=useRef(""),receipt=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(message||done)return
  let alive=true
  setSlots([]);setSlot("");report("");setLoading(true)
  if(!day||day<now.day||day>addDays(now.day,house.horizon)){
   report("Choisissez une date dans les "+house.horizon+" prochains jours.");setLoading(false);return
  }
  api("?action=slots&kind="+kind+"&day="+day+"&seats="+seats).then(r=>{
   if(!alive)return
   if(r.version!==data.version)report("Les horaires ou la carte ont changé. Actualisez la page.")
   else setSlots(r.slots)
  }).catch(e=>{if(alive)report(errorText(e))}).finally(()=>{if(alive)setLoading(false)})
  return ()=>{alive=false}
 },[day,seats,kind,message,retry,done,now.day,data.version])
 useEffect(()=>{if(done){receipt.current?.focus({preventScroll:true});receipt.current?.scrollIntoView({block:"center"})}},[done])
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return
  if(!message&&!slot){alert("Sélectionnez un horaire disponible.");return}
  setBusy(true);alert("")
  try{
   if(!token.current)token.current=crypto.randomUUID()
   const r=await api("",{action:kind,demo:true,token:token.current,name,email,note,day,slot,seats,version:data.version,lines:cart.map(l=>({id:l.id,qty:l.qty}))})
   finish(r.receipt);clear?.()
  }catch(e){
   alert(errorText(e))
   if(!message)reload(n=>n+1)
  }finally{setBusy(false)}
 }
 if(done)return <div className="receipt" ref={receipt} role="status" tabIndex={-1}><div className="tick"><Check/></div>
 <h2>{booking?"Réservation confirmée":order?"Commande enregistrée":"Message enregistré"}</h2>
 <p>Référence <strong>{done.ref}</strong><br/>Statut · <strong>{done.status}</strong></p>
 {!message&&<p>{booking?"Table pour "+done.seats+(done.seats>1?" personnes":" personne"):"Retrait au restaurant"}<br/>{pretty(done.day)} à {done.slot.replace(":","h")} · {house.city}</p>}
 {order&&<Summary lines={done.details}/>}
 <p className="demo">{house.demo}. {message?"Votre message de test reste dans cet espace. Aucune réponse ne sera envoyée.":("Conservez cette référence de test. "+(order?"Aucun plat ne sera préparé ni facturé.":"Aucune table réelle n’a été réservée.")+" Aucun e-mail ne sera envoyé.")}</p>
 <a href="/" className="btn outline">Retour à l’accueil</a></div>
 const noTime=day&&!schedule(data.hours,day).length?"Le restaurant est fermé ce jour-là.":!times(data.hours,day,now).length?"Il n’y a plus de service disponible ce jour-là.":"Aucun créneau disponible pour cette sélection."
 return <form onSubmit={submit} autoComplete="off">
 {message&&<h2>Un mot <i>pour nous</i></h2>}
 {order&&<><div className="titleRow"><h2>Votre panier</h2><button type="button" className="textLink" onClick={back}>Modifier</button></div><Summary lines={cart}/></>}
 <fieldset disabled={busy} className="formBody">
 {!message&&<>
 <h2>{booking?"Votre venue":"Votre retrait"}</h2>
 <div className={booking?"fields2":""}>
 {booking&&<label><span><Users/>Convives</span><select value={seats} onChange={e=>{setSlot("");setSeats(+e.target.value)}}>{Array.from({length:house.maxGuests},(_,i)=><option key={i} value={i+1}>{i+1} personne{i!==0?"s":""}</option>)}</select></label>}
 <label><span><CalendarDays/>Date {booking?"":"de retrait"}</span><input type="date" value={day} min={now.day} max={addDays(now.day,house.horizon)} onChange={e=>{setDay(e.target.value);setSlot("")}} required/></label></div>
 <div><div className="label"><Clock3/>Horaire à {house.city}</div>{day&&day>=now.day&&day<=addDays(now.day,house.horizon)&&<p className="dateHint">{pretty(day)}</p>}
 <div aria-live="polite">{loading?<p>Vérification des disponibilités…</p>:slotError?<p className="error">{slotError} <button type="button" className="textLink" onClick={()=>location.reload()}>Actualiser</button></p>:!slots.length?<p className="info">{noTime} Choisissez une autre date.</p>:null}</div>
 <div className="slots" role="group" aria-label="Horaires disponibles">{slots.map(t=><button type="button" key={t} aria-pressed={slot===t} onClick={()=>{setSlot(t);alert("")}}>{t.replace(":","h")}</button>)}</div></div></>}
 <div className="titleRow formTitle"><h3>{message?"Coordonnées":"Vos coordonnées"}</h3><button type="button" className="textLink" onClick={()=>{setName("Camille Test");setEmail("camille@example.test")}}><PencilLine/>Utiliser un exemple</button></div>
 <div className="fields2"><label>Nom<input required minLength={2} maxLength={70} value={name} onChange={e=>setName(e.target.value)} placeholder="Camille Test"/></label>
 <label>E-mail<input required type="email" maxLength={150} value={email} onChange={e=>setEmail(e.target.value)} placeholder="camille@example.test"/></label></div>
 <label>{message?"Votre message":booking?"Demande particulière (facultatif)":"Note pour la cuisine (facultatif)"}<textarea required={message} minLength={message?5:0} maxLength={600} rows={message?5:2} value={note} onChange={e=>setNote(e.target.value)} placeholder={message?"Votre question de test…":booking?"Une table près de la fenêtre…":"Sauce à part…"}/></label>
 <Demo/>
 {error&&<p role="alert" className="error">{error}</p>}
 <button type="submit" className="btn wine wide" disabled={busy||(!message&&(!slot||loading))}>{busy?"Enregistrement…":message?"Valider le message de test":booking?"Confirmer la réservation":"Confirmer la commande"}</button>
 </fieldset></form>
}

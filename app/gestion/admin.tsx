"use client"
import {useState,useEffect} from "react"
import {house,days,pretty,categories,diets,photo,money,statuses,type Ticket,type Config,type Kind,type Item,type Hours} from "../config"
import {Logo,api,errorText,Modal} from "../common"

const tabs={booking:"Réservations",order:"Commandes",message:"Messages",menu:"Carte",hours:"Horaires"}
export default function Admin({initial,signOut}:{initial:Config,signOut:string}){
 const [data,setData]=useState(initial),[tab,setTab]=useState<keyof typeof tabs>("booking")
 const [busy,setBusy]=useState(false),[error,warn]=useState(""),[ok,success]=useState("")
 const [item,edit]=useState<Item|null>(null)
 async function save(next:Config){
  setBusy(true);warn("");success("")
  try{
   const r=await api("",{action:"settings",config:next});setData(r.config);edit(null);success("Modifications enregistrées sur le site.")
  }catch(e){warn(errorText(e))}
  finally{setBusy(false)}
 }
 function saveItem(i:Item){
  const items=data.items.some(p=>p.id===i.id)?data.items.map(p=>p.id===i.id?i:p):[...data.items,i]
  return save({...data,items})
 }
 return <main className="wrap admin section">
 <div className="adminBar"><Logo/><a href={signOut} className="textLink" target="_top">Déconnexion</a></div>
 <h1>Gestion <i>privée</i></h1><p>{house.demo} · Utilisez uniquement des données de test.</p>
 <div className="tabs">{(Object.keys(tabs) as Array<keyof typeof tabs>).map(t=><button key={t} disabled={busy} onClick={()=>{setTab(t);success("");warn("")}} aria-pressed={tab===t}>{tabs[t]}</button>)}</div>
 {ok&&<p role="status" className="success">{ok}</p>}{error&&!item&&<p role="alert" className="error">{error}</p>}
 {tab==="menu"?<>
 <div className="titleRow"><h2>La carte</h2><button className="btn wine" onClick={()=>{warn("");edit({id:"p-"+crypto.randomUUID(),cat:"Plats",name:"",price:1000,pic:"table",available:true,desc:"",tags:[]})}}>Ajouter un article</button></div>
 {data.items.map(i=><div className="adminRow" key={i.id}><img src={photo(i.pic)} alt=""/><div><b>{i.name}</b><p>{i.cat} · {money(i.price)}</p></div><button disabled={busy} className="textLink" onClick={()=>saveItem({...i,available:!i.available})}>{i.available?"Rendre indisponible":"Remettre en vente"}</button><button disabled={busy} className="btn small outline" onClick={()=>{warn("");edit(i)}}>Modifier</button></div>)}
 {item&&<Modal title="Fiche de la carte" close={()=>{if(!busy){edit(null);warn("")}}}><form className="modalBody formBody" onSubmit={e=>{e.preventDefault();saveItem(item)}}><h2>Fiche de la carte</h2>
 <label>Nom<input required maxLength={70} value={item.name} onChange={e=>edit({...item,name:e.target.value})}/></label>
 <label>Description<textarea required maxLength={200} value={item.desc} onChange={e=>edit({...item,desc:e.target.value})}/></label>
 <div className="fields2"><label>Catégorie<select value={item.cat} onChange={e=>edit({...item,cat:e.target.value as Item["cat"]})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Prix en {house.currency}<input type="number" min={1} max={1000000} required value={item.price||""} onChange={e=>edit({...item,price:+e.target.value})}/></label></div>
 <div className="fields2"><label>Photo<select value={item.pic} onChange={e=>edit({...item,pic:e.target.value})}>{house.photos.map(p=><option key={p}>{p}</option>)}</select></label><img className="mini" src={photo(item.pic)} alt="Aperçu du visuel"/></div>
 <div>{diets.map(d=><label className="check" key={d}><input type="checkbox" checked={item.tags.includes(d)} onChange={e=>{const tags=new Set(item.tags);if(e.target.checked){tags.add(d);if(d===diets[1])tags.add(diets[0])}else{tags.delete(d);if(d===diets[0])tags.delete(diets[1])}edit({...item,tags:[...tags]})}}/>{d}</label>)}
 <label className="check"><input type="checkbox" checked={item.available} onChange={e=>edit({...item,available:e.target.checked})}/>Disponible</label></div>
 {error&&<p role="alert" className="error">{error}</p>}
 <button className="btn wine" disabled={busy}>{busy?"Enregistrement…":"Enregistrer la fiche"}</button></form></Modal>}
 </>:tab==="hours"?<Schedule initial={data.hours} save={h=>save({...data,hours:h})} busy={busy}/>:<Records key={tab} kind={tab}/>}
 </main>
}
function Records({kind}:{kind:Kind}){
 const [rows,set]=useState<Ticket[]>([]),[more,next]=useState(false),[offset,page]=useState(0),[date,filter]=useState(""),[count,refresh]=useState(0)
 const [busy,loading]=useState(true),[error,warn]=useState(""),[ok,success]=useState("")
 useEffect(()=>{
  let active=true;loading(true);warn("");set([])
  api("?action=tickets&kind="+kind+"&offset="+offset+"&day="+date).then(r=>{if(active){set(r.tickets);next(r.more)}}).catch(e=>{if(active)warn(errorText(e))}).finally(()=>{if(active)loading(false)})
  return ()=>{active=false}
 },[kind,offset,date,count])
 async function status(row:Ticket,value:string){
  loading(true);warn("");success("")
  try{
   await api("",{action:"status",ref:row.ref,previous:row.status,status:value})
   set(rows.map(r=>r.ref===row.ref?{...r,status:value}:r));success("Nouveau statut de "+row.ref+" · "+value)
  }catch(e){warn(errorText(e))}
  finally{loading(false)}
 }
 return <section><div className="filters"><h2>{tabs[kind]}</h2><div className="actions"><input aria-label="Filtrer par date" type="date" value={date} onChange={e=>{filter(e.target.value);page(0)}}/><button className="textLink" onClick={()=>{filter("");page(0);refresh(n=>n+1)}}>Tout actualiser</button></div></div>
 {error&&<p role="alert" className="error">{error}</p>}{ok&&<p className="success" role="status">{ok}</p>}
 {busy?<p role="status">Chargement…</p>:!rows.length&&!error?<p className="empty">Aucun élément à afficher.</p>:null}
 {rows.map(r=><article key={r.ref} className="record"><div><strong>{r.ref}</strong> · {pretty(r.day)} {r.slot&&"à "+r.slot}{kind==="booking"?" · "+r.seats+" pers.":""}
 <h3>{r.name}</h3><p>{r.email}</p>
 {r.details.map(l=><div key={l.id}>{l.qty} × {l.name} · {money(l.price*l.qty)}</div>)}
 {kind==="order"&&<b>Total · {money(r.total)}</b>}<p className="note">{r.note}</p></div>
 <label>Statut<select disabled={busy} value={r.status} onChange={e=>status(r,e.target.value)}>{statuses[kind].map(s=><option key={s}>{s}</option>)}</select></label></article>)}
 <div className="actions">{offset>0&&<button className="btn outline" onClick={()=>page(offset-30)}>Précédents</button>}{more&&<button className="btn outline" onClick={()=>page(offset+30)}>Suivants</button>}</div></section>
}
function Schedule({initial,save,busy}:{initial:Hours,save:(h:Hours)=>void,busy:boolean}){
 const [h,set]=useState(initial),[date,choose]=useState("")
 const invalid=h.services.some(xs=>xs.some(x=>x.from>=x.to)||(xs.length===2&&xs[0].to>xs[1].from))
 function modify(d:number,f:(s:Hours["services"][number])=>void){const v=structuredClone(h);f(v.services[d]);set(v)}
 return <form className="panel formBody" onSubmit={e=>{e.preventDefault();save(h)}}>
 <h2>Horaires et capacités</h2>
 <p>Créneaux toutes les 30 minutes, jusqu’à 30 minutes avant la fin du service. Les changements concernent les nouvelles demandes. Vérifiez les réservations et commandes existantes avant de fermer un service.</p>
 <div className="fields2"><label>Places par créneau<input required type="number" min="1" max="250" value={h.seats||""} onChange={e=>set({...h,seats:+e.target.value})}/></label>
 <label>Retraits par créneau<input required type="number" min="1" max="100" value={h.pickups||""} onChange={e=>set({...h,pickups:+e.target.value})}/></label></div>
 {days.map((label,d)=><div className="adminDay" key={label}><strong>{label}</strong>{!h.services[d].length&&<span>Fermé</span>}
 {h.services[d].map((s,i)=><div className="actions" key={i}>{(["from","to"] as const).map(k=><label key={k}>{k==="from"?"De":"À"}<input type="time" required step="1800" value={s[k]} onChange={e=>modify(d,x=>{x[i][k]=e.target.value})}/></label>)}<button className="textLink" type="button" onClick={()=>modify(d,x=>x.splice(i,1))}>Retirer</button></div>)}
 {h.services[d].length<2&&<button className="textLink" type="button" onClick={()=>modify(d,x=>x.push(x.length?{from:"19:00",to:"23:00"}:{from:"12:00",to:"15:00"}))}>Ajouter un service</button>}</div>)}
 <h3>Fermetures exceptionnelles</h3><div className="actions"><input type="date" aria-label="Fermeture exceptionnelle" value={date} onChange={e=>choose(e.target.value)}/><button className="textLink" type="button" disabled={!date||h.closures.includes(date)} onClick={()=>{set({...h,closures:[...h.closures,date].sort()});choose("")}}>Ajouter la date</button></div>
 {h.closures.map(d=><div className="actions" key={d}>{pretty(d)}<button type="button" className="textLink" onClick={()=>set({...h,closures:h.closures.filter(t=>t!==d)})}>Retirer</button></div>)}
 {invalid&&<p role="alert" className="error">Les services doivent se suivre dans l’ordre et ne pas se chevaucher.</p>}
 <button className="btn wine" disabled={busy||invalid}>{busy?"Enregistrement…":"Enregistrer les horaires"}</button>
 </form>
}

import {CalendarDays, ShoppingBag, X, Leaf, WheatOff, Vegan, Plus, Minus, Trash2} from "lucide-react"
import {useRef,useEffect, type ReactNode} from "react"
import {house,days,pretty,photo,money,diets,type Item,type Hours} from "./config"

export async function api(query:string,data?:unknown){
 const r=await fetch("/api/service"+query,data?{method:"POST",headers:{"Content-Type":"application/json","X-Naya":"1"},body:JSON.stringify(data)}:{cache:"no-store"})
 const result=await r.json().catch(()=>null) as {error?:string,slots:string[],version:number,receipt:import("./config").Ticket,tickets:import("./config").Ticket[],more:boolean,config:import("./config").Config}|null
 if(!r.ok||!result)throw new Error(result?.error||"Le service est indisponible. Merci de réessayer.")
 return result
}
export function errorText(e:unknown){return e instanceof TypeError?"Connexion interrompue. Réessayez.":e instanceof Error?e.message:"Une erreur est survenue. Merci de réessayer."}
export function Logo(){
 return <a href="/" className="logo" aria-label="Table Naya, accueil">
 <svg viewBox="0 0 66 52" width="50" height="42" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" aria-hidden="true">
 <path d="M3 35h60M14 35a19 19 0 0138 0M10 41q6 2 12 0t12 0 12 0 10 0M20 47q6 2 12 0t12 0"/>
 {Array.from({length:13},(_,i)=><path key={i} d={"M33 12V"+(i%2?7:2)} transform={"rotate("+(i-6)*13+" 33 35)"}/>)}
 </svg><span>Table <i>Naya</i></span></a>
}
export function Reserve({long=false}:{long?:boolean}){return <a className="btn wine" href="/reserver"><CalendarDays/>{long?"Réserver une table":"Réserver"}</a>}
export function Order({count=0,long=false}:{count?:number,long?:boolean}){return <a className="btn outline" href="/commander"><ShoppingBag/>{long?"Commander à emporter":"Commander"}{count>0&&<b className="badge">{count}</b>}</a>}
export function Eyebrow({children}:{children:ReactNode}){return <div className="eyebrow">{children}</div>}
export function HoursTable({hours}:{hours:Hours}){
 const groups:{start:number,end:number,value:string}[]=[]
 hours.services.forEach((services,i)=>{
  const value=services.map(s=>s.from.replace(":","h")+" – "+s.to.replace(":","h")).join("  /  ")||"Fermé"
  const last=groups.at(-1)
  if(last?.value===value)last.end=i
  else groups.push({start:i,end:i,value})
 })
 return <div className="hours">{groups.map(g=><div key={g.start}><span>{days[g.start]}{g.start!==g.end&&" – "+days[g.end].toLowerCase()}</span><span>{g.value}</span></div>)}{hours.closures.length>0&&<p>Fermetures exceptionnelles le {hours.closures.map(pretty).join(", le ")}.</p>}</div>
}
export function Modal({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const dialog=ref.current!; dialog.showModal(); document.body.style.overflow="hidden";return ()=>{dialog.close();document.body.style.overflow=""}},[])
 return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
 <div className="modalContent"><button className="icon close" aria-label="Fermer" onClick={close}><X/></button>{children}</div></dialog>
}
export function Tags({item}:{item:Item}){return <div className="tags">{item.tags.map(t=>{const T=t===diets[0]?Leaf:t===diets[1]?Vegan:WheatOff;return <span key={t}><T size={15}/>{t}</span>})}</div>}
export function Quantity({name,value,set}:{name:string,value:number,set:(n:number)=>void}){
 return <div className="qty"><button type="button" aria-label={(value===1?"Supprimer ":"Retirer une unité de ")+name} onClick={()=>set(value-1)}>{value===1?<Trash2/>:<Minus/>}</button><span aria-live="polite">{value}</span><button type="button" aria-label={"Ajouter une unité de "+name} disabled={value>=20} onClick={()=>set(value+1)}><Plus/></button></div>
}
export function Dish({item,open}:{item:Item,open:()=>void}){
 return <article className="dish"><button onClick={open} aria-label={"Détails · "+item.name}>
 <div className="image"><img loading="lazy" src={photo(item.pic)} alt=""/>{!item.available&&<span className="out">Indisponible</span>}<span className="peek"><Plus/></span></div>
 <span className="dishHead"><span className="dishName">{item.name}</span><b>{money(item.price)}</b></span></button>
 <p>{item.desc}</p><Tags item={item}/></article>
}
export function Demo(){return <p className="demo"><strong>{house.demo}</strong><br/>Utilisez des coordonnées de test. Aucun message ne sera envoyé et aucun paiement ne sera effectué.</p>}


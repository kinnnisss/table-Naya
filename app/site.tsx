"use client"
import {useState,useEffect} from "react"
import {Menu,X,ChevronLeft,ChevronRight,ShoppingBag,MapPin,Clock3,Mail,Plus,Expand} from "lucide-react"
import {house,money,diets,categories,photo,linesFor,totalFor,type Basket,type Item,type Config,type localNow} from "./config"
import {Logo,Reserve,Order,HoursTable,Modal,Dish,Tags,Quantity,Eyebrow} from "./common"
import {GuestForm} from "./guest"

const nav=[["/","Accueil"],["/carte","La carte"],["/restaurant","Notre restaurant"],["/contact","Contact"]]
type Props={initialData:Config,route:string,now:ReturnType<typeof localNow>,failed:boolean}
const slides=[["hero","Bar rôti au safran"],["salle","La salle face à l’océan"],["dressage","En cuisine"]]
const gallery=[["salle","La salle ouverte sur l’Atlantique"],["table","Une table pour deux"],["dressage","Les dernières herbes avant le service"],["gambas","Gambas à la braise"],["bissap","Le bissap à la menthe"],["tarte","Mangue et meringue"]]
function Hero(){
 const [slide,setSlide]=useState(0)
 return <section className="hero" aria-label="À la découverte de Table Naya">
 <img className={"heroPhoto hero"+slide} key={slide} src={photo(slides[slide][0])} alt={slides[slide][1]} fetchPriority="high"/>
 <div className="wrap heroInner"><div className="heroText">
 <Eyebrow>Restaurant à {house.city} <span>·</span> {house.district}</Eyebrow>
 <h1>Le goût du<br/><i>partage.</i></h1>
 <p>Une cuisine contemporaine aux accents sénégalais, à savourer face à l’Atlantique.</p>
 <div className="actions"><Reserve long/><a href="/carte" className="btn glass">Découvrir la carte</a></div>
 </div>
 <div className="heroFoot"><div className="indicators">{slides.map(([src,label],i)=><button key={src} aria-label={"Voir la photo · "+label} aria-pressed={slide===i} onClick={()=>setSlide(i)}/>)}</div>
 <div className="slideControls"><span aria-live="polite">{slides[slide][1]}</span><button className="icon" aria-label="Photo précédente" onClick={()=>setSlide((slide+2)%3)}><ChevronLeft/></button><button className="icon" aria-label="Photo suivante" onClick={()=>setSlide((slide+1)%3)}><ChevronRight/></button></div>
 </div></div>
 </section>
}
function Home({data,open}:{data:Config,open:(i:Item)=>void}){
 const choices=[...new Set([...house.signatures.map(id=>data.items.find(i=>i.id===id)),...data.items])].filter((i):i is Item=>!!i?.available).slice(0,3)
 return <><Hero/>
 {choices.length>0&&<section className="wrap signatures"><div className="titleRow"><h2>Nos plats <i>signatures</i></h2><a className="textLink" href="/carte">Voir toute la carte</a></div>
 <div className="dishGrid">{choices.map(i=><Dish key={i.id} item={i} open={()=>open(i)}/>)}</div></section>}
 <section className="feature"><img src={photo("salle")} loading="lazy" alt="Salle aux tons terracotta et banquettes bordeaux ouverte sur l’océan"/>
 <div><Eyebrow>Notre restaurant</Eyebrow><h2>Aux premières loges <i>sur l’océan</i></h2>
 <p>La lumière traverse les suspensions tressées. On tire une chaise, on partage les premiers pastels et le bissap arrive bien frais. Aux Almadies, la table est dressée pour prendre son temps.</p>
 <a className="textLink" href="/restaurant">Découvrir la maison</a></div></section>
 <section className="wrap split section"><div><Eyebrow>Dans nos cuisines</Eyebrow><h2>Du marché <i>à l’assiette</i></h2><p>Notre journée commence par le choix du poisson. Pour le reste, les étals donnent le ton. Un citron vert réveillera les oignons du yassa, une mangue bien mûre finira en tarte.</p><Order long/></div><img src={photo("cheffe")} loading="lazy" alt="La cheffe termine le dressage d’un plat en cuisine"/></section></>
}

function About(){
 const [pic,setPic]=useState<number|null>(null)
 return <><section className="wrap split section story"><div><Eyebrow>Notre restaurant</Eyebrow><h1>La maison <i>Naya</i></h1>
 <p>Avant de devenir une adresse aux Almadies, Table Naya était une grande table du dimanche. Naya cuisinait pour ses proches. À chaque coup de sonnette, on se serrait un peu pour faire de la place.</p>
 <p>Sa fille, la cheffe Aïda, a gardé ce réflexe. Dans sa salle tournée vers l’océan, elle sert les recettes de son enfance avec les produits qu’elle choisit au marché le matin.</p><Reserve long/></div>
 <img src={photo("cheffe")} alt="Aïda, cheffe de la maison fictive Table Naya"/></section>
 <section className="feature"><img src={photo("dressage")} loading="lazy" alt="Dressage d’un poisson rôti"/><div><Eyebrow>La cuisine</Eyebrow><h2>Le temps <i>du goût</i></h2>
 <p>Deux heures pour confire les oignons du yassa, une poignée de secondes pour saisir les gambas. Nous jouons avec le feu, les jus courts et l’acidité du tamarin pour faire ressortir chaque saveur.</p><a className="textLink" href="/carte">Explorer la carte</a></div></section>
 <section className="wrap section"><h2>La maison <i>en images</i></h2><div className="gallery">{gallery.map(([src,label],i)=><button className="image" key={src} onClick={()=>setPic(i)} aria-label={"Agrandir · "+label}><img loading="lazy" src={photo(src)} alt={label}/><span className="peek"><Expand/></span></button>)}</div></section>
 {pic!==null&&<Modal title="Galerie" close={()=>setPic(null)}><img className="largePic" src={photo(gallery[pic][0])} alt={gallery[pic][1]}/><div className="galleryNav"><button className="icon" aria-label="Photo précédente" onClick={()=>setPic((pic+gallery.length-1)%gallery.length)}><ChevronLeft/></button><span aria-live="polite">{gallery[pic][1]}</span><button className="icon" aria-label="Photo suivante" onClick={()=>setPic((pic+1)%gallery.length)}><ChevronRight/></button></div></Modal>}</>
}
const faq=[
 ["Comment réserver une table ?","Choisissez le nombre de convives, une date et une heure parmi les disponibilités. Après validation, conservez la référence affichée. Aucun e-mail de confirmation ne part de cette démonstration."],
 ["Peut-on venir en groupe ?","La réservation en ligne accepte jusqu’à "+house.maxGuests+" convives. Pour une table plus grande ou une privatisation, utilisez le formulaire de contact en mode test."],
 ["Proposez-vous des plats végétariens ?","Oui, utilisez les filtres de la carte pour repérer les recettes végétariennes, végétaliennes ou sans gluten. Les indications décrivent les ingrédients et ne garantissent pas l’absence de traces."],
 ["Comment retirer ma commande ?","Choisissez votre créneau et présentez votre référence à l’accueil. Le règlement est prévu sur place. Dans cette démonstration, aucun plat n’est préparé et aucun montant n’est débité."],
 ["La salle est-elle accessible en fauteuil roulant ?","Dans cet exemple, l’entrée est de plain-pied. Vous pouvez préciser le besoin d’une table facilement accessible dans votre réservation de test."]
]
function Contact({data,now}:{data:Config,now:Props["now"]}){
 return <><div className="wrap section"><div className="contactGrid"><div className="information"><Eyebrow>Infos pratiques</Eyebrow><h1>Nous <i>contacter</i></h1><h3><MapPin/>Nous trouver</h3>
 <p>{house.address}<br/>{house.district}, {house.city}, {house.country}<br/><small>Adresse fictive</small></p>
 <p className="inline"><Mail/>{house.email}</p>
 <h3><Clock3/>Horaires de service</h3><HoursTable hours={data.hours}/>
 <img className="contactPic" loading="lazy" src={photo("table")} alt="Une table pour deux près de la fenêtre"/></div>
 <div className="panel"><GuestForm kind="message" data={data} now={now}/></div></div>
 <section className="faq"><h2>Questions <i>fréquentes</i></h2>{faq.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</section></div></>
}
export default function Site({route,initialData:data,now,failed}:Props){
 const [menu,setMenu]=useState(false), [cat,setCat]=useState("Tout"),[diet,setDiet]=useState(""),[dish,setDish]=useState<Item|null>(null)
 const [basket,change]=useState<Basket>({}),[payment,setPayment]=useState(false)
 const order=route==="/commander",cart=linesFor(data.items,basket),count=cart.reduce((s,i)=>s+i.qty,0)
 const total=totalFor(cart),blocked=cart.some(l=>!data.items.find(i=>i.id===l.id)?.available)
 const visible=data.items.filter(i=>(cat==="Tout"||cat===i.cat)&&(!diet||i.tags.includes(diet)))
 function save(b:Basket){change(b);try{localStorage.setItem("naya-cart",JSON.stringify(b))}catch{}}
 function qty(id:string,n:number){const b={...basket};if(n>0)b[id]=Math.min(n,20);else delete b[id];save(b)}
 useEffect(()=>{
  function restore(){try{const raw=JSON.parse(localStorage.getItem("naya-cart")||"{}");const b:Basket={};data.items.forEach(i=>{if(Number.isInteger(raw[i.id])&&raw[i.id]>0&&raw[i.id]<=20)b[i.id]=raw[i.id]});change(b)}catch{}}
  restore()
  const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenu(false)}
  window.addEventListener("pageshow",restore);window.addEventListener("keydown",close)
  return ()=>{window.removeEventListener("pageshow",restore);window.removeEventListener("keydown",close)}
 },[data])
 function scrollTop(){window.scrollTo({top:0,behavior:"instant"})}
 function goOrder(id:string){qty(id,(basket[id]||0)+1);setDish(null);if(!order)window.location.assign("/commander")}
 return <><a href="#principal" className="skip">Aller au contenu</a>
 <header className="header"><div className="bar"><Logo/>
 <nav aria-label="Navigation principale" id="navigation" className={menu?"open":""}>{nav.map(([href,label])=><a key={href} href={href} aria-current={route===href?"page":undefined}>{label}</a>)}<div className="menuExtra"><Order count={count}/></div></nav>
 <div className="actions headerActions"><Order count={count}/><Reserve/><button className="burger icon" aria-label={menu?"Fermer le menu":"Ouvrir le menu"} aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></div></header>
 <main id="principal">
 {failed&&<div role="alert" className="error center">La carte en direct est indisponible. <button onClick={()=>location.reload()}>Réessayer</button></div>}
 {route==="/"&&<Home data={data} open={setDish}/>}
 {route==="/restaurant"&&<About/>}
 {route==="/contact"&&<Contact data={data} now={now}/>}
 {route==="/reserver"&&<div className="wrap section bookingGrid"><div className="bookingImage"><img src={photo("table")} alt="La banquette et le couvert près de la fenêtre"/><div><Eyebrow>{house.district} · {house.city}</Eyebrow><h1>Réserver<br/><i>une table</i></h1></div></div><div className="panel"><GuestForm kind="booking" data={data} now={now}/></div></div>}
 {(order||route==="/carte")&&<div className="wrap section catalog">
 {payment?<div className="checkout"><h1>Votre <i>commande</i></h1><div className="panel"><GuestForm kind="order" data={data} now={now} cart={cart} back={()=>{setPayment(false);scrollTop()}} clear={()=>save({})}/></div></div>:<>
 <div className="pageTitle"><Eyebrow>{order?"Retrait au restaurant":"Cuisine de saison"}</Eyebrow><h1>{order?<>Commander <i>à emporter</i></>:<>La <i>carte</i></>}</h1>
 <p>{order?"Choisissez vos plats, puis votre créneau de retrait. Paiement sur place.":"Des entrées à partager, des plats de saison et quelques douceurs."}</p></div>
 <div className={order?"orderGrid":""}><div>
 <div className="filters"><div className="tabs" role="group" aria-label="Catégories">{["Tout",...categories].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>
 <select aria-label="Préférence alimentaire" value={diet} onChange={e=>setDiet(e.target.value)}><option value="">Toutes les préférences</option>{diets.map(d=><option key={d}>{d}</option>)}</select></div>
 <span role="status" className="sr">{visible.length} résultats</span>
 {!visible.length&&<p className="empty">Aucune recette ne correspond à ces critères. <button className="textLink" onClick={()=>{setCat("Tout");setDiet("")}}>Retirer les filtres</button></p>}
 {categories.map(c=>visible.some(i=>i.cat===c)&&<section key={c} className="category"><h2>{c}</h2>
 <div className={order?"orderList":"dishGrid"}>{visible.filter(i=>i.cat===c).map(i=>order?
 <article key={i.id} className="orderItem"><button className="thumb image" aria-label={"Détails · "+i.name} onClick={()=>setDish(i)}><img src={photo(i.pic)} alt="" loading="lazy"/></button>
 <div><h3>{i.name}</h3><p>{i.desc}</p><Tags item={i}/><strong>{money(i.price)}</strong></div>
 {!i.available?<b className="sold">Indisponible</b>:basket[i.id]?<Quantity name={i.name} value={basket[i.id]} set={v=>qty(i.id,v)}/>:<button className="btn outline small" aria-label={"Ajouter "+i.name} onClick={()=>qty(i.id,1)}><Plus/>Ajouter</button>}</article>:
 <Dish key={i.id} item={i} open={()=>setDish(i)}/>)}</div></section>)}
 <p className="fine">Les préférences indiquent les ingrédients de la recette. Des traces d’allergènes restent possibles.</p>
 {!order&&<div className="actions"><Reserve long/><Order long/></div>}</div>
 {order&&<aside className="panel cart" id="panier"><h2><ShoppingBag/>Votre panier</h2>
 {!count?<p className="empty">Votre panier est vide. Ajoutez un plat pour commencer.</p>:<>
 {cart.map(l=><div key={l.id} className="cartItem"><strong>{l.name}</strong><button aria-label={"Supprimer du panier · "+l.name} onClick={()=>qty(l.id,0)}><X size={18}/></button>
 <Quantity name={l.name} value={l.qty} set={n=>qty(l.id,n)}/><b>{money(l.qty*l.price)}</b></div>)}
 {blocked&&<p role="alert" className="error">Retirez les articles indisponibles pour continuer.</p>}
 <div className="total" aria-live="polite"><span>Total</span>{money(total)}</div>
 <button className="btn wine wide" disabled={blocked} onClick={()=>{setPayment(true);scrollTop()}}>Choisir le retrait</button></>}
 <small>Paiement sur place · Démonstration</small></aside>}</div></>}</div>}
 </main>
 <footer><div className="wrap foot"><div><Logo/><p>{house.district}, {house.city}<br/>{house.email}</p></div>
 <div><h3>Horaires</h3><HoursTable hours={data.hours}/></div>
 <div><h3>À table</h3><a href="/carte">La carte</a><a href="/reserver">Réserver une table</a><a href="/commander">Commander à emporter</a><a href="/contact">Contact et questions</a></div></div>
 <div className="wrap legal"><span>{house.demo}</span><a href="/gestion">Espace propriétaire</a></div></footer>
 {!payment&&<div className="mobileDock">{order&&count>0?<a className="btn wine wide" href="#panier"><ShoppingBag/>Voir le panier ({count}) · {money(total)}</a>:<><Order count={count}/><Reserve/></>}</div>}
 {dish&&<Modal title={dish.name} close={()=>setDish(null)}><img className="modalPhoto" src={photo(dish.pic)} alt={dish.name}/><div className="modalBody"><Eyebrow>{dish.cat}</Eyebrow><h2>{dish.name}</h2><p>{dish.desc}</p><Tags item={dish}/><div className="total">{money(dish.price)}</div>
 {dish.available?<button className="btn wine wide" disabled={basket[dish.id]>=20} onClick={()=>goOrder(dish.id)}><ShoppingBag/>{basket[dish.id]>=20?"Maximum de 20 atteint":"Ajouter au panier"}</button>:<p>Indisponible pour le moment.</p>}</div></Modal>}</>
}


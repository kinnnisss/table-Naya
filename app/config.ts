export const house = {
  name:"Table Naya", city:"Dakar", district:"Les Almadies", country:"Sénégal",
  address:"Promenade imaginaire des Flamboyants", email:"bonjour@table-naya.example",
  currency:"F CFA", zone:"Africa/Dakar", lead:30, horizon:60, maxGuests:8,
  demo:"Démonstration — restaurant fictif",
  photos:["hero","salle","cheffe","table","dressage","dorade","pastels","burrata","veloute","bar","yassa","gambas","boeuf","fonio","aubergine","tarte","chocolat","sorbet","riz","bissap","gingembre","cafe","eau","mangue"],
  signatures:["yassa","gambas","tarte"]
}
export function photo(key:string) {return "/photos/"+key+".webp"}
export function money(price:number){return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")+" "+house.currency.replaceAll(" "," ")}
export const categories=["Entrées","Plats","Desserts","Boissons"] as const
export const diets=["Végétarien","Végétalien","Sans gluten"] as const
export type Item={id:string,name:string,desc:string,price:number,cat:typeof categories[number],tags:string[],pic:string,available:boolean}
export type Service={from:string,to:string}
export type Hours={services:Service[][],seats:number,pickups:number,closures:string[]}
export type Config={version:number,items:Item[],hours:Hours}
export const days=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"]
export const statuses={
 booking:["Confirmée","Arrivée","Terminée","Annulée"],
 order:["Reçue","En préparation","Prête","Retirée","Annulée"],
 message:["Nouveau","Lu","Traité"]
}
export type Kind=keyof typeof statuses
export type Basket=Record<string,number>
export type Line={id:string,name:string,qty:number,price:number}
export type Ticket={ref:string,kind:Kind,day:string,slot:string,seats:number,status:string,name:string,email:string,note:string,details:Line[],total:number,created:number}
const [v,veg,g]=diets
const plant=[v,veg,g]
function dish(id:string,cat:Item['cat'],name:string,desc:string,price:number,tags:string[]=[]):Item{
 return {id,cat,name,desc,price,tags,pic:id,available:true}
}
const [starter,main,dessert,drink]=categories
export const initial:Config={
 version:0,
 hours:{seats:16,pickups:6,closures:[],services:days.map((_,i)=>i===0?[]:i===6?[{from:"12:00",to:"16:00"}]:[{from:"12:00",to:"15:00"},{from:"19:00",to:i>=4?"23:30":"23:00"}])},
 items:[
 dish("pastels",starter,"Pastels de thon","Trois chaussons dorés, thon aux herbes et sauce tomate au piment doux.",4000),
 dish("dorade",starter,"Dorade aux agrumes","Fines tranches de dorade crue, pamplemousse rose, radis et huile de coriandre.",6500,[g]),
 dish("burrata",starter,"Burrata du jardin","Tomates de saison, burrata au lait de vache, basilic et huile d’olive.",5500,[v,g]),
 dish("veloute",starter,"Velouté de courge","Courge rôtie, lait de coco, gingembre et graines de courge grillées.",3500,plant),
 dish("bar",main,"Bar rôti au safran","Filet à la peau croustillante, carottes glacées et beurre blanc safrané.",11500,[g]),
 dish("yassa",main,"Suprême de poulet yassa","Oignons longuement confits, citron vert grillé et riz parfumé.",8500,[g]),
 dish("gambas",main,"Gambas à la braise","Gambas ouvertes au gril, beurre à l’ail, persil plat et citron rôti.",12500,[g]),
 dish("boeuf",main,"Filet de bœuf au tamarin","Bœuf saisi, purée d’aubergine fumée, échalotes rôties et jus au tamarin.",13500,[g]),
 dish("fonio",main,"Fonio aux légumes rôtis","Fonio à la vapeur, courge, carottes, haricots verts et oignons rouges marinés.",6500,plant),
 dish("aubergine",main,"Aubergines laquées","Miso de riz, crème de sésame au citron, grenade et herbes fraîches.",7000,plant),
 dish("tarte",dessert,"Tarte à la mangue","Pâte sablée, crème de mangue, zestes de citron vert et meringue dorée.",4500,[v]),
 dish("chocolat",dessert,"Cœur coulant au chocolat","Chocolat noir, pointe de fleur de sel et glace à la vanille.",4500,[v]),
 dish("sorbet",dessert,"Sorbet passion","Deux boules de sorbet maison et pulpe fraîche de fruit de la passion.",3000,plant),
 dish("riz",dessert,"Riz au lait de coco","Riz rond mijoté au lait de coco, dés de mangue et copeaux torréfiés.",3500,plant),
 dish("bissap",drink,"Bissap maison","Fleurs d’hibiscus infusées, menthe fraîche et citron vert, 33 cl.",2000,plant),
 dish("gingembre",drink,"Citronnade au gingembre","Citron pressé, gingembre frais et sirop de canne, 33 cl.",2000,plant),
 dish("mangue",drink,"Nectar de mangue","Mangue mûre mixée et trait de citron, 25 cl.",2500,plant),
 dish("eau",drink,"Eau pétillante","Eau minérale gazeuse, 50 cl.",1500,plant),
 dish("cafe",drink,"Expresso","Café court, arabica fraîchement moulu, 4 cl.",1500,plant)
 ]
}
export function localNow(now=new Date()){
 const parts=new Intl.DateTimeFormat("sv-SE",{timeZone:house.zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now)
 const p=(t:string)=>parts.find(i=>i.type===t)!.value
 return {day:p("year")+"-"+p("month")+"-"+p("day"),minutes:Number(p("hour"))*60+Number(p("minute"))}
}
export function addDays(day:string,n:number){const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function pretty(day:string){return new Date(day+"T12:00:00Z").toLocaleDateString("fr-FR",{day:"numeric",month:"long",weekday:"long",year:"numeric",timeZone:"UTC"})}
export function minutes(t:string){return +t.slice(0,2)*60 + +t.slice(3)}
export function schedule(h:Hours,day:string){
 return h.closures.includes(day)?[]:h.services[(new Date(day+"T12:00:00Z").getUTCDay()+6)%7]||[]
}
export function times(h:Hours,day:string,now=localNow()){
 if(day<now.day||day>addDays(now.day,house.horizon))return []
 const slots:string[]=[]
 for(const s of schedule(h,day)){
  for(let m=minutes(s.from);m<minutes(s.to);m+=30){
   if(day===now.day && m<now.minutes+house.lead)continue
   slots.push(String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"))
  }
 }
 return slots
}
export function firstDay(h:Hours,now=localNow()){
 for(let i=0;i<=house.horizon;i++){const d=addDays(now.day,i);if(times(h,d,now).length)return d}
 return now.day
}
export function linesFor(items:Item[],basket:Basket){return items.filter(i=>basket[i.id]>0).map(i=>({id:i.id,name:i.name,qty:basket[i.id],price:i.price}))}
export function totalFor(lines:Line[]){return lines.reduce((s,l)=>s+l.qty*l.price,0)}


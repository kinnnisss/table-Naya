import {env} from "cloudflare:workers"
import {chatGPTSignInPath,chatGPTSignOutPath,getChatGPTUser} from "../chatgpt-auth"
import {owner,config} from "../../lib/service"
import Admin from "./admin"
export const dynamic="force-dynamic"
export const metadata={title:"Gestion privée — Table Naya",robots:{index:false,follow:false}}
export default async function Management(){
 const user=await getChatGPTUser()
 if(!owner(user,env.NAYA_OWNER))return <main className="wrap section center denial"><h1>Espace <i>propriétaire</i></h1><p>{user?"Ce compte n’est pas autorisé à gérer Table Naya.":"Connectez-vous avec le compte ChatGPT propriétaire de Table Naya."}</p><a className="btn wine" target="_top" href={user?chatGPTSignOutPath("/gestion"):chatGPTSignInPath("/gestion")}>{user?"Se déconnecter":"Se connecter avec ChatGPT"}</a><a href="/" className="textLink">Retour à l’accueil</a></main>
 if(!env.DB)return <p>Service temporairement indisponible.</p>
 return <Admin initial={await config(env.DB)} signOut={chatGPTSignOutPath("/")}/>
}

import {env} from "cloudflare:workers"
import {ZodError} from "zod"
import {getChatGPTUser} from "../../chatgpt-auth"
import {owner,read,write,RequestError} from "../../../lib/service"
export const dynamic="force-dynamic"
const response=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}})
async function route(request:Request){
 try{
  if(!env.DB)throw new Error("DB")
  const admin=owner(await getChatGPTUser(),env.NAYA_OWNER)
  if(request.method==="GET")return response(await read(env.DB,new URL(request.url).searchParams,admin))
  if(request.headers.get("x-naya")!=="1"||request.headers.get("content-type")?.split(";")[0]!=="application/json"||request.headers.get("sec-fetch-site")==="cross-site")return response({error:"Requête refusée."},403)
  const body=await request.text()
  if(body.length>90000)return response({error:"Trop de données."},413)
  return response(await write(env.DB,JSON.parse(body),admin))
 }catch(e){
  if(e instanceof RequestError)return response({error:e.message},e.code)
  if(e instanceof SyntaxError||e instanceof ZodError)return response({error:"Vérifiez les champs, les dates et les valeurs saisies."},400)
  return response({error:"Le service est momentanément indisponible. Réessayez dans un instant."},503)
 }
}
export const GET=route
export const POST=route


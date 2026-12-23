import {env} from "cloudflare:workers"
import Site from "./site"
import {config} from "../lib/service"
import {initial,localNow} from "./config"
export default async function Page({route}:{route:string}){
 let data
 try{data=env.DB?await config(env.DB):null}catch{data=null}
 return <Site route={route} initialData={data||initial} now={localNow()} failed={!data}/>
}

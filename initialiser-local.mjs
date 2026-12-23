// Utilitaire local fourni avec le ZIP de Table Naya.
// Aucune commande distante. Aucune suppression de données.
import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
if(!existsSync('node_modules/wrangler/bin/wrangler.js')){
  console.error('Installez les dépendances avec npm ci avant de poursuivre.')
  process.exit(1)
}
function run(args, capture=false) {
  const result=spawnSync(process.execPath, args, {
    encoding:'utf8',stdio:capture?['ignore','pipe','inherit']:'inherit'
  })
  if(result.error) throw result.error
  if(result.status !== 0){
    if(capture) console.error(result.stdout)
    process.exit(result.status ?? 1)
  }
  return result.stdout
}
console.log('Préparation du projet et de la configuration D1 locale…')
run(['scripts/run-framework.mjs','build'])
const local=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB',
  '--local','--config','dist/server/wrangler.json','--persist-to','.wrangler/state']
function present(){
  const raw=run([...local,'--command',"SELECT name FROM sqlite_master WHERE type='table' AND name IN ('settings','tickets')",'--json'],true)
  return JSON.parse(raw)[0].results.length
}
if(present()===0)run([...local,'--file','drizzle/0000_steep_dakota_north.sql'])
if(present()!==2)throw new Error('Base locale incomplète. Vérifiez les tables settings et tickets. Aucun effacement automatique.')
if(!existsSync('.dev.vars')&&!existsSync('.dev.vars.local')){
  writeFileSync('.dev.vars','# Identité fictive du serveur de développement uniquement.\nNAYA_OWNER=seedy@sites.test\n',{flag:'wx'})
}
console.log('Base locale prête. Lancez npm run dev pour ouvrir Table Naya.')

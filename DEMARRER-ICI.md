# Table Naya · Démarrage sous Windows 11

Cette archive contient les sources de la [démonstration publique](https://table-naya.anderlite635.chatgpt.site), les images originales et les ressources optimisées. Le projet utilise TypeScript, React, Vinext, Cloudflare Workers et D1. Il faut démarrer le serveur pour utiliser les formulaires.

## Première installation

1. Installe [Node.js](https://nodejs.org/fr/) en version 24 avec npm. L’installation des dépendances nécessite Internet.
2. Dans l’Explorateur, utilise **Extraire tout**. Ouvre le dossier **Table-Naya** dans VS Code. Tu dois voir le fichier `package.json` à la racine.
3. Dans **Terminal > Nouveau terminal**, exécute les lignes suivantes dans l’ordre. Sous Windows, `npm.cmd` fonctionne aussi depuis PowerShell.

```powershell
node --version
npm.cmd ci
node initialiser-local.mjs
npm.cmd run dev
```

4. Ouvre l’adresse affichée par le terminal, généralement [http://localhost:5173](http://localhost:5173). Laisse le terminal ouvert. Pour arrêter le site, utilise **Ctrl + C**.

Les fois suivantes, lance seulement `npm.cmd run dev`. Le script d’initialisation compile le projet et crée les tables locales si elles sont absentes. Les nouveaux enregistrements restent sur ton ordinateur dans `.wrangler/state`. La carte et les horaires initiaux viennent de `app/config.ts`.

## Essayer l’administration

En développement local, ouvre [http://localhost:5173/gestion](http://localhost:5173/gestion) et clique sur **Se connecter avec ChatGPT**. Le module de développement utilise une identité fictive sur localhost. L’utilitaire crée un fichier local `.dev.vars` avec cette identité de test si aucun fichier de configuration locale n’existe. Si le serveur annonce un autre port, remplace 5173 par ce port.

Sur le site publié, la connexion passe par Sites et le compte propriétaire. Le ZIP exclut les secrets, les sessions de connexion, la base hébergée, les demandes des visiteurs et les dépendances installées. Les versions des dépendances sont enregistrées dans `package-lock.json`. Garde le fichier `.dev.vars` sur ton ordinateur.

## Où modifier le site

| Besoin | Emplacement |
| --- | --- |
| Carte, coordonnées fictives, prix initiaux, devise et horaires | `app/config.ts` |
| Accueil, navigation, logo et galerie | `app/site.tsx` et `app/common.tsx` |
| Couleurs, polices et affichage mobile | `app/globals.css` |
| Formulaires et confirmations | `app/guest.tsx` |
| Tableau de bord | `app/gestion/` |
| API et contrôles côté serveur | `app/api/service/route.ts` et `lib/service.ts` |
| Schéma des tables et migration SQL | `db/schema.ts` et `drizzle/` |
| 24 visuels WebP, polices et icône | `public/` |
| Image d’ouverture et quatre planches originales en PNG | `Photos-originales/` |

Dès le premier enregistrement des réglages en gestion, la configuration en base prend le relais pour la carte et les horaires. Utilise ensuite le tableau de bord pour les ajuster.

## Vérifications

Depuis le dossier du projet, ces trois commandes exécutent les tests sur une base temporaire, contrôlent TypeScript et recompilent le site.

```powershell
node --import tsx scripts/verify.ts
node node_modules/typescript/bin/tsc --noEmit
npm.cmd run build
```

## Réutilisation pour un restaurant

Consulte `ADAPTATION.md` pour la personnalisation. Le fichier `.openai/hosting.json` identifie le site Table Naya. Crée une instance distincte avec sa propre base et son propre propriétaire avant de publier une version pour un autre client. L’exécution locale ne modifie pas la démonstration en ligne. Les paiements et les envois de messages sont désactivés.

Version publiée 1 · Révision `d2cb5b87441f8d3509843fe5d8582786e9b07cb3`. Les originaux PNG, ce guide et le script d’initialisation sont fournis en complément des fichiers de cette révision.

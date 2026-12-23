# Table Naya

Ce modèle utilise Sites, une base D1 et la connexion ChatGPT. Les photos sont des créations pour ce restaurant fictif. Les deux familles de caractères sont hébergées avec leurs licences dans public/fonts.

## Adapter la maison

- Dans app/config.ts, house regroupe l’adresse de test, la devise, le fuseau horaire, le délai minimum, les visuels et la sélection de l’accueil. Les fichiers WebP sont dans public/photos. Conserver les identifiants des articles et remplacer les photos à nom égal pour faciliter les mises à jour.
- initial définit les horaires, les capacités par demi-heure et les articles avant la première modification. Après enregistrement, les données de gestion conservées en base priment sur ces valeurs initiales. Utiliser /gestion pour modifier ces éléments.
- Les textes de présentation, le diaporama et la galerie se trouvent dans app/site.tsx. Le parcours de validation se trouve dans app/guest.tsx. Les modèles d’horaires et de prix sont partagés avec les contrôles serveur de lib/service.ts.
- Dans Sites, NAYA_OWNER est un secret contenant l’adresse du compte propriétaire vérifiée à la connexion ChatGPT. Sans ce réglage la gestion reste fermée. Contrôler ce réglage avant de transférer la gestion. Ne jamais exposer sa valeur dans le code public.
- Les données de clients et les notes sont stockées dans tickets. Les opérations de gestion et la liste des enregistrements sont réservées au propriétaire. Les visiteurs reçoivent seulement la confirmation de leur propre demande immédiate. Le navigateur conserve les identifiants et quantités du panier, sans coordonnées.

## Essais

Exécuter node --import tsx scripts/verify.ts pour vérifier les règles avec une base SQLite temporaire, puis node_modules/.bin/tsc --noEmit pour vérifier les types. L’aperçu local et la publication utilisent des bases distinctes.

## Avant un passage en exploitation

Remplacer les données fictives et les photos, contrôler les ingrédients, tarifs et capacités réels, fixer les modalités de traitement des coordonnées et la durée de conservation. Prévoir un dispositif contre les demandes abusives, tester l’accès propriétaire et la prise en charge des demandes par la salle et la cuisine. Aucun connecteur de messagerie ou de paiement n’est activé. Le règlement est prévu au restaurant.

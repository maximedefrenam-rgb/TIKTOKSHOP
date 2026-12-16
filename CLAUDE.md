# Projet : vidéos TikTok Shop — nutrition sportive

> **RÈGLE ABSOLUE (consigne utilisateur du 03/12)** : ne JAMAIS produire, rendre, refaire ou retravailler une vidéo
> sans demande explicite de l'utilisateur. Proposer, puis attendre son accord. Cela vaut aussi pour les re-rendus
> « gratuits » (0 crédit voix), les corrections après un audit et les rendus de test.

> **26/11/2026 — décision utilisateur : RETOUR AU FORMAT DU DÉBUT (motion design 2D décrit ci-dessous), graphisme ET
> déroulé des plans identiques aux premières vidéos, voix Simon.** Le format 3D (`METHODE-3D.md`, `src/three/`) et le
> « mix » (`src/mix/`) ont été essayés puis écartés (« pas fan ») : ne plus les utiliser sauf demande explicite.
> Les leçons acquises restent valables : honnêteté (faits de la fiche, affirmations de la marque attribuées),
> allégations UE au mot près, mots interdits TikTok, description sans classement, produit visible dès l'image 0.

Compte TikTok qui vend des produits de nutrition sportive (créatine, whey, pré-workout…) via l'affiliation TikTok Shop.
Vidéos 100 % motion design (Remotion), voix off ElevenLabs, sons et musique générés par code.
Public : 18–30 ans qui font de la muscu.

## Le présentateur (personnage principal)
Animateur de téléachat cartoon, présent dans chaque vidéo. Composant : `src/components/Character.tsx`.

- **Look** : cartoon 2D flat, contours épais, clairement fictif, jamais réaliste. Veste à paillettes flashy
  (magenta `#FF2E88` par défaut, réglable via `character.jacket`), chemise ouverte, chaîne en or,
  banane gominée brillante, sourire immense avec dents qui brillent (petite étincelle), micro rétro à la main.
- **Caractère** : surexcité, en fait des tonnes. Réactions exagérées : yeux qui sortent des orbites,
  s'évanouit de bonheur, frappe le sol. (Pas de chute à la renverse : abandonné.)
- **Parole** : TUTOIEMENT, pour viser directement le spectateur. Énergie de présentateur de téléachat jouée en parodie,
  mais il parle comme un pote de salle qui s'y connaît : direct, drôle, un peu trash (quelques gros mots légers),
  écarts familiers pour l'humour (« pas dans le bide ! »). Jamais « vendeur de tapis » au premier degré.
- **Réactions disponibles** (`character.cues`, calées sur un mot) : `shock` (yeux exorbités),
  `faint` (s'évanouit, cœurs), `slam` (frappe le sol, secousse + boom), `point` (montre le produit),
  `present` (présente), `hop` (petit saut). Bruitages automatiques. La bouche bouge sur les mots de la voix.
- Placé en bas à gauche ; le produit est alors décalé à droite. `hiddenInScenes` pour le cacher sur une scène.
- Voix : Simon (jeune, hyper énergique), voir section ElevenLabs.

## Déroulé pour chaque nouvelle vidéo
Dossier fourni : `produits/<nom>/` avec photo(s) packshot, `infos.md` (nom exact, prix, poids, doses, goûts, commission,
livraison, mentions de l'emballage), parfois `script.md` validé.

1. Lire `infos.md`.
2. Sans script validé : proposer 2 scripts et 2 accroches différentes. **Attendre le choix.**
3. Générer la voix (2 prises) et laisser choisir : `npm run tts -- --video <nom> --take 1` puis `--take 2`,
   puis `npm run take -- <nom> <n>`.
4. Timing de chaque mot (endpoint « with timestamps », sinon `scripts/transcribe.py` faster-whisper small fr).
5. Musique : `npm run music -- --video <nom>` (sons : bibliothèque `public/sfx/` déjà prête).
6. Construire `videos/<nom>/config.ts` à partir du modèle et l'ajouter à `videos/index.ts`.
7. Aperçu `npx remotion studio` et **attendre l'accord**.
8. Rendu final `npm run render -- <nom>` puis vérifier soi-même les images clés (0,5 s, ~5 s, milieu, 3/4, fin) dans `out/frames/`.
9. Légende TikTok prête à coller.
10. Ajouter une ligne dans `suivi.md`.

## Règles d'écriture des scripts
- 25 à 35 s, soit ~75 à 95 mots (jusqu'à 40 s accepté par l'utilisateur pour la créatine n°1).
- Toujours passer les prises dans `python3 scripts/tighten.py --video <nom> --take <n>` (débit rapide par défaut :
  silences et respirations max 0,10 s, tempo ×1,18). Il raccourcit les silences
  (rires et souffles conservés) et accélère légèrement, sans régénérer (0 crédit). Originaux gardés en `*-brut.*`.
- 5 temps : accroche (0–2 s) → problème ou prix (2–8 s) → explication animée (8–20 s) → bénéfice autorisé (20–28 s)
  → appel à l'action vers le panier orange (28 s–fin).
- Accroche choc dans les 2 premières secondes : chiffre fort ou idée reçue à casser.
- Phrases courtes, langage parlé, tutoiement.
- **Piège des mots répétés** : `at(w, 'mot', n)` prend la n-ième occurrence ; « deux » (deux mille…), « et », « des »,
  « pour »… reviennent souvent → toujours vérifier la bonne occurrence (sinon une scène démarre trop tôt).
- **Retour utilisateur après la vidéo n°1** : parler PLUS VITE et PLUS DIRECT. Le bénéfice doit être compris tout de suite,
  sans détour. Oser des punchlines trash qui interpellent le spectateur, du style « arrête d'avoir un putain de … »
  (gros mots assumés, c'est ce qui marche sur TikTok). Peu de « ... » (ils créent de longs silences).
- **Retour utilisateur (vidéo n°2)** : les arguments qui VENDENT (prix, promo, livraison gratuite) le plus tôt possible.
  Accroches de stupéfaction façon « WHAT THE FUCK ?! Qui a validé ce prix ?! » (esprit « le stagiaire s'est trompé »),
  mais sans affirmer une fausse erreur de prix ni un faux stock limité. Achat impulsif : promo réelle, prix barré, prix par dose.
- **PAS d'humour noir** (essayé sur créatine / ZAP / autobronzant : jugé nul par l'utilisateur). Ce qui marche pour lui :
  l'interpellation trash directe (« blanc comme un CUL », « arrête de … putain »), la stupéfaction sur le prix (« wsh / WTF,
  qui a validé ce prix ?! »), les situations du quotidien exagérées (« Maldives / Guingamp », « garde ton fric pour ton poulet-riz »).
  Garde-fou : une punchline ne doit jamais suggérer un effet non autorisé (ex. pour la créatine, pas de promesse
  de prise de muscle ou de perte de gras ; pour les protéines, « masse musculaire » est autorisé).

## Allégations (règles UE compléments alimentaires)
Seules les allégations santé autorisées par l'UE :
- Protéines : « contribuent à augmenter la masse musculaire » / « contribuent au maintien de la masse musculaire ».
- Créatine (3 g/jour) : « augmente la performance physique lors d'exercices courts et intenses répétés ».
- Tout autre produit / ingrédient : uniquement l'allégation écrite sur l'emballage ou la fiche, sinon demander.
- Caféine (sachets ZAP…) : « énergie » AUTORISÉ par l'utilisateur, ton pub (« l'énergie qui monte », « dans ta zone ») —
  c'est le nom du produit (« sachets énergétiques / energy pouches ») ; jamais « illimitée » ni promesse chiffrée. Sinon des faits
  (mg par dose, comparaison chiffrée avec un expresso ≈ 80 mg selon l'EFSA) et des moments d'usage. Jamais d'incitation
  à la nuit blanche ou à enchaîner les doses. Mention à l'écran : « Contient de la caféine (… mg). Déconseillé aux enfants
  et aux femmes enceintes ou allaitantes » (à aligner sur le verso de l'emballage).
- **Mots interdits TikTok (vidéo ZAP « C'est pas du snus » restreinte)** : jamais « snus », « nicotine », « tabac »,
  « cigarette », « vape », même pour dire « ce n'est PAS du… » ni « zéro nicotine ». Pour les sachets de caféine : angle prix,
  comparaison avec un expresso, moments d'usage. « Sous la lèvre » est autorisé (validé par l'utilisateur).
- Les réactions du personnage ne doivent jamais suggérer un effet non autorisé.

## ElevenLabs
- Clé : variable d'environnement `ELEVENLABS_API_KEY` (sinon `.env`). Ne jamais l'écrire dans le code ni l'afficher.
  `.env` est dans `.gitignore`. Solde consultable : `npm run eleven:test` (offre Creator, 241 000 caractères/mois). Lire le solde AVANT chaque génération.
- Dans l'environnement cloud, Node doit passer par le proxy : utiliser les commandes `npm run` (elles ajoutent `NODE_USE_ENV_PROXY=1`).
- Modèle par défaut `eleven_v3` avec balises d'émotion : `[excited]`, `[enthusiastic]`, `[laughs]`, `[serious]`.
- Secours `eleven_multilingual_v2` (stability 0.30, similarity 0.75, style 0.50, speed 1.05) : `--fallback`, balises retirées.
- Voix du compte : **Simon** (« Cheerful, Energetic and Rapid », jeune, parisien, hyper énergique),
  `voiceId` `mvhJVdVoTWVUtL4keT7W`, enregistré dans `src/brand.ts`. Toujours réutiliser cette voix.
- Nombres en lettres, MAJUSCULES sur les mots à appuyer, « ... » pour les pauses.
- **Jamais d'argot de 2–4 lettres en MAJUSCULES** (« WSH » a été épelé W-S-H) : écrire « wesh », « wtf » → « ouatte-de-fuck »
  si besoin ; les MAJUSCULES seulement sur des mots normaux. Pour corriger un mot sans tout régénérer :
  `scripts/patch_intro.py` (remplace le début de la voix par un extrait de quelques caractères).
- **ÉMOTION MAXIMALE, collée au script** : une balise d'émotion à chaque changement d'intention (quasiment chaque phrase),
  choisie selon ce qui se passe : `[excited]`, `[enthusiastic]`, `[shouting]` (prix choc, CTA), `[gasps]` / `[amazed]` (révélation),
  `[laughs]` / `[chuckles]` (vanne), `[sarcastic]` (idée reçue cassée), `[whispers]` (confidence, « entre nous... »),
  `[serious]` (allégation autorisée, dite avec aplomb), `[mischievously]`. Ponctuation expressive (« ?! », « ... »),
  interjections parlées (« Attends... », « Nan mais ALLÔ ! »). Les réactions du personnage tombent sur les mêmes mots.
- **Pas de blancs entre les phrases** (retour vidéo n°2) : enchaîner les phrases avec des virgules plutôt que des points,
  pas de « ... » ; balises qui changent le TON (`[excited]`, `[shouting]`, `[sarcastic]`, `[mischievously]`) plutôt que
  celles qui ajoutent un BRUIT (`[laughs]`, `[gasps]`, `[sighs]` : 1 seule par vidéo maximum, ils créent ~0,3–0,6 s de trou).
  `tighten.py` raccourcit aussi les respirations entre les mots (blanc max 0,10 s).
- Prises : la prise 1 en stabilité 0 (« Creative », émotion maximale), la prise 2 en 0.5 (« Natural », plus fiable) ;
  l'utilisateur choisit.
- Économiser les crédits : pas de régénération sans raison. Budget outils total ~50 €/mois.

## Direction artistique (identique partout)
- Fond noir `#0B0B0F`, léger dégradé radial de l'accent au centre, grain subtil.
- Accent = couleur dominante de l'emballage (défaut jaune `#FFD60A`). Texte blanc. Croix/alertes rouge `#FF3B30`.
- Polices : Anton (titres, chiffres), Inter Bold (petits textes) via @remotion/google-fonts.
- Animations énergiques en `spring()` avec léger dépassement, secousse caméra sur les impacts,
  transitions whip pan / zoom traversant de 6 à 10 images.
- Produit JAMAIS immobile : flottement, rotateY entre -12° et 12°, reflet qui le balaie, ombre douce.
- Aucune animation en boucle visible. Pas de sous-titres complets : mots-clés et chiffres calés sur la voix.
- Signature : au moins un « produit en coupe » par vidéo (scène `cutaway`).

## Formats
1. Prix choc (prix par dose). 2. Idée reçue. 3. Produit en coupe. 4. Comparatif (vs moyenne, sans nommer de concurrent).

## Règles TikTok Shop
- Produit visible dans les 2 premières secondes et dans la majorité des scènes.
- Ne jamais déformer, recolorer ni modifier l'emballage ; ne jamais inventer un emballage (autre goût…) sans photo.
- Le texte à l'écran ne promet jamais plus que la voix.
- Aucun texte important dans les 250 px du bas ni les 150 px de droite.

## Règles visuelles pour attirer l'œil et vendre (décidées le 26/11, à appliquer à toutes les prochaines vidéos)
Codées depuis le lot 2 (26/11) : `priceTag` (pastille), 1er mot-clé `instant` (variant.ts), coupe `style: 'zoom'`,
scène `photo` (photos d'usage dans `public/videos/photos/`), prix total estompé. Exemple complet : `videos/variantes/lot2.ts`.
1. **Image 0 = miniature** : le chiffre ou la phrase choc est déjà affiché, en très gros, dès la toute première image
   (pas d'animation d'entrée sur le premier mot-clé). Ne pas gaspiller l'écran sur un « WESH ?! » de 0,4 s : l'interjection
   peut rester dans la voix, l'écran montre directement le chiffre choc.
2. **Pastille de prix permanente** près du produit pendant toute la vidéo (ex. « 189,99 € · -9 % », « 0,63 €/jour »,
   « 21,75 € le kit »), uniquement avec des prix de la fiche.
3. **Urgence réelle uniquement** : si la fiche affiche une date de fin de promo (ex. « Black Friday du 11 au 30 novembre »),
   bandeau « Black Friday · jusqu'au 30/11 ». Jamais de faux compte à rebours ni de faux stock.
4. **Produit plus gros et jamais masqué** : produit +15 à 20 % et remonté, le présentateur ne cache aucune partie de
   l'emballage (sachets, bas du kit…) ; éviter le tiers central vide entre le texte et le produit.
5. **Produit en coupe adapté au produit** : couvercle qui s'envole seulement pour pots / boîtes / sachets.
   Appareil (ex. valise diag) : zoom sur l'écran, fonctions qui en sortent. Kit / lot : pièces qui se séparent une par une
   avec leur nom. Max 4 lignes de texte dans la coupe, aucune mention par-dessus le couvercle (y ≤ ~700).
6. **Produit en situation** : 1 à 2 s de photo d'usage tirée du carrousel de la fiche (appareil branché, gummy entre les
   doigts, savon qui mousse…), sans personne identifiable (jamais d'athlète / célébrité nommé).
7. **Contraste** : contour ou bandeau sous les gros chiffres quand l'accent est sombre (bleus, verts foncés).
7 bis. **Prix affichés (consigne utilisateur du 30/11)** : les prix TikTok Shop varient d'un utilisateur à l'autre (coupons) ;
   pas besoin de revérifier ni de corriger un prix affiché après coup. Garder les réductions à l'écran (prix barré, promo),
   jamais « Black Friday » dans la voix.
8. **Calcul prix ÷ jours** : le prix total s'estompe, il n'est PAS barré en rouge (sinon on croit à un ancien prix).
   Le prix unitaire affiché doit correspondre à celui de la fiche (ex. Meelito : 4,35 €/pièce = fiche sur 5 unités, pas ÷ 6).
9. **Plans plus rapides (dynamisme)** : un changement visuel toutes les 1,5 à 2,5 s maximum, aucune scène de plus de ~3 s.
   Découper les scènes longues (coupe, bénéfices, avis) en plusieurs plans ; entre deux plans d'une même idée, un
   « punch-in » (zoom rapide sur le produit ou le chiffre, secousse légère) plutôt qu'un plan qui reste figé.
   Viser ~8 à 12 plans pour une vidéo de 20–25 s (contre ~5–6 dans les vidéos du 26/11).
10. **Mouvement DANS chaque plan (27/11, retour utilisateur : TikTok prenait certaines vidéos pour un diaporama)** :
   rien n'est jamais figé, même sans changer de plan. Codé dans le modèle : caméra vivante par plan (push-in lent
   1 → 1,07 + dérive x/y + léger roulis, `SceneWrap`), punch-in (petit zoom rapide) sur chaque mot-clé et chaque élément
   de coupe (`PunchIn`), fond vivant (halo qui se déplace + particules lumineuses qui montent, `Background`), textes qui
   flottent et grossissent légèrement après leur apparition (`BigText live`), produit qui dérive en x/y et « respire ».
   Tout est en bruit (noise) ou progressif : aucune boucle visible. Ne pas désactiver ces effets.

## Noël 2026 — brochure TikTok Shop « Créez pour convertir » (reçue le 03/12, `docs/brochure-noel-tiktokshop.png`)
**Style retenu par l'utilisateur pour la suite : moteur studio** (`--studio`), on teste avec la brochure puis on réajuste.
Produits : garder ceux qui vendent (voir `ventes.md`), en ajouter de nouveaux ; l'utilisateur fournit la liste.
- **Accroche dans les 2–3 premières secondes**, 4 familles à faire tourner :
  1. Urgence / FMO : « Tu cherches encore le cadeau de Noël parfait ? »
  2. POV / proche : « POV : t'as pas encore acheté tes cadeaux de Noël », « Un cadeau pour lui / elle / tout le monde ? Réglé. »
  3. Budget / idées cadeaux : « Idées cadeaux de Noël à moins de X € », « Des idées cadeaux qui ont l'air chères sans l'être »
  4. Curiosité / bon plan : « J'ai trouvé le secret de Noël le mieux gardé sur TikTok Shop », « Le bon plan de Noël que je m'attendais pas à trouver »
  On garde notre ton (tutoiement, trash léger, « ouatte-de-fuck / wesh » sur une partie seulement).
- **Formats** : guide cadeaux, routine festive, démo produit, unboxing / haul, comparatif d'offres.
- **Angle « à offrir à … » (idée utilisateur du 03/12)** : interpeller qui offre ET à qui. Produits plutôt masculins :
  « le cadeau pour ton pote de salle / ton mec / ton frère / ton daron ». Produits plutôt féminins : « pour ta meuf /
  ta pote / ta sœur / ta mère / ta fille ». Varier d'une vidéo à l'autre. Garde-fou : produits avec caféine (ZAP) →
  jamais un enfant ni un ado (« ta fille », « ton petit frère », « ton fils » interdits, déconseillé aux enfants) ;
  compléments → destinataire adulte.
- **Angles de l'offre** : « un cadeau attentionné à moins de X € » (prix de la fiche), « a l'air plus premium que son prix »,
  « idéal pour toute personne qui aime [catégorie] » (utile, facile à offrir, simple à choisir).
- **Urgence authentique uniquement** (rappel de la brochure, = notre règle) : « rupture avant Noël », « jusqu'à épuisement »,
  « durée limitée » SEULEMENT si la fiche l'indique réellement ; sinon jamais. Vérifier les délais de livraison avant Noël
  (fiche) avant de dire « reçu avant Noël ».
  Demande utilisateur du 03/12 : dire « achète vite avant la rupture de stock » sans info de stock → refusé (faux stock
  limité = pratique trompeuse, risque de restriction TikTok comme la vidéo « snus »). À la place, urgences VRAIES qui
  poussent autant : « commande maintenant pour l'avoir avant Noël » (si les délais de la fiche le permettent),
  « n'attends pas la dernière minute », « le prix bouge, regarde celui du moment dans le panier », « garde cette vidéo
  pour tes cadeaux », « déjà X vendus » ; et « plus que X en stock » / « bientôt en rupture » UNIQUEMENT si la fiche l'affiche.
- **CTA clair et simple** : « Touche le lien produit / le panier orange pour voir le prix du moment » (cohérent avec les prix
  qui varient selon l'utilisateur) ; « garde cette vidéo pour tes achats de Noël ».
- **Hashtags de Noël à ajouter dans les légendes** : #OffresDesFêtes #DéballeLesOffres (en plus de 1–3 hashtags produit,
  5 hashtags max au total).

## Format « problème d'abord » (décision utilisateur du 06/12) — 1 vidéo sur 3 dans chaque lot
Type de vidéo permanent, à côté des formats habituels : dans chaque lot, environ 1 vidéo sur 3 suit ce format, les autres
restent sur la brochure Noël TikTok Shop. Ce format garde AUSSI les éléments Noël (angle « à offrir à … », CTA « prix du
moment », « garde cette vidéo pour tes cadeaux », hashtags #OffresDesFêtes #DéballeLesOffres).
- **Accroche = le problème**, dit cash en tutoiement, ton pote de salle trash (« Putain frérot, ton chewing-gum il fond en
  deux minutes, ta mâchoire elle fout RIEN ! »), puis « prends ça » → le produit.
- **Illustrations motion design du problème** (0–6 s, 2–3 vignettes de ~2 s, style cartoon du présentateur, exagérées et drôles) :
  mâchoire molle, barre qui retombe + jauge vide, batterie vide / coup de barre, peau pâle, portefeuille vide…
  Le produit reste visible dès l'image 0 (dans un coin, avec sa pastille de prix), puis prend l'écran sur « prends ça ».
- **Garde-fous** : le problème ne promet jamais un effet non autorisé (il doit coller à l'allégation autorisée : créatine →
  « tu lâches à la 8e rep » = performance lors d'exercices courts, intenses et répétés ; magnésium → fatigue si la fiche
  l'autorise ; protéines → masse musculaire). Refusé le 06/12 : créatine « t'es skinny, tu vas avoir l'air plus rempli »
  (eau intramusculaire réelle mais allégation non autorisée en UE + promesse de transformation physique surveillée par
  TikTok) → l'angle « skinny » est réservé aux protéines / whey. Pas de moquerie du physique du spectateur : le problème
  est montré sur un personnage dessiné (risque de restriction « image corporelle négative »).

## ⚠ Restriction « slideshow / still-frame » TikTok Shop (03/12) — PRIORITÉ ABSOLUE
La vidéo meelito-copine (ancien moteur) a été sanctionnée : « slideshow or scrolling images… animated text with little
movement ». Encore ~2 restrictions = pénalités sur le compte. Donc :
- **Tout nouveau rendu en moteur studio** (`--studio`). L'ancien moteur n'est plus utilisé pour publier.
- **Audit de mouvement obligatoire** : `python3 scripts/motion_audit.py <mp4>` (lancé automatiquement à la fin de
  `scripts/render.mjs`). Ne livrer que des vidéos **OK** (temps quasi figé ≤ 5 %, aucun passage figé > 0,25 s).
  Repères : meelito-copine sanctionnée = 27 % figé / 0,73 s (RISQUE) ; même vidéo en studio = 0 % / 0 s (OK).
- Le moteur studio a un plancher de mouvement (`STUDIO.idle` : le produit se balance en permanence, bruit sans boucle).
- Audit des lots 9–12 (ancien moteur) : `docs/audit-mouvement-lots9-12.txt` (32 LIMITE/RISQUE refaites en studio).

## Moteur « studio » (03/12, demande utilisateur : rendu de studio de motion design, réutilisable)
Deuxième modèle, à côté de l'original qui reste intact : `src/studio/` (composition `<id>-studio`, mêmes configs).
Rendu : `node scripts/render.mjs <id> --studio` → `out/<id>-v<n>-studio.mp4` (la version d'origine n'est pas touchée).
**Voix : toujours Simon, la voix énergique du début (consigne utilisateur du 03/12)** — le moteur studio ne change que l'image
et les bruitages ; il réutilise le même fichier voix que la version d'origine.
- **Réglages centralisés** : `src/studio/theme.ts` (vitesse, caméra, transitions, typo, lumière, sons). Aucun nom de produit,
  aucune couleur de niche : tout dérive de `config.accent` et des polices de `BRAND`.
- **Caméra virtuelle** (`rig.ts`) : un mouvement par plan (push-in, dézoom, travelling, grue, dutch), choisi tour à tour,
  courbes en S ; relance sur chaque temps fort (petit recul puis poussée amortie) ; caméra à l'épaule très légère ;
  secousse amortie sur les impacts.
- **Profondeur** (`Stage.tsx`) : décor en couches avec parallaxe (halo et bokeh lointains, faisceau de lumière, sol
  et flaque de lumière, particules, bokeh flou au premier plan), vignettage, grain. Produit : contre-jour couleur
  d'accent, ombre de contact, reflet au sol, entrée avec rebond.
- **Transitions** (`rig.ts` + overlays) : whip (traînée lumineuse), push (éclair), slide (filet de lumière),
  shutter (lames en biais), iris (anneau depuis le produit). Jamais deux fois la même à la suite ; le plan sortant
  s'éteint avant l'arrivée du suivant (pas de double exposition). Iris vers l'appel à l'action, push vers les prix.
- **Produit héros continu** (`Hero.tsx`, retour utilisateur « ça fait encore diaporama ») : UN seul produit pour toute
  la vidéo, au-dessus des plans ; il glisse d'une pose à l'autre à chaque coupe (ressort, léger dépassement) pendant que
  décor et textes changent, chaque plan le décale / l'incline, et chaque temps fort de la voix lui donne un élan qui reste
  acquis. Le couvercle de la coupe s'ouvre sur lui. Seule la scène `doses` garde son propre produit (`OWN_PRODUCT`).
  Les rayons / lueurs de scène qui passaient sous le produit sont désactivés en studio (jamais de teinte sur l'emballage).
- **Typographie** (`Type.tsx`) : mots qui montent un par un hors d'un masque (léger dépassement), sortie vers le haut,
  chaque ligne calée séparément, deux tons (1re ligne en accent, suite en blanc), premier chiffre + unité posé sur un
  bandeau d'accent, titres « argument » alternant centré / drapeau à gauche avec filet d'accent ; petites mentions
  (légales) affichées d'un bloc ; mots qui basculent en 3D à l'entrée. Produit en coupe : libellés d'origine
  (la liste numérotée 01 / 02 / 03 a été essayée puis rejetée par l'utilisateur le 03/12 : « c'était mieux avant »).
- **Décor propre à chaque plan** (`Backdrop.tsx`, retour utilisateur « plus poussé, pas du tout diaporama ») : disque
  lumineux, mot géant en contour qui défile, plaque de couleur en biais, rayons, écran coupé en diagonale ; il entre,
  vit et sort avec le plan, jamais deux fois le même à la suite, toujours DERRIÈRE le produit.
- **Le produit joue les transitions** (`Hero.tsx`) : éjecté hors champ et revenu de l'autre côté (whip), il fonce vers la
  caméra (push), plonge et remonte (slide), avec flou de vitesse.
- **Moments qui donnent envie** (génériques, toutes marques) : accroche avec onde de choc + éclair dès l'image 2 (l'image 0
  reste la miniature) ; moment prix (`deal` : le prix descend en compteur depuis l'ancien prix, éclats + éclair,
  le produit saute ; `price` : éclats sur le résultat) ; appel à l'action : panier TikTok Shop orange qui monte, le produit
  tombe dedans, le panier rebondit (`Fx.tsx`, `Hero.tsx`).
- **Illustrations d'usage** (`Props.tsx`, bibliothèque réutilisable) : `illustration: 'shaker' | 'bowl' | 'capsules' | 'glass'`
  sur n'importe quelle scène → objet dessiné (style du présentateur, couleurs de l'accent) à côté du produit, qui se range
  à droite ; à utiliser quand la voix évoque l'usage (« dans ton shaker de whey ») et que la fiche n'a pas de photo d'usage.
- **Finition (03/12, v2)** : un titre qui en remplace un autre n'entre qu'une fois le précédent sorti (aucun texte superposé) ;
  libellés de la coupe qui apparaissent à leur place (ils ne traversent plus les autres) ; contrôle image par image de
  chaque coupe avant livraison (18 images autour de chaque transition).
- **Largeur des titres (06/12)** : `lineSize` (`Type.tsx`) pondère chaque lettre (M/W larges, I/ponctuation étroits) ; avant,
  « BLANC COMME » débordait du bord gauche sur la miniature. Contrôle : image 0 de chaque vidéo, aucun texte dans les 14 px du bord.
- **Vignettes « problème d'abord »** (`Vignettes.tsx`, `scene.vignettes`) : cercle illustré (barbe, irritation, rasoir, fatigue,
  cafés, peau pâle, brosse, flocons secs, portefeuille) ; le produit se range en bas à droite (échelle 0,42) pendant la vignette.
- **Cadrages** (`framing.ts`, réglages `STUDIO.framing`) : gros plan produit / plan large / plan typographique / plan moyen,
  jamais deux fois le même à la suite ; chacun pilote la taille du produit, le mouvement de caméra et le décor.
- **Kit de marque** (`brandkit.ts`, `config.brandKit`, optionnel) : couleurs principale / secondaire / fond / texte, polices
  (anton, bebas, oswald, playfair, montserrat, poppins, inter, dmsans — tailles recalées selon la largeur de chaque police),
  fond (stage / gradient / flat), mascotte on/off, bouton d'action (cart / pill / outline, couleur, libellé, icône), décors
  autorisés. Sans kit = rendu par défaut du compte. Démo interne (ne jamais publier) : `videos/demo-kit/`.
- **Son** (`sfx.ts`, `scripts/gen_sfx_studio.py`) : un son par type de transition (whoosh, swoosh, shimmer, shutter,
  sub), « blip » doux sur les mots, basse sous l'accroche ; volumes dans la fourchette du mixage.

## Style « turbo » (15/12, retour utilisateur : « TikTok trouve que ça fait encore un peu trop diaporama »)
**Style par défaut des prochaines productions** (à confirmer par l'utilisateur après le lot 19) : surcouche du moteur studio,
mêmes configs, même voix Simon. Rendu : `node scripts/render.mjs <id> --turbo` → `out/<id>-v<n>-turbo.mp4`
(composition `<id>-turbo`). Code : `src/studio/turbo.tsx` (réglages `TURBO`), branché dans `StudioVideo` (`turbo` prop) et `Hero`.
- **Fond plein écran qui défile sans arrêt** (`TurboStage`) : bandeaux de texte en biais (mot du plan), rayures, tunnel,
  damier en perspective, rayons, trame de points ; nouveau motif sur chaque début de scène ET chaque temps fort ; voile sombre
  en haut pour garder les titres lisibles.
- **Jump cuts** (`TurboCam`) : la caméra saute d'un cadrage à l'autre (zoom ≤ 1,06, décalage, roulis) sur une grille calée
  sur la voix (une coupe toutes les 12 à 24 images) + pulsation sur chaque mot prononcé.
- **Produit en vrai pivot 3D** (perspective, ±38°, coup de pivot sur chaque temps fort) et flottement ×1,7.
- **Premier plan** (`TurboFront`) : éclair + lignes de vitesse sur chaque coupe forte, étincelles qui traversent.
- **Pluie de produits** sur l'accroche (copies exactes de l'emballage, deux couloirs sur les bords, jamais devant un titre).
- Repère audit : bt-ouatte studio = 9,3 % de pixels en mouvement / turbo = 20,7 % (×2,2), 0 % quasi figé.
- **Compteurs de prix (16/12)** : le résultat du calcul (`price`) et le nouveau prix (`deal`) finissent de compter au moins
  0,8 / 1 s avant la sortie du plan (sinon un prix faux reste à l'écran pendant la transition : « 0,77 € » au lieu de « 0,22 € »).
  Pas de `early()` sur un CTA qui suit un plan `price` / `deal` court. Contrôle : image juste avant le mot suivant.

## Sons et musique
- Effets : `public/sfx/` (whoosh, impact, pop, tick, ding, riser) générés par `scripts/gen_sfx.py`, réutilisés partout.
- Musique : nouvelle par vidéo, électro 120–130 BPM, tonalité / rythme variés (seed), durée = vidéo, fondu final.
- Mixage : voix 1 ; musique ~0,12 baissée à 0,07 quand la voix parle ; effets 0,3–0,6.

## Organisation technique
- Remotion TypeScript, 1080x1920, 30 fps, durée = voix + 0,5 s.
- Modèle : `src/templates/ShopVideo.tsx` ; scènes : `src/components/Scenes.tsx` ; identité : `src/brand.ts`.
- Types de scènes : `hook`, `price`, `myth`, `cutaway`, `compare`, `benefit`, `cta` (Scenes.tsx) et
  `doses` (calculatrice + sachet qui s'ouvre et libère les doses = produit en coupe), `muscle` (coupe peau/gras/muscle,
  eau dans les fibres, mot épelé), `power` (jauge + haltères + flocon), `flavors` (défilé des goûts photographiés),
  `deal` (badge promo, prix barré + tampon, nouveau prix), `usage` (salle / manette puis canette barrée) (Scenes2.tsx).
  `beforeAfter` (photo avant/après composite, volet ou tampon STOP, mention « Image d'illustration »),
  `reviews` (note + étoiles, avis, ventes, classement) (Scenes2.tsx).
  `productScale` dans la config pour les emballages larges (boîte ronde : 0.74). Deux pots côte à côte : 0.5.
  Exemple complet : `videos/creatine-ostrovit-citron/config.ts`.
- Rendu en `concurrency 1` (remotion.config.ts) : en parallèle, Chrome faisait clignoter l'image du produit.
  Un rendu de 40 s prend ~5 min. Le script de rendu ajoute un limiteur audio (pas de saturation sur les impacts).
- Config par vidéo : `videos/<nom>/config.ts` (exemple complet : `videos/demo-modele/`, démo interne à ne jamais publier).
- Médias par vidéo : `public/videos/<nom>/` (produit, voice.mp3, timings.json, music.wav).
- Rendus : `out/<nom>-v<n>.mp4` en H.264.
- Photo sans fond transparent : détourer avec `scripts/detoure.py` (rembg), en gardant l'original.

## Livrables
1. `out/<nom>-v<n>.mp4`.
2. `out/<nom>-legende.txt` : description < 150 caractères + 3 à 5 hashtags (#creatine, #muscu, #tiktokshop…).
   **Description : JAMAIS de classement** (« n°1 des ventes en France », « 4e au classement »…), consigne utilisateur.
   Nombre de ventes et note OK. Dans la vidéo elle-même, un classement est OK s'il est réel (fiche / marque).
3. Rappel : cocher « contenu généré par IA » et rattacher le produit au moment de publier.
4. **À chaque livraison (consigne utilisateur du 29/11)** : dans le message de livraison, redonner TOUTES les descriptions
   dans le MÊME ORDRE que l'envoi des vidéos, une par bloc de code (description + hashtags dans le même bloc),
   précédée du nom de la vidéo, pour copier-coller direct dans les brouillons TikTok.

## Suivi
`suivi.md` : date, produit, format, accroche, version. Colonnes vues / ventes / remarques laissées vides.

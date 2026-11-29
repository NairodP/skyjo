# Skyjo – Compteur de points : document de compréhension, plan et suivi

> Ce document sert de référence unique : compréhension du besoin, règles du jeu, architecture, plan d'implémentation par étapes et suivi d'avancement.
> Mettre à jour les cases à cocher (`[x]` fait, `[ ]` à faire, `[~]` en cours) à chaque étape.

**Stack** : Angular 22.3.0 (dernière version stable) · TypeScript 6 · SCSS · Vitest · Prettier · déploiement GitHub Pages.

---

## 1. Objectif de l'application

Application **mobile first** (format téléphone en priorité, responsive pour tablette/desktop) qui **compte les points** d'une partie de Skyjo.

Ce n'est **pas un jeu** : pas de simulation de cartes, pas de pioche. L'utilisateur saisit uniquement le total de points de chaque joueur à la fin de chaque manche, et l'application gère le cumul, l'historique, la détection de fin de partie et le classement final.

---

## 2. Règles du Skyjo (ce que j'ai compris)

Sources consultées : Wikipédia FR (`fr.wikipedia.org/wiki/Skyjo`) et Wikipédia DE (`de.wikipedia.org/wiki/Skyjo`). Jeu créé par Alexander Bernhardt, édité par Magilano en 2015, de 2 à 8 joueurs.

### 2.1 Matériel (utile pour comprendre les valeurs)
- 150 cartes de valeurs **–2 à +12**.
- Répartition : +1 à +12 : 10 cartes chacune ; –1 : 10 cartes ; 0 : 15 cartes ; –2 : 5 cartes.

### 2.2 Déroulement d'une manche
- Chaque joueur reçoit **12 cartes face cachée**, disposées en **4 colonnes de 3**.
- Au début, chaque joueur retourne 2 cartes au hasard. Le joueur ayant la plus grosse somme commence.
- À son tour, un joueur prend la carte de la **pioche** (face cachée) ou de la **défausse** (face visible) et la place dans son jeu (en remplacement d'une carte), ou la défausse (et retourne alors une de ses cartes).
- Si **trois cartes identiques** sont alignées dans une **colonne**, la colonne entière est retirée du jeu.
- La manche se termine quand **un joueur a retourné toutes ses cartes**. Chaque autre joueur joue alors **un dernier tour**.
- Toutes les cartes sont révélées et chacun additionne ses points.
- **Règle de pénalité** : si le joueur ayant terminé la manche **n'a pas strictement le plus petit score de la manche**, ses points de manche sont **doublés**. Comparaison sur les points de la manche (et non sur le cumul). En cas d'égalité avec le plus petit score, il y a **doublement** (décision Q12).

### 2.3 Fin de partie et vainqueur
- Les points de chaque manche sont **cumulés** d'une manche à l'autre.
- La partie se termine lorsqu'un joueur **atteint 100 points** (la règle dit « atteint » ; la demande dit « dépassé » : voir question Q2). Le **perdant** est le joueur ayant le **total cumulé le plus élevé** (aucun perdant si tous les totaux sont égaux, Q13).
- Le **vainqueur** est le joueur ayant le **total cumulé le plus bas** à ce moment-là.

### 2.4 Ce que l'application ne gère PAS
- Les cartes, la pioche, la défausse, les colonnes éliminées, les cartes spéciales de l'édition *Skyjo Action* (2019).
- La logique de jeu en elle-même : l'app ne fait qu'enregistrer les totaux.

---

## 3. Besoins fonctionnels (récapitulatif de la demande)

| # | Besoin | Détail retenu |
|---|--------|---------------|
| F1 | **Page d'accueil** | Message de bienvenue, présentation du but de l'app, bouton **« Règles »**, bouton **« Démarrer »** qui mène à la configuration des joueurs. |
| F2 | **Page des règles** | Explication des règles du Skyjo (résumé lisible, accessible au clavier, bouton retour). |
| F3 | **Configuration des joueurs** | 2 joueurs par défaut (nom modifiable). Bouton **« Ajouter un joueur »** (répétable). Bouton **« Commencer la partie »**. |
| F4 | **Saisie d'une manche** | Pour chaque joueur, un **menu déroulant** de **–50 à 100** (valeur par défaut **0**). Choix obligatoire du **joueur ayant terminé la manche** (voir F11). Bouton **« Valider la manche »**. |
| F5 | **Historique / scores à l'instant T** | Bouton qui affiche toutes les manches passées et le total cumulé de chaque joueur à l'instant courant. |
| F6 | **Correction** | Bouton pour **rouvrir la dernière manche validée** afin de corriger une erreur de saisie. |
| F7 | **Fin de partie automatique** | Après validation d'une manche, si un joueur a atteint 100 points → passage à la **page de classement**. |
| F8 | **Page de classement** | Affiche le vainqueur et le perdant, accompagnés d'un **GIF** (palette de GIFs pour chacun, tirage aléatoire). |
| F9 | **Actions de fin (bas de page)** | **« Rejouer avec les mêmes joueurs »** (scores remis à zéro, noms conservés) et **« Retour à l'accueil »**. |
| F10 | **Palette de couleurs** | Couleurs définies en **variables** (un seul endroit à modifier pour tout changer). |
| F11 | **Doublement automatique** | Si le joueur qui termine la manche n'a pas strictement le plus petit score de la manche (égalité comprise, Q12), l'application **double ses points elle-même** (l'utilisateur ne double jamais à la main). La règle est expliquée sur la page des règles **et** sur la page de saisie. |

---

## 4. Exigences non fonctionnelles

### 4.1 Mobile first et ergonomie
- Conception d'abord pour écran de téléphone (≈ 360 px de large), puis élargissement via media queries.
- Cibles tactiles **≥ 44 × 44 px** (recommandation WCAG 2.5.5 / Apple HIG).
- Actions principales **en bas d'écran** et largeur pleine pour le pouce.
- Saisie rapide : menus déroulants natifs (`<select>`) optimisés mobile.
- Pas de dépendance à un survol (hover) pour comprendre ou utiliser l'interface.

### 4.2 Accessibilité (objectif : WCAG 2.2 niveau AA)
- Sémantique HTML : `header`, `main`, `nav`, `footer`, titres `h1`→`h3` hiérarchisés, une seule `h1` par page.
- `lang="fr"` sur `<html>`, titre de page mis à jour à chaque navigation (`<title>` via le Router).
- **Lien d'évitement** « Aller au contenu » en premier élément focusable.
- Chaque champ a un `<label>` associé ; messages d'erreur liés via `aria-describedby` et `aria-invalid`.
- **Focus visible** bien marqué (contraste ≥ 3:1) et **gestion du focus** lors des changements de page et d'ouverture de panneaux/dialogues (focus piégé dans les dialogues, restitué à la fermeture).
- Contrastes texte ≥ **4.5:1** (texte normal) et ≥ 3:1 (grand texte et composants UI). Voir §5 pour les vérifications de la palette.
- Annonces dynamiques pour lecteurs d'écran (`aria-live="polite"`) : manche validée, joueur ajouté, erreur de saisie, etc.
- Tableaux de scores : `<table>` avec `<caption>`, `<th scope="col|row">`.
- **GIFs** : texte alternatif pertinent (`alt`), et **contrôle pause/arrêt** si l'animation boucle indéfiniment (WCAG 2.2.2). Respect de `prefers-reduced-motion` (pas d'animation, image fixe ou message texte à la place).
- Aucune information transmise uniquement par la couleur (ex. vainqueur indiqué aussi par un libellé texte).
- Compatible zoom 200 % et réflexion du texte (pas de largeur fixe en px sur les conteneurs de texte).

### 4.3 Modernité et qualité du code
- Angular 22 : **composants standalone**, **signals** pour l'état, **nouveau control flow** (`@if`, `@for`, `@switch`), **zoneless** (déjà activé par défaut dans Angular 22, aucune zone.js).
- Routing avec **lazy loading** par page (`loadComponent`).
- Logique métier **pure et testée** (fonctions indépendantes de l'UI).
- Formatage Prettier (déjà présent dans le projet), tests unitaires **Vitest** (runner par défaut d'Angular 22).
- Commentaires uniquement lorsqu'une clarification est nécessaire.

### 4.4 Déploiement
- Hébergement **GitHub Pages** sur le compte GitHub de l'utilisateur.
- Build de production avec le bon `base-href` (sous-chemin du dépôt).
- Déploiement automatique via **GitHub Actions** à chaque push sur `main`.
- Gestion du routage SPA sur GitHub Pages (voir Q6).

---

## 5. Charte graphique (palette)

Palette fournie par l'utilisateur (image « Image collée ») :

| Nom sémantique proposé | Hex | Usage suggéré |
|------------------------|-----|---------------|
| `--color-cream` | `#EAE0CC` | Fond principal (background) |
| `--color-taupe` | `#8C705F` | Éléments secondaires, bordures, surfaces discrètes |
| `--color-bordeaux` | `#720F28` | Couleur principale (boutons principaux, accents, perdant) |
| `--color-petrole` | `#114B5F` | Couleur secondaire (liens, boutons secondaires, vainqueur) |
| `--color-olive` | `#4F5330` | Couleur d'accent / succès (validation, classement) |

**Mécanisme** : les 5 couleurs de base sont déclarées une seule fois en **propriétés CSS personnalisées** dans `src/styles.scss` (`:root { --color-cream: #EAE0CC; … }`). Des **tokens sémantiques** (`--color-background`, `--color-primary`, `--color-text`, `--color-focus`…) pointent vers ces couleurs de base. Pour changer la charte, on ne modifie que ce bloc `:root`.

**Contrastes mesurés (WCAG 2.x, calcul réel)** :

| Combinaison | Ratio | Usage autorisé |
|-------------|-------|----------------|
| Pétrole `#114B5F` sur crème `#EAE0CC` | 7.3 : 1 | Texte courant (couleur de texte principale) |
| Bordeaux `#720F28` sur crème | 8.84 : 1 | Titres, texte d'erreur |
| Olive `#4F5330` sur crème | 6.14 : 1 | Texte de succès |
| Taupe `#8C705F` sur crème | 3.49 : 1 | Bordures, composants UI, grand texte uniquement (pas de texte courant) |
| Crème sur bordeaux / pétrole / olive | 8.84 / 7.3 / 6.14 : 1 | Texte sur fonds foncés |
| Crème sur taupe | 3.49 : 1 | Interdit pour du texte courant |

**Tokens sémantiques** (dans `src/styles/_palette.scss`, seul fichier à modifier pour changer la charte) : `--color-background`, `--color-surface` (dérivé du crème via `color-mix`), `--color-text`, `--color-heading`, `--color-border`, `--color-focus`, `--color-on-dark`, `--color-primary`, `--color-secondary`, `--color-success`, `--color-danger`.

---

## 6. Architecture technique proposée

### 6.1 Arborescence cible

```
src/
├── app/
│   ├── app.ts / app.html / app.scss          # Coquille : header, lien d'évitement, <router-outlet>, footer
│   ├── app.config.ts                         # Providers (router, éventuels providers globaux)
│   ├── app.routes.ts                         # Routes avec loadComponent + guards
│   ├── core/
│   │   ├── models/
│   │   │   ├── player.model.ts               # interface Player { id, name }
│   │   │   └── game.model.ts                 # Round, GameState, types dérivés
│   │   ├── logic/
│   │   │   ├── scoring.ts                    # Fonctions pures : totaux, doublement, fin de partie, vainqueur(s)
│   │   │   └── scoring.spec.ts               # Tests unitaires
│   │   ├── services/
│   │   │   ├── game-state.service.ts         # État de la partie (signals) + actions
│   │   │   ├── game-state.service.spec.ts
│   │   │   └── storage.service.ts            # Persistance localStorage (+ garde SSR-safe)
│   │   └── guards/
│   │       └── game.guards.ts                # canMatchGuard (partie en cours), canRankingGuard (partie terminée)
│   ├── features/
│   │   ├── welcome/                          # F1 : accueil
│   │   ├── rules/                            # F2 : règles
│   │   ├── players/                          # F3 : configuration des joueurs
│   │   ├── game/                             # F4, F5, F6 : saisie, historique, correction
│   │   │   ├── round-form/                   # Saisie des scores (selects -50 à 100)
│   │   │   └── history-dialog/               # Historique et totaux à l'instant T
│   │   └── ranking/                          # F7, F8, F9 : classement + GIFs + actions
│   ├── shared/
│   │   ├── components/                       # Boutons, en-têtes de page, messages d'erreur, annonces aria-live
│   │   └── gifs/
│   │       └── ranking-gifs.config.ts        # Liste des GIFs (chemin + alt) pour vainqueur / perdant
public/
└── gifs/
    ├── winner/                               # GIFs « victoire » (fournis par l'utilisateur)
    └── loser/                                # GIFs « défaite » (fournis par l'utilisateur)
```

### 6.2 Routes

| Chemin | Page | Garde | Notes |
|--------|------|-------|-------|
| `/` | Accueil | — | Boutons Règles et Démarrer |
| `/regles` | Règles | — | Lien retour à l'accueil |
| `/credits` | Crédits des GIFs (CC BY-SA, domaine public) | — | Lien dans le pied de page, retour à l'accueil |
| `/joueurs` | Configuration | — | Crée une nouvelle partie au moment de la validation |
| `/partie` | Saisie + historique + correction | `canMatchGuard` (partie en cours, sinon redirection vers `/`) | Pages « manches » |
| `/classement` | Classement + GIFs | `canRankingGuard` (partie terminée, sinon redirection vers `/`) | Actions rejouer / accueil |
| `**` | — | — | Redirection vers `/` |

### 6.3 Gestion d'état
- `GameStateService` (singleton, `providedIn: 'root'`) garde un `signal<GameState>` privé et expose des `computed` en lecture seule : `players`, `rounds`, `lastRound`, `totals`, `status`, `winnerIds`, `loserIds` (ces deux derniers vides sauf partie terminée).
- Actions : `startGame(noms)` (renvoie les problèmes de validation), `addRound(endedBy, scores)`, `updateLastRound(endedBy, scores)`, `restart()` (garde les joueurs), `reset()` (retour à l'accueil).
- Les **totaux, la détection de fin de partie et le vainqueur** sont calculés à partir des fonctions pures de `scoring.ts`.
- Chaque action **persiste** explicitement l'état via `StorageService` dans `localStorage` (reprise après actualisation, voir Q5). Pas d'`effect` pour la persistance.
- Pas de NgRx : la complexité ne le justifie pas.

### 6.4 Modèle de données (proposition)

```ts
interface Player { id: string; name: string; }

interface Round {
  number: number;                 // 1, 2, 3…
  endedBy: string;                // playerId du joueur ayant terminé la manche
  scores: Record<string, number>; // playerId -> points saisis (–50 à 100), avant doublement
}

interface GameState {
  players: Player[];
  rounds: Round[];
  // Pas de `status` stocké : il est dérivé (setup / playing / finished) à partir des joueurs et des totaux.
  // Le doublement est calculé par scoring.ts, jamais saisi par l'utilisateur.
}
```

### 6.5 Logique de calcul (fonctions pures dans `scoring.ts`)
1. `roundPoints(round, players)` : points de la manche par joueur, avec **doublement automatique** du score si un autre joueur a un score inférieur ou égal à celui du joueur qui a terminé la manche (Q1 et Q12 : l'utilisateur désigne seulement ce joueur).
2. `totals(rounds)` : cumul par joueur.
3. `isGameOver(totals)` : au moins un total ≥ seuil (100, voir Q2).
4. `winners(totals)` : joueur(s) au total minimal (égalité → co-vainqueurs, voir Q3).
5. `loser(totals)` : joueur au total maximal (ayant atteint le seuil).

---

## 7. Gestion des GIFs (mécanisme proposé)

**Principe** : les GIFs sont des fichiers statiques placés dans `public/gifs/winner/` et `public/gifs/loser/`. Un fichier de configuration TypeScript (`ranking-gifs.config.ts`) liste les chemins et les textes alternatifs. À l'affichage du classement, un GIF est **tiré au hasard** dans la liste correspondante (vainqueur ou perdant).

- Ajouter / retirer un GIF = ajouter le fichier + une ligne dans la configuration. Aucun code à modifier.
- Chaque GIF a un `alt` descriptif (ex. « Un chat qui danse de joie »), ou `alt=""` si purement décoratif accompagné d'un texte équivalent.
- Chaque GIF porte aussi un `credit` (auteur, licence) et une `sourceUrl` (page Wikimedia Commons), affichés sous le GIF avec un lien vers la source.
- **Accessibilité** : le composant `app-animated-gif` affiche un bouton « Mettre en pause / Lire l'animation ». En pause, le GIF est remplacé par une image fixe (`still`, PNG de la frame du milieu, car la première frame de certains GIF est quasi vide). Si `prefers-reduced-motion: reduce` est actif, l'image fixe est affichée d'emblée.
- **Performance** : viser < 2 Mo par GIF (préférer une taille de 300 à 500 px de large pour mobile). Les GIFs sont chargés en `loading="lazy"` quand ils ne sont pas visibles.
- Le texte « Victoire de X » / « Défaite de Y » est toujours affiché en plus du GIF (le GIF n'est jamais porteur de l'information seule).

**Ce qu'il faut me fournir** : les fichiers GIF (ou un lien / une liste de sources libres de droits), idéalement avec une courte description pour le texte alternatif, et leur attribution (si la licence l'exige).

---

## 8. Plan d'implémentation par étapes

Légende : `[x]` fait · `[~]` en cours · `[ ]` à faire

### Phase 1 – Création de l'application Angular
- [x] 1.1 Scaffolding Angular **22.3.0** dans `C:\dev\workspace\skyjo` (`ng new`, SCSS, routing, sans SSR, sans git, npm)
- [x] 1.2 Vérification : `ng version` et `npm run build` OK (bundle ≈ 218 kB brut / 60 kB transfert)
- [x] 1.3 Confirmation de la configuration : zoneless par défaut, Vitest comme runner de tests, Prettier présent

### Phase 2 – Document de compréhension et de suivi
- [x] 2.1 Recherche des règles du Skyjo (Wikipédia FR et DE)
- [x] 2.2 Rédaction de ce document (`PLAN_SKYJO.md`)

### Phase 3 – Fondations
- [x] 3.1 Charte graphique : bloc `:root` avec les 5 couleurs + tokens sémantiques dans `src/styles/_palette.scss`, typographie, focus visible, `prefers-reduced-motion`
- [x] 3.2 Vérification des contrastes de la palette (WCAG AA) et choix de la couleur de texte principale (pétrole, 7.3:1)
- [x] 3.3 Coquille de l'app (`app.html`) : header, lien d'évitement, `<main>`, footer ; template Angular par défaut remplacé
- [x] 3.4 Titre dynamique par page (`title` du Router) : fait en phase 4 (`app.routes.ts`)
- [x] 3.5 Modèles (`player.model.ts`, `game.model.ts`)
- [x] 3.6 Logique pure `scoring.ts` (totaux, doublement, seuil de fin, vainqueur(s), perdant) + tests Vitest
- [x] 3.7 `StorageService` (localStorage, sûr si indisponible)
- [x] 3.8 `GameStateService` (signals, `computed`, actions : `startGame`, `addRound`, `updateLastRound`, `reset`, `restart`) + tests
- [x] 3.9 Routes avec `loadComponent`, guards `canMatch` (`game.guards.ts`) : fait en phase 4

### Phase 4 – Pages et fonctionnalités
- [x] 4.1 **Accueil** (F1) : `features/welcome` (titre, présentation du but, bouton « Règles », bouton « Démarrer » ; reprise ou classement selon le statut)
- [x] 4.2 **Règles** (F2) : `features/rules` (route `/regles`, doublement automatique expliqué, bouton retour)
- [x] 4.3 **Joueurs** (F3) : `features/players` (2 joueurs par défaut, labels, ajout max 8, suppression min 2, validation nom vide/doublon, « Commencer la partie »)
- [x] 4.4 **Saisie de manche** (F4) : `features/game/round-form` (un `<select>` par joueur, –50 à 100, défaut 0, erreurs en `role="alert"`)
- [x] 4.5 Désignation obligatoire du joueur ayant terminé la manche, aperçu du doublement et explication sur la page de saisie (F11)
- [x] 4.6 **Historique** (F5) : `features/game/history-dialog` (dialogue `<dialog>` natif, tableau manches × joueurs, totaux). Focus piégé, Échap et restitution du focus à vérifier manuellement (phase 6)
- [x] 4.7 **Correction** (F6) : bouton « Corriger la dernière manche » (dernière manche uniquement, Q9) qui recharge les valeurs et remplace la manche
- [x] 4.8 **Fin de partie** (F7) : après validation, si seuil atteint → navigation vers `/classement` (`canMatch`)
- [x] 4.9 **Classement** (F8) : `features/ranking`, vainqueur(s), perdant ou égalité parfaite, classement final, GIF tiré au hasard (liste vide tant que la phase 5 n'est pas faite)
- [x] 4.10 **Actions de bas de page** (F9) : « Rejouer avec les mêmes joueurs » (`restart()`) et « Retour à l'accueil » (`reset()`)
- [x] 4.11 Annonces `role="status"` (manche validée, correction, joueur ajouté ou supprimé) et `role="alert"` pour les erreurs


### Phase 5 – GIFs
- [x] 5.1 Dossiers `public/gifs/winner/` et `public/gifs/loser/`
- [x] 5.2 Fichier de configuration `ranking-gifs.config.ts` (chemin + alt + still + credit + sourceUrl)
- [x] 5.3 Tirage aléatoire, composant `app-animated-gif` (bouton pause/lecture, image fixe si `prefers-reduced-motion`)
- [x] 5.4 GIFs par défaut sélectionnés (sources libres de droits, licence vérifiée ; remplaçables par les vôtres, Q10) : 2 victoire (confetti Wikipedia 20 et Easter egg, CC BY-SA 4.0), 2 défaite (Sad Lilyu, domaine public ; Sadness GRPH3B18, CC BY-SA 3.0)

### Phase 6 – Design mobile first et accessibilité
- [x] 6.1 Mise en page mobile first (≈ 360 px), puis breakpoints tablette / desktop (conteneur centré, largeur max)
- [x] 6.2 Cibles tactiles ≥ 44 px, actions principales en bas d'écran
- [x] 6.3 Test navigation clavier complet et ordre de tabulation
- [x] 6.4 Test zoom 200 % et réflow
- [x] 6.5 Audit automatisé : axe-core (via Playwright ou Vitest + jest-axe) sur chaque page, zéro violation AA
- [ ] 6.6 Vérification Lighthouse (accessibilité ≥ 95, bonnes pratiques)
- [ ] 6.7 Test lecteur d'écran (NVDA / VoiceOver) sur le parcours complet

### Phase 7 – Tests et qualité
- [x] 7.1 Tests unitaires : `scoring.ts` (doublement, égalité, seuil, vainqueur, perdant), `GameStateService` (persistance, correction, restart) ; ajout des cas de stockage corrompu et de correction sans manche
- [x] 7.2 Test de parcours (optionnel) : accueil → joueurs → 2 manches → fin → classement → rejouer. Vérifié dans le navigateur intégré, pas de spec Playwright
- [x] 7.3 `npm run build` et `npm test` verts ; Prettier appliqué. Couverture non mesurée (`@vitest/coverage-v8` non installé)

### Refonte du design (D1 à D7, validée par l'utilisateur)
- [x] D1 Fondations : jetons de design (`_tokens.scss`), couleurs dérivées dans `_palette.scss`, composants (`.btn`, `.card`, `.note`, `.tag`, tableaux), composant `app-icon` (icônes SVG décoratives)
- [x] D2 En-tête avec logo (`public/images/logo-skyjo.png`)
- [x] D3 Accueil : illustration (`public/images/skyjo-accueil.jpg`), 3 étapes, règle du doublement en encadré
- [x] D4 Joueurs : pastilles numérotées, suppression par icône (44 px), bouton d'ajout en pointillés
- [x] D5 Partie : un bloc par joueur (case « A terminé » + score), barre « Valider la manche » fixée en bas, totaux avec jauge vers 100 et joueur en tête, barre d'actions compacte. L'indication du doublement automatique reste **visible** (pas repliable), comme exigé en Q1
- [x] D6 Historique (colonne figée, « M1 », ×2), classement (vainqueur en vedette, tableau remonté, perdant réduit, GIF dans un cadre crème, GIF vainqueur chargé en priorité), règles (doublement mis en avant avec exemple)
- [x] D7 Vérification : axe 0 violation (partie à 4 et 8 joueurs, historique ouvert, classement), aucun débordement à 320 px, 42 tests, build et Prettier OK

### Phase 8 – Déploiement GitHub Pages
- [ ] 8.1 Routage SPA : copie de `index.html` en `404.html` (Q6 validée)
- [ ] 8.2 Build de production avec `--base-href /skyjo/` (Q7 validée)
- [ ] 8.3 Workflow GitHub Actions `.github/workflows/deploy.yml` (build + publication Pages)
- [ ] 8.4 Activation de GitHub Pages dans les paramètres du dépôt (source : GitHub Actions)
- [ ] 8.5 Vérification de l'URL publique (parcours complet sur téléphone)

### Phase 9 – Finitions
- [x] 9.1 Favicon et icônes (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, dérivés du logo du jeu), `theme-color` avec la couleur crème/bordeaux
- [ ] 9.2 `manifest.webmanifest` (optionnel : ajout à l'écran d'accueil)
- [ ] 9.3 README du projet (installation, lancement, tests, déploiement, modification de la palette et des GIFs)
- [ ] 9.4 Nettoyage des fichiers générés / temporaires (`dist/`, etc.)

---

## 9. Décisions validées

Toutes les questions ont été tranchées par l'utilisateur le 2026-11-29.

| # | Question | Décision validée |
|---|----------|------------------|
| Q1 | **Doublement des points** : si le joueur qui termine la manche n'a pas le plus petit score de la manche (règle officielle), ses points sont-ils doublés ? | Oui. Doublement **automatique** par l'application, jamais à la main. Le joueur qui termine est désigné dans le formulaire. Règle expliquée sur la page des règles et sur la page de saisie. |
| Q2 | **Seuil de fin** : la partie s'arrête-t-elle quand un joueur **atteint** 100 (règle officielle) ou **dépasse** 100 (formulation de la demande) ? | Oui : fin de partie dès qu'un joueur a 100 points ou plus. |
| Q3 | **Égalité** au total le plus bas en fin de partie : co-vainqueurs ? | Oui, tous les co-vainqueurs sont affichés. |
| Q4 | **Nombre de joueurs** : minimum 2, maximum 8 (limite officielle) ? Peut-on supprimer un joueur avant de commencer ? | Oui : 2 à 8 joueurs, suppression possible avant le début de la partie. |
| Q5 | **Persistance** : la partie est-elle conservée dans le navigateur (reprise après actualisation / fermeture) ? | Oui, via `localStorage`. |
| Q6 | **Routage GitHub Pages** : URLs propres (`/regles`) via copie de `index.html` en `404.html`, ou URLs avec `#` (`/#/regles`) ? | Oui : URLs propres avec `404.html`. |
| Q7 | **Nom du dépôt GitHub** (pour le `base-href`, ex. `/skyjo/`) et compte concerné. | Oui : `/skyjo/`. |
| Q8 | **Retour à l'accueil** depuis le classement ou pendant une partie : la partie en cours est-elle réinitialisée ? Demander une confirmation ? | Oui : réinitialisation avec confirmation (dialogue accessible). |
| Q9 | **Correction** : uniquement la **dernière** manche validée (comme demandé) ? | Oui, uniquement la dernière manche. |
| Q10 | **GIFs** : me fournir les fichiers (ou les sources) pour « victoire » et « défaite ». | Oui : GIFs par défaut à sélectionner (sources libres de droits, licence vérifiée), remplaçables par les vôtres. |
| Q11 | **Page des règles** : page dédiée `/regles` ou dialogue ? | Oui : page dédiée `/regles`. |
| Q12 | **Doublement à égalité** : le joueur qui termine est-il doublé s'il est à égalité avec le plus petit score ? | Oui, il est doublé. Pour ne pas être doublé, il faut avoir **strictement** le plus petit score de la manche. |
| Q13 | **Perdant** : le perdant est-il le joueur au total le plus élevé ? | Oui. Si tous les totaux sont égaux, aucun perdant n'est affiché. |
| Q14 | **Correction depuis le classement** : proposée sur la page de classement ? | Non. La correction n'est disponible que pendant la partie. |

---

## 10. Journal d'avancement

| Date | Étape | Statut | Commentaire |
|------|-------|--------|-------------|
| 2026-11-29 | Phase 1 – Scaffolding Angular 22.3.0 | Terminé | Build de production OK |
| 2026-11-29 | Phase 2 – Recherche des règles et rédaction du plan | Terminé | Document `PLAN_SKYJO.md` créé |
| 2026-11-29 | Validation des questions Q1 à Q11 | Terminé | Doublement automatique (Q1) ; comparaison sur le score de la manche |
| — | Phase 3 – Fondations | Terminé (sauf 3.4 et 3.9, reportés en phase 4) | Tests unitaires : 28 réussis ; `npm run build` OK ; Prettier appliqué sur les fichiers de la phase |
| — | Phase 4 – Pages et fonctionnalités | Terminé (en attente de revue) | Tests unitaires : 36 réussis ; `npm run build` OK sans avertissement. Choix à confirmer : pas de confirmation pour « Retour à l'accueil » depuis le classement (partie terminée) ; « Commencer la partie » depuis `/joueurs` remplace la partie en cours sans confirmation ; GIFs vides jusqu'à la phase 5 |
| 2026-11-29 | Précisions après revue | Terminé | Q12 : doublement à égalité avec le plus petit score ; Q13 : perdant = total le plus élevé ; Q14 : pas de correction sur le classement. `scoring.ts` et ses tests mis à jour |
| — | Phase 5 – GIFs | Terminé (en attente de revue) | Tests unitaires : 39 réussis (3 pour `app-animated-gif`) ; `npm run build` OK, 8 fichiers GIF/PNG copiés dans `dist/skyjo/browser/gifs/`. Images fixes = frame du milieu. Non vérifié dans un navigateur sous `/skyjo/` |
| — | Phase 7 – Tests et qualité | Terminé | Tests unitaires : 42 réussis (9 fichiers) ; `npm run build` OK ; Prettier OK. Parcours complet vérifié dans le navigateur intégré |
| — | Retouches UI mobile | Terminé | Titre du header centré, en capitales, sans soulignement au survol. Scrollbar fine aux couleurs de la palette. Modale centrée horizontalement et verticalement, arrière-plan flouté et non défilable. Dialogues fermés masqués (`display: none`). Safari et Échap dans Edge non vérifiés |
| — | Refonte du design (D1 à D7) | Terminé | Voir la section « Refonte du design ». Corrigé en cours de route : débordement horizontal à 320 px de la barre d'actions (icônes masquées sous 360 px). Avertissement NG0913 supprimé (GIF vainqueur en `loading="eager"`). Safari, Lighthouse et lecteur d'écran non vérifiés |
| — | Retouches design (tours 2 et 3) | Terminé | Scrollbar fine aux couleurs de la palette partout, aucun défilement horizontal hors tableau des manches. GIF seul, sans carte ni bouton visible (un appui le met en pause). Moins de gras (titres 600 à 700, noms et libellés en poids normal ou moyen, plus de capitales sauf le titre du header). Plus aucun liseré coloré : encart d'information, joueur qui termine, règle du doublement et alerte en fond doux uniquement. Titres, encarts, scoreboard et exemple centrés. Flèche des listes de points dessinée en CSS avec marge à droite. Classement : carte retirée (elle contenait le cadre du tableau, d'où une carte dans une carte) et espace entre le titre et le tableau. Exemple des règles sans fond ni cadre dans le panneau surligné. Axe : 0 violation (landmark en double corrigé sur le classement) ; pas de débordement à 320 px ; 42 tests et build OK |
| — | Retouches UI (lot en cours) | Terminé (non committé) | Hero de l'accueil sans cadre (masque radial) ; icône Règles en parchemin ; prénoms modifiables directement, « Joueur N » par défaut ; suppression bloquée sous 2 joueurs avec message ; carte du joueur qui termine non colorée, note du doublement déplacée sous la saisie ; remplissage animé des jauges ; classement : annonce plein écran du vainqueur (confettis, se réduit après 2,8 s, bouton Passer), puis podium 2-1-3. Animations désactivées si réduction des mouvements. Tests : 44 réussis (podium) ; `npm run build` OK ; Prettier OK. Navigateur non vérifié |
| — | Crédits des GIFs | Terminé (non committé) | Page `/credits` (lien dans le pied de page) : une entrée par GIF avec auteur, licence (CC BY-SA 3.0 / 4.0 ou domaine public) avec lien, et lien vers la source. Données dans `ranking-gifs.config.ts` (`author`, `license`). Demandé par l'utilisateur |
| — | Couleur olive (accents) | Terminé (non committé) | Jeton `--color-success-soft`. Bouton de validation de manche en `btn--success` (survol ajouté). Couronne du leader, chiffres des cartes des règles, pied de page en fond olive doux, pastilles d'étapes. Illustration de l'accueil : forme taupe décalée derrière l'image, sans olive, avec ombre portée. Cartes spéciales des règles : pastille de valeur, nombre centré, effet à droite. Demandé par l'utilisateur |
| — | Règles : composition du paquet | Terminé (non committé) | Page `/regles` : section « Le paquet » avec le nombre de cartes par valeur (150 cartes de base), puis les cartes spéciales de l'extension (14 : 10 cartes « 13 », 1 carte « -4 », 3 cartes « Étoile ») avec leur effet. Accueil : illustration dans une forme organique avec une forme décalée en arrière-plan. Composition de l'extension à confirmer |
| — | Phase 6 – Design mobile first et accessibilité | En cours (6.6 et 6.7 ouverts) | Axe (WCAG 2.2 A/AA) : 0 violation sur les 5 pages et les 2 dialogues, navigateur intégré. Réflow 320 px : aucun débordement. Ordre de tabulation et focus visible vérifiés. Tests unitaires : 39 réussis ; `npm run build` OK. Playwright (`npm run test:e2e`) bloqué sur ce poste : Edge refuse le débogage distant (politique d'administration) ; à lancer sur une autre machine. Échap sur les dialogues non vérifiable dans le navigateur intégré (fermeture native, à valider dans Edge). Lighthouse et lecteur d'écran non faits | Axe (WCAG 2.2 A/AA) : 0 violation sur les 5 pages et les 2 dialogues, navigateur intégré. Réflow 320 px : aucun débordement. Ordre de tabulation et focus visible vérifiés. Tests unitaires : 39 réussis ; `npm run build` OK. Playwright (`npm run test:e2e`) bloqué sur ce poste : Edge refuse le débogage distant (politique d'administration) ; à lancer sur une autre machine. Échap sur les dialogues non vérifiable dans le navigateur intégré (fermeture native, à valider dans Edge). Lighthouse et lecteur d'écran non faits |
# Biblio+

Site de la bibliothèque municipale : recherche et réservation de livres, favoris, agenda des événements. Accessible (RGAA / WCAG) et responsive.

- Site en ligne : https://bibliopluss.netlify.app/
- Dépôt : https://github.com/BLVCKNESSS/biblio-plus

## Captures

Les captures du dossier `captures/` sont générées par `npx playwright test` (pleine page, 3 tailles d'écran).

| Mobile (375 px) | Ordinateur (1440 px) |
|---|---|
| ![Accueil mobile](captures/accueil-mobile.png) | ![Accueil desktop](captures/accueil-desktop.png) |
| ![Catalogue mobile](captures/catalogue-mobile.png) | ![Catalogue desktop](captures/catalogue-desktop.png) |
| ![Fiche d'un livre mobile](captures/livre-mobile.png) | ![Fiche d'un livre desktop](captures/livre-desktop.png) |

## Lancer le projet

```sh
npm install
npm run dev          # http://localhost:5173
npm run build        # génère dist/
npm run preview      # http://localhost:4173
npm run test:unit    # tests Vitest
npx playwright test  # tests responsive + parcours de réservation (régénère captures/)
```

## Stack

Vue 3 (Composition API, `<script setup>`) · Vite · Vue Router · Pinia · Vitest · Playwright · ESLint · Prettier · Netlify

Illustrations des livres : photographies libres de droits [Unsplash](https://unsplash.com/license), redimensionnées par le CDN (`?w=&h=&fit=crop&auto=format`), avec une couverture locale WebP de secours.

## Fonctionnalités

**Must**
- Catalogue avec recherche temporisée, filtre par catégorie, « Disponibles uniquement », tri (accents gérés) et pagination
- Page détail d'un livre (`/livres/:id`), page 404 personnalisée
- Formulaire de contact validé (erreurs reliées aux champs, focus sur la première erreur)
- Navigation responsive : menu burger sur mobile, menu « Services » sur ordinateur

**Should**
- Favoris persistants (Pinia + `localStorage`) avec compteur dans l'en-tête
- Réservation par modale : date de retrait dans les 14 jours, 3 réservations maximum, livre emprunté non réservable
- Page « Mes réservations » : liste triée par date de retrait, délai restant, annulation avec confirmation
- Notifications de confirmation lues par les lecteurs d'écran (`role="status"`)

**Could**
- Carrousel « Sélection de la semaine » utilisable au clavier
- Livres de la même catégorie sur la fiche, agenda des événements

## Performance (Lighthouse mobile)

| Page | Perf. avant → après | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Accueil | 84 → 100 (séance 2) · 85 → 82 (séance 5) | 100 | 100 | 100 |
| Catalogue | 79 → 82 (séance 5) | 100 | 100 | 100 |

Mesures du rapport de projet, avant l'ajout des images Unsplash et des réservations.

## Difficultés rencontrées

- **Accès direct aux URL en 404 sur Netlify** : ajout de `public/_redirects` (`/* /index.html 200`).
- **Décalage de mise en page (CLS)** : squelette de chargement à la hauteur exacte des cartes et place réservée pour le carrousel.
- **Menu « Services » au toucher** : survol réservé à la souris (`pointerType`), et un clic juste après l'ouverture au survol ne referme plus le menu.
- **Tri faussé par les accents** : `localeCompare(y, 'fr')`.
- **Échap sans effet dans la modale téléportée** : focus donné à la fenêtre à l'ouverture, puis piégé à l'intérieur et rendu au bouton d'origine à la fermeture.
- **Performance** : préchargement de `books.json`, images à la bonne taille (`srcset` 1x/2x), chargement différé hors écran.

# Géonéalogie · Dix cycles d’amélioration de l’arbre

**Priorité produit** — Retrouver une personne, comprendre sa place dans l’ascendance et poursuivre l’exploration sur ordinateur ou sur mobile.

**Point de départ** — `master` à `88a8493`. La vue verticale venait de recevoir des changements de présentation. Le premier examen a porté sur la fidélité des branches et la navigation entre les quatre vues.

| Cycle | Observation issue du cycle précédent | Décision et réalisation |
| --- | --- | --- |
| 1 | Le parcours en profondeur pouvait rencontrer un ancêtre commun avec un budget de générations trop faible. | Explorer les ascendants et descendants par distance, afin que le chemin le plus court détermine quelles générations charger. Couvrir ce cas dans le test GEDCOM. |
| 2 | Le graphe peut représenter plusieurs chemins vers une même fiche. | Donner à l’ancêtre une place Sosa dans chaque branche. Bloquer les cycles de filiation sur la branche en cours. |
| 3 | Les positions Sosa dépendent du rôle parental. | Réserver la place maternelle à une mère identifiée même quand elle est seule. Tester aussi la limite de profondeur des vues Sosa. |
| 4 | Changer de personne rapidement pouvait afficher les suggestions de la saisie précédente. | Annuler le délai et la requête lors d’une nouvelle saisie, d’un effacement ou d’un changement de page. |
| 5 | Le traitement des suggestions devait distinguer une panne d’une recherche sans résultat. | Afficher un message de panne et rendre la saisie, l’effacement et la sélection utilisables au clavier. |
| 6 | Une suggestion valide déclenche un changement de personne dans l’URL. Les anciennes données pouvaient se retrouver associées à ce nouveau contexte. | Associer la réponse à la personne, à la profondeur et à la tentative. Vérifier les états de chargement, de reprise et le fil de navigation. |
| 7 | L’URL et les boutons décrivent les mêmes réglages d’affichage. | Accepter les profondeurs reconnues dans le lien, exposer les options actives aux lecteurs d’écran et identifier l’étape courante du fil. |
| 8 | La liste Sosa ouvre une fiche. Son bouton masquait les gestes habituels d’un lien. | Utiliser un lien de fiche natif qui permet aussi d’ouvrir un autre onglet. |
| 9 | L’exploration au clavier passe de l’arbre à l’aperçu puis au plein écran. | Donner son titre à la boîte de dialogue avant de l’ouvrir et permettre de quitter le plein écran avec Échap en retrouvant le bouton. Respecter la préférence de réduction des animations. |
| 10 | Les changements traversent l’import GEDCOM, le rendu et la navigation. | Étendre les tests GEDCOM, Sosa et Chromium aux cas relevés pendant les cycles. Corriger le sélecteur de test de la fiche existante pour suivre son libellé. |

Les commandes de vérification sont `npm test`, `npm run build -- --webpack` et `npm run test:experience`. Les cas ajoutés reposent sur des relations et des fiches de test. L’aperçu Cloud utilise le fichier GEDCOM de test.

**Résultat** — 47 tests unitaires et d’intégration passent. TypeScript, la compilation Webpack, le lint ciblé des composants de l’arbre et le parcours Chromium complet passent également. Le test Sources attend désormais la référence enregistrée, un résultat observable après la revalidation de la fiche.

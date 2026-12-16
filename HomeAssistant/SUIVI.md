# Suivi du chantier Home Assistant

Branche : `feature/home-assistant-cards` — cible finale : `dev`, après validation utilisateur.
Dernière mise à jour : 2026-12-16.

## Décisions validées

- Conserver les 16 cartes existantes, la licence MIT et les crédits d'origine.
- Développement indépendant dans `HomeAssistant/` ; aucun changement firmware nécessaire.
- Modules indépendants, répétables, utilisables seuls ou dans une carte composite.
- Aucun équipement ni aucune entité obligatoire. Pas de dépendance directe à RS485, MQTT ou relais.
- Variantes de traitement : chlore, électrolyseur, autres traitements ; ne pas afficher les équipements absents.
- Configuration visuelle HA, sans YAML obligatoire ; sélection manuelle et détection automatique à terme.
- Séparer modèle, éditeur et graphismes ; SVG provisoires, embellissement 3D ultérieur.
- Ne jamais inventer une mesure ni assimiler un état inconnu à OFF ; Flow.io reste responsable des protections.

## Distribution Marketplace

- Dépôt unique : `stephdust/Flow.io-Waveshare` ; aucun dépôt de distribution supplémentaire.
- Numérotation commune Flow.io / HA au format AAAA.MM.JJ ; versions RemoteDisplay et TFT inchangées.
- Release commune, compilations indépendantes ; conserver les binaires et manifestes OTA inchangés si seuls les composants HA évoluent, sous réserve de validation du contrat de version OTA.
- Ne pas publier de release ni modifier la version firmware avant audit de compatibilité et validation.

## Compilation et validation

| Action | État | Preuve / référence |
|---|---|---|
| Import du projet existant | Validé | 1ddc5b15 |
| Node 24, PlatformIO, cache local hors NAS | Validé sur serveur Linux | 25c8d557, 9b6c2266 |
| Compilation incrémentale | Validé | 9,52 s ; 140/140 tests ; bundle 876,3 Ko avant prototype |
| Documentation compilation | Publié | 34ce4da1 |
| CI Linux et Windows | Validé avant prototype | run 49500475798 |
| CI macOS | En attente | relance du job 152398520125 ; annulations précédentes sans étape exécutée |
| Audit npm développement | À traiter | audit précédent : 6 vulnérabilités ; production : 0 |
| Mise à niveau Vitest/esbuild et lockfile | À faire | après référence CI multiplateforme ; pas de fix --force |

## Prototype filtration

Commits : 61174b4d, a30211c7, a3934756, ac46c575, a233379e.

- [x] Modèle de configuration et mesures facultatives.
- [x] SVG provisoire séparé du modèle ; animations et réduction des mouvements.
- [x] Carte custom:flowio-anim-card et premier éditeur HA.
- [x] Modules multiples, sélection manuelle, couleur et activation des animations.
- [x] Trois tests unitaires ajoutés et réussis.
- [x] Compilation locale validée par l'utilisateur : 143/143 tests, 26 fichiers, TypeScript OK, esbuild 120 ms, total 9,81 s, bundle 882,5 Ko (+6,2 Ko).
- [ ] Tester le rendu et l'éditeur dans HA réel.
- [ ] Commande ON/OFF facultative, confirmation adaptée, retour d'état réel.
- [ ] Détection automatique des entités et capacités, sans imposer de matériel.
- [ ] Réorganisation, dimensions et disposition configurables.
- [ ] Valider le module filtration avant généralisation.

## Modules et livraison

- [ ] PAC, robot, dosage pH, désinfection (pompe ou électrolyseur), éclairage, remplissage.
- [ ] Sondes, énergie, alertes, modes ; instances multiples.
- [ ] Graphismes 3D et cohérence visuelle Nextion Anim (reportés).
- [x] Métadonnées Marketplace à la racine (`hacs.json`).
- [ ] Audit OTA effectué : manifestes indépendants des releases GitHub dans le code examiné ; sélection Marketplace à valider.
- [x] Aligner package.json et lockfile HA sur la version Flow.io effective.
- [ ] Intégrer le bundle HA et ses notices à la release commune, sans écraser les assets OTA.
- [ ] Valider installation et mise à jour Marketplace.
- [ ] Tests de non-régression des cartes existantes et configurations variées.
- [ ] Validation utilisateur avant fusion vers dev.

## Commandes

Depuis la racine :

```sh
git pull --ff-only
pio run -e homeassistant
pio run -e homeassistant -t audit
```

Ne pas recompiler Flow.io, RemoteDisplay ou Nextion pour les changements exclusivement HA.

## Règles de suivi

Mettre à jour ce fichier à chaque évolution significative : décisions, actions terminées, résultats de tests, blocages et références de commits. Distinguer code publié, compilation réussie et validation réelle. Réutiliser les analyses précédentes et limiter les recherches aux changements incrémentaux.

## Portabilité du dépôt et publication

- Un seul dépôt Flow.io, quel que soit son propriétaire ou son nom ; les forks doivent fonctionner sans modification du code.
- Aucun propriétaire, nom de dépôt, branche de développement ou chemin machine codé en dur dans les scripts de compilation et publication.
- GitHub Actions : utiliser github.repository, github.repository_owner, github.server_url, github.ref_name et github.workspace selon le besoin.
- Chemins relatifs à la racine du projet ; Marketplace utilise le dépôt choisi par l'utilisateur ; OTA conserve les URL ConfigStore.
- Conserver les crédits et liens historiques explicites.
- [x] Version HA alignée sur firmware_version 2026.12.15 (package.json et lockfile).
- [x] Contrôle automatique de cohérence des versions (`scripts/check_version.py`, intégré au build et CI).
- [ ] Audit des références statiques dans les sources, scripts et workflows HA.
- [ ] Validation de la distribution depuis un fork et de la sélection Marketplace avant publication.

### Validation locale — 2026-12-15

- PASS version commune 2026.12.15 ; Node 24.12.0, npm 11.6.2.
- Linux PlatformIO : 143/143 tests, 26 fichiers, TypeScript OK, bundle 882.5 KiB, 11.63 s.
- CI multi-OS et installation Marketplace restent à valider.

### Préparation Marketplace

- Notes de version 2026.12.15 : b49d416b.
- CI Linux prépare le bundle, métadonnées source, licences, lockfile, notes et SHA256SUMS : c5fdd31e.
- Artefact `home-assistant-marketplace-package` ; aucune publication automatique ni modification OTA.
- Run 49515154735 : Linux/Windows en cours, macOS en attente, guard 49515154725 réussi.
- Reste à valider le paquet généré, la sélection des releases Marketplace et l'installation réelle avant publication.

### CI macOS facultative

- Linux et Windows restent obligatoires sur push/PR.
- macOS reste supporté mais sa validation CI est facultative, via workflow_dispatch avec test_macos=true ; ne pas bloquer les runs ordinaires sur une attente de runner.
- La validation réelle macOS reste en attente ; continue-on-error ne résout pas une attente de runner dans un run manuel.

### Validation CI du paquet Marketplace

- Run 49516655935 : Linux et Windows SUCCESS ; préparation du paquet Marketplace et upload artefact SUCCESS.
- Guard 49516655825 : SUCCESS.
- macOS facultatif, non exécuté dans ce run.
- Le paquet est validé en CI, mais aucune release GitHub ni installation Marketplace réelle n'a encore été effectuée.

### Publication brouillon

- Script `HomeAssistant/scripts/draft-release.py` : vérifie version, SHA source, fichiers suivis propres et sommes SHA-256 ; résout le dépôt via origin ; refuse les tags existants ; crée uniquement un brouillon non latest via gh.
- Nécessite GitHub CLI authentifié avec droits de publication et un paquet CI du commit exact. Aucun brouillon créé par le connecteur (pas d'action release disponible).
- Ne pas publier ce brouillon HA seul comme release commune : intégrer les assets firmware selon le processus de livraison validé, puis vérifier Marketplace. Script non testé en situation réelle.

### Décision : centraliser le packaging et la publication dans PlatformIO

Le processus utilisateur doit passer par PlatformIO, sans procédure manuelle parallèle avec gh. GitHub CLI reste un détail interne de la cible release.

Cibles existantes :
- `pio run -e homeassistant` : compilation et tests.
- `pio run -e homeassistant -t check` : vérification TypeScript.
- `pio run -e homeassistant -t test` : tests unitaires.
- `pio run -e homeassistant -t audit` : audit des dépendances.

À réaliser et valider :
- [ ] `pio run -e homeassistant -t package` : préparation du paquet Marketplace, métadonnées et SHA-256.
- [ ] `pio run -e homeassistant -t release` : création du brouillon GitHub uniquement, via gh en interne, après vérification du paquet et du commit source.
- [ ] Tester les nouvelles cibles, les refus de publication (tag existant, paquet invalide, version incohérente) et la portabilité Linux/Windows/macOS.
- [ ] Documenter le processus PlatformIO et valider l'installation réelle Marketplace avant publication définitive.

Contraintes : dépôt GitHub unique, version commune Flow.io/HA, aucun propriétaire/dépôt/branche codé en dur, aucune recompilation firmware pour une modification HA seule, aucune publication définitive automatique, aucun écrasement des releases/tags existants. Préserver les assets OTA et intégrer les assets de la release commune selon le processus validé. Le script draft-release.py est un composant interne à intégrer, pas une procédure utilisateur autonome.

État : gh 2.88.1 authentifié sur le serveur de développement, dépôt origin sans release ni tag distant selon la vérification utilisateur. Les cibles package/release ne sont pas encore implémentées ; aucun brouillon créé.

### Implémentation des cibles PlatformIO package/release

- Cibles ajoutées : commits 9673763e et 52bc4227.
- package : tests/build local, préparation via prepare-release.mjs, SHA256SUMS, sortie dist/marketplace ; refuse les modifications suivies et changements de commit pendant le build.
- release : réutilise le paquet local, vérifie le commit/version/checksums et appelle gh via draft-release.py ; brouillon uniquement.
- Documentation README actualisée. Validation locale package, tests négatifs, validation Windows/macOS et création effective du brouillon restent à faire. Ne pas lancer release avant validation package.

### Validation locale PlatformIO package (Linux)

- SUCCESS utilisateur sur commit 97768221 : 11,378 s, 143/143 tests (26 fichiers), TypeScript OK, bundle 882,5 kb, esbuild 118 ms, Node 24.12.0/npm 11.6.2 et cache local réutilisés.
- Paquet généré dans HomeAssistant/dist/marketplace.
- Vérification indépendante des SHA256SUMS et validation release encore à faire. Ce commit de suivi change le SHA source : refaire package après pull avant release.

### Validation Linux package + release

- Contrôle indépendant SHA256SUMS : six fichiers OK, git status propre.
- package SUCCESS 11,650 s, 143/143 tests, 26 fichiers, TypeScript OK.
- release SUCCESS 5,992 s, brouillon GitHub créé (untagged-e0aec2db882d48a6eef4), version prévue v2026.12.15.
- Vérifier les assets et le statut draft, puis définir l'intégration des assets firmware et l'installation Marketplace. Ne pas publier maintenant. Le brouillon correspond au commit de packaging antérieur à cette mise à jour documentaire ; ne pas relancer release pour le même brouillon.
- Tests négatifs et validation des nouvelles cibles Windows/macOS encore à réaliser.

### Simplification distribution HA / installation locale

- Décision : OTA firmware conserve binary/ et ses manifests ; GitHub Releases sert à Marketplace, sans duplication obligatoire des binaires firmware.
- package produit désormais HomeAssistant/binary/<version>/ (sept fichiers) ; release utilise exactement ce paquet. dist/ reste le répertoire de compilation. Aucun nouvel environnement PlatformIO.
- binary/ ignoré par défaut et exclu du cache source ; snapshots validés peuvent être force-ajoutés volontairement. Le packaging refuse d'écraser une version suivie par Git.
- README : installation locale via /config/www/flowio/ et ressource module /local/flowio/flowio-home-assistant-cards.js.
- Le brouillon existant reste inchangé. Nouvelle destination et installation locale à valider ; ne pas relancer release sur le brouillon existant.

### Validation du paquet local versionné

- Linux, commit b250f02f : package SUCCESS 11,497 s, 143/143 tests, 26 fichiers, TypeScript OK, esbuild 122 ms.
- HomeAssistant/binary/2026.12.15 : sept fichiers présents, total affiché 984 Kio ; six vérifications SHA-256 OK ; git status propre.
- Installation locale réelle et Marketplace restent à valider. Le brouillon GitHub antérieur n'a pas été modifié ; ses métadonnées et empreintes ne sont pas nécessairement identiques au nouveau paquet local (commit et date de fabrication différents). Protection des snapshots suivis et nouvelles cibles Windows/macOS non testées.

### Test Marketplace sans modification de main

- main et branche par défaut intouchables ; dépôt unique conservé.
- Ajout de la cible `pio run -e homeassistant -t beta` : crée un brouillon pré-release v<version>-beta.1 (numéro configurable via FLOWIO_HA_BETA), à partir du paquet local validé. Publication manuelle après vérification. Aucun remplacement de tag ou release existant.
- Version interne commune inchangée. Brouillon stable préservé. Compatibilité de l'ajout initial Marketplace avec une pré-release seule à tester. Cible beta non encore exécutée.

### Commande unique PlatformIO

- Cible par défaut : tests, compilation et paquet local ; package reste un alias compatible.
- beta/release : même pipeline puis création du brouillon, sans publication automatique. Aucun appel GitHub pour la cible par défaut.
- Checkout suivi propre requis pour la provenance ; versions suivies protégées. Validation du nouveau parcours à effectuer. main et dev inchangées.

### Marketplace et découverte des entités

- Installation Marketplace confirmée par capture utilisateur : carte Flow.io Anim et éditeur visibles après publication normale ; pré-release seule insuffisante pour ajout initial. main non modifiée.
- Détection des préfixes via convention switch.*_io_flt_pmp et entityId existant ; pression du même préfixe si présente. Plusieurs installations prises en charge ; configuration manuelle préservée. Vitesse/débit manuels tant que rôle confirmé absent.
- Sélecteur ha-entity-picker natif et boutons de découverte pour configurations existantes ; getStubConfig préremplit les nouvelles cartes si hass fourni.
- Test unitaire ajouté ; compilation et fonctionnement réel du sélecteur/découverte à valider. Aucun firmware modifié. Ne pas écraser la release publique existante ; prochaine livraison nécessite stratégie de version commune.

- Validation Linux de la découverte (1fe56715) : 144/144 tests, 26 fichiers, TypeScript OK, bundle 883,3 Kio, esbuild 121 ms, package SUCCESS 11,541 s. Prochaine étape : pré-release beta.2 et validation Marketplace du sélecteur et de la découverte.

### Extension des modules animés

- Marketplace beta.2 installée ; découverte des deux installations et sélection manuelle confirmées. Animation filtration fonctionnelle mais intermittence signalée (texte En marche alors que filtration arrêtée), cause non isolée ; comparer état HA lors de récidive.
- Cases à cocher de découverte et suppression des libellés doublés (d0fe81f9), non encore validées en HA.
- Modules chauffage, robot, éclairage indépendants : découverte par conventions existantes, état HA, SVG provisoires, température eau optionnelle pour chauffage, ajout manuel. Test supplémentaire ajouté. Compilation et validation HA à effectuer. Aucun pilotage ajouté, main/dev inchangées.

### Pilotage et publication beta.4

- Beta.3 installée via Marketplace après publication en release normale ; pré-release non fonctionnelle selon retour utilisateur.
- Pilotage individuel opt-in, entité de commande distincte facultative, services HA turn_on/turn_off, consignes number/input_number bornées, état graphique indépendant des commandes, erreur de service affichée.
- Les tags beta.N sont désormais préparés comme brouillons de releases normales, publication manuelle conservée. Aucun changement firmware/main/dev.
- Test unitaire ajouté ; compilation et validation HA restent à effectuer.

### Cartes indépendantes beta.5

- Pilotage éclairage beta.4 validé par utilisateur.
- Quatre cartes individuelles enregistrées (filtration, chauffage, robot, éclairage), moteur et éditeur partagés avec Flow.io Anim. Mise en page compacte Sections, dessin cliquable avec pilotage opt-in, sinon informations HA. Boutons Marche/Arrêt supprimés. SVG provisoires conservés.
- Reprise complète des composants natifs et du design historique, forçage, autres équipements et tests téléphone/grand écran restent à réaliser. Compilation non vérifiée.

### Extension complète des équipements

- Présentation compacte inspirée des tuiles historiques (ebccd5a9).
- Ajout des cartes dosage pH, dosage désinfectant, électrolyseur et remplissage, soit huit types indépendants et carte globale. SVG provisoires, découverte canonique, pilotage opt-in, mesures facultatives. Cuves et compteur non déduits automatiquement (affectations variables).
- Test de découverte ajouté. Compilation, validation réelle, filtrage selon traitement actif, forçage et reprise complète des composants natifs restent à réaliser.

### Nettoyage du catalogue beta.8

- Masquer les cartes filtration, traitement, équipements, piscine, actionneur et Anim globale du sélecteur HA ; conserver leurs custom elements pour les dashboards existants.
- Retirer le suffixe Anim des noms affichés des huit cartes indépendantes, sans changer leurs identifiants. Autres cartes historiques conservées. Compilation et vérification du catalogue à effectuer.

### Reprise du design historique — beta.12

- Les huit cartes indépendantes héritent directement de FlowioTileGridCard : rendu, styles, tuiles natives et indicateur de forçage historiques. Extensions pour options de commande, mesures, consigne et animation facultative. Éditeur spécifique conservé.
- Les 16 anciens types et la carte globale ne sont plus enregistrés ni importés par index.ts ; anciens dashboards incompatibles. Sources historiques conservées pour réutilisation.
- Commits e715fee8 et 3fb45b1e. Compilation, tests et comparaison visuelle HA à effectuer. Aucun firmware modifié.

### Catalogue complémentaire — beta.13

- Utilisateur valide le catalogue de huit cartes et le design beta.12.
- Ajout de 13 cartes complémentaires reprenant les sources graphiques historiques sous de nouveaux identifiants, plus deux variantes de sonde (compteur d’eau, énergie), soit 23 types au total. Les variantes utilisent une entité sélectionnée manuellement ; pas de calcul énergétique ou volumétrique ajouté.
- Adaptation des types publics des stubs et événements éditeur ; anciennes entrées non importées directement. Les sources historiques restent présentes. Horaires = affichage du planning calculé, pas un nouvel éditeur de programmation.
- Commit 05fd3fc7 ; compilation TypeScript, tests, CI et validation réelle des 15 ajouts restent à effectuer. Aucun firmware modifié.

### Catalogue étendu — beta.14

- 11 types supplémentaires : qualité eau, cuves, statistiques (grille de jauges historique) ; programmation, entrées/sorties, consignes, météo, maintenance, connectivité, mises à jour (grille native historique). Total prévu 34 types.
- Sélection manuelle des entités existantes, domaines filtrés pour les tuiles. Sorties basculables sur icône ; autres commandes via dialogue natif HA. Aucun nouveau calcul, rappel, prévision ou service firmware créé ; fonctionnalités dépendantes des entités HA disponibles.
- Commits 6ead1d35, 8bc0135b, 0980eb7a. Compilation et tests HA/CI non vérifiés. Firmware/main/dev inchangés.

## Reconstruction depuis les sources originales

- Catalogue original restauré, puis extraction de neuf sections de Piscine avec réutilisation des méthodes et styles originaux.
- Carte composite retirée du sélecteur, compatibilité des configurations existantes conservée provisoirement.
- Restent : dédoublonnage des modes, équipements et horaires, éditeurs spécialisés, nettoyage des sources expérimentales, compilation et validation HA. Aucun résultat de test revendiqué.

- Suppression physique des 19 fichiers expérimentaux des anciennes bêtas et désenregistrement de la carte composite. Les composants originaux partagés sont conservés. Compilation et dédoublonnage fonctionnel encore à vérifier.

### Migration des tests navigateur
- Démo migrée vers dix sections indépendantes, dont les informations système originales.
- Tests des échelles, thèmes, dimensions, commandes et éditeurs partiellement adaptés ; assertions fonctionnelles conservées.
- Compilation Linux et Windows validée au commit 78837316 ; Playwright encore en échec à ce commit. Nouvelle validation en cours au commit 25eaa74a (action 169).
- Restent : migration exhaustive des scénarios, dédoublonnage du catalogue, fonctionnalités supplémentaires et validation HA réelle.

### Règle obligatoire de clôture — audit itératif des cartes
Décision utilisateur du 15 décembre 2026 : répéter les contrôles jusqu'à disparition de tous les écarts. L'inventaire de référence est [INVENTAIRE_CARTES.md](INVENTAIRE_CARTES.md) (16 cartes originales, 10 sections extraites, 19 demandes supplémentaires). Après chaque correction : comparer les cartes et fonctionnalités originales et demandées au catalogue effectif, rechercher les manquants et doublons, mutualiser sans perte, contrôler le design original et les éditeurs, exécuter les tests Linux/Windows, puis recommencer si un écart subsiste. Aucun ancien type simplement masqué, aucune suppression de fonctionnalité ni simplification non autorisée. Aucune nouvelle bêta avant satisfaction des contrôles automatiques et de l'inventaire ; validation visuelle HA par l'utilisateur avant clôture et fusion. État actuel : inventaire établi, boucle complète non exécutée, écarts encore ouverts.

### Avancement de l'inventaire
Les huit équipements individuels et onze cartes spécialisées sont désormais enregistrés dans le code. Les compteurs et statistiques affichent les entités HA existantes, sans calcul de consommation ajouté. La connectivité doit être comparée au statut système. La détection automatique, les capacités spécifiques des équipements, le dédoublonnage et les tests restent ouverts. Aucune validation finale ni bêta.

### Mutualisation en cours
Connectivité intégrée à État système ; Modes et stratégie intégré à Modes. Validation et suppression des répétitions internes encore nécessaires. Pour les équipements sensibles, la tuile canonique ouvre provisoirement le détail au lieu de basculer directement ; les commandes sécurisées originales restent présentes dans Commandes équipements jusqu'à intégration et validation. Ne pas considérer le doublon équipements comme résolu.

### Consignes impératives avant chaque action
Relire les consignes avant chaque action : zéro liberté d'interprétation, conserver exactement le design, les fonctions et comportements de Christophe, intégrer toutes les cartes demandées, supprimer uniquement les véritables doublons sans perte, demander accord en cas de doute, actualiser le suivi et répéter les audits jusqu'à clôture. La modification non demandée du clic sur les équipements (89203811) est annulée ; le comportement natif original est rétabli. Les commandes originales avec confirmation restent inchangées.

### Modes : décision utilisateur
Deux présentations originales dans une seule carte Modes, choix exclusif dans l'éditeur HA, validé par utilisateur. Tuiles natives par défaut (compatibilité originale), commandes avec confirmations via composant original flowio-modes. Entités complémentaires accessibles en tuiles. Commits 39de3f96 et e1c5fa8e. Tests et migration des scénarios navigateur encore ouverts.

### Équipements : décision utilisateur
Décision validée : une seule carte collective Équipements avec deux représentations exclusives sélectionnables dans l'éditeur HA (tuiles natives par défaut ou commandes originales avec confirmations). Appliquer le même choix aux huit cartes individuelles demandées. Conserver à l'identique le design, les commandes, les confirmations, les animations de forçage et les sécurités originales, notamment l'adaptation automatique de la commande désinfectant au traitement actif (électrolyseur notamment). Ne supprimer la carte redondante Commandes équipements qu'après transfert intégral et contrôle de ses fonctionnalités. Aucun changement de comportement non autorisé. État : décision validée, code original inspecté, intégration et tests encore à réaliser ; aucune suppression ni publication bêta à ce stade.

- Intégration initiale des deux représentations : 5d6c663a et 428683d6. Réutilisation de FlowioPoolCard.control sans réécriture des commandes. Entités non canoniques accessibles en tuiles. Vérifier compilation, persistance du choix, stabilité de la configuration pendant les commandes, traitement actif et rendu avant suppression de Commandes équipements. Aucun test revendiqué.

- CI 49609667979 : 140/140 tests unitaires Linux, compilation Linux/Windows en échec, Playwright non exécuté. TS2488 dans les defaults de la section modes supprimée ; branche morte retirée au commit b329c056. Guard générés OK. Nouvelle CI à contrôler avant toute suppression.

- CI 49610015696 : compilation et tests unitaires OK Linux/Windows ; Playwright Linux 114 échecs / 21 réussites. Démo référençait la carte treatment-modes supprimée ; remplacée par Modes en présentation strategy, avec sélection des entités correspondant aux modes de la fixture. Migration des assertions éditeur et autres scénarios encore à réaliser ; nouvelle CI nécessaire.

### Stratégie de validation temporaire — accord utilisateur
CI 49612551518 : compilation et tests unitaires OK Linux/Windows ; Playwright 57/135 réussis sur chaque OS, 78 échecs. Décision validée : suspendre temporairement Playwright automatique, conserver tous les scénarios sans réduction de couverture. Exécution manuelle possible via workflow_dispatch test_browser. Maintenir Vitest (140 tests existants), TypeScript et builds Linux/Windows. Terminer toutes les cartes, supprimer les vrais doublons sans perte, auditer exhaustivement design et fonctionnalités de Christophe, stabiliser l’architecture, adapter tous les scénarios Playwright puis réactiver leur exécution automatique et obtenir une CI complète verte. Validation réelle HA obligatoire avant fusion. Une CI verte sans Playwright ne constitue pas une validation finale et ne lève pas les conditions de publication bêta. Aucun changement firmware/main/dev.

- Équipements : correction de la stabilité de la configuration du composant original lors des rafraîchissements HA ; reconfiguration uniquement si configuration, rôles ou traitement changent. Préserve le contrôle d'identité de configuration pendant les confirmations. Validation fonctionnelle encore requise, doublon conservé en attendant.

### Désinfection — décision utilisateur
Pompe désinfectant et électrolyseur mutuellement exclusifs : conserver la carte collective Équipements avec adaptation au traitement actif et deux représentations ; supprimer les deux cartes individuelles correspondantes, conserver les six autres. La sélection de l'une des deux entités canoniques dans la présentation commandes représente le rôle logique désinfection, dont la cible reste déterminée par le code original. Validation compilation et comportement restant à faire ; doublon Commandes équipements conservé jusqu'au transfert complet. Aucun changement des commandes originales.

- Désinfection en tuiles natives : résolution de la cible selon le traitement actif, déduplication des deux entités canoniques, aucune tuile de désinfection si traitement inconnu ou désactivé. Les tuiles obsolètes sont démontées lors d'un changement de cible. Design natif et actions originales conservés. Compilation et tests de transition encore à vérifier.

- Audit Équipements : les deux représentations utilisent désormais l'ordre choisi dans l'éditeur, sans doublon du rôle désinfection. Le composant de commandes reprend le même rendu control() que la section extraite. La CI 49616698330 était encore en cours au contrôle ; conserver la section redondante jusqu'à validation. Vérifier également les paramètres visuels originaux avant suppression.

- Contrôle visuel du code Équipements : les paramètres visuals originaux sont propres aux mesures et jauges, non aux commandes ; la présentation commandes hérite des styles et du rendu control() originaux. Contrôle du rendu réel et des transitions encore requis. Aucun doublon supprimé à cette étape.

- Validation ciblée : extraction sans changement de logique du modèle de sélection des tuiles Équipements ; six tests Vitest ajoutés (chlore/brome, oxygène, électrolyse, désactivé, inconnu, absence HA), vérifiant aussi la déduplication et l'ordre. Résultats CI à contrôler. Les tests navigateur restent conservés.

### Audit horaires, compteurs et forçage
CI 49626174072 : Linux/Windows OK avec les six nouveaux tests Équipements, Playwright suspendu. Comparaison du code : Filtration et daily-timing partagent la frise calculée, mais daily-timing utilise des capteurs data_144+slot configurables, des remises à zéro ciblées et le dialogue Maintenance original ; Actuator utilise les attributs des équipements sur quatre périodes et la remise à zéro globale ; Override propose un équipement fixé dans l'éditeur et des durées personnalisables. Aucun doublon strict entre ces quatre cartes. Conserver les fonctions et rendus distincts ; toute mutualisation des présentations nécessite une décision utilisateur. Validation navigateur encore ouverte.

### Audit informations, traitement et alarmes
Header : anneaux de mesures, état global et choix du design. Status : liste configurable des mesures réseau/système/électriques et entités complémentaires. Treatment : détails spécifiques au traitement actif. Alarms : synthèse et liste des alarmes actives. Alarm-detail : conditions, sélection et acquittement individuel/global. System-information : en-tête natif original, badges et dialogues système/alarmes. Ces six présentations ne sont pas strictement équivalentes ; conserver les fonctionnalités et rendus, ne pas supprimer sans décision et transfert intégral. Contrôle navigateur restant. Aucun changement fonctionnel.

### Audit sondes et historiques
Probe et Probes partagent jauge/barre, couleur, échelle et détail HA ; la première a une présentation individuelle distincte, la seconde des colonnes, un ordre et des réglages par entité. Candidat à mutualisation avec deux présentations originales, sous réserve d'accord utilisateur. Water-quality conserve pH/ORP, consignes et injections ; Pressure et Temperatures conservent les rendus spécialisés du bassin. Graph conserve séries multiples, consolidation et plages d'activité ; History conserve graphiques par rôle et valeurs calculées ; State-history conserve frise des états et durées. Pas de suppression ni modification fonctionnelle à ce stade. Validation navigateur ouverte.

### Sondes — décision utilisateur validée
Une seule carte Sondes avec deux présentations exclusives (individuelle et collective), sélectionnables dans l’éditeur HA. Réutiliser intégralement les rendus, styles, réglages et interactions originaux de Probe et Probes. Ne supprimer la registration redondante qu’après transfert et vérification. Implémentation et tests à réaliser.

- Sondes : modèle commun créé avec deux configurations originales indépendantes et conservation des grid_options ; trois tests ajoutés. Le raccordement des rendus et éditeurs originaux reste à réaliser, aucune registration supprimée. CI non vérifiée.

- Sondes : raccordement des deux rendus et éditeurs originaux via composition, choix natif HA, conservation indépendante des configurations. L'ancienne carte individuelle reste enregistrée temporairement jusqu'à validation. Compilation et tests navigateur non vérifiés ; contrôler aussi les événements et la préservation des réglages lors du changement de présentation.

- CI 49630799558 : builds Linux/Windows et package Marketplace Linux réussis ; guard 49630799735 réussi. Playwright volontairement suspendu. Correction de la stabilité de l’éditeur Sondes : ne pas réinjecter sa propre configuration à chaque événement de modification. Nouvelle CI et validation navigateur nécessaires avant retrait de la registration individuelle.

### Audit cartes supplémentaires — contrôle fonctionnel
Les dix registrations de flowio-native-specialized.ts existent : programmation modifiable, entrées/sorties numériques, consignes, météo, maintenance, compteurs eau/énergie, statistiques de consommation, mises à jour. Toutes utilisent des tuiles natives génériques et sélection manuelle par domaine. Sorties : toggle et indication de forçage ; autres : more-info. Ne pas considérer les statistiques calculées, programmation dédiée, maintenance ou mises à jour spécifiques comme implémentées sur cette seule base. Vérifier les entités et contrats firmware réels avant toute extension, sans inventer de commandes ni modifier le design. CI Sondes 49633294447 en cours au contrôle ; guard 49633294388 réussi. Aucun retrait de carte.

- Contrats cartes supplémentaires : entities.ts confirme les consignes number pl_ph_setpoint/pl_dis_setpoint et les switches métier ; firmware-model.ts confirme les boutons de maintenance, les valeurs V00–V04 et la tension/courant. Ces modèles HA ne prouvent pas à eux seuls la publication firmware actuelle. Recherche GitHub par mots-clés sans résultat ; catalogue firmware à localiser sur la branche de travail. Ne pas assimiler tension/courant à énergie cumulée. Aucun changement fonctionnel.

- Catalogue firmware localisé via Git trees. src/Core/Values/catalog.json : 16 slots I00–I15 (le test historique ne couvre que 13), impulsions data_32–47 et fréquence data_48–63 HA par défaut ; total converti data_64–79 non publié par défaut ; débit converti data_80–95 HA par défaut. Réutiliser les valeurs et unités configurées, sans double conversion. Test INA226 : io_current en mA, io_voltage en V, io_a08 en W ; énergie cumulée non établie. Vérifier la disponibilité réelle selon configuration. Aucun changement fonctionnel.

- Contrats firmware vérifiés dans PoolRoleHaDiscovery.h et PoolLogicLifecycle.cpp : pd0/1/2_flow, pd0/1/2/4/5_max_upt ; boutons refill/reset ; horaires calculés pl_flt_start/stop et bornes modifiables number pl_flt_start_min/pl_flt_stop_max, bouton pl_flt_recalc ; consignes pl_wat_temp_sp/pl_heat_setpoint/pl_ph_setpoint/pl_dis_setpoint, seuils PSI, paramètres O2. IHA.h et HAModule.md ne déclarent pas de service addUpdate ; ne pas promettre OTA depuis HA. Maintenance générique actuelle exclut button : écart à traiter en préservant les confirmations originales et sans doublon avec les opérations existantes. Publication conditionnée par configuration au démarrage. Aucun changement fonctionnel.

- Cartes supplémentaires : programmation accepte désormais sensor et button pour horaires calculés et recalcul ; maintenance accepte button. Interaction native more-info conservée, aucun appel direct ni nouveau service. Aide mises à jour explicite absence de commande OTA ajoutée. Les confirmations originales des cartes historiques restent inchangées ; vérifier les éventuels doublons et comportements HA des boutons avant validation. CI à contrôler.

- Compteurs et statistiques : aide éditeur précisant total/débit convertis ou impulsions, puissance/tension/courant/énergie réelle et capteurs de périodes préexistants. Pas de calcul ajouté, pas de modification graphique. Les statistiques calculées restent non implémentées ; choix de leur source à valider avant extension. CI 49636112124 en cours, guard réussi.

- Décision utilisateur validée : Home Assistant assure les calculs de consommation et statistiques (jour, semaine, mois, année). Les cartes Flow.io exploitent les résultats HA disponibles, sans moteur de comptage parallèle ni conversion implicite. Conserver le design original et la sélection configurable. Intégration des statistiques natives et validation fonctionnelle encore à effectuer.

- Statistiques : intégration initiale du composant natif HA statistic (stat_type change, période calendrier jour/semaine/mois/année) dans la grille originale, choix de période dans éditeur, mode capteurs existants conservé. Aucun calcul Flow.io. Hooks de grille neutres pour les autres cartes. Vérifier compilation, compatibilité du schéma HA et rendu réel ; pas de validation acquise.

- Audit individuel : six cartes, deux présentations héritées de la collective. Ajout de l’indication de l’entité canonique correspondant au rôle dans l’aide éditeur, sans restreindre le choix manuel ni modifier les commandes. Présélection automatique, métriques optionnelles et comparaison avec les fonctionnalités validées antérieurement restent à contrôler. CI statistiques 49636859329 en cours, guard réussi.

- Individuelles : getStubConfig(hass) propose l'entité canonique et son préfixe uniquement si une seule correspondance existe ; zéro ou plusieurs correspondances => sélection manuelle. Aucune modification des configurations existantes ni des commandes. Vérifier transmission de hass par HA, compilation et comportement réel. CI précédente 49637078102 en cours, guard réussi.

- Comparaison directe beta12 (3fb45b1e, flowio-anim-card.ts et animated/core/model.ts) / individuelles actuelles : absents RPM/débit/pression filtration, température chauffage, cuve/volume/qualité dosage pH, volume remplissage, consignes filtration/chauffage, autorisation pilotage, commande distincte, animation sur état réel et couleur. Détection unique et sélection manuelle présentes. Restaurer les fonctionnalités sans réintroduire les anciennes registrations ni altérer les deux présentations originales ; arbitrage explicite nécessaire pour les SVG expérimentaux et les différences de commande avec Christophe. Ne pas clôturer avant vérification. Aucun changement fonctionnel lors de cet audit.

- Décision explicite utilisateur : conserver uniquement les dessins de Christophe. Ne pas réintroduire les SVG expérimentaux de beta12. Restaurer les fonctionnalités manquantes en réutilisant exclusivement les dessins, styles et animations originaux, sans nouvelle interprétation graphique. Aucun changement fonctionnel dans ce commit.

- Individuelles : restauration des mesures facultatives RPM/débit/pression, température, cuve/volume/pH, volume remplissage via grille native originale interne non cataloguée, dans les deux présentations. Sélecteurs HA sensor, unités natives, aucun SVG ni nouvelle commande. Compilation et rendu à vérifier ; consignes et commande distincte restent ouvertes.

- Consignes individuelles filtration/chauffage : sélection facultative number/input_number, validation du domaine, affichage dans grille native de mesures, modification via détails HA (pas de commande directe ajoutée). Aucun dessin ajouté. CI mesures 49637835868 en cours, guard réussi. Commande distincte et autorisation restent à traiter ; compilation/rendu à vérifier.

- Décision utilisateur : pilotage configurable et commande distincte uniquement en présentation Tuiles natives ; présentation Commandes et confirmations originale inchangée. Implémentation individuelle via action native, cible facultative, contrôle booléen (défaut true pour conserver le toggle existant). Désactivation retire le toggle de l’icône, pas les actions du dialogue HA more-info. Compilation et validation HA à effectuer.

- CI statistiques 49636859329 réussie. CI consignes 49638005732 : Linux/Windows échec build, Linux 149/149 tests réussis, TS2416 extraSchema dans Editor individuel (type retour inféré trop restrictif dans parent). Correction annotation Record<string,unknown>[] conforme à la classe de base. Aucun changement fonctionnel. Nouvelle CI à vérifier avant audit final.

- CI 49639068458 Linux et Windows réussie, paquet Marketplace Linux généré, Playwright suspendu. Ancienne Sonde individuelle : registration publique et catalogue supprimés, rendu et éditeur originaux enregistrés sous noms internes et utilisés par Sondes unifiée. Anciennes configurations custom:flowio-probe-card devront être remplacées par la présentation individuelle unifiée ; tests navigateur à adapter, nouvelle CI à vérifier. Commandes équipements reste à contrôler avant suppression.

- Passe de suppression des doublons connus : Sonde individuelle publique déjà supprimée ; Commandes équipements retirée de sections et du catalogue, remplacée par Équipements présentation controls dans la démo. Comparaison des deux renderers : même control(role) original, mêmes confirmations, erreurs et commandes ; sélection par entités canoniques dans la carte unifiée. Modes, connectivité et désinfection/électrolyseur déjà mutualisés selon décisions précédentes. Les autres recouvrements documentés ont des fonctions distinctes et ne sont pas supprimés. Ancien type equipment-controls à remplacer ; compilation, tests navigateur et audit exhaustif restent nécessaires.

## Règle obligatoire pour chaque boucle d’audit — décision utilisateur
À chaque boucle, inventorier tous les doublons connus, puis traiter et supprimer tous les doublons confirmés en une seule passe avant de recommencer l’audit. Ne pas s’arrêter après chaque suppression. Préserver intégralement les fonctions, confirmations, éditeurs et dessins originaux de Christophe ; ne pas masquer les anciennes registrations publiques. En cas de doute sur une équivalence fonctionnelle, demander un arbitrage avant suppression. Vérifier la compilation et les tests, consigner les suppressions et les écarts restants, puis répéter jusqu’à absence de doublons et de cartes manquantes. Aucun changement de design sans accord explicite.

- Boucle audit : CI 49640230053 Linux/Windows et paquet réussis. Aucun nouveau doublon strict identifié dans les sections, individuelles et cartes spécialisées examinées. Comparaison renderCard original / sections : option values_telemetry ignorée dans la section extraite ; restaurée avec condition originale et conservation du choix éditeur. Vérifier compilation. Titres, diagnostic complet, contrats des cartes spécialisées et tests navigateur restent ouverts.

- Audit des neuf opérations originales : refill pH/désinfectant dans Cuves ; reset filtration/pH/désinfection et forçage dans Horaires ; reset remplissage/électrolyseur/global existaient dans Actuator mais manquaient dans le panneau Maintenance original extrait. Restaurés dans Horaires via configuredOperations et flowio-firmware-panel existants, sans nouveau service ni changement de confirmation. Les deux présentations distinctes sont conservées conformément à l'audit horaires/actuator précédent. Aucun nouveau doublon strict identifié sur ce passage. CI et validation navigateur à effectuer.

- Audit titres/diagnostic : titres configurés restaurés dans les en-têtes originaux Qualité, Pression, Températures, Cuves ; titre par défaut propre à chaque section. Diagnostic utilise désormais tous les groupes originaux normalisés (injections, consignes, horaires, télémétrie, opérations, système inclus), conserve préfixe et slots de la carte. Les sélecteurs de slots du diagnostic et titres des panneaux sans en-tête propre restent à vérifier. Aucun nouveau doublon strict identifié. CI et validation HA nécessaires.

- Diagnostic : réactivation des trois sélecteurs originaux de slots (cuves, compteurs journaliers, équipement télémétré) dans son éditeur autonome, sans changement de rendu ni des autres éditeurs. Aucun nouveau doublon supprimé sur ce passage. CI et validation HA restent à effectuer.

- CI 49641493027 Linux/Windows en échec TS2339 sur supplied.values_telemetry (fallback {} inféré). Correction par annotation Partial<PoolConfig['display']>, sans changement fonctionnel. Guard 49641493023 réussi. Nouvelle CI nécessaire. Aucun nouveau doublon confirmé ni suppression dans cette passe de correction.

## Processus accéléré validé
- Compilations locales utilisateur Linux 11,93 s (149/149 tests, 27 fichiers) et Windows 27,87 s réussies, bundle 896,9 Ko. Audits et corrections groupés, suivi en fin de lot, pas de demande de go intermédiaire sauf arbitrage. Push CI HA suspendu uniquement sur feature/home-assistant-cards ; déclenchement manuel et PR conservés, guard inchangé. Restaurer CI complète et Playwright avant bêta/fusion.
- Titres Horaires, Télémétrie et Diagnostic reliés aux en-têtes existants. Rectification audit opérations : isActionPanelOperation exclut explicitement tous les reset_ ; le panneau original ne rend donc pas reset_filling/electrolyzer/all. Ces actions sont réellement disponibles dans Actuator avec confirmations originales. Retrait des trois choix inopérants ajoutés à Horaires, sans supprimer les actions Actuator. Aucun nouveau doublon de carte confirmé. Compilation du nouveau lot non encore effectuée. Audit global et tests navigateur restent ouverts.

- Audit groupé cartes spécialisées : dix registrations distinctes, sélection par domaine et éditeurs natifs vérifiés dans le code. Contrat INA226 confirmé par scripts/tests/test_ina226_mqtt_ha_publication.py : courant mA, tension V, puissance instantanée W io_a08. Corrigé powerBindings (mA et puissance manquante), test unitaire ajouté. Pas de calcul kWh inventé. Aucun doublon strict supplémentaire confirmé. Les statistiques natives (notamment période année), les interactions des tuiles et les éditeurs restent à valider dans HA ; ne pas assimiler présence de registration à validation fonctionnelle. Compilation du lot en attente.

- Audit statique de tous les 18 imports index.ts : 38 cartes publiques attendues (14 historiques/unifiées, 8 sections, 6 équipements individuels, 10 spécialisées), chacune avec registration éditeur et getConfigElement. Base Piscine non enregistrée ; anciennes cartes mutualisées non publiques. Aucun nouveau doublon strict confirmé. Ajout e2e/catalog.spec.ts vérifiant exactement les 38 types, leurs éditeurs et absence des anciennes registrations. Test navigateur non exécuté (suspension validée). Lot prêt pour compilation locale Linux/Windows ; validation fonctionnelle des éditeurs et adaptation E2E restent ouvertes.

- Compilation Linux locale du lot 75d73dd2 : 149/150 tests, ancien test firmware-model attendait A au lieu de mA. Assertion corrigée selon contrat INA226 et assertion puissance W ajoutée ; aucune réduction de couverture. Recompiler Linux/Windows.

- Validation locale c632c699 : Linux 11,96 s, Windows 4,30 s, 150/150 tests, 28 fichiers, TypeScript et paquet OK. Début migration Playwright : scénario éditeur Modes vers carte unifiée, sélecteur visuel pression ciblé ; restauration grid_options pleine largeur du stub original pour sections (test conservé). Autres scénarios et diagnostic à adapter ; aucun test navigateur exécuté ni couverture déclarée validée.

- Migration E2E groupée : inventaire des 45 fichiers e2e (dont preview.ts), correction du fixture cards.html pour les deux instances de Sondes unifiées, migration des tests sonde individuelle, éditeurs Maintenance et Télémétrie, et sélecteurs de démarrage/sections dans 17 fichiers supplémentaires. Aucun scénario supprimé, aucun changement de production. Restent les assertions de géométrie du composite supprimé, snapshots README, sélecteurs résiduels et validation navigateur réelle. Aucun résultat Playwright revendiqué.

- Migration graphique E2E : cinq fichiers adaptés (README snapshots, external-header, compact-header, unified-controls, layout). Captures du composite remplacées par cibles cartes indépendantes, nouvelles références à générer et contrôler visuellement. Aucun changement de production. Assertions de géométrie measurement-columns/gaps/groups, timing-group et operations-outlines encore à adapter ; certains sélecteurs des cinq fichiers modifiés nécessitent validation réelle. Playwright non exécuté.

- Playwright local Windows : 97/140 réussis, 43 échecs. Catalogue exact 38 cartes et éditeurs réussi. Migration des sélecteurs obsolètes dans compact-gauges, compact-timing, injections, header-alarms, header-flat, header-badges, compact-header, external-header et probe-card ; aucun scénario supprimé. Restent les assertions de géométrie, titres, masquage des modes/sections, diagnostic, captures et autres échecs à analyser. Aucun nouveau doublon de registration établi ; audit fonctionnel non clos. Pas de nouvelle bêta ni fusion. Corrections non encore retestées.

- Corrections cb399649 et eb2001ba : sections mesures/cuves/horaires sans sélection ne rendent plus de panneau vide ; fixture démo traduit les sélections historiques équipements/modes en entités de la carte autonome, sans imposer de dépendance entre cartes HA. Titres propres des sections restaurés dans la démo ; titre global conservé pour Informations système. Aucun scénario supprimé ni doublon strict supplémentaire établi. Compilation et Playwright non relancés ; vérifier notamment opérations seules, titres et géométrie. Audit restant ouvert.

- Lot 8458f08e : sélecteurs informations système, cuves, horaires et télémétrie adaptés, assertions fonctionnelles conservées. Lot ce0136be/a4cd0e12 : diagnostic autonome respecte les groupes sélectionnés et expose ces groupes dans son éditeur ; assertion du titre propre et du nombre d'entités absentes conservée. Aucun test supprimé. Compilation et navigateur non vérifiés. Relancer maintenant le lot local pour mesurer les échecs résiduels avant de modifier davantage les assertions graphiques ; captures à contrôler séparément. Aucun doublon supplémentaire confirmé, audit non clos.

- Compilation Windows du lot 4bfb7b27 : échec TypeScript, renderCard dérivé retourne nothing pour les sections vides alors que la base inférait TemplateResult uniquement. Contrat de retour de la base élargi à TemplateResult | typeof nothing. Recompiler avant Playwright ; correction non encore validée.

- Playwright Windows : 118/140 réussis, 22 échecs (16,1 s). Correction du contrôle de débordement dans compact-gauges et injections (d33fcc3a, e566d1d1) : vérifier chaque corps de carte indépendante au lieu d'un locator unique devenu ambigu. Cinq scénarios concernés ; aucune assertion supprimée, aucun changement de production. Autres échecs et snapshots à traiter ; compilation et navigateur non relancés. Validation locale Windows/Linux par l'utilisateur en fin de lot.

- Playwright Windows : 121/140 réussis (17,2 s), 19 échecs. Les trois scénarios compact-gauges passent. Titres Températures alignés dans timing-group et measurement-groups (fe466255, bf3fd8ef). Défaut fonctionnel confirmé : la section qualité disparaissait si seules les injections étaient sélectionnées ; condition de masquage corrigée (5de36ac3), rendu original conservé. Aucun scénario supprimé. Géométrie des cartes indépendantes, couleurs et snapshots encore à auditer. Compilation et Playwright non relancés ; lot incomplet.

- Playwright Windows : 129/140 (14,5 s). Corrections suivantes : accents des modes autonomes, ordre canonique des mesures, sélecteurs limités aux mesures et au contenu rendu, contrôle des grilles réelles et alignement des switches à l'intérieur de chaque carte autonome. Compilation et tests à confirmer sous Windows/Linux. Quatre snapshots restent à comparer visuellement avant actualisation.

- Playwright Windows : 135/140. Six scénarios supplémentaires validés. Dernier défaut hors snapshots : panneau équipements vide, corrigé dans EquipmentControls (9ecc6dc4), sans modification du test. Validation Windows/Linux en attente. Quatre snapshots clair/sombre Piscine/Historique à comparer avant actualisation.

### Référence graphique originale — 2026-12-16

- Référence officielle : https://github.com/stephdust/flowio-home-assistant-cards (fork de christophebelmont/flowio-home-assistant-cards). Les deux branches main sont synchronisées au commit c588587012d0fb5dffd3c44720179caecbfffcfd lors de la vérification.
- Au commit 3166c7e0, flowio-history-card.ts, flowio-history-chart.ts, card-styles.ts, playwright.config.ts et les deux PNG Historique sont identiques par SHA Git à cette référence. Le facteur de police 1,32 est original. demo/index.html, package.json et package-lock.json diffèrent : audit à poursuivre avant toute modification des snapshots Historique.
- Windows : 136/136 tests hors snapshots validés ; quatre snapshots restent à traiter. Linux à confirmer. Ne pas modifier le design original.

- Audit complémentaire : versions des dépendances verrouillées identiques au fork original (seule version racine différente) ; CSS global de demo/index.html inchangé ; préparation des snapshots Historique équivalente hors remplacement du conteneur Piscine. Le workflow original .github/workflows/ci.yml génère les PNG sous ubuntu-24.04 et exclut @readme-snapshot des tests fonctionnels. Police system-ui dépendante de l'OS : hypothèse de différence Windows/Linux à vérifier par exécution des snapshots sous Linux avant toute actualisation. Conserver les PNG Historique originaux en attendant. Aucun changement de production.

### Validation graphique locale et référence CI — 2026-12-16

- Windows : 136/136 tests fonctionnels ; Linux hors NAS : 136/136. Les erreurs de flux/ZIP sur NAS ne se reproduisent pas hors NAS. Catalogue exact de 38 cartes validé.
- Dépôt original c5885870 : Historique 1100×1192 sous Docker Noble contre PNG historique 1100×1102 ; résultat identique avec Node 26 et 24.24.0. Installation DejaVu/Ubuntu : 1100×1160, confirmant l'influence des polices. Origine exacte des anciens PNG non établie. Aucun changement de design pour compenser l'environnement.
- Référence retenue : mcr.microsoft.com/playwright:v1.64.1-noble sans polices supplémentaires, Node 24.24.0, Chromium fourni, disque local. Compilation TypeScript et bundle 897,6 kb réussis ; 4/4 snapshots générés puis suite complète validée localement. Les quatre PNG sont publiés au commit c8bfa843f71b4ce11cf12959d935b766087111a4.
- CI à réactiver sur push/PR : conserver la matrice de compilation Linux/Windows et macOS facultatif ; exécuter les 140 tests dans Docker Noble, sans actualisation automatique des références. Validation CI et HA réel encore requises avant bêta/fusion. Aucun changement firmware ni publication OTA.

### CI rétablie et validée — 2026-12-16

- Workflow réactivé 23a46881 ; premier run 49775845884 : Linux/Windows et paquet OK, Docker non lancé (continuations shell doublées). Correction 1ae2c6833d8442c23ef142fe79e37c5d4c5e5273.
- Run 49776396460 : Linux, Windows, paquet Marketplace et navigateur SUCCESS ; Node 24.24.0, 140/140 Playwright en 1,2 min, deux workers, --update-snapshots=none. Guard 49776396477 SUCCESS. macOS facultatif non exécuté.
- Feu vert pour préparer une nouvelle bêta via PlatformIO sur la branche dédiée, sans remplacement de release existante. Validation réelle HA et fusion restent ouvertes. Aucun changement firmware/main/dev.

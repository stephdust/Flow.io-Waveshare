# Inventaire de référence des cartes HA

Référence originale : import 1ddc5b15854c62e94f3929cc327b58dc598bf00d.
Ne clôturer aucune ligne sans contrôle du code, du catalogue, de l'éditeur et des tests navigateur. Ne supprimer aucun doublon avant transfert des fonctionnalités uniques. Répéter l'inventaire après chaque modification.

## Cartes originales (16)
| ID original | Destination / contrôle restant |
|---|---|
| header | État du bassin : conserver |
| filtration | Comparer horaires et durée prévue avec daily-timing |
| treatment | Comparer informations et commandes de traitement |
| equipment | Mutualiser avec equipment-controls, préserver tuiles natives |
| modes | Mutualiser avec treatment-modes |
| probes | Conserver ensemble de sondes |
| probe | Conserver sonde individuelle |
| alarms | Comparer synthèse et badges système |
| status | Comparer réseau, mémoire, fonctionnement avec system-information |
| override | Comparer forçage et confirmation avec daily-timing |
| graph | Conserver graphique |
| pool | Décomposer toutes les fonctions, aucune inscription de la carte composite |
| history | Conserver historique mesures |
| state-history | Conserver historique équipements |
| actuator | Préserver compteurs jour/semaine/mois/total et remise à zéro |
| alarm-detail | Préserver détail et acquittement |

## Sections extraites (10)
water-quality (pH, ORP, injections, consignes), pressure, temperatures, chemical-tanks (volume, pourcentage, remplissage), daily-timing, telemetry, equipment-controls, treatment-modes, diagnostics, system-information.
Toutes restent à valider fonctionnellement et visuellement.

## Demandes supplémentaires
- [ ] Filtration individuelle
- [ ] PAC
- [ ] Robot
- [ ] Éclairage
- [ ] Pompe pH
- [ ] Désinfection / électrolyseur : carte collective uniquement, traitement actif automatique (décision utilisateur ; validation restante)
- [ ] Remplissage
- [ ] Compteur eau
- [ ] Compteur énergie
- [ ] Programmation modifiable
- [ ] Entrées numériques
- [ ] Sorties numériques
- [ ] Consignes
- [ ] Statistiques consommation
- [ ] Météo
- [ ] Maintenance
- [ ] Connectivité (mutualiser avec système si équivalent)
- [ ] Mises à jour

## Critères de clôture
- [ ] Comparer tous les imports originaux et actuels et les inscriptions effectives customElements/customCards.
- [ ] Vérifier toutes les fonctionnalités du composite original, y compris actions firmware et sécurité.
- [ ] Vérifier chaque demande supplémentaire et les capacités réelles des entités.
- [ ] Aucun doublon fonctionnel inutile, aucun ancien type masqué.
- [ ] Éditeurs visuels, choix des entités, titres, thèmes et dimensions.
- [ ] Tests unitaires et Playwright Linux/Windows réussis, aucune assertion utile supprimée.
- [ ] Validation visuelle HA réelle par utilisateur.
- [ ] Refaire les contrôles jusqu'à absence d'écart.

## Décision validée — Modes
Une carte publique Modes, deux présentations exclusives sélectionnables dans l'éditeur. Contrôle du catalogue, des commandes, de la persistance du choix et du rendu encore requis.

### Audit horaires, compteurs et forçage
CI 49626174072 : Linux/Windows OK avec les six nouveaux tests Équipements, Playwright suspendu. Comparaison du code : Filtration et daily-timing partagent la frise calculée, mais daily-timing utilise des capteurs data_144+slot configurables, des remises à zéro ciblées et le dialogue Maintenance original ; Actuator utilise les attributs des équipements sur quatre périodes et la remise à zéro globale ; Override propose un équipement fixé dans l'éditeur et des durées personnalisables. Aucun doublon strict entre ces quatre cartes. Conserver les fonctions et rendus distincts ; toute mutualisation des présentations nécessite une décision utilisateur. Validation navigateur encore ouverte.

### Audit informations, traitement et alarmes
Header : anneaux de mesures, état global et choix du design. Status : liste configurable des mesures réseau/système/électriques et entités complémentaires. Treatment : détails spécifiques au traitement actif. Alarms : synthèse et liste des alarmes actives. Alarm-detail : conditions, sélection et acquittement individuel/global. System-information : en-tête natif original, badges et dialogues système/alarmes. Ces six présentations ne sont pas strictement équivalentes ; conserver les fonctionnalités et rendus, ne pas supprimer sans décision et transfert intégral. Contrôle navigateur restant. Aucun changement fonctionnel.

### Audit sondes et historiques
Probe et Probes partagent jauge/barre, couleur, échelle et détail HA ; la première a une présentation individuelle distincte, la seconde des colonnes, un ordre et des réglages par entité. Candidat à mutualisation avec deux présentations originales, sous réserve d'accord utilisateur. Water-quality conserve pH/ORP, consignes et injections ; Pressure et Temperatures conservent les rendus spécialisés du bassin. Graph conserve séries multiples, consolidation et plages d'activité ; History conserve graphiques par rôle et valeurs calculées ; State-history conserve frise des états et durées. Pas de suppression ni modification fonctionnelle à ce stade. Validation navigateur ouverte.

### Sondes — décision utilisateur validée
Une seule carte Sondes avec deux présentations exclusives (individuelle et collective), sélectionnables dans l’éditeur HA. Réutiliser intégralement les rendus, styles, réglages et interactions originaux de Probe et Probes. Ne supprimer la registration redondante qu’après transfert et vérification. Implémentation et tests à réaliser.

### Audit cartes supplémentaires — contrôle fonctionnel
Les dix registrations de flowio-native-specialized.ts existent : programmation modifiable, entrées/sorties numériques, consignes, météo, maintenance, compteurs eau/énergie, statistiques de consommation, mises à jour. Toutes utilisent des tuiles natives génériques et sélection manuelle par domaine. Sorties : toggle et indication de forçage ; autres : more-info. Ne pas considérer les statistiques calculées, programmation dédiée, maintenance ou mises à jour spécifiques comme implémentées sur cette seule base. Vérifier les entités et contrats firmware réels avant toute extension, sans inventer de commandes ni modifier le design. CI Sondes 49633294447 en cours au contrôle ; guard 49633294388 réussi. Aucun retrait de carte.

- Décision utilisateur validée : Home Assistant assure les calculs de consommation et statistiques (jour, semaine, mois, année). Les cartes Flow.io exploitent les résultats HA disponibles, sans moteur de comptage parallèle ni conversion implicite. Conserver le design original et la sélection configurable. Intégration des statistiques natives et validation fonctionnelle encore à effectuer.

- Comparaison directe beta12 (3fb45b1e, flowio-anim-card.ts et animated/core/model.ts) / individuelles actuelles : absents RPM/débit/pression filtration, température chauffage, cuve/volume/qualité dosage pH, volume remplissage, consignes filtration/chauffage, autorisation pilotage, commande distincte, animation sur état réel et couleur. Détection unique et sélection manuelle présentes. Restaurer les fonctionnalités sans réintroduire les anciennes registrations ni altérer les deux présentations originales ; arbitrage explicite nécessaire pour les SVG expérimentaux et les différences de commande avec Christophe. Ne pas clôturer avant vérification. Aucun changement fonctionnel lors de cet audit.

- Décision explicite utilisateur : conserver uniquement les dessins de Christophe. Ne pas réintroduire les SVG expérimentaux de beta12. Restaurer les fonctionnalités manquantes en réutilisant exclusivement les dessins, styles et animations originaux, sans nouvelle interprétation graphique. Aucun changement fonctionnel dans ce commit.

- Décision utilisateur : pilotage configurable et commande distincte uniquement en présentation Tuiles natives ; présentation Commandes et confirmations originale inchangée. Implémentation individuelle via action native, cible facultative, contrôle booléen (défaut true pour conserver le toggle existant). Désactivation retire le toggle de l’icône, pas les actions du dialogue HA more-info. Compilation et validation HA à effectuer.

- Passe de suppression des doublons connus : Sonde individuelle publique déjà supprimée ; Commandes équipements retirée de sections et du catalogue, remplacée par Équipements présentation controls dans la démo. Comparaison des deux renderers : même control(role) original, mêmes confirmations, erreurs et commandes ; sélection par entités canoniques dans la carte unifiée. Modes, connectivité et désinfection/électrolyseur déjà mutualisés selon décisions précédentes. Les autres recouvrements documentés ont des fonctions distinctes et ne sont pas supprimés. Ancien type equipment-controls à remplacer ; compilation, tests navigateur et audit exhaustif restent nécessaires.

- Audit des neuf opérations originales : refill pH/désinfectant dans Cuves ; reset filtration/pH/désinfection et forçage dans Horaires ; reset remplissage/électrolyseur/global existaient dans Actuator mais manquaient dans le panneau Maintenance original extrait. Restaurés dans Horaires via configuredOperations et flowio-firmware-panel existants, sans nouveau service ni changement de confirmation. Les deux présentations distinctes sont conservées conformément à l'audit horaires/actuator précédent. Aucun nouveau doublon strict identifié sur ce passage. CI et validation navigateur à effectuer.

- Audit groupé cartes spécialisées : dix registrations distinctes, sélection par domaine et éditeurs natifs vérifiés dans le code. Contrat INA226 confirmé par scripts/tests/test_ina226_mqtt_ha_publication.py : courant mA, tension V, puissance instantanée W io_a08. Corrigé powerBindings (mA et puissance manquante), test unitaire ajouté. Pas de calcul kWh inventé. Aucun doublon strict supplémentaire confirmé. Les statistiques natives (notamment période année), les interactions des tuiles et les éditeurs restent à valider dans HA ; ne pas assimiler présence de registration à validation fonctionnelle. Compilation du lot en attente.

- Audit statique de tous les 18 imports index.ts : 38 cartes publiques attendues (14 historiques/unifiées, 8 sections, 6 équipements individuels, 10 spécialisées), chacune avec registration éditeur et getConfigElement. Base Piscine non enregistrée ; anciennes cartes mutualisées non publiques. Aucun nouveau doublon strict confirmé. Ajout e2e/catalog.spec.ts vérifiant exactement les 38 types, leurs éditeurs et absence des anciennes registrations. Test navigateur non exécuté (suspension validée). Lot prêt pour compilation locale Linux/Windows ; validation fonctionnelle des éditeurs et adaptation E2E restent ouvertes.

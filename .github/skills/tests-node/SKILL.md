---
name: tests-node
description: Écrit des tests Node.js ciblés pour vérifier les comportements, les erreurs et l’immuabilité d’un module.
---

# Tests Node.js

- Utiliser `node:test` et `node:assert/strict`.
- Structurer chaque test selon Arrange / Act / Assert : préparation, action, vérification.
- Pour tester le temps, fournir une horloge fixe via l’option d’injection plutôt que d’utiliser l’horloge réelle.
- Écrire un test distinct pour chaque code d’erreur métier attendu.
- Vérifier l’immuabilité promise par l’API sans supposer une immuabilité plus forte que celle du contrat.
- Ne pas modifier le module testé ni les tests d’acceptation.

## Définition de fini

- Les tests du module passent sur le code d’origine.
- `npm run mutation` passe sans mutant survivant.
- `npm run garde` passe.
- Relire la couverture du module et vérifier les lignes non couvertes.
- Résumer les commandes lancées et leurs résultats.

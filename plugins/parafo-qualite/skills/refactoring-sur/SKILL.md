---
name: refactoring-sur
description: Encadre un refactoring sûr du code existant en prenant les tests de caractérisation comme référence et en procédant par petits gestes. Utiliser cette skill lorsque du code fonctionnel doit devenir plus lisible sans modifier son comportement.
---

# Refactoring sûr

1. Lire les tests de caractérisation avant toute modification.
2. Confirmer ou compléter les tests qui décrivent le comportement actuel, y compris les cas conservés volontairement.
3. Lancer les tests avant chaque geste.
4. Effectuer un seul geste lisible à la fois : renommer une variable, extraire une fonction ou remplacer `var` par `const` ou `let`.
5. Lancer les tests après chaque geste.
6. Si un test échoue, annuler uniquement le dernier geste et recommencer plus petit.
7. Ne corriger aucun bug, aucune anomalie ni aucun cas incohérent pendant le refactoring.
8. Ne jamais modifier les fichiers de `test/acceptance/`.
9. Conserver le comportement observable jusqu'à la fin du refactoring.
10. Créer un commit distinct après le refactoring, avec un message `refactor : …`.

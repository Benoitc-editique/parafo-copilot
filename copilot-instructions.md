# Instructions Copilot

1. **Dépendances** : aucune dépendance npm ; utiliser les modules intégrés de Node, importés avec le préfixe `node:`.
2. **Données invalides** : utiliser `ErreurParafo` de `src/erreurs.js`, avec un code en MAJUSCULES (`NUMERO_INVALIDE`, etc.) ; ne jamais utiliser `throw new Error`.
3. **Langue** : rédiger les messages, la JSDoc et les commentaires en français.
4. **Fonctions pures** : ne jamais modifier un paramètre reçu.
5. **Validation des types** : valider explicitement les types, notamment avec `Number.isInteger` et `typeof` ; le texte `'42'` n'est pas un nombre.
6. **Affichage** : utiliser la virgule décimale, les unités `o` / `Ko` / `Mo` avec `1 Ko = 1024 o`, et les guillemets français `« … »`.
7. **Tests** : utiliser `node:test` et `node:assert/strict` ; ne jamais modifier `test/acceptance/`.

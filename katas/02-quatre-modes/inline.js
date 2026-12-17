// Atelier 2 · Mode 1 sur 4 : SUGGESTIONS INLINE (Tab, Échap, Ctrl+→, Alt+])
//
// Besoin, identique dans les quatre fichiers :
//   normaliserEmail(' Alice.Martin@Exemple.FR ') → 'alice.martin@exemple.fr'
//   retire un alias : 'alice+factures@exemple.fr' → 'alice@exemple.fr'
//   refuse (ErreurParafo 'EMAIL_INVALIDE') : non-chaîne, vide, sans @, plusieurs @,
//   partie locale ou domaine vide, domaine sans point, espace à l'intérieur.
//
// Consigne : effacez le corps, puis laissez les suggestions inline l'écrire.
// Pas de chat. Notez dans JOURNAL.md le temps passé et le nombre de Tab.

import { ErreurParafo } from '../../src/erreurs.js';

export function normaliserEmail(email) {
  if (typeof email !== 'string') {
    throw new ErreurParafo('EMAIL_INVALIDE', 'L’e-mail doit être une chaîne de caractères.');
  }

  const adresse = email.trim().toLowerCase();
  if (adresse === '' || /\s/.test(adresse) || adresse.split('@').length !== 2) {
    throw new ErreurParafo('EMAIL_INVALIDE', 'L’e-mail n’est pas au format valide.');
  }

  const [partieLocaleAvecAlias, domaine] = adresse.split('@');
  const partieLocale = partieLocaleAvecAlias.split('+')[0];

  if (
    partieLocale === '' ||
    domaine === '' ||
    !domaine.includes('.') ||
    domaine.split('.').some((label) => label === '')
  ) {
    throw new ErreurParafo('EMAIL_INVALIDE', 'L’e-mail n’est pas au format valide.');
  }

  return `${partieLocale}@${domaine}`;
}

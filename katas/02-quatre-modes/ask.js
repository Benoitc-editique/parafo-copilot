// Atelier 2 · Mode 2 sur 4 : ASK (le Chat répond, vous copiez)
//
// Besoin : le même que dans inline.js (lisez son en-tête).
//
// Consigne : vue Chat, mode Ask. Collez le besoin, demandez la fonction,
// puis copiez vous-même la réponse ici. Le Chat ne modifie aucun fichier.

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

// Atelier 2 · Mode 3 sur 4 : PLAN (un plan d'abord, le code ensuite)
//
// Besoin : le même que dans inline.js (lisez son en-tête).
//
// Consigne : mode Plan. Demandez un plan pour ce fichier ; relisez-le, corrigez-le
// si besoin (un cas oublié ?), puis lancez la mise en œuvre depuis le plan.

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

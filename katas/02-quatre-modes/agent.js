// Atelier 2 · Mode 4 sur 4 : AGENT (il édite, lance les tests, itère)
//
// Besoin : le même que dans inline.js (lisez son en-tête).
//
// Consigne : mode Agent. Demandez-lui d'écrire la fonction de CE fichier et de lancer
// npm run test:atelier2 jusqu'au vert pour la version « agent ». Observez chaque
// demande d'approbation : laquelle accepteriez-vous sans lire ?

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

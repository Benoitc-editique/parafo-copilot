// Atelier 8 · Ticket 1 : export CSV du registre (session parallèle n° 1)
//
// Tests : test/acceptance/a8-export.test.js
//
//   exporterRegistreCsv(documents, { separateur = ';', bom = true } = {})
//     colonnes, dans cet ordre : id;titre;auteur;etat;creeLe   (ligne d'en-tête)
//     une ligne par document, dans l'ordre reçu ; fin de ligne '\r\n', y compris la dernière ;
//     champ absent (undefined ou null) → champ vide ;
//     un champ contenant le séparateur, un guillemet ou un retour à la ligne est entouré
//     de guillemets, et ses guillemets sont doublés ("") ;
//     un champ qui commence par = + - @ ou une tabulation est préfixé d'une apostrophe (')
//     pour empêcher l'injection de formules dans un tableur ;
//     bom = true → le texte commence par '﻿' (Excel lit alors l'UTF-8 correctement).
//     documents n'est pas un tableau → ErreurParafo 'REGISTRE_INVALIDE'
//     separateur n'est pas un caractère unique → ErreurParafo 'SEPARATEUR_INVALIDE'

import { ErreurParafo } from './erreurs.js';

const COLONNES = ['id', 'titre', 'auteur', 'etat', 'creeLe'];
const EN_TETE = 'id;titre;auteur;etat;creeLe';

/**
 * Neutralise une éventuelle injection de formule dans un tableur.
 * @param {string} texte Texte du champ.
 * @returns {string} Texte neutralisé.
 */
function neutraliserFormule(texte) {
  return /^[=+\-@\t]/.test(texte) ? `'${texte}` : texte;
}

/**
 * Échappe un champ selon les règles CSV.
 * @param {unknown} valeur Valeur du champ.
 * @param {string} separateur Séparateur CSV.
 * @returns {string} Champ prêt à être écrit.
 */
function echapperChamp(valeur, separateur) {
  if (valeur === undefined || valeur === null) {
    return '';
  }

  let texte = String(valeur);
  texte = neutraliserFormule(texte);

  if (texte.includes(separateur) || texte.includes('"') || texte.includes('\r') || texte.includes('\n')) {
    return `"${texte.replaceAll('"', '""')}"`;
  }

  return texte;
}

/**
 * Exporte le registre des documents au format CSV.
 * @param {unknown[]} documents Documents à exporter.
 * @param {{ separateur?: string, bom?: boolean }} [options] Options d'export.
 * @returns {string} Contenu CSV terminé par des fins de ligne CRLF.
 * @throws {ErreurParafo} Si le registre ou le séparateur est invalide.
 */
export function exporterRegistreCsv(documents, options) {
  if (!Array.isArray(documents)) {
    throw new ErreurParafo('REGISTRE_INVALIDE', 'Le registre doit être fourni dans un tableau.');
  }

  const { separateur = ';', bom = true } = options ?? {};
  if (typeof separateur !== 'string' || [...separateur].length !== 1) {
    throw new ErreurParafo('SEPARATEUR_INVALIDE', 'Le séparateur CSV doit être un caractère unique.');
  }

  const enTete = separateur === ';'
    ? EN_TETE
    : COLONNES.join(separateur);
  const lignes = [enTete];

  for (const document of documents) {
    const champs = COLONNES.map((colonne) => echapperChamp(document?.[colonne], separateur));
    lignes.push(champs.join(separateur));
  }

  return `${bom === true ? '\uFEFF' : ''}${lignes.join('\r\n')}\r\n`;
}

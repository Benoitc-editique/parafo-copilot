// Atelier 3 · Le document à signer
//
// Ce fichier est à construire avec Copilot (mode Plan, puis mode Agent),
// à partir du brief : ateliers/atelier-03-document/BRIEF.md
// Les tests d'acceptation : test/acceptance/a3-document.test.js
// Commande : npm run test:atelier3

import { ErreurParafo } from './erreurs.js';
import { createHash } from 'node:crypto';

const ETATS = new Set(['brouillon', 'en_circulation', 'signe', 'refuse', 'expire', 'annule']);
const ETATS_TERMINAUX = new Set(['signe', 'refuse', 'expire', 'annule']);
const TRANSITIONS = {
  brouillon: new Set(['en_circulation', 'annule']),
  en_circulation: new Set(['signe', 'refuse', 'expire', 'annule']),
  signe: new Set(),
  refuse: new Set(),
  expire: new Set(),
  annule: new Set(),
};

export const TAILLE_MAX = 10 * 1024 * 1024;

/**
 * Calcule l'empreinte SHA-256 d'un texte ou d'une séquence d'octets.
 * @param {string | Buffer | Uint8Array} contenu Contenu à empreinter.
 * @returns {string} Empreinte hexadécimale de 64 caractères.
 * @throws {ErreurParafo} Si le contenu n'est ni un texte ni une séquence d'octets.
 */
export function empreinteSha256(contenu) {
  if (typeof contenu !== 'string' && !(contenu instanceof Uint8Array)) {
    throw new ErreurParafo('CONTENU_INVALIDE', 'Le contenu doit être un texte ou une séquence d’octets.');
  }

  return createHash('sha256').update(contenu).digest('hex');
}

/**
 * Crée un document brouillon avec son empreinte et son historique initial.
 * @param {{ titre?: unknown, contenu?: unknown, auteur?: unknown, maintenant?: Date }} options Données du document.
 * @returns {object} Nouveau document.
 * @throws {ErreurParafo} Si le titre, le contenu ou l'auteur est invalide ou trop volumineux.
 */
export function creerDocument(options = {}) {
  const { titre, contenu, auteur, maintenant = new Date() } = options ?? {};

  if (typeof titre !== 'string') {
    throw new ErreurParafo('TITRE_INVALIDE', 'Le titre doit être une chaîne de caractères.');
  }
  const titreNettoye = titre.trim();
  if (titreNettoye.length < 3 || titreNettoye.length > 120) {
    throw new ErreurParafo('TITRE_INVALIDE', 'Le titre doit contenir entre 3 et 120 caractères.');
  }

  const contenuValide = typeof contenu === 'string' || contenu instanceof Uint8Array;
  if (!contenuValide || contenu.length === 0) {
    throw new ErreurParafo('CONTENU_INVALIDE', 'Le contenu doit être un texte ou une séquence d’octets non vide.');
  }
  const taille = typeof contenu === 'string' ? Buffer.byteLength(contenu, 'utf8') : contenu.byteLength;
  if (taille > TAILLE_MAX) {
    throw new ErreurParafo('DOCUMENT_TROP_VOLUMINEUX', `Le contenu ne peut pas dépasser ${TAILLE_MAX} octets.`);
  }

  if (typeof auteur !== 'string') {
    throw new ErreurParafo('AUTEUR_INVALIDE', 'L’auteur doit être une adresse e-mail valide.');
  }
  const auteurNettoye = auteur.trim().toLowerCase();
  const partiesEmail = auteurNettoye.split('@');
  if (
    /\s/.test(auteurNettoye) ||
    partiesEmail.length !== 2 ||
    !partiesEmail[0] ||
    !partiesEmail[1] ||
    !partiesEmail[1].includes('.')
  ) {
    throw new ErreurParafo('AUTEUR_INVALIDE', 'L’auteur doit être une adresse e-mail valide.');
  }

  const creeLe = maintenant.toISOString();
  const empreinte = empreinteSha256(contenu);
  return {
    id: `DOC-${empreinte.slice(0, 8)}`,
    titre: titreNettoye,
    auteur: auteurNettoye,
    empreinte,
    taille,
    etat: 'brouillon',
    creeLe,
    historique: [{ etat: 'brouillon', le: creeLe }],
  };
}

/**
 * Change l'état d'un document en ajoutant une entrée à son historique.
 * @param {object} document Document à faire évoluer.
 * @param {string} nouvelEtat État souhaité.
 * @param {Date} [maintenant=new Date()] Date du changement.
 * @returns {object} Copie du document dans son nouvel état.
 * @throws {ErreurParafo} Si un état est inconnu ou si la transition est interdite.
 */
export function changerEtat(document, nouvelEtat, maintenant) {
  if (!ETATS.has(document?.etat) || !ETATS.has(nouvelEtat)) {
    throw new ErreurParafo('ETAT_INCONNU', 'L’état du document est inconnu.');
  }
  if (!TRANSITIONS[document.etat].has(nouvelEtat)) {
    throw new ErreurParafo('TRANSITION_INTERDITE', `La transition ${document.etat} → ${nouvelEtat} est interdite.`);
  }

  const le = (maintenant ?? new Date()).toISOString();
  return {
    ...document,
    etat: nouvelEtat,
    historique: [...document.historique, { etat: nouvelEtat, le }],
  };
}

/**
 * Indique si l'état d'un document est terminal.
 * @param {object} document Document à examiner.
 * @returns {boolean} Vrai si le document est signé, refusé, expiré ou annulé.
 */
export function estTermine(document) {
  return ETATS_TERMINAUX.has(document?.etat);
}

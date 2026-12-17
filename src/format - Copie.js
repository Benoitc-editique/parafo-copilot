// Atelier 4 · Affichage des documents (test A/B des instructions)
//
// Générez ce fichier DEUX fois : d'abord SANS fichier d'instructions,
// puis AVEC `.github/copilot-instructions.md`. Comparez.
// Tests : npm run test:atelier4
//
// Ce que doivent faire les trois fonctions :
//
//   formaterReference(42, 2026)        → 'PAR-2026-0042'
//     numero : entier de 1 à 9999, annee : entier de 2000 à 2099.
//
//   formaterTaille(512)                → '512 o'
//   formaterTaille(12_800)             → '12,5 Ko'
//   formaterTaille(1_258_291)          → '1,2 Mo'
//     octets : entier ≥ 0. Une décimale à partir du Ko.
//
//   resumerDocument(document)          → '« Contrat cadre » · en circulation · 12,5 Ko · DOC-1a2b3c4d'
//     libellés d'état : brouillon, en circulation, signé, refusé, expiré, annulé.
//
// Les règles maison (erreurs, langue, style) ne sont PAS écrites ici :
// elles iront dans les instructions du dépôt.

import { ErreurParafo } from './erreurs.js';

export function formaterReference(numero, annee) {
  if (!Number.isInteger(numero) || numero < 1 || numero > 9999) {
    throw new ErreurParafo('NUMERO_INVALIDE', 'Le numéro doit être un entier compris entre 1 et 9999.');
  }
  if (!Number.isInteger(annee) || annee < 2000 || annee > 2099) {
    throw new ErreurParafo('ANNEE_INVALIDE', 'L’année doit être un entier compris entre 2000 et 2099.');
  }

  return `PAR-${annee}-${String(numero).padStart(4, '0')}`;
}

export function formaterTaille(octets) {
  if (!Number.isInteger(octets) || octets < 0) {
    throw new ErreurParafo('TAILLE_INVALIDE', 'La taille doit être un entier d’octets positif ou nul.');
  }

  if (octets < 1024) {
    return `${octets} o`;
  }
  if (octets < 1024 * 1024) {
    return `${(octets / 1024).toFixed(1).replace('.', ',')} Ko`;
  }
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export function resumerDocument(document) {
  const libellesEtat = {
    brouillon: 'brouillon',
    en_circulation: 'en circulation',
    signe: 'signé',
    refuse: 'refusé',
    expire: 'expiré',
    annule: 'annulé',
  };

  if (
    !document ||
    typeof document !== 'object' ||
    typeof document.id !== 'string' ||
    document.id.trim() === '' ||
    typeof document.titre !== 'string' ||
    document.titre.trim() === '' ||
    typeof document.etat !== 'string' ||
    !Object.hasOwn(libellesEtat, document.etat) ||
    !Number.isInteger(document.taille) ||
    document.taille < 0
  ) {
    throw new ErreurParafo('DOCUMENT_INVALIDE', 'Le document doit contenir un identifiant, un titre, un état et une taille valide.');
  }

  return `« ${document.titre.trim()} » · ${libellesEtat[document.etat]} · ${formaterTaille(document.taille)} · ${document.id.trim()}`;
}

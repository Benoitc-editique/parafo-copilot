// Atelier 6 · La version moderne des relances
//
// Écrite APRÈS le refactoring de src/legacy/relances-2019.js, avec l'agent Refactoreur.
// Énoncé : ateliers/atelier-06-refactoring/README.md
// Tests de contrat : test/acceptance/a6-relances-contrat.test.js
//
// Les dates sont des chaînes 'AAAA-MM-JJ' (calcul en UTC, jamais en heure locale).
// Jours ouvrés : du lundi au vendredi, hors jours fériés fournis.
//
//   ajouterJoursOuvres(date, n, feries = [])
//     la date située n jours ouvrés APRÈS `date` (le jour de départ ne compte pas) ;
//     n = 0 → la date elle-même.
//     n doit être un entier ≥ 0 (un texte comme '5' est refusé) → sinon 'DELAI_INVALIDE'
//     date mal formée ou impossible ('2026-02-30') → 'DATE_INVALIDE'
//
//   dateExpiration(envoyeLe, delaiJours, feries = [])
//     = ajouterJoursOuvres(envoyeLe, delaiJours, feries)
//     (le code de 2019 comptait le jour d'envoi : un jour trop tôt. C'est le bug à corriger.)
//
//   datesRelance(envoyeLe, delaiJours, feries = [], intervalle = 3)
//     une relance tous les `intervalle` jours ouvrés après l'envoi, strictement avant l'expiration.
//     intervalle : entier ≥ 1 → sinon 'INTERVALLE_INVALIDE'
//
//   estExpire(envoyeLe, delaiJours, aujourdhui, feries = [])
//     vrai si `aujourdhui` est strictement après la date d'expiration
//     (on peut encore signer LE jour de l'expiration).
//
// Aucune fonction ne modifie le tableau `feries` reçu.

import { ErreurParafo } from './erreurs.js';

function analyserDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ErreurParafo('DATE_INVALIDE', 'La date doit respecter le format « AAAA-MM-JJ ».');
  }

  const [annee, mois, jour] = date.split('-').map(Number);
  const dateAnalysee = new Date(0);
  dateAnalysee.setUTCHours(0, 0, 0, 0);
  dateAnalysee.setUTCFullYear(annee, mois - 1, jour);

  if (
    dateAnalysee.getUTCFullYear() !== annee ||
    dateAnalysee.getUTCMonth() !== mois - 1 ||
    dateAnalysee.getUTCDate() !== jour
  ) {
    throw new ErreurParafo('DATE_INVALIDE', 'La date doit être une date réelle.');
  }

  return dateAnalysee;
}

function formaterDate(date) {
  const annee = String(date.getUTCFullYear()).padStart(4, '0');
  const mois = String(date.getUTCMonth() + 1).padStart(2, '0');
  const jour = String(date.getUTCDate()).padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
}

function creerEnsembleFeries(feries) {
  if (!Array.isArray(feries)) {
    throw new ErreurParafo('FERIES_INVALIDES', 'Les jours fériés doivent être fournis dans un tableau.');
  }

  for (const ferie of feries) {
    analyserDate(ferie);
  }

  return new Set(feries);
}

function estJourOuvre(date, feries) {
  const jourSemaine = date.getUTCDay();
  return jourSemaine !== 0 && jourSemaine !== 6 && !feries.has(formaterDate(date));
}

function ajouterUnJour(date) {
  const jourSuivant = new Date(date.getTime());
  jourSuivant.setUTCDate(jourSuivant.getUTCDate() + 1);

  if (jourSuivant.getUTCFullYear() > 9999) {
    throw new ErreurParafo('DATE_INVALIDE', 'Le calcul dépasse la plage de dates prise en charge.');
  }

  return jourSuivant;
}

function verifierDelai(delai) {
  if (!Number.isInteger(delai) || delai < 0) {
    throw new ErreurParafo('DELAI_INVALIDE', 'Le délai doit être un entier supérieur ou égal à zéro.');
  }
}

export function ajouterJoursOuvres(date, n, feries = []) {
  const dateDepart = analyserDate(date);
  verifierDelai(n);
  const joursFeries = creerEnsembleFeries(feries);

  let dateCourante = dateDepart;
  let joursComptes = 0;
  while (joursComptes < n) {
    dateCourante = ajouterUnJour(dateCourante);
    if (estJourOuvre(dateCourante, joursFeries)) {
      joursComptes++;
    }
  }

  return formaterDate(dateCourante);
}

export function dateExpiration(envoyeLe, delaiJours, feries = []) {
  return ajouterJoursOuvres(envoyeLe, delaiJours, feries);
}

export function datesRelance(envoyeLe, delaiJours, feries = [], intervalle = 3) {
  if (!Number.isInteger(intervalle) || intervalle < 1) {
    throw new ErreurParafo('INTERVALLE_INVALIDE', 'L’intervalle doit être un entier supérieur ou égal à un.');
  }

  const dateExpirationCalculee = analyserDate(dateExpiration(envoyeLe, delaiJours, feries));
  const joursFeries = creerEnsembleFeries(feries);
  let dateCourante = analyserDate(envoyeLe);
  let joursComptes = 0;
  const dates = [];

  while (dateCourante.getTime() < dateExpirationCalculee.getTime()) {
    dateCourante = ajouterUnJour(dateCourante);
    if (estJourOuvre(dateCourante, joursFeries)) {
      joursComptes++;
      if (joursComptes % intervalle === 0 && dateCourante.getTime() < dateExpirationCalculee.getTime()) {
        dates.push(formaterDate(dateCourante));
      }
    }
  }

  return dates;
}

export function estExpire(envoyeLe, delaiJours, aujourdhui, feries = []) {
  const expiration = analyserDate(dateExpiration(envoyeLe, delaiJours, feries));
  const dateDuJour = analyserDate(aujourdhui);
  return dateDuJour.getTime() > expiration.getTime();
}

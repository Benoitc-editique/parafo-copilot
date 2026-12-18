// Atelier 5 · Le circuit de signature
//
// À construire en mode Agent, harnais réglé (outils, auto-approbation de npm test).
// Énoncé : ateliers/atelier-05-harnais/README.md
// Tests : npm run test:atelier5
//
// Un circuit fait signer un document par une liste ordonnée de signataires.
//
//   creerCircuit({ documentId, signataires, mode = 'sequentiel' })
//     signataires : tableau non vide d'e-mails valides, sans doublon (casse ignorée)
//                   → sinon ErreurParafo 'SIGNATAIRES_INVALIDES'
//     mode : 'sequentiel' (chacun son tour) ou 'parallele' (tous en même temps)
//                   → sinon ErreurParafo 'MODE_INVALIDE'
//     renvoie { documentId, mode, statut: 'en_cours',
//               etapes: [{ email (en minuscules), ordre: 1.., decision: null, le: null }] }
//
//   prochainsSignataires(circuit) → e-mails attendus maintenant
//     séquentiel : le premier sans décision ; parallèle : tous ceux sans décision ;
//     circuit terminé : [].
//
//   signer(circuit, email, maintenant = new Date())
//   refuser(circuit, email, motif, maintenant = new Date())
//     renvoient un NOUVEAU circuit (l'original n'est jamais modifié).
//     decision : 'signe' ou 'refuse', le : date ISO.
//     Tout le monde a signé → statut 'signe'. Un refus → statut 'refuse' immédiatement.
//     Contrôles, dans cet ordre :
//       circuit déjà terminé           → 'CIRCUIT_TERMINE'
//       e-mail absent du circuit       → 'SIGNATAIRE_INCONNU'
//       signataire ayant déjà décidé   → 'DEJA_DECIDE'
//       pas encore son tour            → 'PAS_VOTRE_TOUR'
//       refus sans motif (vide/blancs) → 'MOTIF_OBLIGATOIRE'
//
//   avancement(circuit) → { signes, total, pourcentage } (pourcentage arrondi à l'entier)

import { ErreurParafo } from './erreurs.js';

function estEmailValide(email) {
  if (typeof email !== 'string') {
    return false;
  }

  const emailNettoye = email.trim().toLowerCase();
  const parties = emailNettoye.split('@');
  return (
    emailNettoye.length > 0 &&
    !/\s/.test(emailNettoye) &&
    parties.length === 2 &&
    parties[0].length > 0 &&
    parties[1].length > 0 &&
    parties[1].includes('.')
  );
}

function horodatageIso(maintenant) {
  if (!(maintenant instanceof Date) || Number.isNaN(maintenant.getTime())) {
    throw new ErreurParafo('HORODATAGE_INVALIDE', 'La date doit être une date valide.');
  }
  return maintenant.toISOString();
}

function verifierDecision(circuit, email) {
  if (circuit?.statut === 'signe' || circuit?.statut === 'refuse') {
    throw new ErreurParafo('CIRCUIT_TERMINE', 'Le circuit de signature est déjà terminé.');
  }

  if (typeof email !== 'string') {
    throw new ErreurParafo('SIGNATAIRE_INCONNU', 'Ce signataire ne fait pas partie du circuit.');
  }
  const emailNettoye = email.trim().toLowerCase();
  const etape = circuit?.etapes?.find((candidate) => candidate.email === emailNettoye);

  if (!etape) {
    throw new ErreurParafo('SIGNATAIRE_INCONNU', 'Ce signataire ne fait pas partie du circuit.');
  }
  if (etape.decision !== null) {
    throw new ErreurParafo('DEJA_DECIDE', 'Ce signataire a déjà pris une décision.');
  }
  if (circuit.mode === 'sequentiel') {
    const prochaineEtape = circuit.etapes.find((candidate) => candidate.decision === null);
    if (prochaineEtape?.email !== emailNettoye) {
      throw new ErreurParafo('PAS_VOTRE_TOUR', 'Ce signataire ne peut pas encore décider.');
    }
  }

  return { emailNettoye, etape };
}

export function creerCircuit({ documentId, signataires, mode } = {}) {
  const modeFinal = mode ?? 'sequentiel';
  if (modeFinal !== 'sequentiel' && modeFinal !== 'parallele') {
    throw new ErreurParafo('MODE_INVALIDE', 'Le mode doit être « sequentiel » ou « parallele ».');
  }

  if (!Array.isArray(signataires) || signataires.length === 0) {
    throw new ErreurParafo('SIGNATAIRES_INVALIDES', 'La liste des signataires doit contenir des adresses e-mail valides.');
  }

  const emails = signataires.map((email) => {
    if (!estEmailValide(email)) {
      throw new ErreurParafo('SIGNATAIRES_INVALIDES', 'La liste des signataires doit contenir des adresses e-mail valides.');
    }
    return email.trim().toLowerCase();
  });

  if (new Set(emails).size !== emails.length) {
    throw new ErreurParafo('SIGNATAIRES_INVALIDES', 'Les signataires doivent être distincts, sans tenir compte de la casse.');
  }

  return {
    documentId,
    mode: modeFinal,
    statut: 'en_cours',
    etapes: emails.map((email, index) => ({
      email,
      ordre: index + 1,
      decision: null,
      le: null,
    })),
  };
}

export function prochainsSignataires(circuit) {
  if (circuit?.statut === 'signe' || circuit?.statut === 'refuse') {
    return [];
  }

  const enAttente = circuit?.etapes?.filter((etape) => etape.decision === null) ?? [];
  if (circuit?.mode === 'sequentiel') {
    return enAttente.length > 0 ? [enAttente[0].email] : [];
  }
  return enAttente.map((etape) => etape.email);
}

export function signer(circuit, email, maintenant) {
  verifierDecision(circuit, email);
  const emailNettoye = email.trim().toLowerCase();
  const le = horodatageIso(maintenant ?? new Date());
  const etapes = circuit.etapes.map((etape) => (
    etape.email === emailNettoye
      ? { ...etape, decision: 'signe', le }
      : { ...etape }
  ));
  const statut = etapes.every((etape) => etape.decision === 'signe') ? 'signe' : 'en_cours';

  return { ...circuit, statut, etapes };
}

export function refuser(circuit, email, motif, maintenant) {
  verifierDecision(circuit, email);
  if (typeof motif !== 'string' || motif.trim() === '') {
    throw new ErreurParafo('MOTIF_OBLIGATOIRE', 'Un motif est obligatoire pour refuser le circuit.');
  }

  const emailNettoye = email.trim().toLowerCase();
  const le = horodatageIso(maintenant ?? new Date());
  const etapes = circuit.etapes.map((etape) => (
    etape.email === emailNettoye
      ? { ...etape, decision: 'refuse', le }
      : { ...etape }
  ));

  return { ...circuit, statut: 'refuse', etapes };
}

export function avancement(circuit) {
  const total = circuit?.etapes?.length ?? 0;
  const signes = circuit?.etapes?.filter((etape) => etape.decision === 'signe').length ?? 0;
  const pourcentage = total === 0 ? 0 : Math.round((signes / total) * 100);
  return { signes, total, pourcentage };
}

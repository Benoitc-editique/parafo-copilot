const TYPES_DOCUMENT = new Set(['contrat', 'avenant', 'courrier', 'facture']);

function texteNonVide(valeur, longueurMinimale = 2) {
  return typeof valeur === 'string' && valeur.trim().length >= longueurMinimale;
}

function dateValide(valeur) {
  if (typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) {
    return false;
  }

  const date = new Date(`${valeur}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valeur;
}

function verification(id, label, passed, detail) {
  return { id, label, passed, detail };
}

export function reviewDocument(input, annuaire) {
  const courriel = typeof input.signerEmail === 'string' ? input.signerEmail.trim().toLowerCase() : '';
  const formatCourrielValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel);
  const personne = formatCourrielValide && Array.isArray(annuaire)
    ? annuaire.find((entree) => typeof entree.email === 'string' && entree.email.toLowerCase() === courriel)
    : undefined;
  const signataireHabilite = personne?.peutSigner === true;
  const typeDocumentValide = typeof input.documentType === 'string'
    && TYPES_DOCUMENT.has(input.documentType.trim().toLowerCase());

  const checks = [
    verification(
      'title',
      'Titre renseigné',
      texteNonVide(input.title),
      texteNonVide(input.title) ? 'Un titre est fourni.' : 'Ajoutez un titre explicite au document.',
    ),
    verification(
      'documentType',
      'Type de document reconnu',
      typeDocumentValide,
      typeDocumentValide ? 'Le type de document est renseigné.' : 'Choisissez contrat, avenant, courrier ou facture.',
    ),
    verification(
      'recipient',
      'Destinataire renseigné',
      texteNonVide(input.recipient),
      texteNonVide(input.recipient) ? 'Un destinataire est indiqué.' : 'Indiquez le destinataire du document.',
    ),
    verification(
      'signatureDate',
      'Date de signature valide',
      dateValide(input.signatureDate),
      dateValide(input.signatureDate) ? 'La date existe et suit le format AAAA-MM-JJ.' : 'Indiquez une date réelle au format AAAA-MM-JJ.',
    ),
    verification(
      'signer',
      'Signataire habilité dans l’annuaire fictif',
      signataireHabilite,
      signataireHabilite
        ? `${personne.prenom} ${personne.nom} est indiqué comme habilité dans l’annuaire fictif.`
        : 'L’adresse fournie ne correspond pas à une personne explicitement habilitée dans l’annuaire fictif.',
    ),
    verification(
      'finalVersion',
      'Version finale confirmée',
      input.documentFinal === true,
      input.documentFinal === true
        ? 'La version finale est confirmée.'
        : 'Confirmez que le fichier présenté est la version finale.',
    ),
  ];
  const passedCount = checks.filter((check) => check.passed).length;

  return {
    checks,
    passedCount,
    totalCount: checks.length,
    readyForHumanReview: passedCount === checks.length,
    note: 'Ce contrôle porte sur la complétude des informations, pas sur la validité juridique du document.',
  };
}

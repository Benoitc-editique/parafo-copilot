// relances.js - v1.3 - 2019
// module de relances du parapheur. NE PAS TOUCHER, ca marche !!
// (calcule les dates de relance et la date d'expiration en jours ouvres)

const FERIES_2019 = ['2019-01-01', '2019-04-22', '2019-05-01', '2019-05-08', '2019-05-30', '2019-06-10', '2019-07-14', '2019-08-15', '2019-11-01', '2019-11-11', '2019-12-25'];

function formaterDate(date) {
  const mois = date.getUTCMonth() + 1;
  const jour = date.getUTCDate();
  return date.getUTCFullYear() + '-' + (mois < 10 ? '0' + mois : mois) + '-' + (jour < 10 ? '0' + jour : jour);
}

function estJourOuvre(date, feries) {
  const jourSemaine = date.getUTCDay();
  if (jourSemaine == 0 || jourSemaine == 6) return false;
  for (let index = 0; index < feries.length; index++) {
    if (feries[index] == formaterDate(date)) return false;
  }
  return true;
}

// dateEnvoi = date au format 'AAAA-MM-JJ', delai = nombre de jours, type = 'r' (relances) ou 'e' (expiration)
export function calc(dateEnvoi, delai, feries, type) {
  if (!feries) feries = FERIES_2019;
  feries.sort();
  let dateCourante = new Date(dateEnvoi + 'T00:00:00Z');
  const datesRelance = [];
  let joursComptes = 0;
  if (estJourOuvre(dateCourante, feries)) joursComptes = 1;
  while (joursComptes < delai) {
    dateCourante = new Date(dateCourante.getTime() + 86400000);
    if (estJourOuvre(dateCourante, feries)) {
      joursComptes++;
      if (type == 'r' && joursComptes % 3 == 0 && joursComptes < delai) datesRelance.push(formaterDate(dateCourante));
    }
  }
  if (type == 'e') return formaterDate(dateCourante);
  if (type == 'r') return datesRelance;
  return null;
}

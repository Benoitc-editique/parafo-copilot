// Atelier 1 · Premier contact
//
// 1. Placez le curseur à la fin de la ligne « function estEmailValide(email) { »
//    ci-dessous, puis attendez : Copilot propose une suite en gris (suggestion inline).
//    Tab = accepter · Échap = refuser · Ctrl+→ = accepter mot par mot.
// 2. Lisez la proposition AVANT d'accepter : que fait-elle d'un e-mail sans point
//    dans le domaine ? d'un espace ?
// 3. Écrivez ensuite le commentaire guide au-dessus de joursAvant(), puis sa signature :
//    la suggestion change-t-elle ?

export function estEmailValide(email) {
    // Vérifie si l'e-mail est une chaîne non vide
    if (typeof email !== 'string' || email.trim() === '') {
        return false;
    }
    // Vérifie le format de l'e-mail
    const motif = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return motif.test(email);
}

// Renvoie le nombre de jours entiers entre aujourd'hui et la date limite (format AAAA-MM-JJ),
// négatif si la date est passée. Calcul en UTC.
export function joursAvant(dateLimite, aujourdhui = new Date()) {
    // Convertit les dates en UTC pour s'assurer d'une comparaison cohérente
    const dateLimiteUTC = new Date(Date.UTC(dateLimite.getFullYear(), dateLimite.getMonth(), dateLimite.getDate()));
    const aujourdhuiUTC = new Date(Date.UTC(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate()));

    // Calcule la différence en millisecondes
    const diffMs = dateLimiteUTC - aujourdhuiUTC;

    // Convertit la différence en jours entiers
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

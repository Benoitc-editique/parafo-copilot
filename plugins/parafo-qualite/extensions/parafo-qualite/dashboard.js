export function renderDashboard(token) {
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Contrôle qualité Parafo</title>
  <style>
    :root { color-scheme: light; font-family: Inter, "Segoe UI", sans-serif; color: #17243b; background: #f4f7fb; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; }
    header { background: #fff; border-bottom: 1px solid #dfe6f0; padding: 1rem clamp(1rem, 5vw, 4rem); }
    header strong { color: #1456a0; letter-spacing: .02em; }
    main { width: min(940px, 100%); margin: 0 auto; padding: clamp(1.25rem, 4vw, 3rem) 1rem; }
    .eyebrow { color: #2464a7; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; font-size: .75rem; }
    h1 { margin: .45rem 0 .5rem; font-size: clamp(1.8rem, 5vw, 2.5rem); }
    .intro, .note { color: #53647b; line-height: 1.55; }
    .card { background: #fff; border: 1px solid #e0e7f0; border-radius: 14px; padding: clamp(1rem, 3vw, 1.75rem); margin-top: 1.25rem; box-shadow: 0 8px 26px #17314c0c; }
    h2 { margin: 0 0 1rem; font-size: 1.15rem; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    label { display: block; font-size: .9rem; font-weight: 650; }
    input, select { width: 100%; margin-top: .4rem; border: 1px solid #b9c7d9; border-radius: 8px; padding: .7rem .75rem; background: #fff; color: inherit; font: inherit; }
    input:focus, select:focus, button:focus-visible { outline: 3px solid #8cc4ff; outline-offset: 2px; border-color: #2464a7; }
    .checkbox { display: flex; align-items: flex-start; gap: .65rem; margin-top: 1rem; font-weight: 500; }
    .checkbox input { width: 1.1rem; height: 1.1rem; margin: .1rem 0 0; }
    button { margin-top: 1.2rem; border: 0; border-radius: 8px; padding: .75rem 1rem; background: #1456a0; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
    button:hover { background: #0e447f; }
    #status { min-height: 1.5rem; margin: .85rem 0 0; color: #53647b; }
    #status[data-error="true"] { color: #a1212d; }
    #summary { font-weight: 700; margin-bottom: .75rem; }
    #results { padding-left: 1.25rem; }
    #results li { margin: .75rem 0; line-height: 1.45; }
    .ok { color: #17633c; }
    .ko { color: #9c3d19; }
    .note { border-left: 3px solid #e0a52e; padding-left: .8rem; }
    @media (max-width: 620px) { .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header><strong>PARAFO</strong> <span aria-hidden="true">/</span> Contrôle qualité</header>
  <main>
    <p class="eyebrow">Avant signature</p>
    <h1>Vérifiez les informations essentielles</h1>
    <p class="intro">Ce contrôle rapide vérifie la complétude des métadonnées et l’habilitation indiquée dans l’annuaire fictif. Il ne remplace pas une revue humaine ou juridique.</p>
    <section class="card" aria-labelledby="form-title">
      <h2 id="form-title">Informations du document</h2>
      <form id="review-form">
        <div class="grid">
          <label for="title">Titre du document
            <input id="title" name="title" autocomplete="off">
          </label>
          <label for="documentType">Type
            <select id="documentType" name="documentType">
              <option value="">Choisir un type</option>
              <option value="contrat">Contrat</option>
              <option value="avenant">Avenant</option>
              <option value="courrier">Courrier</option>
              <option value="facture">Facture</option>
            </select>
          </label>
          <label for="recipient">Destinataire
            <input id="recipient" name="recipient" autocomplete="off">
          </label>
          <label for="signerEmail">E-mail du signataire désigné
            <input id="signerEmail" name="signerEmail" type="email" autocomplete="email">
          </label>
          <label for="signatureDate">Date prévue de signature
            <input id="signatureDate" name="signatureDate" type="date">
          </label>
        </div>
        <label class="checkbox" for="documentFinal">
          <input id="documentFinal" name="documentFinal" type="checkbox">
          <span>J’ai confirmé que le fichier présenté est la version finale.</span>
        </label>
        <button type="submit">Lancer le contrôle</button>
      </form>
      <p id="status" role="status" aria-live="polite"></p>
    </section>
    <section class="card" id="result-card" aria-labelledby="result-title" hidden>
      <h2 id="result-title">Résultat du contrôle</h2>
      <p id="summary"></p>
      <ul id="results"></ul>
      <p class="note" id="note"></p>
    </section>
  </main>
  <script nonce="${token}">
    const token = "${token}";
    const form = document.querySelector("#review-form");
    const status = document.querySelector("#status");
    const resultCard = document.querySelector("#result-card");
    const summary = document.querySelector("#summary");
    const results = document.querySelector("#results");
    const note = document.querySelector("#note");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      status.textContent = "Contrôle en cours…";
      status.dataset.error = "false";
      const payload = Object.fromEntries(new FormData(form));
      payload.documentFinal = form.elements.documentFinal.checked;

      try {
        const response = await fetch("/review", {
          method: "POST",
          headers: { "content-type": "application/json", "x-parafo-token": token },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Le contrôle n’a pas pu être exécuté.");
        const report = await response.json();
        summary.textContent = report.readyForHumanReview
          ? "Informations complètes pour une revue humaine."
          : "Des vérifications restent à compléter.";
        results.replaceChildren();
        for (const check of report.checks) {
          const item = document.createElement("li");
          item.className = check.passed ? "ok" : "ko";
          item.textContent = (check.passed ? "✓ " : "• ") + check.label + " — " + check.detail;
          results.append(item);
        }
        note.textContent = report.note;
        resultCard.hidden = false;
        status.textContent = "Contrôle terminé.";
      } catch (error) {
        status.textContent = error.message;
        status.dataset.error = "true";
      }
    });
  </script>
</body>
</html>`;
}

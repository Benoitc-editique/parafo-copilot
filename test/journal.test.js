import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculerEmpreinte, creerJournal, GENESE, verifierChaine } from '../src/journal.js';
import { ErreurParafo } from '../src/erreurs.js';

describe('creerJournal', () => {
  it('crée des entrées horodatées et chaînées à partir de la genèse', () => {
    const instant = new Date('2026-01-02T03:04:05.000Z');
    const journal = creerJournal({ horloge: () => instant });

    const premiere = journal.ajouter({
      type: 'depot',
      documentId: 'DOC-1',
      acteur: 'Alice',
      details: { nom: 'contrat.pdf' },
    });
    const seconde = journal.ajouter({
      type: 'envoi',
      documentId: 'DOC-1',
      acteur: 'Alice',
    });

    assert.equal(premiere.index, 0);
    assert.equal(premiere.horodatage, instant.toISOString());
    assert.equal(premiere.precedente, '0'.repeat(64));
    assert.equal(premiere.precedente, GENESE);
    assert.equal(seconde.index, 1);
    assert.equal(seconde.precedente, premiere.empreinte);
    assert.equal(journal.taille, 2);
    assert.deepEqual(journal.verifier(), { valide: true, indexCorrompu: null });
  });

  it('renvoie des entrées figées et une copie de la liste', () => {
    const journal = creerJournal();
    const entree = journal.ajouter({ type: 'depot', documentId: 'DOC-1', acteur: 'Alice' });

    const liste = journal.lister();
    liste.pop();

    assert.equal(Object.isFrozen(entree), true);
    assert.equal(journal.taille, 1);
    assert.equal(journal.lister().length, 1);
  });

  it('rejette un type inconnu avec le code TYPE_INCONNU', () => {
    const journal = creerJournal();

    assert.throws(
      () => journal.ajouter({ type: 'inconnu', documentId: 'DOC-1', acteur: 'Alice' }),
      (erreur) => erreur instanceof ErreurParafo && erreur.code === 'TYPE_INCONNU',
    );
  });

  it('rejette un document manquant avec le code DOCUMENT_MANQUANT', () => {
    const journal = creerJournal();

    assert.throws(
      () => journal.ajouter({ type: 'depot', documentId: '  ', acteur: 'Alice' }),
      (erreur) => erreur instanceof ErreurParafo && erreur.code === 'DOCUMENT_MANQUANT',
    );
  });

  it('rejette un acteur manquant avec le code ACTEUR_MANQUANT', () => {
    const journal = creerJournal();

    assert.throws(
      () => journal.ajouter({ type: 'depot', documentId: 'DOC-1', acteur: '' }),
      (erreur) => erreur instanceof ErreurParafo && erreur.code === 'ACTEUR_MANQUANT',
    );
  });

  it('ne renvoie que les entrées du document demandé', () => {
    const journal = creerJournal();
    journal.ajouter({ type: 'depot', documentId: 'DOC-1', acteur: 'Alice' });
    journal.ajouter({ type: 'depot', documentId: 'DOC-2', acteur: 'Bob' });

    assert.deepEqual(journal.parDocument('DOC-1').map((entree) => entree.documentId), ['DOC-1']);
  });
});

describe('verifierChaine', () => {
  it('valide une chaîne vide', () => {
    assert.deepEqual(verifierChaine([]), { valide: true, indexCorrompu: null });
  });

  it('détecte une entrée finale dont le contenu a été altéré', () => {
    const journal = creerJournal();
    journal.ajouter({ type: 'depot', documentId: 'DOC-1', acteur: 'Alice' });
    journal.ajouter({ type: 'envoi', documentId: 'DOC-1', acteur: 'Alice' });
    const entrees = journal.lister();
    entrees[1] = { ...entrees[1], details: { altere: true } };

    assert.deepEqual(verifierChaine(entrees), { valide: false, indexCorrompu: 1 });
  });

  it('détecte un lien brisé même si l’empreinte de l’entrée a été recalculée', () => {
    const journal = creerJournal();
    journal.ajouter({ type: 'depot', documentId: 'DOC-1', acteur: 'Alice' });
    journal.ajouter({ type: 'envoi', documentId: 'DOC-1', acteur: 'Alice' });
    const entrees = journal.lister();
    entrees[1] = { ...entrees[1], precedente: 'f'.repeat(64) };
    entrees[1].empreinte = calculerEmpreinte(entrees[1]);

    assert.deepEqual(verifierChaine(entrees), { valide: false, indexCorrompu: 1 });
  });
});

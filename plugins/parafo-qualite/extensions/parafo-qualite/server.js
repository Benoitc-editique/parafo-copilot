import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { reviewDocument } from './review.js';
import { renderDashboard } from './dashboard.js';
import { CanvasError } from '@github/copilot-sdk/extension';

const instances = new Map();
const LIMITE_CORPS = 16 * 1024;

function repondreJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

function jetonValide(recu, attendu) {
  if (typeof recu !== 'string') {
    return false;
  }
  const bufferRecu = Buffer.from(recu);
  const bufferAttendu = Buffer.from(attendu);
  return bufferRecu.length === bufferAttendu.length && timingSafeEqual(bufferRecu, bufferAttendu);
}

async function lireCorps(request) {
  const morceaux = [];
  let taille = 0;
  for await (const morceau of request) {
    taille += morceau.length;
    if (taille > LIMITE_CORPS) {
      return undefined;
    }
    morceaux.push(morceau);
  }
  try {
    return JSON.parse(Buffer.concat(morceaux).toString('utf8'));
  } catch {
    return undefined;
  }
}

function fermerServeur(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(new CanvasError('SERVEUR_FERMETURE_ECHOUEE', 'Le serveur du tableau de bord ne s’est pas fermé correctement.'));
        return;
      }
      resolve();
    });
  });
}

export async function ouvrirTableau(instanceId, annuaire) {
  if (typeof instanceId !== 'string' || instanceId.length === 0 || instanceId.length > 128) {
    throw new CanvasError('INSTANCE_INVALIDE', 'L’identifiant du tableau de bord est invalide.');
  }
  const existante = instances.get(instanceId);
  if (existante) {
    return existante.url;
  }

  const jeton = randomBytes(32).toString('hex');
  const etat = { url: undefined, server: undefined, erreur: undefined };
  const server = createServer(async (request, response) => {
    const adresse = request.socket.remoteAddress;
    if (adresse !== '127.0.0.1' && adresse !== '::ffff:127.0.0.1') {
      repondreJson(response, 403, { error: 'Accès refusé.' });
      return;
    }

    const address = server.address();
    const port = address && typeof address !== 'string' ? address.port : undefined;
    const origin = `http://127.0.0.1:${port}`;
    if (request.headers.host !== `127.0.0.1:${port}`) {
      repondreJson(response, 403, { error: 'Hôte refusé.' });
      return;
    }

    if (request.method === 'GET' && request.url === '/') {
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${jeton}'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'`,
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(renderDashboard(jeton));
      return;
    }

    if (request.method === 'POST' && request.url === '/review') {
      if (request.headers.origin !== origin || !jetonValide(request.headers['x-parafo-token'], jeton)) {
        repondreJson(response, 403, { error: 'La session du tableau de bord a expiré.' });
        return;
      }
      if (!String(request.headers['content-type'] ?? '').toLowerCase().startsWith('application/json')) {
        repondreJson(response, 415, { error: 'Le format de requête doit être JSON.' });
        return;
      }
      const input = await lireCorps(request);
      if (!input || typeof input !== 'object' || Array.isArray(input)) {
        repondreJson(response, 400, { error: 'Les informations du document sont invalides ou trop volumineuses.' });
        return;
      }
      repondreJson(response, 200, reviewDocument(input, annuaire));
      return;
    }

    repondreJson(response, 404, { error: 'Route introuvable.' });
  });
  etat.server = server;
  server.on('error', (error) => {
    etat.erreur = error;
  });
  instances.set(instanceId, etat);

  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => {
        server.removeListener('error', reject);
        const address = server.address();
        if (!address || typeof address === 'string') {
          reject(new CanvasError('SERVEUR_ADRESSE_INVALIDE', 'Le serveur du tableau de bord n’a pas obtenu d’adresse locale.'));
          return;
        }
        resolve();
      });
    });
  } catch {
    instances.delete(instanceId);
    throw new CanvasError('SERVEUR_INDISPONIBLE', 'Impossible de démarrer le tableau de bord local.');
  }

  if (etat.erreur) {
    instances.delete(instanceId);
    throw new CanvasError('SERVEUR_INDISPONIBLE', 'Le serveur du tableau de bord a rencontré une erreur au démarrage.');
  }
  const address = server.address();
  etat.url = `http://127.0.0.1:${address.port}/`;
  return etat.url;
}

export async function fermerTableau(instanceId) {
  const etat = instances.get(instanceId);
  if (!etat) {
    return;
  }
  instances.delete(instanceId);
  if (etat.server.listening) {
    await fermerServeur(etat.server);
  }
}

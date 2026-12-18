/* DG Imprimerie · Application de gestion
   Une seule page : Firebase (connexion + base de données) + interface. */
(function () {
'use strict';

/* ============ Firebase ============ */
firebase.initializeApp(window.FIREBASE_CONFIG);
const auth = firebase.auth();
const db = firebase.firestore();
db.enablePersistence({ synchronizeTabs: true }).catch(function () {});
const FV = firebase.firestore.FieldValue;
const TS = firebase.firestore.Timestamp;

/* ============ Outils ============ */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const fcfa = n => Math.round(Number(n) || 0).toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' F';
const toDate = v => !v ? null : (v.toDate ? v.toDate() : new Date(v));
const dfmt = d => d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const dcourt = d => d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) : '—';
const dhfmt = d => d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '—';
const isoJour = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
const debutJour = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const debutMois = d => new Date(d.getFullYear(), d.getMonth(), 1);
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const initiales = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase();
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const now = () => FV.serverTimestamp();

/* ============ Icônes ============ */
const P = {
  accueil: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
  commandes: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 12h7M9 16h7"/>',
  clients: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',
  catalogue: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  stock: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  caisse: '<rect x="2.5" y="6" width="19" height="13" rx="2"/><path d="M2.5 10h19"/><path d="M16 15h2"/>',
  rapports: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  equipe: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c.9-4 3.6-6 7-6s6.1 2 7 6"/>',
  reglages: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  sortie: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  imprimer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  message: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.4 8.4 0 1 1 21 11.5z"/>',
  modifier: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  supprimer: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>',
  argent: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  alerte: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  plusmenu: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  telecharger: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  entree: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  sortieStock: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  installer: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  fleche: '<path d="m9 18 6-6-6-6"/>'
};
const I = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';

/* ============ Logo ============ */
const LAMES = '<path transform="rotate(-56 627 820)" fill="url(#__G__)" d="M612,615 Q597,540 539,372 L627,260 L715,372 Q657,540 642,615 Z"/><path transform="rotate(56 627 820)" fill="url(#__G__)" d="M612,615 Q597,540 539,372 L627,260 L715,372 Q657,540 642,615 Z"/><path transform="rotate(-28 627 820)" fill="url(#__G__)" d="M612,615 Q597,470 539,302 L627,190 L715,302 Q657,470 642,615 Z"/><path transform="rotate(28 627 820)" fill="url(#__G__)" d="M612,615 Q597,470 539,302 L627,190 L715,302 Q657,470 642,615 Z"/><path transform="rotate(0 627 820)" fill="url(#__G__)" d="M612,615 Q597,395 539,227 L627,115 L715,227 Q657,395 642,615 Z"/>';
const ETOILE = '166.0,842.0 173.4,861.8 194.5,862.7 178.0,875.9 183.6,896.3 166.0,884.6 148.4,896.3 154.0,875.9 137.5,862.7 158.6,861.8';
let nGrad = 0;
function eventail() {
  const id = 'dgl' + (++nGrad);
  return { defs: '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD60A"/><stop offset=".62" stop-color="#FF9A0A"/><stop offset="1" stop-color="#FF7A00"/></linearGradient></defs>', g: LAMES.replace(/__G__/g, id) };
}
const DG_TXT = '<text x="627" y="868" text-anchor="middle" font-family="Archivo Black, sans-serif" font-size="196" fill="#F7A21B" letter-spacing="-4">DG</text>';
function logoSVG(fondNoir) {
  const t = fondNoir ? '#FFFFFF' : '#111111', ab = fondNoir ? '#F5A623' : '#A35F00', e = eventail();
  return '<svg viewBox="100 100 1054 1104" role="img" aria-label="DG Imprimerie Abidjan">' + e.defs + e.g + DG_TXT +
    '<polygon fill="#F5A623" points="' + ETOILE + '"/>' +
    '<text x="627" y="1018" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="152" fill="' + t + '" textLength="972" lengthAdjust="spacingAndGlyphs">IMPRIMERIE</text>' +
    '<rect x="136" y="1074" width="168" height="8" rx="4" fill="#F5A623"/><rect x="950" y="1074" width="168" height="8" rx="4" fill="#F5A623"/>' +
    '<text x="627" y="1100" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="62" fill="' + ab + '" textLength="580" lengthAdjust="spacing">ABIDJAN</text>' +
    '<g transform="translate(627 1150)"><path d="M-170,0 h76 l-10,20 h-76z" fill="#1EA0E6"/><path d="M-82,0 h76 l-10,20 h-76z" fill="#E5007E"/><path d="M6,0 h76 l-10,20 h-76z" fill="#FFD400"/><path d="M94,0 h76 l-10,20 h-76z" fill="' + t + '"/></g></svg>';
}
function marqueSVG() {
  const e = eventail();
  return '<svg class="marque" viewBox="0 0 720 150" role="img" aria-label="DG Imprimerie">' + e.defs +
    '<g transform="translate(-20 -15) scale(.18)">' + e.g + DG_TXT + '</g>' +
    '<text x="198" y="108" font-family="Archivo, sans-serif" font-weight="800" font-size="62" fill="#fff" letter-spacing="3">IMPRIMERIE</text></svg>';
}

/* ============ État ============ */
const COLL = ['clients', 'produits', 'commandes', 'paiements', 'stock', 'mouvements', 'depenses', 'clotures', 'users'];
const S = {
  user: null, profil: null, unsub: [], params: {},
  data: { clients: [], produits: [], commandes: [], paiements: [], stock: [], mouvements: [], depenses: [], clotures: [], users: [] },
  route: 'tableau', f: { cmdFiltre: 'encours', cmdQ: '', cliQ: '', catQ: '', stockQ: '', caisseP: 'mois', caisseT: 'entrees', rapMois: isoJour(new Date()).slice(0, 7) },
  installPrompt: null
};
const ROLES = { admin: 'Administrateur', caissier: 'Caissier / Accueil', operateur: 'Opérateur atelier' };
const ETAPES = ['reçue', 'maquette', 'BAT validé', 'impression', 'finition', 'prête', 'livrée'];
const BADGE_STATUT = { 'reçue': 'b-gris', maquette: 'b-violet', 'BAT validé': 'b-bleu', impression: 'b-orange', finition: 'b-orange', 'prête': 'b-vert', 'livrée': 'b-noir', 'annulée': 'b-rouge', 'en attente': 'b-gris', 'accepté': 'b-vert', 'refusé': 'b-rouge' };
const MODES = ['Espèces', 'Wave', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Virement', 'Chèque'];
const CAT_DEP = ['Papier & consommables', 'Encre & toner', 'Électricité', 'Loyer', 'Salaires', 'Transport', 'Maintenance', 'Internet & téléphone', 'Autre'];
const NAV = [
  { id: 'tableau', lib: 'Tableau de bord', ic: 'accueil', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'commandes', lib: 'Commandes & devis', ic: 'commandes', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'clients', lib: 'Clients', ic: 'clients', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'catalogue', lib: 'Catalogue & tarifs', ic: 'catalogue', roles: ['admin', 'caissier'] },
  { id: 'stock', lib: 'Stock', ic: 'stock', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'caisse', lib: 'Caisse & dépenses', ic: 'caisse', roles: ['admin', 'caissier'] },
  { id: 'rapports', lib: 'Rapports', ic: 'rapports', roles: ['admin'] },
  { id: 'equipe', lib: 'Équipe', ic: 'equipe', roles: ['admin'] },
  { id: 'parametres', lib: 'Paramètres', ic: 'reglages', roles: ['admin', 'caissier', 'operateur'] }
];
const role = () => (S.profil && S.profil.role) || 'operateur';
const estAdmin = () => role() === 'admin';
const peut = id => { const n = NAV.find(x => x.id === id); return !n || n.roles.indexOf(role()) >= 0; };
const ent = () => Object.assign({ nom: 'DG Imprimerie', adresse: 'Abidjan, Côte d\'Ivoire', tel: '', email: '', rccm: '', pied: 'Merci pour votre confiance !' }, S.params);

/* ============ Interface : toasts & fenêtres ============ */
function toast(msg, err) {
  const r = $('#toast-root'); r.innerHTML = '<div class="toast' + (err ? ' err' : '') + '" role="status">' + esc(msg) + '</div>';
  clearTimeout(toast.t); toast.t = setTimeout(() => { r.innerHTML = ''; }, err ? 5000 : 2600);
}
const pile = [];
function modal(o) {
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = '<div class="modal' + (o.large ? ' large' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.titre) + '">' +
    '<div class="modal-tete"><h2>' + esc(o.titre) + '</h2><button class="btn-icone" data-ferme aria-label="Fermer">' + I('x') + '</button></div>' +
    '<div class="modal-corps">' + o.corps + '</div>' + (o.pied ? '<div class="modal-pied">' + o.pied + '</div>' : '') + '</div>';
  const fermer = () => { el.remove(); const i = pile.indexOf(fermer); if (i >= 0) pile.splice(i, 1); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-ferme]')) fermer(); });
  $('#modal-root').appendChild(el); pile.push(fermer);
  const premier = el.querySelector('input:not([type=hidden]),select,textarea');
  if (premier && window.innerWidth > 900) setTimeout(() => premier.focus(), 50);
  if (o.ouvert) o.ouvert(el, fermer);
  return fermer;
}
const fermerTout = () => { while (pile.length) pile[pile.length - 1](); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pile.length) pile[pile.length - 1](); });
function confirmer(msg, lib, danger) {
  return new Promise(res => {
    let ok = false;
    modal({
      titre: 'Confirmation', corps: '<p style="margin:0;line-height:1.5">' + esc(msg) + '</p>',
      pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn ' + (danger ? 'btn-danger' : 'btn-orange') + '" data-oui>' + esc(lib || 'Confirmer') + '</button>',
      ouvert: (el, f) => {
        el.querySelector('[data-oui]').onclick = () => { ok = true; f(); res(true); };
        const obs = new MutationObserver(() => { if (!el.isConnected) { obs.disconnect(); if (!ok) res(false); } });
        obs.observe($('#modal-root'), { childList: true });
      }
    });
  });
}
function ecrire(promesse, msg) {
  if (msg) toast(msg);
  return promesse.catch(err => { console.error(err); toast(err && err.code === 'permission-denied' ? 'Action non autorisée pour votre compte.' : 'Erreur : ' + (err.message || err), true); });
}
const v = (el, n) => { const x = el.querySelector('[name="' + n + '"]'); return x ? x.value.trim() : ''; };
const champ = (lib, html) => '<div class="champ"><label>' + esc(lib) + '</label>' + html + '</div>';
const input = (n, val, attrs) => '<input name="' + n + '" value="' + esc(val == null ? '' : val) + '" ' + (attrs || '') + '>';
const select = (n, opts, val) => '<select name="' + n + '">' + opts.map(o => { const k = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o; return '<option value="' + esc(k) + '"' + (String(k) === String(val) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>';
const vide = (ic, titre, txt, bouton) => '<div class="vide">' + I(ic) + '<h3>' + esc(titre) + '</h3><p style="margin:0 0 16px">' + esc(txt) + '</p>' + (bouton || '') + '</div>';
const badge = (t, c) => '<span class="badge ' + (c || BADGE_STATUT[t] || 'b-gris') + '">' + esc(t) + '</span>';

/* ============ Calculs ============ */
const totalLignes = l => (l || []).reduce((s, x) => s + num(x.qte) * num(x.pu), 0);
const reste = c => Math.max(0, num(c.total) - num(c.paye));
function etatPaiement(c) {
  if (c.type === 'devis') return '';
  if (num(c.total) <= 0) return badge('—', 'b-gris');
  if (num(c.paye) >= num(c.total)) return badge('Soldé', 'b-vert');
  if (num(c.paye) > 0) return badge('Acompte', 'b-orange');
  return badge('Non payé', 'b-rouge');
}
const enCours = c => c.type === 'commande' && c.statut !== 'livrée' && c.statut !== 'annulée';
const actives = () => S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée');
const client = id => S.data.clients.find(c => c.id === id);
function telWa(t) { let d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (d.length === 10) d = '225' + d; if (d.indexOf('00') === 0) d = d.slice(2); return d; }

async function prochainNumero(type) {
  const an = new Date().getFullYear(), cle = type + '_' + an, pre = type === 'devis' ? 'DV' : 'CMD';
  const ref = db.collection('compteurs').doc('global');
  const tx = db.runTransaction(async t => { const d = await t.get(ref); const n = ((d.exists && d.data()[cle]) || 0) + 1; t.set(ref, { [cle]: n }, { merge: true }); return n; });
  const delai = new Promise(r => setTimeout(() => r(null), 5000));
  const n = await Promise.race([tx.catch(() => null), delai]);
  return n ? pre + '-' + an + '-' + String(n).padStart(4, '0') : pre + '-' + an + '-H' + String(Date.now()).slice(-5);
}

/* ============ Connexion ============ */
function ecranConnexion(mode) {
  const setup = mode === 'setup';
  $('#app').innerHTML = '<div class="login"><div class="login-brand">' + logoSVG(true) +
    '<p>Gestion des commandes, devis, clients, caisse et stock de l\'imprimerie, sur PC et téléphone.</p></div>' +
    '<div class="login-form-wrap"><form class="login-card" id="f-login" autocomplete="on">' +
    (setup
      ? '<h1>Première configuration</h1><p class="sous">Créez le compte administrateur (le gérant). Il pourra ensuite ajouter les employés.</p>' +
        champ('Votre nom complet', input('nom', '', 'required autocomplete="name"')) +
        champ('Adresse e-mail', input('email', '', 'type="email" required autocomplete="email"')) +
        champ('Mot de passe (8 caractères minimum)', input('mdp', '', 'type="password" required minlength="8" autocomplete="new-password"')) +
        champ('Confirmer le mot de passe', input('mdp2', '', 'type="password" required minlength="8" autocomplete="new-password"'))
      : '<h1>Connexion</h1><p class="sous">Bienvenue chez DG Imprimerie.</p>' +
        champ('Adresse e-mail', input('email', '', 'type="email" required autocomplete="username"')) +
        champ('Mot de passe', input('mdp', '', 'type="password" required autocomplete="current-password"'))) +
    '<div id="login-err"></div><button class="btn btn-orange btn-bloc" type="submit">' + (setup ? 'Créer le compte administrateur' : 'Se connecter') + '</button>' +
    (setup ? '' : '<p style="text-align:center;margin:16px 0 0"><a href="#" id="oubli">Mot de passe oublié ?</a></p>') +
    '</form></div></div>';
  const f = $('#f-login'), errEl = $('#login-err');
  const erreur = m => { errEl.innerHTML = '<div class="erreur">' + esc(m) + '</div>'; };
  f.onsubmit = async e => {
    e.preventDefault(); errEl.innerHTML = '';
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      if (setup) {
        if (v(f, 'mdp') !== v(f, 'mdp2')) { btn.disabled = false; return erreur('Les deux mots de passe ne sont pas identiques.'); }
        S.enSetup = true;
        const cred = await auth.createUserWithEmailAndPassword(v(f, 'email'), v(f, 'mdp'));
        const b = db.batch();
        b.set(db.collection('users').doc(cred.user.uid), { nom: v(f, 'nom'), email: v(f, 'email'), role: 'admin', actif: true, createdAt: now() });
        b.set(db.collection('meta').doc('setup'), { fait: true, par: cred.user.uid, at: now() });
        await b.commit();
        S.enSetup = false;
        demarrer(cred.user);
      } else {
        await auth.signInWithEmailAndPassword(v(f, 'email'), v(f, 'mdp'));
      }
    } catch (err) {
      btn.disabled = false;
      if (S.enSetup) { S.enSetup = false; if (auth.currentUser) { try { await auth.currentUser.delete(); } catch (e2) { auth.signOut(); } } }
      const c = err.code || '';
      erreur(c.indexOf('wrong-password') >= 0 || c.indexOf('invalid-credential') >= 0 || c.indexOf('user-not-found') >= 0 ? 'E-mail ou mot de passe incorrect.'
        : c.indexOf('email-already') >= 0 ? 'Cette adresse e-mail est déjà utilisée.'
        : c.indexOf('weak-password') >= 0 ? 'Mot de passe trop faible (8 caractères minimum).'
        : c.indexOf('network') >= 0 ? 'Pas de connexion internet.' : 'Erreur : ' + (err.message || c));
    }
  };
  const oubli = $('#oubli');
  if (oubli) oubli.onclick = async e => {
    e.preventDefault(); const mail = v(f, 'email');
    if (!mail) return erreur('Tapez d\'abord votre adresse e-mail, puis appuyez sur « Mot de passe oublié ».');
    try { await auth.sendPasswordResetEmail(mail); errEl.innerHTML = '<div class="info">Un e-mail de réinitialisation a été envoyé à ' + esc(mail) + '.</div>'; }
    catch (err) { erreur('Impossible d\'envoyer l\'e-mail : vérifiez l\'adresse.'); }
  };
}
function ecranBloque() {
  $('#app').innerHTML = '<div class="login"><div class="login-brand">' + logoSVG(true) + '</div><div class="login-form-wrap"><div class="login-card"><h1>Accès suspendu</h1><p class="sous">Ce compte n\'est pas (ou plus) autorisé. Contactez l\'administrateur de DG Imprimerie.</p><button class="btn btn-noir btn-bloc" id="b-out">Se déconnecter</button></div></div></div>';
  $('#b-out').onclick = () => auth.signOut();
}

auth.onAuthStateChanged(async u => {
  if (S.enSetup) return;
  S.unsub.forEach(f => f()); S.unsub = [];
  if (!u) {
    S.user = null; S.profil = null;
    let setupFait = true;
    try { const d = await db.collection('meta').doc('setup').get(); setupFait = d.exists; } catch (e) { setupFait = true; }
    ecranConnexion(setupFait ? 'login' : 'setup');
    return;
  }
  demarrer(u);
});

async function demarrer(u) {
  if (S.user && S.user.uid === u.uid && S.profil) return;
  S.user = u;
  try {
    const d = await db.collection('users').doc(u.uid).get();
    if (!d.exists || d.data().actif !== true) { S.profil = null; return ecranBloque(); }
    S.profil = Object.assign({ id: d.id }, d.data());
  } catch (e) { return ecranBloque(); }
  ecouter();
  coque();
  allerA(location.hash.replace('#/', '') || 'tableau');
}

function ecouter() {
  let attente = null;
  const rafraichir = () => { clearTimeout(attente); attente = setTimeout(page, 60); };
  const opts = { serverTimestamps: 'estimate' };
  COLL.forEach(c => {
    if (c === 'users' && !estAdmin()) return;
    let q = db.collection(c);
    if (c === 'clotures' && role() === 'operateur') return;
    if (['commandes', 'paiements', 'mouvements', 'depenses', 'clotures'].indexOf(c) >= 0) q = q.orderBy('createdAt', 'desc').limit(3000);
    S.unsub.push(q.onSnapshot(snap => {
      S.data[c] = snap.docs.map(d => Object.assign({ id: d.id }, d.data(opts)));
      rafraichir();
    }, err => console.warn(c, err)));
  });
  S.unsub.push(db.collection('parametres').doc('entreprise').onSnapshot(d => { S.params = d.exists ? d.data() : {}; }, () => {}));
  S.unsub.push(db.collection('users').doc(S.user.uid).onSnapshot(d => {
    if (!d.exists || d.data().actif !== true) { auth.signOut(); return; }
    S.profil = Object.assign({ id: d.id }, d.data());
  }, () => {}));
}

/* ============ Coque & navigation ============ */
function coque() {
  const items = NAV.filter(n => peut(n.id));
  const p = S.profil;
  $('#app').innerHTML = '<div class="shell"><aside class="sidebar"><div class="logo">' + logoSVG(true) + '</div><nav class="nav" aria-label="Menu principal">' +
    items.map(n => '<a href="#/' + n.id + '" data-nav="' + n.id + '">' + I(n.ic) + '<span>' + n.lib + '</span></a>').join('') +
    '</nav><div class="moi"><div class="avatar">' + esc(initiales(p.nom)) + '</div><div class="infos"><div class="nom">' + esc(p.nom) + '</div><div class="role">' + esc(ROLES[p.role] || '') + '</div></div>' +
    '<button class="btn-icone" data-act="deconnexion" aria-label="Se déconnecter" title="Se déconnecter">' + I('sortie') + '</button></div></aside>' +
    '<div class="main"><header class="topbar">' + marqueSVG() + '<button class="btn-icone" data-act="deconnexion" aria-label="Se déconnecter">' + I('sortie') + '</button></header>' +
    '<main class="contenu" id="contenu"></main></div>' +
    '<nav class="bottomnav" aria-label="Menu mobile">' +
    ['tableau', 'commandes', 'clients', peut('caisse') ? 'caisse' : 'stock'].map(id => { const n = NAV.find(x => x.id === id); return '<a href="#/' + id + '" data-nav="' + id + '">' + I(n.ic) + '<span>' + ({ tableau: 'Accueil', commandes: 'Commandes', clients: 'Clients', caisse: 'Caisse', stock: 'Stock' })[id] + '</span></a>'; }).join('') +
    '<a href="#/plus" data-nav="plus">' + I('plusmenu') + '<span>Plus</span></a></nav></div>';
}
function allerA(r) {
  if (!S.profil) return;
  if (!peut(r) || (!PAGES[r])) r = 'tableau';
  S.route = r;
  if (location.hash !== '#/' + r) history.replaceState(null, '', '#/' + r);
  const enBas = !!$('.bottomnav [data-nav="' + r + '"]');
  $$('.nav [data-nav]').forEach(a => a.classList.toggle('actif', a.dataset.nav === r));
  $$('.bottomnav [data-nav]').forEach(a => a.classList.toggle('actif', a.dataset.nav === r || (!enBas && a.dataset.nav === 'plus')));
  page(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => allerA(location.hash.replace('#/', '') || 'tableau'));
function page() { const c = $('#contenu'); if (!c || !PAGES[S.route]) return; c.innerHTML = PAGES[S.route](); if (POST[S.route]) POST[S.route](c); }
const entete = (titre, sous, actions) => '<div class="entete"><div><h1>' + esc(titre) + '</h1>' + (sous ? '<div class="sous">' + sous + '</div>' : '') + '</div><div class="actions">' + (actions || '') + '</div></div>';
const btn = (lib, act, cls, ic, extra) => '<button class="btn ' + (cls || 'btn-clair') + '" data-act="' + act + '"' + (extra || '') + '>' + (ic ? I(ic) : '') + esc(lib) + '</button>';
const stat = (lib, val, det, ic, couleur) => '<div class="carte stat"><div class="lib"><i style="background:' + couleur[0] + ';color:' + couleur[1] + '">' + I(ic) + '</i>' + esc(lib) + '</div><div class="val">' + val + '</div><div class="det">' + det + '</div></div>';

/* ============ Pages ============ */
const PAGES = {}, POST = {};

PAGES.tableau = function () {
  const auj = debutJour(new Date()), mois = debutMois(new Date());
  const pay = S.data.paiements;
  const jour = pay.filter(p => toDate(p.date) >= auj).reduce((s, p) => s + num(p.montant), 0);
  const moisT = pay.filter(p => toDate(p.date) >= mois).reduce((s, p) => s + num(p.montant), 0);
  const cours = S.data.commandes.filter(enCours);
  const impayes = actives().reduce((s, c) => s + reste(c), 0);
  const nbImp = actives().filter(c => reste(c) > 0).length;
  const alertes = S.data.stock.filter(a => num(a.quantite) <= num(a.seuil));
  const aLivrer = cours.slice().sort((a, b) => (a.dateLivraison || '9999').localeCompare(b.dateLivraison || '9999')).slice(0, 6);
  const h = new Date().getHours();
  const voirArgent = role() !== 'operateur';
  return entete((h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir') + ', ' + S.profil.nom.split(' ')[0], new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    btn('Nouveau devis', 'nouveau-devis', 'btn-clair', 'commandes') + btn('Nouvelle commande', 'nouvelle-commande', 'btn-orange', 'plus')) +
    '<div class="grille g4" style="margin-bottom:16px">' +
    (voirArgent ? stat('Encaissé aujourd\'hui', fcfa(jour), pay.filter(p => toDate(p.date) >= auj).length + ' paiement(s)', 'argent', ['#E5F5EC', '#176b3b']) +
      stat('Encaissé ce mois', fcfa(moisT), MOIS[new Date().getMonth()] + ' ' + new Date().getFullYear(), 'caisse', ['#FFF4E0', '#8a4f00']) : '') +
    stat('Commandes en cours', cours.length, cours.filter(c => c.statut === 'prête').length + ' prête(s) à livrer', 'commandes', ['#E8F0FC', '#164f96']) +
    (voirArgent ? stat('Reste à encaisser', fcfa(impayes), nbImp + ' commande(s) non soldée(s)', 'alerte', ['#FDECEC', '#a11f1f'])
      : stat('Alertes stock', alertes.length, 'article(s) sous le seuil', 'stock', ['#FDECEC', '#a11f1f'])) +
    '</div><div class="grille g-tableau">' +
    '<div class="carte"><div class="carte-pad" style="padding-bottom:6px;display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Travaux en cours</h2><a href="#/commandes">Tout voir</a></div>' +
    (aLivrer.length ? '<div class="tableau-wrap"><table class="tab"><tbody>' + aLivrer.map(c => {
      const d = c.dateLivraison ? new Date(c.dateLivraison + 'T00:00') : null, retard = d && d < auj;
      return '<tr class="clic" data-act="voir-commande" data-id="' + c.id + '"><td><div class="fort">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></td>' +
        '<td>' + badge(c.statut) + '</td><td class="num"><div class="' + (retard ? 'fort' : '') + '" style="' + (retard ? 'color:var(--rouge)' : '') + '">' + (d ? dcourt(d) : '—') + '</div><div class="muet">livraison</div></td></tr>';
    }).join('') + '</tbody></table></div>' : vide('ok', 'Aucun travail en cours', 'Les nouvelles commandes apparaîtront ici.')) + '</div>' +
    '<div class="carte carte-pad"><h2>Alertes stock</h2>' + (alertes.length ? alertes.slice(0, 6).map(a =>
      '<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #F0EDE8"><div><div class="fort">' + esc(a.nom) + '</div><div class="muet">Seuil : ' + num(a.seuil) + ' ' + esc(a.unite || '') + '</div></div>' + badge(num(a.quantite) + ' ' + (a.unite || ''), 'b-rouge') + '</div>').join('') + '<p style="margin:12px 0 0"><a href="#/stock">Gérer le stock</a></p>'
      : '<p class="muet" style="margin:0">Tout le stock est au-dessus des seuils.</p>') + '</div></div>';
};
const resumeLignes = c => (c.lignes || []).map(l => l.designation).filter(Boolean).join(', ').slice(0, 60) || '—';

/* ----- Commandes ----- */
const FILTRES_CMD = [{ k: 'encours', l: 'En cours' }, { k: 'devis', l: 'Devis' }, { k: 'pretes', l: 'Prêtes' }, { k: 'impayees', l: 'Impayées' }, { k: 'livrees', l: 'Livrées' }, { k: 'annulees', l: 'Annulées' }, { k: 'toutes', l: 'Toutes' }];
function filtrerCommandes() {
  const f = S.f.cmdFiltre, q = norm(S.f.cmdQ);
  return S.data.commandes.filter(c => {
    if (f === 'encours' && !enCours(c)) return false;
    if (f === 'devis' && c.type !== 'devis') return false;
    if (f === 'pretes' && !(c.type === 'commande' && c.statut === 'prête')) return false;
    if (f === 'impayees' && !(c.type === 'commande' && c.statut !== 'annulée' && reste(c) > 0)) return false;
    if (f === 'livrees' && !(c.type === 'commande' && c.statut === 'livrée')) return false;
    if (f === 'annulees' && c.statut !== 'annulée') return false;
    if (q && norm([c.numero, c.clientNom, c.clientTel, resumeLignes(c)].join(' ')).indexOf(q) < 0) return false;
    return true;
  });
}
PAGES.commandes = function () {
  return entete('Commandes & devis', S.data.commandes.filter(enCours).length + ' commande(s) en cours',
    btn('Nouveau devis', 'nouveau-devis', 'btn-clair', 'commandes') + btn('Nouvelle commande', 'nouvelle-commande', 'btn-orange', 'plus')) +
    '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-cmd" type="search" placeholder="Rechercher : n°, client, travail…" value="' + esc(S.f.cmdQ) + '" aria-label="Rechercher"></label></div>' +
    '<div class="puces" style="margin-bottom:14px">' + FILTRES_CMD.map(x => '<button class="puce' + (S.f.cmdFiltre === x.k ? ' actif' : '') + '" data-act="filtre-cmd" data-k="' + x.k + '">' + x.l + '</button>').join('') + '</div>' +
    '<div id="liste-cmd">' + listeCommandes() + '</div>';
};
function listeCommandes() {
  const l = filtrerCommandes(), argent = role() !== 'operateur';
  if (!l.length) return '<div class="carte">' + vide('commandes', 'Aucune commande ici', 'Créez une commande ou changez de filtre.', btn('Nouvelle commande', 'nouvelle-commande', 'btn-orange', 'plus')) + '</div>';
  return '<div class="carte tableau-wrap adaptable"><table class="tab"><thead><tr><th>N°</th><th>Client</th><th>Travail</th><th>Statut</th><th>Livraison</th>' + (argent ? '<th class="num">Total</th><th class="num">Reste</th><th>Paiement</th>' : '') + '</tr></thead><tbody>' +
    l.map(c => '<tr class="clic" data-act="voir-commande" data-id="' + c.id + '"><td class="fort">' + esc(c.numero) + '<div class="muet">' + dcourt(toDate(c.createdAt)) + '</div></td><td>' + esc(c.clientNom) + '</td><td class="muet" style="max-width:240px">' + esc(resumeLignes(c)) + '</td><td>' + badge(c.type === 'devis' ? 'Devis · ' + (c.statut || 'en attente') : c.statut, c.type === 'devis' ? 'b-violet' : null) + '</td>' +
      '<td>' + (c.dateLivraison ? dcourt(new Date(c.dateLivraison + 'T00:00')) : '—') + '</td>' + (argent ? '<td class="num fort">' + fcfa(c.total) + '</td><td class="num">' + (c.type === 'devis' ? '—' : fcfa(reste(c))) + '</td><td>' + etatPaiement(c) + '</td>' : '') + '</tr>').join('') +
    '</tbody></table></div><div class="liste-mobile">' + l.map(c => '<button class="item" data-act="voir-commande" data-id="' + c.id + '"><div class="haut"><div><div class="titre">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></div>' + (argent ? '<div class="fort num">' + fcfa(c.total) + '</div>' : '') + '</div>' +
      '<div class="bas"><span>' + badge(c.type === 'devis' ? 'Devis' : c.statut, c.type === 'devis' ? 'b-violet' : null) + ' ' + (argent ? etatPaiement(c) : '') + '</span><span>' + (c.dateLivraison ? 'Livr. ' + dcourt(new Date(c.dateLivraison + 'T00:00')) : '') + '</span></div></button>').join('') + '</div>';
}
POST.commandes = c => { const q = $('#q-cmd', c); q.oninput = () => { S.f.cmdQ = q.value; $('#liste-cmd').innerHTML = listeCommandes(); }; };

function formCommande(existant, type, clientPre) {
  const c = existant || { type: type || 'commande', lignes: [{ designation: '', qte: 1, pu: 0 }], remise: 0, dateLivraison: '', notes: '', responsable: '' };
  const estDevis = c.type === 'devis';
  const tech = c.technique || {};
  const cli = clientPre || (c.clientId && client(c.clientId)) || null;
  const respOpts = [{ v: '', l: '— Non attribué —' }].concat((S.data.users.length ? S.data.users.filter(u => u.actif) : [S.profil]).map(u => ({ v: u.nom, l: u.nom })));
  const corps = '<form id="f-cmd">' +
    '<datalist id="dl-clients">' + S.data.clients.map(x => '<option value="' + esc(x.nom) + '">').join('') + '</datalist>' +
    '<datalist id="dl-produits">' + S.data.produits.filter(p => p.actif !== false).map(p => '<option value="' + esc(p.nom) + '">').join('') + '</datalist>' +
    '<div class="ligne-champs">' + champ('Client', input('clientNom', cli ? cli.nom : (c.clientNom || ''), 'list="dl-clients" required placeholder="Nom du client ou de l\'entreprise" autocomplete="off"')) +
    champ('Téléphone / WhatsApp', input('clientTel', cli ? (cli.tel || '') : (c.clientTel || ''), 'type="tel" inputmode="tel" placeholder="07 00 00 00 00"')) + '</div>' +
    '<div class="champ"><label>Travaux à réaliser</label><div class="lignes" id="lignes"></div><button type="button" class="btn btn-clair btn-petit" id="add-ligne">' + I('plus') + 'Ajouter une ligne</button></div>' +
    '<div class="ligne-champs">' + champ('Remise (F CFA)', input('remise', c.remise || '', 'inputmode="numeric" placeholder="0"')) +
    champ(estDevis ? 'Validité / délai proposé' : 'Date de livraison prévue', input('dateLivraison', c.dateLivraison || '', 'type="date"')) + '</div>' +
    '<div class="totaux" id="totaux"></div>' +
    (!existant && !estDevis ? '<div class="ligne-champs">' + champ('Acompte versé maintenant (F CFA)', input('acompte', '', 'inputmode="numeric" placeholder="0"')) + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</div>' : '') +
    '<div class="ligne-champs">' + (estDevis ? '' : champ('Responsable du travail', select('responsable', respOpts, c.responsable || ''))) + '</div>' +
    '<div class="champ" style="margin-bottom:6px"><label>Fiche technique (pour l\'atelier)</label></div>' +
    '<div class="ligne-champs">' + champ('Format', input('t_format', tech.format, 'list="dl-format" placeholder="Ex. : A5, 9 x 5,5 cm"')) + champ('Papier / support', input('t_papier', tech.papier, 'list="dl-papier" placeholder="Ex. : couché 135 g"')) + '</div>' +
    '<div class="ligne-champs">' + champ('Impression', select('t_impression', ['', 'Recto couleur', 'Recto-verso couleur', 'Recto noir & blanc', 'Recto-verso noir & blanc', 'Couleur + noir'], tech.impression || '')) + champ('Finitions', input('t_finitions', tech.finitions, 'list="dl-fin" placeholder="Ex. : pelliculage mat, coupe, agrafage"')) + '</div>' +
    '<datalist id="dl-format"><option value="A3"><option value="A4"><option value="A5"><option value="A6"><option value="9 x 5,5 cm"><option value="Format sur mesure"></datalist>' +
    '<datalist id="dl-papier"><option value="Papier 80 g"><option value="Couché 135 g"><option value="Couché 250 g"><option value="Carte 350 g"><option value="Bâche / vinyle"><option value="Autocollant"></datalist>' +
    '<datalist id="dl-fin"><option value="Pelliculage mat"><option value="Pelliculage brillant"><option value="Coupe"><option value="Agrafage"><option value="Reliure spirale"><option value="Plastification"><option value="Œillets"></datalist>' +
    champ('Notes (détails, couleurs, remarques du client…)', '<textarea name="notes" placeholder="Ex. : logo fourni par le client, couleurs du drapeau">' + esc(c.notes || '') + '</textarea>') + '</form>';
  modal({
    titre: existant ? 'Modifier ' + (c.numero || '') : estDevis ? 'Nouveau devis' : 'Nouvelle commande', large: true, corps,
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-save-cmd">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-cmd', el), zone = $('#lignes', el);
      let lignes = (c.lignes || []).map(l => Object.assign({}, l));
      if (!lignes.length) lignes.push({ designation: '', qte: 1, pu: 0 });
      const majTotaux = () => {
        const st = totalLignes(lignes), rem = num(v(f, 'remise'));
        $('#totaux', el).innerHTML = '<div>Sous-total : <b>' + fcfa(st) + '</b></div>' + (rem ? '<div>Remise : −' + fcfa(rem) + '</div>' : '') + '<div class="grand">Total : ' + fcfa(Math.max(0, st - rem)) + '</div>';
      };
      const dessiner = () => {
        zone.innerHTML = lignes.map((l, i) => '<div class="ligne" data-i="' + i + '"><div class="champ designation"><label>Désignation</label><input data-k="designation" list="dl-produits" value="' + esc(l.designation) + '" placeholder="Ex. : Cartes de visite" autocomplete="off"></div>' +
          '<div class="champ"><label>Qté</label><input data-k="qte" inputmode="decimal" value="' + esc(l.qte) + '"></div><div class="champ"><label>Prix unitaire</label><input data-k="pu" inputmode="decimal" value="' + esc(l.pu) + '"></div>' +
          '<button type="button" class="btn-icone" data-suppr="' + i + '" aria-label="Retirer la ligne" style="margin-bottom:2px">' + I('supprimer') + '</button></div>').join('');
        majTotaux();
      };
      zone.addEventListener('input', e => {
        const ln = e.target.closest('.ligne'); if (!ln) return; const i = +ln.dataset.i, k = e.target.dataset.k;
        lignes[i][k] = k === 'designation' ? e.target.value : e.target.value;
        if (k === 'designation') { const p = S.data.produits.find(p => norm(p.nom) === norm(e.target.value)); if (p && num(p.prix) > 0) { lignes[i].pu = p.prix; ln.querySelector('[data-k=pu]').value = p.prix; } }
        majTotaux();
      });
      zone.addEventListener('click', e => { const b = e.target.closest('[data-suppr]'); if (!b) return; lignes.splice(+b.dataset.suppr, 1); if (!lignes.length) lignes.push({ designation: '', qte: 1, pu: 0 }); dessiner(); });
      $('#add-ligne', el).onclick = () => { lignes.push({ designation: '', qte: 1, pu: 0 }); dessiner(); const ins = zone.querySelectorAll('[data-k=designation]'); ins[ins.length - 1].focus(); };
      f.querySelector('[name=remise]').oninput = majTotaux;
      f.querySelector('[name=clientNom]').addEventListener('change', e => { const x = S.data.clients.find(x => norm(x.nom) === norm(e.target.value)); if (x && x.tel) f.querySelector('[name=clientTel]').value = x.tel; });
      dessiner();
      $('#b-save-cmd', el).onclick = async () => {
        const nom = v(f, 'clientNom');
        const ls = lignes.filter(l => String(l.designation).trim()).map(l => ({ designation: String(l.designation).trim(), qte: num(l.qte) || 1, pu: num(l.pu) }));
        if (!nom) return toast('Indiquez le nom du client.', true);
        if (!ls.length) return toast('Ajoutez au moins un travail.', true);
        const b = $('#b-save-cmd', el); b.disabled = true;
        const batch = db.batch(), tel = v(f, 'clientTel');
        let cliObj = S.data.clients.find(x => norm(x.nom) === norm(nom)), clientId;
        if (cliObj) { clientId = cliObj.id; if (tel && tel !== cliObj.tel) batch.update(db.collection('clients').doc(clientId), { tel }); }
        else { const r = db.collection('clients').doc(); clientId = r.id; batch.set(r, { nom, tel, whatsapp: tel, entreprise: '', adresse: '', createdAt: now() }); }
        const rem = num(v(f, 'remise')), total = Math.max(0, totalLignes(ls) - rem);
        const donnees = { clientId, clientNom: nom, clientTel: tel, lignes: ls, remise: rem, total, dateLivraison: v(f, 'dateLivraison'), notes: v(f, 'notes'), technique: { format: v(f, 't_format'), papier: v(f, 't_papier'), impression: v(f, 't_impression'), finitions: v(f, 't_finitions') }, responsable: estDevis ? (c.responsable || '') : v(f, 'responsable'), updatedAt: now() };
        if (existant) {
          batch.update(db.collection('commandes').doc(existant.id), donnees);
          ecrire(batch.commit()); fermer(); toast('Modifications enregistrées'); return;
        }
        const numero = await prochainNumero(c.type);
        const ref = db.collection('commandes').doc();
        const acompte = estDevis ? 0 : num(v(f, 'acompte'));
        batch.set(ref, Object.assign(donnees, { numero, type: c.type, statut: estDevis ? 'en attente' : 'reçue', paye: acompte, historique: [{ statut: estDevis ? 'en attente' : 'reçue', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom }));
        if (acompte > 0) batch.set(db.collection('paiements').doc(), { commandeId: ref.id, numero, clientNom: nom, montant: acompte, mode: v(f, 'mode'), note: 'Acompte', date: TS.now(), par: S.profil.nom, createdAt: now() });
        ecrire(batch.commit()); fermer(); toast((estDevis ? 'Devis ' : 'Commande ') + numero + ' créé' + (estDevis ? '' : 'e'));
        setTimeout(() => detailCommande(ref.id), 250);
      };
    }
  });
}

function detailCommande(id) {
  const c = S.data.commandes.find(x => x.id === id);
  if (!c) return toast('Commande introuvable.', true);
  const devis = c.type === 'devis', argent = role() !== 'operateur';
  const pays = S.data.paiements.filter(p => p.commandeId === id);
  const idx = ETAPES.indexOf(c.statut);
  const corps = '<div class="detail-grille"><div><span>Client</span><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<div class="muet">' + esc(c.clientTel) + '</div>' : '') + '</div>' +
    '<div><span>Statut</span>' + badge(devis ? 'Devis · ' + c.statut : c.statut, devis ? 'b-violet' : null) + ' ' + (argent ? etatPaiement(c) : '') + '</div>' +
    '<div><span>Créé le</span>' + dhfmt(toDate(c.createdAt)) + (c.createdBy ? ' <span class="muet" style="display:inline">par ' + esc(c.createdBy) + '</span>' : '') + '</div>' +
    '<div><span>' + (devis ? 'Validité' : 'Livraison prévue') + '</span>' + (c.dateLivraison ? dfmt(new Date(c.dateLivraison + 'T00:00')) : '—') + '</div>' +
    (!devis ? '<div><span>Responsable</span>' + esc(c.responsable || '—') + '</div>' : '') + (c.devisNumero ? '<div><span>Issu du devis</span>' + esc(c.devisNumero) + '</div>' : '') + '</div>' +
    (!devis && c.statut !== 'annulée' ? '<div class="champ" style="margin:0"><label>Avancement (appuyez sur une étape)</label></div><div class="etapes">' + ETAPES.map((e, i) => '<button class="etape' + (i < idx ? ' faite' : i === idx ? ' courante' : '') + '" data-etape="' + esc(e) + '">' + esc(e) + '</button>').join('') + '</div>' : '') +
    '<div class="tableau-wrap" style="border:1px solid var(--bord);border-radius:12px;margin-bottom:14px"><table class="tab"><thead><tr><th>Désignation</th><th class="num">Qté</th>' + (argent ? '<th class="num">P.U.</th><th class="num">Montant</th>' : '') + '</tr></thead><tbody>' +
    (c.lignes || []).map(l => '<tr><td>' + esc(l.designation) + '</td><td class="num">' + num(l.qte) + '</td>' + (argent ? '<td class="num">' + fcfa(l.pu) + '</td><td class="num">' + fcfa(num(l.qte) * num(l.pu)) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' +
    (argent ? '<div class="totaux">' + (num(c.remise) ? '<div>Remise : −' + fcfa(c.remise) + '</div>' : '') + '<div class="grand">Total : ' + fcfa(c.total) + '</div>' +
      (!devis ? '<div>Payé : <b style="color:var(--vert)">' + fcfa(c.paye) + '</b> · Reste : <b style="color:' + (reste(c) ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(reste(c)) + '</b></div>' : '') + '</div>' : '') +
    (texteTech(c) ? '<div class="info" style="background:#F4F2EE;color:var(--texte)"><b>Fiche technique :</b> ' + esc(texteTech(c)) + '</div>' : '') +
    (c.notes ? '<div class="info" style="background:#F4F2EE;color:var(--texte)"><b>Notes :</b> ' + esc(c.notes) + '</div>' : '') +
    (!devis && argent ? '<h3 style="font-size:15px;margin:6px 0 8px">Paiements</h3>' + (pays.length ? pays.map(p => '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #F0EDE8"><div><b>' + fcfa(p.montant) + '</b> <span class="muet">· ' + esc(p.mode) + (p.note ? ' · ' + esc(p.note) : '') + '</span><div class="muet">' + dhfmt(toDate(p.date)) + ' · ' + esc(p.par || '') + '</div></div><div style="display:flex;gap:4px"><button class="btn-icone" data-recu="' + p.id + '" aria-label="Imprimer le reçu" title="Reçu">' + I('imprimer') + '</button>' + (estAdmin() ? '<button class="btn-icone" data-suppr-pay="' + p.id + '" aria-label="Supprimer ce paiement" title="Supprimer">' + I('supprimer') + '</button>' : '') + '</div></div>').join('') : '<p class="muet" style="margin:0 0 10px">Aucun paiement enregistré.</p>') : '');
  const pied = [];
  if (estAdmin() || (role() === 'caissier' && c.statut !== 'livrée')) pied.push('<button class="btn btn-clair btn-petit" data-a="modifier">' + I('modifier') + 'Modifier</button>');
  if (!devis && c.statut !== 'annulée') pied.push('<button class="btn btn-clair btn-petit" data-a="atelier">' + I('commandes') + 'Fiche atelier</button>');
  if (argent) pied.push('<button class="btn btn-clair btn-petit" data-a="imprimer">' + I('imprimer') + (devis ? 'Imprimer le devis' : 'Facture') + '</button>');
  if (c.clientTel) pied.push('<button class="btn btn-vert btn-petit" data-a="wa">' + I('message') + 'WhatsApp</button>');
  if (devis && argent && c.statut !== 'refusé') pied.push('<button class="btn btn-clair btn-petit" data-a="refuser">Refusé</button><button class="btn btn-orange btn-petit" data-a="convertir">' + I('ok') + 'Accepté → Commande</button>');
  if (!devis && argent && c.statut !== 'annulée' && reste(c) > 0) pied.push('<button class="btn btn-orange btn-petit" data-a="encaisser">' + I('argent') + 'Encaisser</button>');
  if (!devis && estAdmin() && c.statut !== 'annulée' && c.statut !== 'livrée') pied.push('<button class="btn btn-danger btn-petit" data-a="annuler">Annuler la commande</button>');
  if (estAdmin()) pied.push('<button class="btn btn-danger btn-petit" data-a="supprimer">' + I('supprimer') + 'Supprimer</button>');
  modal({
    titre: (devis ? 'Devis ' : 'Commande ') + c.numero, large: true, corps, pied: pied.join(''),
    ouvert: (el, fermer) => {
      el.addEventListener('click', async e => {
        const et = e.target.closest('[data-etape]');
        if (et) {
          const s = et.dataset.etape; if (s === c.statut) return;
          ecrire(db.collection('commandes').doc(id).update({ statut: s, updatedAt: now(), historique: FV.arrayUnion({ statut: s, le: new Date().toISOString(), par: S.profil.nom }) }));
          fermer(); toast('Statut : ' + s); setTimeout(() => detailCommande(id), 200);
          if (s === 'prête' && c.clientTel && await confirmer('La commande est prête. Prévenir le client sur WhatsApp ?', 'Prévenir le client')) whatsapp(c, 'prete');
          return;
        }
        const r = e.target.closest('[data-recu]'); if (r) { const p = pays.find(x => x.id === r.dataset.recu); if (p) imprimer('recu', c, p); return; }
        const sp = e.target.closest('[data-suppr-pay]');
        if (sp) {
          const p = pays.find(x => x.id === sp.dataset.supprPay);
          if (p && await confirmer('Supprimer le paiement de ' + fcfa(p.montant) + ' ? Le reste à payer sera recalculé.', 'Supprimer', true)) {
            const b = db.batch(); b.delete(db.collection('paiements').doc(p.id)); b.update(db.collection('commandes').doc(id), { paye: FV.increment(-num(p.montant)) });
            ecrire(b.commit()); fermer(); toast('Paiement supprimé'); setTimeout(() => detailCommande(id), 250);
          }
          return;
        }
        const a = e.target.closest('[data-a]'); if (!a) return;
        const act = a.dataset.a;
        if (act === 'modifier') { fermer(); formCommande(c); }
        else if (act === 'imprimer') imprimer(devis ? 'devis' : 'facture', c);
        else if (act === 'atelier') imprimer('atelier', c);
        else if (act === 'wa') whatsapp(c);
        else if (act === 'encaisser') { fermer(); formPaiement(c); }
        else if (act === 'refuser') { ecrire(db.collection('commandes').doc(id).update({ statut: 'refusé', updatedAt: now() })); fermer(); toast('Devis marqué refusé'); }
        else if (act === 'convertir') {
          if (!await confirmer('Transformer ce devis en commande ? Il recevra un numéro de commande et partira en production.', 'Transformer')) return;
          const n = await prochainNumero('commande');
          ecrire(db.collection('commandes').doc(id).update({ type: 'commande', devisNumero: c.numero, numero: n, statut: 'reçue', paye: num(c.paye), updatedAt: now(), historique: FV.arrayUnion({ statut: 'reçue', le: new Date().toISOString(), par: S.profil.nom }) }));
          fermer(); toast('Commande ' + n + ' créée'); setTimeout(() => detailCommande(id), 300);
        } else if (act === 'annuler') {
          if (await confirmer('Annuler la commande ' + c.numero + ' ? Elle restera visible dans le filtre « Annulées ».', 'Annuler la commande', true)) { ecrire(db.collection('commandes').doc(id).update({ statut: 'annulée', updatedAt: now() })); fermer(); toast('Commande annulée'); }
        } else if (act === 'supprimer') {
          if (await confirmer('Supprimer définitivement ' + c.numero + (pays.length ? ' et ses ' + pays.length + ' paiement(s)' : '') + ' ? Cette action est irréversible.', 'Supprimer définitivement', true)) {
            const b = db.batch(); b.delete(db.collection('commandes').doc(id)); pays.forEach(p => b.delete(db.collection('paiements').doc(p.id)));
            ecrire(b.commit()); fermer(); toast('Supprimé');
          }
        }
      });
    }
  });
}

function formPaiement(c) {
  const r = reste(c);
  modal({
    titre: 'Encaisser · ' + c.numero,
    corps: '<div class="info">Client : <b>' + esc(c.clientNom) + '</b><br>Total ' + fcfa(c.total) + ' · déjà payé ' + fcfa(c.paye) + ' · <b>reste ' + fcfa(r) + '</b></div><form id="f-pay">' +
      '<div class="ligne-champs">' + champ('Montant reçu (F CFA)', input('montant', r, 'inputmode="numeric" required')) + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</div>' +
      champ('Note (facultatif)', input('note', r ? '' : '', 'placeholder="Ex. : solde, référence Wave…"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-pay">' + I('ok') + 'Enregistrer le paiement</button>',
    ouvert: (el, fermer) => {
      $('#b-pay', el).onclick = async () => {
        const f = $('#f-pay', el), m = num(v(f, 'montant'));
        if (m <= 0) return toast('Montant invalide.', true);
        if (m > r && !await confirmer('Le montant (' + fcfa(m) + ') dépasse le reste à payer (' + fcfa(r) + '). Continuer quand même ?')) return;
        const b = db.batch(), pref = db.collection('paiements').doc();
        const p = { commandeId: c.id, numero: c.numero, clientNom: c.clientNom, montant: m, mode: v(f, 'mode'), note: v(f, 'note') || (m >= r ? 'Solde' : 'Acompte'), date: TS.now(), par: S.profil.nom, createdAt: now() };
        b.set(pref, p); b.update(db.collection('commandes').doc(c.id), { paye: FV.increment(m), updatedAt: now() });
        ecrire(b.commit()); fermer(); toast('Paiement de ' + fcfa(m) + ' enregistré');
        if (await confirmer('Imprimer le reçu de paiement ?', 'Imprimer le reçu')) imprimer('recu', Object.assign({}, c, { paye: num(c.paye) + m }), Object.assign({ id: pref.id }, p, { date: new Date() }));
      };
    }
  });
}

/* ----- Clients ----- */
PAGES.clients = function () {
  return entete('Clients', S.data.clients.length + ' client(s)', btn('Nouveau client', 'nouveau-client', 'btn-orange', 'plus')) +
    '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-cli" type="search" placeholder="Rechercher un client, un téléphone…" value="' + esc(S.f.cliQ) + '" aria-label="Rechercher"></label></div><div id="liste-cli">' + listeClients() + '</div>';
};
function statsClient(id) { const cs = S.data.commandes.filter(c => c.clientId === id && c.type === 'commande' && c.statut !== 'annulée'); return { nb: cs.length, total: cs.reduce((s, c) => s + num(c.total), 0), reste: cs.reduce((s, c) => s + reste(c), 0) }; }
function listeClients() {
  const q = norm(S.f.cliQ), argent = role() !== 'operateur';
  const l = S.data.clients.filter(c => !q || norm([c.nom, c.tel, c.entreprise].join(' ')).indexOf(q) >= 0).sort((a, b) => norm(a.nom).localeCompare(norm(b.nom)));
  if (!l.length) return '<div class="carte">' + vide('clients', S.data.clients.length ? 'Aucun résultat' : 'Aucun client', 'Les clients sont aussi créés automatiquement avec les commandes.', btn('Nouveau client', 'nouveau-client', 'btn-orange', 'plus')) + '</div>';
  return '<div class="carte tableau-wrap adaptable"><table class="tab"><thead><tr><th>Client</th><th>Téléphone</th><th class="num">Commandes</th>' + (argent ? '<th class="num">Chiffre total</th><th class="num">Reste dû</th>' : '') + '</tr></thead><tbody>' +
    l.map(c => { const s = statsClient(c.id); return '<tr class="clic" data-act="voir-client" data-id="' + c.id + '"><td><div class="fort">' + esc(c.nom) + '</div>' + (c.entreprise ? '<div class="muet">' + esc(c.entreprise) + '</div>' : '') + '</td><td>' + esc(c.tel || '—') + '</td><td class="num">' + s.nb + '</td>' + (argent ? '<td class="num">' + fcfa(s.total) + '</td><td class="num' + (s.reste ? ' fort' : '') + '" style="' + (s.reste ? 'color:var(--rouge)' : '') + '">' + fcfa(s.reste) + '</td>' : '') + '</tr>'; }).join('') +
    '</tbody></table></div><div class="liste-mobile">' + l.map(c => { const s = statsClient(c.id); return '<button class="item" data-act="voir-client" data-id="' + c.id + '"><div class="haut"><div style="display:flex;gap:10px;align-items:center"><div class="avatar" style="width:38px;height:38px">' + esc(initiales(c.nom)) + '</div><div><div class="titre">' + esc(c.nom) + '</div><div class="muet">' + esc(c.tel || 'Pas de téléphone') + '</div></div></div>' + (argent && s.reste ? badge('Doit ' + fcfa(s.reste), 'b-rouge') : '') + '</div></button>'; }).join('') + '</div>';
}
POST.clients = c => { const q = $('#q-cli', c); q.oninput = () => { S.f.cliQ = q.value; $('#liste-cli').innerHTML = listeClients(); }; };
function formClient(x) {
  x = x || {};
  modal({
    titre: x.id ? 'Modifier le client' : 'Nouveau client',
    corps: '<form id="f-cli">' + champ('Nom complet ou raison sociale', input('nom', x.nom, 'required')) +
      '<div class="ligne-champs">' + champ('Téléphone / WhatsApp', input('tel', x.tel, 'type="tel" inputmode="tel" placeholder="07 00 00 00 00"')) + champ('Entreprise / école (facultatif)', input('entreprise', x.entreprise)) + '</div>' +
      '<div class="ligne-champs">' + champ('E-mail (facultatif)', input('email', x.email, 'type="email"')) + champ('Adresse / quartier', input('adresse', x.adresse)) + '</div></form>',
    pied: (x.id && estAdmin() ? '<button class="btn btn-danger" id="b-del-cli" style="margin-right:auto">' + I('supprimer') + 'Supprimer</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-cli">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-cli', el).onclick = () => {
        const f = $('#f-cli', el), d = { nom: v(f, 'nom'), tel: v(f, 'tel'), whatsapp: v(f, 'tel'), entreprise: v(f, 'entreprise'), email: v(f, 'email'), adresse: v(f, 'adresse'), updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (x.id) ecrire(db.collection('clients').doc(x.id).update(d)); else ecrire(db.collection('clients').add(Object.assign(d, { createdAt: now() })));
        fermer(); toast('Client enregistré');
      };
      const del = $('#b-del-cli', el);
      if (del) del.onclick = async () => {
        if (S.data.commandes.some(c => c.clientId === x.id)) return toast('Ce client a des commandes : il ne peut pas être supprimé.', true);
        if (await confirmer('Supprimer ' + x.nom + ' ?', 'Supprimer', true)) { ecrire(db.collection('clients').doc(x.id).delete()); fermer(); toast('Client supprimé'); }
      };
    }
  });
}
function detailClient(id) {
  const c = client(id); if (!c) return;
  const cs = S.data.commandes.filter(x => x.clientId === id), s = statsClient(id), argent = role() !== 'operateur';
  modal({
    titre: c.nom, large: true,
    corps: '<div class="detail-grille"><div><span>Téléphone</span>' + esc(c.tel || '—') + '</div><div><span>Entreprise</span>' + esc(c.entreprise || '—') + '</div><div><span>Adresse</span>' + esc(c.adresse || '—') + '</div><div><span>Client depuis</span>' + dfmt(toDate(c.createdAt)) + '</div></div>' +
      (argent ? '<div class="grille g3" style="margin-bottom:16px">' + stat('Commandes', s.nb, 'hors annulées', 'commandes', ['#E8F0FC', '#164f96']) + stat('Chiffre total', fcfa(s.total), 'depuis le début', 'argent', ['#E5F5EC', '#176b3b']) + stat('Reste dû', fcfa(s.reste), s.reste ? 'à encaisser' : 'tout est réglé', 'alerte', ['#FDECEC', '#a11f1f']) + '</div>' : '') +
      '<h3 style="font-size:15px;margin:0 0 8px">Historique</h3>' + (cs.length ? '<div class="tableau-wrap" style="border:1px solid var(--bord);border-radius:12px"><table class="tab"><tbody>' + cs.map(x => '<tr class="clic" data-cmd="' + x.id + '"><td><b>' + esc(x.numero) + '</b><div class="muet">' + dcourt(toDate(x.createdAt)) + ' · ' + esc(resumeLignes(x)) + '</div></td><td>' + badge(x.type === 'devis' ? 'Devis' : x.statut, x.type === 'devis' ? 'b-violet' : null) + '</td>' + (argent ? '<td class="num fort">' + fcfa(x.total) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' : '<p class="muet">Aucune commande pour ce client.</p>'),
    pied: (c.tel ? '<a class="btn btn-clair btn-petit" href="tel:' + esc(c.tel.replace(/\s/g, '')) + '">' + I('tel') + 'Appeler</a><a class="btn btn-vert btn-petit" target="_blank" rel="noopener" href="https://wa.me/' + telWa(c.tel) + '">' + I('message') + 'WhatsApp</a>' : '') +
      (role() !== 'operateur' ? '<button class="btn btn-clair btn-petit" data-a="mod">' + I('modifier') + 'Modifier</button><button class="btn btn-orange btn-petit" data-a="cmd">' + I('plus') + 'Nouvelle commande</button>' : ''),
    ouvert: (el, fermer) => el.addEventListener('click', e => {
      const r = e.target.closest('[data-cmd]'); if (r) { fermer(); detailCommande(r.dataset.cmd); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      fermer(); if (a.dataset.a === 'mod') formClient(c); else formCommande(null, 'commande', c);
    })
  });
}

/* ----- Catalogue ----- */
const CATALOGUE_DEPART = [['Cartes de visite (boîte de 100)', 'Petits formats', 'boîte'], ['Flyers A5 (le cent)', 'Petits formats', 'cent'], ['Affiche A3', 'Grands formats', 'unité'], ['Banderole (m²)', 'Grands formats', 'm²'], ['Kakémono / roll-up', 'Grands formats', 'unité'],
  ['Photocopie N&B A4', 'Reprographie', 'page'], ['Impression couleur A4', 'Reprographie', 'page'], ['Reliure spirale', 'Finition', 'unité'], ['Plastification A4', 'Finition', 'unité'], ['Bulletins scolaires', 'Scolaire', 'unité'], ['Cahiers personnalisés', 'Scolaire', 'unité'],
  ['Carnets de reçus / factures', 'Administratif', 'carnet'], ['Tampon / cachet', 'Administratif', 'unité'], ['T-shirt personnalisé', 'Textile & objets', 'unité'], ['Conception graphique / maquette', 'Services', 'forfait'], ['Mémoire (impression + reliure)', 'Scolaire', 'unité']];
PAGES.catalogue = function () {
  const q = norm(S.f.catQ), cats = {};
  S.data.produits.filter(p => !q || norm(p.nom + ' ' + p.categorie).indexOf(q) >= 0).forEach(p => { (cats[p.categorie || 'Divers'] = cats[p.categorie || 'Divers'] || []).push(p); });
  const noms = Object.keys(cats).sort();
  return entete('Catalogue & tarifs', S.data.produits.length + ' produit(s) ou service(s)', (estAdmin() ? btn('Nouveau produit', 'nouveau-produit', 'btn-orange', 'plus') : '')) +
    (S.data.produits.length ? '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-cat" type="search" placeholder="Rechercher un produit…" value="' + esc(S.f.catQ) + '" aria-label="Rechercher"></label></div>' +
      noms.map(n => '<div class="carte" style="margin-bottom:14px"><div class="carte-pad" style="padding-bottom:4px"><h2 style="margin:0">' + esc(n) + '</h2></div><div class="tableau-wrap"><table class="tab"><tbody>' +
        cats[n].sort((a, b) => a.nom.localeCompare(b.nom)).map(p => '<tr' + (estAdmin() ? ' class="clic" data-act="modifier-produit" data-id="' + p.id + '"' : '') + '><td><div class="fort">' + esc(p.nom) + '</div><div class="muet">par ' + esc(p.unite || 'unité') + '</div></td><td class="num">' + (num(p.prix) ? '<b>' + fcfa(p.prix) + '</b>' : badge('Prix à définir', 'b-orange')) + '</td>' + (p.actif === false ? '<td>' + badge('Masqué') + '</td>' : '') + '</tr>').join('') + '</tbody></table></div></div>').join('')
      : '<div class="carte">' + vide('catalogue', 'Catalogue vide', 'Ajoutez vos produits et leurs prix : ils se rempliront tout seuls dans les commandes.', estAdmin() ? btn('Créer un catalogue de départ', 'catalogue-depart', 'btn-orange', 'plus') : '') + '</div>');
};
POST.catalogue = c => { const q = $('#q-cat', c); if (q) q.oninput = () => { S.f.catQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-cat'); n.focus(); n.setSelectionRange(pos, pos); }; };
function formProduit(p) {
  p = p || { unite: 'unité', actif: true };
  const cats = Array.from(new Set(S.data.produits.map(x => x.categorie).filter(Boolean).concat(['Petits formats', 'Grands formats', 'Reprographie', 'Finition', 'Scolaire', 'Administratif', 'Textile & objets', 'Services']))).sort();
  modal({
    titre: p.id ? 'Modifier le produit' : 'Nouveau produit',
    corps: '<form id="f-prod"><datalist id="dl-cat">' + cats.map(c => '<option value="' + esc(c) + '">').join('') + '</datalist>' + champ('Nom du produit ou service', input('nom', p.nom, 'required placeholder="Ex. : Cartes de visite (boîte de 100)"')) +
      '<div class="ligne-champs">' + champ('Catégorie', input('categorie', p.categorie, 'list="dl-cat"')) + champ('Unité de vente', input('unite', p.unite, 'placeholder="unité, boîte, m², page…"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Prix de vente (F CFA)', input('prix', p.prix || '', 'inputmode="numeric" placeholder="0"')) + champ('Visible dans les commandes', select('actif', [{ v: '1', l: 'Oui' }, { v: '0', l: 'Non (masqué)' }], p.actif === false ? '0' : '1')) + '</div></form>',
    pied: (p.id ? '<button class="btn btn-danger" id="b-del-prod" style="margin-right:auto">' + I('supprimer') + 'Supprimer</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-prod">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-prod', el).onclick = () => {
        const f = $('#f-prod', el), d = { nom: v(f, 'nom'), categorie: v(f, 'categorie') || 'Divers', unite: v(f, 'unite') || 'unité', prix: num(v(f, 'prix')), actif: v(f, 'actif') === '1', updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (p.id) ecrire(db.collection('produits').doc(p.id).update(d)); else ecrire(db.collection('produits').add(Object.assign(d, { createdAt: now() })));
        fermer(); toast('Produit enregistré');
      };
      const del = $('#b-del-prod', el);
      if (del) del.onclick = async () => { if (await confirmer('Supprimer « ' + p.nom + ' » du catalogue ?', 'Supprimer', true)) { ecrire(db.collection('produits').doc(p.id).delete()); fermer(); toast('Produit supprimé'); } };
    }
  });
}

/* ----- Stock ----- */
PAGES.stock = function () {
  const q = norm(S.f.stockQ), gerer = role() !== 'operateur' || true;
  const l = S.data.stock.filter(a => !q || norm(a.nom).indexOf(q) >= 0).sort((a, b) => (num(a.quantite) <= num(a.seuil) ? 0 : 1) - (num(b.quantite) <= num(b.seuil) ? 0 : 1) || a.nom.localeCompare(b.nom));
  const alertes = S.data.stock.filter(a => num(a.quantite) <= num(a.seuil)).length;
  const valeur = S.data.stock.reduce((s, a) => s + num(a.quantite) * num(a.prixAchat), 0);
  const mv = S.data.mouvements.slice(0, 12);
  return entete('Stock', S.data.stock.length + ' article(s)' + (alertes ? ' · <b style="color:var(--rouge)">' + alertes + ' en alerte</b>' : ''), estAdmin() || role() === 'caissier' ? btn('Nouvel article', 'nouvel-article', 'btn-orange', 'plus') : '') +
    (role() !== 'operateur' && S.data.stock.length ? '<div class="grille g3" style="margin-bottom:16px">' + stat('Articles suivis', S.data.stock.length, 'papier, encre, consommables', 'stock', ['#E8F0FC', '#164f96']) + stat('En alerte', alertes, 'sous le seuil minimum', 'alerte', ['#FDECEC', '#a11f1f']) + stat('Valeur du stock', fcfa(valeur), 'au prix d\'achat', 'argent', ['#E5F5EC', '#176b3b']) + '</div>' : '') +
    (S.data.stock.length ? '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-stock" type="search" placeholder="Rechercher un article…" value="' + esc(S.f.stockQ) + '" aria-label="Rechercher"></label></div>' +
      '<div class="carte tableau-wrap" style="margin-bottom:16px"><table class="tab"><thead><tr><th>Article</th><th class="num">Quantité</th><th class="num">Seuil</th><th></th></tr></thead><tbody>' +
      l.map(a => { const bas = num(a.quantite) <= num(a.seuil); return '<tr><td' + (estAdmin() ? ' class="clic" data-act="modifier-article" data-id="' + a.id + '"' : '') + '><div class="fort">' + esc(a.nom) + '</div><div class="muet">' + esc(a.unite || '') + (a.prixAchat ? ' · achat ' + fcfa(a.prixAchat) : '') + '</div></td><td class="num">' + badge(num(a.quantite) + ' ' + (a.unite || ''), bas ? 'b-rouge' : 'b-vert') + '</td><td class="num muet">' + num(a.seuil) + '</td>' +
        '<td class="num" style="white-space:nowrap"><button class="btn btn-clair btn-petit" data-act="mvt" data-id="' + a.id + '" data-t="entree" aria-label="Entrée de stock">' + I('entree') + 'Entrée</button> <button class="btn btn-clair btn-petit" data-act="mvt" data-id="' + a.id + '" data-t="sortie" aria-label="Sortie de stock">' + I('sortieStock') + 'Sortie</button></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="carte carte-pad"><h2>Derniers mouvements</h2>' + (mv.length ? mv.map(m => '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #F0EDE8"><div><b>' + esc(m.articleNom) + '</b> <span class="muet">· ' + esc(m.motif || '') + '</span><div class="muet">' + dhfmt(toDate(m.createdAt)) + ' · ' + esc(m.par || '') + '</div></div>' + badge((m.type === 'entree' ? '+' : '−') + num(m.qte), m.type === 'entree' ? 'b-vert' : 'b-orange') + '</div>').join('') : '<p class="muet" style="margin:0">Aucun mouvement.</p>') + '</div>'
      : '<div class="carte">' + vide('stock', 'Aucun article en stock', 'Ajoutez vos rames de papier, encres, toners… et définissez un seuil d\'alerte.', btn('Nouvel article', 'nouvel-article', 'btn-orange', 'plus')) + '</div>');
};
POST.stock = c => { const q = $('#q-stock', c); if (q) q.oninput = () => { S.f.stockQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-stock'); n.focus(); n.setSelectionRange(pos, pos); }; };
function formArticle(a) {
  a = a || { unite: 'rame', seuil: 5, quantite: 0 };
  modal({
    titre: a.id ? 'Modifier l\'article' : 'Nouvel article de stock',
    corps: '<form id="f-art">' + champ('Nom de l\'article', input('nom', a.nom, 'required placeholder="Ex. : Papier A4 80 g"')) +
      '<div class="ligne-champs">' + champ('Unité', input('unite', a.unite, 'placeholder="rame, cartouche, rouleau…"')) + champ('Prix d\'achat unitaire (F CFA)', input('prixAchat', a.prixAchat || '', 'inputmode="numeric"')) + '</div>' +
      '<div class="ligne-champs">' + (a.id ? '' : champ('Quantité actuelle', input('quantite', a.quantite, 'inputmode="decimal"'))) + champ('Seuil d\'alerte (minimum)', input('seuil', a.seuil, 'inputmode="decimal"')) + '</div></form>',
    pied: (a.id ? '<button class="btn btn-danger" id="b-del-art" style="margin-right:auto">' + I('supprimer') + 'Supprimer</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-art">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-art', el).onclick = () => {
        const f = $('#f-art', el), d = { nom: v(f, 'nom'), unite: v(f, 'unite'), prixAchat: num(v(f, 'prixAchat')), seuil: num(v(f, 'seuil')), updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (a.id) ecrire(db.collection('stock').doc(a.id).update(d)); else ecrire(db.collection('stock').add(Object.assign(d, { quantite: num(v(f, 'quantite')), createdAt: now() })));
        fermer(); toast('Article enregistré');
      };
      const del = $('#b-del-art', el);
      if (del) del.onclick = async () => { if (await confirmer('Supprimer l\'article « ' + a.nom + ' » ?', 'Supprimer', true)) { ecrire(db.collection('stock').doc(a.id).delete()); fermer(); toast('Article supprimé'); } };
    }
  });
}
function formMouvement(a, type) {
  const entree = type === 'entree';
  modal({
    titre: (entree ? 'Entrée · ' : 'Sortie · ') + a.nom,
    corps: '<div class="info">Quantité actuelle : <b>' + num(a.quantite) + ' ' + esc(a.unite || '') + '</b></div><form id="f-mvt">' +
      champ('Quantité ' + (entree ? 'reçue' : 'utilisée'), input('qte', '', 'inputmode="decimal" required')) +
      champ('Motif', input('motif', '', 'placeholder="' + (entree ? 'Ex. : achat fournisseur' : 'Ex. : commande CMD-2026-0012') + '"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-mvt">' + I('ok') + 'Valider</button>',
    ouvert: (el, fermer) => {
      $('#b-mvt', el).onclick = () => {
        const f = $('#f-mvt', el), q = num(v(f, 'qte'));
        if (q <= 0) return toast('Quantité invalide.', true);
        const b = db.batch();
        b.update(db.collection('stock').doc(a.id), { quantite: FV.increment(entree ? q : -q), updatedAt: now() });
        b.set(db.collection('mouvements').doc(), { articleId: a.id, articleNom: a.nom, type, qte: q, motif: v(f, 'motif'), par: S.profil.nom, createdAt: now() });
        ecrire(b.commit()); fermer(); toast(entree ? 'Entrée enregistrée' : 'Sortie enregistrée');
      };
    }
  });
}

/* ----- Caisse ----- */
function periode(p) {
  const n = new Date();
  if (p === 'jour') return debutJour(n);
  if (p === 'semaine') { const d = debutJour(n); d.setDate(d.getDate() - 6); return d; }
  if (p === 'mois') return debutMois(n);
  return new Date(2000, 0, 1);
}
PAGES.caisse = function () {
  const d0 = periode(S.f.caisseP);
  const pay = S.data.paiements.filter(p => toDate(p.date) >= d0), dep = S.data.depenses.filter(p => toDate(p.date) >= d0);
  const ent = pay.reduce((s, p) => s + num(p.montant), 0), sor = dep.reduce((s, p) => s + num(p.montant), 0);
  const parMode = {}; pay.forEach(p => { parMode[p.mode] = (parMode[p.mode] || 0) + num(p.montant); });
  const tab = S.f.caisseT;
  const liste = tab === 'entrees' ? pay : dep;
  const clo = S.data.clotures.slice(0, 7);
  return entete('Caisse & dépenses', 'Encaissements et sorties d\'argent', btn('Clôture du jour', 'cloture', 'btn-noir', 'ok') + btn('Nouvelle dépense', 'nouvelle-depense', 'btn-orange', 'plus')) +
    '<div class="puces" style="margin-bottom:14px">' + [['jour', 'Aujourd\'hui'], ['semaine', '7 derniers jours'], ['mois', 'Ce mois'], ['tout', 'Tout']].map(x => '<button class="puce' + (S.f.caisseP === x[0] ? ' actif' : '') + '" data-act="caisse-p" data-k="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
    '<div class="grille g3" style="margin-bottom:16px">' + stat('Entrées', fcfa(ent), pay.length + ' paiement(s)', 'entree', ['#E5F5EC', '#176b3b']) + stat('Sorties (dépenses)', fcfa(sor), dep.length + ' dépense(s)', 'sortieStock', ['#FDECEC', '#a11f1f']) +
    stat('Solde', '<span style="color:' + (ent - sor >= 0 ? 'var(--vert)' : 'var(--rouge)') + '">' + fcfa(ent - sor) + '</span>', 'entrées − sorties', 'caisse', ['#FFF4E0', '#8a4f00']) + '</div>' +
    (Object.keys(parMode).length ? '<div class="carte carte-pad" style="margin-bottom:16px"><h2>Par mode de paiement</h2><div class="puces">' + Object.keys(parMode).sort((a, b) => parMode[b] - parMode[a]).map(m => '<span class="badge b-gris" style="font-size:13px;padding:7px 12px">' + esc(m) + ' : ' + fcfa(parMode[m]) + '</span>').join('') + '</div></div>' : '') +
    (clo.length ? '<div class="carte carte-pad" style="margin-bottom:16px"><h2>Dernières clôtures de caisse</h2>' + clo.map(k => '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #F0EDE8"><div><b>' + dfmt(new Date(k.jour + 'T00:00')) + '</b> <span class="muet">· par ' + esc(k.par) + '</span><div class="muet">Encaissé ' + fcfa(k.totalEntrees) + ' · dépensé ' + fcfa(k.totalDepenses) + (k.note ? ' · ' + esc(k.note) : '') + '</div></div><div style="display:flex;gap:6px;align-items:center">' + badge(k.ecart === 0 ? 'Juste' : 'Écart ' + (k.ecart > 0 ? '+' : '') + fcfa(k.ecart), k.ecart === 0 ? 'b-vert' : 'b-rouge') + '<button class="btn-icone" data-act="imprimer-cloture" data-id="' + k.id + '" aria-label="Imprimer la clôture">' + I('imprimer') + '</button></div></div>').join('') + '</div>' : '') +
    '<div class="puces" style="margin-bottom:12px"><button class="puce' + (tab === 'entrees' ? ' actif' : '') + '" data-act="caisse-t" data-k="entrees">Encaissements</button><button class="puce' + (tab === 'sorties' ? ' actif' : '') + '" data-act="caisse-t" data-k="sorties">Dépenses</button></div>' +
    (liste.length ? '<div class="carte tableau-wrap"><table class="tab"><thead><tr><th>Date</th><th>' + (tab === 'entrees' ? 'Client / commande' : 'Libellé') + '</th><th>' + (tab === 'entrees' ? 'Mode' : 'Catégorie') + '</th><th class="num">Montant</th><th></th></tr></thead><tbody>' +
      liste.map(p => '<tr><td class="muet" style="white-space:nowrap">' + dhfmt(toDate(p.date)) + '</td><td>' + (tab === 'entrees' ? '<b>' + esc(p.clientNom) + '</b><div class="muet">' + esc(p.numero) + ' · ' + esc(p.note || '') + '</div>' : '<b>' + esc(p.libelle) + '</b><div class="muet">' + esc(p.par || '') + '</div>') + '</td><td>' + esc(tab === 'entrees' ? p.mode : p.categorie) + '</td><td class="num fort" style="color:' + (tab === 'entrees' ? 'var(--vert)' : 'var(--rouge)') + '">' + (tab === 'entrees' ? '+' : '−') + fcfa(p.montant) + '</td>' +
        '<td class="num">' + (tab === 'entrees' ? '<button class="btn-icone" data-act="ouvrir-cmd" data-id="' + p.commandeId + '" aria-label="Voir la commande">' + I('fleche') + '</button>' : (estAdmin() ? '<button class="btn-icone" data-act="suppr-depense" data-id="' + p.id + '" aria-label="Supprimer la dépense">' + I('supprimer') + '</button>' : '')) + '</td></tr>').join('') + '</tbody></table></div>'
      : '<div class="carte">' + vide('caisse', 'Rien sur cette période', tab === 'entrees' ? 'Les paiements des commandes apparaissent ici.' : 'Enregistrez les achats de papier, l\'électricité, le loyer…') + '</div>');
};
function formDepense() {
  modal({
    titre: 'Nouvelle dépense',
    corps: '<form id="f-dep">' + champ('Libellé', input('libelle', '', 'required placeholder="Ex. : 10 rames de papier A4"')) +
      '<div class="ligne-champs">' + champ('Montant (F CFA)', input('montant', '', 'inputmode="numeric" required')) + champ('Catégorie', select('categorie', CAT_DEP, CAT_DEP[0])) + '</div>' +
      '<div class="ligne-champs">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + champ('Date', input('date', isoJour(new Date()), 'type="date"')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-dep">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-dep', el).onclick = () => {
        const f = $('#f-dep', el), m = num(v(f, 'montant'));
        if (!v(f, 'libelle') || m <= 0) return toast('Libellé et montant obligatoires.', true);
        const jd = v(f, 'date'), d = jd ? new Date(jd + 'T' + new Date().toTimeString().slice(0, 8)) : new Date();
        ecrire(db.collection('depenses').add({ libelle: v(f, 'libelle'), montant: m, categorie: v(f, 'categorie'), mode: v(f, 'mode'), date: TS.fromDate(d), par: S.profil.nom, createdAt: now() }));
        fermer(); toast('Dépense enregistrée');
      };
    }
  });
}

/* ----- Rapports ----- */
PAGES.rapports = function () {
  const [an, mo] = S.f.rapMois.split('-').map(Number), d0 = new Date(an, mo - 1, 1), d1 = new Date(an, mo, 1);
  const dans = d => d >= d0 && d < d1;
  const pay = S.data.paiements.filter(p => dans(toDate(p.date))), dep = S.data.depenses.filter(p => dans(toDate(p.date)));
  const cmds = actives().filter(c => dans(toDate(c.createdAt)));
  const ent = pay.reduce((s, p) => s + num(p.montant), 0), sor = dep.reduce((s, p) => s + num(p.montant), 0), fact = cmds.reduce((s, c) => s + num(c.total), 0);
  const cli = {}, prod = {}, catDep = {};
  cmds.forEach(c => { cli[c.clientNom] = (cli[c.clientNom] || 0) + num(c.total); (c.lignes || []).forEach(l => { const k = l.designation; prod[k] = prod[k] || { q: 0, m: 0 }; prod[k].q += num(l.qte); prod[k].m += num(l.qte) * num(l.pu); }); });
  dep.forEach(x => { catDep[x.categorie] = (catDep[x.categorie] || 0) + num(x.montant); });
  const mois6 = []; for (let i = 5; i >= 0; i--) { const d = new Date(an, mo - 1 - i, 1), f = new Date(an, mo - i, 1); mois6.push({ l: MOIS[d.getMonth()], v: S.data.paiements.filter(p => { const t = toDate(p.date); return t >= d && t < f; }).reduce((s, p) => s + num(p.montant), 0), courant: i === 0 }); }
  const max = Math.max.apply(null, mois6.map(m => m.v).concat([1]));
  const top = (o, n) => Object.keys(o).sort((a, b) => (o[b].m != null ? o[b].m - o[a].m : o[b] - o[a])).slice(0, n);
  return entete('Rapports', 'Bilan du mois choisi', '<input type="month" id="rap-mois" value="' + esc(S.f.rapMois) + '" class="btn btn-clair" aria-label="Mois du rapport">' + btn('Exporter (Excel)', 'export-menu', 'btn-noir', 'telecharger')) +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Encaissé', fcfa(ent), pay.length + ' paiement(s)', 'argent', ['#E5F5EC', '#176b3b']) + stat('Dépenses', fcfa(sor), dep.length + ' dépense(s)', 'sortieStock', ['#FDECEC', '#a11f1f']) +
    stat('Résultat', '<span style="color:' + (ent - sor >= 0 ? 'var(--vert)' : 'var(--rouge)') + '">' + fcfa(ent - sor) + '</span>', 'encaissé − dépenses', 'rapports', ['#FFF4E0', '#8a4f00']) + stat('Commandes', cmds.length, 'facturé : ' + fcfa(fact), 'commandes', ['#E8F0FC', '#164f96']) + '</div>' +
    '<div class="grille g2" style="margin-bottom:16px"><div class="carte carte-pad"><h2>Encaissements sur 6 mois</h2><div class="graph">' + mois6.map(m => '<div class="col' + (m.courant ? ' mois-courant' : '') + '"><div class="v">' + (m.v ? Math.round(m.v / 1000) + ' k' : '0') + '</div><div class="barre" style="height:' + Math.round(m.v / max * 140) + 'px"></div><div class="m">' + m.l + '</div></div>').join('') + '</div></div>' +
    '<div class="carte carte-pad"><h2>Meilleurs clients du mois</h2>' + (top(cli, 6).length ? top(cli, 6).map((k, i) => '<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #F0EDE8"><span><b>' + (i + 1) + '.</b> ' + esc(k) + '</span><b>' + fcfa(cli[k]) + '</b></div>').join('') : '<p class="muet">Aucune commande ce mois.</p>') + '</div></div>' +
    '<div class="grille g2"><div class="carte carte-pad"><h2>Travaux les plus vendus</h2>' + (top(prod, 8).length ? top(prod, 8).map(k => '<div style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #F0EDE8"><span>' + esc(k) + ' <span class="muet">× ' + prod[k].q + '</span></span><b>' + fcfa(prod[k].m) + '</b></div>').join('') : '<p class="muet">—</p>') + '</div>' +
    '<div class="carte carte-pad"><h2>Dépenses par catégorie</h2>' + (Object.keys(catDep).length ? Object.keys(catDep).sort((a, b) => catDep[b] - catDep[a]).map(k => '<div style="padding:8px 0"><div style="display:flex;justify-content:space-between"><span>' + esc(k) + '</span><b>' + fcfa(catDep[k]) + '</b></div><div class="barre-prog"><div style="width:' + Math.round(catDep[k] / sor * 100) + '%;background:var(--orange)"></div></div></div>').join('') : '<p class="muet">Aucune dépense ce mois.</p>') + '</div></div>';
};
POST.rapports = c => { const m = $('#rap-mois', c); m.onchange = () => { if (m.value) { S.f.rapMois = m.value; page(); } }; };
function csv(nom, entetes, lignes) {
  const e = x => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"';
  const txt = '﻿' + [entetes.map(e).join(';')].concat(lignes.map(l => l.map(e).join(';'))).join('\r\n');
  telecharger(nom, txt, 'text/csv;charset=utf-8');
}
function telecharger(nom, contenu, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([contenu], { type })); a.download = nom; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function menuExport() {
  modal({
    titre: 'Exporter vers Excel',
    corps: '<p class="muet" style="margin-top:0">Fichiers CSV, qui s\'ouvrent dans Excel ou Google Sheets.</p><div class="grille" style="gap:10px">' +
      [['commandes', 'Toutes les commandes et devis'], ['paiements', 'Tous les paiements'], ['depenses', 'Toutes les dépenses'], ['clients', 'Liste des clients'], ['stock', 'État du stock']].map(x => '<button class="btn btn-clair" style="justify-content:flex-start" data-x="' + x[0] + '">' + I('telecharger') + x[1] + '</button>').join('') + '</div>',
    ouvert: (el) => el.addEventListener('click', e => {
      const b = e.target.closest('[data-x]'); if (!b) return; const k = b.dataset.x, j = isoJour(new Date());
      if (k === 'commandes') csv('commandes-' + j + '.csv', ['Numéro', 'Type', 'Date', 'Client', 'Téléphone', 'Travaux', 'Statut', 'Total', 'Payé', 'Reste', 'Livraison', 'Responsable'], S.data.commandes.map(c => [c.numero, c.type, dfmt(toDate(c.createdAt)), c.clientNom, c.clientTel, resumeLignes(c), c.statut, num(c.total), num(c.paye), c.type === 'devis' ? '' : reste(c), c.dateLivraison, c.responsable]));
      if (k === 'paiements') csv('paiements-' + j + '.csv', ['Date', 'Commande', 'Client', 'Montant', 'Mode', 'Note', 'Encaissé par'], S.data.paiements.map(p => [dhfmt(toDate(p.date)), p.numero, p.clientNom, num(p.montant), p.mode, p.note, p.par]));
      if (k === 'depenses') csv('depenses-' + j + '.csv', ['Date', 'Libellé', 'Catégorie', 'Montant', 'Mode', 'Par'], S.data.depenses.map(p => [dhfmt(toDate(p.date)), p.libelle, p.categorie, num(p.montant), p.mode, p.par]));
      if (k === 'clients') csv('clients-' + j + '.csv', ['Nom', 'Téléphone', 'Entreprise', 'E-mail', 'Adresse', 'Nb commandes', 'Chiffre total', 'Reste dû'], S.data.clients.map(c => { const s = statsClient(c.id); return [c.nom, c.tel, c.entreprise, c.email, c.adresse, s.nb, s.total, s.reste]; }));
      if (k === 'stock') csv('stock-' + j + '.csv', ['Article', 'Unité', 'Quantité', 'Seuil', 'Prix achat'], S.data.stock.map(a => [a.nom, a.unite, num(a.quantite), num(a.seuil), num(a.prixAchat)]));
      toast('Fichier téléchargé');
    })
  });
}

/* ----- Équipe ----- */
PAGES.equipe = function () {
  const u = S.data.users.slice().sort((a, b) => (b.actif ? 1 : 0) - (a.actif ? 1 : 0) || a.nom.localeCompare(b.nom));
  return entete('Équipe', 'Comptes des employés et droits d\'accès', btn('Ajouter un employé', 'nouvel-employe', 'btn-orange', 'plus')) +
    '<div class="info"><b>Droits :</b> l\'<b>administrateur</b> voit et gère tout. Le <b>caissier</b> gère commandes, clients, caisse et stock, sans rapports ni équipe. L\'<b>opérateur</b> suit les travaux et le stock, sans voir les montants.</div>' +
    '<div class="carte tableau-wrap"><table class="tab"><thead><tr><th>Employé</th><th>Rôle</th><th>État</th></tr></thead><tbody>' +
    u.map(x => '<tr class="clic" data-act="modifier-employe" data-id="' + x.id + '"><td><div style="display:flex;gap:10px;align-items:center"><div class="avatar">' + esc(initiales(x.nom)) + '</div><div><div class="fort">' + esc(x.nom) + (x.id === S.user.uid ? ' <span class="muet">(vous)</span>' : '') + '</div><div class="muet">' + esc(x.email) + '</div></div></div></td><td>' + esc(ROLES[x.role] || x.role) + '</td><td>' + (x.actif ? badge('Actif', 'b-vert') : badge('Désactivé', 'b-rouge')) + '</td></tr>').join('') + '</tbody></table></div>';
};
function formEmploye(x) {
  const nouveau = !x;
  x = x || { role: 'caissier', actif: true };
  modal({
    titre: nouveau ? 'Ajouter un employé' : 'Modifier ' + x.nom,
    corps: '<form id="f-emp">' + champ('Nom complet', input('nom', x.nom, 'required')) +
      (nouveau ? champ('Adresse e-mail (servira d\'identifiant)', input('email', '', 'type="email" required')) + champ('Mot de passe provisoire (8 caractères minimum)', input('mdp', '', 'type="text" required minlength="8" autocomplete="off"')) : '<div class="info" style="background:#F4F2EE;color:var(--texte)">Identifiant : <b>' + esc(x.email) + '</b></div>') +
      '<div class="ligne-champs">' + champ('Rôle', select('role', Object.keys(ROLES).map(k => ({ v: k, l: ROLES[k] })), x.role)) + champ('Accès', select('actif', [{ v: '1', l: 'Actif' }, { v: '0', l: 'Désactivé (ne peut plus se connecter)' }], x.actif ? '1' : '0')) + '</div></form>' +
      (nouveau ? '<p class="muet" style="margin:0">Donnez l\'e-mail et le mot de passe provisoire à l\'employé. Il pourra le changer avec « Mot de passe oublié ».</p>' : ''),
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-emp">' + I('ok') + (nouveau ? 'Créer le compte' : 'Enregistrer') + '</button>',
    ouvert: (el, fermer) => {
      $('#b-emp', el).onclick = async () => {
        const f = $('#f-emp', el), b = $('#b-emp', el);
        const d = { nom: v(f, 'nom'), role: v(f, 'role'), actif: v(f, 'actif') === '1', updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (!nouveau) {
          if (x.id === S.user.uid && (d.role !== 'admin' || !d.actif)) return toast('Vous ne pouvez pas retirer vos propres droits d\'administrateur.', true);
          ecrire(db.collection('users').doc(x.id).update(d)); fermer(); toast('Employé mis à jour'); return;
        }
        const email = v(f, 'email'), mdp = v(f, 'mdp');
        if (!email || mdp.length < 8) return toast('E-mail et mot de passe (8 caractères min.) obligatoires.', true);
        b.disabled = true;
        try {
          const sec = firebase.apps.find(a => a.name === 'secondaire') || firebase.initializeApp(window.FIREBASE_CONFIG, 'secondaire');
          const cred = await sec.auth().createUserWithEmailAndPassword(email, mdp);
          await sec.auth().signOut();
          await db.collection('users').doc(cred.user.uid).set(Object.assign(d, { email, createdAt: now() }));
          fermer(); toast('Compte de ' + d.nom + ' créé');
        } catch (err) {
          b.disabled = false;
          toast((err.code || '').indexOf('email-already') >= 0 ? 'Cette adresse e-mail a déjà un compte.' : 'Erreur : ' + (err.message || err.code), true);
        }
      };
    }
  });
}

/* ----- Paramètres ----- */
PAGES.parametres = function () {
  const e = ent(), a = estAdmin();
  return entete('Paramètres', 'Entreprise, compte et application') +
    '<div class="grille g2"><div class="carte carte-pad"><h2>Informations de l\'imprimerie</h2><p class="muet" style="margin-top:-6px">Elles apparaissent sur les devis, factures et reçus.</p><form id="f-ent">' +
    champ('Nom', input('nom', e.nom, a ? '' : 'disabled')) + champ('Adresse', input('adresse', e.adresse, a ? '' : 'disabled')) +
    '<div class="ligne-champs">' + champ('Téléphone', input('tel', e.tel, (a ? '' : 'disabled ') + 'type="tel"')) + champ('E-mail', input('email', e.email, (a ? '' : 'disabled ') + 'type="email"')) + '</div>' +
    champ('RCCM / N° contribuable', input('rccm', e.rccm, a ? '' : 'disabled')) + champ('Message en bas des documents', input('pied', e.pied, a ? '' : 'disabled')) +
    (a ? '<button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer</button>' : '') + '</form></div>' +
    '<div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>Mon compte</h2><div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><div class="avatar" style="width:46px;height:46px;font-size:17px">' + esc(initiales(S.profil.nom)) + '</div><div><div class="fort">' + esc(S.profil.nom) + '</div><div class="muet">' + esc(S.profil.email || S.user.email) + ' · ' + esc(ROLES[S.profil.role]) + '</div></div></div>' +
    '<div class="actions">' + btn('Changer mon mot de passe', 'reset-mdp', 'btn-clair') + btn('Se déconnecter', 'deconnexion', 'btn-noir', 'sortie') + '</div></div>' +
    '<div class="carte carte-pad"><h2>Installer l\'application</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Sur PC (Chrome ou Edge) : icône d\'installation dans la barre d\'adresse. Sur Android : menu ⋮ puis « Ajouter à l\'écran d\'accueil » ou « Installer l\'application ».</p>' +
    (S.installPrompt ? btn('Installer maintenant', 'installer', 'btn-orange', 'installer') : '') + '</div>' +
    (a ? '<div class="carte carte-pad"><h2>Sauvegarde</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Téléchargez une copie complète de vos données (à faire chaque mois et à garder sur clé USB ou Google Drive).</p>' + btn('Télécharger la sauvegarde', 'sauvegarde', 'btn-clair', 'telecharger') + '</div>' : '') + '</div></div>';
};
POST.parametres = c => {
  const f = $('#f-ent', c); if (!f || !estAdmin()) return;
  f.onsubmit = e => { e.preventDefault(); const d = {}; ['nom', 'adresse', 'tel', 'email', 'rccm', 'pied'].forEach(k => d[k] = v(f, k)); ecrire(db.collection('parametres').doc('entreprise').set(d, { merge: true })); S.params = Object.assign({}, S.params, d); toast('Informations enregistrées'); };
};
PAGES.plus = function () {
  return entete('Menu', '') + '<div class="menu-plus">' + NAV.filter(n => peut(n.id)).map(n => '<a href="#/' + n.id + '">' + I(n.ic) + '<span>' + n.lib + '</span></a>').join('') + '</div>';
};

/* ============ Documents imprimables ============ */
function imprimer(type, c, p) {
  const e = ent();
  if (type === 'atelier') return imprimerAtelier(c);
  if (type === 'cloture') return imprimerCloture(c);
  const titre = type === 'devis' ? 'DEVIS' : type === 'recu' ? 'REÇU DE PAIEMENT' : 'FACTURE';
  const tete = '<div class="doc-tete">' + logoSVG(false) + '<div class="doc-ent"><b style="font-size:13pt">' + esc(e.nom) + '</b><br>' + esc(e.adresse) + (e.tel ? '<br>Tél. : ' + esc(e.tel) : '') + (e.email ? '<br>' + esc(e.email) : '') + (e.rccm ? '<br>' + esc(e.rccm) : '') + '</div></div>';
  const ref = type === 'recu' ? 'Reçu n° R-' + String(p.id || '').slice(0, 6).toUpperCase() : 'N° ' + esc(c.numero);
  const date = type === 'recu' ? dhfmt(toDate(p.date)) : dfmt(toDate(c.createdAt) || new Date());
  let corps = '<div class="doc-titre"><div><h1>' + titre + '</h1><div>' + ref + '</div><div>Date : ' + date + '</div>' + (type === 'recu' ? '<div>Commande : ' + esc(c.numero) + '</div>' : '') + '</div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">CLIENT</div><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<br>' + esc(c.clientTel) : '') + '</div></div>';
  if (type === 'recu') {
    corps += '<table><tbody><tr><td>Montant reçu</td><td class="num" style="font-size:16pt;font-weight:800">' + fcfa(p.montant) + '</td></tr><tr><td>Mode de paiement</td><td class="num">' + esc(p.mode) + '</td></tr>' + (p.note ? '<tr><td>Objet</td><td class="num">' + esc(p.note) + '</td></tr>' : '') + '<tr><td>Total de la commande</td><td class="num">' + fcfa(c.total) + '</td></tr><tr><td>Total payé à ce jour</td><td class="num">' + fcfa(c.paye) + '</td></tr><tr><td><b>Reste à payer</b></td><td class="num"><b>' + fcfa(reste(c)) + '</b></td></tr></tbody></table>' +
      '<div class="doc-sign"><div>Encaissé par : ' + esc(p.par || '') + '</div><div>Signature et cachet</div></div>';
  } else {
    corps += '<table><thead><tr><th>Désignation</th><th class="num">Qté</th><th class="num">Prix unitaire</th><th class="num">Montant</th></tr></thead><tbody>' + (c.lignes || []).map(l => '<tr><td>' + esc(l.designation) + '</td><td class="num">' + num(l.qte) + '</td><td class="num">' + fcfa(l.pu) + '</td><td class="num">' + fcfa(num(l.qte) * num(l.pu)) + '</td></tr>').join('') + '</tbody></table>' +
      '<div class="tot"><div><span>Sous-total</span><span>' + fcfa(totalLignes(c.lignes)) + '</span></div>' + (num(c.remise) ? '<div><span>Remise</span><span>−' + fcfa(c.remise) + '</span></div>' : '') + '<div class="g"><span>TOTAL</span><span>' + fcfa(c.total) + '</span></div>' +
      (type === 'facture' ? '<div><span>Déjà payé</span><span>' + fcfa(c.paye) + '</span></div><div><b>Reste à payer</b><b>' + fcfa(reste(c)) + '</b></div>' : '') + '</div>' +
      (texteTech(c) ? '<p style="margin-top:18px"><b>Caractéristiques :</b> ' + esc(texteTech(c)) + '</p>' : '') +
      (c.notes ? '<p style="margin-top:' + (texteTech(c) ? '6' : '18') + 'px"><b>Détails :</b> ' + esc(c.notes) + '</p>' : '') +
      (type === 'devis' ? '<p style="margin-top:18px">' + (c.dateLivraison ? 'Devis valable jusqu\'au ' + dfmt(new Date(c.dateLivraison + 'T00:00')) + '. ' : 'Devis valable 30 jours. ') + 'Bon pour accord (date, signature et mention « lu et approuvé ») :</p>' : '') +
      '<div class="doc-sign"><div>Le client</div><div>Pour ' + esc(e.nom) + '</div></div>';
  }
  $('#print-root').innerHTML = '<div class="doc">' + tete + corps + '<div class="doc-pied">' + esc(e.pied) + '</div></div>';
  setTimeout(() => window.print(), 150);
}
function texteTech(c) { const t = c.technique || {}; return [t.format, t.papier, t.impression, t.finitions].filter(Boolean).join(' · '); }
const enteteDoc = () => { const e = ent(); return '<div class="doc-tete">' + logoSVG(false) + '<div class="doc-ent"><b style="font-size:13pt">' + esc(e.nom) + '</b><br>' + esc(e.adresse) + (e.tel ? '<br>Tél. : ' + esc(e.tel) : '') + (e.email ? '<br>' + esc(e.email) : '') + '</div></div>'; };
function imprimerAtelier(c) {
  const t = c.technique || {}, case_ = '<span style="display:inline-block;width:13px;height:13px;border:1.5px solid #111;border-radius:3px;vertical-align:-2px;margin-right:6px"></span>';
  const ligneT = (l, v) => '<tr><td style="width:34%;color:#555">' + l + '</td><td><b>' + (v ? esc(v) : '') + '</b></td></tr>';
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() +
    '<div class="doc-titre"><div><h1>FICHE DE TRAVAIL</h1><div style="font-size:15pt;font-weight:800">' + esc(c.numero) + '</div><div>Reçue le ' + dfmt(toDate(c.createdAt) || new Date()) + '</div></div>' +
    '<div style="text-align:right;border:2px solid #F5A623;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">À LIVRER LE</div><b style="font-size:16pt">' + (c.dateLivraison ? dfmt(new Date(c.dateLivraison + 'T00:00')) : '—') + '</b><div style="margin-top:4px">Responsable : <b>' + esc(c.responsable || '—') + '</b></div></div></div>' +
    '<p style="margin:0 0 4px">Client : <b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? ' · ' + esc(c.clientTel) : '') + '</p>' +
    '<table><thead><tr><th>Travail à réaliser</th><th class="num">Quantité</th><th class="num">Fait</th></tr></thead><tbody>' + (c.lignes || []).map(l => '<tr><td style="font-size:13pt">' + esc(l.designation) + '</td><td class="num" style="font-size:14pt;font-weight:800">' + num(l.qte) + '</td><td class="num">' + case_ + '</td></tr>').join('') + '</tbody></table>' +
    '<h3 style="margin:18px 0 6px">Caractéristiques techniques</h3><table><tbody>' + ligneT('Format', t.format) + ligneT('Papier / support', t.papier) + ligneT('Impression', t.impression) + ligneT('Finitions', t.finitions) + '</tbody></table>' +
    '<h3 style="margin:18px 0 6px">Consignes</h3><div style="border:1px solid #ccc;border-radius:8px;min-height:70px;padding:10px">' + esc(c.notes || '') + '</div>' +
    '<h3 style="margin:18px 0 8px">Suivi</h3><div style="display:flex;flex-wrap:wrap;gap:10px 22px">' + ETAPES.slice(1).map(x => '<span>' + case_ + esc(x) + '</span>').join('') + '</div>' +
    '<div class="doc-sign"><div>BAT validé par le client :<br><br>Date et signature</div><div>Contrôle qualité :<br><br>Visa</div></div></div>';
  setTimeout(() => window.print(), 150);
}
function imprimerCloture(k) {
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() + '<div class="doc-titre"><div><h1>CLÔTURE DE CAISSE</h1><div>Journée du ' + dfmt(new Date(k.jour + 'T00:00')) + '</div><div>Clôturée par ' + esc(k.par) + '</div></div></div>' +
    '<table><thead><tr><th>Mode de paiement</th><th class="num">Encaissé</th><th class="num">Dépensé</th></tr></thead><tbody>' + Object.keys(k.modes || {}).map(m => '<tr><td>' + esc(m) + '</td><td class="num">' + fcfa(k.modes[m].e) + '</td><td class="num">' + fcfa(k.modes[m].s) + '</td></tr>').join('') +
    '<tr><td><b>Total</b></td><td class="num"><b>' + fcfa(k.totalEntrees) + '</b></td><td class="num"><b>' + fcfa(k.totalDepenses) + '</b></td></tr></tbody></table>' +
    '<div class="tot"><div><span>Fond de caisse (matin)</span><span>' + fcfa(k.fond) + '</span></div><div><span>Espèces attendues</span><span>' + fcfa(k.attendu) + '</span></div><div><span>Espèces comptées</span><span>' + fcfa(k.compte) + '</span></div><div class="g"><span>ÉCART</span><span>' + (k.ecart > 0 ? '+' : '') + fcfa(k.ecart) + '</span></div></div>' +
    (k.note ? '<p style="margin-top:16px"><b>Observation :</b> ' + esc(k.note) + '</p>' : '') + '<div class="doc-sign"><div>Le caissier</div><div>Le gérant</div></div></div>';
  setTimeout(() => window.print(), 150);
}
function formCloture() {
  const jour = isoJour(new Date()), d0 = debutJour(new Date());
  const pay = S.data.paiements.filter(p => toDate(p.date) >= d0), dep = S.data.depenses.filter(p => toDate(p.date) >= d0);
  const modes = {};
  pay.forEach(p => { const m = p.mode || 'Espèces'; modes[m] = modes[m] || { e: 0, s: 0 }; modes[m].e += num(p.montant); });
  dep.forEach(p => { const m = p.mode || 'Espèces'; modes[m] = modes[m] || { e: 0, s: 0 }; modes[m].s += num(p.montant); });
  const tE = pay.reduce((s, p) => s + num(p.montant), 0), tS = dep.reduce((s, p) => s + num(p.montant), 0);
  const esp = modes['Espèces'] || { e: 0, s: 0 };
  const deja = S.data.clotures.find(x => x.id === jour);
  const precedente = S.data.clotures.find(x => x.id < jour);
  modal({
    titre: 'Clôture de caisse · ' + dfmt(d0),
    corps: (deja ? '<div class="info">La caisse de ce jour a déjà été clôturée par ' + esc(deja.par) + '. Une nouvelle clôture remplacera la précédente.</div>' : '') +
      '<div class="tableau-wrap" style="border:1px solid var(--bord);border-radius:12px;margin-bottom:14px"><table class="tab"><thead><tr><th>Mode</th><th class="num">Encaissé</th><th class="num">Dépensé</th></tr></thead><tbody>' +
      (Object.keys(modes).length ? Object.keys(modes).map(m => '<tr><td>' + esc(m) + '</td><td class="num">' + fcfa(modes[m].e) + '</td><td class="num">' + fcfa(modes[m].s) + '</td></tr>').join('') : '<tr><td colspan="3" class="muet">Aucun mouvement aujourd\'hui.</td></tr>') +
      '<tr><td class="fort">Total</td><td class="num fort">' + fcfa(tE) + '</td><td class="num fort">' + fcfa(tS) + '</td></tr></tbody></table></div><form id="f-clo">' +
      '<div class="ligne-champs">' + champ('Fond de caisse du matin (espèces)', input('fond', deja ? deja.fond : (precedente ? precedente.compte : 0), 'inputmode="numeric"')) + champ('Espèces comptées dans la caisse', input('compte', deja ? deja.compte : '', 'inputmode="numeric" required placeholder="Comptez les billets et pièces"')) + '</div>' +
      '<div class="totaux" id="clo-res"></div>' + champ('Observation (facultatif)', input('note', deja ? deja.note : '', 'placeholder="Ex. : écart expliqué par…"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-clo">' + I('ok') + 'Clôturer la caisse</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-clo', el);
      const calc = () => { const fond = num(v(f, 'fond')), att = fond + esp.e - esp.s, cpt = v(f, 'compte'), ec = num(cpt) - att;
        $('#clo-res', el).innerHTML = '<div>Espèces attendues : <b>' + fcfa(att) + '</b> <span class="muet">(fond + espèces encaissées − dépenses en espèces)</span></div>' + (cpt !== '' ? '<div class="grand" style="color:' + (ec === 0 ? 'var(--vert)' : 'var(--rouge)') + '">Écart : ' + (ec > 0 ? '+' : '') + fcfa(ec) + (ec === 0 ? ' ✓' : ec > 0 ? ' (excédent)' : ' (manquant)') + '</div>' : '');
        return { fond, att, cpt: num(cpt), ec }; };
      f.addEventListener('input', calc); calc();
      $('#b-clo', el).onclick = async () => {
        if (v(f, 'compte') === '') return toast('Indiquez les espèces comptées.', true);
        const r = calc();
        if (r.ec !== 0 && !v(f, 'note') && !await confirmer('Il y a un écart de ' + fcfa(r.ec) + '. Clôturer quand même sans observation ?', 'Clôturer')) return;
        const k = { jour, modes, totalEntrees: tE, totalDepenses: tS, fond: r.fond, attendu: r.att, compte: r.cpt, ecart: r.ec, note: v(f, 'note'), par: S.profil.nom, createdAt: now() };
        ecrire(db.collection('clotures').doc(jour).set(k)); fermer(); toast('Caisse clôturée');
        if (await confirmer('Imprimer le rapport de clôture ?', 'Imprimer')) imprimer('cloture', k);
      };
    }
  });
}
function whatsapp(c, motif) {
  const tel = telWa(c.clientTel); if (!tel) return toast('Pas de numéro pour ce client.', true);
  const e = ent(); let t;
  if (motif === 'prete') t = 'Bonjour ' + c.clientNom + ', votre commande ' + c.numero + ' (' + resumeLignes(c) + ') est PRÊTE chez ' + e.nom + '.' + (reste(c) ? ' Reste à payer : ' + fcfa(reste(c)) + '.' : '') + ' Merci et à bientôt !';
  else t = 'Bonjour ' + c.clientNom + ',\n' + (c.type === 'devis' ? 'Voici votre devis ' : 'Récapitulatif de votre commande ') + c.numero + ' chez ' + e.nom + ' :\n' + (c.lignes || []).map(l => '• ' + l.designation + ' × ' + num(l.qte) + ' = ' + fcfa(num(l.qte) * num(l.pu))).join('\n') + (num(c.remise) ? '\nRemise : −' + fcfa(c.remise) : '') + '\nTOTAL : ' + fcfa(c.total) + (c.type === 'commande' ? '\nPayé : ' + fcfa(c.paye) + ' · Reste : ' + fcfa(reste(c)) : '') + (c.dateLivraison && c.type === 'commande' ? '\nLivraison prévue : ' + dfmt(new Date(c.dateLivraison + 'T00:00')) : '') + '\nMerci pour votre confiance !';
  window.open('https://wa.me/' + tel + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
}

/* ============ Actions (boutons) ============ */
const ACT = {
  deconnexion: async () => { if (await confirmer('Se déconnecter de l\'application ?', 'Se déconnecter')) { fermerTout(); auth.signOut(); } },
  'nouvelle-commande': () => formCommande(null, 'commande'),
  'nouveau-devis': () => formCommande(null, 'devis'),
  'voir-commande': d => detailCommande(d.id),
  'ouvrir-cmd': d => detailCommande(d.id),
  'filtre-cmd': d => { S.f.cmdFiltre = d.k; page(); },
  'nouveau-client': () => formClient(),
  'voir-client': d => detailClient(d.id),
  'nouveau-produit': () => formProduit(),
  'modifier-produit': d => formProduit(S.data.produits.find(p => p.id === d.id)),
  'catalogue-depart': async () => {
    if (!await confirmer('Ajouter ' + CATALOGUE_DEPART.length + ' produits courants d\'imprimerie ? Vous mettrez ensuite vos prix.', 'Ajouter')) return;
    const b = db.batch(); CATALOGUE_DEPART.forEach(x => b.set(db.collection('produits').doc(), { nom: x[0], categorie: x[1], unite: x[2], prix: 0, actif: true, createdAt: now() }));
    ecrire(b.commit(), 'Catalogue de départ ajouté');
  },
  'nouvel-article': () => formArticle(),
  'modifier-article': d => formArticle(S.data.stock.find(a => a.id === d.id)),
  mvt: d => { const a = S.data.stock.find(x => x.id === d.id); if (a) formMouvement(a, d.t); },
  'nouvelle-depense': () => formDepense(),
  cloture: () => formCloture(),
  'imprimer-cloture': d => { const k = S.data.clotures.find(x => x.id === d.id); if (k) imprimer('cloture', k); },
  'suppr-depense': async d => { const x = S.data.depenses.find(y => y.id === d.id); if (x && await confirmer('Supprimer la dépense « ' + x.libelle + ' » (' + fcfa(x.montant) + ') ?', 'Supprimer', true)) ecrire(db.collection('depenses').doc(x.id).delete(), 'Dépense supprimée'); },
  'caisse-p': d => { S.f.caisseP = d.k; page(); },
  'caisse-t': d => { S.f.caisseT = d.k; page(); },
  'export-menu': () => menuExport(),
  'nouvel-employe': () => formEmploye(),
  'modifier-employe': d => formEmploye(S.data.users.find(u => u.id === d.id)),
  'reset-mdp': async () => { try { await auth.sendPasswordResetEmail(S.user.email); toast('E-mail envoyé à ' + S.user.email + ' pour changer le mot de passe.'); } catch (e) { toast('Impossible d\'envoyer l\'e-mail.', true); } },
  installer: async () => { if (!S.installPrompt) return; S.installPrompt.prompt(); await S.installPrompt.userChoice; S.installPrompt = null; page(); },
  sauvegarde: () => { const d = { exporteLe: new Date().toISOString(), entreprise: S.params }; COLL.forEach(c => { d[c] = S.data[c]; }); telecharger('sauvegarde-dg-imprimerie-' + isoJour(new Date()) + '.json', JSON.stringify(d, null, 1), 'application/json'); toast('Sauvegarde téléchargée'); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, el, e);
});

/* ============ Application installable ============ */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installPrompt = e; if (S.route === 'parametres') page(); });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();

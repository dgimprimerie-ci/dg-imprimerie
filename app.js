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
  fleche: '<path d="m9 18 6-6-6-6"/>',
  'fleche-g': '<path d="m15 18-6-6 6-6"/>',
  comptoir: '<path d="M3 9h18l-1.5 11h-15z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  atelier: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  livraison: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  facture: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  calcul: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8"/>'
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
const COLL = ['clients', 'produits', 'commandes', 'paiements', 'stock', 'mouvements', 'depenses', 'clotures', 'achats', 'factures', 'users'];
const S = {
  user: null, profil: null, unsub: [], params: {},
  data: { clients: [], produits: [], commandes: [], paiements: [], stock: [], mouvements: [], depenses: [], clotures: [], achats: [], factures: [], users: [] }, tarif: {}, cpt: null,
  route: 'tableau', f: { cmdFiltre: 'encours', cmdQ: '', cliQ: '', catQ: '', stockQ: '', caisseP: 'mois', caisseT: 'entrees', rapMois: isoJour(new Date()).slice(0, 7), calcQ: 100, prodMoi: '', facT: 'factures', facQ: '' },
  installPrompt: null
};
const ROLES = { admin: 'Administrateur', caissier: 'Caissier / Accueil', operateur: 'Opérateur atelier' };
const ETAPES = ['reçue', 'maquette', 'BAT validé', 'impression', 'finition', 'prête', 'livrée'];
const BADGE_STATUT = { 'reçue': 'b-gris', maquette: 'b-violet', 'BAT validé': 'b-bleu', impression: 'b-orange', finition: 'b-orange', 'prête': 'b-vert', 'livrée': 'b-noir', 'annulée': 'b-rouge', 'en attente': 'b-gris', 'accepté': 'b-vert', 'refusé': 'b-rouge' };
const MODES = ['Espèces', 'Wave', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Virement', 'Chèque'];
const CAT_DEP = ['Papier & consommables', 'Encre & toner', 'Électricité', 'Loyer', 'Salaires', 'Transport', 'Maintenance', 'Internet & téléphone', 'Autre'];
const NAV = [
  { id: 'tableau', lib: 'Accueil', ic: 'accueil', g: 'Opérations', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'comptoir', lib: 'Comptoir', ic: 'comptoir', g: 'Opérations', roles: ['admin', 'caissier'] },
  { id: 'production', lib: 'Atelier', ic: 'atelier', g: 'Opérations', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'livraisons', lib: 'Livraisons', ic: 'livraison', g: 'Opérations', roles: ['admin', 'caissier'] },
  { id: 'commandes', lib: 'Commandes et devis', ic: 'commandes', g: 'Opérations', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'clients', lib: 'Clients', ic: 'clients', g: 'Commercial', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'catalogue', lib: 'Catalogue et tarifs', ic: 'catalogue', g: 'Commercial', roles: ['admin', 'caissier'] },
  { id: 'calculateur', lib: 'Calculateur', ic: 'calcul', g: 'Commercial', roles: ['admin'] },
  { id: 'facturation', lib: 'Facturation', ic: 'facture', g: 'Commercial', roles: ['admin', 'caissier'] },
  { id: 'caisse', lib: 'Caisse et dépenses', ic: 'caisse', g: 'Commercial', roles: ['admin', 'caissier'] },
  { id: 'stock', lib: 'Stock et achats', ic: 'stock', g: 'Commercial', roles: ['admin', 'caissier', 'operateur'] },
  { id: 'rapports', lib: 'Rapports', ic: 'rapports', g: 'Direction', roles: ['admin'] },
  { id: 'equipe', lib: 'Équipe', ic: 'equipe', g: 'Réglages', roles: ['admin'] },
  { id: 'parametres', lib: 'Paramètres', ic: 'reglages', g: 'Réglages', roles: ['admin', 'caissier', 'operateur'] }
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
const du = c => Math.max(0, num(c.total) - num(c.avoirs));
const reste = c => Math.max(0, du(c) - num(c.paye));
function etatPaiement(c) {
  if (c.type === 'devis') return '';
  if (du(c) <= 0) return badge('—', 'b-gris');
  if (num(c.paye) >= du(c)) return badge('Soldé', 'b-vert');
  if (num(c.paye) > 0) return badge('Acompte', 'b-orange');
  return badge('Non payé', 'b-rouge');
}
const enCours = c => c.type === 'commande' && c.statut !== 'livrée' && c.statut !== 'annulée';
const actives = () => S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée');
const client = id => S.data.clients.find(c => c.id === id);
function telWa(t) { let d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (d.length === 10) d = '225' + d; if (d.indexOf('00') === 0) d = d.slice(2); return d; }

async function prochainNumero(type) {
  const an = new Date().getFullYear(), cle = type + '_' + an, pre = ({ devis: 'DV', commande: 'CMD', facture: 'FAC', avoir: 'AV' })[type] || 'DOC';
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
  const rafraichir = () => { clearTimeout(attente); attente = setTimeout(() => { if (enSaisie()) { S.aRafraichir = true; return; } page(); }, 60); };
  const opts = { serverTimestamps: 'estimate' };
  COLL.forEach(c => {
    if (c === 'users' && !estAdmin()) return;
    let q = db.collection(c);
    if (c === 'clotures' && role() === 'operateur') return;
    if ((c === 'achats' || c === 'factures') && role() === 'operateur') return;
    if (['commandes', 'paiements', 'mouvements', 'depenses', 'clotures', 'achats', 'factures'].indexOf(c) >= 0) q = q.orderBy('createdAt', 'desc').limit(3000);
    S.unsub.push(q.onSnapshot(snap => {
      S.data[c] = snap.docs.map(d => Object.assign({ id: d.id }, d.data(opts)));
      rafraichir();
    }, err => console.warn(c, err)));
  });
  S.unsub.push(db.collection('parametres').doc('entreprise').onSnapshot(d => { S.params = d.exists ? d.data() : {}; }, () => {}));
  S.unsub.push(db.collection('parametres').doc('tarif').onSnapshot(d => { S.tarif = d.exists ? d.data() : {}; rafraichir(); }, () => {}));
  S.unsub.push(db.collection('users').doc(S.user.uid).onSnapshot(d => {
    if (!d.exists || d.data().actif !== true) { auth.signOut(); return; }
    S.profil = Object.assign({ id: d.id }, d.data());
  }, () => {}));
}

/* Ne pas redessiner la page pendant qu'on tape dans un champ : on attend la fin de la saisie */
const enSaisie = () => { const a = document.activeElement, c = $('#contenu'); return !!(a && c && c.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'search'); };
document.addEventListener('focusout', () => setTimeout(() => { if (S.aRafraichir && !enSaisie()) { S.aRafraichir = false; page(); } }, 120));

/* ============ Coque & navigation ============ */
function coque() {
  const items = NAV.filter(n => peut(n.id));
  const p = S.profil, groupes = [];
  items.forEach(n => { let g = groupes.find(x => x.g === n.g); if (!g) groupes.push(g = { g: n.g, l: [] }); g.l.push(n); });
  const bas = (peut('comptoir') ? ['tableau', 'comptoir', 'production', 'caisse'] : ['tableau', 'production', 'stock', 'commandes']).filter(peut).slice(0, 4);
  const court = { tableau: 'Accueil', comptoir: 'Comptoir', production: 'Atelier', caisse: 'Caisse', stock: 'Stock', commandes: 'Commandes' };
  $('#app').innerHTML = '<div class="shell"><aside class="sidebar"><div class="logo">' + logoSVG(true) + '</div><nav class="nav" aria-label="Menu principal">' +
    groupes.map(g => '<p class="grp">' + esc(g.g) + '</p>' + g.l.map(n => '<a href="#/' + n.id + '" data-nav="' + n.id + '">' + I(n.ic) + '<span>' + n.lib + '</span></a>').join('')).join('') +
    '</nav><div class="moi"><div class="avatar">' + esc(initiales(p.nom)) + '</div><div class="infos"><div class="nom">' + esc(p.nom) + '</div><div class="role">' + esc(ROLES[p.role] || '') + '</div></div>' +
    '<button class="btn-icone" data-act="deconnexion" aria-label="Se déconnecter" title="Se déconnecter">' + I('sortie') + '</button></div></aside>' +
    '<div class="main"><header class="topbar">' + marqueSVG() + '<button class="btn-icone" data-act="deconnexion" aria-label="Se déconnecter">' + I('sortie') + '</button></header>' +
    '<main class="contenu" id="contenu"></main></div>' +
    '<nav class="bottomnav" aria-label="Menu mobile">' +
    bas.map(id => { const n = NAV.find(x => x.id === id); return '<a href="#/' + id + '" data-nav="' + id + '">' + I(n.ic) + '<span>' + court[id] + '</span></a>'; }).join('') +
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
    (peut('comptoir') ? btn('Atelier', 'aller', 'btn-clair', 'atelier', ' data-r="production"') + btn('Nouvelle prise en charge', 'aller', 'btn-orange', 'comptoir', ' data-r="comptoir"') : btn('Atelier', 'aller', 'btn-orange', 'atelier', ' data-r="production"'))) +
    '<div class="grille g4" style="margin-bottom:16px">' +
    (voirArgent ? stat('Encaissé aujourd\'hui', fcfa(jour), pay.filter(p => toDate(p.date) >= auj).length + ' paiement(s)', 'argent', ['#E5F5EC', '#176b3b']) +
      stat('Encaissé ce mois', fcfa(moisT), MOIS[new Date().getMonth()] + ' ' + new Date().getFullYear(), 'caisse', ['#FFF4E0', '#8a4f00']) : '') +
    stat('Commandes en cours', cours.length, cours.filter(c => c.statut === 'prête').length + ' prête(s) à livrer', 'commandes', ['#E8F0FC', '#164f96']) +
    (voirArgent ? stat('Reste à encaisser', fcfa(impayes), nbImp + ' commande(s) non soldée(s)', 'alerte', ['#FDECEC', '#a11f1f'])
      : stat('Alertes stock', alertes.length, 'article(s) sous le seuil', 'stock', ['#FDECEC', '#a11f1f'])) +
    '</div><div class="grille g-tableau">' +
    '<div class="carte"><div class="carte-pad" style="padding-bottom:6px;display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Travaux en cours</h2><a href="#/production">Voir l\'atelier</a></div>' +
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
  return entete('Commandes et devis', S.data.commandes.filter(enCours).length + ' commande(s) en cours',
    (role() !== 'operateur' ? btn('Saisie manuelle', 'nouvelle-commande', 'btn-clair', 'modifier') + btn('Comptoir', 'aller', 'btn-orange', 'comptoir', ' data-r="comptoir"') : '')) +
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
    (argent ? '<div class="totaux">' + (num(c.remise) ? '<div>Remise : −' + fcfa(c.remise) + '</div>' : '') + '<div class="grand">Total : ' + fcfa(c.total) + '</div>' + (num(c.avoirs) ? '<div>Avoirs : −' + fcfa(c.avoirs) + '</div>' : '') + (c.factureNumero ? '<div class="muet">Facture ' + esc(c.factureNumero) + '</div>' : '') +
      (!devis ? '<div>Payé : <b style="color:var(--vert)">' + fcfa(c.paye) + '</b> · Reste : <b style="color:' + (reste(c) ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(reste(c)) + '</b></div>' : '') + '</div>' : '') +
    (texteTech(c) ? '<div class="info" style="background:#F4F2EE;color:var(--texte)"><b>Fiche technique :</b> ' + esc(texteTech(c)) + '</div>' : '') +
    (c.notes ? '<div class="info" style="background:#F4F2EE;color:var(--texte)"><b>Notes :</b> ' + esc(c.notes) + '</div>' : '') +
    (!devis && argent ? '<h3 style="font-size:15px;margin:6px 0 8px">Paiements</h3>' + (pays.length ? pays.map(p => '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #F0EDE8"><div><b>' + fcfa(p.montant) + '</b> <span class="muet">· ' + esc(p.mode) + (p.note ? ' · ' + esc(p.note) : '') + '</span><div class="muet">' + dhfmt(toDate(p.date)) + ' · ' + esc(p.par || '') + '</div></div><div style="display:flex;gap:4px"><button class="btn-icone" data-recu="' + p.id + '" aria-label="Imprimer le reçu" title="Reçu">' + I('imprimer') + '</button>' + (estAdmin() ? '<button class="btn-icone" data-suppr-pay="' + p.id + '" aria-label="Supprimer ce paiement" title="Supprimer">' + I('supprimer') + '</button>' : '') + '</div></div>').join('') : '<p class="muet" style="margin:0 0 10px">Aucun paiement enregistré.</p>') : '');
  const pied = [];
  if (estAdmin() || (role() === 'caissier' && c.statut !== 'livrée' && !c.factureId)) pied.push('<button class="btn btn-clair btn-petit" data-a="modifier">' + I('modifier') + 'Modifier</button>');
  if (!devis && c.statut !== 'annulée') pied.push('<button class="btn btn-clair btn-petit" data-a="atelier">' + I('commandes') + 'Fiche atelier</button>');
  if (argent) pied.push('<button class="btn btn-clair btn-petit" data-a="imprimer">' + I('imprimer') + (devis ? 'Imprimer le devis' : c.factureId ? 'Facture ' + esc(c.factureNumero || '') : 'Émettre la facture') + '</button>');
  if (!devis && argent && c.factureId) pied.push('<button class="btn btn-clair btn-petit" data-a="avoir">Avoir</button>');
  if (!devis && argent && c.statut === 'prête') pied.push('<button class="btn btn-orange btn-petit" data-a="livrer">' + I('livraison') + 'Remettre au client</button>');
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
          if (s === 'livrée' && role() !== 'operateur') { fermer(); formLivraison(c); return; }
          fermer(); setTimeout(() => detailCommande(id), 200); passerEtape(c, s);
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
        else if (act === 'imprimer') {
          if (devis) imprimer('devis', c);
          else if (c.factureId) { const f = S.data.factures.find(x => x.id === c.factureId); if (f) imprimerFacture(f); else toast('Facture en cours de chargement, réessayez.', true); }
          else if (await confirmer('Émettre la facture définitive de ' + c.numero + ' (' + fcfa(c.total) + ') ? Une fois émise, elle ne pourra plus être modifiée : une erreur se corrigera par un avoir.', 'Émettre la facture')) { const f = await emettreFacture(c); fermer(); if (f) imprimerFacture(f); }
        }
        else if (act === 'avoir') { const f = S.data.factures.find(x => x.id === c.factureId); if (f) { fermer(); formAvoir(f); } }
        else if (act === 'livrer') { fermer(); formLivraison(c); }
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
    l.map(c => { const s = statsClient(c.id); return '<tr class="clic" data-act="voir-client" data-id="' + c.id + '"><td><div class="fort">' + esc(c.nom) + (num(c.remisePct) ? ' ' + badge('−' + fq(c.remisePct) + ' %', 'b-bleu') : '') + '</div><div class="muet">' + esc(TYPES_CLI[c.type] || 'Client') + (c.entreprise ? ' · ' + esc(c.entreprise) : '') + '</div></td><td>' + esc(c.tel || '—') + '</td><td class="num">' + s.nb + '</td>' + (argent ? '<td class="num">' + fcfa(s.total) + '</td><td class="num' + (s.reste ? ' fort' : '') + '" style="' + (s.reste ? 'color:var(--rouge)' : '') + '">' + fcfa(s.reste) + '</td>' : '') + '</tr>'; }).join('') +
    '</tbody></table></div><div class="liste-mobile">' + l.map(c => { const s = statsClient(c.id); return '<button class="item" data-act="voir-client" data-id="' + c.id + '"><div class="haut"><div style="display:flex;gap:10px;align-items:center"><div class="avatar" style="width:38px;height:38px">' + esc(initiales(c.nom)) + '</div><div><div class="titre">' + esc(c.nom) + '</div><div class="muet">' + esc(c.tel || 'Pas de téléphone') + '</div></div></div>' + (argent && s.reste ? badge('Doit ' + fcfa(s.reste), 'b-rouge') : '') + '</div></button>'; }).join('') + '</div>';
}
POST.clients = c => { const q = $('#q-cli', c); q.oninput = () => { S.f.cliQ = q.value; $('#liste-cli').innerHTML = listeClients(); }; };
function formClient(x) {
  x = x || {};
  modal({
    titre: x.id ? 'Modifier le client' : 'Nouveau client',
    corps: '<form id="f-cli">' + champ('Nom complet ou raison sociale', input('nom', x.nom, 'required')) +
      '<div class="ligne-champs">' + champ('Téléphone / WhatsApp', input('tel', x.tel, 'type="tel" inputmode="tel" placeholder="07 00 00 00 00"')) + champ('Entreprise / école (facultatif)', input('entreprise', x.entreprise)) + '</div>' +
      '<div class="ligne-champs">' + champ('E-mail (facultatif)', input('email', x.email, 'type="email"')) + champ('Adresse / quartier', input('adresse', x.adresse)) + '</div>' +
      '<div class="ligne-champs">' + champ('Type de client', select('type', Object.keys(TYPES_CLI).map(k => ({ v: k, l: TYPES_CLI[k] })), x.type || 'particulier')) + champ('Remise permanente, tarif conventionné (%)', input('remisePct', x.remisePct || '', (estAdmin() ? '' : 'disabled ') + 'inputmode="decimal" placeholder="0"')) + '</div></form>',
    pied: (x.id && estAdmin() ? '<button class="btn btn-danger" id="b-del-cli" style="margin-right:auto">' + I('supprimer') + 'Supprimer</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-cli">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-cli', el).onclick = () => {
        const f = $('#f-cli', el), d = { nom: v(f, 'nom'), tel: v(f, 'tel'), whatsapp: v(f, 'tel'), entreprise: v(f, 'entreprise'), email: v(f, 'email'), adresse: v(f, 'adresse'), type: v(f, 'type'), updatedAt: now() };
        if (estAdmin()) d.remisePct = num(v(f, 'remisePct'));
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
      fermer(); if (a.dataset.a === 'mod') formClient(c); else if (peut('comptoir')) { S.cpt = null; cptInit(); S.cpt.clientNom = c.nom; S.cpt.clientTel = c.tel || ''; location.hash = '#/comptoir'; } else formCommande(null, 'commande', c);
    })
  });
}

/* ----- Catalogue (ancien catalogue de départ, gardé pour compatibilité) ----- */
const CATALOGUE_DEPART = [['Cartes de visite (boîte de 100)', 'Petits formats', 'boîte'], ['Flyers A5 (le cent)', 'Petits formats', 'cent'], ['Affiche A3', 'Grands formats', 'unité'], ['Banderole (m²)', 'Grands formats', 'm²'], ['Kakémono / roll-up', 'Grands formats', 'unité'],
  ['Photocopie N&B A4', 'Reprographie', 'page'], ['Impression couleur A4', 'Reprographie', 'page'], ['Reliure spirale', 'Finition', 'unité'], ['Plastification A4', 'Finition', 'unité'], ['Bulletins scolaires', 'Scolaire', 'unité'], ['Cahiers personnalisés', 'Scolaire', 'unité'],
  ['Carnets de reçus / factures', 'Administratif', 'carnet'], ['Tampon / cachet', 'Administratif', 'unité'], ['T-shirt personnalisé', 'Textile & objets', 'unité'], ['Conception graphique / maquette', 'Services', 'forfait'], ['Mémoire (impression + reliure)', 'Scolaire', 'unité']];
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
      [['commandes', 'Toutes les commandes et devis'], ['factures', 'Factures et avoirs'], ['achats', 'Achats'], ['paiements', 'Tous les paiements'], ['depenses', 'Toutes les dépenses'], ['clients', 'Liste des clients'], ['stock', 'État du stock']].map(x => '<button class="btn btn-clair" style="justify-content:flex-start" data-x="' + x[0] + '">' + I('telecharger') + x[1] + '</button>').join('') + '</div>',
    ouvert: (el) => el.addEventListener('click', e => {
      const b = e.target.closest('[data-x]'); if (!b) return; const k = b.dataset.x, j = isoJour(new Date());
      if (k === 'commandes') csv('commandes-' + j + '.csv', ['Numéro', 'Type', 'Date', 'Client', 'Téléphone', 'Travaux', 'Statut', 'Total', 'Payé', 'Reste', 'Livraison', 'Responsable'], S.data.commandes.map(c => [c.numero, c.type, dfmt(toDate(c.createdAt)), c.clientNom, c.clientTel, resumeLignes(c), c.statut, num(c.total), num(c.paye), c.type === 'devis' ? '' : reste(c), c.dateLivraison, c.responsable]));
      if (k === 'factures') csv('factures-' + j + '.csv', ['Numéro', 'Type', 'Date', 'Client', 'Commande', 'Montant', 'Motif'], S.data.factures.map(x => [x.numero, x.type, dfmt(toDate(x.date)), x.clientNom, x.commandeNumero, x.type === 'avoir' ? -num(x.montant) : num(x.total), x.motif || '']));
      if (k === 'achats') csv('achats-' + j + '.csv', ['Date', 'Article', 'Fournisseur', 'Quantité', 'Unité', 'Montant', 'Prix unitaire'], S.data.achats.map(x => [dfmt(toDate(x.createdAt)), x.articleNom, x.fournisseur, num(x.quantite), x.unite, num(x.montant), num(x.prixUnitaire)]));
      if (k === 'paiements') csv('paiements-' + j + '.csv', ['Date', 'Commande', 'Client', 'Montant', 'Mode', 'Note', 'Encaissé par'], S.data.paiements.map(p => [dhfmt(toDate(p.date)), p.numero, p.clientNom, num(p.montant), p.mode, p.note, p.par]));
      if (k === 'depenses') csv('depenses-' + j + '.csv', ['Date', 'Libellé', 'Catégorie', 'Montant', 'Mode', 'Par'], S.data.depenses.map(p => [dhfmt(toDate(p.date)), p.libelle, p.categorie, num(p.montant), p.mode, p.par]));
      if (k === 'clients') csv('clients-' + j + '.csv', ['Nom', 'Téléphone', 'Entreprise', 'E-mail', 'Adresse', 'Nb commandes', 'Chiffre total', 'Reste dû'], S.data.clients.map(c => { const s = statsClient(c.id); return [c.nom, c.tel, c.entreprise, c.email, c.adresse, s.nb, s.total, s.reste]; }));
      if (k === 'stock') csv('stock-' + j + '.csv', ['Article', 'Catégorie', 'Unité', 'Quantité', 'Seuil', 'Prix unitaire', 'Valeur'], S.data.stock.map(a => [a.nom, a.categorie, a.unite, num(a.quantite), num(a.seuil), puArticle(a), Math.round(num(a.quantite) * puArticle(a))]));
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
    (a ? '<div class="carte carte-pad"><h2>Calcul des prix</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Main-d\'œuvre ' + fcfa(tarif().tauxHoraire) + ' / h · frais généraux ' + fq(tarif().fraisPct) + ' % · marge ' + fq(tarif().margePct) + ' % · gâche ' + fq(tarif().gachePct) + ' % · arrondi ' + fcfa(tarif().arrondi) + '</p>' + btn('Modifier les paramètres de calcul', 'tarif', 'btn-clair', 'calcul') + '</div>' : '') +
    (a ? '<div class="carte carte-pad"><h2>Sauvegarde</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Téléchargez une copie complète de vos données (à faire chaque mois et à garder sur clé USB ou Google Drive).</p>' + btn('Télécharger la sauvegarde', 'sauvegarde', 'btn-clair', 'telecharger') + '</div>' : '') + '</div></div>';
};
POST.parametres = c => {
  const f = $('#f-ent', c); if (!f || !estAdmin()) return;
  f.onsubmit = e => { e.preventDefault(); const d = {}; ['nom', 'adresse', 'tel', 'email', 'rccm', 'pied'].forEach(k => d[k] = v(f, k)); ecrire(db.collection('parametres').doc('entreprise').set(d, { merge: true })); S.params = Object.assign({}, S.params, d); toast('Informations enregistrées'); };
};
PAGES.plus = function () {
  return entete('Menu', '') + '<div class="menu-plus">' + NAV.filter(n => peut(n.id)).map(n => '<a href="#/' + n.id + '">' + I(n.ic) + '<span>' + n.lib + '</span></a>').join('') + '</div>';
};

/* ============ LOT 1 · Moteur de prix ============ */
const TARIF_DEF = { tauxHoraire: 1500, fraisPct: 10, margePct: 35, gachePct: 3, arrondi: 50, urgencePct: 25, acomptePct: 50, margeMinPct: 10 };
const tarif = () => Object.assign({}, TARIF_DEF, S.tarif || {});
const article = id => S.data.stock.find(a => a.id === id);
const puArticle = a => !a ? 0 : (num(a.prixUnitaire) || num(a.prixAchat));
/* Arrondi commercial : au pas choisi, mais à 5 F près pour les petits montants (une photocopie reste à 25 F, pas 50 F) */
const arrondir = (x, pas) => { pas = num(pas) || 1; if (x < pas * 10) pas = Math.min(pas, x < 100 ? 5 : 25); return Math.ceil(Math.round(x * 100) / 100 / pas) * pas; };
const fq = x => (Math.round(x * 100) / 100).toLocaleString('fr-FR');
const aRecette = p => { const k = (p && p.calc) || {}; return !!((k.papiers || []).length || k.encreNB || k.encreCoul || (k.unites || []).length || num(k.minutes) || num(k.minutesFixe) || (k.options || []).length); };
function prixPalier(p, q) {
  let pu = num(p.prix);
  (p.paliers || []).filter(x => num(x.min) > 0 && num(x.prix) > 0).sort((a, b) => num(a.min) - num(b.min)).forEach(x => { if (q >= num(x.min)) pu = num(x.prix); });
  return pu;
}
function cfgDefaut(p) {
  const k = (p && p.calc) || {};
  return { qte: 1, pages: 1, rv: false, couleur: !!k.couleurDef || (!k.encreNB && !!k.encreCoul), papierId: (k.papiers || [])[0] || '', options: [], urgent: false };
}
/* Calcule le coût de revient et le prix d'une ligne : p = service du catalogue, cfg = configuration, cli = client (remise) */
function calculer(p, cfg, cli) {
  const T = tarif(), k = p.calc || {}, det = [], conso = {};
  const q = Math.max(1, Math.round(num(cfg.qte)) || 1);
  const pages = k.pagesVar ? Math.max(1, Math.round(num(cfg.pages)) || 1) : 1;
  const rv = !!(k.rv && cfg.rv), poses = Math.max(1, num(k.poses) || 1), g = 1 + num(T.gachePct) / 100;
  const ligne = (lib, id, qte) => {
    const a = article(id); if (!a || !(qte > 0)) return;
    conso[id] = (conso[id] || 0) + qte;
    det.push({ lib: lib, info: fq(qte) + ' ' + (a.unite || '') + ' × ' + fcfa(puArticle(a)), m: qte * puArticle(a) });
  };
  let feuilles = 0, faces = 0;
  const papierId = cfg.papierId || (k.papiers || [])[0] || '';
  const encreId = cfg.couleur ? k.encreCoul : k.encreNB;
  if (papierId || encreId) {
    /* La gâche s'ajoute en feuilles entières, sans doubler le coût d'un petit tirage (1 copie = 1 feuille) */
    const avecGache = n => n + Math.round(n * (g - 1));
    feuilles = avecGache(Math.ceil(q * (rv ? Math.ceil(pages / 2) : pages) / poses));
    faces = avecGache(Math.ceil(q * pages / poses));
    if (papierId) ligne('Papier', papierId, feuilles);
    if (encreId) ligne(cfg.couleur ? 'Impression couleur' : 'Impression noir et blanc', encreId, faces * (num(k.coefFace) || 1));
  }
  (k.unites || []).forEach(u => { const a = article(u.articleId); if (a) ligne(a.nom, u.articleId, num(u.qte) * q); });
  let minutes = num(k.minutes) * q * (k.pagesVar && k.minutesParPage ? pages : 1) + num(k.minutesFixe);
  (k.options || []).forEach(o => {
    if ((cfg.options || []).indexOf(o.nom) < 0) return;
    if (o.articleId) ligne(o.nom, o.articleId, num(o.qte) * q);
    minutes += num(o.minutes) * q;
  });
  if (minutes > 0) det.push({ lib: 'Main-d\'œuvre', info: fq(minutes) + ' min × ' + fcfa(T.tauxHoraire) + ' / h', m: minutes / 60 * num(T.tauxHoraire) });
  const matiere = det.reduce((s, x) => s + x.m, 0), frais = matiere * num(T.fraisPct) / 100, cout = matiere + frais;
  const margePct = (k.margePct !== '' && k.margePct != null && !isNaN(parseFloat(k.margePct))) ? num(k.margePct) : num(T.margePct);
  const urg = cfg.urgent ? 1 + num(T.urgencePct) / 100 : 1;
  const conseille = cout > 0 ? arrondir(cout * (1 + margePct / 100) * urg, T.arrondi) : 0;
  /* Prix public : au nombre de pages si le service se vend à la page ; le prix couleur est distinct du noir et blanc */
  const nbUnites = k.pagesVar && /page/i.test(p.unite || '') ? q * pages : q, bicolore = !!(k.encreNB && k.encreCoul);
  const pub = (bicolore && cfg.couleur ? num(p.prixCouleur) : prixPalier(p, nbUnites)) * nbUnites * urg;
  const base = pub > 0 ? pub : conseille;
  const remisePct = cli ? num(cli.remisePct) : 0;
  const remise = Math.round(base * remisePct / 100);
  const final = base > 0 ? arrondir(base - remise, T.arrondi) : 0;
  const plancher = cout * (1 + num(T.margeMinPct) / 100);
  return { q, pages, rv, det, matiere, frais, cout, margePct, conseille, pub, base, remisePct, remise, final, pu: final / q, plancher,
    sousPlancher: cout > 0 && final > 0 && final < plancher, feuilles, faces, conso, recette: aRecette(p), margeReelle: cout > 0 && final > 0 ? (final - cout) / cout * 100 : null };
}
function designer(p, cfg, r) {
  const k = p.calc || {}, bits = [];
  if (k.encreNB && k.encreCoul) bits.push(cfg.couleur ? 'couleur' : 'noir et blanc');
  if (k.rv) bits.push(cfg.rv ? 'recto-verso' : 'recto');
  if (k.pagesVar && r.pages > 1) bits.push(r.pages + ' pages');
  const pap = article(cfg.papierId); if (pap && (k.papiers || []).length > 1) bits.push(pap.nom);
  (cfg.options || []).forEach(o => bits.push(o));
  if (cfg.urgent) bits.push('urgent');
  return p.nom + (bits.length ? ' · ' + bits.join(', ') : '');
}
function techniqueDe(p, cfg) {
  const k = p.calc || {}, pap = article(cfg.papierId);
  return { format: k.format || '', papier: pap ? pap.nom : '', impression: (k.encreNB || k.encreCoul) ? ((k.rv && cfg.rv ? 'Recto-verso ' : 'Recto ') + (cfg.couleur ? 'couleur' : 'noir & blanc')) : '', finitions: (cfg.options || []).join(', ') };
}
const detailCout = r => '<table class="det"><tbody>' + r.det.map(x => '<tr><td>' + esc(x.lib) + '<div class="muet">' + esc(x.info) + '</div></td><td class="num">' + fcfa(x.m) + '</td></tr>').join('') +
  '<tr><td>Frais généraux (' + fq(tarif().fraisPct) + ' %)</td><td class="num">' + fcfa(r.frais) + '</td></tr>' +
  '<tr class="fort"><td>Coût de revient</td><td class="num">' + fcfa(r.cout) + '</td></tr>' +
  '<tr><td>Prix conseillé (marge ' + fq(r.margePct) + ' %)</td><td class="num">' + fcfa(r.conseille) + '</td></tr>' +
  (r.pub > 0 ? '<tr><td>Prix public du catalogue</td><td class="num">' + fcfa(r.pub) + '</td></tr>' : '') +
  (r.margeReelle != null ? '<tr><td>Marge réelle</td><td class="num" style="color:' + (r.sousPlancher ? 'var(--rouge)' : 'var(--vert)') + '">' + fq(r.margeReelle) + ' %</td></tr>' : '') + '</tbody></table>';

/* ============ Statuts, stock automatique ============ */
function changerStatut(c, s, extra) {
  const b = db.batch();
  const maj = Object.assign({ statut: s, updatedAt: now(), historique: FV.arrayUnion({ statut: s, le: new Date().toISOString(), par: S.profil.nom }) }, extra || {});
  if (!c.stockDeduit && ETAPES.indexOf(s) >= ETAPES.indexOf('impression')) {
    const tot = {};
    (c.lignes || []).forEach(l => Object.keys(l.conso || {}).forEach(id => { tot[id] = (tot[id] || 0) + num(l.conso[id]); }));
    const ids = Object.keys(tot).filter(id => article(id));
    ids.forEach(id => {
      const q = Math.round(tot[id] * 100) / 100;
      b.update(db.collection('stock').doc(id), { quantite: FV.increment(-q), updatedAt: now() });
      b.set(db.collection('mouvements').doc(), { articleId: id, articleNom: article(id).nom, type: 'sortie', qte: q, motif: 'Commande ' + c.numero, auto: true, par: S.profil.nom, createdAt: now() });
    });
    if (ids.length) maj.stockDeduit = true;
  }
  b.update(db.collection('commandes').doc(c.id), maj);
  return ecrire(b.commit());
}
async function passerEtape(c, s) {
  changerStatut(c, s);
  toast('Statut : ' + s + (!c.stockDeduit && ETAPES.indexOf(s) >= ETAPES.indexOf('impression') && (c.lignes || []).some(l => l.conso && Object.keys(l.conso).length) ? ' · stock mis à jour' : ''));
  if (s === 'prête' && c.clientTel && await confirmer('La commande ' + c.numero + ' est prête. Prévenir le client sur WhatsApp ?', 'Prévenir le client')) whatsapp(c, 'prete');
}

/* ============ Comptoir ============ */
function cptInit() {
  if (!S.cpt) S.cpt = { clientNom: '', clientTel: '', fam: '', q: '', serviceId: '', cfg: null, lignes: [], remise: '', dateLivraison: '', acompte: '', mode: 'Espèces', notes: '', ouvert: false };
  return S.cpt;
}
const cliDe = nom => nom ? S.data.clients.find(x => norm(x.nom) === norm(nom)) : null;
const TYPES_CLI = { particulier: 'Particulier', entreprise: 'Entreprise / administration', etablissement: 'Établissement scolaire', auteur: 'Auteur' };
PAGES.comptoir = function () {
  cptInit();
  return entete('Comptoir', 'Nouvelle prise en charge, du client à la facture', btn('Ligne libre', 'cpt-libre', 'btn-clair', 'plus') + btn('Tout effacer', 'cpt-vider', 'btn-clair', 'x')) +
    '<div class="cpt"><div class="cpt-g">' +
    '<section class="carte carte-pad"><h2><span class="pas">1</span>Client</h2><datalist id="dl-cpt-cli">' + S.data.clients.map(x => '<option value="' + esc(x.nom) + '">').join('') + '</datalist>' +
    '<div class="ligne-champs">' + champ('Nom du client', '<input id="cpt-nom" list="dl-cpt-cli" autocomplete="off" placeholder="Nom, école, entreprise…" value="' + esc(S.cpt.clientNom) + '">') +
    champ('Téléphone / WhatsApp', '<input id="cpt-tel" type="tel" inputmode="tel" placeholder="07 00 00 00 00" value="' + esc(S.cpt.clientTel) + '">') + '</div><div id="cpt-cli-info"></div></section>' +
    '<section class="carte carte-pad"><h2><span class="pas">2</span>Service</h2><label class="recherche" style="margin-bottom:10px">' + I('loupe') + '<input id="cpt-q" type="search" placeholder="Chercher un service…" value="' + esc(S.cpt.q) + '" aria-label="Chercher un service"></label><div id="cpt-fam" class="puces" style="margin-bottom:12px"></div><div id="cpt-services" class="svc-grille"></div></section>' +
    '<section class="carte carte-pad" id="cpt-config"></section></div>' +
    '<div class="cpt-d"><section class="carte carte-pad cpt-panier" id="cpt-panier"></section></div></div>';
};
function cptClient() { return cliDe(S.cpt.clientNom); }
function cptRendreClient() {
  const el = $('#cpt-cli-info'); if (!el) return;
  const c = cptClient();
  if (!S.cpt.clientNom) { el.innerHTML = '<p class="muet" style="margin:0">Tapez le nom : un client connu est reconnu, sinon il sera créé.</p>'; return; }
  if (!c) { el.innerHTML = '<p style="margin:0">' + badge('Nouveau client', 'b-bleu') + ' <span class="muet">sera créé à l\'enregistrement</span></p>'; return; }
  const s = statsClient(c.id);
  el.innerHTML = '<p style="margin:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + badge(TYPES_CLI[c.type] || 'Client', 'b-gris') + (num(c.remisePct) ? badge('Tarif conventionné −' + fq(c.remisePct) + ' %', 'b-bleu') : '') +
    badge(s.nb + ' commande(s)', 'b-gris') + (s.reste ? badge('Doit ' + fcfa(s.reste), 'b-rouge') : '') + '</p>';
}
function cptServices() {
  const q = norm(S.cpt.q), f = S.cpt.fam;
  return S.data.produits.filter(p => p.actif !== false && (!f || (p.categorie || 'Divers') === f) && (!q || norm(p.nom + ' ' + p.categorie).indexOf(q) >= 0)).sort((a, b) => a.nom.localeCompare(b.nom));
}
function cptRendreServices() {
  const fams = Array.from(new Set(S.data.produits.filter(p => p.actif !== false).map(p => p.categorie || 'Divers'))).sort();
  $('#cpt-fam').innerHTML = ['', ...fams].map(x => '<button class="puce' + (S.cpt.fam === x ? ' actif' : '') + '" data-act="cpt-fam" data-k="' + esc(x) + '">' + esc(x || 'Tous') + '</button>').join('');
  const l = cptServices();
  $('#cpt-services').innerHTML = l.length ? l.map(p => '<button class="svc' + (S.cpt.serviceId === p.id ? ' actif' : '') + '" data-act="cpt-svc" data-id="' + p.id + '"><b>' + esc(p.nom) + '</b><span>' + (num(p.prix) ? fcfa(p.prix) + ' / ' + esc(p.unite || 'unité') : (aRecette(p) ? 'prix calculé' : 'prix à saisir')) + '</span></button>').join('')
    : '<p class="muet" style="margin:0">Aucun service. ' + (estAdmin() ? 'Installez les services DG depuis le Catalogue.' : '') + '</p>';
}
function cptRendreConfig() {
  const el = $('#cpt-config'); if (!el) return;
  const p = S.data.produits.find(x => x.id === S.cpt.serviceId);
  if (!p) { el.innerHTML = '<h2><span class="pas">3</span>Configuration</h2><p class="muet" style="margin:0">Choisissez un service ci-dessus.</p>'; return; }
  const k = p.calc || {}, cfg = S.cpt.cfg || (S.cpt.cfg = cfgDefaut(p));
  const bascule = (lib, cle, val) => '<button class="puce' + (cfg[cle] === val ? ' actif' : '') + '" data-act="cpt-set" data-k="' + cle + '" data-v="' + val + '">' + lib + '</button>';
  el.innerHTML = '<h2><span class="pas">3</span>' + esc(p.nom) + '</h2>' +
    '<div class="ligne-champs">' + champ(k.pagesVar ? 'Nombre d\'exemplaires' : 'Quantité (' + esc(p.unite || 'unité') + ')', '<input id="cpt-qte" type="number" inputmode="numeric" min="1" value="' + esc(cfg.qte) + '">') +
    (k.pagesVar ? champ('Pages par exemplaire', '<input id="cpt-pages" type="number" inputmode="numeric" min="1" value="' + esc(cfg.pages) + '">') : '') + '</div>' +
    ((k.papiers || []).length > 1 ? champ('Papier', '<select id="cpt-papier">' + k.papiers.map(id => { const a = article(id); return a ? '<option value="' + id + '"' + (cfg.papierId === id ? ' selected' : '') + '>' + esc(a.nom) + '</option>' : ''; }).join('') + '</select>') : '') +
    '<div class="choix">' + (k.encreNB && k.encreCoul ? '<div class="puces">' + bascule('Noir et blanc', 'couleur', false) + bascule('Couleur', 'couleur', true) + '</div>' : '') +
    (k.rv ? '<div class="puces">' + bascule('Recto', 'rv', false) + bascule('Recto-verso', 'rv', true) + '</div>' : '') +
    '<div class="puces">' + bascule('Délai normal', 'urgent', false) + bascule('Urgent (+' + fq(tarif().urgencePct) + ' %)', 'urgent', true) + '</div></div>' +
    ((k.options || []).length ? '<p class="lbl">Finitions</p><div class="puces" style="margin-bottom:12px">' + k.options.map(o => '<button class="puce' + ((cfg.options || []).indexOf(o.nom) >= 0 ? ' actif' : '') + '" data-act="cpt-opt" data-k="' + esc(o.nom) + '">' + esc(o.nom) + '</button>').join('') + '</div>' : '') +
    '<div id="cpt-prix"></div>';
  cptMajPrix();
  const qi = $('#cpt-qte'), pi = $('#cpt-pages'), pa = $('#cpt-papier');
  if (qi) qi.oninput = () => { cfg.qte = qi.value; cptMajPrix(); };
  if (pi) pi.oninput = () => { cfg.pages = pi.value; cptMajPrix(); };
  if (pa) pa.onchange = () => { cfg.papierId = pa.value; cptMajPrix(); };
}
function cptMajPrix() {
  const el = $('#cpt-prix'), p = S.data.produits.find(x => x.id === S.cpt.serviceId); if (!el || !p) return;
  const r = calculer(p, S.cpt.cfg, cptClient()), voirCout = estAdmin();
  el.innerHTML = '<div class="prixbox"><div><div class="muet" style="color:#cfc9bf">' + esc(designer(p, S.cpt.cfg, r)) + '</div><div class="pf">' + (r.final ? fcfa(r.final) : 'Prix à saisir') + '</div>' +
    (r.final ? '<div class="pu">soit ' + fcfa(Math.round(r.pu)) + ' l\'unité' + (r.remise ? ' · remise ' + fcfa(r.remise) : '') + '</div>' : '') + '</div>' +
    '<button class="btn btn-orange" data-act="cpt-ajouter">' + I('plus') + 'Ajouter</button></div>' +
    (r.sousPlancher ? '<div class="erreur" style="margin:10px 0 0">Prix sous le plancher (coût + ' + fq(tarif().margeMinPct) + ' %). ' + (voirCout ? 'Vérifiez le prix public de ce service.' : 'L\'accord de l\'administrateur est nécessaire.') + '</div>' : '') +
    (!r.final ? '<p class="muet" style="margin:8px 0 0">Ce service n\'a ni prix public ni recette : le prix se saisit au panier.</p>' : '') +
    (voirCout && r.recette ? '<details class="detcout"><summary>Détail du coût de revient</summary>' + detailCout(r) + '</details>' : '');
}
function cptLigneDe(p, cfg) {
  const r = calculer(p, cfg, cptClient());
  return { produitId: p.id, config: JSON.parse(JSON.stringify(cfg)), designation: designer(p, cfg, r), qte: r.q, pu: r.final ? Math.round(r.final / r.q * 100) / 100 : 0, montant: r.final, cout: Math.round(r.cout), conso: r.conso, technique: techniqueDe(p, cfg), sousPlancher: r.sousPlancher };
}
function cptRecalculer() {
  S.cpt.lignes = S.cpt.lignes.map(l => { const p = l.produitId && S.data.produits.find(x => x.id === l.produitId); return p && !l.prixManuel ? cptLigneDe(p, l.config) : l; });
}
const montantLigne = l => l.montant != null ? num(l.montant) : num(l.qte) * num(l.pu);
function cptRendrePanier() {
  const el = $('#cpt-panier'); if (!el) return;
  const k = S.cpt, st = k.lignes.reduce((s, l) => s + montantLigne(l), 0), tot = Math.max(0, st - num(k.remise)), T = tarif();
  el.innerHTML = '<h2><span class="pas">4</span>Panier et validation</h2>' +
    (k.lignes.length ? '<div class="panier">' + k.lignes.map((l, i) => '<div class="pl"><div class="pl-t"><b>' + esc(l.designation) + '</b><div class="muet">' + fq(l.qte) + ' × ' + fcfa(l.pu) + (l.sousPlancher ? ' · <span style="color:var(--rouge)">sous le plancher</span>' : '') + '</div></div>' +
      '<div class="pl-m"><input aria-label="Montant de la ligne" inputmode="numeric" data-mt="' + i + '" value="' + Math.round(montantLigne(l)) + '"' + (estAdmin() || !l.produitId || l.prixManuel ? '' : ' readonly') + '><button class="btn-icone" data-act="cpt-suppr" data-i="' + i + '" aria-label="Retirer">' + I('x') + '</button></div></div>').join('') + '</div>'
      : '<p class="muet">Le panier est vide. Configurez un service puis appuyez sur « Ajouter ».</p>') +
    '<div class="ligne-champs" style="margin-top:12px">' + champ('Remise globale (F)', '<input id="cpt-remise" inputmode="numeric" placeholder="0" value="' + esc(k.remise) + '">') + champ('Livraison promise', '<input id="cpt-liv" type="date" value="' + esc(k.dateLivraison) + '">') + '</div>' +
    '<div class="totaux"><div>Sous-total : <b>' + fcfa(st) + '</b></div><div class="grand">Total : ' + fcfa(tot) + '</div></div>' +
    '<div class="ligne-champs">' + champ('Acompte versé (F)', '<input id="cpt-acompte" inputmode="numeric" placeholder="' + (tot ? 'conseillé : ' + fcfa(arrondir(tot * num(T.acomptePct) / 100, T.arrondi)) : '0') + '" value="' + esc(k.acompte) + '">') + champ('Mode de paiement', '<select id="cpt-mode">' + MODES.map(m => '<option' + (m === k.mode ? ' selected' : '') + '>' + m + '</option>').join('') + '</select>') + '</div>' +
    champ('Consignes pour l\'atelier', '<textarea id="cpt-notes" placeholder="Fichier reçu par WhatsApp, couleurs, remarques…">' + esc(k.notes) + '</textarea>') +
    '<div class="cpt-actions">' + btn('Enregistrer le devis', 'cpt-devis', 'btn-clair', 'commandes') + btn('Valider la commande', 'cpt-commande', 'btn-orange', 'ok') + '</div>';
  const bind = (id, cle, re) => { const x = $(id, el); if (x) x.oninput = () => { k[cle] = x.value; if (re) { const t = Math.max(0, k.lignes.reduce((s, l) => s + montantLigne(l), 0) - num(k.remise)); const g = $('.totaux', el); if (g) g.innerHTML = '<div>Sous-total : <b>' + fcfa(k.lignes.reduce((s, l) => s + montantLigne(l), 0)) + '</b></div><div class="grand">Total : ' + fcfa(t) + '</div>'; } }; };
  bind('#cpt-remise', 'remise', true); bind('#cpt-liv', 'dateLivraison'); bind('#cpt-acompte', 'acompte'); bind('#cpt-notes', 'notes');
  const md = $('#cpt-mode', el); if (md) md.onchange = () => { k.mode = md.value; };
  $$('[data-mt]', el).forEach(x => x.oninput = () => { const l = k.lignes[+x.dataset.mt]; l.montant = num(x.value); l.pu = Math.round(l.montant / Math.max(1, num(l.qte)) * 100) / 100; l.prixManuel = true; bind('#cpt-remise', 'remise', true); $('#cpt-remise', el).dispatchEvent(new Event('input')); });
}
POST.comptoir = c => {
  cptRendreClient(); cptRendreServices(); cptRendreConfig(); cptRendrePanier();
  const nom = $('#cpt-nom', c), tel = $('#cpt-tel', c), q = $('#cpt-q', c);
  nom.oninput = () => { S.cpt.clientNom = nom.value; const x = cliDe(nom.value); if (x && x.tel && !tel.value) { tel.value = x.tel; S.cpt.clientTel = x.tel; } cptRendreClient(); cptRecalculer(); cptMajPrix(); cptRendrePanier(); };
  tel.oninput = () => { S.cpt.clientTel = tel.value; };
  q.oninput = () => { S.cpt.q = q.value; cptRendreServices(); };
};
async function cptEnregistrer(type) {
  const k = S.cpt;
  if (!k.clientNom.trim()) { toast('Indiquez le nom du client.', true); $('#cpt-nom') && $('#cpt-nom').focus(); return; }
  if (!k.lignes.length) return toast('Le panier est vide.', true);
  const sous = k.lignes.filter(l => l.sousPlancher && !l.prixManuel);
  if (sous.length && !estAdmin()) return toast('Un prix est sous le plancher : l\'accord de l\'administrateur est nécessaire.', true);
  if (sous.length && !await confirmer('Un ou plusieurs prix sont sous le prix plancher (coût de revient + marge minimale). Continuer quand même ?', 'Continuer')) return;
  const b = db.batch(), nom = k.clientNom.trim(), tel = k.clientTel.trim();
  let cli = cliDe(nom), clientId;
  if (cli) { clientId = cli.id; if (tel && tel !== cli.tel) b.update(db.collection('clients').doc(clientId), { tel, whatsapp: tel }); }
  else { const r = db.collection('clients').doc(); clientId = r.id; b.set(r, { nom, tel, whatsapp: tel, type: 'particulier', remisePct: 0, entreprise: '', adresse: '', createdAt: now() }); }
  const lignes = k.lignes.map(l => ({ designation: l.designation, qte: num(l.qte), pu: num(l.pu), montant: Math.round(montantLigne(l)), produitId: l.produitId || '', config: l.config || null, cout: num(l.cout), conso: l.conso || {}, technique: l.technique || null }));
  const st = lignes.reduce((s, l) => s + l.montant, 0), rem = num(k.remise), total = Math.max(0, st - rem);
  const tech = (k.lignes.find(l => l.technique) || {}).technique || {};
  const devis = type === 'devis', acompte = devis ? 0 : num(k.acompte);
  if (acompte > total) { toast('L\'acompte (' + fcfa(acompte) + ') dépasse le total (' + fcfa(total) + ').', true); return; }
  const numero = await prochainNumero(type), ref = db.collection('commandes').doc();
  b.set(ref, { numero, type, statut: devis ? 'en attente' : 'reçue', clientId, clientNom: nom, clientTel: tel, lignes, remise: rem, total, paye: acompte, dateLivraison: k.dateLivraison, notes: k.notes, technique: tech, responsable: '', origine: 'comptoir',
    historique: [{ statut: devis ? 'en attente' : 'reçue', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() });
  if (acompte > 0) b.set(db.collection('paiements').doc(), { commandeId: ref.id, numero, clientNom: nom, montant: acompte, mode: k.mode, note: acompte >= total ? 'Solde' : 'Acompte', date: TS.now(), par: S.profil.nom, createdAt: now() });
  ecrire(b.commit()); S.cpt = null; page();
  toast((devis ? 'Devis ' : 'Commande ') + numero + ' enregistré' + (devis ? '' : 'e'));
  setTimeout(() => detailCommande(ref.id), 250);
}
function cptLigneLibre() {
  modal({
    titre: 'Ligne libre', corps: '<form id="f-ll">' + champ('Désignation', input('designation', '', 'required placeholder="Ex. : Conception d\'un logo"')) + '<div class="ligne-champs">' + champ('Quantité', input('qte', '1', 'inputmode="decimal"')) + champ('Prix unitaire (F)', input('pu', '', 'inputmode="numeric"')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ll">' + I('plus') + 'Ajouter au panier</button>',
    ouvert: (el, fermer) => { $('#b-ll', el).onclick = () => { const f = $('#f-ll', el), d = v(f, 'designation'), q = num(v(f, 'qte')) || 1, pu = num(v(f, 'pu')); if (!d) return toast('Indiquez la désignation.', true); S.cpt.lignes.push({ designation: d, qte: q, pu, montant: q * pu, prixManuel: true }); fermer(); cptRendrePanier(); }; }
  });
}

/* ============ Calculateur (contrôle des prix) ============ */
PAGES.calculateur = function () {
  const T = tarif(), q = num(S.f.calcQ) || 100;
  const l = S.data.produits.filter(p => aRecette(p)).map(p => ({ p, r: calculer(p, Object.assign(cfgDefaut(p), { qte: q }), null) })).sort((a, b) => (a.r.sousPlancher ? 0 : 1) - (b.r.sousPlancher ? 0 : 1) || a.p.nom.localeCompare(b.p.nom));
  const etat = r => r.pub <= 0 ? badge('Sans prix public', 'b-gris') : r.pub < r.cout ? badge('Vendu à perte', 'b-rouge') : r.sousPlancher ? badge('Marge trop faible', 'b-orange') : badge('Correct', 'b-vert');
  return entete('Calculateur de prix', 'Coûts de revient et prix conseillés, à partir de vos prix d\'achat réels', btn('Paramètres de calcul', 'aller', 'btn-clair', 'reglages', ' data-r="parametres"')) +
    '<div class="carte carte-pad" style="margin-bottom:16px"><div style="display:flex;flex-wrap:wrap;gap:8px 20px" class="muet">' +
    ['Main-d\'œuvre ' + fcfa(T.tauxHoraire) + ' / h', 'Frais généraux ' + fq(T.fraisPct) + ' %', 'Marge ' + fq(T.margePct) + ' %', 'Gâche ' + fq(T.gachePct) + ' %', 'Arrondi ' + fcfa(T.arrondi), 'Plancher : coût + ' + fq(T.margeMinPct) + ' %'].map(x => '<span>' + x + '</span>').join('') + '</div></div>' +
    '<div class="barre-outils"><span class="muet">Quantité de référence :</span><div class="puces">' + [1, 10, 100, 500].map(n => '<button class="puce' + (n === q ? ' actif' : '') + '" data-act="calc-q" data-k="' + n + '">' + n + '</button>').join('') + '</div></div>' +
    (l.length ? '<div class="liste-mobile">' + l.map(({ p, r }) => { const pu = Math.ceil(r.conseille / q / 5) * 5; return '<div class="item" style="cursor:default"><div class="haut"><span class="titre">' + esc(p.nom) + '</span>' + etat(Object.assign({}, r, { sousPlancher: r.pub > 0 && r.pub < r.plancher })) + '</div>' +
      '<div class="calc-m"><div><span class="muet">Coût</span><b>' + fcfa(r.cout) + '</b></div><div><span class="muet">Conseillé</span><b>' + fcfa(r.conseille) + '</b></div><div><span class="muet">Public</span><b>' + (r.pub ? fcfa(r.pub) : '—') + '</b></div></div>' +
      '<div class="bas"><span>pour ' + q + ' ' + esc(p.unite || 'unité') + ' · ' + fcfa(r.cout / q) + ' l\'unité</span>' + (estAdmin() && r.conseille ? '<button class="btn btn-clair btn-petit" data-act="calc-appliquer" data-id="' + p.id + '" data-pu="' + pu + '">Appliquer ' + fcfa(pu) + '</button>' : '') + '</div></div>'; }).join('') + '</div>' +
      '<div class="carte tableau-wrap adaptable"><table class="tab"><thead><tr><th>Service</th><th class="num">Coût de revient</th><th class="num">Prix conseillé</th><th class="num">Prix public</th><th class="num">Marge réelle</th><th>État</th><th></th></tr></thead><tbody>' +
      l.map(({ p, r }) => '<tr><td><div class="fort">' + esc(p.nom) + '</div><div class="muet">pour ' + q + ' ' + esc(p.unite || 'unité') + ' · ' + fcfa(r.cout / q) + ' l\'unité</div></td><td class="num">' + fcfa(r.cout) + '</td><td class="num fort">' + fcfa(r.conseille) + '</td><td class="num">' + (r.pub ? fcfa(r.pub) : '—') + '</td>' +
        '<td class="num">' + (r.pub && r.cout ? fq((r.pub - r.cout) / r.cout * 100) + ' %' : '—') + '</td><td>' + etat(Object.assign({}, r, { sousPlancher: r.pub > 0 && r.pub < r.plancher })) + '</td>' +
        '<td class="num">' + (estAdmin() && r.conseille ? '<button class="btn btn-clair btn-petit" data-act="calc-appliquer" data-id="' + p.id + '" data-pu="' + Math.ceil(r.conseille / q / 5) * 5 + '">Appliquer ' + fcfa(Math.ceil(r.conseille / q / 5) * 5) + '</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
      : '<div class="carte">' + vide('catalogue', 'Aucune recette', 'Installez les services DG ou ajoutez une recette à vos services dans le Catalogue.', btn('Aller au catalogue', 'aller', 'btn-orange', 'catalogue', ' data-r="catalogue"')) + '</div>');
};

/* ============ Atelier (production) ============ */
PAGES.production = function () {
  const cols = ETAPES.slice(0, 6), auj = debutJour(new Date()), moi = S.f.prodMoi;
  const l = S.data.commandes.filter(c => enCours(c) && (!moi || c.responsable === S.profil.nom));
  const carte = c => {
    const d = c.dateLivraison ? new Date(c.dateLivraison + 'T00:00') : null, retard = d && d < auj, i = ETAPES.indexOf(c.statut);
    return '<article class="kb-c' + (retard ? ' retard' : '') + '"><button class="kb-o" data-act="voir-commande" data-id="' + c.id + '"><b>' + esc(c.clientNom) + '</b><span class="muet">' + esc(c.numero) + '</span><span>' + esc(resumeLignes(c)) + '</span>' +
      '<span class="kb-d">' + (d ? (retard ? 'En retard · ' : 'Livraison ') + dcourt(d) : 'Sans date') + (c.responsable ? ' · ' + esc(c.responsable) : '') + '</span></button>' +
      '<div class="kb-b">' + (i > 0 ? '<button class="btn-icone" data-act="kb-move" data-id="' + c.id + '" data-s="' + esc(ETAPES[i - 1]) + '" aria-label="Étape précédente">' + I('fleche-g') + '</button>' : '<span></span>') +
      '<button class="btn btn-clair btn-petit" data-act="kb-move" data-id="' + c.id + '" data-s="' + esc(ETAPES[i + 1]) + '">' + esc(ETAPES[i + 1]) + ' ' + I('fleche') + '</button></div></article>';
  };
  return entete('Atelier', l.length + ' travail(aux) en cours · ' + l.filter(c => c.dateLivraison && new Date(c.dateLivraison + 'T00:00') < auj).length + ' en retard',
    '<div class="puces"><button class="puce' + (!moi ? ' actif' : '') + '" data-act="prod-moi" data-k="">Tous</button><button class="puce' + (moi ? ' actif' : '') + '" data-act="prod-moi" data-k="1">Mes travaux</button></div>') +
    '<div class="kanban">' + cols.map(s => { const cs = l.filter(c => (c.statut || 'reçue') === s).sort((a, b) => (a.dateLivraison || '9999').localeCompare(b.dateLivraison || '9999'));
      return '<div class="kb-col"><div class="kb-h">' + badge(s) + '<span class="muet">' + cs.length + '</span></div>' + (cs.map(carte).join('') || '<p class="muet kb-v">Rien ici</p>') + '</div>'; }).join('') + '</div>';
};

/* ============ Livraisons ============ */
PAGES.livraisons = function () {
  const pretes = S.data.commandes.filter(c => c.type === 'commande' && c.statut === 'prête');
  const livrees = S.data.commandes.filter(c => c.type === 'commande' && c.statut === 'livrée').sort((a, b) => (toDate(b.updatedAt) || 0) - (toDate(a.updatedAt) || 0)).slice(0, 15);
  return entete('Livraisons', pretes.length + ' travail(aux) prêt(s) à remettre') +
    (pretes.length ? '<div class="grille g3" style="margin-bottom:20px">' + pretes.map(c => '<div class="carte carte-pad"><div style="display:flex;justify-content:space-between;gap:8px"><div><b>' + esc(c.clientNom) + '</b><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></div>' + etatPaiement(c) + '</div>' +
      '<div style="margin:10px 0" class="muet">' + (c.clientTel ? esc(c.clientTel) + ' · ' : '') + (reste(c) ? '<b style="color:var(--rouge)">Reste ' + fcfa(reste(c)) + '</b>' : 'Tout est payé') + '</div>' +
      '<div class="actions">' + (c.clientTel ? '<button class="btn btn-vert btn-petit" data-act="livr-wa" data-id="' + c.id + '">' + I('message') + 'Prévenir</button>' : '') + '<button class="btn btn-orange btn-petit" data-act="livrer" data-id="' + c.id + '">' + I('ok') + 'Remettre au client</button></div></div>').join('') + '</div>'
      : '<div class="carte" style="margin-bottom:20px">' + vide('ok', 'Rien à remettre', 'Les commandes passées à « prête » apparaissent ici.') + '</div>') +
    '<div class="carte carte-pad"><h2>Dernières remises</h2>' + (livrees.length ? livrees.map(c => '<div class="ligne-liste" data-act="voir-commande" data-id="' + c.id + '"><div><b>' + esc(c.clientNom) + '</b> <span class="muet">· ' + esc(c.numero) + '</span><div class="muet">' + dhfmt(toDate(c.livraison && c.livraison.le ? c.livraison.le : c.updatedAt)) + (c.livraison && c.livraison.recuPar ? ' · reçu par ' + esc(c.livraison.recuPar) : '') + '</div></div>' + etatPaiement(c) + '</div>').join('') : '<p class="muet" style="margin:0">Aucune remise récente.</p>') + '</div>';
};
function formLivraison(c) {
  const r = reste(c);
  modal({
    titre: 'Remettre · ' + c.numero,
    corps: (r ? '<div class="erreur">Il reste <b>' + fcfa(r) + '</b> à payer. Encaissez avant de remettre, sauf accord.</div>' : '<div class="info" style="background:var(--vert-pale);color:#176b3b">Commande entièrement payée.</div>') +
      '<form id="f-livr">' + champ('Remis à (nom de la personne)', input('recuPar', c.clientNom, 'required')) + '<label class="check"><input type="checkbox" name="bon" checked> Imprimer le bon de livraison à signer</label></form>',
    pied: (r ? '<button class="btn btn-clair" id="b-livr-pay">' + I('argent') + 'Encaisser d\'abord</button>' : '') + '<button class="btn btn-orange" id="b-livr">' + I('ok') + 'Confirmer la remise</button>',
    ouvert: (el, fermer) => {
      const bp = $('#b-livr-pay', el); if (bp) bp.onclick = () => { fermer(); formPaiement(c); };
      $('#b-livr', el).onclick = () => {
        const f = $('#f-livr', el), recuPar = v(f, 'recuPar'), bon = f.querySelector('[name=bon]').checked;
        changerStatut(c, 'livrée', { livraison: { le: new Date().toISOString(), par: S.profil.nom, recuPar } });
        fermer(); toast('Commande remise au client');
        if (bon) imprimer('livraison', Object.assign({}, c, { livraison: { le: new Date().toISOString(), recuPar } }));
      };
    }
  });
}

/* ============ Factures et avoirs ============ */
async function emettreFacture(c) {
  if (c.factureId) return S.data.factures.find(f => f.id === c.factureId) || null;
  const numero = await prochainNumero('facture'), ref = db.collection('factures').doc();
  const f = { type: 'facture', numero, commandeId: c.id, commandeNumero: c.numero, clientId: c.clientId || '', clientNom: c.clientNom, clientTel: c.clientTel || '', lignes: (c.lignes || []).map(l => ({ designation: l.designation, qte: num(l.qte), pu: num(l.pu), montant: Math.round(montantLigne(l)) })),
    remise: num(c.remise), total: num(c.total), technique: c.technique || {}, notes: c.notes || '', date: TS.now(), par: S.profil.nom, createdAt: now() };
  const b = db.batch(); b.set(ref, f); b.update(db.collection('commandes').doc(c.id), { factureId: ref.id, factureNumero: numero, updatedAt: now() });
  ecrire(b.commit(), 'Facture ' + numero + ' émise');
  return Object.assign({ id: ref.id }, f, { date: new Date() });
}
function imprimerFacture(f) {
  const c = S.data.commandes.find(x => x.id === f.commandeId) || {};
  imprimer('facture', Object.assign({}, f, { createdAt: f.date, paye: num(c.paye), avoirs: num(c.avoirs), refCommande: f.commandeNumero }));
}
function formAvoir(f) {
  const c = S.data.commandes.find(x => x.id === f.commandeId) || {};
  const deja = S.data.factures.filter(x => x.type === 'avoir' && x.factureId === f.id).reduce((s, x) => s + num(x.montant), 0), max = Math.max(0, num(f.total) - deja);
  modal({
    titre: 'Avoir sur la facture ' + f.numero,
    corps: '<div class="info">Une facture émise ne se modifie pas. L\'avoir corrige le montant dû par le client. Maximum : <b>' + fcfa(max) + '</b>.</div><form id="f-av">' + champ('Montant de l\'avoir (F)', input('montant', '', 'inputmode="numeric" required')) + champ('Motif', input('motif', '', 'required placeholder="Ex. : 20 bulletins mal imprimés, remise accordée…"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-av">' + I('ok') + 'Émettre l\'avoir</button>',
    ouvert: (el, fermer) => {
      $('#b-av', el).onclick = async () => {
        const fm = $('#f-av', el), m = num(v(fm, 'montant')), motif = v(fm, 'motif');
        if (m <= 0 || m > max) return toast('Montant invalide (maximum ' + fcfa(max) + ').', true);
        if (!motif) return toast('Indiquez le motif.', true);
        const numero = await prochainNumero('avoir'), ref = db.collection('factures').doc(), b = db.batch();
        const a = { type: 'avoir', numero, factureId: f.id, factureNumero: f.numero, commandeId: f.commandeId, commandeNumero: f.commandeNumero, clientId: f.clientId || '', clientNom: f.clientNom, clientTel: f.clientTel || '', montant: m, motif, date: TS.now(), par: S.profil.nom, createdAt: now() };
        b.set(ref, a); if (c.id) b.update(db.collection('commandes').doc(c.id), { avoirs: FV.increment(m), updatedAt: now() });
        ecrire(b.commit()); fermer(); toast('Avoir ' + numero + ' émis');
        if (await confirmer('Imprimer l\'avoir ' + numero + ' ?', 'Imprimer')) imprimer('avoir', Object.assign({ id: ref.id }, a, { createdAt: new Date() }));
      };
    }
  });
}
PAGES.facturation = function () {
  const t = S.f.facT, q = norm(S.f.facQ), m0 = debutMois(new Date());
  const fac = S.data.factures.filter(x => x.type === 'facture'), av = S.data.factures.filter(x => x.type === 'avoir');
  const liste = (t === 'avoirs' ? av : fac).filter(x => !q || norm([x.numero, x.clientNom, x.commandeNumero].join(' ')).indexOf(q) >= 0);
  const facMois = fac.filter(x => toDate(x.date) >= m0).reduce((s, x) => s + num(x.total), 0), avMois = av.filter(x => toDate(x.date) >= m0).reduce((s, x) => s + num(x.montant), 0);
  const aFacturer = S.data.commandes.filter(c => c.type === 'commande' && !c.factureId && (c.statut === 'livrée' || c.statut === 'prête') && num(c.total) > 0);
  return entete('Facturation', 'Factures numérotées et avoirs · une facture émise ne se modifie jamais') +
    '<div class="grille g3" style="margin-bottom:16px">' + stat('Facturé ce mois', fcfa(facMois), fac.filter(x => toDate(x.date) >= m0).length + ' facture(s)', 'commandes', ['#E8F0FC', '#164f96']) + stat('Avoirs ce mois', fcfa(avMois), av.filter(x => toDate(x.date) >= m0).length + ' avoir(s)', 'sortieStock', ['#FDECEC', '#a11f1f']) +
    stat('Terminées sans facture', aFacturer.length, aFacturer.length ? 'à facturer' : 'tout est facturé', 'alerte', ['#FFF4E0', '#8a4f00']) + '</div>' +
    (aFacturer.length ? '<div class="carte carte-pad" style="margin-bottom:16px"><h2>À facturer</h2>' + aFacturer.slice(0, 8).map(c => '<div class="ligne-liste"><div><b>' + esc(c.clientNom) + '</b> <span class="muet">· ' + esc(c.numero) + ' · ' + fcfa(c.total) + '</span></div><button class="btn btn-clair btn-petit" data-act="fac-emettre" data-id="' + c.id + '">' + I('commandes') + 'Émettre la facture</button></div>').join('') + '</div>' : '') +
    '<div class="barre-outils"><div class="puces"><button class="puce' + (t !== 'avoirs' ? ' actif' : '') + '" data-act="fac-t" data-k="factures">Factures (' + fac.length + ')</button><button class="puce' + (t === 'avoirs' ? ' actif' : '') + '" data-act="fac-t" data-k="avoirs">Avoirs (' + av.length + ')</button></div>' +
    '<label class="recherche">' + I('loupe') + '<input id="q-fac" type="search" placeholder="N°, client, commande…" value="' + esc(S.f.facQ) + '" aria-label="Rechercher"></label></div><div id="liste-fac">' + listeFactures(liste, t) + '</div>';
};
function listeFactures(l, t) {
  if (!l.length) return '<div class="carte">' + vide('commandes', t === 'avoirs' ? 'Aucun avoir' : 'Aucune facture', 'Les factures s\'émettent depuis la fiche d\'une commande.') + '</div>';
  return '<div class="carte tableau-wrap"><table class="tab tab-pile"><thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Commande</th><th class="num">Montant</th><th>' + (t === 'avoirs' ? 'Motif' : 'Paiement') + '</th><th></th></tr></thead><tbody>' +
    l.map(x => { const c = S.data.commandes.find(y => y.id === x.commandeId); return '<tr><td class="fort">' + esc(x.numero) + '</td><td class="muet">' + dfmt(toDate(x.date)) + '</td><td>' + esc(x.clientNom) + '</td><td class="muet">' + esc(x.commandeNumero || '') + '</td><td class="num fort">' + (t === 'avoirs' ? '−' + fcfa(x.montant) : fcfa(x.total)) + '</td>' +
      '<td>' + (t === 'avoirs' ? '<span class="muet">' + esc(x.motif) + '</span>' : (c ? etatPaiement(c) : '')) + '</td><td class="num" style="white-space:nowrap"><button class="btn-icone" data-act="fac-print" data-id="' + x.id + '" aria-label="Imprimer">' + I('imprimer') + '</button>' +
      (t !== 'avoirs' && role() !== 'operateur' ? '<button class="btn btn-clair btn-petit" data-act="fac-avoir" data-id="' + x.id + '">Avoir</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
POST.facturation = c => { const q = $('#q-fac', c); if (q) q.oninput = () => { S.f.facQ = q.value; const t = S.f.facT; const l = S.data.factures.filter(x => (t === 'avoirs' ? x.type === 'avoir' : x.type === 'facture') && (!q.value || norm([x.numero, x.clientNom, x.commandeNumero].join(' ')).indexOf(norm(q.value)) >= 0)); $('#liste-fac').innerHTML = listeFactures(l, t); }; };

/* ============ Catalogue avec recettes ============ */
const CATS_ART = ['Papier', 'Encre & toner', 'Reliure', 'Plastification', 'Autre'];
const STOCK_DEPART = [
  ['pA4', 'Papier A4 80 g', 'Papier', 'feuille', 500, 'rame'], ['pA3', 'Papier A3 80 g', 'Papier', 'feuille', 500, 'rame'], ['cA4', 'Papier couché A4 135 g', 'Papier', 'feuille', 250, 'paquet'], ['cA3', 'Papier couché A3 135 g', 'Papier', 'feuille', 250, 'paquet'],
  ['bA4', 'Bristol A4 250 g', 'Papier', 'feuille', 100, 'paquet'], ['crA4', 'Carte A4 350 g', 'Papier', 'feuille', 100, 'paquet'], ['phA4', 'Papier photo A4', 'Papier', 'feuille', 50, 'paquet'], ['phA3', 'Papier photo A3', 'Papier', 'feuille', 20, 'paquet'],
  ['tnb', 'Toner noir (pages A4)', 'Encre & toner', 'page', 20000, 'cartouche'], ['tcoul', 'Toner couleur (pages A4)', 'Encre & toner', 'page', 8000, 'jeu de cartouches'],
  ['plA4', 'Pochette de plastification A4', 'Plastification', 'pochette', 100, 'boîte'], ['plA3', 'Pochette de plastification A3', 'Plastification', 'pochette', 100, 'boîte'], ['plC', 'Pochette de plastification carte', 'Plastification', 'pochette', 100, 'boîte'],
  ['sp', 'Spirale plastique', 'Reliure', 'spirale', 100, 'boîte'], ['couv', 'Couverture transparente A4', 'Reliure', 'feuille', 100, 'paquet'], ['dos', 'Carton de reliure', 'Reliure', 'carton', 50, 'paquet']];
const OPT = { plastA4: { nom: 'Plastification', a: 'plA4', qte: 1, minutes: 1 }, spirale: { nom: 'Reliure spirale', a: 'sp', qte: 1, minutes: 5 }, broche: { nom: 'Dos carré collé', a: 'bA4', qte: 2, minutes: 15 }, cartonne: { nom: 'Reliure cartonnée', a: 'dos', qte: 2, minutes: 30 }, pellic: { nom: 'Pelliculage couverture', a: 'plA4', qte: 1, minutes: 2 } };
const SERVICES_DEPART = [
  ['Impression ou photocopie A4', 'Impression et photocopie', 'page', { format: 'A4', papiers: ['pA4', 'cA4', 'bA4'], nb: 1, coul: 1, rv: 1, pagesVar: 1, poses: 1, minutes: 0.1 }],
  ['Impression ou photocopie A3', 'Impression et photocopie', 'page', { format: 'A3', papiers: ['pA3', 'cA3'], nb: 1, coul: 1, rv: 1, pagesVar: 1, poses: 1, coefFace: 2, minutes: 0.15 }],
  ['Impression A5', 'Impression et photocopie', 'exemplaire', { format: 'A5', papiers: ['pA4', 'cA4'], nb: 1, coul: 1, rv: 1, poses: 2, minutes: 0.1 }],
  ['Impression A6', 'Impression et photocopie', 'exemplaire', { format: 'A6', papiers: ['pA4', 'cA4', 'bA4'], nb: 1, coul: 1, rv: 1, poses: 4, minutes: 0.1 }],
  ['Impression sur papier photo', 'Impression et photocopie', 'feuille', { format: 'A4', papiers: ['phA4', 'phA3'], coul: 1, couleurDef: 1, poses: 1, minutes: 0.3 }],
  ['Cartes de visite (85 × 55 mm)', 'Cartes', 'carte', { format: '85 × 55 mm', papiers: ['crA4'], coul: 1, nb: 1, couleurDef: 1, rv: 1, poses: 10, minutes: 0.05, minutesFixe: 10, opts: [{ nom: 'Pelliculage', a: 'plA4', qte: 0.1, minutes: 0.1 }] }],
  ['Cartes professionnelles, badges (format bancaire)', 'Cartes', 'carte', { format: '85,6 × 54 mm', papiers: ['crA4'], coul: 1, couleurDef: 1, rv: 1, poses: 8, minutes: 0.2, minutesFixe: 10, opts: [{ nom: 'Plastification', a: 'plC', qte: 1, minutes: 0.5 }] }],
  ['Bulletin scolaire A4', 'Documents scolaires', 'bulletin', { format: 'A4', papiers: ['pA4', 'cA4', 'bA4'], nb: 1, coul: 1, couleurDef: 1, rv: 1, poses: 1, minutes: 0.2, opts: [OPT.plastA4] }],
  ['Bulletin scolaire A5', 'Documents scolaires', 'bulletin', { format: 'A5', papiers: ['pA4', 'cA4', 'bA4'], nb: 1, coul: 1, couleurDef: 1, rv: 1, poses: 2, minutes: 0.2, opts: [{ nom: 'Plastification', a: 'plA4', qte: 0.5, minutes: 0.5 }] }],
  ['Bulletin en livret A5 (agrafé)', 'Documents scolaires', 'livret', { format: 'Livret A5', papiers: ['pA4', 'cA4'], nb: 1, coul: 1, couleurDef: 1, rv: 1, pagesVar: 1, poses: 2, minutes: 0.5, unites: [['bA4', 0.5]] }],
  ['Mémoire ou rapport (tirage)', 'Mémoires et rapports', 'exemplaire', { format: 'A4', papiers: ['pA4'], nb: 1, coul: 1, rv: 1, pagesVar: 1, poses: 1, minutes: 2, opts: [OPT.spirale, OPT.broche, OPT.cartonne, OPT.pellic] }],
  ['Mise en forme de document', 'Traitement de texte', 'page', { minutes: 10 }],
  ['Saisie de texte', 'Traitement de texte', 'page', { minutes: 15 }],
  ['Rédaction de mémoire', 'Mémoires et rapports', 'forfait', {}],
  ['Plastification A4 (document apporté)', 'Finitions seules', 'document', { unites: [['plA4', 1]], minutes: 1 }],
  ['Plastification A3 (document apporté)', 'Finitions seules', 'document', { unites: [['plA3', 1]], minutes: 1.5 }],
  ['Reliure spirale (document apporté)', 'Finitions seules', 'document', { unites: [['sp', 1], ['couv', 1]], minutes: 5 }],
  ['Livre broché 13 × 20 cm', 'Livres et brochures', 'exemplaire', { format: '13 × 20 cm', papiers: ['pA4'], nb: 1, coul: 1, rv: 1, pagesVar: 1, poses: 2, minutes: 3, minutesFixe: 30, unites: [['crA4', 1]], opts: [OPT.pellic] }],
  ['Livre broché A5', 'Livres et brochures', 'exemplaire', { format: 'A5', papiers: ['pA4'], nb: 1, coul: 1, rv: 1, pagesVar: 1, poses: 2, minutes: 3, minutesFixe: 30, unites: [['crA4', 1]], opts: [OPT.pellic, OPT.cartonne] }],
  ['Manuel 17 × 24 cm', 'Livres et brochures', 'exemplaire', { format: '17 × 24 cm', papiers: ['pA4', 'cA4'], nb: 1, coul: 1, rv: 1, pagesVar: 1, poses: 1, minutes: 3, minutesFixe: 30, unites: [['crA4', 1]], opts: [OPT.pellic] }],
  ['Banderole', 'Grand format', 'm²', {}]];
function calcDepuis(spec, ids) {
  const id = k => ids[k] || '';
  return { format: spec.format || '', papiers: (spec.papiers || []).map(id).filter(Boolean), encreNB: spec.nb ? id('tnb') : '', encreCoul: spec.coul ? id('tcoul') : '', couleurDef: !!spec.couleurDef, rv: !!spec.rv, pagesVar: !!spec.pagesVar,
    poses: spec.poses || 1, coefFace: spec.coefFace || 1, minutes: spec.minutes || 0, minutesFixe: spec.minutesFixe || 0, unites: (spec.unites || []).map(u => ({ articleId: id(u[0]), qte: u[1] })).filter(u => u.articleId),
    options: (spec.opts || []).map(o => ({ nom: o.nom, articleId: id(o.a), qte: o.qte, minutes: o.minutes })), margePct: '' };
}
async function installerDepart() {
  if (!await confirmer('Installer le stock de départ (' + STOCK_DEPART.length + ' articles) et les ' + SERVICES_DEPART.length + ' services DG avec leurs recettes ? Rien n\'est supprimé : les anciens produits en double sont seulement masqués et leurs prix repris.', 'Installer')) return;
  const b = db.batch(), ids = {};
  STOCK_DEPART.forEach(([k, nom, cat, unite, qteLot, lot]) => {
    const ex = S.data.stock.find(a => norm(a.nom) === norm(nom));
    if (ex) { ids[k] = ex.id; return; }
    const r = db.collection('stock').doc(); ids[k] = r.id;
    b.set(r, { nom, categorie: cat, unite, qteLot, lot, prixUnitaire: 0, prixLot: 0, quantite: 0, seuil: Math.round(qteLot / 2), createdAt: now() });
  });
  /* Les anciens produits du premier catalogue qui font doublon sont masqués (jamais supprimés) et leur prix est repris s'il existe */
  const REMPLACE = { 'Photocopie N&B A4': ['Impression ou photocopie A4', 0], 'Impression couleur A4': ['Impression ou photocopie A4', 0], 'Reliure spirale': ['Reliure spirale (document apporté)', 1], 'Plastification A4': ['Plastification A4 (document apporté)', 1], 'Bulletins scolaires': ['Bulletin scolaire A4', 1], 'Mémoire (impression + reliure)': ['Mémoire ou rapport (tirage)', 1], 'Cartes de visite (boîte de 100)': ['Cartes de visite (85 × 55 mm)', 0.01] };
  const reprise = {};
  Object.keys(REMPLACE).forEach(n => { const o = S.data.produits.find(p => norm(p.nom) === norm(n) && p.actif !== false); if (!o) return; const [nv, f] = REMPLACE[n]; if (f && num(o.prix) > 0 && !reprise[nv]) reprise[nv] = Math.round(num(o.prix) * f); b.update(db.collection('produits').doc(o.id), { actif: false, remplacePar: nv, updatedAt: now() }); });
  SERVICES_DEPART.forEach(([nom, cat, unite, spec]) => {
    const calc = calcDepuis(spec, ids), ex = S.data.produits.find(p => norm(p.nom) === norm(nom));
    if (ex) b.update(db.collection('produits').doc(ex.id), { calc, categorie: cat, updatedAt: now() });
    else b.set(db.collection('produits').doc(), { nom, categorie: cat, unite, prix: reprise[nom] || 0, actif: true, calc, createdAt: now() });
  });
  ecrire(b.commit(), 'Stock et services DG installés · saisissez maintenant vos achats pour calculer les coûts');
}
PAGES.catalogue = function () {
  const q = norm(S.f.catQ), cats = {}, admin = estAdmin();
  S.data.produits.filter(p => !q || norm(p.nom + ' ' + p.categorie).indexOf(q) >= 0).forEach(p => { (cats[p.categorie || 'Divers'] = cats[p.categorie || 'Divers'] || []).push(p); });
  const noms = Object.keys(cats).sort(), sansRecette = !S.data.produits.some(aRecette);
  return entete('Catalogue et tarifs', S.data.produits.length + ' service(s)', (admin ? (sansRecette ? btn('Installer les services DG', 'installer-depart', 'btn-noir', 'telecharger') : '') + btn('Nouveau service', 'nouveau-produit', 'btn-orange', 'plus') : '')) +
    (admin && sansRecette ? '<div class="info">Les services DG contiennent leurs <b>recettes</b> (papier, encre, finitions, temps de travail). Une fois vos prix d\'achat saisis dans Stock et achats, le coût de revient et le prix conseillé se calculent tout seuls.</div>' : '') +
    (S.data.produits.length ? '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-cat" type="search" placeholder="Rechercher un service…" value="' + esc(S.f.catQ) + '" aria-label="Rechercher"></label></div>' +
      noms.map(n => '<div class="carte" style="margin-bottom:14px"><div class="carte-pad" style="padding-bottom:4px"><h2 style="margin:0">' + esc(n) + '</h2></div><div class="tableau-wrap"><table class="tab tab-pile"><tbody>' +
        cats[n].sort((a, b) => a.nom.localeCompare(b.nom)).map(p => { const r = admin && aRecette(p) ? calculer(p, Object.assign(cfgDefaut(p), { qte: 100 }), null) : null;
          return '<tr' + (admin ? ' class="clic" data-act="modifier-produit" data-id="' + p.id + '"' : '') + '><td><div class="fort">' + esc(p.nom) + '</div><div class="muet">par ' + esc(p.unite || 'unité') + (p.calc && p.calc.format ? ' · ' + esc(p.calc.format) : '') + '</div></td>' +
            '<td>' + (aRecette(p) ? badge('Recette', 'b-bleu') : '') + (r && r.cout && num(p.prix) && num(p.prix) * 100 < r.cout ? ' ' + badge('Sous le coût', 'b-rouge') : '') + '</td>' +
            (admin ? '<td class="num muet">' + (r && r.cout ? 'coût ' + fcfa(r.cout / 100) : '') + '</td>' : '') +
            '<td class="num">' + (num(p.prix) ? '<b>' + fcfa(p.prix) + '</b>' + ((p.paliers || []).length ? '<div class="muet">dégressif</div>' : '') : badge(aRecette(p) ? 'Prix calculé' : 'Prix à définir', aRecette(p) ? 'b-gris' : 'b-orange')) + '</td>' + (p.actif === false ? '<td>' + badge('Masqué') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></div>').join('')
      : '<div class="carte">' + vide('catalogue', 'Catalogue vide', 'Installez les services DG avec leurs recettes, ou créez vos propres services.', admin ? btn('Installer les services DG', 'installer-depart', 'btn-orange', 'telecharger') : '') + '</div>');
};
POST.catalogue = c => { const q = $('#q-cat', c); if (q) q.oninput = () => { S.f.catQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-cat'); n.focus(); n.setSelectionRange(pos, pos); }; };
function formProduit(p) {
  p = p || { unite: 'unité', actif: true, calc: {} };
  const k0 = Object.assign({ papiers: [], unites: [], options: [] }, p.calc || {});
  const cats = Array.from(new Set(S.data.produits.map(x => x.categorie).filter(Boolean).concat(['Impression et photocopie', 'Cartes', 'Documents scolaires', 'Mémoires et rapports', 'Livres et brochures', 'Grand format', 'Finitions seules', 'Traitement de texte', 'Édition']))).sort();
  const arts = S.data.stock.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  const optArt = sel => '<option value="">— Aucun —</option>' + arts.map(a => '<option value="' + a.id + '"' + (a.id === sel ? ' selected' : '') + '>' + esc(a.nom) + ' · ' + fcfa(puArticle(a)) + ' / ' + esc(a.unite || 'u') + '</option>').join('');
  const pal = (p.paliers || []).concat([{}, {}, {}]).slice(0, 3);
  const ck = (n, val, lib) => '<label class="check"><input type="checkbox" name="' + n + '"' + (val ? ' checked' : '') + '> ' + lib + '</label>';
  const rowsU = l => l.map(u => '<div class="rl" data-u><select data-k="articleId">' + optArt(u.articleId) + '</select><input data-k="qte" inputmode="decimal" value="' + esc(u.qte == null ? 1 : u.qte) + '" aria-label="Quantité par exemplaire"><button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button></div>').join('');
  const rowsO = l => l.map(o => '<div class="rl ro" data-o><input data-k="nom" value="' + esc(o.nom || '') + '" placeholder="Nom (ex. Plastification)" aria-label="Nom de la finition"><select data-k="articleId">' + optArt(o.articleId) + '</select><input data-k="qte" inputmode="decimal" value="' + esc(o.qte == null ? 1 : o.qte) + '" aria-label="Quantité par exemplaire"><input data-k="minutes" inputmode="decimal" value="' + esc(o.minutes || 0) + '" aria-label="Minutes par exemplaire"><button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button></div>').join('');
  const corps = '<form id="f-prod"><datalist id="dl-cat">' + cats.map(c => '<option value="' + esc(c) + '">').join('') + '</datalist>' +
    champ('Nom du service', input('nom', p.nom, 'required placeholder="Ex. : Bulletin scolaire A4"')) +
    '<div class="ligne-champs">' + champ('Famille', input('categorie', p.categorie, 'list="dl-cat"')) + champ('Unité de vente', input('unite', p.unite, 'placeholder="page, exemplaire, carte…"')) + '</div>' +
    '<div class="ligne-champs">' + champ('Prix public par unité (F) · vide = prix calculé', input('prix', p.prix || '', 'inputmode="numeric" placeholder="calculé"')) + champ('Prix couleur par unité (si différent)', input('prixCouleur', p.prixCouleur || '', 'inputmode="numeric" placeholder="calculé"')) + '</div><div class="ligne-champs">' + champ('Visible au comptoir', select('actif', [{ v: '1', l: 'Oui' }, { v: '0', l: 'Non (masqué)' }], p.actif === false ? '0' : '1')) + '</div>' +
    '<p class="lbl">Tarif dégressif (facultatif)</p><div class="paliers">' + pal.map((x, i) => '<div class="rl"><span class="muet">À partir de</span><input name="pmin' + i + '" inputmode="numeric" value="' + esc(x.min || '') + '" aria-label="Quantité minimum"><span class="muet">unités :</span><input name="ppx' + i + '" inputmode="numeric" value="' + esc(x.prix || '') + '" aria-label="Prix unitaire"><span class="muet">F</span></div>').join('') + '</div>' +
    '<details class="recette"' + (aRecette(p) || !p.id ? ' open' : '') + '><summary>Recette et calcul du coût de revient</summary>' +
    '<div class="ligne-champs">' + champ('Format fini', input('format', k0.format, 'placeholder="A4, A5, 85 × 55 mm…"')) + champ('Exemplaires par feuille (poses)', input('poses', k0.poses || 1, 'inputmode="numeric"')) + '</div>' +
    '<div class="ligne-champs">' + champ('Coefficient page (1 = A4, 2 = A3)', input('coefFace', k0.coefFace || 1, 'inputmode="decimal"')) + champ('Marge spécifique % (vide = marge générale)', input('margePct', k0.margePct == null ? '' : k0.margePct, 'inputmode="decimal"')) + '</div>' +
    '<div class="checks">' + ck('pagesVar', k0.pagesVar, 'Nombre de pages variable') + ck('rv', k0.rv, 'Recto-verso possible') + ck('couleurDef', k0.couleurDef, 'Couleur par défaut') + '</div>' +
    '<p class="lbl">Papiers possibles</p><div class="checks">' + (arts.filter(a => (a.categorie || '') === 'Papier' || /papier|bristol|carte|couch/i.test(a.nom)).map(a => '<label class="check"><input type="checkbox" data-pap value="' + a.id + '"' + ((k0.papiers || []).indexOf(a.id) >= 0 ? ' checked' : '') + '> ' + esc(a.nom) + '</label>').join('') || '<span class="muet">Aucun papier en stock : créez-les dans Stock et achats.</span>') + '</div>' +
    '<div class="ligne-champs">' + champ('Impression noir et blanc (coût par page)', '<select name="encreNB">' + optArt(k0.encreNB) + '</select>') + champ('Impression couleur (coût par page)', '<select name="encreCoul">' + optArt(k0.encreCoul) + '</select>') + '</div>' +
    '<p class="lbl">Consommables par exemplaire</p><div id="rows-u">' + rowsU(k0.unites || []) + '</div><button type="button" class="btn btn-clair btn-petit" id="add-u">' + I('plus') + 'Ajouter un consommable</button>' +
    '<p class="lbl" style="margin-top:14px">Finitions proposées au comptoir <span class="muet" style="text-transform:none">(nom · article · quantité · minutes par exemplaire)</span></p><div id="rows-o">' + rowsO(k0.options || []) + '</div><button type="button" class="btn btn-clair btn-petit" id="add-o">' + I('plus') + 'Ajouter une finition</button>' +
    '<div class="ligne-champs" style="margin-top:14px">' + champ('Temps de travail par exemplaire (min)', input('minutes', k0.minutes || 0, 'inputmode="decimal"')) + champ('Temps fixe par commande (min)', input('minutesFixe', k0.minutesFixe || 0, 'inputmode="decimal"')) + '</div>' +
    '<div id="prod-apercu"></div></details></form>';
  modal({
    titre: p.id ? 'Modifier le service' : 'Nouveau service', large: true, corps,
    pied: (p.id ? '<button class="btn btn-danger" id="b-del-prod" style="margin-right:auto">' + I('supprimer') + 'Supprimer</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-prod">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-prod', el);
      const lireU = () => $$('[data-u]', el).map(r => ({ articleId: r.querySelector('[data-k=articleId]').value, qte: num(r.querySelector('[data-k=qte]').value) })).filter(u => u.articleId);
      const lireO = () => $$('[data-o]', el).map(r => ({ nom: r.querySelector('[data-k=nom]').value.trim(), articleId: r.querySelector('[data-k=articleId]').value, qte: num(r.querySelector('[data-k=qte]').value), minutes: num(r.querySelector('[data-k=minutes]').value) })).filter(o => o.nom);
      const lire = () => {
        const chk = n => f.querySelector('[name=' + n + ']').checked;
        const paliers = [0, 1, 2].map(i => ({ min: num(v(f, 'pmin' + i)), prix: num(v(f, 'ppx' + i)) })).filter(x => x.min > 0 && x.prix > 0);
        return { nom: v(f, 'nom'), categorie: v(f, 'categorie') || 'Divers', unite: v(f, 'unite') || 'unité', prix: num(v(f, 'prix')), prixCouleur: num(v(f, 'prixCouleur')), actif: v(f, 'actif') === '1', paliers,
          calc: { format: v(f, 'format'), poses: num(v(f, 'poses')) || 1, coefFace: num(v(f, 'coefFace')) || 1, margePct: v(f, 'margePct'), pagesVar: chk('pagesVar'), rv: chk('rv'), couleurDef: chk('couleurDef'),
            papiers: $$('[data-pap]', el).filter(x => x.checked).map(x => x.value), encreNB: v(f, 'encreNB'), encreCoul: v(f, 'encreCoul'), unites: lireU(), options: lireO(), minutes: num(v(f, 'minutes')), minutesFixe: num(v(f, 'minutesFixe')) } };
      };
      const apercu = () => {
        const d = lire(), z = $('#prod-apercu', el); if (!aRecette(d)) { z.innerHTML = ''; return; }
        const r1 = calculer(d, cfgDefaut(d), null), r100 = calculer(d, Object.assign(cfgDefaut(d), { qte: 100 }), null);
        z.innerHTML = '<div class="apercu"><div><span class="muet">Coût pour 1</span><b>' + fcfa(r1.cout) + '</b></div><div><span class="muet">Coût pour 100</span><b>' + fcfa(r100.cout) + '</b></div><div><span class="muet">Conseillé pour 100</span><b>' + fcfa(r100.conseille) + '</b></div><div><span class="muet">soit l\'unité</span><b>' + fcfa(r100.conseille / 100) + '</b></div></div>' +
          (arts.some(a => !puArticle(a)) ? '<p class="muet" style="margin:6px 0 0">Les articles sans prix d\'achat comptent pour 0 : saisissez vos achats pour un coût exact.</p>' : '');
      };
      el.addEventListener('input', apercu); el.addEventListener('change', apercu); apercu();
      $('#add-u', el).onclick = () => { const l = lireU(); l.push({ articleId: '', qte: 1 }); $('#rows-u', el).innerHTML = rowsU(l); };
      $('#add-o', el).onclick = () => { const l = $$('[data-o]', el).map(r => ({ nom: r.querySelector('[data-k=nom]').value, articleId: r.querySelector('[data-k=articleId]').value, qte: r.querySelector('[data-k=qte]').value, minutes: r.querySelector('[data-k=minutes]').value })); l.push({ nom: '', qte: 1, minutes: 0 }); $('#rows-o', el).innerHTML = rowsO(l); };
      el.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) { d.parentElement.remove(); apercu(); } });
      $('#b-prod', el).onclick = () => {
        const d = lire(); if (!d.nom) return toast('Le nom est obligatoire.', true);
        d.updatedAt = now();
        if (p.id) ecrire(db.collection('produits').doc(p.id).update(d)); else ecrire(db.collection('produits').add(Object.assign(d, { createdAt: now() })));
        fermer(); toast('Service enregistré');
      };
      const del = $('#b-del-prod', el);
      if (del) del.onclick = async () => { if (await confirmer('Supprimer « ' + p.nom + ' » du catalogue ?', 'Supprimer', true)) { ecrire(db.collection('produits').doc(p.id).delete()); fermer(); toast('Service supprimé'); } };
    }
  });
}

/* ============ Stock et achats ============ */
PAGES.stock = function () {
  const q = norm(S.f.stockQ), gere = role() !== 'operateur';
  const l = S.data.stock.filter(a => !q || norm(a.nom + ' ' + (a.categorie || '')).indexOf(q) >= 0).sort((a, b) => (num(a.quantite) <= num(a.seuil) ? 0 : 1) - (num(b.quantite) <= num(b.seuil) ? 0 : 1) || a.nom.localeCompare(b.nom));
  const alertes = S.data.stock.filter(a => num(a.quantite) <= num(a.seuil)).length;
  const valeur = S.data.stock.reduce((s, a) => s + Math.max(0, num(a.quantite)) * puArticle(a), 0);
  const mv = S.data.mouvements.slice(0, 10), ach = S.data.achats.slice(0, 8);
  return entete('Stock et achats', S.data.stock.length + ' article(s)' + (alertes ? ' · <b style="color:var(--rouge)">' + alertes + ' en alerte</b>' : ''), gere ? btn('Nouvel article', 'nouvel-article', 'btn-clair', 'plus') + btn('Nouvel achat', 'achat', 'btn-orange', 'entree') : '') +
    (gere && S.data.stock.length ? '<div class="grille g3" style="margin-bottom:16px">' + stat('Articles suivis', S.data.stock.length, 'papier, encre, consommables', 'stock', ['#E8F0FC', '#164f96']) + stat('En alerte', alertes, 'sous le seuil minimum', 'alerte', ['#FDECEC', '#a11f1f']) + stat('Valeur du stock', fcfa(valeur), 'au coût moyen d\'achat', 'argent', ['#E5F5EC', '#176b3b']) + '</div>' : '') +
    (S.data.stock.length ? '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-stock" type="search" placeholder="Rechercher un article…" value="' + esc(S.f.stockQ) + '" aria-label="Rechercher"></label></div>' +
      '<div class="carte tableau-wrap" style="margin-bottom:16px"><table class="tab tab-pile"><thead><tr><th>Article</th><th class="num">Quantité</th>' + (gere ? '<th class="num">Prix unitaire</th>' : '') + '<th class="num">Seuil</th><th></th></tr></thead><tbody>' +
      l.map(a => { const bas = num(a.quantite) <= num(a.seuil); return '<tr><td' + (estAdmin() ? ' class="clic" data-act="modifier-article" data-id="' + a.id + '"' : '') + '><div class="fort">' + esc(a.nom) + '</div><div class="muet">' + esc(a.categorie || '') + (a.qteLot ? ' · ' + esc(a.lot || 'lot') + ' de ' + fq(a.qteLot) + ' ' + esc(a.unite || '') : '') + '</div></td>' +
        '<td class="num">' + badge(fq(num(a.quantite)) + ' ' + (a.unite || ''), bas ? 'b-rouge' : 'b-vert') + '</td>' + (gere ? '<td class="num">' + (puArticle(a) ? fcfa(puArticle(a)) + '<div class="muet">par ' + esc(a.unite || 'unité') + '</div>' : badge('à saisir', 'b-orange')) + '</td>' : '') + '<td class="num muet">' + fq(num(a.seuil)) + '</td>' +
        '<td class="num" style="white-space:nowrap">' + (gere ? '<button class="btn btn-clair btn-petit" data-act="achat" data-id="' + a.id + '">' + I('entree') + 'Achat</button> ' : '') + '<button class="btn btn-clair btn-petit" data-act="mvt" data-id="' + a.id + '" data-t="sortie" aria-label="Sortie de stock">' + I('sortieStock') + 'Sortie</button></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="grille g2">' + (gere ? '<div class="carte carte-pad"><h2>Derniers achats</h2>' + (ach.length ? ach.map(x => '<div class="ligne-liste"><div><b>' + esc(x.articleNom) + '</b> <span class="muet">· ' + esc(x.fournisseur || '') + '</span><div class="muet">' + dcourt(toDate(x.createdAt)) + ' · ' + fq(x.quantite) + ' ' + esc(x.unite || '') + ' · ' + fcfa(x.prixUnitaire) + ' l\'unité</div></div><b>' + fcfa(x.montant) + '</b></div>').join('') : '<p class="muet" style="margin:0">Aucun achat enregistré.</p>') + '</div>' : '') +
      '<div class="carte carte-pad"><h2>Derniers mouvements</h2>' + (mv.length ? mv.map(m => '<div class="ligne-liste"><div><b>' + esc(m.articleNom) + '</b> <span class="muet">· ' + esc(m.motif || '') + '</span><div class="muet">' + dhfmt(toDate(m.createdAt)) + ' · ' + esc(m.par || '') + '</div></div>' + badge((m.type === 'entree' ? '+' : '−') + fq(num(m.qte)), m.type === 'entree' ? 'b-vert' : 'b-orange') + '</div>').join('') : '<p class="muet" style="margin:0">Aucun mouvement.</p>') + '</div></div>'
      : '<div class="carte">' + vide('stock', 'Aucun article en stock', 'Installez le stock de départ (papiers, toners, pochettes, spirales) ou créez vos articles.', estAdmin() ? btn('Installer le stock et les services DG', 'installer-depart', 'btn-orange', 'telecharger') : btn('Nouvel article', 'nouvel-article', 'btn-orange', 'plus')) + '</div>');
};
POST.stock = c => { const q = $('#q-stock', c); if (q) q.oninput = () => { S.f.stockQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-stock'); n.focus(); n.setSelectionRange(pos, pos); }; };
function formArticle(a) {
  const nouveau = !a; a = a || { unite: 'feuille', categorie: 'Papier', seuil: 0, quantite: 0, qteLot: 500, lot: 'rame' };
  modal({
    titre: nouveau ? 'Nouvel article de stock' : 'Modifier l\'article',
    corps: '<form id="f-art">' + champ('Nom de l\'article', input('nom', a.nom, 'required placeholder="Ex. : Papier A4 80 g"')) +
      '<div class="ligne-champs">' + champ('Catégorie', select('categorie', CATS_ART, a.categorie || 'Autre')) + champ('Unité de consommation', input('unite', a.unite, 'placeholder="feuille, page, pochette…"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Acheté par (nom du lot)', input('lot', a.lot || '', 'placeholder="rame, boîte, cartouche…"')) + champ('Unités par lot', input('qteLot', a.qteLot || '', 'inputmode="numeric" placeholder="500"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Prix d\'un lot (F)', input('prixLot', a.prixLot || '', 'inputmode="numeric"')) + champ('Prix unitaire (F) · calculé', input('prixUnitaire', puArticle(a) ? Math.round(puArticle(a) * 100) / 100 : '', 'inputmode="decimal"')) + '</div>' +
      '<div class="ligne-champs">' + (nouveau ? champ('Quantité en stock (en ' + esc(a.unite) + ')', input('quantite', a.quantite, 'inputmode="decimal"')) : '') + champ('Seuil d\'alerte', input('seuil', a.seuil, 'inputmode="decimal"')) + '</div>' +
      '<p class="muet" style="margin:0">Pour un toner, l\'unité est la <b>page</b> et les unités par lot sont le <b>rendement</b> annoncé (ex. 20 000 pages) : l\'application calcule le coût d\'une page.</p></form>',
    pied: (!nouveau && estAdmin() ? '<button class="btn btn-danger" id="b-del-art" style="margin-right:auto">' + I('supprimer') + 'Supprimer</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-art">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-art', el), pu = f.querySelector('[name=prixUnitaire]');
      const calc = () => { const l = num(v(f, 'prixLot')), q = num(v(f, 'qteLot')); if (l > 0 && q > 0) pu.value = Math.round(l / q * 100) / 100; };
      f.querySelector('[name=prixLot]').oninput = calc; f.querySelector('[name=qteLot]').oninput = calc;
      $('#b-art', el).onclick = () => {
        const d = { nom: v(f, 'nom'), categorie: v(f, 'categorie'), unite: v(f, 'unite'), lot: v(f, 'lot'), qteLot: num(v(f, 'qteLot')), prixLot: num(v(f, 'prixLot')), prixUnitaire: num(v(f, 'prixUnitaire')), seuil: num(v(f, 'seuil')), updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (!nouveau) ecrire(db.collection('stock').doc(a.id).update(d)); else ecrire(db.collection('stock').add(Object.assign(d, { quantite: num(v(f, 'quantite')), createdAt: now() })));
        fermer(); toast('Article enregistré');
      };
      const del = $('#b-del-art', el);
      if (del) del.onclick = async () => { if (await confirmer('Supprimer l\'article « ' + a.nom + ' » ?', 'Supprimer', true)) { ecrire(db.collection('stock').doc(a.id).delete()); fermer(); toast('Article supprimé'); } };
    }
  });
}
function formAchat(a0) {
  const arts = S.data.stock.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  if (!arts.length) return toast('Créez d\'abord un article de stock.', true);
  const fourn = Array.from(new Set(S.data.achats.map(x => x.fournisseur).filter(Boolean)));
  const a = a0 || arts[0];
  modal({
    titre: 'Nouvel achat',
    corps: '<form id="f-ach"><datalist id="dl-fourn">' + fourn.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' +
      champ('Article acheté', '<select name="articleId">' + arts.map(x => '<option value="' + x.id + '"' + (x.id === a.id ? ' selected' : '') + '>' + esc(x.nom) + '</option>').join('') + '</select>') +
      '<div class="ligne-champs">' + champ('Nombre de lots achetés', input('nbLots', '1', 'inputmode="decimal"')) + champ('Prix d\'un lot (F)', input('prixLot', a.prixLot || '', 'inputmode="numeric" required')) + '</div>' +
      '<div class="ligne-champs">' + champ('Unités par lot', input('qteLot', a.qteLot || '', 'inputmode="numeric"')) + champ('Transport et frais (F)', input('frais', '', 'inputmode="numeric" placeholder="0"')) + '</div>' +
      champ('Fournisseur', input('fournisseur', '', 'list="dl-fourn" placeholder="Nom du fournisseur"')) +
      '<div class="apercu" id="ach-res"></div>' +
      '<label class="check"><input type="checkbox" name="paye" checked> Payé maintenant (enregistrer la dépense en caisse)</label><div class="ligne-champs" style="margin-top:8px">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ach">' + I('ok') + 'Enregistrer l\'achat</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-ach', el), sel = f.querySelector('[name=articleId]');
      const art = () => article(sel.value);
      const calc = () => {
        const x = art(), n = num(v(f, 'nbLots')), pl = num(v(f, 'prixLot')), ql = num(v(f, 'qteLot')), fr = num(v(f, 'frais'));
        const qte = n * ql, montant = n * pl + fr, pu = qte ? montant / qte : 0, stockQ = Math.max(0, num(x.quantite)), cmup = qte ? (stockQ * puArticle(x) + montant) / (stockQ + qte) : puArticle(x);
        $('#ach-res', el).innerHTML = '<div><span class="muet">Quantité reçue</span><b>' + fq(qte) + ' ' + esc(x.unite || '') + '</b></div><div><span class="muet">Montant</span><b>' + fcfa(montant) + '</b></div><div><span class="muet">Prix unitaire de l\'achat</span><b>' + fcfa(pu) + '</b></div><div><span class="muet">Nouveau coût moyen</span><b>' + fcfa(cmup) + '</b></div>';
        return { x, qte, montant, pu, cmup, n, pl, ql, fr };
      };
      sel.onchange = () => { const x = art(); f.querySelector('[name=prixLot]').value = x.prixLot || ''; f.querySelector('[name=qteLot]').value = x.qteLot || ''; calc(); };
      f.addEventListener('input', calc); calc();
      $('#b-ach', el).onclick = () => {
        const r = calc(); if (!(r.qte > 0) || !(r.montant > 0)) return toast('Indiquez le nombre de lots, le prix d\'un lot et les unités par lot.', true);
        const b = db.batch(), ra = db.collection('achats').doc(), fournisseur = v(f, 'fournisseur'), paye = f.querySelector('[name=paye]').checked;
        b.set(ra, { articleId: r.x.id, articleNom: r.x.nom, unite: r.x.unite || '', fournisseur, nbLots: r.n, prixLot: r.pl, qteLot: r.ql, frais: r.fr, quantite: r.qte, montant: r.montant, prixUnitaire: Math.round(r.pu * 100) / 100, paye, par: S.profil.nom, createdAt: now() });
        b.update(db.collection('stock').doc(r.x.id), { quantite: FV.increment(r.qte), prixUnitaire: Math.round(r.cmup * 100) / 100, prixLot: r.pl, qteLot: r.ql, fournisseur, updatedAt: now() });
        b.set(db.collection('mouvements').doc(), { articleId: r.x.id, articleNom: r.x.nom, type: 'entree', qte: r.qte, motif: 'Achat' + (fournisseur ? ' · ' + fournisseur : ''), par: S.profil.nom, createdAt: now() });
        if (paye) b.set(db.collection('depenses').doc(), { libelle: 'Achat · ' + fq(r.n) + ' × ' + r.x.nom, montant: r.montant, categorie: r.x.categorie === 'Encre & toner' ? 'Encre & toner' : 'Papier & consommables', mode: v(f, 'mode'), date: TS.now(), achatId: ra.id, par: S.profil.nom, createdAt: now() });
        ecrire(b.commit()); fermer(); toast('Achat enregistré · nouveau prix unitaire ' + fcfa(r.cmup));
      };
    }
  });
}

/* ============ Paramètres de calcul ============ */
function formTarif() {
  const T = tarif(), c = (n, lib, aide) => champ(lib, input(n, T[n], 'inputmode="decimal"') + (aide ? '<span class="muet" style="font-size:12px">' + aide + '</span>' : ''));
  modal({
    titre: 'Paramètres de calcul des prix',
    corps: '<form id="f-tarif"><div class="ligne-champs">' + c('tauxHoraire', 'Coût de la main-d\'œuvre (F par heure)') + c('fraisPct', 'Frais généraux (%)', 'électricité, loyer, entretien, usure') + '</div>' +
      '<div class="ligne-champs">' + c('margePct', 'Marge générale (%)') + c('margeMinPct', 'Marge minimale, prix plancher (%)') + '</div>' +
      '<div class="ligne-champs">' + c('gachePct', 'Gâche de papier (%)', 'essais et ratés') + c('urgencePct', 'Majoration urgence (%)') + '</div>' +
      '<div class="ligne-champs">' + champ('Arrondi des prix', select('arrondi', [{ v: 5, l: 'au 5 F' }, { v: 25, l: 'au 25 F' }, { v: 50, l: 'au 50 F' }, { v: 100, l: 'au 100 F' }], T.arrondi)) + c('acomptePct', 'Acompte conseillé (%)') + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-tarif">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-tarif', el).onclick = () => { const f = $('#f-tarif', el), d = {}; Object.keys(TARIF_DEF).forEach(k => d[k] = num(v(f, k))); ecrire(db.collection('parametres').doc('tarif').set(d, { merge: true })); S.tarif = Object.assign({}, S.tarif, d); fermer(); toast('Paramètres enregistrés'); page(); }; }
  });
}

/* ============ Documents imprimables ============ */
function imprimer(type, c, p) {
  const e = ent();
  if (type === 'atelier') return imprimerAtelier(c);
  if (type === 'cloture') return imprimerCloture(c);
  if (type === 'livraison') return imprimerLivraison(c);
  if (type === 'avoir') return imprimerAvoir(c);
  const titre = type === 'devis' ? 'DEVIS' : type === 'recu' ? 'REÇU DE PAIEMENT' : 'FACTURE';
  const tete = '<div class="doc-tete">' + logoSVG(false) + '<div class="doc-ent"><b style="font-size:13pt">' + esc(e.nom) + '</b><br>' + esc(e.adresse) + (e.tel ? '<br>Tél. : ' + esc(e.tel) : '') + (e.email ? '<br>' + esc(e.email) : '') + (e.rccm ? '<br>' + esc(e.rccm) : '') + '</div></div>';
  const ref = type === 'recu' ? 'Reçu n° R-' + String(p.id || '').slice(0, 6).toUpperCase() : 'N° ' + esc(c.numero);
  const date = type === 'recu' ? dhfmt(toDate(p.date)) : dfmt(toDate(c.createdAt) || new Date());
  let corps = '<div class="doc-titre"><div><h1>' + titre + '</h1><div>' + ref + '</div><div>Date : ' + date + '</div>' + (type === 'recu' ? '<div>Commande : ' + esc(c.numero) + '</div>' : '') + (c.refCommande ? '<div>Commande : ' + esc(c.refCommande) + '</div>' : '') + '</div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">CLIENT</div><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<br>' + esc(c.clientTel) : '') + '</div></div>';
  if (type === 'recu') {
    corps += '<table><tbody><tr><td>Montant reçu</td><td class="num" style="font-size:16pt;font-weight:800">' + fcfa(p.montant) + '</td></tr><tr><td>Mode de paiement</td><td class="num">' + esc(p.mode) + '</td></tr>' + (p.note ? '<tr><td>Objet</td><td class="num">' + esc(p.note) + '</td></tr>' : '') + '<tr><td>Total de la commande</td><td class="num">' + fcfa(c.total) + '</td></tr><tr><td>Total payé à ce jour</td><td class="num">' + fcfa(c.paye) + '</td></tr><tr><td><b>Reste à payer</b></td><td class="num"><b>' + fcfa(reste(c)) + '</b></td></tr></tbody></table>' +
      '<div class="doc-sign"><div>Encaissé par : ' + esc(p.par || '') + '</div><div>Signature et cachet</div></div>';
  } else {
    corps += '<table><thead><tr><th>Désignation</th><th class="num">Qté</th><th class="num">Prix unitaire</th><th class="num">Montant</th></tr></thead><tbody>' + (c.lignes || []).map(l => '<tr><td>' + esc(l.designation) + '</td><td class="num">' + num(l.qte) + '</td><td class="num">' + fcfa(l.pu) + '</td><td class="num">' + fcfa(l.montant != null ? l.montant : num(l.qte) * num(l.pu)) + '</td></tr>').join('') + '</tbody></table>' +
      '<div class="tot"><div><span>Sous-total</span><span>' + fcfa((c.lignes || []).reduce((s, l) => s + (l.montant != null ? num(l.montant) : num(l.qte) * num(l.pu)), 0)) + '</span></div>' + (num(c.remise) ? '<div><span>Remise</span><span>−' + fcfa(c.remise) + '</span></div>' : '') + '<div class="g"><span>TOTAL</span><span>' + fcfa(c.total) + '</span></div>' +
      (type === 'facture' && num(c.avoirs) ? '<div><span>Avoirs</span><span>−' + fcfa(c.avoirs) + '</span></div>' : '') +
      (type === 'facture' ? '<div><span>Déjà payé</span><span>' + fcfa(c.paye) + '</span></div><div><b>Reste à payer</b><b>' + fcfa(reste(c)) + '</b></div>' : '') + '</div>' +
      (texteTech(c) ? '<p style="margin-top:18px"><b>Caractéristiques :</b> ' + esc(texteTech(c)) + '</p>' : '') +
      (c.notes ? '<p style="margin-top:' + (texteTech(c) ? '6' : '18') + 'px"><b>Détails :</b> ' + esc(c.notes) + '</p>' : '') +
      (type === 'devis' ? '<p style="margin-top:18px">' + (c.dateLivraison ? 'Devis valable jusqu\'au ' + dfmt(new Date(c.dateLivraison + 'T00:00')) + '. ' : 'Devis valable 30 jours. ') + 'Bon pour accord (date, signature et mention « lu et approuvé ») :</p>' : '') +
      '<div class="doc-sign"><div>Le client</div><div>Pour ' + esc(e.nom) + '</div></div>';
  }
  $('#print-root').innerHTML = '<div class="doc">' + tete + corps + '<div class="doc-pied">' + esc(e.pied) + '</div></div>';
  setTimeout(() => window.print(), 150);
}
function imprimerLivraison(c) {
  const lv = c.livraison || {};
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() + '<div class="doc-titre"><div><h1>BON DE LIVRAISON</h1><div>Commande ' + esc(c.numero) + '</div><div>Remis le ' + dhfmt(toDate(lv.le) || new Date()) + '</div></div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">CLIENT</div><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<br>' + esc(c.clientTel) : '') + '</div></div>' +
    '<table><thead><tr><th>Désignation</th><th class="num">Quantité</th></tr></thead><tbody>' + (c.lignes || []).map(l => '<tr><td>' + esc(l.designation) + '</td><td class="num">' + num(l.qte) + '</td></tr>').join('') + '</tbody></table>' +
    '<p>Reste à payer à la remise : <b>' + fcfa(reste(c)) + '</b></p><div class="doc-sign"><div>Reçu par : ' + esc(lv.recuPar || '') + '<br><br>Signature</div><div>Remis par : ' + esc(S.profil.nom) + '</div></div></div>';
  setTimeout(() => window.print(), 150);
}
function imprimerAvoir(x) {
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() + '<div class="doc-titre"><div><h1>AVOIR</h1><div>N° ' + esc(x.numero) + '</div><div>Date : ' + dfmt(toDate(x.date || x.createdAt) || new Date()) + '</div><div>Sur la facture ' + esc(x.factureNumero) + ' · commande ' + esc(x.commandeNumero || '') + '</div></div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">CLIENT</div><b>' + esc(x.clientNom) + '</b></div></div>' +
    '<table><thead><tr><th>Motif</th><th class="num">Montant</th></tr></thead><tbody><tr><td>' + esc(x.motif) + '</td><td class="num"><b>−' + fcfa(x.montant) + '</b></td></tr></tbody></table>' +
    '<div class="doc-sign"><div>Le client</div><div>Pour ' + esc(ent().nom) + '</div></div><div class="doc-pied">' + esc(ent().pied) + '</div></div>';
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
  aller: d => { location.hash = '#/' + d.r; },
  tarif: () => formTarif(),
  'installer-depart': () => installerDepart(),
  achat: d => formAchat(d.id ? article(d.id) : null),
  'cpt-fam': d => { S.cpt.fam = d.k; cptRendreServices(); },
  'cpt-svc': d => { const p = S.data.produits.find(x => x.id === d.id); if (!p) return; S.cpt.serviceId = p.id; S.cpt.cfg = cfgDefaut(p); cptRendreServices(); cptRendreConfig(); if (window.innerWidth < 1100) { const z = $('#cpt-config'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  'cpt-set': d => { S.cpt.cfg[d.k] = d.v === 'true'; cptRendreConfig(); },
  'cpt-opt': d => { const o = S.cpt.cfg.options || (S.cpt.cfg.options = []), i = o.indexOf(d.k); if (i >= 0) o.splice(i, 1); else o.push(d.k); cptRendreConfig(); },
  'cpt-ajouter': () => { const p = S.data.produits.find(x => x.id === S.cpt.serviceId); if (!p) return; const l = cptLigneDe(p, S.cpt.cfg); if (!l.montant) l.prixManuel = true; S.cpt.lignes.push(l); S.cpt.serviceId = ''; S.cpt.cfg = null; cptRendreServices(); cptRendreConfig(); cptRendrePanier(); toast('Ajouté au panier'); if (window.innerWidth < 1100) { const z = $('#cpt-panier'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  'cpt-suppr': d => { S.cpt.lignes.splice(+d.i, 1); cptRendrePanier(); },
  'cpt-vider': async () => { if (!S.cpt || (!S.cpt.lignes.length && !S.cpt.clientNom) || await confirmer('Effacer le client et le panier en cours ?', 'Tout effacer', true)) { S.cpt = null; page(); } },
  'cpt-libre': () => cptLigneLibre(),
  'cpt-devis': () => cptEnregistrer('devis'),
  'cpt-commande': () => cptEnregistrer('commande'),
  'calc-q': d => { S.f.calcQ = +d.k; page(); },
  'calc-appliquer': async d => { const p = S.data.produits.find(x => x.id === d.id); if (p && await confirmer('Fixer le prix public de « ' + p.nom + ' » à ' + fcfa(+d.pu) + ' par ' + (p.unite || 'unité') + ' ?', 'Appliquer')) ecrire(db.collection('produits').doc(p.id).update({ prix: +d.pu, paliers: [], updatedAt: now() }), 'Prix mis à jour'); },
  'prod-moi': d => { S.f.prodMoi = d.k; page(); },
  'kb-move': d => { const c = S.data.commandes.find(x => x.id === d.id); if (!c) return; if (d.s === 'livrée' && peut('livraisons')) formLivraison(c); else passerEtape(c, d.s); },
  livrer: d => { const c = S.data.commandes.find(x => x.id === d.id); if (c) formLivraison(c); },
  'livr-wa': d => { const c = S.data.commandes.find(x => x.id === d.id); if (c) whatsapp(c, 'prete'); },
  'fac-t': d => { S.f.facT = d.k; page(); },
  'fac-emettre': async d => { const c = S.data.commandes.find(x => x.id === d.id); if (c && await confirmer('Émettre la facture définitive de ' + c.numero + ' (' + fcfa(c.total) + ') ?', 'Émettre la facture')) { const f = await emettreFacture(c); if (f) imprimerFacture(f); } },
  'fac-print': d => { const f = S.data.factures.find(x => x.id === d.id); if (!f) return; if (f.type === 'avoir') imprimer('avoir', f); else imprimerFacture(f); },
  'fac-avoir': d => { const f = S.data.factures.find(x => x.id === d.id); if (f) formAvoir(f); },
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

/* DG Imprimerie · Application de gestion
   Une seule page : Firebase (connexion + base de données) + interface. */
(function () {
'use strict';
/* Style d'affichage choisi sur cet appareil (Paramètres → Affichage) */
const AFFICHAGES = [
  ['classique', 'Classique DG', 'Menu noir à gauche, fond clair, accents orange. Le style d\'origine.', ['#111', '#F6F5F2', '#fff', '#F5A623', '']],
  ['clair', 'Clair épuré', 'Menu blanc, tout en clair, sans ombres : reposant et moderne.', ['#fff', '#FAFAF8', '#fff', '#F5A623', '']],
  ['nuit', 'Nuit', 'Fond sombre : moins de fatigue le soir et dans les locaux peu éclairés.', ['#0A0A0A', '#121212', '#1C1C1C', '#F5A623', '']],
  ['compact', 'Compact (bureau)', 'Texte plus petit, plus de lignes à l\'écran : idéal sur PC pour les listes et la caisse.', ['#111', '#F6F5F2', '#fff', '#F5A623', 'compact']],
  ['confort', 'Grand confort', 'Texte et boutons agrandis : lecture facile, idéal sur tablette ou pour une vue fatiguée.', ['#111', '#F6F5F2', '#fff', '#F5A623', 'confort']],
  ['haut', 'Menu en haut', 'Le menu devient une barre en haut : toute la largeur pour travailler (PC, tablette).', ['#111', '#F6F5F2', '#fff', '#F5A623', 'haut']],
  ['contraste', 'Contraste élevé', 'Noir sur blanc, bordures épaisses : lisible en plein soleil.', ['#000', '#fff', '#fff', '#FFB000', 'contraste']],
  ['verre', 'Verre dépoli', 'Repris de DG SCHOOLS : cartes translucides sur un fond en dégradé. Élégant, très moderne.', ['#111', 'linear-gradient(135deg,#2a2a2a,#F5A623)', 'rgba(255,255,255,.75)', '#F5A623', 'verre']]];
/* Thèmes de couleurs, repris de la banque de DG SCHOOLS : [nom, menu, menu 2, accent (boutons), couleur des liens, fond] */
const COULEURS = [
  ['dg', 'Orange DG (d\'origine)', '#111111', '#1C1C1C', '#F5A623', '#9A5800', '#F6F5F2'],
  ['nuitor', 'Nuit et or', '#1B1F4B', '#262B66', '#F5B301', '#0A7F58', '#EEF0F8'],
  ['emeraude', 'Émeraude royale', '#064E3B', '#065F46', '#F5B301', '#047857', '#ECF5F1'],
  ['ocean', 'Océan', '#0C4A6E', '#075985', '#FBBF24', '#0369A1', '#EEF5FA'],
  ['bleu', 'Bleu royal', '#172554', '#1E3A8A', '#F5B301', '#1D4ED8', '#EEF2FB'],
  ['bordeaux', 'Bordeaux royal', '#4C0519', '#6B0F2A', '#F5B301', '#9F1239', '#F8EEF1'],
  ['sable', 'Sable du désert', '#5B3A1A', '#734B24', '#F59E0B', '#B45309', '#F7F1E8'],
  ['cuivre', 'Minuit et cuivre', '#111827', '#1F2937', '#F59E0B', '#C2410C', '#F1F2F5'],
  ['ardoise', 'Ardoise et ciel', '#1E293B', '#334155', '#38BDF8', '#0284C7', '#EEF2F6'],
  ['lagon', 'Lagon', '#134E4A', '#115E59', '#FACC15', '#0F766E', '#ECF6F5'],
  ['indigo', 'Indigo', '#1E1B4B', '#312E81', '#FBBF24', '#4338CA', '#EFEFFA'],
  ['foret', 'Forêt', '#14321F', '#1C4A2C', '#EAB308', '#15803D', '#EEF4EF'],
  ['graphite', 'Graphite', '#18181B', '#27272A', '#22C55E', '#16A34A', '#F2F2F3']];
const coulActuelle = () => { try { const c = localStorage.getItem('dg-coul'); return COULEURS.some(x => x[0] === c) ? c : 'dg'; } catch (e) { return 'dg'; } };
function appliquerCoul(k) {
  try { localStorage.setItem('dg-coul', k); } catch (e) { /* stockage indisponible */ }
  const r = document.documentElement, t = COULEURS.find(x => x[0] === k), V = ['--noir', '--noir2', '--noir3', '--orange', '--orange-fonce', '--orange-texte', '--orange-pale', '--fond'];
  V.forEach(v => r.style.removeProperty(v)); r.dataset.coul = k;
  if (!t || k === 'dg') return;
  const a = r.dataset.aff, sombre = a === 'nuit';
  if (a === 'contraste') return;   /* le contraste élevé garde le noir et blanc */
  r.style.setProperty('--orange', t[4]); r.style.setProperty('--orange-fonce', t[5]);
  if (!sombre) { r.style.setProperty('--noir', t[2]); r.style.setProperty('--noir2', t[3]); r.style.setProperty('--noir3', 'color-mix(in srgb,' + t[3] + ' 80%,#fff)'); r.style.setProperty('--orange-texte', t[5]); r.style.setProperty('--orange-pale', 'color-mix(in srgb,' + t[4] + ' 16%,#fff)'); r.style.setProperty('--fond', t[6]); }
}
const affActuel = () => { try { const a = localStorage.getItem('dg-aff'); return AFFICHAGES.some(x => x[0] === a) ? a : 'classique'; } catch (e) { return 'classique'; } };
const menuReduit = () => { try { return localStorage.getItem('dg-menu') === 'reduit'; } catch (e) { return false; } };
/* v45 — Banque de 10 affichages pour ordinateur (propre à chaque appareil) */
const AFF_PC = [['tableau', 'Tableau de bord', 'Bandeau et « À traiter » à droite (conseillé)'], ['cockpit', 'Cockpit 3 colonnes', 'Panneau fixe à droite : rappels et travaux à livrer'], ['haut', 'Menu en haut', 'Menu horizontal, toute la largeur pour le travail'], ['double', 'Double colonne', 'Icônes des rubriques, puis liste des pages'], ['compact', 'Compact', 'Cartes serrées : davantage sur un seul écran'],
  ['mosaique', 'Mosaïque', 'Grandes tuiles colorées vers toutes les pages'], ['comptoir', 'Comptoir d\'abord', 'Touches rapides en grand, chiffres à droite'], ['direction', 'Direction', 'Chiffres et encaissements de la semaine d\'abord'], ['epure', 'Épuré', 'Grand bandeau et quatre actions, le reste plus bas'], ['rail', 'Rail d\'icônes', 'Menu réduit aux icônes, contenu le plus large']];
const pcAct = () => { try { const k = localStorage.getItem('dg-pc'); return AFF_PC.some(x => x[0] === k) ? k : 'tableau'; } catch (e) { return 'tableau'; } };
const menuForce = () => ({ rail: 'reduit', haut: 'grand', double: 'grand' })[pcAct()] || '';
function appliquerAff(id) {
  document.documentElement.dataset.aff = id; majPc();
  try { localStorage.setItem('dg-aff', id); } catch (e) { /* stockage indisponible */ }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = ({ nuit: '#121212', clair: '#ffffff', contraste: '#000000' })[id] || '#111111';
}
/* Banque de modèles complets (couleurs de tout l'écran) : une sélection des 51 modèles de DG SCHOOLS et des modèles propres à l'imprimerie.
   [id, nom, catégorie, menu, menu 2, accent, fond, carte, texte, texte doux, bouton, texte du bouton, bordure, sombre, verre,
    cartes (ombre, bord, verre, relief, pâte, filet, haut, bas), boutons (carte, pilule, carré, arcade, rond), barre de navigation (flot, clair, barre, filet, bulle, rail gauche, rail droit, rail flottant), arrondi,
    texte de l'en-tête, fond de la barre, icônes, icône active (fond), icône active (texte)] */
const MODELES = [["i01", "Noir et or DG (actuel)", "imp", "#111111", "#1C1C1C", "#F5A623", "#F6F5F2", "#FFFFFF", "#111111", "#5F5A52", "#F5A623", "#111111", "#E7E2D8", 0, 0, "ombre", "carte", "clair", 22, "#FFFFFF", "#FFFFFF", "#8A847A", "#FFF4E0", "#111111"], ["i02", "Quadrichromie CMJN", "imp", "#0B1220", "#14203A", "#E5007E", "#F4F7FB", "#FFFFFF", "#0B1220", "#56627A", "#1EA0E6", "#FFFFFF", "#E1E7F0", 0, 0, "bord", "pilule", "flot", 20, "#FFFFFF", "#0B1220", "#8D97AD", "#E5007E", "#FFFFFF"], ["i03", "Papier kraft", "imp", "#3E2C1C", "#4E3824", "#D9A441", "#F3EBDD", "#FFFBF3", "#2E2116", "#7A6650", "#8B5E34", "#FFFFFF", "#E6D7BF", 0, 0, "bord", "carre", "barre", 10, "#FFFFFF", "#3E2C1C", "#CDB99B", "#D9A441", "#3E2C1C"], ["i04", "Encre de Chine (sombre)", "imp", "#000000", "#0E0E0E", "#F5A623", "#0E0E0E", "#1A1A1A", "#EDEDED", "#A3A3A3", "#F5A623", "#111111", "#2A2A2A", 1, 0, "bord", "carte", "barre", 18, "#FFFFFF", "#000000", "#8A8A8A", "#F5A623", "#111111"], ["i05", "Offset bleu", "imp", "#0B3A75", "#0E4A93", "#FFC400", "#EEF3FA", "#FFFFFF", "#0B2545", "#52647D", "#0B3A75", "#FFFFFF", "#DCE5F2", 0, 0, "ombre", "carte", "flot", 20, "#FFFFFF", "#0B3A75", "#9FB3D1", "#FFC400", "#0B3A75"], ["i06", "Magenta pop", "imp", "#4A0D3A", "#62124D", "#FF2E93", "#FFF2F8", "#FFFFFF", "#2E0A24", "#7D5A70", "#C2186B", "#FFFFFF", "#F5D9E7", 0, 0, "ombre", "pilule", "bulle", 24, "#FFFFFF", "#FFFFFF", "#9C7B8F", "#FF2E93", "#FFFFFF"], ["i07", "Cyan atelier (rail)", "imp", "#06343F", "#0A4654", "#00B5E2", "#ECF8FB", "#FFFFFF", "#062A33", "#4E6E76", "#007EA7", "#FFFFFF", "#D3ECF2", 0, 0, "ombre", "carte", "railg", 18, "#FFFFFF", "#06343F", "#9CC3CC", "#00B5E2", "#06343F"], ["m01", "01 Nuit et or affiné", "clas", "#1B1F4B", "#1B1F4B", "#F5B301", "#EEF0F8", "#FFFFFF", "#14173A", "#5A6080", "#0EA5E9", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 16, "#FFFFFF", "#1B1F4B", "#A9AECB", "#F5B301", "#1B1F4B"], ["m02", "02 Carte flottante", "clas", "#0A7F58", "#0A7F58", "#F5B301", "#F2F5F4", "#FFFFFF", "#14231C", "#5B6B63", "#0A7F58", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "clair", 16, "#FFFFFF", "#FFFFFF", "#7A8A82", "#0A7F58", "#FFFFFF"], ["m03", "03 Vague et bouton central", "doux", "#4338CA", "#C026D3", "#F5B301", "#F4F1FB", "#FFFFFF", "#24164F", "#6B6690", "#6D28D9", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "pilule", "clair", 18, "#FFFFFF", "#FFFFFF", "#8E86B0", "#6D28D9", "#FFFFFF"], ["m04", "04 Tableau de bord compact", "tdb", "#FFFFFF", "#FFFFFF", "#B45309", "#F6F7F9", "#FFFFFF", "#111827", "#6B7280", "#111827", "#FFFFFF", "#E5E7EB", 0, 0, "bord", "carre", "barre", 16, "#111827", "#111827", "#9CA3AF", "#FFFFFF", "#111827"], ["m05", "05 Sombre élégant", "sombre", "#0B0F1A", "#0B0F1A", "#F5B301", "#0B0F1A", "#141A2A", "#E5E7EB", "#8B93AD", "#F5B301", "#0B0F1A", "#1F2840", 1, 0, "bord", "carte", "flot", 16, "#FFFFFF", "#1E263C", "#8B93AD", "#F5B301", "#0B0F1A"], ["m06", "06 Minimaliste", "clas", "#FFFFFF", "#FFFFFF", "#0F172A", "#FFFFFF", "#FFFFFF", "#0F172A", "#64748B", "#0F172A", "#FFFFFF", "#EEF0F3", 0, 0, "filet", "carre", "filet", 16, "#0F172A", "#FFFFFF", "#94A3B8", "#0F172A", "#FFFFFF"], ["m07", "07 Verre dépoli", "verre", "#0E3B5C", "#0E6B8C", "#A5F3FC", "#0E3B5C", "rgba(255,255,255,.14)", "#FFFFFF", "rgba(255,255,255,.75)", "#FFFFFF", "#0E3B5C", "rgba(20,23,58,.08)", 1, 1, "verre", "carte", "flot", 20, "#FFFFFF", "rgba(255,255,255,.16)", "rgba(255,255,255,.75)", "#FFFFFF", "#0E3B5C"], ["m08", "08 Mosaïque", "tdb", "#0F766E", "#0F766E", "#FACC15", "#F3F4F1", "#FFFFFF", "#1C1917", "#78716C", "#1C1917", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 20, "#FFFFFF", "#1C1917", "#A8A29E", "#FACC15", "#1C1917"], ["m09", "09 Arche andalouse", "fa", "#0B5E3A", "#0B5E3A", "#D4AF37", "#FBF8F0", "#FFFFFF", "#173A2B", "#5E7A6B", "#0B5E3A", "#FFFFFF", "#EADFC0", 0, 0, "bord", "arcade", "barre", 16, "#FFFFFF", "#0B5E3A", "#B9D3C5", "#D4AF37", "#0B5E3A"], ["m10", "10 Grand anneau", "tdb", "#1D4ED8", "#1D4ED8", "#FBBF24", "#EFF6FF", "#FFFFFF", "#0C2D57", "#4B6385", "#FBBF24", "#0C2D57", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 16, "#FFFFFF", "#FFFFFF", "#64748B", "#1D4ED8", "#FFFFFF"], ["m11", "11 Pastel doux", "doux", "#FFE4D6", "#FFE4D6", "#E76F51", "#FFF7F2", "#FFFFFF", "#3B2F2F", "#7B6A66", "#FFB4A2", "#3B2F2F", "rgba(20,23,58,.08)", 0, 0, "ombre", "pilule", "bulle", 22, "#3B2F2F", "#3B2F2F", "#FFE4D6", "#FFB4A2", "#3B2F2F"], ["m12", "12 Grande lisibilité", "rail", "#000000", "#000000", "#FFD60A", "#FFFFFF", "#FFFFFF", "#000000", "#222222", "#FFD60A", "#000000", "#000000", 0, 0, "bord", "carre", "barre", 16, "#FFFFFF", "#000000", "#FFFFFF", "#FFD60A", "#000000"], ["m13", "13 Éditorial", "clas", "#FAFAF7", "#FAFAF7", "#0B7A4B", "#FAFAF7", "#FFFFFF", "#121212", "#6A6A65", "#121212", "#FFFFFF", "#121212", 0, 0, "filet", "carre", "filet", 16, "#121212", "#FAFAF7", "#8A8A85", "#121212", "#FAFAF7"], ["m14", "14 Carte bancaire", "sombre", "#0E7C5A", "#3B1E6E", "#3FB950", "#0D1117", "#161B22", "#E6EDF3", "#7D8590", "#3FB950", "#0D1117", "#21262D", 1, 0, "bord", "carte", "barre", 18, "#FFFFFF", "#0D1117", "#7D8590", "#3FB950", "#0D1117"], ["m15", "15 Aurore", "verre", "#EDE9FE", "#E0F2FE", "#7C3AED", "#F7F5FF", "rgba(255,255,255,.72)", "#1E1B3A", "#6B6690", "#7C3AED", "#FFFFFF", "rgba(20,23,58,.08)", 0, 1, "verre", "carte", "flot", 22, "#1E1B3A", "rgba(255,255,255,.85)", "#8B86A8", "#7C3AED", "#FFFFFF"], ["m16", "16 Verre liquide", "verre", "#DCEBFA", "#F4F8FC", "#0A62C9", "#F4F8FC", "rgba(255,255,255,.62)", "#0B1B2B", "#4A5B6E", "#0A62C9", "#FFFFFF", "rgba(20,23,58,.08)", 0, 1, "verre", "pilule", "flot", 22, "#0B1B2B", "rgba(255,255,255,.7)", "#4A5B6E", "#FFFFFF", "#0A62C9"], ["m17", "17 Graphiques", "tdb", "#1570EF", "#1570EF", "#FDE68A", "#F5F7FB", "#FFFFFF", "#101828", "#667085", "#1570EF", "#FFFFFF", "#EAECF0", 0, 0, "bord", "carte", "clair", 16, "#FFFFFF", "#FFFFFF", "#98A2B3", "#1570EF", "#FFFFFF"], ["m18", "18 Zellige", "fa", "#0F3D6E", "#0F3D6E", "#E7C873", "#F6F3EC", "#FFFFFF", "#0F2A4A", "#55708F", "#0F3D6E", "#FFFFFF", "#C8A04A", 0, 0, "haut", "carre", "barre", 12, "#FFFFFF", "#0F3D6E", "#9DB4CF", "#E7C873", "#0F3D6E"], ["m19", "19 Nuit étoilée", "fa", "#1B1350", "#0A1230", "#F4C95D", "#0A1230", "rgba(255,255,255,.07)", "#EAE7FF", "#A9A3D6", "#F4C95D", "#1B1350", "rgba(255,255,255,.12)", 1, 0, "bord", "carte", "flot", 16, "#FFFFFF", "rgba(27,19,80,.92)", "#A9A3D6", "#F4C95D", "#1B1350"], ["m20", "20 Pâte à modeler", "doux", "#818CF8", "#818CF8", "#FDE68A", "#EEF2FF", "#FFFFFF", "#22223B", "#5C5C7A", "#FDBA74", "#22223B", "rgba(20,23,58,.08)", 0, 0, "pate", "pilule", "flot", 26, "#FFFFFF", "#FFFFFF", "#8D8DAA", "#4F46E5", "#FFFFFF"], ["m21", "21 Relief doux", "doux", "#E6EAF0", "#E6EAF0", "#2B6CB0", "#E6EAF0", "#E6EAF0", "#2D3748", "#718096", "#E6EAF0", "#2B6CB0", "rgba(20,23,58,.08)", 0, 0, "relief", "carte", "flot", 20, "#2D3748", "#E6EAF0", "#8592A6", "#E6EAF0", "#2B6CB0"], ["m22", "22 Fil de la journée", "tdb", "#FFFDF8", "#FFFDF8", "#B45309", "#FFFDF8", "#FFFFFF", "#1F2937", "#6B7280", "#B45309", "#FFFFFF", "#F1E7D3", 0, 0, "bord", "carte", "clair", 16, "#1F2937", "#FFFFFF", "#9CA3AF", "#B45309", "#FFFFFF"], ["m23", "23 Bandeau vertical", "rail", "#0C3B2E", "#0C3B2E", "#FFBA00", "#F3F5F4", "#FFFFFF", "#0F1F17", "#55705F", "#FFBA00", "#0C3B2E", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 16, "#FFFFFF", "#0C3B2E", "#9FC2B4", "#6D9773", "#FFFFFF"], ["v23-01", "23-01 Rail fin", "rail", "#0C3B2E", "#0C3B2E", "#FFBA00", "#F3F5F4", "#FFFFFF", "#0F1F17", "#55705F", "#FFBA00", "#0C3B2E", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 16, "#FFFFFF", "#0C3B2E", "#9FC2B4", "#FFBA00", "#0C3B2E"], ["v23-02", "23-02 Rail à droite bilingue", "rail", "#0B5E3A", "#0B5E3A", "#D4AF37", "#FBF8F0", "#FFFFFF", "#173A2B", "#5E7A6B", "#D4AF37", "#0B5E3A", "#EADFC0", 0, 0, "bord", "carte", "raild", 16, "#FFFFFF", "#0B5E3A", "#CFE3D8", "#D4AF37", "#0B5E3A"], ["v23-03", "23-03 Rail flottant", "rail", "#1E1B4B", "#1E1B4B", "#F59E0B", "#F1F3FE", "#FFFFFF", "#1E1B4B", "#5B5F8A", "#F59E0B", "#1E1B4B", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railf", 18, "#FFFFFF", "#1E1B4B", "#A5B4FC", "#818CF8", "#FFFFFF"], ["v23-04", "23-04 Intercalaires", "rail", "#FDE68A", "#FDE68A", "#B45309", "#FFFBEB", "#FFFFFF", "#1F2937", "#78350F", "#F59E0B", "#1F2937", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 16, "#1F2937", "#FFFDF7", "#1F2937", "#FDE68A", "#1F2937"], ["v23-05", "23-05 Rail à deux niveaux", "rail", "#0F172A", "#0F172A", "#38BDF8", "#F8FAFC", "#FFFFFF", "#0F172A", "#64748B", "#0F172A", "#FFFFFF", "#E2E8F0", 0, 0, "bord", "carte", "railg", 16, "#FFFFFF", "#0F172A", "#94A3B8", "#38BDF8", "#0F172A"], ["v23-06", "23-06 Date en colonne", "rail", "#B91C1C", "#B91C1C", "#FECACA", "#F4F4F0", "#FFFFFF", "#1C1917", "#78716C", "#1C1917", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 16, "#FFFFFF", "#B91C1C", "#FECACA", "#FFFFFF", "#B91C1C"], ["v23-07", "23-07 Rail en verre", "rail", "#0F4C5C", "#9A031E", "#FB8B24", "#0F4C5C", "rgba(255,255,255,.14)", "#FFFFFF", "rgba(255,255,255,.8)", "#FB8B24", "#FFFFFF", "rgba(20,23,58,.08)", 1, 1, "verre", "carte", "railf", 16, "#FFFFFF", "rgba(255,255,255,.16)", "rgba(255,255,255,.8)", "#FFFFFF", "#0F4C5C"], ["v23-08", "23-08 Jauge verticale", "rail", "#2E1065", "#2E1065", "#FBBF24", "#F5F3FF", "#FFFFFF", "#1E1B3A", "#6D5BA8", "#FBBF24", "#2E1065", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 16, "#FFFFFF", "#2E1065", "#C4B5FD", "#A78BFA", "#2E1065"], ["v23-09", "23-09 Rail clair et mosaïque", "rail", "#059669", "#059669", "#FDE047", "#F1F5F9", "#FFFFFF", "#0F172A", "#64748B", "#FDE047", "#0F172A", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 18, "#FFFFFF", "#FFFFFF", "#94A3B8", "#ECFDF5", "#059669"], ["v23-10", "23-10 Rail à compteurs", "rail", "#1C1917", "#1C1917", "#FB923C", "#FFF7ED", "#FFFFFF", "#1C1917", "#78716C", "#FB923C", "#1C1917", "#FED7AA", 0, 0, "bord", "carte", "railg", 16, "#FFFFFF", "#1C1917", "#D6D3D1", "#FB923C", "#1C1917"], ["v23-11", "23-11 Rail et bandeau soudés", "rail", "#0F766E", "#134E4A", "#FDE68A", "#F0FDFA", "#FFFFFF", "#134E4A", "#4B7A75", "#FDE68A", "#134E4A", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "railg", 16, "#FFFFFF", "#0F766E", "#99F6E4", "#FFFFFF", "#0F766E"], ["v09-01", "09-01 Arche émeraude de nuit", "fa", "#0B5E3A", "#062A1E", "#D4AF37", "#062A1E", "rgba(255,255,255,.05)", "#F2EBD3", "#A9C4B6", "#D4AF37", "#062A1E", "rgba(212,175,55,.5)", 1, 0, "bord", "arcade", "barre", 16, "#FFFFFF", "#04201A", "#8FB5A3", "#D4AF37", "#062A1E"], ["v09-02", "09-02 Arcades ivoire", "fa", "#FBF7EE", "#FBF7EE", "#A07D2C", "#FBF7EE", "#FFFFFF", "#3B3A2E", "#7A8B5A", "#7A8B5A", "#FFFFFF", "#EADFC0", 0, 0, "bord", "arcade", "clair", 16, "#3B3A2E", "#FFFFFF", "#A8A28A", "#7A8B5A", "#FFFFFF"], ["v09-03", "09-03 Arc polylobé turquoise", "fa", "#0E7490", "#0E7490", "#FDE68A", "#F5EEDF", "#FFFFFF", "#13343B", "#4B6A70", "#E9C46A", "#13343B", "#E9C46A", 0, 0, "bas", "carte", "barre", 16, "#FFFFFF", "#0E7490", "#A5E4F0", "#FDE68A", "#0E7490"], ["v17-01", "17-01 Graphiques de nuit", "tdb", "#0B0E14", "#0B0E14", "#22D3EE", "#0B0E14", "#121722", "#E5E7EB", "#8A93A6", "#22D3EE", "#0B0E14", "#1E2533", 1, 0, "bord", "carte", "barre", 16, "#FFFFFF", "#0B0E14", "#6B7280", "#22D3EE", "#0B0E14"], ["v17-02", "17-02 Mini-courbes partout", "tdb", "#F8FAFC", "#F8FAFC", "#7C3AED", "#F8FAFC", "#FFFFFF", "#0F172A", "#64748B", "#7C3AED", "#FFFFFF", "#E2E8F0", 0, 0, "bord", "carte", "clair", 16, "#0F172A", "#FFFFFF", "#94A3B8", "#7C3AED", "#FFFFFF"], ["v17-03", "17-03 Compteurs", "tdb", "#C2410C", "#C2410C", "#FED7AA", "#FFF8F1", "#FFFFFF", "#2B1B0E", "#9A6B4B", "#C2410C", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "clair", 18, "#FFFFFF", "#FFFFFF", "#B89A84", "#C2410C", "#FFFFFF"], ["v14-01", "14-01 Carte or sur blanc", "sombre", "#E7C873", "#8A6400", "#1C1917", "#FAFAF9", "#FFFFFF", "#1C1917", "#78716C", "#1C1917", "#E7C873", "#E7E5E4", 0, 0, "bord", "rond", "clair", 16, "#1C1917", "#FFFFFF", "#A8A29E", "#B8860B", "#FFFFFF"], ["v14-02", "14-02 Cartes empilées", "sombre", "#111827", "#374151", "#F472B6", "#0F0F1A", "#1A1A2E", "#EDEDF5", "#8E8EA8", "#F472B6", "#0F0F1A", "#2A2A44", 1, 0, "bord", "carte", "flot", 18, "#FFFFFF", "#1A1A2E", "#6B6B85", "#F472B6", "#0F0F1A"], ["v14-03", "14-03 Style mobile money", "sombre", "#1D9BF0", "#1D9BF0", "#FFFFFF", "#F0F6FF", "#FFFFFF", "#0B2545", "#5B7083", "#1D9BF0", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "rond", "clair", 16, "#FFFFFF", "#FFFFFF", "#8AA0B5", "#1D9BF0", "#FFFFFF"], ["v02-01", "02-01 Carte flottante de nuit", "clas", "#14213D", "#14213D", "#E85D04", "#F2F4F8", "#FFFFFF", "#14213D", "#5A6478", "#E85D04", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "clair", 16, "#FFFFFF", "#FFFFFF", "#8A968F", "#E85D04", "#FFFFFF"], ["v02-02", "02-02 Cartes superposées", "clas", "#7C3AED", "#7C3AED", "#F5B301", "#F5F3FF", "#FFFFFF", "#24164F", "#6B6690", "#7C3AED", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 16, "#FFFFFF", "#FFFFFF", "#8A80A8", "#7C3AED", "#FFFFFF"], ["v02-03", "02-03 Carte flottante avec avatar", "clas", "#0E7490", "#0E7490", "#F59E0B", "#F0FDFA", "#FFFFFF", "#13343B", "#4B6A70", "#0E7490", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "clair", 16, "#FFFFFF", "#FFFFFF", "#8A968F", "#0E7490", "#FFFFFF"], ["v01-01", "01-01 Actuel – verre nuit et or", "clas", "#1B1F4B", "#2B2F6B", "#F5B301", "#EEF0F8", "#FFFFFF", "#14173A", "#5A6080", "#0EA5E9", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 18, "#FFFFFF", "rgba(27,31,75,.92)", "#A9AECB", "#F5B301", "#1B1F4B"], ["v01-02", "01-02 Actuel – or sur ivoire", "clas", "#FFFDF6", "#FFFDF6", "#B8860B", "#F7F3E8", "#FFFFFF", "#14173A", "#5A6080", "#1B1F4B", "#FFFFFF", "#EADFC0", 0, 0, "bord", "carte", "flot", 16, "#1B1F4B", "#1B1F4B", "#A9AECB", "#B8860B", "#FFFFFF"], ["v01-03", "01-03 Actuel – nuit profonde", "sombre", "#0E1130", "#0E1130", "#F5B301", "#0E1130", "#181C45", "#E8E9F5", "#A9AECB", "#F5B301", "#0E1130", "#262B5A", 1, 0, "bord", "carte", "flot", 16, "#FFFFFF", "#181C45", "#A9AECB", "#F5B301", "#0E1130"], ["v01-04", "01-04 Actuel – émeraude et or", "clas", "#064E3B", "#064E3B", "#F5B301", "#ECFDF5", "#FFFFFF", "#0F2A20", "#4B6B5E", "#059669", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 16, "#FFFFFF", "#064E3B", "#9BD3BC", "#F5B301", "#064E3B"], ["v01-05", "01-05 Actuel – bandeau compact", "clas", "#1B1F4B", "#1B1F4B", "#F5B301", "#EEF0F8", "#FFFFFF", "#14173A", "#5A6080", "#0EA5E9", "#FFFFFF", "rgba(20,23,58,.08)", 0, 0, "ombre", "carte", "flot", 16, "#FFFFFF", "#1B1F4B", "#A9AECB", "#F5B301", "#1B1F4B"]];
const CAT_MODELES = [['imp', 'Imprimerie DG'], ['clas', 'Sobres et classiques'], ['sombre', 'Sombres et haut de gamme'], ['verre', 'Verre et lumière'], ['tdb', 'Tableaux de bord'], ['fa', 'Identité franco-arabe'], ['doux', 'Doux et ludiques'], ['rail', 'Menus sur le côté (rails)']];
const modeleActuel = () => { try { const m = localStorage.getItem('dg-modele'); return MODELES.some(x => x[0] === m) ? m : ''; } catch (e) { return ''; } };
const VARS_MODELE = ['--carte', '--texte', '--gris', '--bord', '--arr', '--ht', '--nv', '--nvo', '--nva', '--nvat', '--abg', '--abt', '--noir', '--noir2', '--noir3', '--orange', '--orange-fonce', '--orange-texte', '--orange-pale', '--fond'];
const clarte = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return 0.9; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
function appliquerModele(k) {
  try { if (k) localStorage.setItem('dg-modele', k); else localStorage.removeItem('dg-modele'); } catch (e) { /* stockage indisponible */ }
  const r = document.documentElement, t = MODELES.find(x => x[0] === k);
  VARS_MODELE.forEach(v => r.style.removeProperty(v)); ['modele', 'crt', 'btn', 'nav', 'tbc'].forEach(x => delete r.dataset[x]);
  if (!t || k === 'i01') { if (k !== 'i01') appliquerCoul(coulActuelle()); return; }
  r.dataset.modele = k; r.dataset.crt = t[15]; r.dataset.btn = t[16]; r.dataset.nav = t[17]; majPc();
  if (clarte(t[3]) > 0.6) r.dataset.tbc = '1';
  const fonce = [t[3], t[10], t[8]].find(c => clarte(c) < 0.45) || '#111111', sp = (v, x) => r.style.setProperty(v, x);
  sp('--arr', t[18] + 'px'); sp('--ht', t[19]); sp('--nv', t[20]); sp('--nvo', t[21]); sp('--nva', t[22]); sp('--nvat', t[23]); sp('--abg', fonce); sp('--abt', '#fff');
  const [, , , n1, n2, ac, fo, ca, tx, mu, b1, , bd] = t, set = (v, x) => r.style.setProperty(v, x);
  set('--noir', n1); set('--noir2', n2); set('--noir3', 'color-mix(in srgb,' + n2 + ' 80%,#fff)');
  set('--orange', ac); set('--orange-fonce', b1); set('--orange-texte', 'color-mix(in srgb,' + ac + ' 45%,' + tx + ')'); set('--orange-pale', 'color-mix(in srgb,' + ac + ' 14%,' + (t[13] ? '#000' : '#fff') + ')');
  set('--fond', fo); set('--carte', ca); set('--texte', tx); set('--gris', mu); set('--bord', bd);
}
appliquerAff(affActuel()); appliquerCoul(coulActuelle()); if (modeleActuel()) appliquerModele(modeleActuel());
/* ============ Langue de l'application : français, arabe, anglais ============
   Étape 1 : menus, accueil, boutons. La traduction se fait à l'affichage : le texte français reste la référence. */
const DICO = {"Accueil": ["الرئيسية", "Home"], "Comptoir": ["الكونتوار", "Counter"], "Atelier": ["الورشة", "Workshop"], "Livraisons": ["التسليمات", "Deliveries"], "Commandes et devis": ["الطلبات وعروض الأسعار", "Orders and quotes"], "Commandes": ["الطلبات", "Orders"], "Clients": ["الزبائن", "Customers"], "Réalisations": ["الأعمال المنجزة", "Portfolio"], "Banque graphique": ["البنك الجرافيكي", "Graphics bank"], "Vitrine en ligne": ["الواجهة الإلكترونية", "Online showcase"], "Espace visiteur": ["فضاء الزوار", "Visitor space"], "Catalogue et tarifs": ["الكتالوج والأسعار", "Catalogue and prices"], "Calculateur": ["الحاسبة", "Calculator"], "Facturation": ["الفوترة", "Invoicing"], "Caisse et dépenses": ["الصندوق والمصاريف", "Cash and expenses"], "Stock et achats": ["المخزون والمشتريات", "Stock and purchases"], "Établissements": ["المؤسسات", "Schools"], "DG Éditions": ["دي جي للنشر", "DG Publishing"], "Cellule scientifique": ["الخلية العلمية", "Scientific unit"], "Éducation et formation": ["التربية والتكوين", "Education and training"], "Espace PDG": ["فضاء المدير العام", "CEO space"], "Mon espace": ["فضائي", "My space"], "Mon espace PDG": ["فضائي (المدير العام)", "My CEO space"], "Projet d'école": ["مشروع المدرسة", "School project"], "Finances du groupe": ["مالية المجموعة", "Group finances"], "Rapports": ["التقارير", "Reports"], "Messages et accueil": ["الرسائل والاستقبال", "Messages and home"], "Pointage et cartes": ["الحضور والبطاقات", "Attendance and cards"], "Équipe": ["الفريق", "Team"], "Paramètres": ["الإعدادات", "Settings"], "Plus": ["المزيد", "More"], "Stock": ["المخزون", "Stock"], "Ma carte": ["بطاقتي", "My card"], "Opérations": ["العمليات", "Operations"], "Commercial": ["التجاري", "Sales"], "Pôles": ["الأقطاب", "Divisions"], "Direction": ["الإدارة", "Management"], "Réglages": ["الضبط", "Settings"], "OPÉRATIONS": ["العمليات", "OPERATIONS"], "COMMERCIAL": ["التجاري", "SALES"], "PÔLES": ["الأقطاب", "DIVISIONS"], "DIRECTION": ["الإدارة", "MANAGEMENT"], "RÉGLAGES": ["الضبط", "SETTINGS"], "Mes pages fréquentes": ["صفحاتي المتكررة", "My frequent pages"], "Toutes les rubriques": ["جميع الأبواب", "All sections"], "Réglages et outils": ["الضبط والأدوات", "Settings and tools"], "1. Tableau de bord": ["1. لوحة القيادة", "1. Dashboard"], "2. Ventes et clientèle": ["2. المبيعات والزبائن", "2. Sales and customers"], "3. Production et logistique": ["3. الإنتاج واللوجستيك", "3. Production and logistics"], "4. Finance et comptabilité": ["4. المالية والمحاسبة", "4. Finance and accounting"], "5. Stocks et approvisionnement": ["5. المخزون والتموين", "5. Stock and supply"], "6. Groupe et développement": ["6. المجموعة والتطوير", "6. Group and development"], "7. Administration et direction": ["7. الإدارة والتسيير", "7. Administration and management"], "Accueil, rapports, alertes et activité du jour": ["الرئيسية والتقارير والتنبيهات ونشاط اليوم", "Home, reports, alerts and daily activity"], "Comptoir, commandes, devis, clients, catalogue, tarifs et vitrine en ligne": ["الكونتوار والطلبات وعروض الأسعار والزبائن والكتالوج والأسعار والواجهة الإلكترونية", "Counter, orders, quotes, customers, catalogue, prices and online showcase"], "Atelier, réalisations, livraisons et suivi des travaux": ["الورشة والأعمال المنجزة والتسليمات وتتبع الأشغال", "Workshop, portfolio, deliveries and job tracking"], "Facturation, caisse, dépenses, finances du groupe et calculateur": ["الفوترة والصندوق والمصاريف ومالية المجموعة والحاسبة", "Invoicing, cash, expenses, group finances and calculator"], "Stock, achats, fournisseurs et consommables": ["المخزون والمشتريات والموردون والمستهلكات", "Stock, purchases, suppliers and consumables"], "DG Éditions, établissements, projet d'école, éducation, cellule scientifique": ["دي جي للنشر والمؤسسات ومشروع المدرسة والتربية والخلية العلمية", "DG Publishing, schools, school project, education, scientific unit"], "Équipe, pointage, cartes, banque graphique, messages, espace PDG et paramètres": ["الفريق والحضور والبطاقات والبنك الجرافيكي والرسائل وفضاء المدير العام والإعدادات", "Team, attendance, cards, graphics bank, messages, CEO space and settings"], "Apparence de l'écran": ["مظهر الشاشة", "Screen appearance"], "Langue de l'application": ["لغة التطبيق", "App language"], "Ma carte professionnelle": ["بطاقتي المهنية", "My professional card"], "Page Facebook de l'imprimerie": ["صفحة المطبعة على فيسبوك", "Print shop Facebook page"], "Aide et guide d'utilisation": ["المساعدة ودليل الاستعمال", "Help and user guide"], "Se déconnecter": ["تسجيل الخروج", "Log out"], "La page publique de l'imprimerie": ["الصفحة العامة للمطبعة", "The print shop public page"], "Toutes les fiches d'aide, page par page": ["جميع بطاقات المساعدة، صفحة بصفحة", "All help sheets, page by page"], "Imprimerie, compte, sécurité": ["المطبعة والحساب والأمان", "Print shop, account, security"], "Mon espace et ma carte": ["فضائي وبطاقتي", "My space and my card"], "Bonjour Monsieur le PDG,": ["صباح الخير سيدي المدير العام،", "Good morning, Mr CEO,"], "Bon après-midi Monsieur le PDG,": ["مساء الخير سيدي المدير العام،", "Good afternoon, Mr CEO,"], "Bonsoir Monsieur le PDG,": ["مساء الخير سيدي المدير العام،", "Good evening, Mr CEO,"], "Bonjour Madame la PDG,": ["صباح الخير سيدتي المديرة العامة،", "Good morning, Madam CEO,"], "Bonjour,": ["صباح الخير،", "Good morning,"], "Bon après-midi,": ["مساء الخير،", "Good afternoon,"], "Bonsoir,": ["مساء الخير،", "Good evening,"], "Bonjour Monsieur,": ["صباح الخير سيدي،", "Good morning, Sir,"], "Bonjour Madame,": ["صباح الخير سيدتي،", "Good morning, Madam,"], "Payer par Wave": ["ادفع عبر Wave", "Pay with Wave"], "Ajouter QR Wave": ["إضافة رمز Wave", "Add Wave QR"], "Nouveau devis": ["عرض سعر جديد", "New quote"], "Nouvelle commande": ["طلب جديد", "New order"], "Encaissement": ["تحصيل", "Payment"], "Livraison": ["تسليم", "Delivery"], "Situation de la caisse": ["وضعية الصندوق", "Cash position"], "Caisse saine": ["صندوق سليم", "Healthy cash"], "Caisse tendue": ["صندوق متوتر", "Tight cash"], "Caisse vide": ["صندوق فارغ", "Empty cash"], "Caisse en déficit": ["صندوق بعجز", "Cash deficit"], "Encaissé aujourd'hui": ["المحصّل اليوم", "Collected today"], "Argent disponible": ["المال المتوفر", "Available cash"], "Reste à encaisser": ["الباقي للتحصيل", "Still to collect"], "Dépenses du jour": ["مصاريف اليوم", "Today’s expenses"], "Suivi quotidien des commandes": ["المتابعة اليومية للطلبات", "Daily order tracking"], "Reçues aujourd'hui": ["المستلمة اليوم", "Received today"], "En attente": ["في الانتظار", "Waiting"], "En production": ["في الإنتاج", "In production"], "Prêtes à livrer": ["جاهزة للتسليم", "Ready to deliver"], "Touches rapides du comptoir": ["أزرار الكونتوار السريعة", "Quick counter keys"], "Nos derniers travaux": ["آخر أعمالنا", "Our latest work"], "Voir tout": ["عرض الكل", "See all"], "Travaux en cours": ["أشغال جارية", "Jobs in progress"], "Chiffres du jour": ["أرقام اليوم", "Today’s figures"], "Chiffre d'affaires": ["رقم الأعمال", "Turnover"], "Encaissements": ["التحصيلات", "Payments"], "Notifications": ["الإشعارات", "Notifications"], "Fermer": ["إغلاق", "Close"], "Annuler": ["إلغاء", "Cancel"], "Enregistrer": ["حفظ", "Save"], "Confirmer": ["تأكيد", "Confirm"], "Modifier": ["تعديل", "Edit"], "Supprimer": ["حذف", "Delete"], "Ajouter": ["إضافة", "Add"], "Rechercher": ["بحث", "Search"], "Imprimer": ["طباعة", "Print"], "Télécharger": ["تحميل", "Download"], "Retirer": ["إزالة", "Remove"], "Copier": ["نسخ", "Copy"], "Ouvrir": ["فتح", "Open"], "Terminer": ["إنهاء", "Finish"], "Images": ["الصور", "Images"], "Liste": ["القائمة", "List"], "Tous": ["الكل", "All"], "Tout": ["الكل", "All"], "Achat": ["شراء", "Purchase"], "Sortie": ["إخراج", "Issue"], "Nouvel article": ["مادة جديدة", "New item"], "Nouvel achat": ["شراء جديد", "New purchase"], "Ajouter une photo": ["إضافة صورة", "Add a photo"], "Sous le seuil": ["تحت الحد الأدنى", "Below minimum"], "Banque de modèles": ["بنك النماذج", "Model bank"], "Couleurs": ["الألوان", "Colours"], "Style": ["النمط", "Style"], "Langue": ["اللغة", "Language"], "Réglage propre à cet appareil": ["ضبط خاص بهذا الجهاز", "Setting for this device only"], "en préparation": ["قيد الإعداد", "in progress"], "Langue de l'application aujourd'hui": ["لغة التطبيق الحالية", "Current app language"], "Arabe, écrit de droite à gauche": ["العربية، تُكتب من اليمين إلى اليسار", "Arabic, written right to left"], "Anglais": ["الإنجليزية", "English"], "Imprimerie": ["المطبعة", "Print shop"], "Mon compte": ["حسابي", "My account"], "Application": ["التطبيق", "Application"], "Données": ["البيانات", "Data"], "Mes images": ["صوري", "My images"], "Prompts": ["الأوامر", "Prompts"], "Devis": ["عروض الأسعار", "Quotes"], "Gestion des devis": ["تسيير عروض الأسعار", "Quote management"], "Gestion des commandes": ["تسيير الطلبات", "Order management"], "Brouillons": ["المسودات", "Drafts"], "Envoyés": ["المرسلة", "Sent"], "Acceptés": ["المقبولة", "Accepted"], "Refusés": ["المرفوضة", "Declined"], "Expirés": ["المنتهية", "Expired"], "Archives": ["الأرشيف", "Archive"], "Photographier": ["التصوير", "Take a photo"], "Joindre un fichier": ["إرفاق ملف", "Attach a file"], "Reprendre": ["استئناف", "Reuse"], "Prestation libre": ["خدمة حرة", "Custom item"], "Toutes": ["الكل", "All"], "En cours": ["جارية", "In progress"], "En finition": ["في التشطيب", "Finishing"], "Livrées": ["المسلّمة", "Delivered"], "Impayées": ["غير المدفوعة", "Unpaid"], "Vue générale": ["نظرة عامة", "Overview"], "Aujourd'hui": ["اليوم", "Today"], "Non soldées": ["غير المسددة", "Unsettled"], "À vérifier": ["للتحقق", "To check"], "Tous les paiements": ["جميع المدفوعات", "All payments"], "Nouvel encaissement": ["تحصيل جديد", "New payment"], "Annulées": ["الملغاة", "Cancelled"], "Le fil DG": ["شريط دي جي", "DG news ticker"], "Offre": ["عرض", "Offer"], "Voir l'atelier": ["عرض الورشة", "View workshop"], "livraison": ["التسليم", "delivery"], "Ajoutez vos liens Facebook, TikTok et WhatsApp": ["أضيفوا روابط فيسبوك وتيك توك وواتساب", "Add your Facebook, TikTok and WhatsApp links"], ": ils apparaîtront ici.": [": ستظهر هنا.", ": they will appear here."], "Payer par Wave : afficher le QR code en grand": ["الدفع عبر Wave: عرض رمز QR بحجم كبير", "Pay with Wave: show the QR code large"], "Régler le décor et l'apparition des images": ["ضبط الخلفية وظهور الصور", "Set the decor and image transitions"], "Décor et images": ["الخلفية والصور", "Decor and images"], "Écrire un message au personnel": ["كتابة رسالة إلى الموظفين", "Write a message to staff"], "Écrire un message": ["كتابة رسالة", "Write a message"], "Scanner un QR code : carte, commande ou facture": ["مسح رمز QR: بطاقة أو طلب أو فاتورة", "Scan a QR code: card, order or invoice"], "Scanner": ["مسح", "Scan"], "Sécurité, associés et journal": ["الأمان والشركاء والسجل", "Security, partners and log"], "Paramètres du compte": ["إعدادات الحساب", "Account settings"], "Carte professionnelle": ["البطاقة المهنية", "Professional card"], "Imprimer ma carte": ["طباعة بطاقتي", "Print my card"], "Mes informations": ["معلوماتي", "My information"], "Nom complet": ["الاسم الكامل", "Full name"], "Rôle": ["الدور", "Role"], "Matricule": ["الرقم التعريفي", "Staff number"], "E-mail": ["البريد الإلكتروني", "Email"], "Statut": ["الحالة", "Status"], "Actif": ["نشط", "Active"], "Arrivée prévue": ["الوصول المقرر", "Expected arrival"], "Poste, téléphone, photo et civilité se modifient dans": ["المنصب والهاتف والصورة واللقب تُعدَّل في", "Position, phone, photo and title are edited in"], "Mes accès dans l'application": ["صلاحياتي في التطبيق", "My access in the app"], "Mes présences ce mois": ["حضوري هذا الشهر", "My attendance this month"], "Jours": ["الأيام", "Days"], "pointés": ["مسجّلة", "recorded"], "Retards": ["التأخيرات", "Late arrivals"], "Heures": ["الساعات", "Hours"], "Voir le détail": ["عرض التفاصيل", "See details"], "Sécurité et associés": ["الأمان والشركاء", "Security and partners"], "Code PIN, appareils, associés, journal, corbeille": ["الرمز السري والأجهزة والشركاء والسجل وسلة المحذوفات", "PIN, devices, partners, log, bin"], "Comptes et rôles des employés": ["حسابات الموظفين وأدوارهم", "Staff accounts and roles"], "Trésorerie, créances, budget": ["الخزينة والديون والميزانية", "Cash flow, receivables, budget"], "Comptoir · nouvelle commande": ["الكونتوار · طلب جديد", "Counter · new order"], "Tout effacer": ["مسح الكل", "Clear all"], "Dicter": ["إملاء صوتي", "Dictate"], "Client": ["الزبون", "Customer"], "Nom du client": ["اسم الزبون", "Customer name"], "Téléphone / WhatsApp": ["الهاتف / واتساب", "Phone / WhatsApp"], "Tapez le nom : un client connu est reconnu, sinon il sera créé.": ["اكتبوا الاسم: يُتعرَّف على الزبون المعروف، وإلا يُنشأ زبون جديد.", "Type the name: a known customer is recognised, otherwise one is created."], "Prestations": ["الخدمات", "Services"], "· cochez-en plusieurs ; touchez un nom pour régler papier, couleur, finitions": ["· اختاروا عدة خدمات؛ المسوا اسمًا لضبط الورق واللون والتشطيب", "· tick several; tap a name to set paper, colour, finishing"], "Impression": ["الطباعة", "Printing"], "Reliure et finition": ["التجليد والتشطيب", "Binding and finishing"], "Services administratifs et documentaires": ["الخدمات الإدارية والوثائقية", "Administrative and document services"], "Conception graphique": ["التصميم الجرافيكي", "Graphic design"], "Photocopie et numérisation": ["النسخ والمسح الضوئي", "Photocopying and scanning"], "Fournitures et matériel": ["اللوازم والمعدات", "Supplies and equipment"], "Autres prestations": ["خدمات أخرى", "Other services"], "prix à saisir": ["السعر يُدخَل يدويًا", "price to enter"], "prix calculé": ["سعر محسوب", "calculated price"], "La commande": ["الطلب", "The order"], "Remises et frais": ["التخفيضات والمصاريف", "Discounts and fees"], "aucune": ["لا شيء", "none"], "Remise spéciale (accordée par le DG)": ["تخفيض خاص (يمنحه المدير العام)", "Special discount (granted by the CEO)"], "Aucune": ["لا شيء", "None"], "Remise globale (F)": ["تخفيض إجمالي (فرنك)", "Overall discount (F)"], "Frais supplémentaires (F)": ["مصاريف إضافية (فرنك)", "Extra fees (F)"], "Délais et conditions": ["الآجال والشروط", "Deadlines and terms"], "à préciser": ["يُحدَّد لاحقًا", "to be specified"], "Livraison promise": ["التسليم الموعود", "Promised delivery"], "Priorité": ["الأولوية", "Priority"], "Normale": ["عادية", "Normal"], "Urgente": ["مستعجلة", "Urgent"], "Pas de livraison": ["بدون توصيل", "No delivery"], "Documents": ["الوثائق", "Documents"], "aucun": ["لا شيء", "none"], "Photo du modèle, fichier du client, pro forma…": ["صورة النموذج، ملف الزبون، فاتورة أولية…", "Photo of the model, customer file, pro forma…"], "Sous-total :": ["المجموع الفرعي:", "Subtotal:"], "Acompte versé (F)": ["العربون المدفوع (فرنك)", "Deposit paid (F)"], "Mode de paiement": ["طريقة الدفع", "Payment method"], "Virement": ["تحويل بنكي", "Bank transfer"], "Chèque": ["شيك", "Cheque"], "Autre": ["أخرى", "Other"], "Espèces": ["نقدًا", "Cash"], "Consignes pour l'atelier": ["تعليمات للورشة", "Instructions for the workshop"], "Enregistrer le devis": ["حفظ عرض السعر", "Save the quote"], "Valider la commande": ["تأكيد الطلب", "Confirm the order"], "Détails": ["التفاصيل", "Details"], "Valider": ["تأكيد", "Confirm"], "Nom, école, entreprise…": ["الاسم، المدرسة، الشركة…", "Name, school, company…"], "Chercher une prestation…": ["البحث عن خدمة…", "Search for a service…"], "Chercher un service": ["البحث عن خدمة", "Search for a service"], "Fichier reçu par WhatsApp, couleurs, remarques…": ["ملف وصل عبر واتساب، الألوان، ملاحظات…", "File received on WhatsApp, colours, remarks…"], "Historique": ["السجل", "History"], "Rechercher : n°, client, prestation…": ["بحث: الرقم، الزبون، الخدمة…", "Search: no., customer, service…"], "Rechercher un devis": ["البحث عن عرض سعر", "Search for a quote"], "Aucun brouillon": ["لا توجد مسودة", "No draft"], "Un devis commencé et non enregistré apparaît ici.": ["يظهر هنا عرض السعر الذي بدأ ولم يُحفظ.", "A quote started but not saved appears here."], "Aucun devis ici": ["لا توجد عروض أسعار هنا", "No quotes here"], "Créez un devis ou changez d'onglet.": ["أنشئوا عرض سعر أو غيّروا التبويب.", "Create a quote or change tab."], "Tous les devis": ["جميع عروض الأسعار", "All quotes"], "Le devis": ["عرض السعر", "The quote"], "Livraison souhaitée": ["التسليم المرغوب", "Requested delivery"], "Validité du devis (jours)": ["صلاحية عرض السعر (أيام)", "Quote validity (days)"], "Observations": ["ملاحظات", "Remarks"], "Conditions particulières, remarques pour le client…": ["شروط خاصة، ملاحظات للزبون…", "Special terms, remarks for the customer…"], "Mes travaux": ["أشغالي", "My jobs"], "BAT validé": ["نموذج الطباعة مُعتمد", "Proof approved"], "Rien ici": ["لا شيء هنا", "Nothing here"], "Sans date": ["بدون تاريخ", "No date"], "Étape précédente": ["المرحلة السابقة", "Previous step"], "Espèces du jour": ["نقد اليوم", "Today's cash"], "Mobile money du jour": ["الدفع بالهاتف اليوم", "Today's mobile money"], "À encaisser en priorité": ["للتحصيل بالأولوية", "To collect first"], "livrées non soldées d'abord, puis les plus anciennes": ["المسلّمة غير المسددة أولًا، ثم الأقدم", "delivered unpaid first, then the oldest"], "Encaisser": ["تحصيل", "Collect"], "Relancer": ["تذكير", "Remind"], "Rien à vérifier": ["لا شيء للتحقق", "Nothing to check"], "Les paiements par capture ou SMS non encore vérifiés apparaissent ici.": ["تظهر هنا المدفوعات بلقطة شاشة أو رسالة قصيرة التي لم يُتحقق منها بعد.", "Payments by screenshot or SMS not yet checked appear here."], "Client, n°, mode, référence…": ["الزبون، الرقم، الطريقة، المرجع…", "Customer, no., method, reference…"], "Rechercher un paiement": ["البحث عن دفعة", "Search for a payment"], "reste": ["الباقي", "remaining"], "Client, numéro, téléphone…": ["الزبون، الرقم، الهاتف…", "Customer, number, phone…"], "À remettre": ["للتسليم", "To hand over"], "En retard": ["متأخر", "Late"], "Partielles": ["جزئية", "Partial"], "Bons de livraison": ["وصولات التسليم", "Delivery notes"], "Prête": ["جاهزة", "Ready"], "Remettre": ["تسليم", "Hand over"], "Tout est payé": ["كل شيء مدفوع", "Fully paid"], "Livrée": ["مسلّمة", "Delivered"], "Aucun bon de livraison": ["لا يوجد وصل تسليم", "No delivery note"], "Chaque remise crée un bon numéroté.": ["كل تسليم يُنشئ وصلًا مرقّمًا.", "Each hand-over creates a numbered note."], "Saisie manuelle": ["إدخال يدوي", "Manual entry"], "Maquette / BAT": ["التصميم / النموذج", "Mock-up / proof"], "Travail": ["العمل", "Job"], "Total": ["المجموع", "Total"], "Reste": ["الباقي", "Remaining"], "Paiement": ["الدفع", "Payment"], "Soldé": ["مسدَّد", "Paid"], "Acompte": ["عربون", "Deposit"], "Rechercher : n°, client, travail…": ["بحث: الرقم، الزبون، العمل…", "Search: no., customer, job…"], "Aucune commande ici": ["لا توجد طلبات هنا", "No orders here"], "Créez une commande ou changez de filtre.": ["أنشئوا طلبًا أو غيّروا التصفية.", "Create an order or change the filter."], "Nouveau client": ["زبون جديد", "New customer"], "Téléphone": ["الهاتف", "Phone"], "Chiffre total": ["المبلغ الإجمالي", "Total amount"], "Reste dû": ["الباقي المستحق", "Balance due"], "Établissement scolaire": ["مؤسسة تعليمية", "School"], "Particulier": ["فرد", "Individual"], "Entreprise / administration": ["شركة / إدارة", "Company / administration"], "Rechercher un client, un téléphone…": ["البحث عن زبون أو هاتف…", "Search a customer, a phone…"], "Nom complet ou raison sociale": ["الاسم الكامل أو الاسم التجاري", "Full name or company name"], "Entreprise / école (facultatif)": ["الشركة / المدرسة (اختياري)", "Company / school (optional)"], "E-mail (facultatif)": ["البريد الإلكتروني (اختياري)", "Email (optional)"], "Adresse / quartier": ["العنوان / الحي", "Address / district"], "Type de client": ["نوع الزبون", "Customer type"], "Auteur": ["مؤلف", "Author"], "Remise permanente, tarif conventionné (%)": ["تخفيض دائم، سعر تعاقدي (%)", "Permanent discount, agreed rate (%)"], "Ajouter un travail": ["إضافة عمل", "Add a job"], "Copier le lien": ["نسخ الرابط", "Copy link"], "Ajouter un travail à la bibliothèque": ["إضافة عمل إلى المكتبة", "Add a job to the library"], "Photo du travail": ["صورة العمل", "Photo of the job"], "ou lien d'une image de votre Google Drive": ["أو رابط صورة من Google Drive", "or link to an image in your Google Drive"], "Titre": ["العنوان", "Title"], "Famille": ["الفئة", "Category"], "Autres travaux": ["أعمال أخرى", "Other jobs"], "Client (facultatif)": ["الزبون (اختياري)", "Customer (optional)"], "Le client est d'accord pour que son nom soit affiché": ["الزبون موافق على عرض اسمه", "The customer agrees to have their name shown"], "Montrer sur le mur de l'accueil": ["العرض على جدار الصفحة الرئيسية", "Show on the home wall"], "Cartes, flyers, affiches : modèles et prompts rangés par code": ["بطاقات، مطويات، ملصقات: نماذج وأوامر مرتبة برمز", "Cards, flyers, posters: templates and prompts sorted by code"], "Déposer une image": ["إيداع صورة", "Upload an image"], "Aucune image pour l'instant": ["لا توجد صور حاليًا", "No images yet"], "Mettre à jour la vitrine": ["تحديث الواجهة", "Update the showcase"], "Ajoutez le numéro de l'imprimerie": ["أضيفوا رقم المطبعة", "Add the print shop's number"], "Le lien de votre vitrine": ["رابط واجهتكم", "Your showcase link"], "En ligne et à jour": ["منشورة ومحدّثة", "Online and up to date"], "Envoyer par WhatsApp": ["إرسال عبر واتساب", "Send by WhatsApp"], "Voir la vitrine": ["عرض الواجهة", "View the showcase"], "QR code de la vitrine": ["رمز QR للواجهة", "Showcase QR code"], "Télécharger l'image": ["تحميل الصورة", "Download the image"], "Textes de la vitrine": ["نصوص الواجهة", "Showcase texts"], "Vitrine ouverte au public": ["الواجهة مفتوحة للعموم", "Showcase open to the public"], "Montrer les livres de DG Éditions en diffusion": ["عرض كتب دي جي للنشر المتوفرة", "Show DG Publishing books on sale"], "Phrase d'accroche": ["عبارة جذابة", "Tagline"], "Phrase d'explication": ["عبارة توضيحية", "Explanation"], "Horaires d'ouverture": ["أوقات العمل", "Opening hours"], "Services et prix montrés au public": ["الخدمات والأسعار المعروضة للعموم", "Services and prices shown to the public"], "Prix affiché": ["السعر المعروض", "Displayed price"], "Sur devis": ["حسب عرض السعر", "On quotation"], "Masqué": ["مخفي", "Hidden"], "Enregistrer les choix": ["حفظ الاختيارات", "Save choices"], "Lien de la vitrine": ["رابط الواجهة", "Showcase link"], "La vitrine est déjà à jour": ["الواجهة محدّثة بالفعل", "The showcase is already up to date"], "Nouveau service": ["خدمة جديدة", "New service"], "Recette": ["الوصفة", "Recipe"], "Prix calculé": ["سعر محسوب", "Calculated price"], "Finitions seules": ["تشطيب فقط", "Finishing only"], "par document": ["لكل وثيقة", "per document"], "Grand format": ["حجم كبير", "Large format"], "par m²": ["لكل متر مربع", "per m²"], "Prix à définir": ["السعر يُحدَّد", "Price to set"], "Livres et brochures": ["كتب وكتيّبات", "Books and brochures"], "Mémoires et rapports": ["مذكرات وتقارير", "Theses and reports"], "par forfait": ["جزافي", "flat rate"], "Traitement de texte": ["معالجة النصوص", "Word processing"], "par page": ["لكل صفحة", "per page"], "Rechercher un service…": ["البحث عن خدمة…", "Search for a service…"], "Nom du service": ["اسم الخدمة", "Service name"], "Catégorie": ["الصنف", "Category"], "Unité de vente": ["وحدة البيع", "Sales unit"], "Famille dans les devis et commandes": ["الفئة في عروض الأسعار والطلبات", "Family in quotes and orders"], "Automatique (Autres prestations)": ["تلقائي (خدمات أخرى)", "Automatic (Other services)"], "A · Impression": ["أ · الطباعة", "A · Printing"], "B · Conception graphique": ["ب · التصميم الجرافيكي", "B · Graphic design"], "C · Reliure et finition": ["ج · التجليد والتشطيب", "C · Binding and finishing"], "D · Photocopie et numérisation": ["د · النسخ والمسح الضوئي", "D · Photocopying and scanning"], "E · Fournitures et matériel": ["هـ · اللوازم والمعدات", "E · Supplies and equipment"], "F · Services administratifs et documentaires": ["و · الخدمات الإدارية والوثائقية", "F · Administrative and document services"], "G · Autres prestations": ["ز · خدمات أخرى", "G · Other services"], "Prix public par unité (F) · vide = prix calculé": ["السعر العمومي للوحدة (فرنك) · فارغ = سعر محسوب", "Public unit price (F) · empty = calculated"], "Prix couleur par unité (si différent)": ["سعر الوحدة بالألوان (إن اختلف)", "Colour unit price (if different)"], "Visible au comptoir": ["ظاهر في الكونتوار", "Visible at the counter"], "Oui": ["نعم", "Yes"], "Non (masqué)": ["لا (مخفي)", "No (hidden)"], "Tarif dégressif (facultatif)": ["سعر تنازلي (اختياري)", "Volume pricing (optional)"], "À partir de": ["ابتداءً من", "From"], "unités :": ["وحدات:", "units:"], "Tarif dégressif couleur (facultatif)": ["سعر تنازلي بالألوان (اختياري)", "Colour volume pricing (optional)"], "Recette et calcul du coût de revient": ["الوصفة وحساب سعر التكلفة", "Recipe and cost calculation"], "Format fini": ["الحجم النهائي", "Finished size"], "Exemplaires par feuille (poses)": ["النسخ في الورقة", "Copies per sheet"], "Marge spécifique % (vide = marge générale)": ["هامش خاص % (فارغ = الهامش العام)", "Specific margin % (empty = general margin)"], "Nombre de pages variable": ["عدد صفحات متغير", "Variable page count"], "Recto-verso possible": ["طباعة على الوجهين ممكنة", "Double-sided possible"], "Couleur par défaut": ["الألوان افتراضيًا", "Colour by default"], "Papiers possibles": ["الأوراق الممكنة", "Possible papers"], "Impression noir et blanc (coût par page)": ["طباعة أبيض وأسود (التكلفة لكل صفحة)", "Black and white printing (cost per page)"], "— Aucun —": ["— لا شيء —", "— None —"], "Impression couleur (coût par page)": ["طباعة بالألوان (التكلفة لكل صفحة)", "Colour printing (cost per page)"], "Consommables par exemplaire": ["المستهلكات لكل نسخة", "Consumables per copy"], "Ajouter un consommable": ["إضافة مستهلك", "Add a consumable"], "Finitions proposées au comptoir": ["التشطيبات المقترحة في الكونتوار", "Finishing offered at the counter"], "Ajouter une finition": ["إضافة تشطيب", "Add a finishing"], "Temps de travail par exemplaire (min)": ["وقت العمل لكل نسخة (دقيقة)", "Work time per copy (min)"], "Temps fixe par commande (min)": ["وقت ثابت لكل طلب (دقيقة)", "Fixed time per order (min)"], "page, exemplaire, carte…": ["صفحة، نسخة، بطاقة…", "page, copy, card…"], "calculé": ["محسوب", "calculated"], "Quantité minimum": ["الكمية الدنيا", "Minimum quantity"], "Prix unitaire": ["سعر الوحدة", "Unit price"], "Quantité minimum en couleur": ["الكمية الدنيا بالألوان", "Minimum colour quantity"], "Prix unitaire en couleur": ["سعر الوحدة بالألوان", "Colour unit price"], "Calculateur de prix": ["حاسبة الأسعار", "Price calculator"], "Coûts de revient et prix conseillés, à partir de vos prix d'achat réels": ["أسعار التكلفة والأسعار المقترحة انطلاقًا من أسعار الشراء الحقيقية", "Cost prices and suggested prices, from your real purchase prices"], "Paramètres de calcul": ["إعدادات الحساب", "Calculation settings"], "Quantité de référence :": ["الكمية المرجعية:", "Reference quantity:"], "Sans prix public": ["بدون سعر عمومي", "No public price"], "Coût": ["التكلفة", "Cost"], "Conseillé": ["المقترح", "Suggested"], "Public": ["العمومي", "Public"], "Correct": ["صحيح", "Correct"], "Service": ["الخدمة", "Service"], "Coût de revient": ["سعر التكلفة", "Cost price"], "Prix conseillé": ["السعر المقترح", "Suggested price"], "Prix public": ["السعر العمومي", "Public price"], "Marge réelle": ["الهامش الحقيقي", "Real margin"], "État": ["الحالة", "Status"], "Factures numérotées et avoirs · une facture émise ne se modifie jamais": ["فواتير مرقّمة وإشعارات دائنة · الفاتورة الصادرة لا تُعدَّل أبدًا", "Numbered invoices and credit notes · an issued invoice is never changed"], "Facturé ce mois": ["المفوتر هذا الشهر", "Invoiced this month"], "Avoirs ce mois": ["الإشعارات الدائنة هذا الشهر", "Credit notes this month"], "Terminées sans facture": ["منتهية بدون فاتورة", "Finished without invoice"], "à facturer": ["للفوترة", "to invoice"], "À facturer": ["للفوترة", "To invoice"], "Émettre la facture": ["إصدار الفاتورة", "Issue the invoice"], "Aucune facture": ["لا توجد فواتير", "No invoices"], "Les factures s'émettent depuis la fiche d'une commande.": ["تُصدَر الفواتير من بطاقة الطلب.", "Invoices are issued from an order's sheet."], "N°, client, commande…": ["الرقم، الزبون، الطلب…", "No., customer, order…"], "Caisse & dépenses": ["الصندوق والمصاريف", "Cash and expenses"], "Encaissements et sorties d'argent": ["المداخيل والمصاريف", "Money in and money out"], "Clôture du jour": ["إقفال اليوم", "Daily closing"], "Nouvelle dépense": ["مصروف جديد", "New expense"], "Ce mois": ["هذا الشهر", "This month"], "Entrées": ["المداخيل", "Income"], "Sorties (dépenses)": ["المخارج (المصاريف)", "Outgoings (expenses)"], "Solde": ["الرصيد", "Balance"], "entrées − sorties": ["المداخيل − المخارج", "income − outgoings"], "Par mode de paiement": ["حسب طريقة الدفع", "By payment method"], "Dépenses": ["المصاريف", "Expenses"], "Client / commande": ["الزبون / الطلب", "Customer / order"], "Montant": ["المبلغ", "Amount"], "Voir la commande": ["عرض الطلب", "View the order"], "Libellé": ["البيان", "Label"], "Montant (F CFA)": ["المبلغ (فرنك إفريقي)", "Amount (F CFA)"], "Papier & consommables": ["الورق والمستهلكات", "Paper and consumables"], "Encre & toner": ["الحبر والتونر", "Ink and toner"], "Droits d'auteur": ["حقوق المؤلف", "Royalties"], "Loyer": ["الإيجار", "Rent"], "Salaires": ["الرواتب", "Salaries"], "Transport": ["النقل", "Transport"], "Maintenance": ["الصيانة", "Maintenance"], "Internet & téléphone": ["الإنترنت والهاتف", "Internet and phone"], "Pôle concerné": ["القطب المعني", "Division concerned"], "Articles suivis": ["المواد المتابَعة", "Items tracked"], "papier, encre, consommables": ["ورق، حبر، مستهلكات", "paper, ink, consumables"], "En alerte": ["في حالة تنبيه", "Alert"], "sous le seuil minimum": ["تحت الحد الأدنى", "below minimum level"], "Valeur du stock": ["قيمة المخزون", "Stock value"], "au coût moyen d'achat": ["بمتوسط سعر الشراء", "at average purchase cost"], "Papier": ["الورق", "Paper"], "Reliure": ["التجليد", "Binding"], "Plastification": ["التغليف البلاستيكي", "Lamination"], "Derniers achats": ["آخر المشتريات", "Latest purchases"], "Aucun achat enregistré.": ["لا توجد مشتريات مسجلة.", "No purchases recorded."], "Derniers mouvements": ["آخر الحركات", "Latest movements"], "Aucun mouvement.": ["لا توجد حركات.", "No movements."], "Rechercher un article…": ["البحث عن مادة…", "Search for an item…"], "Affichage": ["العرض", "Display"], "Sortie de stock": ["إخراج من المخزون", "Stock issue"], "Article acheté": ["المادة المشتراة", "Item purchased"], "Nombre de lots achetés": ["عدد الحزم المشتراة", "Number of packs bought"], "Prix d'un lot (F)": ["سعر الحزمة (فرنك)", "Pack price (F)"], "Unités par lot": ["الوحدات في الحزمة", "Units per pack"], "Transport et frais (F)": ["النقل والمصاريف (فرنك)", "Transport and fees (F)"], "Fournisseur": ["المورّد", "Supplier"], "Quantité reçue": ["الكمية المستلمة", "Quantity received"], "Prix unitaire de l'achat": ["سعر وحدة الشراء", "Purchase unit price"], "Nouveau coût moyen": ["متوسط التكلفة الجديد", "New average cost"], "Stock de départ (déjà payé avant de commencer avec l'application)": ["مخزون البداية (مدفوع قبل بدء استعمال التطبيق)", "Opening stock (paid before starting with the app)"], "Payé maintenant (enregistrer la dépense en caisse)": ["مدفوع الآن (تسجيل المصروف في الصندوق)", "Paid now (record the expense in the cash)"], "Enregistrer l'achat": ["تسجيل الشراء", "Record the purchase"], "Nom du fournisseur": ["اسم المورّد", "Supplier name"], "Nouvelle école": ["مدرسة جديدة", "New school"], "Revenu mensuel moyen": ["متوسط الدخل الشهري", "Average monthly income"], "Élèves couverts": ["التلاميذ المشمولون", "Pupils covered"], "effectifs déclarés (contrats par élève)": ["الأعداد المصرّح بها (عقود لكل تلميذ)", "declared numbers (per-pupil contracts)"], "Abonnements impayés": ["اشتراكات غير مدفوعة", "Unpaid subscriptions"], "Sans contrat": ["بدون عقد", "No contract"], "Suspendues": ["معلّقة", "Suspended"], "Aucun contrat DG SCHOOLS": ["لا يوجد عقد DG SCHOOLS", "No DG SCHOOLS contract"], "Logiciel dû": ["البرنامج المستحق", "Software due"], "Impressions dues": ["الطباعات المستحقة", "Printing due"], "Total facturé": ["إجمالي المفوتر", "Total invoiced"], "Nom de l'établissement": ["اسم المؤسسة", "School name"], "Ville / commune": ["المدينة / البلدية", "Town / district"], "Fondateur ou directeur": ["المؤسس أو المدير", "Founder or head"], "Autre contact (comptable, secrétariat…)": ["جهة اتصال أخرى (المحاسبة، الأمانة…)", "Other contact (accounts, office…)"], "Identifiant de l'école dans DG SCHOOLS": ["معرّف المدرسة في DG SCHOOLS", "School ID in DG SCHOOLS"], "Remise sur les impressions (%)": ["تخفيض على الطباعة (%)", "Printing discount (%)"], "Enregistrer et créer le contrat": ["حفظ وإنشاء العقد", "Save and create the contract"], "Manuscrits, chaîne éditoriale, ventes, stock et droits d'auteur": ["المخطوطات، سلسلة النشر، المبيعات، المخزون وحقوق المؤلف", "Manuscripts, publishing chain, sales, stock and royalties"], "Nouveau manuscrit": ["مخطوط جديد", "New manuscript"], "Titres en préparation": ["عناوين قيد الإعداد", "Titles in preparation"], "Exemplaires vendus ce mois": ["النسخ المباعة هذا الشهر", "Copies sold this month"], "Stock d'exemplaires": ["مخزون النسخ", "Copies in stock"], "Manuscrits à lire": ["مخطوطات للقراءة", "Manuscripts to read"], "en attente de décision": ["في انتظار القرار", "awaiting decision"], "Titres et manuscrits": ["العناوين والمخطوطات", "Titles and manuscripts"], "Ventes et stock": ["المبيعات والمخزون", "Sales and stock"], "Auteurs": ["المؤلفون", "Authors"], "Promotion": ["الترويج", "Promotion"], "Commissions": ["العمولات", "Commissions"], "À lire": ["للقراءة", "To read"], "En fabrication": ["قيد الصنع", "In production"], "En diffusion": ["قيد التوزيع", "On sale"], "Aucun titre": ["لا توجد عناوين", "No titles"], "Enregistrez chaque manuscrit reçu : il suivra la chaîne jusqu'à la diffusion.": ["سجّلوا كل مخطوط مستلم: سيتبع السلسلة حتى التوزيع.", "Record each manuscript received: it will follow the chain until release."], "Titre, auteur, ISBN, genre…": ["العنوان، المؤلف، ردمك، النوع…", "Title, author, ISBN, genre…"], "Placer en dépôt": ["وضع في الإيداع", "Place on consignment"], "Nouvelle vente": ["بيع جديد", "New sale"], "Mouvements récents": ["الحركات الأخيرة", "Recent movements"], "Aucune vente enregistrée.": ["لا توجد مبيعات مسجلة.", "No sales recorded."], "Stock par titre et par lieu": ["المخزون حسب العنوان والمكان", "Stock by title and place"], "Aucun exemplaire en stock.": ["لا توجد نسخ في المخزون.", "No copies in stock."], "Période :": ["الفترة:", "Period:"], "Trimestre en cours": ["الفصل الحالي", "Current quarter"], "Trimestre précédent": ["الفصل السابق", "Previous quarter"], "Semestre": ["السداسي", "Half-year"], "Année en cours": ["السنة الحالية", "Current year"], "Année précédente": ["السنة السابقة", "Previous year"], "Aucun contrat d'auteur": ["لا يوجد عقد مؤلف", "No author contract"], "Nouvel auteur": ["مؤلف جديد", "New author"], "Aucun auteur": ["لا يوجد مؤلفون", "No authors"], "Ajoutez vos auteurs : biographie, photo, réseaux sociaux et leurs titres.": ["أضيفوا مؤلفيكم: السيرة والصورة والشبكات الاجتماعية وعناوينهم.", "Add your authors: biography, photo, social networks and their titles."], "Nouvel événement": ["حدث جديد", "New event"], "Aucun événement": ["لا توجد أحداث", "No events"], "Dédicaces, salons, lancements : suivez le budget, les dépenses et les ventes réalisées.": ["توقيعات ومعارض وإطلاقات: تابعوا الميزانية والمصاريف والمبيعات.", "Signings, fairs, launches: track budget, expenses and sales."], "Dépositaires (dépôt-vente)": ["المودَع لديهم (البيع بالإيداع)", "Consignees"], "Commission retenue par la librairie sur chaque vente.": ["العمولة التي تقتطعها المكتبة على كل بيع.", "Commission kept by the bookshop on each sale."], "Aucune vente en dépôt.": ["لا توجد مبيعات بالإيداع.", "No consignment sales."], "Apporteurs d'affaires": ["جالبو الأعمال", "Business introducers"], "Commission prévue au contrat du titre, sur chaque vente.": ["العمولة المنصوص عليها في عقد العنوان على كل بيع.", "Commission set in the title contract, on each sale."], "Aucun apporteur d'affaires.": ["لا يوجد جالبو أعمال.", "No business introducers."], "Auteur (nouveau ou existant)": ["المؤلف (جديد أو موجود)", "Author (new or existing)"], "Français": ["الفرنسية", "French"], "Arabe (lecture de droite à gauche)": ["العربية (القراءة من اليمين إلى اليسار)", "Arabic (right to left)"], "Genre": ["النوع", "Genre"], "Roman": ["رواية", "Novel"], "Nouvelles": ["قصص قصيرة", "Short stories"], "Poésie": ["شعر", "Poetry"], "Essai": ["مقالة", "Essay"], "Religion": ["دين", "Religion"], "Jeunesse": ["أطفال وشباب", "Youth"], "Manuel scolaire": ["كتاب مدرسي", "School textbook"], "Parascolaire": ["شبه مدرسي", "Supplementary"], "Biographie": ["سيرة", "Biography"], "Nombre de pages": ["عدد الصفحات", "Number of pages"], "Format": ["الحجم", "Format"], "— à définir —": ["— يُحدَّد —", "— to define —"], "Lien Google Drive (manuscrit, fichiers)": ["رابط Google Drive (المخطوط، الملفات)", "Google Drive link (manuscript, files)"], "Notes": ["ملاحظات", "Notes"], "Manuels, cahiers, fiches et guides pédagogiques, en français et en arabe": ["كتب وكراسات وبطاقات وأدلة تربوية بالفرنسية والعربية", "Textbooks, workbooks, sheets and teaching guides, in French and Arabic"], "Nouveau projet": ["مشروع جديد", "New project"], "Projets en cours": ["مشاريع جارية", "Projects in progress"], "échéance de projet dépassée": ["تجاوز أجل المشروع", "project deadline passed"], "Tâches en retard": ["مهام متأخرة", "Late tasks"], "membres d'équipe": ["أعضاء الفريق", "team members"], "Budget engagé": ["الميزانية الملتزم بها", "Budget committed"], "Terminés": ["منتهية", "Finished"], "Aucun projet": ["لا توجد مشاريع", "No projects"], "Créez un projet pédagogique : équipe, étapes, budget et fichiers au même endroit.": ["أنشئوا مشروعًا تربويًا: الفريق والمراحل والميزانية والملفات في مكان واحد.", "Create a teaching project: team, steps, budget and files in one place."], "Nouveau projet pédagogique": ["مشروع تربوي جديد", "New teaching project"], "Titre du projet": ["عنوان المشروع", "Project title"], "Type": ["النوع", "Type"], "Manuel": ["كتاب مدرسي", "Textbook"], "Cahier d'activités": ["كراسة أنشطة", "Activity book"], "Fiches pédagogiques": ["بطاقات تربوية", "Teaching sheets"], "Guide pédagogique": ["دليل تربوي", "Teaching guide"], "Évaluations": ["تقييمات", "Assessments"], "Commanditaire": ["صاحب الطلب", "Client"], "Interne": ["داخلي", "Internal"], "Institution": ["مؤسسة", "Institution"], "Nom du commanditaire (école, institution)": ["اسم صاحب الطلب (مدرسة، مؤسسة)", "Client name (school, institution)"], "Échéance": ["الأجل", "Deadline"], "Versions": ["النسخ", "Versions"], "Arabe": ["العربية", "Arabic"], "Budget prévu (F)": ["الميزانية المتوقعة (فرنك)", "Planned budget (F)"], "Lien Google Drive": ["رابط Google Drive", "Google Drive link"], "Stagiaires, formations, conseil aux écoles, sponsoring et partenariats": ["المتدربون والتكوينات واستشارة المدارس والرعاية والشراكات", "Trainees, training, school consulting, sponsorship and partnerships"], "Nouveau stagiaire": ["متدرب جديد", "New trainee"], "Stagiaires en cours": ["متدربون حاليون", "Current trainees"], "Formations": ["التكوينات", "Training"], "Missions de conseil": ["مهام الاستشارة", "Consulting missions"], "en cours": ["جارية", "in progress"], "Sponsoring attendu": ["الرعاية المنتظرة", "Expected sponsorship"], "Stagiaires": ["المتدربون", "Trainees"], "Présences du jour": ["حضور اليوم", "Today's attendance"], "Conseil aux écoles": ["استشارة المدارس", "School consulting"], "Sponsoring et partenariats": ["الرعاية والشراكات", "Sponsorship and partnerships"], "Aucun stagiaire": ["لا يوجد متدربون", "No trainees"], "Aucun stagiaire en période de stage": ["لا يوجد متدربون في فترة التدريب", "No trainees currently on placement"], "Les stagiaires dont le stage est en cours apparaissent ici chaque jour.": ["يظهر هنا يوميًا المتدربون الذين تدريبهم جارٍ.", "Trainees currently on placement appear here every day."], "Nouvelle session": ["دورة جديدة", "New session"], "Aucune formation": ["لا توجد تكوينات", "No training"], "Organisez vos sessions : participants, frais encaissés, présences et certificats.": ["نظّموا دوراتكم: المشاركون والرسوم المحصّلة والحضور والشهادات.", "Organise your sessions: participants, fees collected, attendance and certificates."], "Nouvelle mission": ["مهمة جديدة", "New mission"], "Aucune mission": ["لا توجد مهام", "No missions"], "Missions de conseil et de gestion d'établissements : honoraires facturés en un clic.": ["مهام الاستشارة وتسيير المؤسسات: الأتعاب تُفوتر بنقرة.", "Consulting and school management missions: fees invoiced in one click."], "Nouveau partenaire": ["شريك جديد", "New partner"], "Aucun partenaire": ["لا يوجد شركاء", "No partners"], "Sponsors et partenaires : montants, contreparties et échéances, encaissés en caisse.": ["الرعاة والشركاء: المبالغ والمقابل والآجال، تُحصَّل في الصندوق.", "Sponsors and partners: amounts, benefits and due dates, collected in the cash."], "Sponsor": ["راعٍ", "Sponsor"], "Partenaire institutionnel": ["شريك مؤسسي", "Institutional partner"], "Mécène": ["راعٍ متبرّع", "Patron"], "Partenaire technique": ["شريك تقني", "Technical partner"], "Contact": ["جهة الاتصال", "Contact"], "Montant total de l'engagement (F)": ["المبلغ الإجمالي للالتزام (فرنك)", "Total commitment (F)"], "Contreparties": ["المقابل", "Benefits"], "Échéances de versement": ["آجال الدفع", "Payment due dates"], "Ajouter une échéance": ["إضافة أجل", "Add a due date"], "Nom, téléphone": ["الاسم، الهاتف", "Name, phone"], "Première ouverture": ["أول فتح", "First opening"], "Créez votre code PIN": ["أنشئوا رمزكم السري", "Create your PIN"], "Nouveau code PIN": ["رمز سري جديد", "New PIN"], "Confirmez le code": ["أكّدوا الرمز", "Confirm the code"], "Enregistrer mon PIN": ["حفظ رمزي السري", "Save my PIN"], "Projet d'école du groupe": ["مشروع مدرسة المجموعة", "Group school project"], "Postes et étapes": ["البنود والمراحل", "Items and steps"], "Budget total": ["الميزانية الإجمالية", "Total budget"], "Dépensé": ["المصروف", "Spent"], "Écart": ["الفارق", "Difference"], "reste disponible": ["الباقي المتاح", "still available"], "Avancement": ["التقدم", "Progress"], "étapes terminées": ["مراحل منتهية", "steps finished"], "Étapes": ["المراحل", "Steps"], "Terrain": ["الأرض", "Land"], "Autorisations": ["التراخيص", "Permits"], "Plans": ["المخططات", "Plans"], "Gros œuvre": ["الأشغال الكبرى", "Structural work"], "Second œuvre": ["أشغال التشطيب", "Finishing work"], "Équipement": ["التجهيز", "Equipment"], "Ouverture": ["الافتتاح", "Opening"], "Touchez une étape pour la passer à « en cours » puis « terminée ».": ["المسوا مرحلة لنقلها إلى «جارية» ثم «منتهية».", "Tap a step to set it to \"in progress\" then \"finished\"."], "Budget par poste": ["الميزانية حسب البند", "Budget by item"], "Dernières dépenses": ["آخر المصاريف", "Latest expenses"], "Aucune dépense.": ["لا توجد مصاريف.", "No expenses."], "Changer le statut": ["تغيير الحالة", "Change status"], "Créez d'abord les postes du budget.": ["أنشئوا أولًا بنود الميزانية.", "First create the budget items."], "Comptabilité de gestion : elle prépare le travail du comptable, elle ne le remplace pas": ["محاسبة التسيير: تُعِدّ عمل المحاسب ولا تعوّضه", "Management accounts: they prepare the accountant's work, they don't replace it"], "Synthèse du mois": ["ملخص الشهر", "Month summary"], "Trésorerie": ["الخزينة", "Cash flow"], "Créances et dettes": ["الديون والالتزامات", "Receivables and debts"], "Budget": ["الميزانية", "Budget"], "Dossier comptable": ["الملف المحاسبي", "Accounting file"], "commandes du mois, avoirs déduits": ["طلبات الشهر بعد خصم الإشعارات الدائنة", "orders of the month, credit notes deducted"], "argent reçu ce mois": ["المال المستلم هذا الشهر", "money received this month"], "toutes catégories": ["جميع الأصناف", "all categories"], "Résultat de gestion": ["نتيجة التسيير", "Management result"], "Pôle (centre de profit)": ["القطب (مركز الربح)", "Division (profit centre)"], "Encaissé": ["المحصّل", "Collected"], "Résultat": ["النتيجة", "Result"], "Marge": ["الهامش", "Margin"], "Groupe DG": ["مجموعة دي جي", "DG Group"], "Dépenses par catégorie": ["المصاريف حسب الصنف", "Expenses by category"], "Mois précédent": ["الشهر السابق", "Previous month"], "Mois suivant": ["الشهر التالي", "Next month"], "Transfert entre comptes": ["تحويل بين الحسابات", "Transfer between accounts"], "Apport": ["مساهمة", "Contribution"], "Retrait / prélèvement": ["سحب / اقتطاع", "Withdrawal"], "Soldes de départ": ["أرصدة البداية", "Opening balances"], "Caisse espèces": ["صندوق النقد", "Cash box"], "Banque": ["البنك", "Bank"], "Transferts, apports et retraits": ["التحويلات والمساهمات والسحوبات", "Transfers, contributions and withdrawals"], "Créances clients": ["ديون الزبائن", "Customer receivables"], "Dettes fournisseurs": ["ديون الموردين", "Supplier debts"], "Achats de stock enregistrés « non payés ».": ["مشتريات مخزون مسجّلة «غير مدفوعة».", "Stock purchases recorded as \"unpaid\"."], "Aucune dette fournisseur.": ["لا توجد ديون للموردين.", "No supplier debts."], "Exports Excel pour le comptable": ["ملفات Excel للمحاسب", "Excel exports for the accountant"], "Contrôle de la numérotation des factures": ["مراقبة ترقيم الفواتير", "Invoice numbering check"], "Aucune facture émise.": ["لم تصدر أي فاتورة.", "No invoices issued."], "Mentions légales des documents": ["البيانات القانونية للوثائق", "Legal details on documents"], "Raison sociale": ["الاسم التجاري", "Company name"], "N° compte contribuable": ["رقم حساب المكلّف", "Taxpayer number"], "Régime fiscal": ["النظام الجبائي", "Tax regime"], "Banque / RIB": ["البنك / الكشف البنكي", "Bank / account details"], "Mention fiscale": ["البيان الجبائي", "Tax statement"], "Modifier les mentions légales": ["تعديل البيانات القانونية", "Edit legal details"], "Bilan du mois choisi": ["حصيلة الشهر المختار", "Selected month report"], "Exporter (Excel)": ["تصدير (Excel)", "Export (Excel)"], "encaissé − dépenses": ["المحصّل − المصاريف", "collected − expenses"], "Meilleurs clients du mois": ["أفضل زبائن الشهر", "Best customers of the month"], "Travaux les plus vendus": ["الأعمال الأكثر مبيعًا", "Best-selling jobs"], "Mois du rapport": ["شهر التقرير", "Report month"], "Le bandeau défilant, les messages au personnel, les touches rapides et vos réseaux": ["الشريط المتحرك ورسائل الموظفين والأزرار السريعة وشبكاتكم", "The ticker, staff messages, quick keys and your networks"], "Nouveau message au personnel": ["رسالة جديدة إلى الموظفين", "New message to staff"], "Votre message": ["رسالتكم", "Your message"], "Pour qui ?": ["لمن؟", "For whom?"], "Tout le personnel": ["جميع الموظفين", "All staff"], "L'atelier": ["الورشة", "The workshop"], "La caisse et l'accueil": ["الصندوق والاستقبال", "Cash desk and reception"], "Défile jusqu'au": ["يظهر حتى", "Shown until"], "Message important : l'afficher aussi en fenêtre à l'ouverture": ["رسالة مهمة: عرضها أيضًا في نافذة عند الفتح", "Important message: also show it in a window on opening"], "Publier dans le bandeau": ["النشر في الشريط", "Publish in the ticker"], "Messages publiés": ["الرسائل المنشورة", "Published messages"], "Aucun message pour l'instant. Le bandeau affiche vos messages d'accueil.": ["لا توجد رسائل حاليًا. يعرض الشريط رسائل الترحيب.", "No messages yet. The ticker shows your welcome messages."], "Réglages de l'accueil": ["ضبط الصفحة الرئيسية", "Home settings"], "Éléments affichés": ["العناصر المعروضة", "Elements shown"], "Le bandeau défilant (le fil DG)": ["الشريط المتحرك (شريط دي جي)", "The ticker (DG news)"], "Les touches rapides du comptoir": ["أزرار الكونتوار السريعة", "The counter quick keys"], "La situation de la caisse (quatre chiffres)": ["وضعية الصندوق (أربعة أرقام)", "The cash position (four figures)"], "Le mur des travaux (images qui défilent)": ["جدار الأعمال (صور متحركة)", "The work wall (scrolling images)"], "Modèle de l'accueil": ["نموذج الصفحة الرئيسية", "Home layout"], "Noir et or (conseillé)": ["أسود وذهبي (مستحسن)", "Black and gold (recommended)"], "Clair et doux": ["فاتح وناعم", "Light and soft"], "Compact": ["مضغوط", "Compact"], "Présentation des dates": ["عرض التواريخ", "Date display"], "Éphémérides posées sur les images (conseillé)": ["تقويم فوق الصور (مستحسن)", "Calendar tiles on the images (recommended)"], "Ruban de dates sous le nom": ["شريط التواريخ تحت الاسم", "Date ribbon under the name"], "Fine bande de dates tout en haut": ["شريط تواريخ رفيع في الأعلى", "Thin date band at the top"], "Décor animé derrière l'en-tête": ["خلفية متحركة وراء الترويسة", "Animated decor behind the header"], "Ondes de couleurs": ["موجات ملوّنة", "Colour waves"], "Aurore lumineuse": ["فجر مضيء", "Glowing aurora"], "Bulles d'encre": ["فقاعات حبر", "Ink bubbles"], "Trame d'impression": ["شبكة الطباعة", "Print screen pattern"], "Rayons DG": ["أشعة دي جي", "DG rays"], "Confettis CMJN": ["قصاصات CMJN", "CMYK confetti"], "Vagues douces": ["أمواج هادئة", "Soft waves"], "Rubans de papier": ["أشرطة ورقية", "Paper ribbons"], "Repères d'imprimeur": ["علامات الطابع", "Printer's marks"], "Étincelles dorées": ["شرارات ذهبية", "Golden sparkles"], "Sans décor (fond uni)": ["بدون خلفية (لون موحّد)", "No decor (plain)"], "Apparition des images du bandeau": ["ظهور صور الشريط", "Ticker image transition"], "Glisse vers la gauche": ["انزلاق نحو اليسار", "Slide left"], "Glisse vers la droite": ["انزلاق نحو اليمين", "Slide right"], "Fondu enchaîné": ["تلاشٍ متتابع", "Cross-fade"], "Apparition floutée": ["ظهور ضبابي", "Blur in"], "Zoom avant lent": ["تكبير بطيء", "Slow zoom in"], "Zoom arrière": ["تصغير", "Zoom out"], "Arrive de loin": ["يأتي من بعيد", "Comes from afar"], "Rideau qui s'ouvre": ["ستار ينفتح", "Opening curtain"], "Au hasard, une différente à chaque image": ["عشوائيًا، مختلفة في كل صورة", "Random, different for each image"], "Quatre cartes (comme DG SCHOOLS)": ["أربع بطاقات (مثل DG SCHOOLS)", "Four cards (like DG SCHOOLS)"], "Grand chiffre noir et or": ["رقم كبير أسود وذهبي", "Big black and gold figure"], "Vitesse du bandeau": ["سرعة الشريط", "Ticker speed"], "Lente": ["بطيئة", "Slow"], "Rapide": ["سريعة", "Fast"], "Messages d'accueil (un par ligne)": ["رسائل الترحيب (واحدة في كل سطر)", "Welcome messages (one per line)"], "Offres du moment (une par ligne)": ["عروض الوقت الحالي (واحد في كل سطر)", "Current offers (one per line)"], "Vos réseaux (affichés en bas de l'accueil)": ["شبكاتكم (تُعرض أسفل الصفحة الرئيسية)", "Your networks (shown at the bottom of home)"], "Page Facebook (adresse complète)": ["صفحة فيسبوك (العنوان الكامل)", "Facebook page (full address)"], "Compte TikTok (adresse complète)": ["حساب تيك توك (العنوان الكامل)", "TikTok account (full address)"], "Numéro WhatsApp de l'imprimerie": ["رقم واتساب المطبعة", "Print shop WhatsApp number"], "Ajouter une image": ["إضافة صورة", "Add an image"], "Adresse du relais d'images Google Drive": ["عنوان وسيط صور Google Drive", "Google Drive image relay address"], "Sans choix, l'application affiche vos services les plus vendus.": ["بدون اختيار، يعرض التطبيق خدماتكم الأكثر مبيعًا.", "With no choice, the app shows your best-selling services."], "Enregistrer les réglages": ["حفظ الإعدادات", "Save settings"], "Retirer cette image": ["إزالة هذه الصورة", "Remove this image"], "Pointage et cartes professionnelles": ["الحضور والبطاقات المهنية", "Attendance and professional cards"], "Imprimer les cartes": ["طباعة البطاقات", "Print the cards"], "Scanner une carte": ["مسح بطاقة", "Scan a card"], "Présents": ["الحاضرون", "Present"], "aujourd'hui": ["اليوم", "today"], "Absents": ["الغائبون", "Absent"], "heure prévue dépassée": ["تجاوز الوقت المحدد", "scheduled time passed"], "Heures du mois": ["ساعات الشهر", "Hours this month"], "Employé": ["الموظف", "Employee"], "Arrivée": ["الوصول", "Arrival"], "Départ": ["المغادرة", "Departure"], "Absent": ["غائب", "Absent"], "Récapitulatif du mois": ["ملخص الشهر", "Monthly summary"], "Départs oubliés": ["مغادرات منسية", "Forgotten departures"], "Cartes professionnelles": ["البطاقات المهنية", "Professional cards"], "Sans photo": ["بدون صورة", "No photo"], "Règles du pointage": ["قواعد الحضور", "Attendance rules"], "Heure d'arrivée habituelle": ["وقت الوصول المعتاد", "Usual arrival time"], "Tolérance de retard (minutes)": ["التأخر المسموح (دقائق)", "Lateness tolerance (minutes)"], "Les employés peuvent pointer eux-mêmes depuis leur téléphone": ["يمكن للموظفين تسجيل حضورهم بأنفسهم من هواتفهم", "Employees can clock in themselves from their phone"], "Mois": ["الشهر", "Month"], "Caméra indisponible ou refusée. Tapez le matricule inscrit sur la carte.": ["الكاميرا غير متاحة أو مرفوضة. اكتبوا الرقم التعريفي المكتوب على البطاقة.", "Camera unavailable or refused. Type the staff number on the card."], "Pointer": ["تسجيل الحضور", "Clock in"], "Comptes des employés et droits d'accès": ["حسابات الموظفين وصلاحيات الدخول", "Staff accounts and access rights"], "Ajouter un employé": ["إضافة موظف", "Add an employee"], "(vous)": ["(أنتم)", "(you)"], "Opérateur atelier": ["عامل الورشة", "Workshop operator"], "Adresse e-mail (servira d'identifiant)": ["البريد الإلكتروني (سيُستعمل للدخول)", "Email address (used to sign in)"], "Administrateur (gérant)": ["المسيّر (المدير)", "Administrator (manager)"], "Caissier / Accueil": ["أمين الصندوق / الاستقبال", "Cashier / Reception"], "Infographiste (PAO)": ["مصمم جرافيكي", "Graphic designer"], "Livreur / coursier": ["عامل التوصيل", "Delivery person"], "Éditeur / correcteur": ["محرر / مدقق", "Editor / proofreader"], "Accès": ["الدخول", "Access"], "Désactivé (ne peut plus se connecter)": ["معطّل (لا يمكنه الدخول)", "Disabled (can no longer sign in)"], "Créer le compte": ["إنشاء الحساب", "Create the account"], "Entreprise, compte et application": ["الشركة والحساب والتطبيق", "Company, account and app"], "Paiement Wave Business": ["الدفع عبر Wave Business", "Wave Business payment"], "Photo ou capture d'écran de votre QR code Wave Business": ["صورة أو لقطة شاشة لرمز QR الخاص بـ Wave Business", "Photo or screenshot of your Wave Business QR code"], "L'application lit le code et remplit le lien toute seule.": ["يقرأ التطبيق الرمز ويملأ الرابط تلقائيًا.", "The app reads the code and fills in the link itself."], "Lien de paiement Wave": ["رابط الدفع Wave", "Wave payment link"], "Voir le QR code": ["عرض رمز QR", "View the QR code"], "Informations de l'imprimerie": ["معلومات المطبعة", "Print shop details"], "Elles apparaissent sur les devis, factures et reçus.": ["تظهر على عروض الأسعار والفواتير والوصولات.", "They appear on quotes, invoices and receipts."], "Adresse": ["العنوان", "Address"], "RCCM / N° contribuable": ["السجل التجاري / رقم المكلّف", "Trade register / taxpayer no."], "Message en bas des documents": ["رسالة أسفل الوثائق", "Message at the bottom of documents"], "Changer mon mot de passe": ["تغيير كلمة المرور", "Change my password"], "Afficher les points d'aide « ? » à côté des mentions": ["عرض نقاط المساعدة «؟» بجانب العبارات", "Show the \"?\" help points next to labels"], "Installer l'application": ["تثبيت التطبيق", "Install the app"], "Calcul des prix": ["حساب الأسعار", "Price calculation"], "Modifier les paramètres de calcul": ["تعديل إعدادات الحساب", "Edit calculation settings"], "Remises spéciales et livraison": ["التخفيضات الخاصة والتوصيل", "Special discounts and delivery"], "Sauvegarde": ["النسخ الاحتياطي", "Backup"], "Télécharger la sauvegarde": ["تحميل النسخة الاحتياطية", "Download the backup"], "Montant reçu": ["المبلغ المستلم", "Amount received"], "Moitié": ["النصف", "Half"], "Autre montant": ["مبلغ آخر", "Other amount"], "Référence de la transaction": ["مرجع العملية", "Transaction reference"], "Observation (facultatif)": ["ملاحظة (اختياري)", "Remark (optional)"], "Preuve de paiement": ["إثبات الدفع", "Proof of payment"], "Joindre la capture": ["إرفاق لقطة الشاشة", "Attach the screenshot"], "Coller un SMS": ["لصق رسالة قصيرة", "Paste an SMS"], "Lire le SMS": ["قراءة الرسالة", "Read the SMS"], "J'ai vu l'argent arriver sur le compte de l'entreprise": ["رأيت المال يصل إلى حساب الشركة", "I saw the money arrive in the company account"], "Valider et faire le reçu": ["تأكيد وإصدار الوصل", "Confirm and make the receipt"], "Mettre en attente de vérification": ["وضع في انتظار التحقق", "Put on hold for checking"], "Remettre au client": ["التسليم للزبون", "Hand over to customer"], "Remise partielle": ["تسليم جزئي", "Partial hand-over"], "Confirmer la remise": ["تأكيد التسليم", "Confirm hand-over"], "Remis à (nom)": ["سُلّم إلى (الاسم)", "Handed to (name)"], "Qualité": ["الصفة", "Capacity"], "Mode de remise": ["طريقة التسليم", "Hand-over method"], "Adresse de livraison": ["عنوان التوصيل", "Delivery address"], "Commentaire (facultatif)": ["تعليق (اختياري)", "Comment (optional)"], "Signature du client": ["توقيع الزبون", "Customer signature"], "facultative": ["اختياري", "optional"], "Effacer": ["مسح", "Clear"], "Imprimer le bon de livraison": ["طباعة وصل التسليم", "Print the delivery note"], "Encaisser d'abord": ["التحصيل أولًا", "Collect first"], "Suivi par prestation": ["المتابعة حسب الخدمة", "Tracking by service"], "Historique du dossier": ["سجل الملف", "File history"], "Dupliquer": ["نسخ", "Duplicate"], "Marquer envoyé": ["وضع علامة «مُرسل»", "Mark as sent"], "Archiver": ["أرشفة", "Archive"], "Refusé": ["مرفوض", "Declined"], "Accepté → Commande": ["مقبول ← طلب", "Accepted → Order"], "Fiche atelier": ["بطاقة الورشة", "Workshop sheet"], "Annuler la commande": ["إلغاء الطلب", "Cancel the order"], "Dicter la commande": ["إملاء الطلب", "Dictate the order"], "Appuyer pour parler": ["اضغطوا للتكلم", "Press to speak"], "Comprendre le texte": ["فهم النص", "Understand the text"], "Ajouter les lignes cochées": ["إضافة السطور المحددة", "Add the ticked lines"], "Reprendre une ancienne opération": ["استئناف عملية سابقة", "Reuse a past operation"], "Prestation personnalisée": ["خدمة مخصصة", "Custom service"], "Désignation": ["البيان", "Description"], "Quantité": ["الكمية", "Quantity"], "Motif (obligatoire, visible dans l'historique)": ["السبب (إجباري، يظهر في السجل)", "Reason (required, shown in the history)"], "Retour": ["رجوع", "Back"], "Du client à la facture, plusieurs prestations dans un même dossier · brouillon enregistré automatiquement": ["من الزبون إلى الفاتورة، عدة خدمات في ملف واحد · المسودة تُحفظ تلقائيًا", "From customer to invoice, several services in one file · draft saved automatically"], "Cochez les prestations, puis « Enregistrer le devis » · brouillon enregistré automatiquement": ["اختاروا الخدمات ثم «حفظ عرض السعر» · المسودة تُحفظ تلقائيًا", "Tick the services, then \"Save the quote\" · draft saved automatically"], "reçue": ["مستلمة", "received"], "maquette": ["تصميم", "mock-up"], "impression": ["طباعة", "printing"], "finition": ["تشطيب", "finishing"], "prête": ["جاهزة", "ready"], "livrée": ["مسلّمة", "delivered"], "annulée": ["ملغاة", "cancelled"], "en attente": ["في الانتظار", "waiting"], "envoyé": ["مُرسل", "sent"]};
const langue = () => { try { const l = localStorage.getItem('dg-langue'); return l === 'ar' || l === 'en' ? l : 'fr'; } catch (e) { return 'fr'; } };
/* Phrases avec des nombres ou des dates : traduites par modèle */
const MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], MOIS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر'], MOIS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const JOURS = { lundi: ['الاثنين', 'Monday'], mardi: ['الثلاثاء', 'Tuesday'], mercredi: ['الأربعاء', 'Wednesday'], jeudi: ['الخميس', 'Thursday'], vendredi: ['الجمعة', 'Friday'], samedi: ['السبت', 'Saturday'], dimanche: ['الأحد', 'Sunday'] };
const PATRONS = [
  [/^(\d+) commande\(s\) en cours$/, '$1 طلبات جارية', '$1 order(s) in progress'],
  [/^· (\d+) prestation\(s\)$/, '· $1 خدمات', '· $1 service(s)'],
  [/^(\d+) prestation\(s\)$/, '$1 خدمات', '$1 service(s)'],
  [/^(\d+) fichier\(s\)$/, '$1 ملفات', '$1 file(s)'],
  [/^(\d+) à remettre$/, '$1 للتسليم', '$1 to hand over'],
  [/^(\d+) à remettre · (\d+) en retard$/, '$1 للتسليم · $2 متأخرة', '$1 to hand over · $2 late'],
  [/^(\d+) opération\(s\)$/, '$1 عمليات', '$1 operation(s)'],
  [/^(\d+) \/ (\d+) terminée\(s\)$/, '$1 / $2 منتهية', '$1 / $2 finished'],
  [/^(\d+) \/ (\d+) prestations terminées$/, '$1 / $2 خدمات منتهية', '$1 / $2 services finished'],
  [/^Reste (.+)$/, 'الباقي \u2066$1\u2069', 'Remaining $1'],
  [/^Retard (\d+) j$/, 'تأخر $1 يوم', '$1 days late'],
  [/^Partielle (\d+) %$/, 'جزئي $1 %', 'Partial $1 %'],
  [/^(.+) encaissés aujourd'hui · (.+) restent à encaisser$/, '\u2066$1\u2069 محصّلة اليوم · \u2066$2\u2069 باقية للتحصيل', '$1 collected today · $2 still to collect'],
  [/^(\d+) commande\(s\)$/, '$1 طلبات', '$1 order(s)'],
  [/^(\d+) paiement\(s\)$/, '$1 دفعات', '$1 payment(s)'],
  [/^payé (\d+) %$/, 'مدفوع $1 %', '$1 % paid'],
  [/^(\d+) devis$/, '$1 عروض أسعار', '$1 quote(s)'],
  [/^(\d+) devis · (\d+) à relancer$/, '$1 عروض أسعار · $2 للتذكير', '$1 quote(s) · $2 to follow up']
];
function tradPat(k, L) {
  const i = L === 'ar' ? 0 : 1, lo = k.toLowerCase();
  if (JOURS[lo]) return JOURS[lo][i];
  const m = /^(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) (\d{4})$/i.exec(k); if (m) { const n = MOIS_FR.indexOf(m[1].toLowerCase()); return (L === 'ar' ? MOIS_AR : MOIS_EN)[n] + ' ' + m[2]; }
  for (const p of PATRONS) if (p[0].test(k)) return k.replace(p[0], p[1 + i]);
  return null;
}
const trad = t => { const L = langue(); if (L === 'fr') return t; const k = String(t || '').trim(), v = DICO[k]; if (v) return String(t).replace(k, v[L === 'ar' ? 0 : 1]); const pt = k && tradPat(k, L); return pt ? String(t).replace(k, pt) : t; };
const aTrad = k => !!(k && (DICO[k] || tradPat(k, langue())));
function traduire(racine) {
  if (langue() === 'fr' || !racine) return;
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) || (n.parentNode.closest && n.parentNode.closest('.no-tr, #print-root')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const L = []; while (w.nextNode()) L.push(w.currentNode);
  L.forEach(n => { const k = n.nodeValue.trim(); if (aTrad(k)) n.nodeValue = trad(n.nodeValue); });
  if (racine.closest && racine.closest('#print-root')) return;
  (racine.querySelectorAll ? [racine].concat([...racine.querySelectorAll('[placeholder],[aria-label],[title]')]) : []).forEach(e => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = e.getAttribute && e.getAttribute(a); if (v && DICO[v.trim()]) e.setAttribute(a, trad(v)); }));
}
function appliquerLangue() {
  const L = langue(), r = document.documentElement; r.lang = L; r.dir = L === 'ar' ? 'rtl' : 'ltr';
  if (L === 'fr' || appliquerLangue.obs) return;
  appliquerLangue.obs = new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) traduire(n); else if (n.nodeType === 3 && aTrad(n.nodeValue.trim())) n.nodeValue = trad(n.nodeValue); })));
  appliquerLangue.obs.observe(document.body || r, { childList: true, subtree: true });
}
document.addEventListener('DOMContentLoaded', () => { appliquerLangue(); traduire(document.body); });
if (document.body) appliquerLangue();
window.dgRelangue = () => { appliquerLangue(); traduire(document.body); };

/* ============ Firebase ============ */
firebase.initializeApp(window.FIREBASE_CONFIG);
/* v43 — comptes sans e-mail : un identifiant simple devient, pour la base, une adresse interne qui ne reçoit jamais de courrier */
const DOM_ID = '@id.dgimprimerie.ci';
const identPropre = x => String(x || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.');
const emailDe = x => { x = String(x || '').trim(); return x.indexOf('@') >= 0 ? x : identPropre(x) + DOM_ID; };
const sansMail = e => String(e || '').slice(-DOM_ID.length) === DOM_ID;
const identDe = e => sansMail(e) ? String(e).slice(0, -DOM_ID.length) : String(e || '');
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
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
  vitrine: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/>',
  replier: '<path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/>',
  mega: '<path d="M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1z"/><path d="M18.5 8.5a5 5 0 0 1 0 7"/>',
  crayon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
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
  chevron: '<path d="m9 6 6 6-6 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  lune: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 7.500 7.500 0 1 0 20 14.500z"/>',
  chevrons: '<path d="m6 6 6 6-6 6M13 6l6 6-6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  panier: '<path d="M3 4h2.500l2.200 10.500h9.800L20 7H7"/><circle cx="9.500" cy="19" r="1.600"/><circle cx="16.500" cy="19" r="1.600"/>',
  pieces: '<ellipse cx="12" cy="6.500" rx="7" ry="2.800"/><path d="M5 6.500v4c0 1.500 3.100 2.800 7 2.800s7-1.300 7-2.800v-4M5 10.500v4c0 1.500 3.100 2.800 7 2.800s7-1.300 7-2.800v-4M5 14.500v3c0 1.500 3.100 2.800 7 2.800s7-1.300 7-2.800v-3"/>',
  devis: '<path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4M9.500 12h5M9.500 15.500h5M12 9.500v8.500"/>',
  barres: '<path d="M5 20V11h3.500v9zM10.250 20V5h3.500v15zM15.500 20v-7H19v7z"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><rect x="8" y="8" width="3" height="3"/><rect x="13" y="8" width="3" height="3"/><rect x="8" y="13" width="3" height="3"/><path d="M13 13h3v3"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M17 20h4v-3"/>',
  argent: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  alerte: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  points: '<circle cx="5" cy="12" r="1.800" fill="currentColor"/><circle cx="12" cy="12" r="1.800" fill="currentColor"/><circle cx="19" cy="12" r="1.800" fill="currentColor"/>',
  plusmenu: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tel: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  copier: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  telecharger: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  liste: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  entree: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  sortieStock: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  installer: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/>',
  actualiser: '<path d="M20 11a8 8 0 1 0-2.300 5.700"/><path d="M20 4v7h-7"/>',
  fleche: '<path d="m9 18 6-6-6-6"/>',
  'fleche-g': '<path d="m15 18-6-6 6-6"/>',
  banque: '<path d="M3 10h18L12 4z"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
  projet: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  stagiaire: '<circle cx="12" cy="7" r="4"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/><path d="m16 3 3-1"/>',
  chantier: '<path d="M2 20h20"/><path d="M5 20V9l7-5 7 5v11"/><path d="M9 20v-6h6v6"/>',
  livre: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M9 7h7M9 11h5"/>',
  ecole: '<path d="M3 10 12 5l9 5-9 5z"/><path d="M7 12v5c1.5 1.5 3 2 5 2s3.5-.5 5-2v-5"/><path d="M21 10v6"/>',
  bouclier: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  comptoir: '<path d="M3 9h18l-1.5 11h-15z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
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
/* Logo complet couché : éventail et DG, IMPRIMERIE, ABIDJAN et les quatre encres */
function marqueLarge() {
  const e = eventail();
  return '<svg class="marque-l" viewBox="0 0 640 160" role="img" aria-label="DG Imprimerie Abidjan">' + e.defs +
    '<g transform="translate(-14 -15) scale(.19)">' + e.g + DG_TXT + '</g>' +
    '<text x="222" y="88" font-family="Archivo, sans-serif" font-weight="800" font-size="68" fill="#fff" textLength="404" lengthAdjust="spacingAndGlyphs">IMPRIMERIE</text>' +
    '<rect x="222" y="113" width="74" height="5" rx="2.500" fill="#F5A623"/><rect x="552" y="113" width="74" height="5" rx="2.500" fill="#F5A623"/>' +
    '<text x="424" y="126" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="31" fill="#F5A623" textLength="226" lengthAdjust="spacing">ABIDJAN</text>' +
    '<g transform="translate(424 141) scale(.62)"><path d="M-170,0 h76 l-10,20 h-76z" fill="#1EA0E6"/><path d="M-82,0 h76 l-10,20 h-76z" fill="#E5007E"/><path d="M6,0 h76 l-10,20 h-76z" fill="#FFD400"/><path d="M94,0 h76 l-10,20 h-76z" fill="#fff"/></g></svg>';
}
function marqueSVG() {
  const e = eventail();
  return '<svg class="marque" viewBox="0 0 720 150" role="img" aria-label="DG Imprimerie">' + e.defs +
    '<g transform="translate(-20 -15) scale(.18)">' + e.g + DG_TXT + '</g>' +
    '<text x="198" y="108" font-family="Archivo, sans-serif" font-weight="800" font-size="62" fill="#fff" letter-spacing="3">IMPRIMERIE</text></svg>';
}

/* ============ État ============ */
const COLL = ['clients', 'produits', 'commandes', 'paiements', 'stock', 'mouvements', 'depenses', 'clotures', 'achats', 'factures', 'contrats', 'titres', 'auteurs', 'ventesLivres', 'droitsLivres', 'promotions', 'projets', 'stagiaires', 'formations', 'missions', 'partenaires', 'chantier', 'tresorerie', 'budgets', 'users'];
const S = {
  user: null, profil: null, unsub: [], params: {},
  data: { clients: [], produits: [], commandes: [], paiements: [], stock: [], mouvements: [], depenses: [], clotures: [], achats: [], factures: [], users: [], demandes: [], associes: [], journal: [], corbeille: [], pointages: [], lectures: [], contrats: [], titres: [], auteurs: [], ventesLivres: [], droitsLivres: [], promotions: [], projets: [], stagiaires: [], formations: [], missions: [], partenaires: [], chantier: [], tresorerie: [], budgets: [], web: [] }, tarif: {}, cpt: null,
  route: 'tableau', f: { cmdFiltre: 'encours', cmdQ: '', cliQ: '', catQ: '', stockQ: '', caisseP: 'mois', caisseT: 'entrees', rapMois: isoJour(new Date()).slice(0, 7), calcQ: 100, prodMoi: '', facT: 'factures', facQ: '' },
  installPrompt: null
};
const ROLES = { pdg: 'PDG', admin: 'Administrateur (gérant)', caissier: 'Caissier / Accueil', operateur: 'Opérateur atelier', pao: 'Infographiste (PAO)', livreur: 'Livreur / coursier', editeur: 'Éditeur / correcteur', associe: 'Associé' };
const ETAPES = ['reçue', 'maquette', 'BAT validé', 'impression', 'finition', 'prête', 'livrée'];
const BADGE_STATUT = { 'reçue': 'b-gris', maquette: 'b-violet', 'BAT validé': 'b-bleu', impression: 'b-orange', finition: 'b-orange', 'prête': 'b-vert', 'livrée': 'b-noir', 'annulée': 'b-rouge', 'en attente': 'b-gris', 'accepté': 'b-vert', 'refusé': 'b-rouge' };
const MODES = ['Espèces', 'Wave', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Virement', 'Chèque', 'Autre'];
const MODES_MM = ['Wave', 'Orange Money', 'MTN MoMo', 'Moov Money'];
const PASTILLE_MODE = { 'Espèces': ['F', '#1E8E4E', '#fff'], Wave: ['W', '#1DC3F0', '#fff'], 'Orange Money': ['OM', '#FF7900', '#fff'], 'MTN MoMo': ['M', '#FFCB05', '#111'], 'Moov Money': ['Mv', '#0055A5', '#fff'], Virement: ['⇄', '#555', '#fff'], 'Chèque': ['✎', '#8B5E34', '#fff'], Autre: ['…', '#999', '#fff'] };
const CAT_DEP = ['Papier & consommables', 'Encre & toner', 'Droits d\'auteur', 'Électricité', 'Loyer', 'Salaires', 'Transport', 'Maintenance', 'Internet & téléphone', 'Autre'];
const NAV = [
  { id: 'tableau', lib: 'Accueil', ic: 'accueil', g: 'Opérations', roles: ['admin', 'caissier', 'operateur', 'editeur', 'pao', 'livreur'] },
  { id: 'comptoir', lib: 'Comptoir', ic: 'comptoir', g: 'Opérations', roles: ['admin', 'caissier'] },
  { id: 'devis', lib: 'Devis', ic: 'devis', g: 'Opérations', roles: ['admin', 'caissier'] },
  { id: 'production', lib: 'Atelier', ic: 'atelier', g: 'Opérations', roles: ['admin', 'caissier', 'operateur', 'pao'] },
  { id: 'encaissements', lib: 'Encaissements', ic: 'pieces', g: 'Opérations', roles: ['admin', 'caissier'] },
  { id: 'livraisons', lib: 'Livraisons', ic: 'livraison', g: 'Opérations', roles: ['admin', 'caissier', 'livreur'] },
  { id: 'commandes', lib: 'Commandes', ic: 'commandes', g: 'Opérations', roles: ['admin', 'caissier', 'operateur', 'pao'] },
  { id: 'clients', lib: 'Clients', ic: 'clients', g: 'Commercial', roles: ['admin', 'caissier', 'operateur', 'pao'] },
  { id: 'realisations', lib: 'Réalisations', ic: 'image', g: 'Commercial', roles: ['admin', 'caissier', 'operateur', 'editeur', 'pao'] },
  { id: 'graphique', lib: 'Banque graphique', ic: 'image', g: 'Commercial', roles: ['admin', 'editeur', 'pao'] },
  { id: 'vitrine', lib: 'Espace visiteur', ic: 'vitrine', g: 'Commercial', roles: ['admin'] },
  { id: 'catalogue', lib: 'Catalogue et tarifs', ic: 'catalogue', g: 'Commercial', roles: ['admin', 'caissier'] },
  { id: 'calculateur', lib: 'Calculateur', ic: 'calcul', g: 'Commercial', roles: ['admin'] },
  { id: 'facturation', lib: 'Facturation', ic: 'facture', g: 'Commercial', roles: ['admin', 'caissier'] },
  { id: 'caisse', lib: 'Caisse et dépenses', ic: 'caisse', g: 'Commercial', roles: ['admin', 'caissier'] },
  { id: 'stock', lib: 'Stock et achats', ic: 'stock', g: 'Commercial', roles: ['admin', 'caissier', 'operateur', 'pao'] },
  { id: 'etablissements', lib: 'Établissements', ic: 'ecole', g: 'Pôles', roles: ['admin', 'caissier'] },
  { id: 'editions', lib: 'DG Éditions', ic: 'livre', g: 'Pôles', roles: ['admin', 'caissier', 'editeur'] },
  { id: 'cellule', lib: 'Cellule scientifique', ic: 'projet', g: 'Pôles', roles: ['admin', 'editeur'] },
  { id: 'education', lib: 'Éducation et formation', ic: 'stagiaire', g: 'Pôles', roles: ['admin', 'caissier'] },
  { id: 'pdg', lib: 'Espace PDG', ic: 'bouclier', g: 'Direction', roles: ['pdg'] },
  { id: 'chantier', lib: 'Projet d\'école', ic: 'chantier', g: 'Direction', roles: ['pdg'] },
  { id: 'finances', lib: 'Finances du groupe', ic: 'banque', g: 'Direction', roles: ['admin'] },
  { id: 'rapports', lib: 'Rapports', ic: 'rapports', g: 'Direction', roles: ['admin'] },
  { id: 'messages', lib: 'Messages et accueil', ic: 'mega', g: 'Réglages', roles: ['admin'] },
  { id: 'pointage', lib: 'Pointage et cartes', ic: 'horloge', g: 'Réglages', roles: ['admin', 'caissier', 'operateur', 'editeur', 'pao', 'livreur'] },
  { id: 'equipe', lib: 'Équipe', ic: 'equipe', g: 'Réglages', roles: ['admin'] },
  { id: 'parametres', lib: 'Paramètres', ic: 'reglages', g: 'Réglages', roles: ['admin', 'caissier', 'operateur', 'editeur', 'pao', 'livreur'] }
];
const role = () => (S.profil && S.profil.role) || 'operateur';
const estAdmin = () => role() === 'admin' || role() === 'pdg';
const estTerrain = () => ['operateur', 'pao', 'livreur'].indexOf(role()) >= 0;
const peut = id => {
  const r = role(), n = NAV.find(x => x.id === id); if (!n) return true;
  if (id === 'pdg') return r === 'pdg';
  /* v51 : Finances du groupe et Rapports réservés au PDG (l'administrateur les garde tant qu'aucun compte PDG n'existe) */
  if (r === 'admin' && (id === 'finances' || id === 'rapports')) return S.pdgExiste === false;
  if (r === 'pdg') return n.roles.indexOf('admin') >= 0 || n.roles.indexOf('pdg') >= 0;
  if (r === 'associe') { if (id === 'tableau' || id === 'parametres') return true; const m = MODULES_ASSOC.find(x => x.pages.indexOf(id) >= 0), d = m && S.profil.droits && S.profil.droits[m.k]; return id === 'comptoir' ? d === 'ecrire' : !!d; }
  return n.roles.indexOf(r) >= 0;
};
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
  /* Bouton « retour » du téléphone : il ferme la fenêtre ouverte au lieu de quitter la page */
  const prof = ((history.state && history.state.dgm) || 0) + 1, href = location.href; let viaRetour = false;
  try { history.pushState({ dgm: prof }, '', href); } catch (e) { /* rien */ }
  const fermer = () => {
    const i = pile.indexOf(fermer); if (i >= 0) pile.splice(i, 1);
    if (!el.isConnected) return;
    el.remove();
    if (!viaRetour) setTimeout(() => { if (history.state && history.state.dgm === prof && location.href === href) { retourIgnore++; history.back(); } }, 0);
  };
  fermer.retour = () => { viaRetour = true; fermer(); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-ferme]')) fermer(); });
  $('#modal-root').appendChild(el); pile.push(fermer);
  const premier = el.querySelector('input:not([type=hidden]),select,textarea');
  if (premier && window.innerWidth > 900) setTimeout(() => premier.focus(), 50);
  if (o.ouvert) o.ouvert(el, fermer);
  return fermer;
}
const fermerTout = () => { while (pile.length) pile[pile.length - 1](); };
let retourIgnore = 0;
window.addEventListener('popstate', () => { if (retourIgnore) { retourIgnore--; return; } if (pile.length) { const f = pile[pile.length - 1]; (f.retour || f)(); } });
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
  const an = new Date().getFullYear(), cle = type + '_' + an, pre = ({ devis: 'DV', commande: 'CMD', facture: 'FAC', avoir: 'AV', livraison: 'BL' })[type] || 'DOC';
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
        champ('Identifiant ou e-mail', input('email', '', 'type="text" required autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ex. : moussa.traore"')) +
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
        await auth.signInWithEmailAndPassword(emailDe(v(f, 'email')), v(f, 'mdp'));
      }
    } catch (err) {
      btn.disabled = false;
      if (S.enSetup) { S.enSetup = false; if (auth.currentUser) { try { await auth.currentUser.delete(); } catch (e2) { auth.signOut(); } } }
      const c = err.code || '';
      erreur(c.indexOf('wrong-password') >= 0 || c.indexOf('invalid-credential') >= 0 || c.indexOf('user-not-found') >= 0 ? 'Identifiant ou mot de passe incorrect.'
        : c.indexOf('email-already') >= 0 ? 'Cette adresse e-mail est déjà utilisée.'
        : c.indexOf('weak-password') >= 0 ? 'Mot de passe trop faible (8 caractères minimum).'
        : c.indexOf('network') >= 0 ? 'Pas de connexion internet.' : 'Erreur : ' + (err.message || c));
    }
  };
  const oubli = $('#oubli');
  if (oubli) oubli.onclick = async e => {
    e.preventDefault(); const mail = v(f, 'email');
    if (!mail) return erreur('Tapez d\'abord votre adresse e-mail, puis appuyez sur « Mot de passe oublié ».');
    if (mail.indexOf('@') < 0) return erreur('Ce compte n\'a pas d\'adresse e-mail : son mot de passe ne peut pas être envoyé. Demandez au PDG de vous créer un nouveau compte.');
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
    S.user = null; S.profil = null; S.pointage = {}; S.vitPub = null; ['pointages', 'lectures'].forEach(k => { S.data[k] = []; });
    /* v50 : rien du compte précédent ne reste en mémoire pour l'utilisateur suivant */
    S.secret = undefined; S.pdgOk = false; S.pdgAlerte = null; S.actif = 0; Object.keys(S.data).forEach(k => { if (Array.isArray(S.data[k])) S.data[k] = []; });
    const pr = document.getElementById('print-root'); if (pr) pr.innerHTML = ''; /* rien du compte précédent ne reste dans la page */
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
    if (d.exists) {
      if (d.data().actif !== true) { S.profil = null; return ecranBloque(); }
      S.profil = Object.assign({ id: d.id }, d.data());
    } else {
      /* Associé : sa fiche est dans « associes », lisible par lui seul et par le PDG */
      const x = await db.collection('associes').doc(u.uid).get();
      const fin = x.exists && toDate(x.data().fin);
      if (!x.exists || x.data().actif !== true || (fin && fin < new Date())) { S.profil = null; return ecranBloque(); }
      S.profil = Object.assign({ id: x.id }, x.data(), { role: 'associe' });
    }
  } catch (e) { return ecranBloque(); }
  if (await sessionRevoquee(u, S.profil)) { S.profil = null; S.user = null; toast('Session fermée à distance : reconnectez-vous.', true); return auth.signOut(); }
  S.secret = undefined; S.pdgOk = false;
  if (role() === 'admin') db.collection('meta').doc('pdg').get().then(m => { S.pdgExiste = m.exists; if (!m.exists) { const nv = $('.nav'); if (nv) { nv.innerHTML = navHtml(); marquerNav(S.route); majBadges(); } } if (!m.exists && (S.route === 'tableau' || S.route === 'parametres')) page(); }).catch(() => {});
  ecouter();
  apresConnexion();
  coque();
  allerA(location.hash.replace('#/', '') || 'tableau');
}

function ecouter() {
  let attente = null;
  const rafraichir = () => { vitrineSuivre(); clearTimeout(attente); attente = setTimeout(() => { if (enSaisie()) { S.aRafraichir = true; return; } page(); }, 60); };
  const opts = { serverTimestamps: 'estimate' };
  const acces = estAssocie() ? (S.profil.acces || {}) : null;
  COLL.forEach(c => {
    if (c === 'users' && !estAdmin()) return;
    if (acces && !acces[c]) return;
    if (c === 'chantier' && !estPDG() && !acces) return;
    let q = db.collection(c);
    if (c === 'clotures' && estTerrain()) return;
    if ((c === 'achats' || c === 'factures') && estTerrain()) return;
    if (['commandes', 'paiements', 'mouvements', 'depenses', 'clotures', 'achats', 'factures', 'ventesLivres'].indexOf(c) >= 0) q = q.orderBy('createdAt', 'desc').limit(3000);
    S.unsub.push(q.onSnapshot(snap => {
      S.data[c] = snap.docs.map(d => Object.assign({ id: d.id }, d.data(opts)));
      rafraichir();
    }, err => console.warn(c, err)));
  });
  S.unsub.push(db.collection('parametres').doc('entreprise').onSnapshot(d => { S.params = d.exists ? d.data() : {}; majWaveQr(); rafraichir(); }, () => {}));
  S.unsub.push(db.collection('parametres').doc('securite').onSnapshot(d => { S.secu = d.exists ? d.data() : {}; if (S.route === 'pdg' && S.pdgOk && !enSaisie()) page(); }, () => {}));
  S.unsub.push(db.collection('parametres').doc('realisations').onSnapshot(d => { S.realisations = d.exists ? d.data() : {}; rafraichir(); }, () => {}));
  S.unsub.push(db.collection('parametres').doc('graphique').onSnapshot(d => { S.graphique = d.exists ? d.data() : { items: [] }; rafraichir(); }, () => {}));
  S.unsub.push(db.collection('parametres').doc('rappels').onSnapshot(d => { S.rappelsP = d.exists ? d.data() : {}; rafraichir(); }, () => {}));
  if (!estAssocie()) S.unsub.push(db.collection('lectures').doc(S.user.uid).onSnapshot(d => { S.mesRappels = d.exists ? (d.data().rappels || []) : []; rafraichir(); }, () => {}));
  S.unsub.push(db.collection('parametres').doc('accueil').onSnapshot(d => { S.accueil = d.exists ? d.data() : {}; rafraichir(); }, () => {}));
  S.pointageCharge = false;
  S.unsub.push(db.collection('parametres').doc('pointage').onSnapshot(d => { S.pointage = d.exists ? d.data() : {}; S.pointageCharge = true; rafraichir(); }, () => {}));
  S.unsub.push(db.collection('parametres').doc('vitrine').onSnapshot(d => { S.vitrine = d.exists ? d.data() : {}; rafraichir(); }, () => {}));
  S.vitPub = null; S.vitPret = false; setTimeout(() => { S.vitPret = true; vitrineSuivre(); }, 10000);
  S.unsub.push(db.collection('vitrine').doc('public').onSnapshot(d => { S.vitPub = { ok: true, j: d.exists ? String(d.data().j || '') : '', x: d.exists ? String(d.data().x || '') : '', y: d.exists ? String(d.data().y || '') : '', z: d.exists ? String(d.data().z || '') : '', w: d.exists ? String(d.data().w || '') : '' }; rafraichir(); }, () => { S.vitPub = { ok: false, j: '' }; rafraichir(); }));
  S.unsub.push(db.collection('parametres').doc('tarif').onSnapshot(d => { S.tarif = d.exists ? d.data() : {}; rafraichir(); }, () => {}));
  const suivre = (q, cle) => S.unsub.push(q.onSnapshot(snap => { S.data[cle] = snap.docs.map(d => Object.assign({ id: d.id }, d.data(opts))); rafraichir(); }, err => console.warn(cle, err)));
  if (!estAssocie()) {
    const d0 = new Date(); d0.setDate(1); d0.setMonth(d0.getMonth() - 1);
    suivre(estAdmin() ? db.collection('pointages').where('jour', '>=', isoJour(d0)) : db.collection('pointages').where('uid', '==', S.user.uid), 'pointages');
    if (estAdmin()) suivre(db.collection('lectures'), 'lectures');
  }
  /* Commandes déposées depuis l'espace visiteur (si la sécurité ne l'autorise pas encore, la liste reste simplement vide) */
  if (voitWeb()) {
    let prem = true;
    S.unsub.push(db.collection('commandesWeb').orderBy('cree', 'desc').limit(100).onSnapshot(snap => {
      const av = S.data.web.filter(x => x.statut === 'nouvelle').length;
      S.data.web = snap.docs.map(d => Object.assign({ id: d.id }, d.data(opts)));
      const ap = S.data.web.filter(x => x.statut === 'nouvelle').length;
      if (!prem && ap > av) toast('Nouvelle commande reçue depuis l\'espace visiteur');
      prem = false; majWebListe(); rafraichir();
    }, () => { S.data.web = []; }));
  }
  if (estAdmin()) suivre(db.collection('demandes').orderBy('createdAt', 'desc').limit(200), 'demandes');
  else if (!estAssocie()) suivre(db.collection('demandes').where('parUid', '==', S.user.uid), 'demandes');
  if (estPDG()) {
    suivre(db.collection('associes'), 'associes');
    suivre(db.collection('journal').orderBy('createdAt', 'desc').limit(300), 'journal');
    suivre(db.collection('journal').where('type', '==', 'retrait'), 'retraits');
    suivre(db.collection('corbeille').orderBy('createdAt', 'desc').limit(200), 'corbeille');
    S.unsub.push(db.collection('secrets').doc(S.user.uid).onSnapshot(d => { S.secret = d.exists ? d.data() : null; if (S.route === 'pdg' && !enSaisie()) page(); }, () => { S.secret = null; }));
  }
  /* Profil suivi en direct : suspension, révocation des sessions, changement de rôle */
  const colProfil = estAssocie() ? 'associes' : 'users';
  S.unsub.push(db.collection(colProfil).doc(S.user.uid).onSnapshot(async d => {
    const x = d.exists ? d.data() : null;
    if (!x || x.actif !== true) { auth.signOut(); return; }
    if (await sessionRevoquee(S.user, x)) { toast('Session fermée à distance : reconnectez-vous.', true); auth.signOut(); return; }
    const ancien = role();
    S.profil = Object.assign({ id: d.id }, x, estAssocie() ? { role: 'associe' } : {});
    if (role() !== ancien) { S.unsub.forEach(f => f()); S.unsub = []; S.secret = undefined; ecouter(); coque(); allerA(S.route || 'tableau'); }
  }, () => {}));
}

/* Ne pas redessiner la page pendant qu'on tape dans un champ : on attend la fin de la saisie */
const enSaisie = () => { const a = document.activeElement, c = $('#contenu'); return !!(a && c && c.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'search'); };
document.addEventListener('focusout', () => setTimeout(() => { if (S.aRafraichir && !enSaisie()) { S.aRafraichir = false; page(); } }, 120));

/* ============ Coque & navigation ============ */
const COUL_NAV = { tableau: '#F5A623', comptoir: '#FF7A59', devis: '#4C9AFF', encaissements: '#FFB020', production: '#4DA3FF', livraisons: '#34C38F', commandes: '#B197FC', clients: '#5CC8E8', catalogue: '#F06292', calculateur: '#FFD43B', facturation: '#69DB7C', caisse: '#FFA94D', stock: '#A0C4FF', etablissements: '#63E6BE', editions: '#E599F7', cellule: '#FFE066', education: '#74C0FC', pdg: '#FF8787', chantier: '#D0BFFF', finances: '#8CE99A', rapports: '#91A7FF', messages: '#FF922B', realisations: '#FF6FB5', graphique: '#C084FC', vitrine: '#3DD6C4', equipe: '#FFC078', pointage: '#7AD7F0', parametres: '#CED4DA' };
function appliquerMenu(reduit) { document.documentElement.dataset.menu = menuForce() || (reduit ? 'reduit' : 'grand'); if (menuForce()) return; try { localStorage.setItem('dg-menu', reduit ? 'reduit' : 'grand'); } catch (e) { /* rien */ } }
appliquerMenu(menuReduit());
/* v41 — affichage PC : favoris, rubriques repliables, recherche, compteurs, largeur réglable à la souris */
function majPc() { const r = document.documentElement; r.classList.toggle('pc', ['haut', 'tuiles', 'icones'].indexOf(r.dataset.aff || 'classique') < 0 && !/^rail/.test(r.dataset.nav || '')); r.dataset.pc = pcAct(); r.dataset.menu = menuForce() || (menuReduit() ? 'reduit' : 'grand'); }
const FAV_DEF = ['clients', 'catalogue', 'stock', 'caisse'];
const favoris = () => { let l; try { l = JSON.parse(localStorage.getItem('dg-fav') || 'null'); } catch (e) { l = null; } return (Array.isArray(l) ? l : FAV_DEF).filter(id => NAV.find(n => n.id === id) && peut(id)).slice(0, 6); };
const grpEtat = () => { try { return JSON.parse(localStorage.getItem('dg-grp') || '{}') || {}; } catch (e) { return {}; } };
const largeurMenu = () => { try { const n = parseInt(localStorage.getItem('dg-menu-l'), 10); return n >= 200 && n <= 340 ? n : 256; } catch (e) { return 256; } };
document.documentElement.style.setProperty('--sbw', largeurMenu() + 'px');
const lienNav = (n, attr) => '<a href="#/' + n.id + '" ' + attr + '="' + n.id + '" title="' + esc(n.lib) + '"><i class="ni" style="--c:' + (COUL_NAV[n.id] || '#F5A623') + '">' + I(n.ic) + '</i><span>' + n.lib + '</span><em class="nb" data-nb="' + n.id + '" hidden></em></a>';
function navHtml() {
  const items = NAV.filter(n => peut(n.id)), groupes = [], E = grpEtat(), pliable = items.length > 10, fav = pliable ? favoris() : [];
  items.forEach(n => { let g = groupes.find(x => x.g === n.g); if (!g) groupes.push(g = { g: n.g, l: [] }); g.l.push(n); });
  if (pcAct() === 'double' && document.documentElement.classList.contains('pc') && window.innerWidth > 900) {
    const IC = { 'Opérations': 'atelier', 'Commercial': 'catalogue', 'Pôles': 'ecole', 'Direction': 'bouclier', 'Réglages': 'reglages' }, cur = groupes.find(g => g.g === S.ndG) || groupes.find(g => g.l.some(n => n.id === S.route)) || groupes[0];
    S.ndG = cur.g;
    return '<div class="nd-r">' + groupes.map(g => '<button class="' + (g === cur ? 'actif' : '') + '" data-act="nd-groupe" data-g="' + esc(g.g) + '" title="' + esc(g.g) + '"><i>' + I(IC[g.g] || 'points') + '</i><span>' + esc(g.g) + '</span></button>').join('') + '</div><div class="nd-p ngrp"><p class="grp">' + esc(cur.g) + '</p>' + cur.l.map(n => lienNav(n, 'data-nav')).join('') + '</div>';
  }
  return (fav.length ? '<div class="nfav"><p class="grp grp-f"><span>Favoris</span><button class="fav-ed" data-act="fav-editer" aria-label="Choisir mes favoris" title="Choisir mes favoris">' + I('crayon') + '</button></p>' + fav.map(id => lienNav(NAV.find(n => n.id === id), 'data-navf')).join('') + '</div>' : '') +
    groupes.map(g => { const ferme = pliable && (E[g.g] === undefined ? g.g !== 'Opérations' : !E[g.g]);
      return '<div class="ngrp' + (ferme ? ' ferme' : '') + '" data-g="' + esc(g.g) + '">' + (pliable ? '<button class="grp" data-act="grp-bascule" data-g="' + esc(g.g) + '" aria-expanded="' + !ferme + '"><span>' + esc(g.g) + '</span><small>' + g.l.length + '</small>' + I('chevron') + '</button>' : '<p class="grp">' + esc(g.g) + '</p>') + '<div class="ngl">' + g.l.map(n => lienNav(n, 'data-nav')).join('') + '</div></div>'; }).join('');
}
function majBadges() {
  if (!S.profil || !S.data) return;
  const C = S.data.commandes || [], cours = C.filter(enCours);
  const N = { encaissements: C.reduce((s, c) => s + (c.preuvesAttente || []).length, 0), commandes: cours.length, livraisons: cours.filter(c => c.statut === 'prête').length, devis: C.filter(c => (c.type === 'devis' || c.devisNumero) && aRelancer(c)).length };
  $$('.nav [data-nb]').forEach(e => { const n = N[e.dataset.nb] || 0; e.textContent = n > 99 ? '99+' : String(n); e.hidden = !n; });
}
function marquerNav(r) {
  if ($('.nd-r')) { const g = (NAV.find(x => x.id === r) || {}).g; if (g && g !== S.ndG) { S.ndG = g; $('.nav').innerHTML = navHtml(); majBadges(); } }
  $$('.nav [data-nav],.nav [data-navf]').forEach(a => a.classList.toggle('actif', (a.dataset.nav || a.dataset.navf) === r));
  const a = $('.nav [data-nav="' + r + '"]'), g = a && a.closest('.ngrp.ferme'); if (g) { g.classList.remove('ferme'); const b = g.querySelector('.grp'); if (b) b.setAttribute('aria-expanded', 'true'); }
  const n = NAV.find(x => x.id === r), t = $('.tb-titre');
  if (t) t.innerHTML = r === 'tableau' || !n ? esc(libPage(r)) + '<small>' + esc(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</small>' : '<small class="tb-rub">' + esc(n.g) + ' ›</small>' + esc(n.lib);
}
function coque() {
  const p = S.profil;
  const bas = ['tableau', 'commandes', 'clients', 'production', 'stock'].filter(peut).slice(0, 3);
  const court = { tableau: 'Accueil', comptoir: 'Comptoir', production: 'Atelier', caisse: 'Caisse', stock: 'Stock', commandes: 'Commandes', clients: 'Clients' };
  const nouv = actionsAccueil();
  majPc();
  $('#app').innerHTML = '<div class="shell"><aside class="sidebar"><div class="logo"><span class="logo-n">' + logoSVG(true) + '</span><span class="logo-c">' + logoSVG(false) + '</span><button class="btn-icone sb-bascule" data-act="menu-bascule" aria-label="Réduire ou agrandir le menu" title="Réduire ou agrandir le menu">' + I('replier') + '</button></div>' +
    '<div class="sb-q">' + I('loupe') + '<input type="search" class="nav-q" placeholder="Rechercher une page…" aria-label="Rechercher une page dans le menu" autocomplete="off"></div><nav class="nav" aria-label="Menu principal">' + navHtml() +
    '</nav><div class="moi"><a class="moi-l" href="#/moi" title="Mon espace"><div class="avatar">' + esc(initiales(p.nom)) + '</div><div class="infos"><div class="nom">' + esc(p.nom) + '</div><div class="role">' + esc(ROLES[p.role] || '') + '</div></div></a>' +
    '<button class="btn-icone" data-act="deconnexion" aria-label="Se déconnecter" title="Se déconnecter">' + I('sortie') + '</button></div><div class="sb-poignee" role="separator" aria-orientation="vertical" aria-label="Largeur du menu" title="Glisser pour élargir ou réduire le menu · double-clic : icônes seules"></div></aside>' +
    '<div class="main"><header class="topbar"><a class="btn-icone tb-menu" href="#/plus" aria-label="Ouvrir le menu">' + I('menu') + '</a><a class="tb-marque" href="#/tableau" aria-label="Accueil">' + marqueLarge() + '</a><div class="tb-titre"></div><span class="tb-sp"></span>' +
    '<div class="tb-rech">' + I('loupe') + '<input type="search" class="tb-q" placeholder="Client, commande, devis, n°…" aria-label="Rechercher un client, une commande ou une page" autocomplete="off"><kbd>Ctrl K</kbd><div class="tb-res" hidden></div></div>' +
    '<button class="btn-icone tb-mini tb-actu" data-act="actualiser" aria-label="Actualiser l\'application" title="Actualiser">' + I('actualiser') + '</button><button class="btn-icone tb-mini" data-act="tb-langue" aria-label="Changer la langue" title="Langue"><b class="tb-lg no-tr">' + ({ fr: 'FR', ar: 'ع', en: 'EN' })[langue()] + '</b></button><button class="btn-icone tb-mini" data-act="tb-lum" aria-label="Changer la luminosité : clair ou sombre" title="Clair ou sombre">' + I('lune') + '</button><button class="btn-icone tb-cloche" data-act="notifs" aria-label="Notifications">' + I('cloche') + '<em class="tb-nb" hidden></em></button>' +
    (nouv.length ? '<div class="tb-nv"><button class="tb-nouv" data-act="tb-nouveau" aria-haspopup="true">' + I('plus') + '<span>Nouveau</span></button><div class="tb-nv-m" hidden>' + nouv.map(a => '<button data-act="tb-action" data-k="' + a.k + '">' + I(a.ic) + '<span>' + a.lib + '</span></button>').join('') + (peut('clients') ? '<button data-act="tb-client">' + I('clients') + '<span>Nouveau client</span></button>' : '') + '</div></div>' : '') + '</header>' +
    '<main class="contenu" id="contenu"></main></div><aside class="pc-pan" id="pc-pan" aria-label="Rappels et travaux"></aside>' + (peut('commandes') || peut('pointage') ? '<button class="fab-qr" data-act="scan-gen" aria-label="Scanner un QR code : carte, commande ou facture" title="Scanner">' + I('scan') + '</button>' : '') +
    '<nav class="bottomnav" aria-label="Menu mobile">' +
    bas.map(id => { const n = NAV.find(x => x.id === id); return '<a href="#/' + id + '" data-nav="' + id + '">' + I(n.ic) + '<span>' + court[id] + '</span></a>'; }).join('') +
    '<a href="#/plus" data-nav="plus">' + I('points') + '<span>Plus</span></a></nav></div>';
  brancherPc();
}
/* Recherche dans le menu, recherche générale, poignée de largeur, raccourcis clavier */
function rechercheGenerale(q) {
  q = norm(q); if (q.length < 2) return [];
  const R = [];
  NAV.filter(n => peut(n.id) && norm(n.lib).indexOf(q) >= 0).slice(0, 4).forEach(n => R.push('<a href="#/' + n.id + '">' + I(n.ic) + '<span><b>' + esc(n.lib) + '</b><small>Page · ' + esc(n.g) + '</small></span></a>'));
  if (peut('commandes') || peut('devis')) (S.data.commandes || []).filter(c => norm([c.numero, c.devisNumero, c.clientNom, c.clientTel, resumeLignes(c)].join(' ')).indexOf(q) >= 0).sort((a, z) => (toDate(z.createdAt) || 0) - (toDate(a.createdAt) || 0)).slice(0, 6)
    .forEach(c => R.push('<button data-act="voir-commande" data-id="' + c.id + '">' + I(c.type === 'devis' ? 'devis' : 'commandes') + '<span><b>' + esc(c.clientNom || '—') + '</b><small>' + esc((c.type === 'devis' ? 'Devis ' : 'Commande ') + (c.devisNumero || c.numero || '')) + ' · ' + fcfa(c.total) + '</small></span></button>'));
  if (peut('clients')) (S.data.clients || []).filter(c => norm([c.nom, c.tel].join(' ')).indexOf(q) >= 0).slice(0, 4)
    .forEach(c => R.push('<button data-act="voir-client" data-id="' + c.id + '">' + I('clients') + '<span><b>' + esc(c.nom) + '</b><small>Client' + (c.tel ? ' · ' + esc(c.tel) : '') + '</small></span></button>'));
  return R;
}
function brancherPc() {
  const nq = $('.nav-q'), tq = $('.tb-q'), res = $('.tb-res'), sb = $('.sidebar'), pg = $('.sb-poignee');
  if (nq) nq.addEventListener('input', () => { const q = norm(nq.value), nav = $('.nav'); nav.classList.toggle('cherche', !!q);
    $$('.nav .ngrp a').forEach(a => { a.hidden = !!q && norm(a.textContent).indexOf(q) < 0; });
    $$('.nav .ngrp').forEach(g => { g.hidden = !!q && !g.querySelector('a:not([hidden])'); }); });
  if (nq) nq.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('.nav .ngrp a:not([hidden])'); if (a) { location.hash = a.getAttribute('href'); nq.value = ''; nq.dispatchEvent(new Event('input')); nq.blur(); } } else if (e.key === 'Escape') { nq.value = ''; nq.dispatchEvent(new Event('input')); } });
  if (tq) {
    const montrer = () => { const R = rechercheGenerale(tq.value); res.innerHTML = R.length ? R.join('') : (norm(tq.value).length >= 2 ? '<p class="tb-res-v">Aucun résultat</p>' : ''); res.hidden = !res.innerHTML; };
    tq.addEventListener('input', montrer); tq.addEventListener('focus', montrer);
    tq.addEventListener('keydown', e => { if (e.key === 'Enter') { const x = res.querySelector('a,button'); if (x) x.click(); } else if (e.key === 'Escape') { tq.value = ''; res.hidden = true; tq.blur(); } });
    tq.addEventListener('blur', () => setTimeout(() => { res.hidden = true; }, 180));
    res.addEventListener('click', () => { setTimeout(() => { tq.value = ''; res.hidden = true; }, 0); });
  }
  if (pg && sb) {
    pg.addEventListener('dblclick', () => appliquerMenu(!menuReduit()));
    pg.addEventListener('pointerdown', e => {
      e.preventDefault(); pg.setPointerCapture(e.pointerId); document.documentElement.classList.add('sb-glisse');
      const rtl = document.documentElement.dir === 'rtl', w0 = getComputedStyle(document.documentElement).getPropertyValue('--sbw');
      const bouge = ev => { const w = rtl ? window.innerWidth - ev.clientX : ev.clientX;
        if (w < 140) { if (!menuReduit()) appliquerMenu(true); document.documentElement.style.setProperty('--sbw', w0); } else { if (menuReduit()) appliquerMenu(false); document.documentElement.style.setProperty('--sbw', Math.max(200, Math.min(340, Math.round(w))) + 'px'); } };
      const fin = () => { pg.removeEventListener('pointermove', bouge); pg.removeEventListener('pointerup', fin); pg.removeEventListener('pointercancel', fin); document.documentElement.classList.remove('sb-glisse');
        try { localStorage.setItem('dg-menu-l', parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sbw'), 10) || 256); } catch (er) { /* rien */ } };
      pg.addEventListener('pointermove', bouge); pg.addEventListener('pointerup', fin); pg.addEventListener('pointercancel', fin);
    });
  }
}
document.addEventListener('keydown', e => {
  if (!S.profil || !document.documentElement.classList.contains('pc') || window.innerWidth <= 900) return;
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { const q = $('.tb-q'); if (q) { e.preventDefault(); q.focus(); q.select(); } return; }
  const t = e.target, saisie = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if (!saisie && !pile.length && e.key === '[' && !e.ctrlKey && !e.altKey) { e.preventDefault(); appliquerMenu(!menuReduit()); }
});
document.addEventListener('click', e => { const m = $('.tb-nv-m'); if (m && !m.hidden && !e.target.closest('.tb-nv')) m.hidden = true; });
function allerA(r) {
  if (!S.profil) return;
  if (!peut(r) || (!PAGES[r])) r = 'tableau';
  if (S.route && S.route !== r) S.navs = (S.navs || 0) + 1;
  if (S.route === 'pdg' && r !== 'pdg' && S.pdgOk) { S.pdgOk = false; S.pdgAlerte = null; }
  S.route = r; if (r !== 'comptoir') S.cptVise = ''; noterVisite(r); document.body.dataset.page = r;
  if (location.hash !== '#/' + r) history.replaceState(null, '', '#/' + r);
  const enBas = !!$('.bottomnav [data-nav="' + r + '"]');
  marquerNav(r);
  $$('.bottomnav [data-nav]').forEach(a => a.classList.toggle('actif', a.dataset.nav === r || (!enBas && a.dataset.nav === 'plus')));
  page(); window.scrollTo(0, 0);
}
window.addEventListener('scroll', () => { const f = document.querySelector('.fab-qr'); if (f) f.classList.toggle('petit', window.scrollY > 60); }, { passive: true });
window.addEventListener('hashchange', () => allerA(location.hash.replace('#/', '') || 'tableau'));
function page() {
  const c = $('#contenu'); if (!c || !PAGES[S.route]) return;
  const lecture = estAssocie() && niveauPage(S.route) === 'lire';
  document.body.classList.toggle('lecture', lecture);
  c.innerHTML = (lecture ? '<div class="bandeau-lecture">' + I('loupe') + 'Consultation seule : ce module vous est ouvert en lecture.</div>' : '') + PAGES[S.route]();
  majCloche(); majPanneau();
  if (POST[S.route]) POST[S.route](c);
  majInstall(c); majVisiteur(c); majWeb(c);
}
function majPanneau() {
  const z = $('#pc-pan'); if (!z) return; if (pcAct() !== 'cockpit' || !S.profil || estAssocie()) { z.innerHTML = ''; return; }
  const auj = debutJour(new Date()), cours = (S.data.commandes || []).filter(enCours).sort((a, b) => (a.dateLivraison || '9999').localeCompare(b.dateLivraison || '9999')).slice(0, 7), d = new Date();
  z.innerHTML = '<div class="pp-d"><b>' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</b><span>' + esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) + '</span></div>' + rappelsCarteHtml() +
    (peut('commandes') ? '<section class="carte carte-pad pp-t"><h2>À livrer</h2>' + (cours.length ? cours.map(c => { const dl = c.dateLivraison ? new Date(c.dateLivraison + 'T00:00') : null, ret = dl && dl < auj; return '<button data-act="voir-commande" data-id="' + c.id + '"><span><b>' + esc(c.clientNom || '—') + '</b><small>' + esc(resumeLignes(c)) + '</small></span><em class="' + (ret ? 'r' : '') + '">' + (dl ? (ret ? 'retard' : dcourt(dl)) : '—') + '</em></button>'; }).join('') : '<p class="muet" style="margin:0">Aucun travail en cours.</p>') + '</section>' : '');
}
/* Encaissements des 7 derniers jours, pour l'affichage « Direction » */
function semaineHtml() {
  if (pcAct() !== 'direction' || estTerrain() || !peut('caisse')) return '';
  const auj = debutJour(new Date()), J = Array.from({ length: 7 }, (x, i) => new Date(auj.getTime() - (6 - i) * 864e5)), V = J.map(j => S.data.paiements.filter(p => { const t = datePay(p); return t && t >= j && t < new Date(j.getTime() + 864e5); }).reduce((t, p) => t + num(p.montant), 0)), mx = Math.max.apply(null, V.concat([1])), tot = V.reduce((a, b) => a + b, 0);
  return '<section class="carte carte-pad sem"><div class="sem-t"><h2>Encaissements des 7 derniers jours</h2><b>' + fcfa(tot) + '</b></div><div class="sem-g">' + J.map((j, i) => '<div><em>' + (V[i] ? fcfa(V[i]).replace(/\sF$/, '') : '') + '</em><i style="height:' + Math.max(3, Math.round(V[i] * 100 / mx)) + '%"></i><span>' + esc(j.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')) + '<small>' + j.getDate() + '</small></span></div>').join('') + '</div></section>';
}
/* Bouton retour à l'écran, sur toutes les pages sauf l'accueil */
const entete = (titre, sous, actions) => '<div class="entete"><div class="ent-t">' + (S.route && S.route !== 'tableau' ? '<button class="ent-ret" data-act="retour" aria-label="Retour" title="Retour">' + I('fleche-g') + '</button>' : '') + '<div><h1>' + esc(titre) + '</h1>' + (sous ? '<div class="sous">' + sous + '</div>' : '') + '</div></div><div class="actions">' + (actions || '') + '</div></div>';
const btn = (lib, act, cls, ic, extra) => '<button class="btn ' + (cls || 'btn-clair') + '" data-act="' + act + '"' + (extra || '') + '>' + (ic ? I(ic) : '') + esc(lib) + '</button>';
const stat = (lib, val, det, ic, couleur) => '<div class="carte stat"><div class="lib"><i style="background:' + couleur[0] + ';color:' + couleur[1] + '">' + I(ic) + '</i>' + esc(lib) + '</div><div class="val">' + val + '</div><div class="det">' + det + '</div></div>';

/* ============ Pages ============ */
const PAGES = {}, POST = {};

/* Accueil : bonjour, quatre grandes actions, chiffres du jour, état des commandes, alertes, puis fil, mur et touches */
const ACTIONS_ACC = [
  { k: 'devis', lib: 'Nouveau devis', ic: 'devis', c: 'a-bleu', page: 'comptoir', vise: 'devis', plus: true },
  { k: 'commande', lib: 'Nouvelle commande', ic: 'panier', c: 'a-vert', page: 'comptoir', vise: 'commande' },
  { k: 'encaissement', lib: 'Encaissement', ic: 'pieces', c: 'a-orange', page: 'encaissements', argent: true },
  { k: 'livraison', lib: 'Livraison', ic: 'livraison', c: 'a-violet', page: 'livraisons' },
  { k: 'atelier', lib: 'Atelier', ic: 'atelier', c: 'a-bleu', page: 'production' },
  { k: 'commandes', lib: 'Commandes', ic: 'commandes', c: 'a-vert', page: 'commandes' },
  { k: 'stock', lib: 'Stock', ic: 'stock', c: 'a-orange', page: 'stock' },
  { k: 'pointage', lib: 'Ma carte', ic: 'horloge', c: 'a-violet', page: 'pointage' }
];
/* Prénom affiché à l'accueil : celui choisi sur la carte professionnelle, sinon le deuxième mot du nom */
function salutNom() {
  const appel = S.user ? String(ficheDe(S.user.uid).appel || '').trim() : '';
  return appel || String(S.profil.nom || '').trim();
}
/* Décor du bandeau d'accueil : une presse, ses encres et le ruban de couleurs */
const DECOR_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  '<linearGradient id="dr1" x1="0" x2="1"><stop offset="0" stop-color="#1E88E5"/><stop offset=".45" stop-color="#8E24AA"/><stop offset=".75" stop-color="#E5007E"/><stop offset="1" stop-color="#FFB300"/></linearGradient>' +
  '<linearGradient id="dr2" x1="0" x2="1"><stop offset="0" stop-color="#90A4AE" stop-opacity="0"/><stop offset=".5" stop-color="#607D8B" stop-opacity=".55"/><stop offset="1" stop-color="#455A64" stop-opacity=".75"/></linearGradient>' +
  '<linearGradient id="dm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ECEFF4"/><stop offset="1" stop-color="#AEB8C6"/></linearGradient>' +
  '<linearGradient id="dm2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5C6B80"/><stop offset="1" stop-color="#2F3A4A"/></linearGradient>' +
  '<linearGradient id="dp" x1="0" x2="1"><stop offset="0" stop-color="#FFE082"/><stop offset=".35" stop-color="#F48FB1"/><stop offset=".7" stop-color="#90CAF9"/><stop offset="1" stop-color="#A5D6A7"/></linearGradient></defs></svg>';
const RUBAN_FOND = '<path d="M0 138 C70 118 120 150 190 140 S300 112 420 128 V170 H0z" fill="url(#dr2)"/>';
const RUBAN = '<path d="M0 150 C80 122 150 162 230 146 S340 120 420 142 V152 C340 132 300 150 230 158 S80 136 0 162z" fill="url(#dr1)"/>';
/* Quatre scènes dessinées : la presse, les livres, les cartes et badges, le nuancier */
const SCENES_ACC = [
  '<g transform="translate(166 14)"><rect x="96" y="4" width="26" height="40" rx="5" fill="#1EA0E6"/><rect x="100" y="0" width="18" height="8" rx="3" fill="#0D6EA8"/><rect x="126" y="10" width="24" height="34" rx="5" fill="#FFC400"/><rect x="130" y="6" width="16" height="8" rx="3" fill="#C99700"/><rect x="152" y="14" width="22" height="30" rx="5" fill="#E5007E"/><rect x="156" y="10" width="14" height="8" rx="3" fill="#A80059"/>' +
    '<rect x="34" y="34" width="150" height="84" rx="12" fill="url(#dm)"/><rect x="34" y="34" width="150" height="26" rx="12" fill="url(#dm2)"/><rect x="34" y="48" width="150" height="12" fill="url(#dm2)"/>' +
    '<rect x="48" y="41" width="46" height="9" rx="4.500" fill="#1EA0E6" opacity=".9"/><circle cx="160" cy="46" r="4" fill="#4CAF50"/><circle cx="172" cy="46" r="4" fill="#FFB300"/>' +
    '<rect x="46" y="70" width="126" height="10" rx="5" fill="#3B4658"/><rect x="46" y="86" width="126" height="6" rx="3" fill="#8A96A8"/><rect x="150" y="98" width="24" height="12" rx="3" fill="#3B4658"/>' +
    '<path d="M52 80 L166 80 L150 112 C110 122 60 110 4 128 L-40 142 C10 116 30 104 52 80z" fill="url(#dp)"/><path d="M52 80 L166 80 L160 92 L46 92z" fill="#fff" opacity=".35"/></g>',
  '<g transform="translate(206 18)"><g transform="rotate(-6 80 96)"><rect x="18" y="92" width="138" height="24" rx="4" fill="#1565C0"/><rect x="26" y="96" width="122" height="16" rx="2" fill="#F5F1E6"/><rect x="18" y="92" width="16" height="24" rx="4" fill="#0D47A1"/></g>' +
    '<rect x="30" y="64" width="126" height="24" rx="4" fill="#E53935"/><rect x="38" y="68" width="110" height="16" rx="2" fill="#F5F1E6"/><rect x="30" y="64" width="16" height="24" rx="4" fill="#B71C1C"/>' +
    '<g transform="rotate(4 90 48)"><rect x="24" y="38" width="130" height="22" rx="4" fill="#F5A623"/><rect x="32" y="42" width="114" height="14" rx="2" fill="#F5F1E6"/><rect x="24" y="38" width="16" height="22" rx="4" fill="#C77F00"/></g>' +
    '<g transform="translate(58 -4)"><path d="M0 30 C18 18 38 18 50 28 C62 18 82 18 100 30 V6 C82 -6 62 -6 50 4 C38 -6 18 -6 0 6z" fill="#fff" stroke="#2F3A4A" stroke-width="2.500" stroke-linejoin="round"/><path d="M50 4 V28" stroke="#2F3A4A" stroke-width="2.500"/><path d="M10 12 C20 6 32 6 42 11 M10 19 C20 13 32 13 42 18 M58 11 C68 6 80 6 90 12 M58 18 C68 13 80 13 90 19" stroke="#90A4AE" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
    '<g transform="rotate(-38 176 60)"><rect x="170" y="14" width="12" height="78" rx="2" fill="#FFC400"/><path d="M170 92 L176 108 L182 92z" fill="#F3D2A2"/><path d="M174 102 L176 108 L178 102z" fill="#2F3A4A"/><rect x="170" y="14" width="12" height="10" rx="2" fill="#E5007E"/></g></g>',
  '<g transform="translate(190 16)"><g transform="rotate(-14 70 80)"><rect x="6" y="48" width="118" height="70" rx="8" fill="#111"/><rect x="6" y="48" width="118" height="20" rx="8" fill="#F5A623"/><rect x="6" y="60" width="118" height="8" fill="#F5A623"/><rect x="18" y="78" width="54" height="7" rx="3.500" fill="#fff"/><rect x="18" y="92" width="38" height="5" rx="2.500" fill="#9aa3ad"/><rect x="18" y="102" width="46" height="5" rx="2.500" fill="#9aa3ad"/></g>' +
    '<g transform="rotate(8 150 70)"><path d="M150 -6 V22" stroke="#E5007E" stroke-width="5" stroke-linecap="round"/><rect x="108" y="18" width="86" height="112" rx="10" fill="#fff" stroke="#CFD6DE" stroke-width="2"/><rect x="108" y="18" width="86" height="26" rx="10" fill="#1565C0"/><rect x="108" y="34" width="86" height="10" fill="#1565C0"/><rect x="138" y="12" width="26" height="9" rx="4.500" fill="#2F3A4A"/><circle cx="151" cy="66" r="15" fill="#ECE8E0"/><circle cx="151" cy="62" r="6" fill="#90A4AE"/><path d="M140 77 C143 69 159 69 162 77z" fill="#90A4AE"/>' +
    '<g fill="#111"><rect x="126" y="92" width="10" height="10"/><rect x="140" y="92" width="5" height="5"/><rect x="149" y="92" width="5" height="10"/><rect x="166" y="92" width="10" height="10"/><rect x="126" y="106" width="5" height="5"/><rect x="135" y="106" width="10" height="5"/><rect x="149" y="106" width="5" height="5"/><rect x="158" y="101" width="5" height="10"/><rect x="126" y="114" width="10" height="10"/><rect x="141" y="115" width="9" height="9"/><rect x="158" y="115" width="5" height="9"/><rect x="167" y="106" width="9" height="18"/></g></g></g>',
  '<g transform="translate(196 10)"><g transform="translate(92 122)">' + [['#1EA0E6', -62], ['#00A86B', -40], ['#FFD400', -18], ['#F5A623', 4], ['#E5007E', 26], ['#8E24AA', 48]].map(x => '<g transform="rotate(' + x[1] + ')"><rect x="-17" y="-104" width="34" height="104" rx="7" fill="' + x[0] + '"/><rect x="-11" y="-98" width="22" height="16" rx="3" fill="#fff" opacity=".85"/></g>').join('') + '<circle r="8" fill="#2F3A4A"/><circle r="3" fill="#CFD6DE"/></g>' +
    '<path d="M22 22 C22 36 4 44 4 60 A18 18 0 0 0 40 60 C40 44 22 36 22 22z" fill="#1EA0E6"/><path d="M52 62 C52 71 41 76 41 86 A11 11 0 0 0 63 86 C63 76 52 71 52 62z" fill="#E5007E"/><path d="M12 84 C12 91 4 95 4 103 A8 8 0 0 0 20 103 C20 95 12 91 12 84z" fill="#FFD400"/></g>'
];
const sceneSvg = i => '<svg viewBox="0 0 420 170" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">' + RUBAN_FOND + SCENES_ACC[i % SCENES_ACC.length] + RUBAN + '</svg>';
/* Bandeau de l'accueil : les images choisies par la direction (rangées sur Google Drive), sinon les scènes dessinées */
function diapoHtml() {
  const L = (acc().bandeau || []).filter(x => /^[-\w]{20,}$/.test(String(x))).slice(0, 8), n = L.length || SCENES_ACC.length, i0 = (S.diapoI || 0) % n;
  const vues = L.length ? L.map(id => '<div class="dia-photo" style="background-image:url(https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w1400)"></div>') : SCENES_ACC.map((x, i) => '<div class="dia-dessin">' + sceneSvg(i) + '</div>');
  return DECOR_DEFS + '<div class="acc-diapo tr-' + (transAcc() === 'hasard' ? 'fondu' : transAcc()) + '" data-n="' + n + '">' + vues.map((v, i) => '<div class="dia' + (i === i0 ? ' on' : '') + '">' + v + '</div>').join('') + '</div>' +
    (n > 1 ? '<div class="dia-pts" aria-hidden="true">' + vues.map((v, i) => '<i' + (i === i0 ? ' class="on"' : '') + '></i>').join('') + '</div>' : '');
}
/* Une image glisse vers la gauche et laisse la place à la suivante, toutes les 5 secondes */
function lancerDiapo() {
  clearInterval(S.diapoT);
  const z = $('.acc-diapo'); if (!z || +z.dataset.n < 2 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  S.diapoT = setInterval(() => {
    const zone = $('.acc-diapo'); if (!zone) return clearInterval(S.diapoT); if (document.hidden) return;
    const D = $$('.dia', zone), P = $$('.dia-pts i'), a = D.findIndex(x => x.classList.contains('on')), b = (a + 1) % D.length;
    if (transAcc() === 'hasard') { const T = TRANS_ACC.map(t => t[0]).filter(t => t !== 'hasard'); zone.className = 'acc-diapo tr-' + T[Math.floor(Math.random() * T.length)]; }
    D.forEach(x => x.classList.remove('sort')); D[a].classList.remove('on'); D[a].classList.add('sort'); D[b].classList.add('on');
    P.forEach((x, k) => x.classList.toggle('on', k === b)); S.diapoI = b;
  }, 5000);
}
function notifications() {
  const auj = debutJour(new Date()), cours = S.data.commandes.filter(enCours), L = [];
  messagesPourMoi().forEach(m => L.push({ ic: 'mega', t: m.t, s: 'Message de ' + (m.par || 'la direction'), h: '#/tableau', c: 'orange' }));
  if (estAdmin()) { const n = (S.data.demandes || []).filter(d => d.statut === 'attente').length; if (n) L.push({ ic: 'bouclier', t: n + ' demande(s) d\'accord en attente', s: 'À valider ou à refuser', h: '#/tableau', c: 'rouge' }); }
  const ret = cours.filter(c => c.dateLivraison && new Date(c.dateLivraison + 'T00:00') < auj).length, pretes = cours.filter(c => c.statut === 'prête').length, bas = S.data.stock.filter(a => num(a.quantite) <= num(a.seuil)).length;
  if (ret) L.push({ ic: 'alerte', t: ret + ' commande(s) en retard de livraison', s: 'Voir les commandes', h: '#/commandes', c: 'rouge' });
  if (pretes && peut('livraisons')) L.push({ ic: 'livraison', t: pretes + ' commande(s) prête(s) à remettre', s: 'Voir les livraisons', h: '#/livraisons', c: 'vert' });
  if (bas && peut('stock')) L.push({ ic: 'stock', t: bas + ' article(s) à racheter', s: 'Voir le stock', h: '#/stock', c: 'orange' });
  return L;
}
function majCloche() { majBadges(); const n = S.profil ? notifications().length : 0; $$('.tb-nb').forEach(e => { e.textContent = n > 9 ? '9+' : String(n); e.hidden = !n; }); }
const actionsAccueil = () => ACTIONS_ACC.filter(a => peut(a.page) && !(a.argent && estTerrain())).slice(0, 4);
/* Trois modèles d'accueil : mêmes informations, habillage différent */
const MODELES_ACC = [['b', 'Noir et or (conseillé)'], ['a', 'Clair et doux'], ['c', 'Compact']];
const modeleAcc = () => { const m = S.f.accVar || acc().modele; return MODELES_ACC.some(x => x[0] === m) ? m : 'b'; };
/* Date du calendrier grégorien et date du calendrier hégirien (calcul d'Oumm al-Qura : un jour d'écart est possible avec l'observation de la lune) */
function datesHtml() {
  const d = new Date(), g = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); let h = '';
  { const D = datesDuJour(); h = D.hy ? D.hj + ' ' + D.hm + ' ' + D.hy + ' H' : ''; }
  return '<div class="acc-dates"><span>' + I('cal') + esc(g.charAt(0).toUpperCase() + g.slice(1)) + '</span>' + (h && /\d{4}/.test(h) ? '<span>' + I('lune') + esc(h) + '</span>' : '') + '</div>';
}
/* Le fil DG en bande déroulante, sur une ligne, juste sous les images */
function filBandeHtml() {
  const A = acc(); if (!A.fil) return '';
  const L = []; messagesPourMoi().forEach(m => L.push(['Équipe', m.t])); (A.offres || []).filter(Boolean).forEach(o => L.push(['Offre', o])); (A.slogans || []).filter(Boolean).forEach(t => L.push(['', t]));
  if (!L.length) return '';
  const h = L.map(x => '<span>' + (x[0] ? '<em>' + x[0] + '</em>' : '') + esc(x[1]) + '</span>').join(''), sec = Math.max(16, L.length * ({ lente: 9, normale: 6.5, rapide: 4.5 }[A.vitesse] || 6.5));
  return '<section class="fil-b" aria-label="Le fil DG"><b>Le fil DG</b><div class="fil-b-z"><p style="animation-duration:' + Math.round(sec) + 's">' + h + '<i aria-hidden="true" style="display:contents">' + h + '</i></p></div>' + (estAdmin() ? '<button class="fil-reg" data-act="deco-reglage" aria-label="Régler le décor et l\'apparition des images" title="Décor et images">' + I('reglages') + '</button><a href="#/messages" aria-label="Écrire un message au personnel" title="Écrire un message">' + I('crayon') + '</a>' : '') + '</section>';
}
/* Situation de la caisse : quatre chiffres, comme sur l'accueil de DG SCHOOLS */
function bilanHtml() {
  if (estTerrain() || !peut('caisse')) return '';
  const auj = debutJour(new Date()), mois = debutMois(new Date()), il7 = new Date(auj.getTime() - 6 * 864e5);
  const enc = S.data.paiements.filter(p => datePay(p) >= auj).reduce((s, p) => s + num(p.montant), 0);
  const ca = actives().filter(c => toDate(c.createdAt) >= auj).reduce((s, c) => s + num(c.total), 0);
  const so = soldesComptes(), dispo = COMPTES.reduce((s, c) => s + so[c].solde, 0), det = COMPTES.filter(c => so[c].solde).map(c => (c === 'Caisse espèces' ? 'Espèces' : c) + ' ' + fcfa(so[c].solde).replace(/\sF$/, ''));
  const imp = actives().filter(c => reste(c) > 0), rst = imp.reduce((s, c) => s + reste(c), 0), fact = actives().reduce((s, c) => s + num(c.total), 0);
  const depJ = S.data.depenses.filter(d => dateDep(d) >= auj).reduce((s, d) => s + num(d.montant), 0), depM = S.data.depenses.filter(d => dateDep(d) >= mois).reduce((s, d) => s + num(d.montant), 0), dep7 = S.data.depenses.filter(d => dateDep(d) >= il7).reduce((s, d) => s + num(d.montant), 0);
  const e = dispo < 0 ? ['def', 'Caisse en déficit'] : !dispo ? ['vide', 'Caisse vide'] : dispo < dep7 ? ['tendue', 'Caisse tendue'] : ['ok', 'Caisse saine'];
  const pct = fact ? Math.round((fact - rst) * 100 / fact) : 100, F = n => fcfa(n);
  const T = [['Encaissé aujourd\'hui', F(enc), 'Chiffre d\'affaires du jour : ' + F(ca), '#1E8E4E', '#/caisse'], ['Argent disponible', F(dispo), det.join(' · ') || 'Aucun compte alimenté', '#111', peut('finances') ? '#/finances' : '#/caisse'], ['Reste à encaisser', F(rst), imp.length + ' commande(s) non soldée(s) · ' + pct + ' % recouvré', '#C62828', '#/commandes', 'impayees'], ['Dépenses du jour', F(depJ), 'Ce mois : ' + F(depM), '#E07A00', '#/caisse']];
  const tete = '<div class="bil-t"><i>' + I('caisse') + '</i><h2>Situation de la caisse</h2><span class="bil-e e-' + e[0] + '"><i></i>' + e[1] + '</span></div>';
  if ((S.f.bilVar || acc().bilan) === 'b') return '<section class="bil bil-b">' + tete + '<a class="bil-gros" href="#/finances"><span>Argent disponible</span><b>' + F(dispo) + '</b><small>' + esc(det.join(' · ') || 'Aucun compte alimenté') + '</small></a><div class="bil-3">' +
    [T[0], T[2], T[3]].map(t => '<a href="' + t[4] + '"' + (t[5] ? ' data-act="acc-filtre" data-k="' + t[5] + '"' : '') + ' style="--c:' + t[3] + '"><span>' + t[0] + '</span><b>' + t[1] + '</b></a>').join('') + '</div><div class="bil-barre" title="Part encaissée des commandes"><i style="width:' + pct + '%"></i></div></section>';
  return '<section class="bil bil-a">' + tete + '<div class="bil-g">' + T.map(t => '<a class="bil-c" href="' + t[4] + '"' + (t[5] ? ' data-act="acc-filtre" data-k="' + t[5] + '"' : '') + ' style="--c:' + t[3] + '"><span>' + t[0] + '</span><b>' + t[1] + '</b><small>' + esc(t[2]) + '</small></a>').join('') + '</div></section>';
}
function suiviHtml(cours, duJour, AL, modele) {
  const G = [['En attente', cours.filter(c => ['reçue', 'maquette', 'BAT validé'].indexOf(c.statut) >= 0).length, '#F5A623'], ['En production', cours.filter(c => c.statut === 'impression' || c.statut === 'finition').length, '#1F6FD1'], ['Prêtes à livrer', cours.filter(c => c.statut === 'prête').length, '#1E8E4E']];
  return '<div class="carte carte-pad suivi"><div class="cj-t"><i class="s-ic">' + I('atelier') + '</i><h2>Suivi quotidien des commandes</h2>' + (peut('production') ? '<a href="#/production" aria-label="Voir l\'atelier">' + I('chevrons') + '</a>' : '') + '</div>' +
    (modele !== 'a' ? '<div class="suivi-c">' + [['Reçues aujourd\'hui', duJour.length, '#6A2FA8']].concat(G).map(g => '<div style="--c:' + g[2] + '"><b>' + g[1] + '</b><span>' + g[0] + '</span></div>').join('') + '</div>'
      : anneauCommandes(cours) + '<p class="suivi-j">' + I('commandes') + '<span>Reçues aujourd\'hui</span><b>' + duJour.length + '</b></p>') +
    (L3 => L3.length ? '<div class="suivi-tr">' + L3.map(c => { const d = c.dateLivraison ? new Date(c.dateLivraison + 'T00:00') : null, auj = debutJour(new Date()), ret = d && d < auj, j0 = d && d.getTime() === auj.getTime();
      return '<button data-act="voir-commande" data-id="' + c.id + '"><span><b>' + esc(c.clientNom || '—') + '</b><small>' + esc(c.numero || '') + ' · ' + esc(resumeLignes(c)) + '</small></span>' + badge(c.statut) + '<em class="' + (ret ? 'r' : j0 ? 'j' : '') + '">' + (d ? (ret ? 'en retard' : j0 ? 'auj.' : dcourt(d)) : '—') + '</em></button>'; }).join('') + '</div>' : '')(cours.slice().sort((a, b) => (a.dateLivraison || '9999').localeCompare(b.dateLivraison || '9999')).slice(0, 4)) +
    (AL.length ? '<div class="acc-al">' + AL.map(x => '<a class="al-' + x[3] + '" href="' + x[0] + '"' + (x[4] ? ' data-act="acc-filtre" data-k="' + x[4] + '"' : '') + '>' + I(x[1]) + '<span>' + esc(x[2]) + '</span>' + I('chevron') + '</a>').join('') + '</div>' : '<p class="muet" style="margin:10px 0 0">Aucune alerte : rien n\'est en retard.</p>') + '</div>';
}
function anneauCommandes(cours) {
  const G = [['En attente', cours.filter(c => ['reçue', 'maquette', 'BAT validé'].indexOf(c.statut) >= 0).length, '#F5A623'], ['En production', cours.filter(c => c.statut === 'impression' || c.statut === 'finition').length, '#1F6FD1'], ['Prêtes à livrer', cours.filter(c => c.statut === 'prête').length, '#1E8E4E']];
  const tot = G.reduce((s, g) => s + g[1], 0), R = 42, C = 2 * Math.PI * R; let pos = 0;
  const arcs = tot ? G.filter(g => g[1]).map(g => { const l = C * g[1] / tot, a = '<circle cx="60" cy="60" r="' + R + '" fill="none" stroke="' + g[2] + '" stroke-width="14" stroke-dasharray="' + Math.max(0, l - 2).toFixed(2) + ' ' + (C - Math.max(0, l - 2)).toFixed(2) + '" stroke-dashoffset="' + (-pos).toFixed(2) + '"/>'; pos += l; return a; }).join('') : '';
  return '<div class="anneau"><svg viewBox="0 0 120 120" role="img" aria-label="' + tot + ' commandes en cours"><circle cx="60" cy="60" r="' + R + '" fill="none" stroke="var(--bord)" stroke-width="14"/><g transform="rotate(-90 60 60)">' + arcs + '</g><text x="60" y="60" text-anchor="middle" font-size="26" font-weight="800" fill="currentColor">' + tot + '</text><text x="60" y="77" text-anchor="middle" font-size="9.5" fill="currentColor" opacity=".65">en cours</text></svg>' +
    '<div class="anneau-l">' + G.map(g => '<div><i style="background:' + g[2] + '"></i><span>' + g[0] + '</span><b>' + g[1] + '</b></div>').join('') + '</div></div>';
}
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
  const voirArgent = !estTerrain();
  const duJour = actives().filter(c => toDate(c.createdAt) >= auj), caJour = duJour.reduce((s, c) => s + num(c.total), 0);
  const enRetard = cours.filter(c => c.dateLivraison && new Date(c.dateLivraison + 'T00:00') < auj).length, pretes = cours.filter(c => c.statut === 'prête').length;
  const ph = S.user ? ficheDe(S.user.uid).photo : '';
  const A = actionsAccueil(), F = n => fcfa(n).replace(/\sF$/, ' FCFA'), ligne = (ic, lib, val) => '<div class="cj-l"><span>' + I(ic) + esc(lib) + '</span><b>' + val + '</b></div>';
  const AL = [];
  if (enRetard) AL.push(['#/commandes', 'alerte', enRetard + ' commande(s) en retard de livraison', 'rouge']);
  if (pretes) AL.push(['#/livraisons', 'livraison', pretes + ' commande(s) prête(s) à remettre au client', 'vert']);
  if (alertes.length) AL.push(['#/stock', 'stock', alertes.length + ' article(s) à racheter', 'orange']);
  if (voirArgent && nbImp) AL.push(['#/commandes', 'argent', nbImp + ' commande(s) non soldée(s) · ' + fcfa(impayes) + ' à encaisser', 'orange', 'impayees']);
  const M = modeleAcc();
  const TK = touchesHtml();
  return '<div class="acc-m acc-m-' + M + '"><div class="acc-haut">' + enteteHtml() + coteAccHtml(AL) + '</div>' +
    (A.length ? '<div class="acc-act n' + A.length + '">' + A.map(a => '<button class="acc-b ' + a.c + '" data-act="acc-action" data-k="' + a.k + '">' + I(a.ic) + '<span>' + a.lib + '</span>' + (a.plus ? '<i aria-hidden="true">+</i>' : '') + '</button>').join('') + '</div>' : '') +
    carteDemandes() + (acc().chiffres !== false ? bilanHtml() : '') + semaineHtml() +
    (RP => '<div class="acc-duo' + (RP ? '' : ' solo') + '"><div class="acc-bloc">' + suiviHtml(cours, duJour, AL, M) + '</div>' + RP + '</div>')(rappelsCarteHtml()) + TK +
    tuilesAccueil() + murHtml() + railHtml() +
    cartePromotion() + encadreAbonnements(true) + '<div class="grille acc-trav">' +
    '<div class="carte"><div class="carte-pad" style="padding-bottom:6px;display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Travaux en cours</h2><a href="#/production">Voir l\'atelier</a></div>' +
    (aLivrer.length ? '<div class="tableau-wrap"><table class="tab"><tbody>' + aLivrer.map(c => {
      const d = c.dateLivraison ? new Date(c.dateLivraison + 'T00:00') : null, retard = d && d < auj;
      return '<tr class="clic" data-act="voir-commande" data-id="' + c.id + '"><td><div class="fort">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></td>' +
        '<td>' + badge(c.statut) + '</td><td class="num"><div class="' + (retard ? 'fort' : '') + '" style="' + (retard ? 'color:var(--rouge)' : '') + '">' + (d ? dcourt(d) : '—') + '</div><div class="muet">livraison</div></td></tr>';
    }).join('') + '</tbody></table></div>' : vide('ok', 'Aucun travail en cours', 'Les nouvelles commandes apparaîtront ici.')) + '</div>' +
    '</div>' + reseauxHtml() + '</div>';
};
/* v41 — colonne de droite de l'accueil sur ordinateur : QR Wave et « À traiter » (cachée sur téléphone et tablette) */
function coteAccHtml(AL) {
  let w = '';
  if (peut('comptoir')) {
    if (lienWave()) { majWaveQr(); w = '<div class="carte cote-w"><button class="cote-qr" data-act="wave-qr" aria-label="Afficher le QR code Wave en grand"><img class="wave-qr-mini" alt="QR code Wave Business" src="' + (S.waveQrMini || '') + '"></button><div><b>Payer par Wave</b><span>Montrez ce QR au client</span><button class="puce cote-pg" data-act="wave-qr">' + I('qr') + 'Afficher en grand</button></div></div>'; }
    else if (estAdmin()) w = '<a class="carte cote-w cote-w0" href="#/parametres">' + I('qr') + '<div><b>QR code Wave</b><span>Ajoutez-le dans Paramètres pour l\'afficher ici</span></div></a>';
  }
  return '<aside class="acc-cote">' + w + '<div class="carte cote-al"><div class="cote-t"><h2>À traiter</h2>' + (AL.length ? '<em>' + AL.length + '</em>' : '') + '</div>' +
    (AL.length ? AL.map(x => '<a class="al-' + x[3] + '" href="' + x[0] + '"' + (x[4] ? ' data-act="acc-filtre" data-k="' + x[4] + '"' : '') + '>' + I(x[1]) + '<span>' + esc(x[2]) + '</span>' + I('chevron') + '</a>').join('') : '<p class="cote-ok">' + I('ok') + 'Rien d\'urgent pour le moment.</p>') + '</div></aside>';
}
const resumeLignes = c => (c.lignes || []).map(l => l.designation).filter(Boolean).join(', ').slice(0, 60) || '—';

/* ----- Commandes ----- */
const FILTRES_CMD = [{ k: 'encours', l: 'En cours' }, { k: 'attente', l: 'En attente' }, { k: 'maquette', l: 'Maquette / BAT' }, { k: 'production', l: 'En production' }, { k: 'finition', l: 'En finition' }, { k: 'pretes', l: 'Prêtes à livrer' }, { k: 'livrees', l: 'Livrées' }, { k: 'impayees', l: 'Impayées' }, { k: 'annulees', l: 'Annulées' }, { k: 'toutes', l: 'Toutes' }];
/* Un filtre = une règle ; les devis ont désormais leur propre page (le filtre « devis » reste accepté) */
function filtreCmd(c, f) {
  const cmd = c.type === 'commande';
  if (f === 'devis') return c.type === 'devis';
  if (!cmd) return false;
  if (f === 'encours') return enCours(c);
  if (f === 'attente') return c.statut === 'reçue';
  if (f === 'maquette') return c.statut === 'maquette' || c.statut === 'BAT validé';
  if (f === 'production') return c.statut === 'impression';
  if (f === 'finition') return c.statut === 'finition';
  if (f === 'pretes') return c.statut === 'prête';
  if (f === 'impayees') return c.statut !== 'annulée' && reste(c) > 0;
  if (f === 'livrees') return c.statut === 'livrée';
  if (f === 'annulees') return c.statut === 'annulée';
  return true;
}
function filtrerCommandes() {
  const f = S.f.cmdFiltre, q = norm(S.f.cmdQ);
  return S.data.commandes.filter(c => filtreCmd(c, f) && (!q || norm([c.numero, c.clientNom, c.clientTel, resumeLignes(c)].join(' ')).indexOf(q) >= 0));
}
/* ----- Devis ----- */
const ONGLETS_DEVIS = [['tous', 'Tous'], ['brouillons', 'Brouillons'], ['attente', 'En attente'], ['envoyes', 'Envoyés'], ['acceptes', 'Acceptés'], ['refuses', 'Refusés'], ['expires', 'Expirés'], ['archives', 'Archives']];
const validiteDe = c => c.dateValidite || c.dateLivraison || '';
function etatDevis(c) {
  if (c.type === 'commande') return 'acceptes';
  if (c.archive) return 'archives';
  if (c.statut === 'refusé') return 'refuses';
  const v = validiteDe(c); if (v && v < isoJour(new Date())) return 'expires';
  return c.statut === 'envoyé' ? 'envoyes' : 'attente';
}
const BADGE_DEVIS = { attente: ['En attente', 'b-orange'], envoyes: ['Envoyé', 'b-bleu'], acceptes: ['Accepté', 'b-vert'], refuses: ['Refusé', 'b-rouge'], expires: ['Expiré', 'b-rouge'], archives: ['Archivé', 'b-gris'] };
const aRelancer = c => ['attente', 'envoyes'].indexOf(etatDevis(c)) >= 0 && (Date.now() - (toDate(c.updatedAt || c.createdAt) || new Date()).getTime()) > 3 * 864e5;
PAGES.devis = function () {
  const tous = S.data.commandes.filter(c => c.type === 'devis' || c.devisNumero), ong = S.f.dvOng || 'tous', q = norm(S.f.dvQ), b = brouillonCpt();
  const dans = (c, k) => k === 'tous' ? etatDevis(c) !== 'archives' : etatDevis(c) === k;
  const l = tous.filter(c => dans(c, ong) && (!q || norm([c.numero, c.devisNumero, c.clientNom, c.clientTel, resumeLignes(c)].join(' ')).indexOf(q) >= 0)).sort((a, z) => (toDate(z.createdAt) || 0) - (toDate(a.createdAt) || 0));
  const nRel = tous.filter(aRelancer).length;
  const carte = c => { const e = etatDevis(c), bd = BADGE_DEVIS[e], v = validiteDe(c); return '<button class="item dv-i" data-act="voir-commande" data-id="' + c.id + '"><div class="haut"><div><div class="titre">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.devisNumero || c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></div><div class="fort num">' + fcfa(c.total) + '</div></div>' +
    '<div class="bas"><span>' + badge(bd[0] + (e === 'acceptes' ? ' → ' + c.numero : ''), bd[1]) + (aRelancer(c) ? ' ' + badge('à relancer', 'b-orange') : '') + '</span><span>' + (e === 'expires' ? 'à dupliquer' : v && (e === 'attente' || e === 'envoyes') ? 'valable jusqu\'au ' + dcourt(new Date(v + 'T00:00')) : dcourt(toDate(c.createdAt))) + '</span></div></button>'; };
  const brouillon = b ? '<button class="item dv-i" data-act="devis-brouillon"><div class="haut"><div><div class="titre">' + esc(b.k.clientNom || 'Brouillon sans nom') + '</div><div class="muet">Enregistré automatiquement · ' + (b.k.lignes || []).length + ' prestation(s)</div></div><div class="fort num">' + fcfa((b.k.lignes || []).reduce((s, x) => s + montantLigne(x), 0)) + '</div></div><div class="bas"><span>' + badge('Brouillon', 'b-gris') + '</span><span>reprendre ›</span></div></button>' : '';
  const corps = ong === 'brouillons' ? (brouillon || '') : l.map(carte).join('');
  return entete('Gestion des devis', tous.filter(c => etatDevis(c) !== 'archives').length + ' devis' + (nRel ? ' · ' + nRel + ' à relancer' : ''), btn('Historique', 'hx-module', 'btn-clair', 'horloge', ' data-m="devis"') + btn('Nouveau devis', 'devis-neuf', 'btn-orange', 'plus')) +
    '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-dv" type="search" placeholder="Rechercher : n°, client, prestation…" value="' + esc(S.f.dvQ || '') + '" aria-label="Rechercher un devis"></label></div>' +
    '<div class="puces onglets ong-n" style="margin-bottom:14px">' + ONGLETS_DEVIS.map(([k, lib]) => { const n = k === 'brouillons' ? (b ? 1 : 0) : tous.filter(c => dans(c, k)).length; return '<button class="puce' + (ong === k ? ' actif' : '') + '" data-act="devis-onglet" data-k="' + k + '">' + lib + (n ? '<em>' + n + '</em>' : '') + '</button>'; }).join('') + '</div>' +
    '<div id="liste-dv" class="dv-liste">' + (corps || '<div class="carte">' + vide('devis', ong === 'brouillons' ? 'Aucun brouillon' : 'Aucun devis ici', ong === 'brouillons' ? 'Un devis commencé et non enregistré apparaît ici.' : 'Créez un devis ou changez d\'onglet.', btn('Nouveau devis', 'devis-neuf', 'btn-orange', 'plus')) + '</div>') + '</div>';
};
POST.devis = c => { const q = $('#q-dv', c); let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.f.dvQ = q.value; page(); const n = $('#q-dv'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); }; };

PAGES.commandes = function () {
  return entete('Gestion des commandes', S.data.commandes.filter(enCours).length + ' commande(s) en cours',
    (!estTerrain() ? (peut('devis') ? btn('Devis', 'aller', 'btn-clair', 'devis', ' data-r="devis"') : '') + btn('Historique', 'hx-module', 'btn-clair', 'horloge', ' data-m="commandes"') + btn('Saisie manuelle', 'nouvelle-commande', 'btn-clair', 'modifier') + btn('Nouvelle commande', 'cmd-neuve', 'btn-orange', 'plus') : '')) +
    '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-cmd" type="search" placeholder="Rechercher : n°, client, travail…" value="' + esc(S.f.cmdQ) + '" aria-label="Rechercher"></label></div>' +
    '<div class="puces onglets ong-n" style="margin-bottom:14px">' + FILTRES_CMD.map(x => { const n = S.data.commandes.filter(c => filtreCmd(c, x.k)).length; return '<button class="puce' + (S.f.cmdFiltre === x.k ? ' actif' : '') + '" data-act="filtre-cmd" data-k="' + x.k + '">' + x.l + (x.k !== 'toutes' ? '<em>' + n + '</em>' : '') + '</button>'; }).join('') + '</div>' +
    '<div id="liste-cmd">' + listeCommandes() + '</div>';
};
function listeCommandes() {
  const l = filtrerCommandes(), argent = !estTerrain();
  if (!l.length) return '<div class="carte">' + vide('commandes', 'Aucune commande ici', 'Créez une commande ou changez de filtre.', btn('Nouvelle commande', 'nouvelle-commande', 'btn-orange', 'plus')) + '</div>';
  return '<div class="carte tableau-wrap adaptable"><table class="tab"><thead><tr><th>N°</th><th>Client</th><th>Travail</th><th>Statut</th><th>Livraison</th>' + (argent ? '<th class="num">Total</th><th class="num">Reste</th><th>Paiement</th>' : '') + '</tr></thead><tbody>' +
    l.map(c => '<tr class="clic" data-act="voir-commande" data-id="' + c.id + '"><td class="fort">' + esc(c.numero) + '<div class="muet">' + dcourt(toDate(c.createdAt)) + '</div></td><td>' + esc(c.clientNom) + '</td><td class="muet" style="max-width:240px">' + esc(resumeLignes(c)) + '</td><td>' + badge(c.type === 'devis' ? 'Devis · ' + (c.statut || 'en attente') : c.statut, c.type === 'devis' ? 'b-violet' : null) + '</td>' +
      '<td>' + (c.dateLivraison ? dcourt(new Date(c.dateLivraison + 'T00:00')) : '—') + '</td>' + (argent ? '<td class="num fort">' + fcfa(c.total) + '</td><td class="num">' + (c.type === 'devis' ? '—' : fcfa(reste(c))) + '</td><td>' + etatPaiement(c) + '</td>' : '') + '</tr>').join('') +
    '</tbody></table></div><div class="liste-mobile">' + l.map(c => '<button class="item" data-act="voir-commande" data-id="' + c.id + '"><div class="haut"><div><div class="titre">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></div>' + (argent ? '<div class="fort num">' + fcfa(c.total) + '</div>' : '') + '</div>' +
      '<div class="bas"><span>' + badge(c.type === 'devis' ? 'Devis' : c.statut, c.type === 'devis' ? 'b-violet' : null) + ' ' + (argent ? etatPaiement(c) : '') + '</span><span>' + (c.dateLivraison ? 'Livr. ' + dcourt(new Date(c.dateLivraison + 'T00:00')) : '') + '</span></div></button>').join('') + '</div>';
}
POST.commandes = c => { const q = $('#q-cmd', c); q.oninput = () => { S.f.cmdQ = q.value; $('#liste-cmd').innerHTML = listeCommandes(); }; };

function formCommande(existant, type, clientPre, pre) {
  const c = existant || Object.assign({ type: type || 'commande', lignes: [{ designation: '', qte: 1, pu: 0 }], remise: 0, dateLivraison: '', notes: '', responsable: '' }, pre || {});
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
    champ('Notes (détails, couleurs, remarques du client…)', '<textarea name="notes" placeholder="Ex. : logo fourni par le client, couleurs du drapeau">' + esc(c.notes || '') + '</textarea>') +
    (existant ? champ('Motif de la modification' + (dossierEngage(c) ? ' (obligatoire : ' + (num(c.paye) ? 'paiement reçu' : c.factureId ? 'facture émise' : c.statut === 'livrée' ? 'commande livrée' : 'devis envoyé') + ')' : ' (facultatif)'), input('motif', '', 'placeholder="Ex. : le client a changé la quantité"' + (dossierEngage(c) ? ' required' : ''))) : '') + '</form>';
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
        /* On garde les données du comptoir (consommation de stock, configuration) en les ajustant à la nouvelle quantité */
        const ls = lignes.filter(l => String(l.designation).trim()).map(l => {
          const q = num(l.qte) || 1, base = { designation: String(l.designation).trim(), qte: q, pu: num(l.pu), montant: Math.round(q * num(l.pu)) };
          if (!l.conso) return Object.assign({}, l, base);
          const r = l.config && num(l.config.qte) ? q / num(l.config.qte) : 1, conso = {};
          Object.keys(l.conso).forEach(k => { conso[k] = Math.round(num(l.conso[k]) * r * 100) / 100; });
          return Object.assign({}, l, base, { conso, config: Object.assign({}, l.config || {}, { qte: q }) });
        });
        if (!nom) return toast('Indiquez le nom du client.', true);
        if (!ls.length) return toast('Ajoutez au moins un travail.', true);
        if (!estAdmin() && num(v(f, 'remise')) > Math.round(totalLignes(ls) * 0.1)) return toast('Remise de plus de 10 % : elle doit être accordée par la direction.', true);
        const b = $('#b-save-cmd', el); b.disabled = true;
        const batch = db.batch(), tel = v(f, 'clientTel');
        let cliObj = S.data.clients.find(x => norm(x.nom) === norm(nom)), clientId;
        if (cliObj) { clientId = cliObj.id; if (tel && tel !== cliObj.tel) batch.update(db.collection('clients').doc(clientId), { tel }); }
        else { const r = db.collection('clients').doc(); clientId = r.id; batch.set(r, { nom, tel, whatsapp: tel, entreprise: '', adresse: '', createdAt: now() }); }
        const rem = num(v(f, 'remise')), total = Math.max(0, totalLignes(ls) - rem);
        const donnees = { clientId, clientNom: nom, clientTel: tel, lignes: ls, remise: rem, total, dateLivraison: v(f, 'dateLivraison'), notes: v(f, 'notes'), technique: { format: v(f, 't_format'), papier: v(f, 't_papier'), impression: v(f, 't_impression'), finitions: v(f, 't_finitions') }, responsable: estDevis ? (c.responsable || '') : v(f, 'responsable'), updatedAt: now() };
        if (existant) {
          const motif = v(f, 'motif').trim();
          if (dossierEngage(existant) && motif.length < 4) { b.disabled = false; return toast('Indiquez le motif de la modification : ce dossier est déjà engagé.', true); }
          if (estAdmin() && existant.accordPlancher) { donnees.accordPlancher = ''; donnees.accordPar = S.profil.nom; }
          const diff = diffDossier(existant, donnees);
          if (diff.length) { donnees.historique = FV.arrayUnion(H(existant.type === 'devis' ? 'devis' : 'commandes', 'Modification', { details: diff, motif })); tracer(existant.type === 'devis' ? 'devis' : 'commandes', 'Modification', existant.numero, diff, motif); }
          batch.update(db.collection('commandes').doc(existant.id), donnees);
          ecrire(batch.commit()); fermer(); toast('Modifications enregistrées'); return;
        }
        const numero = await prochainNumero(c.type);
        const ref = db.collection('commandes').doc();
        const acompte = estDevis ? 0 : num(v(f, 'acompte'));
        batch.set(ref, Object.assign(donnees, { numero, type: c.type, statut: estDevis ? 'en attente' : 'reçue', paye: acompte, historique: [H(estDevis ? 'devis' : 'commandes', estDevis ? 'Devis créé' : 'Commande créée', { statut: estDevis ? 'en attente' : 'reçue', details: [{ champ: 'Montant', avant: '', apres: fcfa(total) }] })], createdAt: now(), createdBy: S.profil.nom }));
        if (acompte > 0) batch.set(db.collection('paiements').doc(), { commandeId: ref.id, numero, clientNom: nom, montant: acompte, mode: v(f, 'mode'), note: 'Acompte', date: TS.now(), par: S.profil.nom, createdAt: now() });
        ecrire(batch.commit()); fermer(); toast((estDevis ? 'Devis ' : 'Commande ') + numero + ' créé' + (estDevis ? '' : 'e'));
        setTimeout(() => detailCommande(ref.id), 250);
      };
    }
  });
}

/* Un dossier est « engagé » quand de l'argent, une facture, une remise ou un envoi au client existe déjà */
const dossierEngage = c => !!c && (num(c.paye) > 0 || !!c.factureId || c.statut === 'livrée' || (c.type === 'devis' && c.statut === 'envoyé') || (c.livraisons || []).length > 0);
function diffDossier(a, b) {
  const L = x => (x.lignes || []).map(l => fq(l.qte) + ' × ' + l.designation + ' = ' + fcfa(montantLigne(l))).join(' ; ');
  const champs = [['Client', a.clientNom, b.clientNom], ['Téléphone', a.clientTel || '', b.clientTel || ''], ['Prestations', L(a), L(b)], ['Remise', fcfa(num(a.remise)), fcfa(num(b.remise))], ['Total', fcfa(num(a.total)), fcfa(num(b.total))], ['Livraison prévue', a.dateLivraison || '', b.dateLivraison || ''], ['Responsable', a.responsable || '', b.responsable || ''], ['Notes', a.notes || '', b.notes || '']];
  return champs.filter(x => String(x[1]) !== String(x[2])).map(x => ({ champ: x[0], avant: String(x[1]).slice(0, 300), apres: String(x[2]).slice(0, 300) }));
}
/* Historique d'un dossier ou d'un module, rassemblé depuis les dossiers, les paiements et les remises */
function evenements(cmds, module) {
  const E = [];
  cmds.forEach(c => {
    (c.historique || []).forEach(h => E.push({ le: h.le, par: h.par, module: h.module || (c.type === 'devis' || /devis/i.test(h.statut || '') ? 'devis' : 'commandes'), ref: c.numero, client: c.clientNom, action: h.action || ('Statut : ' + (h.statut || '')), details: h.details || [], motif: h.motif || '', id: c.id }));
    (c.livraisons || []).forEach(x => E.push({ le: x.le, par: x.par, module: 'livraisons', ref: c.numero, client: c.clientNom, action: (x.partielle ? 'Remise partielle ' : 'Remise ') + (x.bl || ''), details: (x.lignes || []).map(y => ({ champ: y.designation, avant: '', apres: fq(y.qte) + ' remis' })).concat([{ champ: 'Reçu par', avant: '', apres: x.recuPar + (x.signature ? ' (signé)' : '') }]), motif: x.commentaire || '', id: c.id }));
    (c.preuvesAttente || []).forEach(w => E.push({ le: w.le, par: w.par, module: 'encaissements', ref: c.numero, client: c.clientNom, action: 'Paiement en attente de vérification', details: [{ champ: w.mode, avant: '', apres: fcfa(w.montant) + (w.reference ? ' · réf. ' + w.reference : '') }], motif: '', id: c.id }));
    (c.preuvesRejetees || []).forEach(w => E.push({ le: w.rejetLe, par: w.rejetPar, module: 'encaissements', ref: c.numero, client: c.clientNom, action: 'Paiement rejeté', details: [{ champ: w.mode, avant: fcfa(w.montant), apres: 'rejeté' }], motif: w.rejetMotif, id: c.id }));
  });
  const ids = new Set(cmds.map(c => c.id));
  S.data.paiements.filter(p => ids.has(p.commandeId)).forEach(p => {
    const d = toDate(p.date) || toDate(p.createdAt) || new Date();
    E.push({ le: d.toISOString(), par: p.par, module: 'encaissements', ref: p.numero, client: p.clientNom, action: num(p.montant) < 0 ? 'Annulation de paiement' : 'Paiement ' + (p.verifie ? 'vérifié' : 'reçu'), details: [{ champ: p.mode, avant: num(p.montant) < 0 ? fcfa(-num(p.montant)) : '', apres: num(p.montant) < 0 ? 'annulé' : fcfa(p.montant) + (p.reference ? ' · réf. ' + p.reference : '') }], motif: num(p.montant) < 0 ? String(p.note || '').replace(/^Annulation du paiement du [^·]*· /, '') : '', id: p.commandeId });
  });
  return E.filter(e => !module || e.module === module).sort((a, b) => String(b.le).localeCompare(String(a.le)));
}
const evtHtml = (e, avecRef) => '<div class="hi"><div class="hi-h"><b>' + esc(e.action) + '</b>' + badge(libModule(e.module), 'b-gris') + '</div><div class="muet">' + (e.le ? dhfmt(new Date(e.le)) : '') + ' · ' + esc(e.par || '') + (avecRef ? ' · <a href="#" data-hi-id="' + esc(e.id) + '">' + esc(e.ref) + '</a> · ' + esc(e.client || '') : '') + '</div>' +
  ((e.details || []).length ? '<div class="hi-d">' + e.details.map(d => '<div><span>' + esc(d.champ) + '</span>' + (d.avant !== '' ? '<s>' + esc(d.avant) + '</s> → ' : '') + '<b>' + esc(d.apres === '' ? '—' : d.apres) + '</b></div>').join('') + '</div>' : '') + (e.motif ? '<div class="hi-m">Motif : ' + esc(e.motif) + '</div>' : '') + '</div>';
function historiqueModule(module) {
  const cmds = S.data.commandes.filter(c => module === 'devis' ? (c.type === 'devis' || c.devisNumero) : c.type === 'commande');
  const tous = evenements(cmds, module);
  const rendu = q => { const l = tous.filter(e => !q || norm([e.ref, e.client, e.action, e.par, e.motif, (e.details || []).map(d => d.champ + ' ' + d.avant + ' ' + d.apres).join(' ')].join(' ')).indexOf(norm(q)) >= 0).slice(0, 150); return l.length ? l.map(e => evtHtml(e, true)).join('') : '<p class="muet">Aucune opération.</p>'; };
  modal({ titre: 'Historique · ' + libModule(module), large: true,
    corps: '<p class="muet" style="margin-top:0">Qui a fait quoi, quand, avec l\'ancienne et la nouvelle valeur.' + (estPDG() ? ' Le journal complet, que personne ne peut effacer, est dans votre Espace PDG.' : '') + '</p><label class="recherche" style="margin-bottom:10px">' + I('loupe') + '<input id="hi-q" type="search" placeholder="Client, numéro, action, personne…" aria-label="Rechercher"></label><div id="hi-l" class="hi-l">' + rendu('') + '</div>',
    pied: '<button class="btn btn-clair" data-ferme>Fermer</button>',
    ouvert: (el, fermer) => { const q = $('#hi-q', el); q.oninput = () => { $('#hi-l', el).innerHTML = rendu(q.value); }; el.addEventListener('click', e => { const a = e.target.closest('[data-hi-id]'); if (!a) return; e.preventDefault(); fermer(); setTimeout(() => detailCommande(a.dataset.hiId), 150); }); } });
}
function detailCommande(id) {
  const c = S.data.commandes.find(x => x.id === id);
  if (!c) return toast('Commande introuvable.', true);
  const devis = c.type === 'devis', argent = !estTerrain();
  const pays = S.data.paiements.filter(p => p.commandeId === id);
  const idx = ETAPES.indexOf(c.statut);
  const corps = '<div class="detail-grille"><div><span>Client</span><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<div class="muet">' + esc(c.clientTel) + '</div>' : '') + '</div>' +
    '<div><span>Statut</span>' + badge(devis ? 'Devis · ' + c.statut : c.statut, devis ? 'b-violet' : null) + ' ' + (argent ? etatPaiement(c) : '') + '</div>' +
    '<div><span>Créé le</span>' + dhfmt(toDate(c.createdAt)) + (c.createdBy ? ' <span class="muet" style="display:inline">par ' + esc(c.createdBy) + '</span>' : '') + '</div>' +
    '<div><span>' + (devis ? 'Valable jusqu\'au' : 'Livraison prévue') + '</span>' + ((devis ? validiteDe(c) : c.dateLivraison) ? dfmt(new Date((devis ? validiteDe(c) : c.dateLivraison) + 'T00:00')) : '—') + (c.priorite === 'urgente' ? ' ' + badge('Urgent', 'b-rouge') : '') + '</div>' +
    (devis && c.dateLivraison && c.dateValidite ? '<div><span>Livraison souhaitée</span>' + dfmt(new Date(c.dateLivraison + 'T00:00')) + '</div>' : '') +
    (!devis ? '<div><span>Responsable</span>' + esc(c.responsable || '—') + '</div>' : '') + (c.devisNumero ? '<div><span>Issu du devis</span>' + esc(c.devisNumero) + '</div>' : '') + '</div>' +
    (!devis && c.statut !== 'annulée' ? '<div class="champ" style="margin:0"><label>Avancement (appuyez sur une étape)</label></div><div class="etapes">' + ETAPES.map((e, i) => '<button class="etape' + (i < idx ? ' faite' : i === idx ? ' courante' : '') + '" data-etape="' + esc(e) + '">' + esc(e) + '</button>').join('') + '</div>' : '') +
    '<div class="tableau-wrap" style="border:1px solid var(--bord);border-radius:12px;margin-bottom:14px"><table class="tab"><thead><tr><th>Désignation</th><th class="num">Qté</th>' + (argent ? '<th class="num">P.U.</th><th class="num">Montant</th>' : '') + '</tr></thead><tbody>' +
    (c.lignes || []).map(l => '<tr><td>' + esc(l.designation) + '</td><td class="num">' + num(l.qte) + '</td>' + (argent ? '<td class="num">' + fcfa(l.pu) + '</td><td class="num">' + fcfa(num(l.qte) * num(l.pu)) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' +
    (!devis && c.statut !== 'annulée' && (c.lignes || []).filter(l => !LIGNE_HORS(l)).length ? '<div class="suivi-l"><div class="suivi-l-h"><b>Suivi par prestation</b><span class="muet">' + avancementL(c).faites + ' / ' + avancementL(c).n + ' terminée(s)</span></div>' +
      (c.lignes || []).map((l, i) => LIGNE_HORS(l) ? '' : (() => { const stL = statutL(l), fin = stL === 'livrée'; return '<div class="sl"><div class="sl-h"><b>' + esc(l.designation) + '</b>' + badge(stL === 'livrée' ? 'livrée' + (num(l.livre) < num(l.qte) ? '' : '') : stL, BADGE_L[stL]) + '</div>' + (l.carac ? '<div class="muet">' + esc(l.carac) + '</div>' : '') + (num(l.livre) > 0 && !fin ? '<div class="muet">' + fq(l.livre) + ' / ' + fq(l.qte) + ' déjà remis</div>' : '') +
        (!fin && c.statut !== 'livrée' ? '<div class="sl-ch">' + STATUTS_L.map(x => '<button type="button" class="' + (x === stL ? 'on' : '') + '" data-lst="' + i + '" data-st="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' : '') + (l.statutPar ? '<div class="muet sl-p">' + esc(l.statutPar) + ' · ' + dhfmt(new Date(l.statutLe)) + '</div>' : '') + '</div>'; })()).join('') + '</div>' : '') +
    (argent ? '<div class="totaux">' + (num(c.remise) ? '<div>Remise : −' + fcfa(c.remise) + '</div>' : '') + '<div class="grand">Total : ' + fcfa(c.total) + '</div>' + (num(c.avoirs) ? '<div>Avoirs : −' + fcfa(c.avoirs) + '</div>' : '') + (c.factureNumero ? '<div class="muet">Facture ' + esc(c.factureNumero) + '</div>' : '') +
      (!devis ? '<div>Payé : <b style="color:var(--vert)">' + fcfa(c.paye) + '</b> · Reste : <b style="color:' + (reste(c) ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(reste(c)) + '</b></div>' : '') + '</div>' : '') +
    (texteTech(c) ? '<div class="info" style="background:var(--pale2);color:var(--texte)"><b>Fiche technique :</b> ' + esc(texteTech(c)) + '</div>' : '') +
    ((c.lignes || []).some(l => l.carac) ? '<div class="info" style="background:var(--pale2);color:var(--texte)"><b>Caractéristiques :</b> ' + (c.lignes || []).filter(l => l.carac).map(l => esc(l.designation) + ' : ' + esc(l.carac)).join(' · ') + '</div>' : '') +
    ((c.fichiers || []).length ? '<div class="champ" style="margin:0 0 6px"><label>Documents du dossier</label></div><div class="pjs" style="margin-bottom:12px">' + fichiersHtml(c.fichiers) + '</div>' : '') +
    (c.notes ? '<div class="info" style="background:var(--pale2);color:var(--texte)"><b>Notes :</b> ' + esc(c.notes) + '</div>' : '') +
    ((c.livraisons || []).length ? '<div class="info" style="background:var(--pale2);color:var(--texte)"><b>Remises :</b>' + c.livraisons.map(x => '<div>' + esc(x.bl || '') + ' · ' + dhfmt(new Date(x.le)) + ' · ' + x.lignes.map(y => fq(y.qte) + ' ' + esc(y.designation)).join(', ') + ' · reçu par ' + esc(x.recuPar) + (x.signature ? ' · signé' : '') + '</div>').join('') + '</div>' : '') +
    '<details class="cpt-sec hi-dos"><summary><b>Historique du dossier</b><span>' + evenements([c]).length + ' opération(s)</span></summary><div class="cpt-sec-c hi-l">' + (evenements([c]).map(e => evtHtml(e, false)).join('') || '<p class="muet">Aucune opération.</p>') + '</div></details>' +
    (!devis && argent ? '<h3 style="font-size:15px;margin:6px 0 8px">Paiements</h3>' + (pays.length ? pays.map(p => '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #F0EDE8"><div><b>' + fcfa(p.montant) + '</b> <span class="muet">· ' + esc(p.mode) + (p.note ? ' · ' + esc(p.note) : '') + (p.reference ? ' · réf. ' + esc(p.reference) : '') + (p.annule ? ' · <b style="color:var(--rouge)">annulé</b>' : '') + '</span><div class="muet">' + dhfmt(toDate(p.date)) + ' · ' + esc(p.par || '') + (p.preuve && p.preuve.id ? ' · <a href="' + lienDoc(p.preuve) + '" target="_blank" rel="noopener">preuve</a>' : '') + '</div></div><div style="display:flex;gap:4px">' + (num(p.montant) > 0 ? '<button class="btn-icone" data-recu="' + p.id + '" aria-label="Imprimer le reçu" title="Reçu">' + I('imprimer') + '</button>' : '') + (estAdmin() && num(p.montant) > 0 && !p.annule ? '<button class="btn-icone" data-annul-pay="' + p.id + '" aria-label="Annuler ce paiement" title="Annuler (avec motif)">' + I('x') + '</button>' : '') + '</div></div>').join('') : '<p class="muet" style="margin:0 0 10px">Aucun paiement enregistré.</p>') +
      ((c.preuvesAttente || []).length ? '<div class="info" style="margin-top:10px"><b>En attente de vérification :</b>' + c.preuvesAttente.map(w => '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-top:6px"><span>' + fcfa(w.montant) + ' · ' + esc(w.mode) + (w.reference ? ' · réf. ' + esc(w.reference) : '') + '</span><span style="display:flex;gap:4px"><button class="btn btn-clair btn-petit" data-rej-w="' + esc(w.id) + '">Rejeter</button><button class="btn btn-vert btn-petit" data-conf-w="' + esc(w.id) + '">Confirmer</button></span></div>').join('') + '</div>' : '') : '');
  const pied = [];
  if (estAdmin() || (role() === 'caissier' && c.statut !== 'livrée' && !c.factureId)) pied.push('<button class="btn btn-clair btn-petit" data-a="modifier">' + I('modifier') + 'Modifier</button>');
  if (!devis && c.statut !== 'annulée') pied.push('<button class="btn btn-clair btn-petit" data-a="atelier">' + I('commandes') + 'Fiche atelier</button>');
  if (argent) pied.push('<button class="btn btn-clair btn-petit" data-a="imprimer">' + I('imprimer') + (devis ? 'Imprimer le devis' : c.factureId ? 'Facture ' + esc(c.factureNumero || '') : 'Émettre la facture') + '</button>');
  if (!devis && argent && c.factureId) pied.push('<button class="btn btn-clair btn-petit" data-a="avoir">Avoir</button>');
  if (!devis && (argent || role() === 'livreur') && enCours(c) && lignesLiv(c).some(x => resteLivrer(x.l) > 0)) pied.push('<button class="btn ' + (c.statut === 'prête' || estPartielle(c) ? 'btn-orange' : 'btn-clair') + ' btn-petit" data-a="livrer">' + I('livraison') + (c.statut === 'prête' || estPartielle(c) ? 'Remettre au client' : 'Remise partielle') + '</button>');
  if (c.clientTel) pied.push('<button class="btn btn-vert btn-petit" data-a="wa">' + I('message') + 'WhatsApp</button>');
  if (devis && argent && peut('comptoir')) pied.push('<button class="btn btn-clair btn-petit" data-a="dupliquer">' + I('rapports') + 'Dupliquer</button>');
  if (devis && argent && (c.statut || 'en attente') === 'en attente') pied.push('<button class="btn btn-clair btn-petit" data-a="envoye">Marquer envoyé</button>');
  if (devis && argent) pied.push('<button class="btn btn-clair btn-petit" data-a="archiver">' + (c.archive ? 'Désarchiver' : 'Archiver') + '</button>');
  if (devis && argent && c.statut !== 'refusé') pied.push('<button class="btn btn-clair btn-petit" data-a="refuser">Refusé</button><button class="btn btn-orange btn-petit" data-a="convertir">' + I('ok') + 'Accepté → Commande</button>');
  if (!devis && argent && c.statut !== 'annulée' && reste(c) > 0 && role() !== 'associe') pied.push('<button class="btn btn-orange btn-petit" data-a="encaisser">' + I('argent') + 'Encaisser</button>');
  if (!devis && estAdmin() && c.statut !== 'annulée' && c.statut !== 'livrée') pied.push('<button class="btn btn-danger btn-petit" data-a="annuler">Annuler la commande</button>');
  if (estAdmin() && !pays.length) pied.push('<button class="btn btn-danger btn-petit" data-a="supprimer">' + I('supprimer') + 'Supprimer</button>');
  modal({
    titre: (devis ? 'Devis ' : 'Commande ') + c.numero, large: true, corps, pied: pied.join(''),
    ouvert: (el, fermer) => {
      el.addEventListener('click', async e => {
        const lst = e.target.closest('[data-lst]');
        if (lst) { const i = +lst.dataset.lst, st = lst.dataset.st; if (statutL(c.lignes[i]) === st) return; fermer(); majStatutLigne(c, i, st); setTimeout(() => detailCommande(id), 450); return; }
        const et = e.target.closest('[data-etape]');
        if (et) {
          const s = et.dataset.etape; if (s === c.statut) return;
          if (c.accordPlancher === 'attente' || c.accordPlancher === 'refuse') return toast('Commande bloquée : accord sur le prix nécessaire.', true);
          if (s === 'livrée' && !estTerrain()) { fermer(); formLivraison(c); return; }
          fermer(); setTimeout(() => detailCommande(id), 200); passerEtape(c, s);
          return;
        }
        const r = e.target.closest('[data-recu]'); if (r) { const p = pays.find(x => x.id === r.dataset.recu); if (p) imprimer('recu', c, p); return; }
        const ap = e.target.closest('[data-annul-pay]');
        if (ap) { const p = pays.find(x => x.id === ap.dataset.annulPay); if (p) { fermer(); annulerPaiement(c, p); } return; }
        const cw = e.target.closest('[data-conf-w]'), rw = e.target.closest('[data-rej-w]');
        if (cw || rw) { const w = (c.preuvesAttente || []).find(x => x.id === (cw || rw).dataset[cw ? 'confW' : 'rejW']); if (w) { fermer(); if (cw) confirmerAttente(c, w); else rejeterAttente(c, w); } return; }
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
        else if (act === 'dupliquer') { if (S.cpt && S.cpt.lignes.length && !await confirmer('Remplacer le panier en cours par une copie de ' + c.numero + ' ?', 'Remplacer')) return; fermer(); cptDepuis(c); S.cptVise = 'devis'; location.hash = '#/comptoir'; toast('Copie de ' + c.numero + ' au prix du jour : vérifiez puis enregistrez'); }
        else if (act === 'envoye') { ecrire(db.collection('commandes').doc(id).update({ statut: 'envoyé', envoyeLe: new Date().toISOString(), updatedAt: now(), historique: FV.arrayUnion(H('devis', 'Marqué envoyé', { details: [{ champ: 'Statut', avant: c.statut || 'en attente', apres: 'envoyé' }] })) })); tracer('devis', 'Devis envoyé', c.numero); fermer(); toast('Devis marqué envoyé'); }
        else if (act === 'archiver') { ecrire(db.collection('commandes').doc(id).update({ archive: !c.archive, updatedAt: now(), historique: FV.arrayUnion(H('devis', c.archive ? 'Désarchivé' : 'Archivé')) })); tracer('devis', c.archive ? 'Désarchivage' : 'Archivage', c.numero); fermer(); toast(c.archive ? 'Devis désarchivé' : 'Devis archivé'); }
        else if (act === 'refuser') { ecrire(db.collection('commandes').doc(id).update({ statut: 'refusé', updatedAt: now(), historique: FV.arrayUnion(H('devis', 'Refusé par le client', { details: [{ champ: 'Statut', avant: c.statut || 'en attente', apres: 'refusé' }] })) })); tracer('devis', 'Devis refusé', c.numero); fermer(); toast('Devis marqué refusé'); }
        else if (act === 'convertir') {
          if (!await confirmer('Transformer ce devis en commande ? Il recevra un numéro de commande et partira en production.', 'Transformer')) return;
          const n = await prochainNumero('commande');
          ecrire(db.collection('commandes').doc(id).update({ type: 'commande', devisNumero: c.numero, numero: n, statut: 'reçue', paye: num(c.paye), updatedAt: now(), historique: FV.arrayUnion(H('devis', 'Accepté → commande ' + n, { statut: 'reçue', details: [{ champ: 'Numéro', avant: c.numero, apres: n }] })) }));
          tracer('devis', 'Devis accepté et transformé', c.numero, [{ champ: 'Numéro', avant: c.numero, apres: n }]);
          fermer(); toast('Commande ' + n + ' créée'); setTimeout(() => detailCommande(id), 300);
        } else if (act === 'annuler') {
          fermer(); demanderMotif('Annuler la commande ' + c.numero + ' (elle restera visible dans « Annulées »)', 'Ex. : le client a renoncé…', motif => { ecrire(db.collection('commandes').doc(id).update({ statut: 'annulée', updatedAt: now(), historique: FV.arrayUnion(H('commandes', 'Commande annulée', { statut: 'annulée', details: [{ champ: 'Statut', avant: c.statut || '', apres: 'annulée' }], motif })) })); tracer('commandes', 'Annulation de la commande', c.numero, [{ champ: 'Statut', avant: c.statut || '', apres: 'annulée' }], motif); toast('Commande annulée'); });
        } else if (act === 'supprimer') {
          supprimer({ libelle: (devis ? 'le devis ' : 'la commande ') + c.numero + (pays.length ? ' et ses ' + pays.length + ' paiement(s)' : ''), items: [{ col: 'commandes', id }].concat(pays.map(p => ({ col: 'paiements', id: p.id }))) }, fermer);
        }
      });
    }
  });
}

/* ============ Encaissement : 3 gestes, preuve de paiement, paiements protégés ============ */
const refNorm = r => String(r || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/* Une référence de transaction ne sert qu'une fois (paiements validés ou en attente de vérification) */
function refUtilisee(r) {
  const n = refNorm(r); if (n.length < 5) return null;
  const p = S.data.paiements.find(x => !x.annule && num(x.montant) > 0 && refNorm(x.reference) === n); if (p) return p.numero + ' · ' + fcfa(p.montant);
  for (const c of S.data.commandes) { const w = (c.preuvesAttente || []).find(x => refNorm(x.reference) === n); if (w) return c.numero + ' · en attente de vérification'; }
  return null;
}
/* Lecture d'une capture d'écran (outil libre Tesseract, chargé seulement quand on en a besoin) */
let chargementOcr = null;
function chargerOcr() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!chargementOcr) chargementOcr = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; sc.onload = () => ok(window.Tesseract); sc.onerror = () => { chargementOcr = null; ko(new Error('Lecture automatique indisponible (connexion ?)')); }; document.head.appendChild(sc); });
  return chargementOcr;
}
async function lireCapture(file) { const T = await chargerOcr(); const r = await T.recognize(file, 'fra'); return (r && r.data && r.data.text) || ''; }
/* Comprendre un reçu Wave / Orange Money / MTN / Moov (capture lue ou SMS collé) */
function lirePreuve(t) {
  const txt = String(t || ''), bas = norm(txt), o = { montant: 0, reference: '', mode: '', date: '' };
  if (/wave/.test(bas)) o.mode = 'Wave'; else if (/orange|\bom\b/.test(bas)) o.mode = 'Orange Money'; else if (/mtn|momo/.test(bas)) o.mode = 'MTN MoMo'; else if (/moov|flooz/.test(bas)) o.mode = 'Moov Money';
  const montants = []; const reM = /(\d{1,3}(?:[ .,\u00a0\u202f]\d{3})+|\d{3,9})\s*(?:f\s?cfa|fcfa|xof|cfa|f)\b/gi; let m;
  while ((m = reM.exec(txt))) { const v = parseInt(m[1].replace(/\D/g, ''), 10); if (v >= 50 && v <= 50000000) montants.push({ v, i: m.index }); }
  const cle = /montant|vous avez (envoye|paye|transfere)|paiement de|transfert de|depot de|amount|envoye/;
  const prio = montants.find(x => cle.test(norm(txt.slice(Math.max(0, x.i - 45), x.i)))) ;
  const frais = /frais|fee|solde|balance/;
  const hors = montants.filter(x => !frais.test(norm(txt.slice(Math.max(0, x.i - 25), x.i))));
  o.montant = prio ? prio.v : (hors.length ? Math.max(...hors.map(x => x.v)) : (montants[0] ? montants[0].v : 0));
  const reR = /(?:id(?:\s+de)?\s+(?:transaction|trans\.?)|transaction\s*id|ref(?:erence)?\.?(?:\s+de\s+transaction)?|trans(?:action)?\.?\s*(?:n[o°]|num(?:ero)?)?|n[o°]\s*transaction|txn)\s*[:#n°o]*\s*([A-Z0-9][A-Z0-9._\-]{5,40})/i;
  const r1 = reR.exec(txt); if (r1) o.reference = r1[1].replace(/[.\-]+$/, '');
  else { const r2 = /\b([A-Z]{1,4}[0-9]{2}[A-Z0-9._\-]{6,30})\b/.exec(txt); if (r2 && /\d{4}/.test(r2[1])) o.reference = r2[1]; }
  const d = /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})(?:[^\d]{1,4}(\d{1,2})[:hH](\d{2}))?/.exec(txt);
  if (d) { const an = d[3].length === 2 ? '20' + d[3] : d[3]; o.date = an + '-' + String(d[2]).padStart(2, '0') + '-' + String(d[1]).padStart(2, '0') + (d[4] ? ' ' + String(d[4]).padStart(2, '0') + ':' + d[5] : ''); }
  return o;
}
function formPaiement(c, partage) {
  const r = reste(c), st = { montant: r, mode: 'Espèces', preuve: null, envoi: null, lu: null, refDouble: null };
  const modesHtml = () => MODES.map(m => { const pm = PASTILLE_MODE[m] || ['?', '#999', '#fff']; return '<button type="button" class="mo' + (st.mode === m ? ' on' : '') + '" data-mode="' + esc(m) + '"><i style="background:' + pm[1] + ';color:' + pm[2] + '">' + pm[0] + '</i>' + esc(m.replace(' Money', '').replace('MTN MoMo', 'MTN')) + '</button>'; }).join('');
  modal({
    titre: 'Encaisser · ' + c.numero,
    corps: '<div class="enc-cli"><div><b>' + esc(c.clientNom) + '</b><div class="muet">Total ' + fcfa(c.total) + ' · déjà payé ' + fcfa(c.paye) + '</div></div>' + badge('Reste ' + fcfa(r), r ? 'b-rouge' : 'b-vert') + '</div><form id="f-pay">' +
      '<div class="enc-mt"><label for="pay-m">Montant reçu</label><input id="pay-m" name="montant" inputmode="numeric" value="' + r + '" required><span>F CFA</span></div>' +
      '<div class="enc-qk"><button type="button" class="on" data-qk="solde">Solde</button><button type="button" data-qk="moitie">Moitié</button><button type="button" data-qk="autre">Autre montant</button></div>' +
      '<div class="enc-modes" id="pay-modes">' + modesHtml() + '</div><input type="hidden" name="mode" value="Espèces">' +
      '<div class="ligne-champs">' + champ('Référence de la transaction', input('reference', '', 'placeholder="Ex. : T2512191528QX7" autocomplete="off"')) + champ('Observation (facultatif)', input('note', '', 'placeholder="Ex. : solde, payé par son fils…"')) + '</div>' +
      '<div id="pay-ref-err"></div>' +
      '<div class="enc-preuve"><div class="enc-pv-t"><b>Preuve de paiement</b><span class="muet">capture Wave / Orange, ou SMS de l\'opérateur</span></div><div class="actions"><button type="button" class="btn btn-clair btn-petit" id="pay-cap">' + I('image') + 'Joindre la capture</button><button type="button" class="btn btn-clair btn-petit" id="pay-sms">' + I('message') + 'Coller un SMS</button></div><div id="pay-sms-z" hidden><textarea id="pay-sms-t" placeholder="Collez ici le SMS de confirmation…"></textarea><button type="button" class="btn btn-clair btn-petit" id="pay-sms-ok">Lire le SMS</button></div><div id="pay-lu"></div></div>' +
      '<label class="check enc-verif" id="pay-verif" hidden><input type="checkbox" name="verifie"> J\'ai vu l\'argent arriver sur le compte de l\'entreprise</label>' +
      '<p class="muet enc-agent">Encaissé par <b>' + esc(S.profil.nom) + '</b> · ' + dhfmt(new Date()) + '</p></form>' +
      (lienWave() ? '<button type="button" class="wave-bande" id="b-wave">' + I('qr') + '<span><b>Faire payer par Wave</b><small>Afficher le QR code Wave Business au client</small></span>' + I('chevron') + '</button>' : '') +
      '<p class="muet enc-lock">' + I('bouclier') + ' Un paiement validé ne s\'efface plus : il s\'annule avec un motif, visible dans l\'historique.</p>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-pay">' + I('ok') + 'Valider et faire le reçu</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-pay', el), mi = $('#pay-m', el), bp = $('#b-pay', el);
      const mm = () => MODES_MM.indexOf(st.mode) >= 0;
      const maj = () => {
        const ver = $('#pay-verif', el), besoin = mm() || !!st.preuve; ver.hidden = !besoin;
        const coche = f.querySelector('[name=verifie]').checked;
        st.refDouble = refUtilisee(v(f, 'reference'));
        $('#pay-ref-err', el).innerHTML = st.refDouble ? '<div class="erreur">Cette référence a déjà servi (' + esc(st.refDouble) + '). Une même preuve ne peut pas payer deux fois.</div>' : '';
        bp.innerHTML = besoin && !coche ? I('horloge') + 'Mettre en attente de vérification' : I('ok') + 'Valider et faire le reçu';
        bp.disabled = !!st.refDouble;
      };
      const choisirMode = m => { st.mode = m; f.querySelector('[name=mode]').value = m; $('#pay-modes', el).innerHTML = modesHtml(); maj(); };
      $('#pay-modes', el).addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) choisirMode(b.dataset.mode); });
      el.querySelector('.enc-qk').addEventListener('click', e => {
        const b = e.target.closest('[data-qk]'); if (!b) return; $$('.enc-qk button', el).forEach(x => x.classList.toggle('on', x === b));
        if (b.dataset.qk === 'solde') mi.value = r; else if (b.dataset.qk === 'moitie') mi.value = Math.round(r / 2); else { mi.value = ''; mi.focus(); }
      });
      f.querySelector('[name=reference]').oninput = maj; f.querySelector('[name=verifie]').onchange = maj;
      const appliquer = (o, source) => {
        st.lu = o; const L = [];
        if (o.montant) { mi.value = o.montant; L.push(['Montant lu', fcfa(o.montant), o.montant === r ? ['= reste dû', 'b-vert'] : o.montant < r ? ['acompte', 'b-orange'] : ['dépasse le reste', 'b-rouge']]); $$('.enc-qk button', el).forEach(x => x.classList.toggle('on', x.dataset.qk === 'autre')); }
        if (o.reference) { f.querySelector('[name=reference]').value = o.reference; L.push(['Référence', o.reference, refUtilisee(o.reference) ? ['déjà utilisée', 'b-rouge'] : ['jamais utilisée', 'b-vert']]); }
        if (o.date) L.push(['Date', o.date, null]);
        if (o.mode) { choisirMode(o.mode); L.push(['Opérateur', o.mode, null]); }
        $('#pay-lu', el).innerHTML = '<div class="enc-lu"><div class="enc-lu-h"><b>' + esc(source) + '</b>' + badge(L.length + ' info(s) trouvée(s)', L.length ? 'b-vert' : 'b-orange') + '</div>' + (L.length ? L.map(x => '<div class="enc-lu-l"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b>' + (x[2] ? badge(x[2][0], x[2][1]) : '') + '</div>').join('') : '<p class="muet" style="margin:0">Rien de lisible : saisissez le montant et la référence à la main. La preuve reste jointe.</p>') + '<p class="muet" style="margin:6px 0 0">Vérifiez chaque information avant de valider.</p></div>';
        maj();
      };
      const traiterImage = async file => {
        st.preuve = { nom: file.name || 'capture.jpg', type: file.type || 'image/jpeg' }; maj();
        $('#pay-lu', el).innerHTML = '<div class="enc-lu"><b>Lecture de la capture…</b><p class="muet" style="margin:4px 0 0">Quelques secondes (la première fois, l\'outil de lecture se télécharge).</p></div>';
        if (lienSur(acc().relaisUrl)) st.envoi = envoyerDocDrive(file, 'Preuve ' + c.numero + ' ' + c.clientNom).then(id => { st.preuve.id = id; return id; }).catch(e => { toast('Capture non rangée dans le Drive : ' + e.message, true); return null; });
        try { appliquer(lirePreuve(await lireCapture(file)), 'Capture lue'); } catch (e) { appliquer({ montant: 0, reference: '', mode: '', date: '' }, 'Capture jointe (lecture impossible)'); toast(e.message, true); }
      };
      $('#pay-cap', el).onclick = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = () => { if (inp.files && inp.files[0]) traiterImage(inp.files[0]); }; inp.click(); };
      $('#pay-sms', el).onclick = () => { const z = $('#pay-sms-z', el); z.hidden = !z.hidden; if (!z.hidden) $('#pay-sms-t', el).focus(); };
      $('#pay-sms-ok', el).onclick = () => { const t = $('#pay-sms-t', el).value; if (!t.trim()) return toast('Collez d\'abord le SMS.', true); st.preuve = st.preuve || { nom: 'SMS', type: 'text/plain' }; st.preuve.texte = t.slice(0, 1200); appliquer(lirePreuve(t), 'SMS lu'); };
      const bw = $('#b-wave', el); if (bw) bw.onclick = () => { choisirMode('Wave'); ouvrirWave(num(mi.value), c.numero + ' · ' + c.clientNom); };
      if (partage) { if (partage.file) traiterImage(partage.file); if (partage.text && partage.text.trim()) { $('#pay-sms-z', el).hidden = false; $('#pay-sms-t', el).value = partage.text; if (!partage.file) $('#pay-sms-ok', el).click(); } }
      maj();
      bp.onclick = async () => {
        const m = num(mi.value), ref = v(f, 'reference').trim();
        if (m <= 0) return toast('Montant invalide.', true);
        if (refUtilisee(ref)) return toast('Cette référence a déjà servi.', true);
        if (m > r && !await confirmer('Le montant (' + fcfa(m) + ') dépasse le reste à payer (' + fcfa(r) + '). Continuer quand même ?')) return;
        bp.disabled = true;
        if (st.envoi) await st.envoi;
        const preuve = st.preuve ? Object.assign({}, st.preuve) : null;
        const besoin = mm() || !!preuve, coche = f.querySelector('[name=verifie]').checked;
        const note = v(f, 'note') || (m >= r ? 'Solde' : 'Acompte');
        if (besoin && !coche) {
          const w = { id: 'w' + Date.now().toString(36), montant: m, mode: st.mode, reference: ref, note, preuve, le: new Date().toISOString(), par: S.profil.nom };
          ecrire(db.collection('commandes').doc(c.id).update({ preuvesAttente: FV.arrayUnion(w), updatedAt: now() }));
          fermer(); toast('Paiement de ' + fcfa(m) + ' en attente de vérification : il ne compte pas encore dans la caisse');
          return;
        }
        const b = db.batch(), pref = db.collection('paiements').doc();
        const p = { commandeId: c.id, numero: c.numero, clientNom: c.clientNom, montant: m, mode: st.mode, note, reference: ref, preuve, verifie: besoin ? true : null, date: TS.now(), par: S.profil.nom, createdAt: now() };
        b.set(pref, p); b.update(db.collection('commandes').doc(c.id), { paye: FV.increment(m), updatedAt: now() });
        ecrire(b.commit()); fermer(); toast('Paiement de ' + fcfa(m) + ' enregistré');
        tracer('encaissements', 'Paiement' + (preuve ? ' avec preuve vérifiée' : ''), c.numero, [{ champ: 'Payé', avant: fcfa(num(c.paye)), apres: fcfa(num(c.paye) + m) }, { champ: 'Mode', avant: '', apres: st.mode + (ref ? ' · réf. ' + ref : '') }]);
        if (await confirmer('Imprimer le reçu de paiement ?', 'Imprimer le reçu')) imprimer('recu', Object.assign({}, c, { paye: num(c.paye) + m }), Object.assign({ id: pref.id }, p, { date: new Date() }));
      };
    }
  });
}
/* Paiement en attente : la caisse confirme après avoir vu l'argent, ou le rejette avec un motif */
async function confirmerAttente(c, w) {
  if (refNorm(w.reference).length >= 5 && S.data.paiements.some(p => !p.annule && num(p.montant) > 0 && refNorm(p.reference) === refNorm(w.reference))) return toast('Cette référence a déjà servi pour un paiement validé.', true);
  if (!await confirmer('Confirmer le paiement de ' + fcfa(w.montant) + ' (' + w.mode + ') sur ' + c.numero + ' ? Confirmez seulement si l\'argent est bien arrivé sur le compte de l\'entreprise.', 'L\'argent est arrivé')) return;
  const b = db.batch(), pref = db.collection('paiements').doc();
  b.set(pref, { commandeId: c.id, numero: c.numero, clientNom: c.clientNom, montant: num(w.montant), mode: w.mode, note: w.note || 'Paiement', reference: w.reference || '', preuve: w.preuve || null, verifie: true, saisiPar: w.par || '', date: TS.now(), par: S.profil.nom, createdAt: now() });
  b.update(db.collection('commandes').doc(c.id), { paye: FV.increment(num(w.montant)), preuvesAttente: (c.preuvesAttente || []).filter(x => x.id !== w.id), updatedAt: now() });
  ecrire(b.commit()); toast('Paiement confirmé et compté dans la caisse');
  tracer('encaissements', 'Paiement en attente confirmé', c.numero, [{ champ: 'Payé', avant: fcfa(num(c.paye)), apres: fcfa(num(c.paye) + num(w.montant)) }, { champ: 'Mode', avant: '', apres: w.mode + (w.reference ? ' · réf. ' + w.reference : '') + ' (saisi par ' + (w.par || '') + ')' }]);
}
function rejeterAttente(c, w) {
  demanderMotif('Rejeter le paiement de ' + fcfa(w.montant) + ' sur ' + c.numero, 'Ex. : argent jamais arrivé, capture douteuse…', motif => {
    ecrire(db.collection('commandes').doc(c.id).update({ preuvesAttente: (c.preuvesAttente || []).filter(x => x.id !== w.id), preuvesRejetees: FV.arrayUnion(Object.assign({}, w, { rejetMotif: motif, rejetPar: S.profil.nom, rejetLe: new Date().toISOString() })), updatedAt: now() }));
    toast('Paiement rejeté'); tracer('encaissements', 'Paiement rejeté', c.numero, [{ champ: w.mode, avant: fcfa(w.montant), apres: 'rejeté' }], motif);
  });
}
function demanderMotif(titre, aide, suite) {
  modal({ titre, corps: '<form id="f-motif">' + champ('Motif (obligatoire, visible dans l\'historique)', input('motif', '', 'required placeholder="' + esc(aide) + '"')) + '</form>', pied: '<button class="btn btn-clair" data-ferme>Retour</button><button class="btn btn-danger" id="b-motif">Confirmer</button>',
    ouvert: (el, fermer) => { $('#b-motif', el).onclick = () => { const mo = v($('#f-motif', el), 'motif').trim(); if (mo.length < 4) return toast('Indiquez un motif clair.', true); fermer(); suite(mo); }; } });
}
/* Annuler un paiement validé : une écriture inverse, jamais un effacement */
function annulerPaiement(c, p) {
  demanderMotif('Annuler le paiement de ' + fcfa(p.montant) + ' sur ' + c.numero, 'Ex. : erreur de saisie, chèque sans provision…', motif => {
    const b = db.batch(), inv = db.collection('paiements').doc(), m = num(p.montant);
    b.set(inv, { commandeId: c.id, numero: c.numero, clientNom: c.clientNom, montant: -m, mode: p.mode, note: 'Annulation du paiement du ' + dcourt(toDate(p.date)) + ' · ' + motif, annuleDe: p.id, date: TS.now(), par: S.profil.nom, createdAt: now() });
    b.update(db.collection('paiements').doc(p.id), { annule: true, annuleMotif: motif, annulePar: S.profil.nom, annuleLe: new Date().toISOString() });
    b.update(db.collection('commandes').doc(c.id), { paye: FV.increment(-m), updatedAt: now() });
    ecrire(b.commit()); toast('Paiement annulé (écriture inverse enregistrée)');
    tracer('encaissements', 'Annulation d\'un paiement', c.numero, [{ champ: 'Paiement du ' + dcourt(toDate(p.date)), avant: fcfa(m) + ' ' + p.mode, apres: 'annulé' }, { champ: 'Payé', avant: fcfa(num(c.paye)), apres: fcfa(num(c.paye) - m) }], motif);
  });
}
/* Choisir la commande à encaisser (les non soldées d'abord ; avec une preuve, celles du même montant en tête) */
function choisirCommandePaiement(partage, montantLu) {
  const base = S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée' && reste(c) > 0);
  const tri = l => l.sort((a, b) => (montantLu ? (reste(a) === montantLu ? 0 : 1) - (reste(b) === montantLu ? 0 : 1) : 0) || (toDate(a.createdAt) || 0) - (toDate(b.createdAt) || 0));
  const liste = q => tri(base.filter(c => !q || norm([c.numero, c.clientNom, c.clientTel].join(' ')).indexOf(norm(q)) >= 0)).slice(0, 50).map(c => '<button class="item" data-cp="' + c.id + '"><div class="haut"><div><div class="titre">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></div><div style="text-align:right"><div class="fort num" style="color:var(--rouge)">' + fcfa(reste(c)) + '</div>' + (montantLu && reste(c) === montantLu ? badge('montant identique', 'b-vert') : '<div class="muet">reste</div>') + '</div></div></button>').join('') || '<p class="muet">Aucune commande non soldée.</p>';
  modal({ titre: partage ? 'Preuve reçue : quelle commande ?' : 'Nouvel encaissement', corps: (montantLu ? '<div class="info">Montant lu sur la preuve : <b>' + fcfa(montantLu) + '</b></div>' : '') + '<label class="recherche" style="margin-bottom:10px">' + I('loupe') + '<input id="cp-q" type="search" placeholder="Client, numéro, téléphone…" aria-label="Rechercher"></label><div class="liste-rep" id="cp-l">' + liste('') + '</div>', pied: '<button class="btn btn-clair" data-ferme>Fermer</button>',
    ouvert: (el, fermer) => { const q = $('#cp-q', el); q.oninput = () => { $('#cp-l', el).innerHTML = liste(q.value); }; el.addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (!b) return; const c = S.data.commandes.find(x => x.id === b.dataset.cp); if (!c) return; fermer(); setTimeout(() => formPaiement(c, partage), 150); }); } });
}
/* Capture partagée depuis WhatsApp vers l'application (Android) */
async function traiterPartage() {
  try {
    if (!('caches' in window) || !await caches.has('dg-partage')) return;
    const ca = await caches.open('dg-partage'), rf = await ca.match('./partage-fichier'), rt = await ca.match('./partage-texte');
    let file = null; if (rf) { const bl = await rf.blob(); if (bl.size) file = new File([bl], decodeURIComponent(rf.headers.get('X-Nom') || 'capture.jpg'), { type: bl.type || 'image/jpeg' }); }
    const text = rt ? await rt.text() : ''; await caches.delete('dg-partage');
    if (location.search.indexOf('partage') >= 0) history.replaceState(null, '', location.pathname + '#/encaissements');
    if (!file && !text.trim()) return;
    const lu = text.trim() ? lirePreuve(text) : null;
    toast('Preuve reçue : choisissez la commande');
    choisirCommandePaiement({ file, text }, lu && lu.montant ? lu.montant : 0);
  } catch (e) { console.warn('partage', e); }
}

/* ----- Page Encaissements ----- */
const ONGLETS_ENC = [['vue', 'Vue générale'], ['jour', 'Aujourd\'hui'], ['nonsoldees', 'Non soldées'], ['averifier', 'À vérifier'], ['tous', 'Tous les paiements']];
const ligneP = p => { const neg = num(p.montant) < 0, pm = PASTILLE_MODE[p.mode] || ['?', '#999', '#fff']; return '<div class="enc-p' + (p.annule ? ' annule' : '') + (neg ? ' neg' : '') + '" data-act="voir-commande" data-id="' + esc(p.commandeId) + '"><i class="pst" style="background:' + pm[1] + ';color:' + pm[2] + '">' + pm[0] + '</i><div class="enc-p-t"><b>' + esc(p.clientNom || '') + '</b><div class="muet">' + esc(p.numero || '') + ' · ' + esc(p.mode) + (p.reference ? ' · réf. ' + esc(p.reference) : '') + (p.preuve ? ' · preuve jointe' : '') + '</div><div class="muet">' + dhfmt(toDate(p.date)) + ' · ' + esc(p.par || '') + (p.annule ? ' · <b style="color:var(--rouge)">annulé : ' + esc(p.annuleMotif || '') + '</b>' : '') + (neg ? ' · ' + esc(p.note || 'annulation') : '') + '</div></div><b class="num" style="color:' + (neg ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(p.montant) + '</b></div>'; };
PAGES.encaissements = function () {
  const ong = S.f.encOng || 'vue', auj = debutJour(new Date());
  const jour = S.data.paiements.filter(p => toDate(p.date) >= auj).sort((a, b) => (toDate(b.date) || 0) - (toDate(a.date) || 0));
  const nons = S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée' && reste(c) > 0).sort((a, b) => (b.statut === 'livrée') - (a.statut === 'livrée') || (toDate(a.createdAt) || 0) - (toDate(b.createdAt) || 0));
  const att = []; S.data.commandes.forEach(c => (c.preuvesAttente || []).forEach(w => att.push({ c, w })));
  const tot = l => l.reduce((s, p) => s + num(p.montant), 0), totJ = tot(jour), esp = tot(jour.filter(p => p.mode === 'Espèces')), mmL = jour.filter(p => MODES_MM.indexOf(p.mode) >= 0);
  const parMM = {}; mmL.forEach(p => { parMM[p.mode] = (parMM[p.mode] || 0) + num(p.montant); });
  const totNS = nons.reduce((s, c) => s + reste(c), 0);
  const n = { vue: 0, jour: jour.length, nonsoldees: nons.length, averifier: att.length, tous: 0 };
  const carteNS = c => '<div class="item enc-ns"><div class="haut" data-act="voir-commande" data-id="' + c.id + '"><div><div class="titre">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(c.statut) + (c.statut === 'livrée' ? ' ⚠ livrée non soldée' : '') + '</div></div><div style="text-align:right"><div class="fort num" style="color:var(--rouge)">' + fcfa(reste(c)) + '</div><div class="muet">payé ' + Math.round(num(c.paye) / Math.max(1, num(c.total)) * 100) + ' %</div></div></div><div class="actions">' + (c.clientTel ? '<button class="btn btn-clair btn-petit" data-act="enc-relance" data-id="' + c.id + '">' + I('message') + 'Relancer</button>' : '') + '<button class="btn btn-orange btn-petit" data-act="enc-payer" data-id="' + c.id + '">' + I('argent') + 'Encaisser</button></div></div>';
  let corps = '';
  if (ong === 'vue') corps = '<div class="grille g4" style="margin-bottom:14px"><div class="stat"><div class="lib">Encaissé aujourd\'hui</div><div class="val" style="color:var(--vert)">' + fcfa(totJ) + '</div><div class="muet">' + jour.filter(p => num(p.montant) > 0).length + ' paiement(s)</div></div><div class="stat"><div class="lib">Reste à encaisser</div><div class="val" style="color:var(--rouge)">' + fcfa(totNS) + '</div><div class="muet">' + nons.length + ' commande(s)</div></div><div class="stat"><div class="lib">Espèces du jour</div><div class="val">' + fcfa(esp) + '</div></div><div class="stat"><div class="lib">Mobile money du jour</div><div class="val">' + fcfa(tot(mmL)) + '</div><div class="muet">' + (Object.keys(parMM).map(k => esc(k.replace(' Money', '')) + ' ' + fcfa(parMM[k])).join(' · ') || '—') + '</div></div></div>' +
    (att.length ? '<div class="info" style="margin-bottom:14px">' + att.length + ' paiement(s) attendent une vérification. <button type="button" class="btn btn-clair btn-petit" data-act="enc-onglet" data-k="averifier">Voir</button></div>' : '') +
    '<h2 class="enc-h">À encaisser en priorité <span class="muet">livrées non soldées d\'abord, puis les plus anciennes</span></h2>' + (nons.slice(0, 8).map(carteNS).join('') || '<div class="carte">' + vide('ok', 'Tout est encaissé', 'Aucune commande non soldée.') + '</div>');
  else if (ong === 'jour') corps = jour.length ? '<div class="carte carte-pad">' + jour.map(ligneP).join('') + '</div>' : '<div class="carte">' + vide('argent', 'Aucun paiement aujourd\'hui', '') + '</div>';
  else if (ong === 'nonsoldees') corps = nons.map(carteNS).join('') || '<div class="carte">' + vide('ok', 'Tout est encaissé', '') + '</div>';
  else if (ong === 'averifier') corps = att.length ? att.map(({ c, w }) => '<div class="item enc-att"><div class="haut"><div><div class="titre">' + esc(c.clientNom) + ' · ' + fcfa(w.montant) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(w.mode) + (w.reference ? ' · réf. ' + esc(w.reference) : '') + ' · saisi par ' + esc(w.par || '') + ' le ' + dhfmt(new Date(w.le)) + '</div>' + (w.preuve && w.preuve.id ? '<a href="' + lienDoc(w.preuve) + '" target="_blank" rel="noopener">Voir la capture</a>' : w.preuve && w.preuve.texte ? '<div class="muet enc-sms">« ' + esc(w.preuve.texte.slice(0, 160)) + ' »</div>' : '') + '</div>' + badge('à vérifier', 'b-orange') + '</div><div class="actions"><button class="btn btn-clair btn-petit" data-act="enc-rejeter" data-id="' + c.id + '" data-w="' + esc(w.id) + '">Rejeter</button><button class="btn btn-vert btn-petit" data-act="enc-confirmer" data-id="' + c.id + '" data-w="' + esc(w.id) + '">' + I('ok') + 'L\'argent est arrivé</button></div></div>').join('') : '<div class="carte">' + vide('ok', 'Rien à vérifier', 'Les paiements par capture ou SMS non encore vérifiés apparaissent ici.') + '</div>';
  else { const q = norm(S.f.encQ), l = S.data.paiements.filter(p => !q || norm([p.numero, p.clientNom, p.mode, p.reference].join(' ')).indexOf(q) >= 0).sort((a, b) => (toDate(b.date) || 0) - (toDate(a.date) || 0)).slice(0, 200); corps = '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-enc" type="search" placeholder="Client, n°, mode, référence…" value="' + esc(S.f.encQ || '') + '" aria-label="Rechercher un paiement"></label></div>' + (l.length ? '<div class="carte carte-pad">' + l.map(ligneP).join('') + '</div>' : '<div class="carte">' + vide('argent', 'Aucun paiement', '') + '</div>'); }
  return entete('Encaissements', fcfa(totJ) + ' encaissés aujourd\'hui · ' + fcfa(totNS) + ' restent à encaisser', btn('Historique', 'hx-module', 'btn-clair', 'horloge', ' data-m="encaissements"') + btn('Nouvel encaissement', 'enc-nouveau', 'btn-orange', 'plus')) +
    '<div class="puces onglets ong-n" style="margin-bottom:14px">' + ONGLETS_ENC.map(([k, lib]) => '<button class="puce' + (ong === k ? ' actif' : '') + '" data-act="enc-onglet" data-k="' + k + '">' + lib + (n[k] ? '<em>' + n[k] + '</em>' : '') + '</button>').join('') + '</div><div class="enc-z">' + corps + '</div>';
};
POST.encaissements = c => { const q = $('#q-enc', c); if (q) { let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.f.encQ = q.value; page(); const x = $('#q-enc'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 250); }; } traiterPartage(); };

/* ----- Clients ----- */
PAGES.clients = function () {
  return entete('Clients', S.data.clients.length + ' client(s)', btn('Nouveau client', 'nouveau-client', 'btn-orange', 'plus')) +
    '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-cli" type="search" placeholder="Rechercher un client, un téléphone…" value="' + esc(S.f.cliQ) + '" aria-label="Rechercher"></label></div><div id="liste-cli">' + listeClients() + '</div>';
};
function statsClient(id) { const cs = S.data.commandes.filter(c => c.clientId === id && c.type === 'commande' && c.statut !== 'annulée'); return { nb: cs.length, total: cs.reduce((s, c) => s + num(c.total), 0), reste: cs.reduce((s, c) => s + reste(c), 0) }; }
function listeClients() {
  const q = norm(S.f.cliQ), argent = !estTerrain();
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
        supprimer({ libelle: 'le client ' + x.nom, items: [{ col: 'clients', id: x.id }] }, fermer);
      };
    }
  });
}
function detailClient(id) {
  const c = client(id); if (!c) return;
  const cs = S.data.commandes.filter(x => x.clientId === id), s = statsClient(id), argent = !estTerrain();
  modal({
    titre: c.nom, large: true,
    corps: '<div class="detail-grille"><div><span>Téléphone</span>' + esc(c.tel || '—') + '</div><div><span>Entreprise</span>' + esc(c.entreprise || '—') + '</div><div><span>Adresse</span>' + esc(c.adresse || '—') + '</div><div><span>Client depuis</span>' + dfmt(toDate(c.createdAt)) + '</div></div>' +
      (argent ? '<div class="grille g3" style="margin-bottom:16px">' + stat('Commandes', s.nb, 'hors annulées', 'commandes', ['#E8F0FC', '#164f96']) + stat('Chiffre total', fcfa(s.total), 'depuis le début', 'argent', ['#E5F5EC', '#176b3b']) + stat('Reste dû', fcfa(s.reste), s.reste ? 'à encaisser' : 'tout est réglé', 'alerte', ['#FDECEC', '#a11f1f']) + '</div>' : '') +
      '<h3 style="font-size:15px;margin:0 0 8px">Historique</h3>' + (cs.length ? '<div class="tableau-wrap" style="border:1px solid var(--bord);border-radius:12px"><table class="tab"><tbody>' + cs.map(x => '<tr class="clic" data-cmd="' + x.id + '"><td><b>' + esc(x.numero) + '</b><div class="muet">' + dcourt(toDate(x.createdAt)) + ' · ' + esc(resumeLignes(x)) + '</div></td><td>' + badge(x.type === 'devis' ? 'Devis' : x.statut, x.type === 'devis' ? 'b-violet' : null) + '</td>' + (argent ? '<td class="num fort">' + fcfa(x.total) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' : '<p class="muet">Aucune commande pour ce client.</p>'),
    pied: (c.tel ? '<a class="btn btn-clair btn-petit" href="tel:' + esc(c.tel.replace(/\s/g, '')) + '">' + I('tel') + 'Appeler</a><a class="btn btn-vert btn-petit" target="_blank" rel="noopener" href="https://wa.me/' + telWa(c.tel) + '">' + I('message') + 'WhatsApp</a>' : '') +
      (c.type === 'etablissement' && peut('etablissements') ? '<button class="btn btn-clair btn-petit" data-a="ecole">' + I('ecole') + 'Fiche école</button>' : '') +
      (!estTerrain() ? '<button class="btn btn-clair btn-petit" data-a="mod">' + I('modifier') + 'Modifier</button><button class="btn btn-orange btn-petit" data-a="cmd">' + I('plus') + 'Nouvelle commande</button>' : ''),
    ouvert: (el, fermer) => el.addEventListener('click', e => {
      const r = e.target.closest('[data-cmd]'); if (r) { fermer(); detailCommande(r.dataset.cmd); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      fermer(); if (a.dataset.a === 'ecole') ficheEcole(c.id); else if (a.dataset.a === 'mod') formClient(c); else if (peut('comptoir')) { S.cpt = null; cptInit(); S.cpt.clientNom = c.nom; S.cpt.clientTel = c.tel || ''; location.hash = '#/comptoir'; } else formCommande(null, 'commande', c);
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
      '<div class="ligne-champs">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + champ('Date', input('date', isoJour(new Date()), 'type="date"')) + '</div>' +
      champ('Pôle concerné', select('pole', POLES, 'DG Imprimerie')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-dep">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-dep', el).onclick = () => {
        const f = $('#f-dep', el), m = num(v(f, 'montant'));
        if (!v(f, 'libelle') || m <= 0) return toast('Libellé et montant obligatoires.', true);
        const jd = v(f, 'date'), d = jd ? new Date(jd + 'T' + new Date().toTimeString().slice(0, 8)) : new Date();
        ecrire(db.collection('depenses').add({ libelle: v(f, 'libelle'), montant: m, categorie: v(f, 'categorie'), mode: v(f, 'mode'), pole: v(f, 'pole'), date: TS.fromDate(d), par: S.profil.nom, createdAt: now() }));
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
    (estPDG() ? '<div class="info" style="background:#111;color:#fff">Les <b>associés</b> se gèrent dans l\'Espace PDG : ils n\'apparaissent pas ici et les employés ne peuvent pas les voir.</div>' : '') +
    '<div class="info"><b>Droits :</b> le <b>PDG</b> voit tout et seul il supprime. L\'<b>administrateur</b> (gérant) gère toute l\'exploitation, sans l\'Espace PDG. Le <b>caissier</b> gère commandes, clients, caisse et stock, sans rapports ni équipe. L\'<b>opérateur</b> suit les travaux et le stock, sans voir les montants.</div>' +
    '<div class="carte tableau-wrap"><table class="tab"><thead><tr><th>Employé</th><th>Rôle</th><th>État</th></tr></thead><tbody>' +
    u.map(x => '<tr class="clic" data-act="modifier-employe" data-id="' + x.id + '"><td><div style="display:flex;gap:10px;align-items:center"><div class="avatar">' + esc(initiales(x.nom)) + '</div><div><div class="fort">' + esc(x.nom) + (x.id === S.user.uid ? ' <span class="muet">(vous)</span>' : '') + '</div><div class="muet">' + esc(identDe(x.email)) + '</div></div></div></td><td>' + esc(ROLES[x.role] || x.role) + '</td><td>' + (x.actif ? badge('Actif', 'b-vert') : badge('Désactivé', 'b-rouge')) + '</td></tr>').join('') + '</tbody></table></div>';
};
function formEmploye(x) {
  const nouveau = !x;
  x = x || { role: 'caissier', actif: true };
  if (x.role === 'pdg') return toast(x.id === S.user.uid ? 'Votre compte PDG se gère dans l\'Espace PDG › Sécurité.' : 'Le compte PDG est verrouillé.', true);
  if (!nouveau && !estPDG() && x.role === 'admin') return toast('Seul le PDG peut modifier un administrateur.', true);
  const rolesOk = estPDG() ? ['admin', 'caissier', 'operateur', 'pao', 'livreur', 'editeur'] : ['caissier', 'operateur', 'pao', 'livreur', 'editeur'];
  modal({
    titre: nouveau ? 'Ajouter un employé' : 'Modifier ' + x.nom,
    corps: '<form id="f-emp">' + champ('Nom complet', input('nom', x.nom, 'required')) +
      (nouveau ? champ('Identifiant de connexion (ou e-mail)', input('email', '', 'type="text" required autocapitalize="none" spellcheck="false" placeholder="ex. : moussa.traore"')) + '<p class="muet" style="margin:-6px 0 10px;font-size:12.5px">Sans e-mail : lettres, chiffres, point ou tiret, 3 caractères minimum. La personne se connecte avec cet identifiant et le mot de passe que vous lui remettez.</p>' + champ('Mot de passe provisoire (8 caractères minimum)', input('mdp', '', 'type="text" required minlength="8" autocomplete="off"')) : '<div class="info" style="background:var(--pale2);color:var(--texte)">Identifiant : <b>' + esc(x.email) + '</b></div>') +
      '<div class="ligne-champs">' + champ('Rôle', select('role', rolesOk.map(k => ({ v: k, l: ROLES[k] })), x.role)) + champ('Accès', select('actif', [{ v: '1', l: 'Actif' }, { v: '0', l: 'Désactivé (ne peut plus se connecter)' }], x.actif ? '1' : '0')) + '</div></form>' +
      (nouveau ? '<p class="muet" style="margin:0">Donnez l\'e-mail et le mot de passe provisoire à l\'employé. Il pourra le changer avec « Mot de passe oublié ».</p>' : ''),
    pied: (!nouveau && x.id !== S.user.uid ? '<button class="btn btn-clair" id="b-emp-rev" style="margin-right:auto">' + I('sortie') + 'Déconnecter ses appareils</button>' : '') + (!nouveau ? '<button class="btn btn-clair" id="b-emp-lien">' + I('installer') + 'Lien d\'installation</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-emp">' + I('ok') + (nouveau ? 'Créer le compte' : 'Enregistrer') + '</button>',
    ouvert: (el, fermer) => {
      const rv = $('#b-emp-rev', el), bl = $('#b-emp-lien', el);
      if (bl) bl.onclick = () => { fermer(); lienInstall(x, false); };
      if (rv) rv.onclick = async () => { if (await confirmer('Déconnecter ' + x.nom + ' de tous ses appareils ?', 'Déconnecter')) { await ecrire(db.collection('users').doc(x.id).update({ revoque: tSec(), updatedAt: now() }), 'Appareils de ' + x.nom + ' déconnectés'); journaliser('droits', x.nom + ' : appareils déconnectés'); } };
      $('#b-emp', el).onclick = async () => {
        const f = $('#f-emp', el), b = $('#b-emp', el);
        const d = { nom: v(f, 'nom'), role: v(f, 'role'), actif: v(f, 'actif') === '1', updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (!nouveau) {
          if (x.id === S.user.uid && (d.role !== x.role || !d.actif)) return toast('Vous ne pouvez pas retirer vos propres droits d\'administrateur.', true);
          ecrire(db.collection('users').doc(x.id).update(d)); fermer(); toast('Employé mis à jour');
          if (d.role !== x.role || d.actif !== x.actif) journaliser('droits', d.nom + ' : ' + ROLES[d.role] + (d.actif ? '' : ' · désactivé'));
          return;
        }
        const saisi = v(f, 'email'), mdp = v(f, 'mdp'), email = emailDe(saisi);
        if (!saisi || mdp.length < 8) return toast('Identifiant et mot de passe (8 caractères min.) obligatoires.', true);
        if (saisi.indexOf('@') < 0 && !/^[a-z0-9][a-z0-9._-]{2,29}$/.test(identPropre(saisi))) return toast('Identifiant : 3 à 30 caractères, lettres, chiffres, point ou tiret, sans espace.', true);
        b.disabled = true;
        try {
          const sec = firebase.apps.find(a => a.name === 'secondaire') || firebase.initializeApp(window.FIREBASE_CONFIG, 'secondaire');
          const cred = await sec.auth().createUserWithEmailAndPassword(email, mdp);
          await sec.auth().signOut();
          await db.collection('users').doc(cred.user.uid).set(Object.assign(d, { email, createdAt: now() }));
          fermer(); toast('Compte de ' + d.nom + ' créé · identifiant : ' + identDe(email)); lienInstall({ nom: d.nom, email }, true); journaliser('droits', 'Nouveau compte ' + d.nom + ' : ' + ROLES[d.role]);
        } catch (err) {
          b.disabled = false;
          toast((err.code || '').indexOf('email-already') >= 0 ? 'Cet identifiant (ou cet e-mail) a déjà un compte : choisissez-en un autre.' : 'Erreur : ' + (err.message || err.code), true);
        }
      };
    }
  });
}

/* ----- v48 : lien d'installation à remettre à l'employé (le mot de passe n'y figure jamais) ----- */
const lienAppli = () => location.origin + location.pathname;
function messageInstall(x) {
  const prenom = String(x.nom || '').trim().split(/\s+/)[0] || '';
  return 'Bonjour' + (prenom ? ' ' + prenom : '') + ',\nvoici l\'application de ' + ent().nom + '.\n\n1. Ouvrez ce lien : ' + lienAppli() + '\n2. Identifiant : ' + identDe(x.email) + '\n3. Mot de passe : remis par la direction.\n\nAprès la connexion, touchez « Installer » pour avoir l\'icône de l\'application sur votre téléphone.';
}
function lienInstall(x, cree) {
  const msg = messageInstall(x);
  modal({
    titre: cree ? 'Compte créé' : 'Lien d\'installation',
    corps: '<div class="li-kv"><span>Nom</span><b>' + esc(x.nom) + '</b></div><div class="li-kv"><span>Identifiant</span><b class="no-tr">' + esc(identDe(x.email)) + '</b></div>' +
      (cree ? '<div class="li-kv"><span>Mot de passe</span><b>celui que vous venez de saisir</b></div>' : '') +
      champ('Numéro WhatsApp de l\'employé (facultatif)', input('liTel', '', 'type="tel" inputmode="tel" placeholder="07 00 00 00 00"')) +
      '<p class="muet" style="margin:-6px 0 10px;font-size:12.5px">Sans numéro, WhatsApp vous laissera choisir le contact.</p>' +
      '<pre class="li-msg no-tr">' + esc(msg) + '</pre>' +
      '<p class="li-note">' + I('bouclier') + 'Le mot de passe n\'est pas écrit dans le message : remettez-le de vive voix.</p>',
    pied: '<button class="btn btn-clair" data-ferme>Fermer</button><button class="btn btn-clair" id="b-li-copier">Copier le message</button><button class="btn btn-vert" id="b-li-wa">' + I('message') + 'Envoyer par WhatsApp</button>',
    ouvert: el => {
      $('#b-li-copier', el).onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Message copié : collez-le dans WhatsApp ou un SMS'); } catch (e) { toast('Copie impossible : sélectionnez le texte à la main.', true); } };
      $('#b-li-wa', el).onclick = () => { const t = telWa($('[name=liTel]', el).value); window.open('https://wa.me/' + t + '?text=' + encodeURIComponent(msg), '_blank', 'noopener'); };
    }
  });
}

/* ----- v48 : bandeau d'invitation à installer, sur l'accueil ----- */
const estInstallee = () => !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const estIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function instVisible() {
  if (!S.profil || estInstallee()) return false;
  let t = 0; try { t = +localStorage.getItem('dg-inst') || 0; } catch (e) {}
  if (Date.now() - t < 7 * 864e5) return false;
  return !!S.installPrompt || estIOS();
}
/* ----- v57 : commandes reçues depuis l'espace visiteur ----- */
const voitWeb = () => !!S.profil && (estAdmin() || role() === 'caissier');
const webRef = x => 'W-' + String(x.id || '').replace(/[^A-Za-z0-9]/g, '').slice(-6).toUpperCase();
const WEB_ST = { nouvelle: ['Nouvelle', 'b-orange'], encours: ['En cours', 'b-bleu'], traitee: ['Traitée', 'b-vert'] };
function webCarte(x) {
  const st = WEB_ST[x.statut] || WEB_ST.nouvelle, t = String(x.tel || ''), w = lienWa(t), q = num(x.quantite), est = num(x.estimation);
  const msg = 'Bonjour ' + String(x.nom || '') + ', ici ' + (ent().nom || 'DG Imprimerie') + '. Nous avons bien reçu votre commande ' + webRef(x) + ' (' + String(x.produit || '') + ', quantité ' + q + ').';
  return '<article class="webc' + (x.statut === 'nouvelle' ? ' neuf' : '') + '"><div class="webc-h"><b class="no-tr">' + esc(webRef(x)) + '</b>' + badge(st[0], st[1]) + '<span>' + esc(dhfmt(toDate(x.cree))) + '</span></div>' +
    '<h3>' + esc(x.produit || '—') + ' <small>× ' + q.toLocaleString('fr-FR') + '</small></h3>' +
    '<p class="webc-c">' + esc(x.nom || '—') + ' · <a href="tel:' + esc(t.replace(/[^\d+]/g, '')) + '">' + esc(t) + '</a></p>' +
    (x.details ? '<p>' + esc(x.details) + '</p>' : '') +
    '<p class="webc-m">' + esc(x.mode || 'Retrait sur place') + (x.lieu ? ' · ' + esc(x.lieu) : '') + (x.date ? ' · pour le ' + esc(String(x.date).split('-').reverse().join('/')) : '') + (est ? ' · estimation vue par le client : ' + fcfa(est) : '') + '</p>' +
    (x.fichier ? '<p class="webc-f">' + I('image') + 'Le client envoie son fichier ou ses photos par WhatsApp.</p>' : '') +
    (x.traitePar ? '<p class="webc-m">Suivi par ' + esc(x.traitePar) + '</p>' : '') +
    '<div class="webc-b">' + (peut('commandes') || peut('comptoir') ? '<button class="btn btn-orange btn-petit" data-act="web-commande" data-id="' + esc(x.id) + '">' + I('plus') + 'Créer la commande</button>' : '') +
    (w ? '<a class="btn btn-clair btn-petit" target="_blank" rel="noopener" href="' + esc(w + '?text=' + encodeURIComponent(msg)) + '">' + I('message') + 'WhatsApp</a>' : '') +
    (x.statut !== 'traitee' ? '<button class="btn btn-clair btn-petit" data-act="web-traitee" data-id="' + esc(x.id) + '">' + I('ok') + 'Traitée</button>' : '') +
    (estAdmin() ? '<button class="btn btn-clair btn-petit" data-act="web-suppr" data-id="' + esc(x.id) + '">' + I('supprimer') + 'Supprimer</button>' : '') + '</div></article>';
}
function webListeHtml() {
  const L = S.data.web.slice().sort((a, b) => (a.statut === 'traitee') - (b.statut === 'traitee'));
  if (!L.length) return '<p class="aide" style="margin:6px 0 0">Aucune commande reçue pour le moment. Quand un client remplit « Passer commande » dans l\'espace visiteur, sa demande arrive ici.</p>';
  return '<div class="webl">' + L.map(webCarte).join('') + '</div>';
}
function majWebListe() { const z = $('#web-liste'); if (z) z.innerHTML = webListeHtml(); }
function majWeb(c) {
  if (!voitWeb() || ['tableau', 'comptoir', 'commandes', 'vitrine'].indexOf(S.route) < 0 || $('.webb', c)) return;
  const n = S.data.web.filter(x => x.statut === 'nouvelle').length; if (!n) return;
  const d = document.createElement('section'); d.className = 'inst webb';
  d.innerHTML = '<span class="webb-i">' + I('vitrine') + '</span><div class="inst-t"><b>' + n + (n > 1 ? ' nouvelles commandes en ligne' : ' nouvelle commande en ligne') + '</b><span>Reçue' + (n > 1 ? 's' : '') + ' depuis l\'espace visiteur. À rappeler pour confirmer le prix et le délai.</span></div><div class="inst-b"><button class="btn btn-orange" data-act="web-liste">Voir</button></div>';
  c.insertBefore(d, c.firstChild);
}
/* ============ v60 : Guide de l'application (avant-propos, formation en images, à propos, affiches QR) ============ */
/* Les leçons et leurs captures sont produites par le script de captures : vrais écrans de l'application, données de démonstration */
const GUIDE_LECONS = [{"k":"commande","m":"Comptoir","t":"Prendre une commande au comptoir","d":3,"r":["admin","caissier"],"e":[{"t":"Ouvrez le comptoir","x":"Sur l'accueil, touchez « Nouvelle commande ».","i":"g-commande-1.webp","z":[51.0,43.2,47.9,7.2]},{"t":"Notez le client","x":"Écrivez son nom et son numéro. S'il est déjà venu, l'application le reconnaît.","i":"g-commande-2.webp","z":[9.0,47.1,82.1,5.9]},{"t":"Choisissez le service","x":"Tapez quelques lettres dans la recherche, puis touchez le service voulu.","i":"g-commande-3.webp","z":[9.5,41.7,39.5,16.5]},{"t":"Indiquez la quantité","x":"Le prix se calcule tout seul. Touchez ensuite « Ajouter ».","i":"g-commande-4.webp","z":[13.6,47.2,72.8,5.6]},{"t":"Notez l'acompte, la date, et validez","x":"Écrivez la somme versée par le client et la date de livraison, puis touchez « Valider la commande ».","i":"g-commande-5.webp","z":[9.0,72.5,82.1,5.6]}]},{"k":"devis","m":"Comptoir","t":"Faire un devis","d":2,"r":["admin","caissier"],"e":[{"t":"Préparez comme une commande","x":"Client, service, quantité, puis « Ajouter » : le travail arrive dans le panier.","i":"g-devis-1.webp","z":[13.6,47.2,72.8,5.6]},{"t":"Touchez « Enregistrer le devis »","x":"Au lieu de « Valider la commande ». Rien n'est encaissé : le client reçoit un prix écrit.","i":"g-devis-2.webp","z":[9.0,65.5,82.1,5.6]}]},{"k":"encaisser","m":"Comptoir","t":"Encaisser le reste d'une commande","d":2,"r":["admin","caissier"],"e":[{"t":"Ouvrez la commande","x":"Dans « Commandes », touchez la commande du client.","i":"g-encaisser-1.webp","z":[3.6,53.9,92.8,12.8]},{"t":"Touchez « Encaisser »","x":"La fiche montre ce qui reste à payer.","i":"g-encaisser-2.webp","z":[51.3,87.7,43.6,4.6]},{"t":"Notez la somme reçue","x":"Touchez « Solde », choisissez le mode de paiement, puis « Valider et faire le reçu ».","i":"g-encaisser-3.webp","z":null}]},{"k":"enligne","m":"Comptoir","t":"Traiter une commande reçue en ligne","d":2,"r":["admin","caissier"],"e":[{"t":"Un bandeau vous prévient","x":"Quand un client commande depuis l'espace visiteur, ce bandeau apparaît. Touchez « Voir ».","i":"g-enligne-1.webp","z":[7.7,20.1,84.6,5.6]},{"t":"Appelez le client, puis créez la commande","x":"« WhatsApp » lui écrit. « Créer la commande » ouvre le formulaire déjà rempli.","i":"g-enligne-2.webp","z":[9.0,85.5,46.4,4.6]}]},{"k":"atelier","m":"Atelier","t":"Faire avancer un travail","d":2,"r":["admin","operateur","pao"],"e":[{"t":"Ouvrez l'atelier","x":"Chaque travail est une fiche, rangée par étape : reçue, maquette, impression, finition, prête.","i":"g-atelier-1.webp","z":null},{"t":"Passez à l'étape suivante","x":"Quand votre part est finie, touchez le bouton qui porte le nom de l'étape suivante.","i":"g-atelier-2.webp","z":[62.7,52.4,28.8,4.6]}]},{"k":"livraison","m":"Livraison","t":"Remettre une commande au client","d":2,"r":["admin","caissier","livreur"],"e":[{"t":"Trouvez la commande prête","x":"« Livraisons » montre les travaux terminés. Touchez « Remettre ».","i":"g-livraison-1.webp","z":[38.3,37.4,29.2,4.6]},{"t":"Confirmez la remise","x":"Notez qui reçoit le travail. S'il reste de l'argent à payer, encaissez d'abord.","i":"g-livraison-2.webp","z":[5.1,92.6,89.7,5.6]}]},{"k":"actualiser","m":"Pour tous","t":"Prendre la dernière version","d":1,"r":[],"e":[{"t":"Touchez « Actualiser »","x":"La flèche ronde en haut recharge l'application et prend la dernière version.","i":"g-actualiser-1.webp","z":[56.4,0.6,9.9,5.1]}]},{"k":"visiteur","m":"Direction","t":"Montrer l'espace visiteur à un client","d":2,"r":["admin"],"e":[{"t":"Ouvrez ou envoyez","x":"« Espace visiteur » montre ce que voient vos clients. « Envoyer » partage le lien par WhatsApp.","i":"g-visiteur-1.webp","z":[1.0,46.3,97.9,7.4]},{"t":"Réglez la boutique","x":"En bas de la page « Espace visiteur », choisissez les produits montrés et ceux mis en avant.","i":"g-visiteur-2.webp","z":[9.2,28.9,81.5,8.7]}]}];
const GUIDE_ONGLETS = [['avant', 'Avant-propos'], ['formation', 'Formation'], ['apropos', 'À propos'], ['affiches', 'Affiches QR']];
const GUIDE_CONCEPTEUR = 'M. KONÉ Yethonrya Georges Haroun';
const guideVersion = () => { const x = document.querySelector('script[src*="app.js"]'), m = x && /[?&]v=(\d+)/.exec(x.src); return m ? m[1] : ''; };
const guideLecons = () => { const r = role(), tout = r === 'pdg' || r === 'admin'; return GUIDE_LECONS.filter(l => tout || !l.r.length || l.r.indexOf(r) >= 0); };
const guideAdresseClients = () => location.hostname === 'dgimprimerie-ci.github.io' ? 'https://dgimprimerie-ci.github.io' : vitUrl();
PAGES.guide = function () {
  const t = GUIDE_ONGLETS.some(x => x[0] === S.f.guideT) ? S.f.guideT : 'avant', E = ent(), wa = (acc().reseaux || {}).whatsapp || E.tel;
  let corps = '';
  if (t === 'avant') corps = '<div class="carte carte-pad gd-av"><img src="dg-icone-192.png" alt="" width="64" height="64"><h2>Avant-propos</h2>' +
    '<p>Une imprimerie se gagne ou se perd dans les détails : une commande notée sur un bout de papier, un acompte oublié, un travail livré sans être payé.</p>' +
    '<p>J\'ai conçu cette application pour que rien ne se perde. Chaque commande, chaque franc encaissé, chaque feuille de papier y trouve sa place.</p>' +
    '<p>Elle est faite pour vous, qui l\'utilisez chaque jour au comptoir, à l\'atelier et en livraison. Prenez le temps de suivre la formation : quelques minutes suffisent pour chaque geste.</p>' +
    '<p class="gd-sg"><b class="no-tr">' + GUIDE_CONCEPTEUR + '</b><br>PDG de DG Imprimerie · Concepteur de l\'application</p></div>' +
    '<div class="carte carte-pad"><h2>Dans ce guide</h2><div class="gd-som">' +
    [['formation', 'La formation pas à pas', 'Des leçons courtes, avec une capture d\'écran à chaque étape'], ['apropos', 'À propos de l\'application', 'Son objectif, son rôle, son bien-fondé'], ['affiches', 'Les affiches QR à imprimer', 'Pour vos clients et pour le personnel']].map((x, i) => '<button data-act="guide-t" data-k="' + x[0] + '"><i>' + (i + 1) + '</i><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span>' + I('chevron') + '</button>').join('') + '</div></div>';
  else if (t === 'formation') {
    const L = guideLecons(), M = L.map(l => l.m).filter((m, i, a) => a.indexOf(m) === i), m = M.indexOf(S.f.guideM) >= 0 ? S.f.guideM : M[0];
    corps = '<div class="gd-m" role="tablist">' + M.map(x => '<button role="tab" data-act="guide-m" data-k="' + esc(x) + '" aria-selected="' + (x === m) + '">' + esc(x) + '</button>').join('') + '</div>' +
      L.filter(l => l.m === m).map((l, n) => { const ouvert = S.f.guideL === l.k;
        return '<section class="carte gd-l' + (ouvert ? ' ouvert' : '') + '" id="gd-' + l.k + '"><button class="gd-lh" data-act="guide-l" data-k="' + l.k + '" aria-expanded="' + ouvert + '"><i>' + (n + 1) + '</i><span><b>' + esc(l.t) + '</b><small>' + l.e.length + ' étape' + (l.e.length > 1 ? 's' : '') + ' · ' + l.d + ' min</small></span>' + I('chevron') + '</button>' +
          (ouvert ? '<div class="gd-e">' + l.e.map((e, j) => '<div class="gd-et"><div class="gd-ett"><i>' + (j + 1) + '</i><div><b>' + esc(e.t) + '</b><p>' + esc(e.x) + '</p></div></div>' +
            '<div class="gd-cap"><img loading="lazy" decoding="async" width="520" height="1040" alt="Capture d\'écran : ' + esc(e.t) + '" src="' + e.i + '">' + (e.z ? '<span class="gd-z" style="left:' + e.z[0] + '%;top:' + e.z[1] + '%;width:' + e.z[2] + '%;height:' + e.z[3] + '%"></span>' : '') + '</div></div>').join('') +
            '<p class="muet gd-n">Les captures montrent un exemple : les noms et les montants sont inventés.</p></div>' : '') + '</section>'; }).join('');
  } else if (t === 'apropos') corps = '<div class="carte carte-pad"><h2>À propos</h2><div class="gd-ap">' +
    [['Application', 'DG Imprimerie · Gestion'], ['Version', guideVersion() || '—'], ['Concepteur', GUIDE_CONCEPTEUR], ['Entreprise', E.nom + (E.adresse ? ', ' + E.adresse : '')], ['Contact', wa ? 'WhatsApp ' + wa : (E.email || '—')]].map(x => '<div><small>' + x[0] + '</small><b' + (x[0] === 'Concepteur' ? ' class="no-tr"' : '') + '>' + esc(x[1]) + '</b></div>').join('') + '</div></div>' +
    '<div class="carte carte-pad gd-pq"><h3>Son objectif</h3><p>Suivre chaque travail de la commande à la livraison, et chaque franc de l\'encaissement à la caisse.</p>' +
    '<h3>Son rôle</h3><p>Remplacer les cahiers et les papiers volants par un seul outil, sur téléphone et sur ordinateur : commandes, devis, atelier, livraisons, caisse, stock, personnel.</p>' +
    '<h3>Son bien-fondé</h3><p>Moins d\'oublis, des prix justes, des comptes clairs, et des clients mieux servis. Chacun voit ce qu\'il a à faire, et la direction voit où en est l\'imprimerie.</p>' +
    '<h3>Ce qu\'elle offre aussi aux clients</h3><p>Un espace visiteur pour voir les prix, commander en ligne, suivre sa commande et acheter les documents de la boutique.</p></div>';
  else corps = '<div class="grille g2">' +
    [['clients', 'Affiche pour vos clients', 'Elle mène à l\'espace visiteur : prix, commande en ligne, boutique. À coller sur la vitre, au comptoir, à glisser avec les livraisons.', guideAdresseClients()],
     ['personnel', 'Affiche pour le personnel', 'Elle sert à installer l\'application sur le téléphone d\'un employé. À afficher à l\'atelier. Le mot de passe se remet de vive voix.', lienAppli()]].map(x =>
      '<div class="carte carte-pad gd-af"><div class="gd-afv"><canvas class="gd-qr" data-u="' + esc(x[3]) + '" width="220" height="220" aria-label="Code QR"></canvas></div><h2>' + x[1] + '</h2><p class="muet">' + x[2] + '</p><p class="gd-u">' + esc(x[3].replace(/^https:\/\//, '')) + '</p>' +
      '<div class="actions">' + btn('Imprimer en A4', 'guide-affiche', 'btn-orange', 'imprimer', ' data-k="' + x[0] + '"') + '</div></div>').join('') + '</div>' +
    '<p class="muet" style="margin-top:12px">Imprimez en couleur, sur une page A4, en cochant « Graphiques d\'arrière-plan » dans la fenêtre d\'impression pour garder les couleurs.</p>';
  return entete('Guide de l\'application', 'Avant-propos, formation en images, à propos et affiches QR') +
    '<div class="gd-o" role="tablist">' + GUIDE_ONGLETS.map(x => '<button role="tab" data-act="guide-t" data-k="' + x[0] + '" aria-selected="' + (x[0] === t) + '">' + x[1] + '</button>').join('') + '</div>' + corps;
};
POST.guide = c => { $$('.gd-qr', c).forEach(async cv => { try { await chargerScript('qrcode.js', 'qrcode'); dessinerQR(cv, cv.dataset.u, { marge: 1 }); } catch (e) { /* le code QR reste vide hors ligne au premier passage */ } }); };
async function imprimerAffiche(k) {
  const pers = k === 'personnel', u = pers ? lienAppli() : guideAdresseClients(), E = ent(), wa = (acc().reseaux || {}).whatsapp || E.tel, hor = vit().horaires;
  let q; try { q = await qrImage(u, 900, { marge: 1 }); } catch (e) { return toast('Le code QR n\'a pas pu être préparé. Vérifiez la connexion puis réessayez.', true); }
  const etapes = pers ? [['Ouvrez l\'appareil photo', 'de votre téléphone'], ['Visez le code QR', 'puis touchez le lien'], ['Installez l\'application', '« Ajouter à l\'écran d\'accueil »'], ['Connectez-vous', 'avec vos identifiants']]
    : [['Ouvrez l\'appareil photo', 'de votre téléphone'], ['Visez le code QR', 'sans appuyer'], ['Touchez le lien', 'qui s\'affiche'], ['Choisissez et commandez', 'en quelques touches']];
  $('#print-root').innerHTML = '<div class="aff"><div class="aff-h"><img src="dg-icone-192.png" alt=""><div><b><i>DG</i> IMPRIMERIE</b><span>' + esc(E.adresse || 'Abidjan') + '</span></div></div>' +
    '<div class="aff-b"><h1>' + (pers ? 'L\'application de l\'équipe' : 'Commandez sans vous déplacer') + '</h1><p class="aff-s">' + (pers ? 'Commandes, atelier, livraisons, caisse : tout le travail de l\'imprimerie sur votre téléphone' : 'Nos prix, nos réalisations et la boutique DG Academy sur votre téléphone') + '</p>' +
    '<div class="aff-q"><img src="' + q + '" alt="Code QR"></div><p class="aff-u">' + esc(u.replace(/^https:\/\//, '').replace(/\/$/, '')) + '</p>' +
    '<div class="aff-e">' + etapes.map((x, i) => '<div><i>' + (i + 1) + '</i><b>' + x[0] + '</b><span>' + x[1] + '</span></div>').join('') + '</div>' +
    (pers ? '<p class="aff-n">Vos identifiants vous sont remis par la direction. Ne les partagez pas.</p>' : '') + '</div>' +
    '<div class="aff-f">' + (wa ? '<b>WhatsApp ' + esc(wa) + '</b>' : '') + (hor && !pers ? '<span>' + esc(hor) + '</span>' : pers ? '<span>Un doute ? Ouvrez « Guide de l\'application » dans le menu « Plus ».</span>' : '') + '</div><div class="aff-c"></div></div>';
  journaliser('guide', 'Affiche QR imprimée : ' + (pers ? 'personnel' : 'clients'));
  setTimeout(() => window.print(), 500);
}
/* v58 : raccourci « Espace visiteur » sur l'accueil, pour tout le personnel (la page est publique) */
function majVisiteur(c) {
  if (S.route !== 'tableau' || !vitActive() || $('.acc-vis', c)) return;
  const d = document.createElement('div'); d.className = 'acc-vis';
  d.innerHTML = '<a class="acc-vis-l" target="_blank" rel="noopener" href="' + esc(vitUrl()) + '"><i>' + I('vitrine') + '</i><span><b>Espace visiteur</b><small>Voir ce que voient vos clients</small></span>' + I('chevron') + '</a>' +
    '<a class="acc-vis-w" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Découvrez nos travaux et nos prix, et commandez en ligne · ' + (ent().nom || 'DG Imprimerie') + '\n' + vitUrl()) + '" aria-label="Envoyer le lien de l\'espace visiteur par WhatsApp" title="Envoyer le lien à un client">' + I('message') + '<span>Envoyer</span></a>';
  const apres = $('.acc-act', c) || $('.acc-haut', c);
  if (apres && apres.parentNode) apres.parentNode.insertBefore(d, apres.nextSibling); else c.insertBefore(d, c.firstChild);
}
function majInstall(c) {
  if (S.route !== 'tableau' || !instVisible() || $('.inst', c)) return;
  const d = document.createElement('section'); d.className = 'inst';
  d.innerHTML = '<img src="dg-icone-192.png" alt="" width="56" height="56"><div class="inst-t"><b>Installez l\'application</b><span>' +
    (S.installPrompt ? 'Elle s\'ouvrira comme une vraie application, avec son icône sur l\'écran d\'accueil.' : 'Sur iPhone : dans Safari, touchez le bouton Partager, puis « Sur l\'écran d\'accueil ».') + '</span></div><div class="inst-b">' +
    (S.installPrompt ? '<button class="btn btn-orange" data-act="installer">Installer</button>' : '') + '<button class="btn btn-clair" data-act="inst-tard">' + (S.installPrompt ? 'Plus tard' : 'Compris') + '</button></div>';
  c.insertBefore(d, c.firstChild);
}

/* ----- Paramètres ----- */
/* Petit téléphone d'aperçu : en-tête, photo, quatre boutons, une carte de chiffres, la barre du bas */
function miniTel(o) {
  const f = o.fond, c = o.carte, n = o.menu, a = o.accent, t = o.texte, b = o.bord || 'rgba(0,0,0,.08)', bt = o.bouton || a;
  return '<span class="mt" style="--mf:' + f + ';--mc:' + c + ';--mn:' + n + ';--ma:' + a + ';--mx:' + t + ';--mb:' + b + ';--mbt:' + bt + '"' + (o.verre ? ' data-v="1"' : '') + (o.dense ? ' data-d="' + o.dense + '"' : '') + (o.contraste ? ' data-c="1"' : '') + (o.nav ? ' data-n="' + o.nav + '"' : '') + (o.btn ? ' data-b="' + o.btn + '"' : '') + '>' +
    '<i class="mt-h"><em></em><s></s></i><i class="mt-id"><em></em><s></s><u></u></i><i class="mt-b"><em></em><em></em><em></em><em></em></i><i class="mt-k"><em></em><s></s><s></s></i><i class="mt-n"><em></em><em></em><em></em><em></em></i></span>';
}
const telModele = m => miniTel({ menu: m[3], accent: m[5], fond: m[6], carte: m[7], texte: m[8], bord: m[12], bouton: m[10], verre: m[14], nav: m[17], btn: m[16] });
function miniAff(c) {
  const [sb, fond, carte, acc, l] = c, lignes = '<i style="background:' + acc + '"></i><i style="background:' + (fond === '#121212' ? '#3a3a3a' : '#d9d5ce') + '"></i><i style="background:' + (fond === '#121212' ? '#3a3a3a' : '#d9d5ce') + ';width:70%"></i>';
  const contenu = '<span class="m-c" style="background:' + fond + '">' + (l === 'bandeau' ? '<i style="background:' + sb + ';height:14px;width:100%;border-radius:4px"></i>' : '') + (l === 'tuiles' ? '<span class="m-t" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;flex:1">' + ('<i style="background:' + carte + ';height:auto;border:1px solid #ddd"></i>').repeat(8) + '</span>' : '<span style="background:' + carte + ';border-radius:4px;padding:5px;display:flex;flex-direction:column;gap:' + (l === 'compact' ? 2 : l === 'confort' ? 6 : 4) + 'px;flex:1' + (l === 'contraste' ? ';border:2px solid #000' : '') + '">' + lignes + '</span>') + '</span>';
  if (l === 'haut') return '<span class="mini" style="flex-direction:column"><i style="height:12px;background:' + sb + '"></i>' + contenu + '</span>';
  if (l === 'tuiles') return '<span class="mini" style="flex-direction:column"><i style="height:10px;background:' + sb + '"></i>' + contenu + '</span>';
  return '<span class="mini"><i class="m-s" style="background:' + sb + (l === 'icones' ? ';width:11%' : '') + (sb === '#fff' ? ';border-right:1px solid #ddd' : '') + '"></i>' + contenu + '</span>';
}
const carteAffichage = () => '<div class="carte carte-pad" style="margin-bottom:16px"><h2>Affichage</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Choisissez le style qui vous convient. Le réglage vaut pour <b>cet appareil seulement</b> : chacun peut avoir le sien (par exemple « Compact » sur le PC de la caisse, « Grand confort » sur la tablette).</p>' +
  '<p class="lbl">1. Style d\'affichage</p><div class="affs">' + AFFICHAGES.map(([id, lib, desc, c]) => '<button type="button" class="aff-c' + (affActuel() === id ? ' actif' : '') + '" data-act="aff" data-k="' + id + '" aria-pressed="' + (affActuel() === id) + '">' + miniAff(c) + '<b>' + esc(lib) + '</b><small>' + esc(desc) + '</small></button>').join('') + '</div>' +
  '<p class="lbl" style="margin-top:18px">2. Couleurs (thèmes de DG SCHOOLS)</p><div class="couls">' + COULEURS.map(([id, lib, n1, n2, ac, tx, fo]) => '<button type="button" class="coul-c' + (coulActuelle() === id ? ' actif' : '') + '" data-act="coul" data-k="' + id + '" aria-pressed="' + (coulActuelle() === id) + '"><span class="pastilles"><i style="background:' + n1 + '"></i><i style="background:' + ac + '"></i><i style="background:' + tx + '"></i><i style="background:' + fo + '"></i></span>' + esc(lib) + '</button>').join('') + '</div>' +
  (affActuel() === 'contraste' ? '<p class="muet" style="margin:8px 0 0">Le style « Contraste élevé » garde le noir et blanc : les couleurs ne s\'y appliquent pas.</p>' : '') + '</div>';
/* ============ Apparence de l'écran : modèles, couleurs, style, langue ============ */
const LANGUES = [['fr', 'Français', 'Toute l\'application'], ['ar', 'العربية', 'Arabe, écrit de droite à gauche · menus, accueil et boutons pour l\'instant'], ['en', 'English', 'Anglais · menus, accueil et boutons pour l\'instant']];
PAGES.apparence = function () {
  const t = S.f.apT || 'modeles', mod = modeleActuel(), O = [['modeles', 'Banque de modèles'], ['pc', 'Affichage PC'], ['couleurs', 'Couleurs'], ['style', 'Style'], ['langue', 'Langue']];
  const onglets = '<div class="ap-o">' + O.map(([k, l]) => '<button class="' + (t === k ? 'actif' : '') + '" data-act="ap-t" data-k="' + k + '">' + l + '</button>').join('') + '</div>';
  const carte = (act, k, actif, tel, nom, sous) => '<button type="button" class="ap-c' + (actif ? ' actif' : '') + '" data-act="' + act + '" data-k="' + k + '" aria-pressed="' + actif + '">' + tel + '<b>' + esc(nom) + '</b>' + (sous ? '<small>' + esc(sous) + '</small>' : '') + (actif ? '<span class="ap-ok">' + I('ok') + '</span>' : '') + '</button>';
  let corps = '';
  if (t === 'modeles') corps = '<p class="muet ap-i">Un modèle habille tout l\'écran d\'un coup : couleurs du menu, des boutons, du fond et des cartes. ' + MODELES.length + ' modèles : une sélection des meilleurs de DG SCHOOLS et sept modèles créés pour l\'imprimerie. Le choix vaut pour cet appareil.</p>' +
    CAT_MODELES.map(([c, l]) => { const M = MODELES.filter(m => m[2] === c); return M.length ? '<h3 class="ap-h">' + esc(l) + ' <span>' + M.length + '</span></h3><div class="ap-g">' + M.map(m => carte('ap-mod', m[0], (mod || 'i01') === m[0] && (mod || coulActuelle() === 'dg'), telModele(m), m[1], m[13] ? 'Sombre' : m[14] ? 'Verre' : '')).join('') + '</div>' : ''; }).join('');
  if (t === 'pc') corps = '<p class="muet ap-i">La disposition de l\'écran sur ordinateur : place du menu, des chiffres et des raccourcis. 10 modèles, qui se combinent avec vos couleurs. Sans effet sur téléphone et tablette, ni avec les styles « Menu en haut », « Tuiles » et « Icônes ». Le choix vaut pour cet ordinateur.</p><div class="ap-g ap-g2">' +
    AFF_PC.map(([id, lib, desc], i) => carte('aff-pc', id, pcAct() === id, '<span class="pcm pcm-' + id + '" aria-hidden="true"><i class="m"></i><i class="c"><u></u><u></u><u></u></i><i class="d"></i></span>', (i + 1) + '. ' + lib, desc)).join('') + '</div>';
  if (t === 'couleurs') corps = '<p class="muet ap-i">Changez seulement les couleurs, en gardant votre style d\'affichage. Chaque carte montre l\'écran tel qu\'il sera.</p><div class="ap-g">' +
    COULEURS.map(([id, lib, n1, n2, ac, tx, fo]) => carte('coul', id, !mod && coulActuelle() === id, miniTel({ menu: n1, accent: ac, fond: fo, carte: '#fff', texte: '#14161c', bouton: tx }), lib)).join('') + '</div>';
  if (t === 'style') { const V = { classique: {}, clair: { menu: '#fff' }, nuit: { menu: '#0A0A0A', fond: '#121212', carte: '#1C1C1C', texte: '#eee', bord: '#2a2a2a' }, compact: { dense: 'c' }, confort: { dense: 'g' }, haut: {}, contraste: { menu: '#000', fond: '#fff', carte: '#fff', texte: '#000', bord: '#000', contraste: 1, accent: '#FFB000' }, verre: { fond: 'linear-gradient(160deg,#2a2a2a,#F5A623)', carte: 'rgba(255,255,255,.72)', verre: 1 } };
    corps = '<p class="muet ap-i">La façon d\'afficher l\'application : taille du texte, place des menus, clair ou sombre. Se combine avec les couleurs.</p><div class="ap-g ap-g2">' +
      AFFICHAGES.map(([id, lib, desc]) => carte('aff', id, affActuel() === id, miniTel(Object.assign({ menu: '#111', accent: '#F5A623', fond: '#F6F5F2', carte: '#fff', texte: '#14161c' }, V[id] || {})), lib, desc)).join('') + '</div>'; }
  if (t === 'langue') corps = '<p class="muet ap-i">Langue des menus, des boutons et des pages, sur cet appareil. En arabe, l\'écran se lit de droite à gauche.</p><div class="ap-lg">' +
    LANGUES.map(([k, l, d]) => '<button class="ap-l no-tr' + (k === langue() ? ' actif' : '') + '" data-act="ap-langue" data-k="' + k + '"><b' + (k === 'ar' ? ' class="ar"' : '') + '>' + l + '</b><small>' + esc(d) + '</small>' + (k === langue() ? '<em>' + I('ok') + '</em>' : '') + '</button>').join('') + '</div>';
  return entete('Apparence de l\'écran', 'Réglage propre à cet appareil') + onglets + corps;
};
/* ============ Banque graphique : images rangées par code et prompts prêts à copier ============ */
const PROMPTS = [["BP-01", "Fond noir et or", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo, no people. Deep matte black, two elegant curved gold (#F5A623) foil ribbons sweeping from the top left and bottom right, a thin gold border with rounded corners, a slot hole at the top centre, an empty round area in the upper middle for a photo, an empty band in the middle for a name, an empty white square at the bottom for a QR code, a thin strip of cyan, magenta, yellow and black at the very bottom. Premium, flat vector, print-ready, 300 dpi, front view."], ["BP-02", "Fond quadrichromie", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo, no people. White base with three bold diagonal bands of cyan #1EA0E6, magenta #E5007E and yellow #FFC400 crossing the upper half like overlapping ink layers, a thin matching wave at the bottom, slot hole at the top, empty round photo area, empty lower half for text and a QR code. Clean, modern, flat vector, print-ready."], ["BP-03", "Fond blanc et bleu sobre", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo. White background, a navy blue (#0B3A75) header band with a soft curved bottom edge, a thin yellow (#FFC400) line under it, very light grey dot pattern at 5% opacity, slot hole, empty round photo area overlapping the header, empty space below for name and QR code. Corporate, sober, flat vector, print-ready."], ["BP-04", "Fond papier kraft", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo. Realistic recycled kraft paper texture, a black ink brush stroke band across the top, small hand-drawn printer's crop marks in the corners, a thin dark brown frame, slot hole, empty round photo area, empty lower part for text and a QR code. Artisanal, warm, print-ready, high resolution."], ["BP-05", "Fond émeraude et or, motif arabe", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo, no people. Deep emerald green (#0B5E3A) with a subtle Islamic geometric star pattern at 10% opacity, an elegant gold (#D4AF37) arch shape framing an empty round photo area, thin gold border, slot hole, empty lower area for text and an empty white square for a QR code. Refined, flat vector, print-ready."], ["BP-06", "Fond dégradé magenta-violet", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo. Smooth gradient from magenta #E5007E at the top to deep violet #4A0D3A at the bottom, soft glowing light circles, a white rounded panel in the lower half left empty for text and a QR code, empty round photo area with a white ring, slot hole. Young, vibrant, flat vector, print-ready."], ["BP-07", "Fond bleu nuit géométrique", "Background design only for a vertical ID badge 54 x 86 mm, no text, no logo. Midnight blue (#0E1130) with fine gold low-poly geometric lines in the top corner, a thin gold frame, slot hole, empty round photo area with a gold ring, empty middle band for name and title, empty white square at the bottom for a QR code. Executive, elegant, flat vector, print-ready."], ["BP-08", "Verso commun noir et or", "Back side of a vertical ID badge 54 x 86 mm for \"DG Imprimerie\". Matte black background, the golden sunburst logo with \"DG IMPRIMERIE ABIDJAN\" centred, the words \"CARTE PROFESSIONNELLE\" in white capitals between two thin gold lines, below in light grey: \"Cette carte reste la propriété de DG Imprimerie. Si vous la trouvez, appelez le 07 48 83 01 52.\", a gold location pin with \"Abobo N'Dotré, Abidjan\", cyan magenta yellow curved ribbons at the bottom, slot hole at the top. Flat vector, print-ready."], ["BP-09", "Carte finie du PDG", "Vertical professional ID badge 54 x 86 mm for \"DG Imprimerie\", Abidjan. Matte black background with curved gold foil ribbons, slot hole at the top, the golden sunburst logo with \"DG IMPRIMERIE ABIDJAN\" at the top, a round photo frame with a thin gold ring in the centre, below it \"M. KONE HAROUN\" in bold white sans-serif, \"Président-directeur général\" in gold, a rounded pill \"Matricule DG-001\", an empty white square at the bottom for a QR code, a strip of cyan, magenta, yellow and black at the very bottom. Premium, flat vector, print-ready, front view, no mockup."], ["CV-01", "PDG noir et or (recto)", "Luxury horizontal business card 85 x 55 mm, front side. Matte black background with sweeping gold foil ribbons in two corners, on the left the golden sunburst logo with \"DG IMPRIMERIE ABIDJAN\" and its small CMYK strip, a thin vertical gold divider, on the right \"M. KONE HAROUN\" in elegant white serif, \"Président-directeur général\" in gold, a thin gold ornament line, a gold phone icon with \"07 48 83 01 52 · 01 03 73 17 05 · 05 05 37 69 06\" on three lines, a gold pin icon with \"Abobo N'Dotré, Abidjan\". Generous margins, flat vector, print-ready, front view, no mockup."], ["CV-02", "Verso services", "Back side of a horizontal business card 85 x 55 mm for \"DG Imprimerie\". White background, the logo centred at the top between two thin gold lines, two columns of services with small colourful icons: \"Impression et photocopie\", \"Cartes de visite et badges PVC\", \"Bulletins et documents scolaires\", \"Livres et mémoires reliés\", \"Flyers et affiches\", \"Carnets et factures NCR\", an empty white square with a black rounded border on the right for a QR code, a CMYK colour strip along the bottom edge. Clean, readable, flat vector, print-ready."], ["CV-03", "Blanc minimal (personnel)", "Minimal horizontal business card 85 x 55 mm for \"DG Imprimerie\". Pure white background, the logo small at top left, lots of empty space, a thin gold line at mid height, the text \"DG Imprimerie · Abobo N'Dotré, Abidjan · 07 48 83 01 52\" in small dark grey at the bottom, a tiny CMYK strip at the bottom right corner, an empty area on the right for the employee name added later. Swiss style, elegant, flat vector, print-ready."], ["CV-04", "Quadrichromie dynamique", "Modern horizontal business card 85 x 55 mm for \"DG Imprimerie\". Dark charcoal background with dynamic diagonal splashes of cyan, magenta and yellow ink on the left side, the logo in white and gold over them, on the right in white: \"DG Imprimerie\", \"Impression · Édition · Badges · Flyers\", phone \"05 05 37 69 06 (WhatsApp)\", address \"Abobo N'Dotré, Abidjan\". Energetic, high contrast, flat vector, print-ready."], ["CV-05", "Kraft et noir", "Horizontal business card 85 x 55 mm on realistic kraft paper texture, printed in black ink only with a touch of gold: the logo stamped at the left, a hand-drawn printer roller illustration, the text \"DG Imprimerie – le travail bien fait\", \"07 48 83 01 52\", \"Abobo N'Dotré, Abidjan\". Artisanal, warm, letterpress look, print-ready."], ["CV-06", "Verso paiement et WhatsApp", "Back side of a horizontal business card 85 x 55 mm for \"DG Imprimerie\". Black background, on the left a large empty white square with rounded corners for a QR code and the words \"Scannez pour payer par Wave\" in gold under it, on the right a green WhatsApp icon with \"05 05 37 69 06\", a phone icon with \"07 48 83 01 52\", and \"Commandez, payez, recevez\" in white. Clean, flat vector, print-ready."], ["CV-07", "Vert et or bilingue (écoles)", "Horizontal business card 85 x 55 mm for a Franco-Arab school in Abidjan. Deep green #0B5E3A with a subtle Islamic geometric pattern, gold ribbons in the corners, on the left a round white emblem with a green dome, minaret, open book and laurels and the words \"Institut Franco-Arabe – Abidjan\", on the right \"مدير المعهد\" in Arabic, \"M. le Directeur\" in white serif, a gold banner \"Institut Franco-Arabe\", phones \"07 48 83 01 52 · 01 03 73 17 05\", \"direction@ifaib.ci\", \"Abobo N'Dotré, Abidjan\", a small open book ornament at the bottom. Flat vector, print-ready."], ["CV-08", "Carte « atelier » photo", "Horizontal business card 85 x 55 mm for \"DG Imprimerie\". Full-bleed photo of a modern large-format printer printing a colourful image with CMYK ink bottles, darkened on the right with a black gradient, on which in white and gold: the logo, \"Votre imprimerie à Abobo\", \"07 48 83 01 52\". Photographic, professional, print-ready, 300 dpi."], ["FL-01", "Tous nos services", "A5 portrait promotional flyer for \"DG Imprimerie\", Abobo N'Dotré, Abidjan, Côte d'Ivoire. Black and gold theme with CMYK ribbons. Top: golden sunburst logo with \"DG IMPRIMERIE ABIDJAN\" and the headline \"L'imprimerie comme vous ne l'avez jamais vue\" in bold italic gold and white. Middle: a 3 x 2 grid of gold-framed tiles with realistic product photos and captions: \"Cartes de visite et cartes professionnelles\", \"Bulletins et documents scolaires\", \"Livres et mémoires reliés\", \"Flyers et affiches\", \"Badges et cartes PVC\", \"Carnets et factures NCR\". Bottom: a large-format printer with CMYK ink bottles, \"07 48 83 01 52\", \"05 05 37 69 06 (WhatsApp)\", \"Abobo N'Dotré, Abidjan, Côte d'Ivoire\", and an empty white square for a QR code. Professional, print-ready, 300 dpi, no mockup."], ["FL-02", "Rentrée scolaire", "A5 portrait flyer for \"DG Imprimerie\" back-to-school offer. White and royal blue with yellow accents, a blurred school building in the background, logo top left, headline \"Rentrée : vos documents scolaires prêts à temps\" in blue and yellow pills, a realistic arrangement of report booklets \"Bulletin de notes\", exercise books \"Cahier\", a student ID card \"Carte scolaire\" and \"Livret de notes\", a red starburst badge \"Bulletin A5 à partir de 150 F\", a box \"Nos solutions pour votre école\" with three check lines \"Impression de qualité et durable\", \"Formats adaptés aux établissements\", \"Livraison rapide à Abidjan\", contacts \"07 48 83 01 52\" and \"05 05 37 69 06\", \"Abobo N'Dotré, Abidjan\", an empty QR square. Print-ready, all text in French."], ["FL-03", "Livres et mémoires", "A5 portrait flyer for \"DG Imprimerie\" book and thesis printing. Elegant dark background, close-up photo of perfect-bound books and an open bound thesis on a wooden desk, gold headline \"Vos livres et mémoires, reliés avec soin\", three finishes with icons \"Reliure dos collé A4 : 1 000 F\", \"Reliure spirale : 500 F\", \"Couverture rigide sur devis\", contacts \"07 48 83 01 52\" and an empty QR square. Premium, print-ready."], ["FL-04", "Promo cartes de visite", "A5 portrait flyer for \"DG Imprimerie\" business card offer. Black background, a fan of premium business cards (black and gold, white minimal, kraft) on a dark marble surface, headline \"Vos cartes de visite, dès 100 F la carte\", a gold badge \"100 offertes pour 500 commandées\", three points \"Conception offerte\", \"Papier épais 350 g\", \"Prêtes en 48 h\", contacts \"07 48 83 01 52\" and an empty QR square. Luxury, print-ready."], ["FL-05", "Badges PVC", "A5 portrait flyer for \"DG Imprimerie\" PVC badge printing. Clean white and blue design, realistic PVC ID badges with blue lanyards for a company, a school and an event, headline \"Badges PVC personnalisés pour vos équipes et vos élèves\", points \"Photo, nom, QR code\", \"Impression couleur durable\", \"Porte-badge et cordon disponibles\", contacts \"07 48 83 01 52\" and an empty QR square. Modern, print-ready."], ["FL-06", "Carnets NCR et factures", "A5 portrait flyer for \"DG Imprimerie\" NCR carbonless books. Soft pink and yellow paper tones on a white background, realistic stacks of receipt books \"Quittance\", invoice books \"Facture\" and delivery notes \"Bon de livraison\" with your logo printed, headline \"Carnets de reçus et factures à votre nom\", badge \"2 500 F le carnet\", points \"Numérotés\", \"2 ou 3 feuillets autocopiants\", \"Logo et coordonnées imprimés\", contacts \"07 48 83 01 52\" and an empty QR square. Print-ready."], ["FL-07", "Impression express", "A5 portrait flyer for \"DG Imprimerie\" express printing and photocopy. Vivid orange and black, a fast-moving stack of paper coming out of a printer with motion lines, headline \"Impression et photocopie express\", price list in a clean table \"A4 : 25 F la page\", \"A3 : 75 F la page\", \"Scan : 50 F la page\", \"Plastification A4 : 200 F\", \"Saisie de texte : 1 000 F la page\", contacts \"07 48 83 01 52\" and an empty QR square. Bold, readable, print-ready."], ["FL-08", "Entreprises et administrations", "A5 portrait flyer for \"DG Imprimerie\" corporate services. Sober navy blue and white with a thin gold line, an office desk with branded letterheads, envelopes, business cards, folders and a roll-up banner, headline \"Votre image professionnelle, imprimée avec exigence\", points \"Papier à en-tête et enveloppes\", \"Chemises et dossiers\", \"Kakémonos et banderoles\", \"Devis rapide et facture normalisée\", contacts \"07 48 83 01 52 · 01 03 73 17 05\" and an empty QR square. Corporate, print-ready."], ["AF-01", "Kakémono 85 × 200 cm", "Vertical roll-up banner 85 x 200 cm for \"DG Imprimerie\", Abidjan. Black background with flowing gold ribbons and CMYK ink waves. Top third: large golden sunburst logo \"DG IMPRIMERIE ABIDJAN\" and the slogan \"L'imprimerie comme vous ne l'avez jamais vue\". Middle: six service icons in gold circles with labels \"Cartes de visite\", \"Bulletins scolaires\", \"Livres et mémoires\", \"Flyers et affiches\", \"Badges PVC\", \"Carnets NCR\". Lower third: realistic printed products arranged on a podium. Bottom: \"07 48 83 01 52 · 05 05 37 69 06\", \"Abobo N'Dotré, Abidjan\" and an empty white square for a QR code. Keep the bottom 15 cm free of text. Print-ready, high resolution."], ["AF-02", "Banderole de façade", "Horizontal outdoor banner 300 x 100 cm for the shop front of \"DG Imprimerie\". Black background, gold logo on the left, in the centre the words \"DG IMPRIMERIE\" in huge white bold letters and \"Impression · Édition · Badges · Flyers · Reliure\" in gold below, CMYK ink splash on the right, \"07 48 83 01 52\" in large yellow at the bottom right. Readable from 20 metres, very high contrast, print-ready."], ["AF-03", "Affiche A3 des tarifs", "A3 portrait poster for the shop window of \"DG Imprimerie\". Black and gold, logo at the top, title \"Nos tarifs\", a clean two-column price list with gold dotted leaders: \"Impression ou photocopie A4 : 25 F la page\", \"Impression ou photocopie A3 : 75 F la page\", \"Impression A5 : 15 F\", \"Scan : 50 F la page\", \"Plastification A4 : 200 F\", \"Reliure spirale : 500 F\", \"Reliure dos collé A4 : 1 000 F\", \"Cartes de visite : 100 F la carte\", \"Bulletin en livret A5 : 150 F\", \"Carnet NCR : 2 500 F\", \"Saisie de texte : 1 000 F la page\". Footer with \"07 48 83 01 52\" and an empty QR square. Very readable, print-ready."], ["AF-04", "Publication Facebook et WhatsApp", "Square social media post 1080 x 1080 px for \"DG Imprimerie\". Black background with gold ribbons, a 3D composition of business cards, school report booklets and a bound book floating, headline \"Imprimez avec DG Imprimerie\" in gold, subline \"Qualité · Rapidité · Prix justes\", a WhatsApp button shape \"05 05 37 69 06\", logo bottom left. Eye-catching, modern, high resolution."], ["AF-05", "Statut WhatsApp et TikTok", "Vertical story 1080 x 1920 px for \"DG Imprimerie\". Dynamic CMYK ink splashes on a black background, centre: a printer releasing a colourful print, big white text \"Vos impressions en 24 h\", gold subline \"Abobo N'Dotré, Abidjan\", at the bottom a rounded gold button \"Écrivez-nous : 05 05 37 69 06\", logo at the top. Leave the top 250 px and bottom 300 px free of important text. High resolution."], ["SC-01", "Couverture de bulletin A5", "A5 portrait cover for a school report booklet. White background, a royal blue and light blue curved wave at the bottom with a thin yellow line, a realistic illustration of a bright African primary school building with trees in the upper middle, a large empty rounded area at the top for the school logo and name, the title \"BULLETIN DE NOTES\" in bold navy blue, below it three dotted lines labelled \"Élève :\", \"Classe :\", \"Année scolaire :\". Clean, print-ready, 300 dpi."], ["SC-02", "Fond de carte scolaire", "Background design only for a horizontal student ID card 85 x 54 mm, no text, no logo, no people. White base with a blue and yellow curved band at the top and bottom, a faint pattern of books and pencils at 6% opacity, an empty rectangle on the left for a photo, empty lines on the right for name, class and school, an empty white square at the bottom right for a QR code. Friendly, flat vector, print-ready."], ["SC-03", "Couverture de cahier franco-arabe", "Cover of an A5 exercise book for a Franco-Arab school in Abidjan. Deep green #0B5E3A with a subtle Islamic geometric star pattern, a gold arch framing an empty area for the school emblem, the word \"CAHIER\" and the Arabic word \"كراسة\" in gold, a white label box with lines \"Nom :\", \"Classe :\", \"Matière :\", thin gold border. Elegant, print-ready."], ["SC-04", "Livret de notes collège", "A5 portrait cover for a secondary school grade booklet. Navy blue background with a thin gold frame and a subtle diagonal line pattern, an empty white circle at the top for the school logo, the title \"LIVRET DE NOTES\" in white capitals with \"Année scolaire 2026-2027\" in gold, an open book and graduation cap icon in gold line art, three white lines at the bottom \"Nom :\", \"Classe :\", \"Matricule :\". Formal, print-ready."], ["ST-01", "Détourer une photo", "Remove the background from the attached product photo and return a clean PNG with a fully transparent background. Keep the product exactly as it is (shape, colours, label, text), centred, sharp edges, soft natural shadow underneath, square 1:1 format, 1200 x 1200 px. Do not add, change or invent any text or detail."], ["ST-02", "Rame de papier A4", "Studio product photo of a ream of white A4 80 g paper in a blue and white glossy wrapper with a green accent stripe, the wrapper corner opened to show the stacked sheets, front three-quarter view, centred, on a fully transparent background, soft shadow, realistic, high detail, square 1:1, 1200 x 1200 px, PNG, no brand name, no text added."], ["ST-03", "Encres et cartouches", "Studio product photo of four refill ink bottles in cyan, magenta, yellow and black standing in a neat row with two printer ink cartridges in front, front view, centred, on a fully transparent background, soft shadow, realistic, high detail, square 1:1, 1200 x 1200 px, PNG, no brand name, no text added."], ["ST-04", "Consommables de reliure", "Studio product photo of binding supplies arranged together: a box of black plastic binding combs, a pack of clear PVC front covers, a stack of A4 laminating pouches and a roll of hot-melt glue sticks for a perfect binder, three-quarter view, centred, on a fully transparent background, soft shadow, realistic, square 1:1, 1200 x 1200 px, PNG, no brand name, no text added."]];
const CAT_GRAPH = [['BP', 'Cartes professionnelles', '#111'], ['CV', 'Cartes de visite', '#B8860B'], ['FL', 'Flyers', '#E5007E'], ['AF', 'Affiches et réseaux', '#1EA0E6'], ['SC', 'Documents scolaires', '#0B5E3A'], ['ST', 'Photos du stock', '#64748B'], ['AU', 'Autres', '#7C3AED']];
const graph = () => S.graphique || { items: [] };
const catDe = code => { const c = String(code || '').slice(0, 2).toUpperCase(); return CAT_GRAPH.some(x => x[0] === c) ? c : 'AU'; };
const srcGraph = (x, w) => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(x.drive) + '&sz=w' + (w || 600);
const sauverGraph = (patch, msg) => { S.graphique = Object.assign({}, graph(), patch); return ecrire(db.collection('parametres').doc('graphique').set(patch, { merge: true }), msg); };
PAGES.graphique = function () {
  if (!estAdmin() && role() !== 'editeur') return entete('Banque graphique', 'Réservé à la direction') + vide('bouclier', 'Accès réservé', 'Demandez à la direction.');
  const t = S.f.grT || 'images', c = S.f.grC || 'tout', G = graph(), L = (G.items || []).filter(x => c === 'tout' || catDe(x.code) === c);
  const ong = '<div class="ap-o">' + [['images', 'Mes images (' + (G.items || []).length + ')'], ['prompts', 'Prompts (' + PROMPTS.length + ')']].map(([k, l]) => '<button class="' + (t === k ? 'actif' : '') + '" data-act="gr-t" data-k="' + k + '">' + l + '</button>').join('') + '</div>';
  const puces = '<div class="gr-p">' + [['tout', 'Tout', '#555']].concat(CAT_GRAPH).map(([k, l, col]) => { const n = k === 'tout' ? (t === 'images' ? (G.items || []).length : PROMPTS.length) : (t === 'images' ? (G.items || []).filter(x => catDe(x.code) === k).length : PROMPTS.filter(x => catDe(x[0]) === k).length); return n || k === 'tout' ? '<button class="' + (c === k ? 'actif' : '') + '" data-act="gr-c" data-k="' + k + '" style="--c:' + col + '">' + (k === 'tout' ? '' : '<b>' + k + '</b>') + l + ' <span>' + n + '</span></button>' : ''; }).join('') + '</div>';
  let corps = '';
  if (t === 'images') {
    const fond = G.fondCarte;
    corps = '<div class="gr-act"><button class="btn btn-orange" data-act="gr-ajout">' + I('plus') + 'Déposer une image</button>' + (fond ? '<span class="gr-fond">' + I('ok') + 'Fond des cartes : ' + esc(((G.items || []).find(x => x.drive === fond) || {}).code || 'choisi') + '</span>' : '') + '</div>' +
      (L.length ? CAT_GRAPH.map(([k, l, col]) => { const M = L.filter(x => catDe(x.code) === k).sort((a, b) => String(a.code).localeCompare(String(b.code))); return M.length ? '<h3 class="ap-h" style="--c:' + col + '"><i class="gr-k">' + k + '</i>' + esc(l) + ' <span>' + M.length + '</span></h3><div class="gr-g">' + M.map(x => '<button class="gr-i' + (x.drive === fond ? ' fond' : '') + '" data-act="gr-voir" data-id="' + esc(x.id) + '"><span class="gr-im"><img alt="' + esc(x.titre || x.code) + '" loading="lazy" referrerpolicy="no-referrer" src="' + srcGraph(x, 400) + '"></span><b>' + esc(x.code) + '</b><small>' + esc(x.titre || '') + '</small>' + (x.drive === fond ? '<em>Fond des cartes</em>' : '') + '</button>').join('') + '</div>' : ''; }).join('')
        : '<div class="carte">' + vide('image', 'Aucune image pour l\'instant', 'Générez une image avec un prompt (onglet « Prompts »), puis déposez-la ici avec son code.') + '</div>');
  } else {
    const Q = PROMPTS.filter(x => c === 'tout' || catDe(x[0]) === c);
    corps = '<p class="muet ap-i">Touchez « Copier », collez dans le générateur d\'images (ChatGPT, Gemini…), puis déposez l\'image obtenue dans « Mes images » avec le même code. Vérifiez chaque lettre : les générateurs font des fautes. Un QR dessiné par l\'IA ne marche jamais : laissez le carré blanc.</p>' +
      CAT_GRAPH.map(([k, l, col]) => { const M = Q.filter(x => catDe(x[0]) === k); return M.length ? '<h3 class="ap-h"><i class="gr-k" style="--c:' + col + '">' + k + '</i>' + esc(l) + ' <span>' + M.length + '</span></h3><div class="gr-q">' + M.map(x => { const fait = (G.items || []).some(y => y.code === x[0]); return '<div class="gr-pr"><div class="gr-pt"><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span>' + (fait ? '<em>' + I('ok') + 'image déposée</em>' : '') + '</div><p>' + esc(x[2]) + '</p><div class="gr-pa"><button class="btn btn-clair btn-petit" data-act="gr-copier" data-k="' + x[0] + '">' + I('copier') + 'Copier</button><button class="btn btn-clair btn-petit" data-act="gr-ajout" data-k="' + x[0] + '">' + I('plus') + 'Déposer l\'image</button></div></div>'; }).join('') + '</div>' : ''; }).join('');
  }
  return entete('Banque graphique', 'Cartes, flyers, affiches : modèles et prompts rangés par code') + ong + puces + corps;
};
function formGraph(code) {
  const relie = !!lienSur(acc().relaisUrl), pr = PROMPTS.find(x => x[0] === code);
  modal({ titre: 'Déposer une image dans la banque', corps: '<form id="f-gr">' + champ('Image (PNG ou JPG)', '<input type="file" name="img" accept="image/*" required>') + (relie ? '' : '<p class="err">La banque Google Drive n\'est pas reliée : voir Messages et accueil.</p>') +
      '<div class="ligne-champs">' + champ('Code', input('code', code || '', 'required maxlength="10" placeholder="Ex. : BP-01" list="gr-codes"') + '<datalist id="gr-codes">' + PROMPTS.map(x => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>').join('') + '</datalist>') + champ('Titre', input('titre', pr ? pr[1] : '', 'maxlength="60"')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-gr">' + I('ok') + 'Déposer</button>',
    ouvert: (el, fermer) => { const f = $('#f-gr', el), b = $('#b-gr', el);
      $('[name=code]', f).onchange = e => { const q = PROMPTS.find(x => x[0] === e.target.value.trim().toUpperCase()); if (q && !v(f, 'titre')) $('[name=titre]', f).value = q[1]; };
      b.onclick = async () => { const fic = f.img.files[0], cd = v(f, 'code').toUpperCase(); if (!fic) return toast('Choisissez une image.', true); if (!cd) return toast('Donnez un code (ex. BP-01).', true);
        b.disabled = true; b.textContent = 'Envoi…';
        try { const id = await envoyerImageDrive(fic, 'graphique-' + cd, 'image'); const it = { id: 'g' + Date.now().toString(36), drive: id, code: cd, titre: v(f, 'titre') || cd, at: new Date().toISOString() };
          await sauverGraph({ items: (graph().items || []).concat(it) }, 'Image déposée'); journaliser('graphique', 'Banque graphique : ' + cd + ' déposé'); fermer(); page(); }
        catch (e) { b.disabled = false; b.textContent = 'Déposer'; toast('Erreur : ' + (e.message || e), true); } }; } });
}
function voirGraph(id) {
  const G = graph(), x = (G.items || []).find(y => y.id === id); if (!x) return; const pr = PROMPTS.find(q => q[0] === x.code), bp = catDe(x.code) === 'BP';
  modal({ titre: x.code + ' · ' + (x.titre || ''), large: true, corps: '<div class="gr-grand"><img alt="' + esc(x.titre || x.code) + '" referrerpolicy="no-referrer" src="' + srcGraph(x, 1600) + '"></div>' + (pr ? '<details class="guide-d"><summary>Le prompt utilisé</summary><p class="gr-ptxt">' + esc(pr[2]) + '</p></details>' : ''),
    pied: '<a class="btn btn-clair" href="https://drive.google.com/uc?export=download&id=' + encodeURIComponent(x.drive) + '" target="_blank" rel="noopener">' + I('telecharger') + 'Télécharger</a>' + (pr ? '<button class="btn btn-clair" data-act="gr-copier" data-k="' + x.code + '">' + I('copier') + 'Copier le prompt</button>' : '') +
      (bp && estAdmin() ? '<button class="btn btn-orange" data-act="gr-fond" data-id="' + esc(x.id) + '">' + I('equipe') + (G.fondCarte === x.drive ? 'Fond des cartes (actuel)' : 'Utiliser pour les cartes') + '</button>' : '') + (estAdmin() ? '<button class="btn btn-clair" data-act="gr-suppr" data-id="' + esc(x.id) + '">' + I('x') + 'Retirer</button>' : '') });
}
PAGES.parametres = function () {
  const e = ent(), a = estAdmin();
  return entete('Paramètres', 'Entreprise, compte et application') + cartePromotion() + (a ? carteWaveParam() : '') + '<a class="carte carte-pad ap-lien" href="#/apparence"><i>' + I('image') + '</i><span><b>Apparence de l\'écran</b><small>Banque de ' + MODELES.length + ' modèles, couleurs, style d\'affichage et langue</small></span>' + I('chevron') + '</a>' +
    '<div class="grille g2"><div class="carte carte-pad"><h2>Informations de l\'imprimerie</h2><p class="muet" style="margin-top:-6px">Elles apparaissent sur les devis, factures et reçus.</p><form id="f-ent">' +
    champ('Nom', input('nom', e.nom, a ? '' : 'disabled')) + champ('Adresse', input('adresse', e.adresse, a ? '' : 'disabled')) +
    '<div class="ligne-champs">' + champ('Téléphone', input('tel', e.tel, (a ? '' : 'disabled ') + 'type="tel"')) + champ('E-mail', input('email', e.email, (a ? '' : 'disabled ') + 'type="email"')) + '</div>' +
    champ('RCCM / N° contribuable', input('rccm', e.rccm, a ? '' : 'disabled')) + champ('Message en bas des documents', input('pied', e.pied, a ? '' : 'disabled')) +
    (a ? '<button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer</button>' : '') + '</form></div>' +
    '<div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>Mon compte</h2><div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><div class="avatar" style="width:46px;height:46px;font-size:17px">' + esc(initiales(S.profil.nom)) + '</div><div><div class="fort">' + esc(S.profil.nom) + '</div><div class="muet">' + esc(S.profil.email || S.user.email) + ' · ' + esc(ROLES[S.profil.role]) + '</div></div></div>' +
    '<div class="actions">' + btn('Changer mon mot de passe', 'reset-mdp', 'btn-clair') + btn('Changer d\'utilisateur', 'changer-util', 'btn-clair') + btn('Se déconnecter', 'deconnexion', 'btn-noir', 'sortie') + '</div>' +
    '<label class="check" style="margin-top:14px"><input type="checkbox" data-aide-bascule' + (aideActive() ? ' checked' : '') + '> Afficher les points d\'aide « ? » à côté des mentions</label></div>' +
    '<div class="carte carte-pad"><h2>Installer l\'application</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Sur PC (Chrome ou Edge) : icône d\'installation dans la barre d\'adresse. Sur Android : menu ⋮ puis « Ajouter à l\'écran d\'accueil » ou « Installer l\'application ».</p>' +
    (S.installPrompt ? btn('Installer maintenant', 'installer', 'btn-orange', 'installer') : '') + '</div>' +
    (a ? '<div class="carte carte-pad"><h2>Calcul des prix</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Main-d\'œuvre ' + fcfa(tarif().tauxHoraire) + ' / h · frais généraux ' + fq(tarif().fraisPct) + ' % · marge ' + fq(tarif().margePct) + ' % · gâche ' + fq(tarif().gachePct) + ' % · arrondi ' + fcfa(tarif().arrondi) + '</p>' + '<div class="actions">' + btn('Modifier les paramètres de calcul', 'tarif', 'btn-clair', 'calcul') + btn('Remises spéciales et livraison', 'remises-zones', 'btn-clair', 'plus') + '</div></div>' : '') +
    (a ? '<div class="carte carte-pad"><h2>Sauvegarde</h2><p class="muet" style="margin-top:-6px;line-height:1.5">Téléchargez une copie complète de vos données (à faire chaque mois et à garder sur clé USB ou Google Drive).</p>' + btn('Télécharger la sauvegarde', 'sauvegarde', 'btn-clair', 'telecharger') + '</div>' : '') + '</div></div>';
};
/* Paramètres rangés en onglets : on ne cherche plus dans une longue page */
const ONGLETS_PAR = [['imp', 'Imprimerie', ['Informations de l\'imprimerie', 'Paiement Wave Business', 'Calcul des prix']], ['compte', 'Mon compte', ['Mon compte']], ['appli', 'Application', ['Apparence de l\'écran', 'Installer l\'application']], ['donnees', 'Données', ['Sauvegarde']]];
function rangerParametres(c) {
  const cartes = $$('.carte', c).filter(x => !x.closest('.modal')), titre = x => { const h = x.querySelector('h2, b'); return h ? h.textContent.trim() : ''; };
  const ong = ONGLETS_PAR.filter(o => cartes.some(x => o[2].some(t => titre(x).indexOf(t) === 0)));
  if (!ong.length) return;
  let t = S.f.parT && ong.some(o => o[0] === S.f.parT) ? S.f.parT : ong[0][0];
  const zone = document.createElement('div'); zone.className = 'par-z';
  const barre = document.createElement('div'); barre.className = 'ap-o par-o';
  barre.innerHTML = ong.map(o => '<button data-k="' + o[0] + '">' + o[1] + '</button>').join('');
  const autres = cartes.filter(x => !ONGLETS_PAR.some(o => o[2].some(tt => titre(x).indexOf(tt) === 0)));
  const ent = $('.entete', c); ent.after(barre); barre.after(zone);
  cartes.forEach(x => zone.appendChild(x)); $$('.grille', c).forEach(g => { if (!g.children.length) g.remove(); }); $$('div', c).forEach(d => { if (d.parentNode === c && d !== zone && d !== barre && !d.classList.contains('entete') && !d.children.length) d.remove(); });
  const montrer = () => { $$('button', barre).forEach(b => b.classList.toggle('actif', b.dataset.k === t)); const o = ong.find(x => x[0] === t);
    cartes.forEach(x => { x.hidden = autres.indexOf(x) >= 0 ? t !== 'compte' : !o[2].some(tt => titre(x).indexOf(tt) === 0); }); };
  barre.onclick = e => { const b = e.target.closest('button'); if (!b) return; t = S.f.parT = b.dataset.k; montrer(); };
  montrer();
}
POST.parametres = c => {
  rangerParametres(c);
  const f = $('#f-ent', c); if (!f || !estAdmin()) return;
  const fw = $('#f-wave', c), wf = $('#wave-fichier', c);
  if (wf) wf.onchange = async () => { const file = wf.files[0]; if (!file) return; try { const t = await lireQrImage(file); if (!t) return toast('Aucun QR code lu sur cette image. Essayez une image plus nette, bien cadrée.', true); fw.querySelector('[name=waveLien]').value = t; toast('QR code lu. Vérifiez le lien puis enregistrez.'); } catch (e) { toast('Image illisible.', true); } };
  if (fw) fw.onsubmit = async e => { e.preventDefault(); const l = v(fw, 'waveLien'); let ok = !l; try { const x = new URL(l); ok = x.protocol === 'https:' && /(^|\.)wave\.com$/i.test(x.hostname); } catch (err) { /* lien non valable */ }
    if (!ok) return toast('Ce lien n\'est pas un lien de paiement Wave (il doit commencer par https:// et finir par wave.com).', true);
    S.params = Object.assign({}, S.params, { waveLien: l }); await ecrire(db.collection('parametres').doc('entreprise').set({ waveLien: l }, { merge: true })); journaliser('prix', l ? 'QR code Wave Business enregistré' : 'QR code Wave Business retiré'); majWaveQr(); toast(l ? 'QR code Wave enregistré' : 'QR code Wave retiré'); page(); };
  f.onsubmit = e => { e.preventDefault(); const d = {}; ['nom', 'adresse', 'tel', 'email', 'rccm', 'pied'].forEach(k => d[k] = v(f, k)); ecrire(db.collection('parametres').doc('entreprise').set(d, { merge: true })); S.params = Object.assign({}, S.params, d); toast('Informations enregistrées'); };
};
const tuilesAccueil = () => affActuel() !== 'tuiles' && !(pcAct() === 'mosaique' && document.documentElement.classList.contains('pc') && window.innerWidth > 900) ? '' : '<div class="menu-plus tuiles-accueil">' + NAV.filter(n => n.id !== 'tableau' && peut(n.id)).map(n => '<a href="#/' + n.id + '" style="--c:' + (COUL_NAV[n.id] || '') + '">' + I(n.ic) + '<span>' + n.lib + '</span></a>').join('') + '</div>';
const RUBRIQUES = [
  { k: 'tdb', lib: 'Tableau de bord', ic: 'accueil', c: '#2563EB', sous: 'Accueil, rapports, alertes et activité du jour', p: ['tableau', 'moi', 'rapports'] },
  { k: 'ventes', lib: 'Ventes et clientèle', ic: 'comptoir', c: '#059669', sous: 'Comptoir, commandes, devis, clients, catalogue, tarifs et vitrine en ligne', p: ['comptoir', 'devis', 'commandes', 'clients', 'catalogue', 'vitrine'] },
  { k: 'prod', lib: 'Production et logistique', ic: 'atelier', c: '#7C3AED', sous: 'Atelier, réalisations, livraisons et suivi des travaux', p: ['production', 'realisations', 'livraisons'] },
  { k: 'fin', lib: 'Finance et comptabilité', ic: 'facture', c: '#EA7C0C', sous: 'Facturation, caisse, dépenses, finances du groupe et calculateur', p: ['encaissements', 'facturation', 'caisse', 'finances', 'calculateur'] },
  { k: 'stock', lib: 'Stocks et approvisionnement', ic: 'stock', c: '#0891B2', sous: 'Stock, achats, fournisseurs et consommables', p: ['stock'] },
  { k: 'groupe', lib: 'Groupe et développement', ic: 'ecole', c: '#DB2777', sous: 'DG Éditions, établissements, projet d\'école, éducation, cellule scientifique', p: ['editions', 'etablissements', 'chantier', 'education', 'cellule'] },
  { k: 'admin', lib: 'Administration et direction', ic: 'bouclier', c: '#4F46E5', sous: 'Équipe, pointage, cartes, banque graphique, messages, espace PDG et paramètres', p: ['equipe', 'pointage', 'graphique', 'messages', 'pdg', 'parametres'] }
];
const libPage = id => id === 'moi' ? (role() === 'pdg' ? 'Mon espace PDG' : 'Mon espace') : ((NAV.find(n => n.id === id) || {}).lib || id);
const icPage = id => id === 'moi' ? 'equipe' : ((NAV.find(n => n.id === id) || {}).ic || 'accueil');
const okPage = id => id === 'moi' ? !!S.user : !!NAV.find(n => n.id === id) && peut(id);
/* Pages les plus ouvertes sur cet appareil */
function noterVisite(r) { if (r === 'plus' || r === 'tableau') return; try { const f = JSON.parse(localStorage.getItem('dg-freq') || '{}'); f[r] = (f[r] || 0) + 1; localStorage.setItem('dg-freq', JSON.stringify(f)); } catch (e) { /* rien */ } }
function pagesFrequentes() {
  let f = {}; try { f = JSON.parse(localStorage.getItem('dg-freq') || '{}'); } catch (e) { /* rien */ }
  const parDefaut = ['comptoir', 'commandes', 'caisse', 'production', 'clients', 'stock', 'pointage'];
  return Object.keys(f).sort((a, b) => f[b] - f[a]).concat(parDefaut).filter((x, i, t) => t.indexOf(x) === i && okPage(x)).slice(0, 4);
}
function outilsPlus() {
  const R = acc().reseaux || {}, fb = lienSur(R.facebook), l = (ic, c, t, st, attr) => '<a class="ou-l" ' + attr + '><i style="--c:' + c + '">' + I(ic) + '</i><span><b>' + t + '</b>' + (st ? '<small>' + st + '</small>' : '') + '</span>' + I('chevron') + '</a>';
  const mat = S.user ? ficheDe(S.user.uid).mat : '';
  return '<h2 class="plus-h">Réglages et outils</h2><div class="ou">' +
    l('image', '#1B1F4B', 'Apparence de l\'écran', MODELES.length + ' modèles au choix, couleurs, style', 'href="#/apparence"') +
    l('mega', '#0A7F58', 'Langue de l\'application', 'Français · العربية · English', 'href="#/apparence" data-act="ap-t" data-k="langue"') +
    l('equipe', '#9F1239', 'Ma carte professionnelle', mat ? esc(mat) : 'Mon espace et ma carte', 'href="#/moi"') +
    (peut('vitrine') ? l('vitrine', '#0E7490', 'Espace visiteur', 'La page publique de l\'imprimerie', 'href="#/vitrine"') : '') +
    (fb ? l('message', '#1877F2', 'Page Facebook de l\'imprimerie', '', 'href="' + esc(fb) + '" target="_blank" rel="noopener"') : '') +
    '<button class="ou-l" data-act="guide"><i style="--c:#4F46E5">' + I('livre') + '</i><span><b>Aide et guide d\'utilisation</b><small>Toutes les fiches d\'aide, page par page</small></span>' + I('chevron') + '</button>' +
    l('reglages', '#475569', 'Paramètres', 'Imprimerie, compte, sécurité', 'href="#/parametres"') +
    l('livre', '#B26A00', 'Guide de l\'application', 'Avant-propos, formation en images, affiches QR', 'href="#/guide"') +
    '<button class="ou-l" data-act="actualiser"><i style="--c:#0F6B3C">' + I('actualiser') + '</i><span><b>Actualiser l\'application</b><small>Recharger et prendre la dernière version</small></span>' + I('chevron') + '</button>' +
    '<button class="ou-l" data-act="changer-util"><i style="--c:#0E7490">' + I('equipe') + '</i><span><b>Changer d\'utilisateur</b><small>Fermer ma session pour un autre collaborateur</small></span>' + I('chevron') + '</button>' +
    '<button class="ou-l ou-s" data-act="deconnexion"><i style="--c:#B42318">' + I('sortie') + '</i><span><b>Se déconnecter</b></span></button></div>';
}
PAGES.plus = function () {
  const rub = (r, i) => { const L = r.p.filter(okPage); if (!L.length) return '';
    return '<section class="rub" style="--c:' + r.c + '"><header><i>' + I(r.ic) + '</i><span><b>' + (i + 1) + '. ' + esc(r.lib) + '</b><small>' + esc(r.sous) + '</small></span><em>' + L.length + ' page' + (L.length > 1 ? 's' : '') + '</em></header>' +
      '<div class="rub-l">' + L.map(id => '<a href="#/' + id + '"><i>' + I(icPage(id)) + '</i><span>' + esc(libPage(id)) + '</span></a>').join('') + '</div></section>'; };
  return '<div class="plus-p"><h2 class="plus-h"><span class="et">★</span>Mes pages fréquentes</h2><div class="freq">' + pagesFrequentes().map(id => { const r = RUBRIQUES.find(x => x.p.indexOf(id) >= 0) || RUBRIQUES[0]; return '<a href="#/' + id + '" style="--c:' + r.c + '"><i>' + I(icPage(id)) + '</i><span>' + esc(libPage(id)) + '</span></a>'; }).join('') + '</div>' +
    '<h2 class="plus-h">Toutes les rubriques</h2>' + RUBRIQUES.map(rub).join('') + outilsPlus() + '</div>';
};

/* ============ LOT 1 · Moteur de prix ============ */
const TARIF_DEF = { tauxHoraire: 1500, fraisPct: 10, margePct: 35, gachePct: 3, arrondi: 50, urgencePct: 25, acomptePct: 50, margeMinPct: 10 };
const tarif = () => Object.assign({}, TARIF_DEF, S.tarif || {});
const REMISES_DEF = [{ nom: 'Ancien client', pct: 10 }, { nom: 'École partenaire', pct: 15 }, { nom: 'Promotion du moment', pct: 5 }];
const ZONES_DEF = [{ nom: 'Retrait sur place', prix: 0 }, { nom: 'Abobo', prix: 500 }, { nom: 'Adjamé, Anyama, Cocody', prix: 1000 }, { nom: 'Autres communes d\'Abidjan', prix: 2000 }];
const remisesSpe = () => (S.tarif && Array.isArray(S.tarif.remises) ? S.tarif.remises : REMISES_DEF).filter(r => r && r.nom && num(r.pct) > 0);
const zonesLiv = () => (S.tarif && Array.isArray(S.tarif.zones) ? S.tarif.zones : ZONES_DEF).filter(z => z && z.nom);
const livOfferteDes = () => S.tarif && S.tarif.livOfferteDes != null ? num(S.tarif.livOfferteDes) : 50000;
function formRemisesZones() {
  const pdg = estPDG(), R = remisesSpe().concat([{}, {}, {}]).slice(0, Math.max(6, remisesSpe().length + 2)), Z = zonesLiv().concat([{}, {}]).slice(0, Math.max(6, zonesLiv().length + 2));
  modal({
    titre: 'Remises spéciales et livraison',
    corps: '<form id="f-rz"><p class="lbl">Remises spéciales du directeur général</p><p class="muet" style="margin:-4px 0 10px;line-height:1.5">Le caissier les choisit au comptoir, sans demander d\'accord : elles sont autorisées d\'avance par vous.' + (pdg ? '' : ' Seul le PDG peut les modifier.') + '</p>' +
      '<div class="paliers">' + R.map((r, i) => '<div class="rl"><input name="rn' + i + '" placeholder="Nom (ex. Ancien client)" value="' + esc(r.nom || '') + '"' + (pdg ? '' : ' disabled') + ' aria-label="Nom de la remise"><span class="muet">−</span><input name="rp' + i + '" inputmode="decimal" value="' + esc(r.pct || '') + '"' + (pdg ? '' : ' disabled') + ' aria-label="Pourcentage"><span class="muet">%</span></div>').join('') + '</div>' +
      '<p class="lbl" style="margin-top:16px">Zones de livraison</p><div class="paliers">' + Z.map((z, i) => '<div class="rl"><input name="zn' + i + '" placeholder="Zone (ex. Abobo)" value="' + esc(z.nom || '') + '" aria-label="Zone"><input name="zp' + i + '" inputmode="numeric" value="' + esc(z.prix != null && z.nom ? z.prix : '') + '" aria-label="Prix"><span class="muet">F</span></div>').join('') + '</div>' +
      champ('Livraison offerte à partir de (F) · 0 = jamais', input('livOfferteDes', livOfferteDes(), 'inputmode="numeric"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-rz">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-rz', el).onclick = () => { const f = $('#f-rz', el), d = {};
      if (pdg) d.remises = R.map((_, i) => ({ nom: v(f, 'rn' + i), pct: num(v(f, 'rp' + i)) })).filter(r => r.nom && r.pct > 0 && r.pct < 100);
      d.zones = Z.map((_, i) => ({ nom: v(f, 'zn' + i), prix: num(v(f, 'zp' + i)) })).filter(z => z.nom);
      d.livOfferteDes = num(v(f, 'livOfferteDes'));
      ecrire(db.collection('parametres').doc('tarif').set(d, { merge: true })); S.tarif = Object.assign({}, S.tarif, d);
      journaliser('prix', 'Remises spéciales et zones de livraison modifiées'); fermer(); toast('Enregistré'); page(); }; }
  });
}
const article = id => S.data.stock.find(a => a.id === id);
const puArticle = a => !a ? 0 : (num(a.prixUnitaire) || num(a.prixAchat));
/* Arrondi commercial : au pas choisi, mais à 5 F près pour les petits montants (une photocopie reste à 25 F, pas 50 F) */
const arrondir = (x, pas) => { pas = num(pas) || 1; if (x < pas * 10) pas = Math.min(pas, x < 100 ? 5 : 25); return Math.ceil(Math.round(x * 100) / 100 / pas) * pas; };
const fq = x => (Math.round(x * 100) / 100).toLocaleString('fr-FR');
const aRecette = p => { const k = (p && p.calc) || {}; return !!((k.papiers || []).length || k.encreNB || k.encreCoul || (k.unites || []).length || num(k.minutes) || num(k.minutesFixe) || (k.options || []).length); };
function prixPalier(p, q, coul) {
  let pu = num(coul ? p.prixCouleur : p.prix);
  ((coul ? p.paliersCouleur : p.paliers) || []).filter(x => num(x.min) > 0 && num(x.prix) > 0).sort((a, b) => num(a.min) - num(b.min)).forEach(x => { if (q >= num(x.min)) pu = num(x.prix); });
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
  const pub = prixPalier(p, nbUnites, bicolore && cfg.couleur && num(p.prixCouleur) > 0) * nbUnites * urg;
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
  const maj = Object.assign({ statut: s, updatedAt: now(), historique: FV.arrayUnion(H('commandes', 'Statut : ' + s, { statut: s, details: [{ champ: 'Statut', avant: c.statut || '', apres: s }] })) }, extra || {});
  tracer('commandes', 'Changement de statut', c.numero, [{ champ: 'Statut', avant: c.statut || '', apres: s }]);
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
/* Suivi individuel des prestations : chaque ligne a son statut ; la commande avance d'elle-même (jamais en arrière) */
const STATUTS_L = ['à préparer', 'en attente', 'en production', 'en finition', 'terminée'];
const RANG_L = { 'à préparer': 0, 'en attente': 0, 'en production': 3, 'en finition': 4, 'terminée': 5, livrée: 5 };
const statutL = l => num(l.qte) > 0 && num(l.livre) >= num(l.qte) ? 'livrée' : (l.statut || 'à préparer');
const BADGE_L = { 'à préparer': 'b-gris', 'en attente': 'b-orange', 'en production': 'b-bleu', 'en finition': 'b-violet', 'terminée': 'b-vert', livrée: 'b-violet' };
const avancementL = c => { const L = (c.lignes || []).filter(l => !LIGNE_HORS(l)); return { n: L.length, faites: L.filter(l => RANG_L[statutL(l)] >= 5).length }; };
function majStatutLigne(c, i, st) {
  const lignes = (c.lignes || []).map((l, j) => j === i ? Object.assign({}, l, { statut: st, statutLe: new Date().toISOString(), statutPar: S.profil.nom }) : l);
  const L = lignes.filter(l => !LIGNE_HORS(l)), rang = L.length ? Math.min(...L.map(l => RANG_L[statutL(l)] || 0)) : 0, cur = ETAPES.indexOf(c.statut);
  ecrire(db.collection('commandes').doc(c.id).update({ lignes, updatedAt: now(), historique: FV.arrayUnion(H('commandes', (lignes[i].designation || 'prestation') + ' : ' + st, { details: [{ champ: lignes[i].designation || 'Prestation', avant: statutL(c.lignes[i] || {}), apres: st }] })) }));
  tracer('commandes', 'Statut d\'une prestation', c.numero, [{ champ: lignes[i].designation || 'Prestation', avant: statutL(c.lignes[i] || {}), apres: st }]);
  const c2 = Object.assign({}, c, { lignes });
  if (rang > cur && rang <= ETAPES.indexOf('prête') && c.accordPlancher !== 'attente' && c.accordPlancher !== 'refuse') setTimeout(() => passerEtape(c2, ETAPES[rang]), 120);
  else toast((lignes[i].designation || 'Prestation') + ' : ' + st);
}
async function passerEtape(c, s) {
  changerStatut(c, s);
  toast('Statut : ' + s + (!c.stockDeduit && ETAPES.indexOf(s) >= ETAPES.indexOf('impression') && (c.lignes || []).some(l => l.conso && Object.keys(l.conso).length) ? ' · stock mis à jour' : ''));
  if (s === 'prête' && c.clientTel && await confirmer('La commande ' + c.numero + ' est prête. Prévenir le client sur WhatsApp ?', 'Prévenir le client')) whatsapp(c, 'prete');
}

/* ============ Comptoir : moteur commun des devis et des commandes ============ */
/* Sept familles de prestations ; la famille se déduit du service, ou se fixe dans le catalogue */
const FAMILLES_PRS = [['A', 'Impression'], ['B', 'Conception graphique'], ['C', 'Reliure et finition'], ['D', 'Photocopie et numérisation'], ['E', 'Fournitures et matériel'], ['F', 'Services administratifs et documentaires'], ['G', 'Autres prestations']];
const libFam = k => (FAMILLES_PRS.find(f => f[0] === k) || ['', ''])[1];
function familleDe(p) {
  if (!p) return 'G';
  if (p.famille && FAMILLES_PRS.some(f => f[0] === p.famille)) return p.famille;
  const n = norm(p.nom || p.designation || ''), t = n + ' ' + norm(p.categorie || '');
  if (/^photocopie|scan|numeris/.test(n)) return 'D';
  if (/conception|maquette|graphi|logo|design/.test(t)) return 'B';
  if (/reliure|plastif|finition|pellicul|agrafage|massicot/.test(t) && !/livre|bulletin|memoire|brochure/.test(n)) return 'C';
  if (/redaction|saisie|mise en forme|traitement de texte|traduction|demarche|formulaire/.test(t)) return 'F';
  if (/fourniture|papeterie|vente|materiel|rame|stylo|enveloppe|chemise|classeur/.test(t)) return 'E';
  if (/impression|imprim|photocopie|carte|bulletin|livre|brochure|grand format|banderole|affiche|flyer|kakemono|scolaire|memoire|carnet|calendrier|sticker|autocollant|bache|textile|t-shirt|objet/.test(t)) return 'A';
  return 'G';
}
const CPT_VIDE = () => ({ clientNom: '', clientTel: '', fam: '', q: '', serviceId: '', cfg: null, lignes: [], remise: '', remiseSpe: '', zone: '', dateLivraison: '', acompte: '', mode: 'Espèces', notes: '', ouvert: false, priorite: 'normale', validite: '', frais: '', fichiers: [], ouv: {} });
/* Brouillon enregistré automatiquement sur cet appareil (7 jours), pour ne jamais perdre une saisie */
function brouillonCpt() {
  try { const b = JSON.parse(localStorage.getItem('dg-cpt-brouillon') || 'null'); if (!b || !b.k || (S.user && b.par && b.par !== S.user.uid) || Date.now() - num(b.at) > 7 * 864e5) return null; return (b.k.lignes || []).length || b.k.clientNom ? b : null; } catch (e) { return null; }
}
function cptSauver() {
  try { const k = S.cpt; if (!k || (!k.lignes.length && !String(k.clientNom || '').trim())) localStorage.removeItem('dg-cpt-brouillon'); else localStorage.setItem('dg-cpt-brouillon', JSON.stringify({ vise: S.cptVise || '', k: Object.assign({}, k, { serviceId: '', cfg: null }), at: Date.now(), par: S.user ? S.user.uid : '' })); } catch (e) { /* mémoire pleine : on continue */ }
}
const cptOublier = () => { try { localStorage.removeItem('dg-cpt-brouillon'); } catch (e) { /* rien */ } };
function cptInit() {
  if (!S.cpt) {
    const b = brouillonCpt();
    if (b) { S.cpt = Object.assign(CPT_VIDE(), b.k, { serviceId: '', cfg: null }); if (!S.cptVise) S.cptVise = b.vise || ''; S.cptRepris = true; }
    else S.cpt = CPT_VIDE();
  }
  const k = S.cpt; if (!k.fichiers) k.fichiers = []; if (!k.ouv) k.ouv = {}; if (k.fam && !FAMILLES_PRS.some(f => f[0] === k.fam)) k.fam = '';
  return k;
}
/* Remise par prestation : le prix unitaire devient le prix net, pour que factures et reçus restent justes */
function cptRemise(l) {
  const q = Math.max(1e-9, num(l.qte) || 1);
  if (l.brut == null) l.brut = montantLigne(l) + num(l.remiseL);
  const rl = Math.min(num(l.remiseL), num(l.brut));
  l.remiseL = rl; l.montant = Math.max(0, Math.round(num(l.brut) - rl)); l.pu = Math.round(l.montant / q * 100) / 100;
  return l;
}
/* Reprendre une ancienne opération (ou dupliquer un devis) : client et prestations, au prix du jour */
function cptDepuis(c) {
  const k = S.cpt = CPT_VIDE();
  k.clientNom = c.clientNom || ''; k.clientTel = c.clientTel || ''; k.notes = c.notes || ''; k.priorite = c.priorite || 'normale';
  k.lignes = (c.lignes || []).filter(l => !/^(Livraison · |Frais supplémentaires)/.test(l.designation || '')).map(l => {
    const p = l.produitId && S.data.produits.find(x => x.id === l.produitId);
    if (p && l.config && p.actif !== false) { const n = cptLigneDe(p, JSON.parse(JSON.stringify(l.config))); n.carac = l.carac || ''; if (!n.montant) { n.montant = montantLigne(l); n.pu = num(l.pu); n.prixManuel = true; } return n; }
    return { designation: l.designation, qte: num(l.qte) || 1, pu: num(l.puBrut || l.pu), montant: Math.round((num(l.qte) || 1) * num(l.puBrut || l.pu)), prixManuel: true, famille: l.famille || familleDe(l), carac: l.carac || '' };
  });
  cptSauver();
}
function cptReprendre() {
  const base = S.data.commandes.slice().sort((a, b) => (toDate(b.createdAt) || 0) - (toDate(a.createdAt) || 0));
  const liste = q => base.filter(c => !q || norm([c.numero, c.clientNom, resumeLignes(c)].join(' ')).indexOf(norm(q)) >= 0).slice(0, 40).map(c => '<button class="item" data-rep="' + c.id + '"><div class="haut"><div><div class="titre">' + esc(c.clientNom) + '</div><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + '</div></div><div class="fort num">' + fcfa(c.total) + '</div></div></button>').join('') || '<p class="muet">Aucune opération trouvée.</p>';
  modal({
    titre: 'Reprendre une ancienne opération',
    corps: '<p class="muet" style="margin-top:0">Le client et les prestations sont recopiés au prix du jour. L\'opération d\'origine ne change pas.</p><label class="recherche" style="margin-bottom:10px">' + I('loupe') + '<input id="rep-q" type="search" placeholder="Client, numéro, prestation…" aria-label="Rechercher"></label><div class="liste-rep" id="rep-l">' + liste('') + '</div>',
    pied: '<button class="btn btn-clair" data-ferme>Fermer</button>',
    ouvert: (el, fermer) => {
      const q = $('#rep-q', el); q.oninput = () => { $('#rep-l', el).innerHTML = liste(q.value); };
      el.addEventListener('click', async e => {
        const b = e.target.closest('[data-rep]'); if (!b) return;
        const c = S.data.commandes.find(x => x.id === b.dataset.rep); if (!c) return;
        if (S.cpt && S.cpt.lignes.length && !await confirmer('Remplacer le panier en cours par ' + c.numero + ' ?', 'Remplacer')) return;
        fermer(); cptDepuis(c); if (S.route === 'comptoir') page(); else location.hash = '#/comptoir';
        toast('Opération ' + c.numero + ' reprise : vérifiez puis enregistrez');
      });
    }
  });
}
/* Pièces jointes du dossier (photo, PDF, Word, Excel), rangées dans le Google Drive de l'entreprise */
const TYPES_DOC = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const lireDataURL = f => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(new Error('Lecture du fichier impossible')); r.readAsDataURL(f); });
async function envoyerDocDrive(file, nom) {
  const url = lienSur(acc().relaisUrl); if (!url) throw new Error('Le Google Drive de l\'entreprise n\'est pas encore relié (Paramètres).');
  const ext = (String(file.name).split('.').pop() || '').toLowerCase(), image = /^image\//.test(file.type) || /^(jpe?g|png|webp|heic)$/.test(ext);
  let data;
  if (image) data = await compresserImage(file);
  else {
    const mime = TYPES_DOC[ext]; if (!mime) throw new Error('Type non accepté : images, PDF, Word ou Excel.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Fichier trop lourd (10 Mo au plus).');
    data = (await lireDataURL(file)).replace(/^data:[^;]*;base64,/, 'data:' + mime + ';base64,');
  }
  const jeton = S.user.getIdToken ? await S.user.getIdToken() : '';
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'document', jeton, nom: String(nom || 'document').slice(0, 80), data }) });
  const j = await r.json(); if (!j || !j.ok || !j.id) throw new Error((j && j.erreur) || 'Envoi refusé'); return j.id;
}
/* Dictée d'une commande : le téléphone transcrit (gratuit), l'application reconnaît les prestations du catalogue.
   Rien n'est ajouté sans validation ; ce qui est incertain est signalé et décoché. */
const NB_MOTS = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, mille: 1000 };
function nombreMots(t) {
  return t.replace(/\b((?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cent|cents|mille)(?:[\s-]+(?:et[\s-]+)?(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cent|cents|mille))*)\b/gi, m => {
    let tot = 0, cur = 0; m.toLowerCase().split(/[\s-]+/).filter(w => w !== 'et').forEach(w => { const v = NB_MOTS[w]; if (v === 100) cur = (cur || 1) * 100; else if (v === 1000) { tot += (cur || 1) * 1000; cur = 0; } else cur += v; });
    return String(tot + cur);
  });
}
const MOTS_VIDES = new Set(['de', 'des', 'du', 'la', 'le', 'les', 'en', 'a', 'au', 'aux', 'pour', 'et', 'ou', 'par', 'sur', 'avec', 'un', 'une', 'd', 'l', 'f', 'cfa', 'francs', 'franc', 'fcfa', 'exemplaires', 'exemplaire', 'pieces', 'piece', 'unites', 'unite', 'apporte', 'document']);
const motsDe = t => norm(t).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w && !MOTS_VIDES.has(w)).map(w => w.replace(/s$/, ''));
function lireDictee(texte) {
  let t = nombreMots(' ' + String(texte || '') + ' '), client = '';
  const mc = /\b(?:pour|client(?:e)?\s*:?)\s+((?:m\.?|mme|monsieur|madame|l'ecole|l'école|ecole|école|college|collège|mairie|cabinet|pharmacie)?\s*[A-Za-zÀ-ÿ'’\- ]{2,40}?)(?=[,.;]|$|\s+(?:veut|voudrait|commande|il|elle|\d))/i.exec(t);
  if (mc) { client = mc[1].trim(); t = t.replace(mc[0], ' '); }
  const produits = S.data.produits.filter(p => p.actif !== false).map(p => ({ p, m: motsDe(p.nom) }));
  return { client, lignes: t.split(/\s*(?:[,;.]|\bpuis\b|\bensuite\b|\bplus\b|\bet aussi\b|\bainsi que\b|\bet\b(?=\s+\d))\s*/i).map(x => x.trim()).filter(x => /[a-zà-ÿ]/i.test(x) && x.length > 2).map(seg => {
    const q = /(\d[\d .]*)\s*(?!f\b|fcfa|francs?\b)/i.exec(seg), prix = /(?:à|a|pour|au prix de)\s*(\d[\d .]*)\s*(?:f\b|fcfa|francs?)/i.exec(seg);
    const qte = q ? parseInt(q[1].replace(/\D/g, ''), 10) || 1 : 1, mots = motsDe(seg.replace(prix ? prix[0] : '', ''));
    let best = null, sc = 0;
    produits.forEach(x => { if (!x.m.length) return; const com = x.m.filter(w => mots.indexOf(w) >= 0 || mots.some(m => m.length > 3 && (w.indexOf(m) === 0 || m.indexOf(w) === 0))).length; const v = com / x.m.length + com * 0.05; if (v > sc) { sc = v; best = x.p; } });
    const sur = best && sc >= 0.5;
    const libelle = seg.replace(prix ? prix[0] : '', '').replace(/^\s*\d[\d .]*\s*/, '').trim();
    return { texte: seg, libelle: libelle.charAt(0).toUpperCase() + libelle.slice(1), qte, prix: prix ? parseInt(prix[1].replace(/\D/g, ''), 10) : 0, produit: best && sc >= 0.25 ? best : null, sur };
  }) };
}
function cptDicter() {
  const k = cptInit(), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, actif = false;
  modal({
    titre: 'Dicter la commande', large: true,
    corps: '<p class="muet" style="margin-top:0">Parlez naturellement, par exemple : « pour l\'école Al-Fourqane, 1000 bulletins A5, 60 reliures spirale et 2 rames de papier ». ' + (SR ? '' : 'Ce navigateur ne transcrit pas la voix : utilisez le micro du clavier du téléphone, ou tapez le texte.') + '</p>' +
      (SR ? '<button type="button" class="btn btn-noir dic-b" id="dic-go">' + I('micro') + 'Appuyer pour parler</button>' : '') +
      '<textarea id="dic-t" placeholder="Le texte dicté apparaît ici ; vous pouvez le corriger."></textarea><button type="button" class="btn btn-clair btn-petit" id="dic-lire">' + I('loupe') + 'Comprendre le texte</button><div id="dic-res"></div>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="dic-ok" disabled>' + I('plus') + 'Ajouter les lignes cochées</button>',
    ouvert: (el, fermer) => {
      const ta = $('#dic-t', el), go = $('#dic-go', el), res = $('#dic-res', el), okb = $('#dic-ok', el); let lu = null;
      const montrer = () => {
        lu = lireDictee(ta.value);
        res.innerHTML = (lu.client ? '<div class="info">Client compris : <b>' + esc(lu.client) + '</b>' + (k.clientNom ? ' (le client déjà saisi est gardé)' : '') + '</div>' : '') +
          (lu.lignes.length ? '<div class="dic-l">' + lu.lignes.map((x, i) => '<label class="dic-i' + (x.sur ? '' : ' doute') + '"><input type="checkbox" data-dk="' + i + '"' + (x.sur ? ' checked' : '') + '><span class="dic-q"><input data-dq="' + i + '" inputmode="numeric" value="' + x.qte + '" aria-label="Quantité"></span><span class="dic-p"><select data-dp="' + i + '"><option value="">Prestation libre : « ' + esc(x.texte.slice(0, 40)) + ' »</option>' + S.data.produits.filter(p => p.actif !== false).sort((a, b) => a.nom.localeCompare(b.nom)).map(p => '<option value="' + p.id + '"' + (x.produit && x.produit.id === p.id ? ' selected' : '') + '>' + esc(p.nom) + '</option>').join('') + '</select><small>' + (x.sur ? 'reconnu' : x.produit ? 'à vérifier' : 'non reconnu : choisissez ou gardez en ligne libre') + ' · « ' + esc(x.texte) + ' »</small></span></label>').join('') + '</div>' : '<p class="muet">Aucune prestation comprise. Reformulez ou corrigez le texte.</p>');
        okb.disabled = !lu.lignes.length;
      };
      $('#dic-lire', el).onclick = montrer;
      if (go) go.onclick = () => {
        if (actif && rec) { rec.stop(); return; }
        rec = new SR(); rec.lang = 'fr-FR'; rec.interimResults = true; rec.continuous = true; const base = ta.value ? ta.value + ' ' : '';
        rec.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; };
        rec.onend = () => { actif = false; go.classList.remove('on'); go.innerHTML = I('micro') + 'Appuyer pour parler'; if (ta.value.trim()) montrer(); };
        rec.onerror = e => { toast(e.error === 'not-allowed' ? 'Autorisez le micro pour dicter.' : 'Micro indisponible : tapez ou dictez avec le clavier.', true); };
        try { rec.start(); actif = true; go.classList.add('on'); go.innerHTML = I('micro') + 'J\'écoute… appuyer pour arrêter'; } catch (err) { toast('Micro indisponible.', true); }
      };
      okb.onclick = () => {
        if (!lu) return; let n = 0;
        lu.lignes.forEach((x, i) => {
          if (!$('[data-dk="' + i + '"]', el).checked) return;
          const q = Math.max(1, num($('[data-dq="' + i + '"]', el).value)), pid = $('[data-dp="' + i + '"]', el).value, p = pid && S.data.produits.find(y => y.id === pid);
          if (p) { const l = cptLigneDe(p, Object.assign(cfgDefaut(p), { qte: q })); if (!l.montant) { l.prixManuel = true; if (x.prix) { l.montant = l.brut = x.prix * q; l.pu = x.prix; } } k.lignes.push(l); }
          else k.lignes.push({ designation: x.libelle || x.texte, qte: q, pu: x.prix, montant: x.prix * q, brut: x.prix * q, prixManuel: true, famille: familleDe({ nom: x.texte }) });
          n++;
        });
        if (lu.client && !k.clientNom) { k.clientNom = lu.client; const cl = cliDe(lu.client); if (cl && cl.tel) k.clientTel = cl.tel; }
        fermer(); cptSauver(); if (S.route === 'comptoir') page(); else location.hash = '#/comptoir';
        toast(n + ' prestation(s) ajoutée(s) : vérifiez quantités et prix');
      };
      if (!SR) ta.focus();
    }
  });
}
function cptJoindre(photo) {
  const k = cptInit(), inp = document.createElement('input');
  inp.type = 'file'; inp.multiple = !photo; inp.accept = photo ? 'image/*' : 'image/*,.pdf,.doc,.docx,.xls,.xlsx'; if (photo) inp.setAttribute('capture', 'environment');
  inp.onchange = async () => {
    const fs = Array.from(inp.files || []); if (!fs.length) return;
    for (const f of fs) {
      toast('Envoi de ' + f.name + '…');
      try { const id = await envoyerDocDrive(f, (k.clientNom || 'Client') + ' - ' + f.name.replace(/\.[^.]+$/, '')); k.fichiers.push({ id, nom: f.name, type: f.type || '' }); cptSauver(); if (S.route === 'comptoir') cptRendrePanier(); toast(f.name + ' joint au dossier'); }
      catch (e) { toast(e.message || 'Envoi impossible', true); }
    }
  };
  inp.click();
}
const lienDoc = x => 'https://drive.google.com/file/d/' + encodeURIComponent(x.id) + '/view';
const fichiersHtml = (l, retirer) => (l || []).map((x, i) => '<div class="pj"><a href="' + lienDoc(x) + '" target="_blank" rel="noopener">' + I(/^image/.test(x.type) ? 'image' : 'facture') + '<span>' + esc(x.nom) + '</span></a>' + (retirer ? '<button type="button" class="btn-icone" data-act="cpt-pj-suppr" data-i="' + i + '" aria-label="Retirer le fichier">' + I('x') + '</button>' : '') + '</div>').join('');
const cliDe = nom => nom ? S.data.clients.find(x => norm(x.nom) === norm(nom)) : null;
const TYPES_CLI = { particulier: 'Particulier', entreprise: 'Entreprise / administration', etablissement: 'Établissement scolaire', auteur: 'Auteur' };
PAGES.comptoir = function () {
  cptInit();
  const dv = S.cptVise === 'devis';
  return entete(dv ? 'Nouveau devis' : 'Comptoir · nouvelle commande', (dv ? 'Cochez les prestations, puis « Enregistrer le devis »' : 'Du client à la facture, plusieurs prestations dans un même dossier') + ' · brouillon enregistré automatiquement', (dv && peut('devis') ? btn('Tous les devis', 'aller', 'btn-clair', 'devis', ' data-r="devis"') : '') + btn('Tout effacer', 'cpt-vider', 'btn-clair', 'x')) +
    '<div class="cpt-assist"><button data-act="cpt-photo">' + I('image') + '<span>Photographier</span></button><button data-act="cpt-joindre">' + I('facture') + '<span>Joindre un fichier</span></button><button data-act="cpt-reprendre">' + I('rapports') + '<span>Reprendre</span></button><button data-act="cpt-libre">' + I('plus') + '<span>Prestation libre</span></button><button data-act="cpt-dicter">' + I('micro') + '<span>Dicter</span></button></div>' +
    '<div class="cpt"><div class="cpt-g">' +
    '<section class="carte carte-pad"><h2><span class="pas">1</span>Client</h2><datalist id="dl-cpt-cli">' + S.data.clients.map(x => '<option value="' + esc(x.nom) + '">').join('') + '</datalist>' +
    '<div class="ligne-champs">' + champ('Nom du client', '<input id="cpt-nom" list="dl-cpt-cli" autocomplete="off" placeholder="Nom, école, entreprise…" value="' + esc(S.cpt.clientNom) + '">') +
    champ('Téléphone / WhatsApp', '<input id="cpt-tel" type="tel" inputmode="tel" placeholder="07 00 00 00 00" value="' + esc(S.cpt.clientTel) + '">') + '</div><div id="cpt-cli-info"></div></section>' +
    '<section class="carte carte-pad"><h2><span class="pas">2</span>Prestations <span class="muet" style="font-weight:500;font-size:13px">· cochez-en plusieurs ; touchez un nom pour régler papier, couleur, finitions</span></h2><label class="recherche" style="margin-bottom:10px">' + I('loupe') + '<input id="cpt-q" type="search" placeholder="Chercher une prestation…" value="' + esc(S.cpt.q) + '" aria-label="Chercher un service"></label><div id="cpt-fam" class="puces" style="margin-bottom:12px"></div><div id="cpt-services" class="svc-grille"></div></section>' +
    '<section class="carte carte-pad" id="cpt-config"></section></div>' +
    '<div class="cpt-d"><section class="carte carte-pad cpt-panier" id="cpt-panier"></section></div></div><div class="cpt-barre" id="cpt-barre"></div>';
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
  return S.data.produits.filter(p => p.actif !== false && (!f || familleDe(p) === f) && (!q || norm(p.nom + ' ' + p.categorie).indexOf(q) >= 0)).sort((a, b) => a.nom.localeCompare(b.nom));
}
function cptRendreServices() {
  const actifs = S.data.produits.filter(p => p.actif !== false), dans = id => S.cpt.lignes.filter(l => l.produitId === id).length;
  $('#cpt-fam').innerHTML = '<button class="puce' + (!S.cpt.fam ? ' actif' : '') + '" data-act="cpt-fam" data-k="">Toutes</button>' + FAMILLES_PRS.filter(f => actifs.some(p => familleDe(p) === f[0])).map(f => { const n = S.cpt.lignes.filter(l => (l.famille || familleDe(l)) === f[0]).length; return '<button class="puce' + (S.cpt.fam === f[0] ? ' actif' : '') + '" data-act="cpt-fam" data-k="' + f[0] + '"><b class="fam-l">' + f[0] + '</b> ' + esc(f[1]) + (n ? '<em>' + n + '</em>' : '') + '</button>'; }).join('');
  const l = cptServices();
  $('#cpt-services').innerHTML = l.length ? l.map(p => { const n = dans(p.id); return '<button class="svc' + (S.cpt.serviceId === p.id ? ' actif' : '') + (n ? ' coche' : '') + '" data-act="cpt-svc" data-id="' + p.id + '"><span class="svc-ck" data-act="cpt-coche" data-id="' + p.id + '" role="checkbox" aria-checked="' + (n ? 'true' : 'false') + '" aria-label="Cocher ' + esc(p.nom) + '">' + (n ? I('ok') : '') + '</span>' + (p.photo ? '<img class="svc-ph" alt="" loading="lazy" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(p.photo) + '&sz=w300">' : '') + '<b>' + esc(p.nom) + '</b><span>' + (num(p.prix) ? fcfa(p.prix) + ' / ' + esc(p.unite || 'unité') : (aRecette(p) ? 'prix calculé' : 'prix à saisir')) + '</span></button>'; }).join('')
    : '<p class="muet" style="margin:0">Aucun service. ' + (estAdmin() ? 'Installez les services DG depuis le Catalogue.' : '') + '</p>';
}
function cptRendreConfig() {
  const el = $('#cpt-config'); if (!el) return;
  const p = S.data.produits.find(x => x.id === S.cpt.serviceId);
  el.hidden = !p;
  if (!p) { el.innerHTML = ''; return; }
  const k = p.calc || {}, cfg = S.cpt.cfg || (S.cpt.cfg = cfgDefaut(p));
  const bascule = (lib, cle, val) => '<button class="puce' + (cfg[cle] === val ? ' actif' : '') + '" data-act="cpt-set" data-k="' + cle + '" data-v="' + val + '">' + lib + '</button>';
  el.innerHTML = '<h2><span class="pas">' + I('reglages') + '</span>Régler · ' + esc(p.nom) + '</h2>' +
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
  return { produitId: p.id, config: JSON.parse(JSON.stringify(cfg)), designation: designer(p, cfg, r), qte: r.q, pu: r.final ? Math.round(r.final / r.q * 100) / 100 : 0, montant: r.final, brut: r.final, cout: Math.round(r.cout), conso: r.conso, technique: techniqueDe(p, cfg), sousPlancher: r.sousPlancher, famille: familleDe(p), unite: p.unite || 'unité' };
}
function cptRecalculer() {
  S.cpt.lignes = S.cpt.lignes.map(l => { const p = l.produitId && S.data.produits.find(x => x.id === l.produitId); if (!p || l.prixManuel || !l.config) return l; const n = cptLigneDe(p, l.config); n.carac = l.carac || ''; n.remiseL = l.remiseL || 0; return n.remiseL ? cptRemise(n) : n; });
}
const montantLigne = l => l.montant != null ? num(l.montant) : num(l.qte) * num(l.pu);
function cptTotaux() {
  const k = S.cpt, st = k.lignes.reduce((s, l) => s + montantLigne(l), 0), r = remisesSpe()[k.remiseSpe === '' ? -1 : +k.remiseSpe], z = zonesLiv()[k.zone === '' ? -1 : +k.zone];
  const remSpe = r ? arrondir(st * num(r.pct) / 100, 5) : 0, offerte = z && livOfferteDes() > 0 && st >= livOfferteDes(), liv = z && !offerte ? num(z.prix) : 0;
  const frais = num(k.frais);
  return { st, r, remSpe, z, liv, offerte, frais, tot: Math.max(0, st - remSpe - num(k.remise) + liv + frais) };
}
const cptTotauxHtml = t => '<div>Sous-total : <b>' + fcfa(t.st) + '</b></div>' + (t.remSpe ? '<div>Remise « ' + esc(t.r.nom) + ' » (−' + fq(t.r.pct) + ' %) : <b>−' + fcfa(t.remSpe) + '</b></div>' : '') + (num(S.cpt.remise) ? '<div>Remise : <b>−' + fcfa(num(S.cpt.remise)) + '</b></div>' : '') + (t.z ? '<div>Livraison ' + esc(t.z.nom) + ' : <b>' + (t.offerte ? 'offerte' : fcfa(t.liv)) + '</b></div>' : '') + (t.frais ? '<div>Frais supplémentaires : <b>' + fcfa(t.frais) + '</b></div>' : '') + '<div class="grand">Total : ' + fcfa(t.tot) + '</div>';
function cptRendrePanier() {
  const el = $('#cpt-panier'); if (!el) return;
  const k = S.cpt, T = tarif(), TT = cptTotaux(), tot = TT.tot, RS = remisesSpe(), ZL = zonesLiv(), dv = S.cptVise === 'devis';
  const sec = (cle, titre, resume, corps, ouvert) => '<details class="cpt-sec" data-sec="' + cle + '"' + ((k.ouv[cle] != null ? k.ouv[cle] : ouvert) ? ' open' : '') + '><summary><b>' + titre + '</b><span>' + resume + '</span></summary><div class="cpt-sec-c">' + corps + '</div></details>';
  const nbRem = k.lignes.reduce((s, l) => s + num(l.remiseL), 0) + num(k.remise) + TT.remSpe;
  el.innerHTML = '<h2><span class="pas">3</span>' + (dv ? 'Le devis' : 'La commande') + ' <span class="muet" style="font-weight:500;font-size:13px">· ' + k.lignes.length + ' prestation(s)</span></h2>' +
    (k.lignes.length ? '<div class="panier">' + k.lignes.map((l, i) => '<div class="pl pl2" data-l="' + i + '"><div class="pl-h"><div class="pl-t"><b>' + esc(l.designation) + '</b><div class="muet">' + esc(libFam(l.famille || familleDe(l))) + (l.sousPlancher ? ' · <span style="color:var(--rouge)">sous le plancher</span>' : '') + '</div></div>' +
      '<div class="pl-m"><input aria-label="Montant de la ligne" inputmode="numeric" data-mt="' + i + '" value="' + Math.round(montantLigne(l)) + '"' + (estAdmin() || !l.produitId || l.prixManuel ? '' : ' readonly') + '><button class="btn-icone" data-act="cpt-suppr" data-i="' + i + '" aria-label="Retirer">' + I('x') + '</button></div></div>' +
      '<div class="pl-g"><label><small>Quantité' + (l.unite ? ' (' + esc(l.unite) + ')' : '') + '</small><input inputmode="decimal" data-q="' + i + '" value="' + esc(fq(l.qte)) + '"></label><label class="pl-c"><small>Caractéristiques</small><input data-c="' + i + '" value="' + esc(l.carac || '') + '" placeholder="Format, papier, couleurs…"></label><label><small>Remise (F)</small><input inputmode="numeric" data-r="' + i + '" value="' + (num(l.remiseL) ? num(l.remiseL) : '') + '" placeholder="0"></label></div></div>').join('') + '</div>'
      : '<p class="muet">Aucune prestation. Cochez les services voulus (même de familles différentes) ou ajoutez une prestation libre.</p>') +
    sec('rem', 'Remises et frais', nbRem || num(k.frais) ? (nbRem ? '−' + fcfa(nbRem) : '') + (num(k.frais) ? ' +' + fcfa(num(k.frais)) : '') : 'aucune',
      '<div class="ligne-champs">' + (RS.length ? champ('Remise spéciale (accordée par le DG)', '<select id="cpt-rspe"><option value="">Aucune</option>' + RS.map((r, i) => '<option value="' + i + '"' + (String(i) === String(k.remiseSpe) ? ' selected' : '') + '>' + esc(r.nom) + ' · −' + fq(r.pct) + ' %</option>').join('') + '</select>') : '') +
      champ('Remise globale (F)', '<input id="cpt-remise" inputmode="numeric" placeholder="0" value="' + esc(k.remise) + '">') + '</div>' + champ('Frais supplémentaires (F)', '<input id="cpt-frais" inputmode="numeric" placeholder="0" value="' + esc(k.frais) + '">') +
      (!estAdmin() ? '<p class="muet" style="margin:0">Au-delà de 10 % de remise, l\'accord de la direction est nécessaire.</p>' : ''), false) +
    sec('del', 'Délais et conditions', [k.dateLivraison ? 'livraison ' + dcourt(new Date(k.dateLivraison + 'T00:00')) : '', k.priorite === 'urgente' ? 'urgent' : '', dv ? 'valable ' + (num(k.validite) || num(T.validiteDevis) || 15) + ' j' : ''].filter(Boolean).join(' · ') || 'à préciser',
      '<div class="ligne-champs">' + champ(dv ? 'Livraison souhaitée' : 'Livraison promise', '<input id="cpt-liv" type="date" value="' + esc(k.dateLivraison) + '">') + champ('Priorité', '<select id="cpt-prio"><option value="normale"' + (k.priorite !== 'urgente' ? ' selected' : '') + '>Normale</option><option value="urgente"' + (k.priorite === 'urgente' ? ' selected' : '') + '>Urgente</option></select>') + '</div>' +
      '<div class="ligne-champs">' + (dv ? champ('Validité du devis (jours)', '<input id="cpt-valid" inputmode="numeric" placeholder="' + (num(T.validiteDevis) || 15) + '" value="' + esc(k.validite) + '">') : '') + (ZL.length ? champ('Livraison', '<select id="cpt-zone"><option value="">Pas de livraison</option>' + ZL.map((z, i) => '<option value="' + i + '"' + (String(i) === String(k.zone) ? ' selected' : '') + '>' + esc(z.nom) + (num(z.prix) ? ' · ' + fcfa(z.prix) : ' · gratuit') + '</option>').join('') + '</select>') : '') + '</div>', !dv) +
    sec('doc', 'Documents', k.fichiers.length ? k.fichiers.length + ' fichier(s)' : 'aucun', (k.fichiers.length ? '<div class="pjs">' + fichiersHtml(k.fichiers, true) + '</div>' : '<p class="muet" style="margin:0 0 8px">Photo du modèle, fichier du client, pro forma…</p>') +
      '<div class="actions">' + btn('Photographier', 'cpt-photo', 'btn-clair btn-petit', 'image') + btn('Joindre un fichier', 'cpt-joindre', 'btn-clair btn-petit', 'facture') + '</div>', false) +
    '<div class="totaux">' + cptTotauxHtml(TT) + '</div>' +
    (!dv ? '<div class="ligne-champs">' + champ('Acompte versé (F)', '<input id="cpt-acompte" inputmode="numeric" placeholder="' + (tot ? 'conseillé : ' + fcfa(arrondir(tot * num(T.acomptePct) / 100, T.arrondi)) : '0') + '" value="' + esc(k.acompte) + '">') + champ('Mode de paiement', '<select id="cpt-mode">' + MODES.map(m => '<option' + (m === k.mode ? ' selected' : '') + '>' + m + '</option>').join('') + '</select>') + '</div>' : '') +
    champ(dv ? 'Observations' : 'Consignes pour l\'atelier', '<textarea id="cpt-notes" placeholder="' + (dv ? 'Conditions particulières, remarques pour le client…' : 'Fichier reçu par WhatsApp, couleurs, remarques…') + '">' + esc(k.notes) + '</textarea>') +
    '<div class="cpt-actions">' + btn('Enregistrer le devis', 'cpt-devis', dv ? 'btn-orange' : 'btn-clair', 'commandes') + btn('Valider la commande', 'cpt-commande', dv ? 'btn-clair' : 'btn-orange', 'ok') + '</div>';
  const majTot = () => {
    const t = cptTotaux(), g = $('.totaux', el); if (g) g.innerHTML = cptTotauxHtml(t);
    const a = $('#cpt-acompte', el); if (a) a.placeholder = t.tot ? 'conseillé : ' + fcfa(arrondir(t.tot * num(T.acomptePct) / 100, T.arrondi)) : '0';
    cptBarre(); cptSauver();
  };
  const bind = (id, cle, re) => { const x = $(id, el); if (x) x.oninput = () => { k[cle] = x.value; if (re) majTot(); else cptSauver(); }; };
  [['#cpt-rspe', 'remiseSpe'], ['#cpt-zone', 'zone'], ['#cpt-prio', 'priorite']].forEach(([id, cle]) => { const x = $(id, el); if (x) x.onchange = () => { k[cle] = x.value; majTot(); }; });
  bind('#cpt-remise', 'remise', true); bind('#cpt-frais', 'frais', true); bind('#cpt-liv', 'dateLivraison'); bind('#cpt-valid', 'validite'); bind('#cpt-acompte', 'acompte'); bind('#cpt-notes', 'notes');
  const md = $('#cpt-mode', el); if (md) md.onchange = () => { k.mode = md.value; cptSauver(); };
  $$('details[data-sec]', el).forEach(d => d.addEventListener('toggle', () => { k.ouv[d.dataset.sec] = d.open; }));
  const majLigne = i => { const x = $('[data-mt="' + i + '"]', el); if (x) x.value = Math.round(montantLigne(k.lignes[i])); majTot(); };
  $$('[data-mt]', el).forEach(x => x.oninput = () => { const i = +x.dataset.mt, l = k.lignes[i]; l.brut = num(x.value) + num(l.remiseL); l.prixManuel = true; cptRemise(l); majTot(); });
  $$('[data-q]', el).forEach(x => x.oninput = () => {
    const i = +x.dataset.q, l = k.lignes[i], q = num(x.value); if (!(q > 0)) return;
    const p = l.produitId && S.data.produits.find(y => y.id === l.produitId);
    if (p && l.config && !l.prixManuel) { const cfg = Object.assign({}, l.config, { qte: q }), n = cptLigneDe(p, cfg); n.carac = l.carac || ''; n.remiseL = l.remiseL || 0; k.lignes[i] = n.remiseL ? cptRemise(n) : n; }
    else { const pub = num(l.brut != null ? l.brut : montantLigne(l)) / Math.max(1e-9, num(l.qte) || 1); l.qte = q; l.brut = Math.round(pub * q); if (l.config) l.config.qte = q; cptRemise(l); }
    majLigne(i);
  });
  $$('[data-c]', el).forEach(x => x.oninput = () => { k.lignes[+x.dataset.c].carac = x.value; cptSauver(); });
  $$('[data-r]', el).forEach(x => x.oninput = () => { const i = +x.dataset.r; k.lignes[i].remiseL = num(x.value); cptRemise(k.lignes[i]); majLigne(i); });
  cptBarre(); cptSauver();
}
/* Barre du bas (téléphone) : total toujours visible et action principale à portée du pouce */
function cptBarre() {
  const b = $('#cpt-barre'); if (!b || !S.cpt) return;
  const dv = S.cptVise === 'devis', n = S.cpt.lignes.length;
  b.innerHTML = '<div class="cb-t"><small>' + n + ' prestation(s)</small><b>' + fcfa(cptTotaux().tot) + '</b></div><button class="btn btn-clair btn-petit" data-act="cpt-voir">Détails</button>' + btn(dv ? 'Enregistrer le devis' : 'Valider', dv ? 'cpt-devis' : 'cpt-commande', 'btn-orange btn-petit', 'ok');
  b.hidden = !n && !S.cpt.clientNom;
}
POST.tableau = () => { majCloche(); lancerDiapo(); lancerMur(); setTimeout(alerteMessages, 400); if (acc().fil) setTimeout(marquerLus, 1500); };
POST.comptoir = c => {
  cptRendreClient(); cptRendreServices(); cptRendreConfig(); cptRendrePanier();
  const nom = $('#cpt-nom', c), tel = $('#cpt-tel', c), q = $('#cpt-q', c);
  nom.oninput = () => { S.cpt.clientNom = nom.value; const x = cliDe(nom.value); if (x && x.tel && !tel.value) { tel.value = x.tel; S.cpt.clientTel = x.tel; } cptRendreClient(); cptRecalculer(); cptMajPrix(); cptRendrePanier(); };
  tel.oninput = () => { S.cpt.clientTel = tel.value; cptSauver(); };
  if (S.cptRepris) { S.cptRepris = false; toast('Brouillon repris : la saisie en cours a été conservée'); }
  q.oninput = () => { S.cpt.q = q.value; cptRendreServices(); };
};
async function cptEnregistrer(type) {
  const k = S.cpt;
  if (!k.clientNom.trim()) { toast('Indiquez le nom du client.', true); $('#cpt-nom') && $('#cpt-nom').focus(); return; }
  if (!k.lignes.length) return toast('Le panier est vide.', true);
  const sous = k.lignes.filter(l => l.sousPlancher && !l.prixManuel);
  const demandeAccord = sous.length > 0 && !estAdmin() && type === 'commande';
  if (demandeAccord && estAssocie()) return toast('Un prix est sous le plancher : demandez l\'accord du PDG.', true);
  if (sous.length && estAdmin() && !await confirmer('Un ou plusieurs prix sont sous le prix plancher (coût de revient + marge minimale). Continuer quand même ?', 'Continuer')) return;
  if (demandeAccord && !await confirmer('Un prix est sous le plancher (coût de revient + marge minimale). La commande sera enregistrée mais bloquée à l\'atelier jusqu\'à l\'accord du PDG ou de l\'administrateur. Continuer ?', 'Enregistrer et demander l\'accord')) return;
  if (sous.length && !estAdmin() && type === 'devis') toast('Attention : un prix du devis est sous le plancher.', true);
  const brutL = k.lignes.reduce((s, l) => s + num(l.brut != null ? l.brut : montantLigne(l)), 0), remL = k.lignes.reduce((s, l) => s + num(l.remiseL), 0);
  if (!estAdmin() && remL + num(k.remise) > Math.round(brutL * 0.1)) return toast('Remise de plus de 10 % : elle doit être accordée par la direction.', true);
  const b = db.batch(), nom = k.clientNom.trim(), tel = k.clientTel.trim();
  let cli = cliDe(nom), clientId;
  if (cli) { clientId = cli.id; if (tel && tel !== cli.tel) b.update(db.collection('clients').doc(clientId), { tel, whatsapp: tel }); }
  else { const r = db.collection('clients').doc(); clientId = r.id; b.set(r, { nom, tel, whatsapp: tel, type: 'particulier', remisePct: 0, entreprise: '', adresse: '', createdAt: now() }); }
  const lignes = k.lignes.map(l => ({ designation: l.designation, qte: num(l.qte), pu: num(l.pu), montant: Math.round(montantLigne(l)), produitId: l.produitId || '', config: l.config || null, cout: num(l.cout), conso: l.conso || {}, technique: l.technique || null, famille: l.famille || familleDe(l), unite: l.unite || '', carac: String(l.carac || '').trim(), remiseL: num(l.remiseL), puBrut: num(l.remiseL) ? Math.round(num(l.brut) / Math.max(1e-9, num(l.qte) || 1) * 100) / 100 : num(l.pu), statut: 'à préparer' }));
  const TT = cptTotaux();
  if (TT.z && (TT.liv > 0 || TT.offerte)) lignes.push({ designation: 'Livraison · ' + TT.z.nom + (TT.offerte ? ' (offerte)' : ''), qte: 1, pu: TT.liv, montant: TT.liv, produitId: '', config: null, cout: 0, conso: {}, technique: null });
  if (TT.frais) lignes.push({ designation: 'Frais supplémentaires', qte: 1, pu: TT.frais, montant: TT.frais, produitId: '', config: null, cout: 0, conso: {}, technique: null, famille: 'G' });
  const st = lignes.reduce((s, l) => s + l.montant, 0), rem = num(k.remise) + TT.remSpe, total = Math.max(0, st - rem);
  const tech = (k.lignes.find(l => l.technique) || {}).technique || {};
  const devis = type === 'devis', acompte = devis ? 0 : num(k.acompte);
  if (acompte > total) { toast('L\'acompte (' + fcfa(acompte) + ') dépasse le total (' + fcfa(total) + ').', true); return; }
  const numero = await prochainNumero(type), ref = db.collection('commandes').doc();
  const valJ = devis ? (num(k.validite) || num(tarif().validiteDevis) || 15) : 0;
  b.set(ref, { numero, type, statut: devis ? 'en attente' : 'reçue', clientId, clientNom: nom, clientTel: tel, lignes, remise: rem, total, paye: acompte, dateLivraison: k.dateLivraison, notes: k.notes, technique: tech, responsable: '', origine: 'comptoir', priorite: k.priorite || 'normale', fichiers: k.fichiers || [], frais: TT.frais || 0,
    validiteJours: valJ, dateValidite: devis ? isoJour(new Date(Date.now() + valJ * 864e5)) : '', accordPlancher: demandeAccord ? 'attente' : '', remiseSpe: TT.r ? { nom: TT.r.nom, pct: num(TT.r.pct), montant: TT.remSpe } : null, livraisonZone: TT.z ? TT.z.nom : '',
    historique: [H(devis ? 'devis' : 'commandes', devis ? 'Devis créé' : 'Commande créée', { statut: devis ? 'en attente' : 'reçue', details: [{ champ: 'Montant', avant: '', apres: fcfa(total) }] })], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() });
  tracer(devis ? 'devis' : 'commandes', devis ? 'Création du devis' : 'Création de la commande', numero, [{ champ: 'Client', avant: '', apres: nom }, { champ: 'Montant', avant: '', apres: fcfa(total) }].concat(acompte ? [{ champ: 'Acompte', avant: '', apres: fcfa(acompte) + ' ' + k.mode }] : []));
  if (demandeAccord) envoyerDemande('plancher', 'Prix sous le plancher : ' + numero + ' · ' + nom + ' · ' + fcfa(total), { commandeId: ref.id, numero, total }, b);
  if (acompte > 0) b.set(db.collection('paiements').doc(), { commandeId: ref.id, numero, clientNom: nom, montant: acompte, mode: k.mode, note: acompte >= total ? 'Solde' : 'Acompte', date: TS.now(), par: S.profil.nom, createdAt: now() });
  ecrire(b.commit()); S.cpt = null; cptOublier(); page();
  toast((devis ? 'Devis ' : 'Commande ') + numero + ' enregistré' + (devis ? '' : 'e'));
  setTimeout(() => detailCommande(ref.id), 250);
}
function cptLigneLibre() {
  modal({
    titre: 'Prestation personnalisée', corps: '<form id="f-ll">' + champ('Désignation', input('designation', '', 'required placeholder="Ex. : Conception d\'un logo"')) + '<div class="ligne-champs">' + champ('Quantité', input('qte', '1', 'inputmode="decimal"')) + champ('Prix unitaire (F)', input('pu', '', 'inputmode="numeric"')) + '</div>' + champ('Famille', select('famille', [{ v: '', l: 'Automatique' }].concat(FAMILLES_PRS.map(f => ({ v: f[0], l: f[0] + ' · ' + f[1] }))), '')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ll">' + I('plus') + 'Ajouter</button>',
    ouvert: (el, fermer) => { $('#b-ll', el).onclick = () => { const f = $('#f-ll', el), d = v(f, 'designation'), q = num(v(f, 'qte')) || 1, pu = num(v(f, 'pu')); if (!d) return toast('Indiquez la désignation.', true); S.cpt.lignes.push({ designation: d, qte: q, pu, montant: q * pu, brut: q * pu, prixManuel: true, famille: v(f, 'famille') || familleDe({ nom: d }) }); fermer(); cptRendreServices(); cptRendrePanier(); }; }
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
      '<span class="kb-d">' + (d ? (retard ? 'En retard · ' : 'Livraison ') + dcourt(d) : 'Sans date') + (c.responsable ? ' · ' + esc(c.responsable) : '') + '</span>' + (avancementL(c).n > 1 ? '<span class="kb-av">' + avancementL(c).faites + ' / ' + avancementL(c).n + ' prestations terminées</span>' : '') + (c.priorite === 'urgente' ? badge('Urgent', 'b-rouge') : '') + (c.accordPlancher === 'attente' ? badge('Accord en attente', 'b-orange') : c.accordPlancher === 'refuse' ? badge('Prix refusé', 'b-rouge') : '') + '</button>' +
      '<div class="kb-b">' + (i > 0 ? '<button class="btn-icone" data-act="kb-move" data-id="' + c.id + '" data-s="' + esc(ETAPES[i - 1]) + '" aria-label="Étape précédente">' + I('fleche-g') + '</button>' : '<span></span>') +
      '<button class="btn btn-clair btn-petit" data-act="kb-move" data-id="' + c.id + '" data-s="' + esc(ETAPES[i + 1]) + '">' + esc(ETAPES[i + 1]) + ' ' + I('fleche') + '</button></div></article>';
  };
  return entete('Atelier', l.length + ' travail(aux) en cours · ' + l.filter(c => c.dateLivraison && new Date(c.dateLivraison + 'T00:00') < auj).length + ' en retard',
    '<div class="puces"><button class="puce' + (!moi ? ' actif' : '') + '" data-act="prod-moi" data-k="">Tous</button><button class="puce' + (moi ? ' actif' : '') + '" data-act="prod-moi" data-k="1">Mes travaux</button></div>') +
    '<div class="kb-res">' + cols.map(s => { const n = l.filter(c => (c.statut || 'reçue') === s).length; return '<span class="' + (n ? 'plein' : '') + '">' + badge(s) + '<b>' + n + '</b></span>'; }).join('') + '</div>' +
    (l.length ? '' : '<div class="carte kb-rien">' + vide('ok', 'Aucun travail en cours', 'Les nouvelles commandes arriveront ici, étape par étape.') + '</div>') +
    '<div class="kanban">' + cols.map(s => { const cs = l.filter(c => (c.statut || 'reçue') === s).sort((a, b) => (a.dateLivraison || '9999').localeCompare(b.dateLivraison || '9999'));
      return '<div class="kb-col' + (cs.length ? '' : ' vide') + '"><div class="kb-h">' + badge(s) + '<span class="muet">' + cs.length + '</span></div>' + (cs.map(carte).join('') || '<p class="muet kb-v">Rien ici</p>') + '</div>'; }).join('') + '</div>';
};

/* ============ Livraisons ============ */
/* ============ Livraisons : remise totale ou partielle, réceptionnaire, signature facultative ============ */
const LIGNE_HORS = l => /^(Livraison · |Frais supplémentaires)/.test(l.designation || '');
const resteLivrer = l => Math.max(0, num(l.qte) - num(l.livre));
const lignesLiv = c => (c.lignes || []).map((l, i) => ({ l, i })).filter(x => !LIGNE_HORS(x.l));
const estPartielle = c => c.type === 'commande' && c.statut !== 'livrée' && c.statut !== 'annulée' && lignesLiv(c).some(x => num(x.l.livre) > 0);
const enRetardLiv = c => enCours(c) && c.dateLivraison && c.dateLivraison < isoJour(new Date());
const ONGLETS_LIV = [['remettre', 'À remettre'], ['retard', 'En retard'], ['partielles', 'Partielles'], ['livrees', 'Livrées'], ['bons', 'Bons de livraison']];
PAGES.livraisons = function () {
  const ong = S.f.livOng || 'remettre', cmds = S.data.commandes.filter(c => c.type === 'commande');
  const listes = {
    remettre: cmds.filter(c => c.statut === 'prête' || estPartielle(c)).sort((a, b) => enRetardLiv(b) - enRetardLiv(a)),
    retard: cmds.filter(enRetardLiv).sort((a, b) => (a.dateLivraison || '').localeCompare(b.dateLivraison || '')),
    partielles: cmds.filter(estPartielle),
    livrees: cmds.filter(c => c.statut === 'livrée' && c.origine !== 'abonnement' && c.origine !== 'livre').sort((a, b) => (toDate(b.updatedAt) || 0) - (toDate(a.updatedAt) || 0)).slice(0, 40)
  };
  const bons = []; cmds.forEach(c => (c.livraisons || []).forEach(x => bons.push({ c, x }))); bons.sort((a, b) => String(b.x.le).localeCompare(String(a.x.le)));
  const jours = c => Math.round((debutJour(new Date()) - new Date(c.dateLivraison + 'T00:00')) / 864e5);
  const carte = c => {
    const L = lignesLiv(c), tq = L.reduce((s, x) => s + num(x.l.qte), 0), lq = L.reduce((s, x) => s + num(x.l.livre), 0), pct = tq ? Math.round(lq / tq * 100) : 0, ret = enRetardLiv(c);
    return '<div class="carte carte-pad liv-c' + (ret ? ' retard' : '') + '"><div class="liv-h" data-act="voir-commande" data-id="' + c.id + '"><div><b>' + esc(c.clientNom) + '</b><div class="muet">' + esc(c.numero) + ' · ' + esc(resumeLignes(c)) + (c.dateLivraison ? ' · prévue ' + dcourt(new Date(c.dateLivraison + 'T00:00')) : '') + '</div></div>' +
      (ret ? '<span class="liv-bd">' + badge('Retard ' + jours(c) + ' j', 'b-rouge') + (estPartielle(c) ? badge('Partielle ' + pct + ' %', 'b-orange') : '') + '</span>' : c.statut === 'livrée' ? badge('Livrée', 'b-violet') : estPartielle(c) ? badge('Partielle ' + pct + ' %', 'b-orange') : c.statut === 'prête' ? badge('Prête', 'b-vert') : badge(c.statut, 'b-gris')) + '</div>' +
      (lq && c.statut !== 'livrée' ? '<div class="prog"><i style="width:' + pct + '%"></i></div>' : '') +
      '<div class="liv-b"><span class="muet">' + (c.clientTel ? esc(c.clientTel) + ' · ' : '') + (reste(c) ? '<b style="color:var(--rouge)">Reste ' + fcfa(reste(c)) + '</b>' : 'Tout est payé') + '</span>' +
      (c.statut !== 'livrée' ? '<span class="actions">' + (c.clientTel ? '<button class="btn btn-vert btn-petit" data-act="livr-wa" data-id="' + c.id + '">' + I('message') + 'Prévenir</button>' : '') + '<button class="btn btn-orange btn-petit" data-act="livrer" data-id="' + c.id + '">' + I('ok') + 'Remettre</button></span>' : '') + '</div></div>';
  };
  let corps;
  if (ong === 'bons') corps = bons.length ? '<div class="carte carte-pad">' + bons.slice(0, 60).map(({ c, x }) => '<div class="ligne-liste"><div data-act="voir-commande" data-id="' + c.id + '"><b>' + esc(x.bl || 'Bon') + '</b> <span class="muet">· ' + esc(c.clientNom) + ' · ' + esc(c.numero) + '</span><div class="muet">' + dhfmt(new Date(x.le)) + ' · reçu par ' + esc(x.recuPar || '') + (x.partielle ? ' · partielle' : '') + (x.signature ? ' · signé' : '') + '</div></div><button class="btn-icone" data-act="liv-bon" data-id="' + c.id + '" data-bl="' + esc(x.bl || '') + '" aria-label="Réimprimer le bon">' + I('imprimer') + '</button></div>').join('') + '</div>' : '<div class="carte">' + vide('livraison', 'Aucun bon de livraison', 'Chaque remise crée un bon numéroté.') + '</div>';
  else corps = listes[ong].length ? '<div class="grille g3">' + listes[ong].map(carte).join('') + '</div>' : '<div class="carte">' + vide('ok', ong === 'retard' ? 'Aucun retard' : 'Rien ici', ong === 'remettre' ? 'Les commandes prêtes ou en partie livrées apparaissent ici.' : '') + '</div>';
  const n = { remettre: listes.remettre.length, retard: listes.retard.length, partielles: listes.partielles.length, livrees: 0, bons: 0 };
  return entete('Livraisons', listes.remettre.length + ' à remettre' + (listes.retard.length ? ' · ' + listes.retard.length + ' en retard' : ''), btn('Historique', 'hx-module', 'btn-clair', 'horloge', ' data-m="livraisons"')) +
    '<div class="puces onglets ong-n" style="margin-bottom:14px">' + ONGLETS_LIV.map(([k, lib]) => '<button class="puce' + (ong === k ? ' actif' : '') + '" data-act="liv-onglet" data-k="' + k + '">' + lib + (n[k] ? '<em>' + n[k] + '</em>' : '') + '</button>').join('') + '</div>' + corps;
};
function formLivraison(c) {
  const r = reste(c), L = lignesLiv(c).filter(x => resteLivrer(x.l) > 0);
  if (!L.length) return toast('Tout a déjà été remis pour cette commande.', true);
  const st = { sig: false };
  modal({
    titre: 'Remettre · ' + c.numero, large: true,
    corps: (r ? '<div class="erreur">Il reste <b>' + fcfa(r) + '</b> à payer. Encaissez avant de remettre, sauf accord.</div>' : '<div class="info" style="background:var(--vert-pale);color:#176b3b">Commande entièrement payée.</div>') +
      '<form id="f-livr"><div class="tableau-wrap liv-t"><table class="tab"><thead><tr><th>Prestation</th><th class="num">Commandé</th><th class="num">Déjà remis</th><th class="num">À remettre</th></tr></thead><tbody>' +
      L.map(x => '<tr><td>' + esc(x.l.designation) + '</td><td class="num">' + fq(x.l.qte) + '</td><td class="num">' + fq(num(x.l.livre)) + '</td><td class="num"><input class="liv-q" data-i="' + x.i + '" data-max="' + resteLivrer(x.l) + '" inputmode="decimal" value="' + fq(resteLivrer(x.l)) + '" aria-label="Quantité remise : ' + esc(x.l.designation) + '"></td></tr>').join('') + '</tbody></table></div>' +
      '<p class="muet" id="liv-res" style="margin:6px 0 12px"></p>' +
      '<div class="ligne-champs">' + champ('Remis à (nom)', input('recuPar', c.clientNom, 'required')) + champ('Téléphone', input('tel', c.clientTel || '', 'type="tel" inputmode="tel"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Qualité', select('qualite', ['Le client', 'Un proche', 'Un employé du client', 'Un coursier', 'Autre'], 'Le client')) + champ('Mode de remise', select('mode', ['Retrait à la boutique', 'Livraison', 'Envoi (transport)'], c.livraisonZone ? 'Livraison' : 'Retrait à la boutique')) + '</div>' +
      '<div id="liv-adr"' + (c.livraisonZone ? '' : ' hidden') + '>' + champ('Adresse de livraison', input('adresse', c.livraisonZone || '', 'placeholder="Quartier, repère…"')) + '</div>' +
      champ('Commentaire (facultatif)', input('commentaire', '', 'placeholder="Ex. : 2 cartons, remis au gardien…"')) +
      '<details class="cpt-sec liv-sig"><summary><b>Signature du client</b><span>facultative</span></summary><div class="cpt-sec-c"><canvas id="liv-can" width="600" height="200" aria-label="Zone de signature"></canvas><div class="actions" style="margin-top:6px"><button type="button" class="btn btn-clair btn-petit" id="liv-eff">Effacer</button></div></div></details>' +
      '<label class="check"><input type="checkbox" name="bon" checked> Imprimer le bon de livraison</label></form>',
    pied: (r ? '<button class="btn btn-clair" id="b-livr-pay">' + I('argent') + 'Encaisser d\'abord</button>' : '') + '<button class="btn btn-orange" id="b-livr">' + I('ok') + 'Confirmer la remise</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-livr', el), res = $('#liv-res', el), bl = $('#b-livr', el);
      const qs = () => $$('.liv-q', el).map(x => ({ i: +x.dataset.i, q: Math.max(0, Math.min(num(x.value), num(x.dataset.max))) }));
      const majRes = () => { const q = qs(), tout = q.every(x => x.q >= num($('.liv-q[data-i="' + x.i + '"]', el).dataset.max)), rien = q.every(x => !x.q); res.textContent = rien ? 'Indiquez au moins une quantité.' : tout ? 'Remise complète : la commande passera « livrée ».' : 'Remise partielle : le reste restera à remettre.'; bl.innerHTML = I('ok') + (tout ? 'Confirmer la remise' : 'Remise partielle'); bl.disabled = rien; };
      $$('.liv-q', el).forEach(x => x.oninput = majRes); majRes();
      f.querySelector('[name=mode]').onchange = e => { $('#liv-adr', el).hidden = e.target.value === 'Retrait à la boutique'; };
      /* signature au doigt, facultative */
      const can = $('#liv-can', el), g = can.getContext('2d'); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#111'; let dessin = false;
      const pt = e => { const b = can.getBoundingClientRect(); return [(e.clientX - b.left) * can.width / b.width, (e.clientY - b.top) * can.height / b.height]; };
      can.addEventListener('pointerdown', e => { dessin = true; st.sig = true; can.setPointerCapture(e.pointerId); const [x, y] = pt(e); g.beginPath(); g.moveTo(x, y); e.preventDefault(); });
      can.addEventListener('pointermove', e => { if (!dessin) return; const [x, y] = pt(e); g.lineTo(x, y); g.stroke(); e.preventDefault(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => can.addEventListener(t, () => { dessin = false; }));
      $('#liv-eff', el).onclick = () => { g.clearRect(0, 0, can.width, can.height); st.sig = false; };
      const bp = $('#b-livr-pay', el); if (bp) bp.onclick = () => { fermer(); formPaiement(c); };
      bl.onclick = async () => {
        const q = qs().filter(x => x.q > 0); if (!q.length) return toast('Indiquez au moins une quantité.', true);
        const recuPar = v(f, 'recuPar').trim(); if (!recuPar) return toast('Indiquez qui reçoit la commande.', true);
        bl.disabled = true;
        const lignes = (c.lignes || []).map((l, i) => { const x = q.find(y => y.i === i); return x ? Object.assign({}, l, { livre: Math.round((num(l.livre) + x.q) * 100) / 100 }) : l; });
        const complet = lignesLiv(Object.assign({}, c, { lignes })).every(x => resteLivrer(x.l) <= 0);
        let signature = ''; if (st.sig) { const t = document.createElement('canvas'); t.width = 300; t.height = 100; t.getContext('2d').drawImage(can, 0, 0, 300, 100); signature = t.toDataURL('image/png'); }
        const blNum = await prochainNumero('livraison'), le = new Date().toISOString();
        const ev = { bl: blNum, le, par: S.profil.nom, recuPar, tel: v(f, 'tel'), qualite: v(f, 'qualite'), mode: v(f, 'mode'), adresse: v(f, 'mode') === 'Retrait à la boutique' ? '' : v(f, 'adresse'), commentaire: v(f, 'commentaire'), partielle: !complet, lignes: q.map(x => ({ i: x.i, designation: (c.lignes[x.i] || {}).designation || '', qte: x.q })), signature };
        if (complet) changerStatut(c, 'livrée', { lignes, livraisons: FV.arrayUnion(ev), livraison: { le, par: S.profil.nom, recuPar, bl: blNum } });
        else ecrire(db.collection('commandes').doc(c.id).update({ lignes, livraisons: FV.arrayUnion(ev), updatedAt: now(), historique: FV.arrayUnion({ statut: 'remise partielle ' + blNum, le, par: S.profil.nom }) }));
        tracer('livraisons', complet ? 'Remise complète ' + blNum : 'Remise partielle ' + blNum, c.numero, q.map(x => ({ champ: (c.lignes[x.i] || {}).designation || '', avant: fq(num((c.lignes[x.i] || {}).livre)) + ' remis', apres: fq(num((c.lignes[x.i] || {}).livre) + x.q) + ' remis' })).concat([{ champ: 'Reçu par', avant: '', apres: recuPar + (signature ? ' (signé)' : '') }]));
        fermer(); toast(complet ? 'Commande remise au client · ' + blNum : 'Remise partielle enregistrée · ' + blNum);
        if (f.querySelector('[name=bon]').checked) imprimerLivraison(Object.assign({}, c, { lignes }), ev);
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
  journaliser('facture', 'Facture ' + numero + ' · ' + c.clientNom + ' · ' + fcfa(c.total));
  return Object.assign({ id: ref.id }, f, { date: new Date() });
}
function imprimerFacture(f) {
  const c = S.data.commandes.find(x => x.id === f.commandeId) || {};
  imprimer('facture', Object.assign({}, f, { createdAt: f.date, paye: num(c.paye), avoirs: num(c.avoirs), refCommande: f.commandeNumero }));
}
function formAvoir(f) {
  const deja = S.data.factures.filter(x => x.type === 'avoir' && x.factureId === f.id).reduce((s, x) => s + num(x.montant), 0), max = Math.max(0, num(f.total) - deja);
  const direct = estAdmin();
  modal({
    titre: 'Avoir sur la facture ' + f.numero,
    corps: '<div class="info">Une facture émise ne se modifie pas. L\'avoir corrige le montant dû par le client. Maximum : <b>' + fcfa(max) + '</b>.' + (direct ? '' : '<br>Votre demande sera validée par le PDG ou l\'administrateur.') + '</div><form id="f-av">' + champ('Montant de l\'avoir (F)', input('montant', '', 'inputmode="numeric" required')) + champ('Motif', input('motif', '', 'required placeholder="Ex. : erreur de quantité, geste commercial…"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-av">' + I('ok') + (direct ? 'Émettre l\'avoir' : 'Demander l\'avoir') + '</button>',
    ouvert: (el, fermer) => {
      $('#b-av', el).onclick = async () => {
        const fm = $('#f-av', el), m = num(v(fm, 'montant')), motif = v(fm, 'motif');
        if (m <= 0 || m > max) return toast('Montant invalide (maximum ' + fcfa(max) + ').', true);
        if (!motif) return toast('Indiquez le motif.', true);
        fermer();
        if (!direct) return envoyerDemande('avoir', 'Avoir de ' + fcfa(m) + ' sur ' + f.numero + ' (' + f.clientNom + ') · ' + motif, { factureId: f.id, montant: m, motif });
        creerAvoir(f, m, motif);
      };
    }
  });
}
async function creerAvoir(f, m, motif, surDemande) {
  const c = S.data.commandes.find(x => x.id === f.commandeId) || {};
  const deja = S.data.factures.filter(x => x.type === 'avoir' && x.factureId === f.id).reduce((s, x) => s + num(x.montant), 0);
  if (m > num(f.total) - deja) return toast('Montant supérieur au maximum restant sur la facture.', true);
  const numero = await prochainNumero('avoir'), ref = db.collection('factures').doc(), b = db.batch();
  const a = { type: 'avoir', numero, factureId: f.id, factureNumero: f.numero, commandeId: f.commandeId, commandeNumero: f.commandeNumero, clientId: f.clientId || '', clientNom: f.clientNom, clientTel: f.clientTel || '', montant: m, motif, date: TS.now(), par: S.profil.nom, createdAt: now() };
  b.set(ref, a); if (c.id) b.update(db.collection('commandes').doc(c.id), { avoirs: FV.increment(m), updatedAt: now() });
  await ecrire(b.commit()); toast('Avoir ' + numero + ' émis');
  journaliser('avoir', 'Avoir ' + numero + ' · ' + fcfa(m) + ' sur ' + f.numero + ' · ' + motif + (surDemande ? ' (sur demande)' : ''));
  if (!surDemande && await confirmer('Imprimer l\'avoir ' + numero + ' ?', 'Imprimer')) imprimer('avoir', Object.assign({ id: ref.id }, a, { createdAt: new Date() }));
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
      (t !== 'avoirs' && !estTerrain() ? '<button class="btn btn-clair btn-petit" data-act="fac-avoir" data-id="' + x.id + '">Avoir</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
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
          return '<tr' + (admin ? ' class="clic" data-act="modifier-produit" data-id="' + p.id + '"' : '') + '><td><div class="cat-n">' + (p.photo ? '<img class="cat-ph" alt="" loading="lazy" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(p.photo) + '&sz=w120">' : '') + '<div><div class="fort">' + esc(p.nom) + '</div><div class="muet">par ' + esc(p.unite || 'unité') + (p.calc && p.calc.format ? ' · ' + esc(p.calc.format) : '') + '</div></div></div></td>' +
            '<td>' + (aRecette(p) ? badge('Recette', 'b-bleu') : '') + (r && r.cout && num(p.prix) && num(p.prix) * 100 < r.cout ? ' ' + badge('Sous le coût', 'b-rouge') : '') + '</td>' +
            (admin ? '<td class="num muet">' + (r && r.cout ? 'coût ' + fcfa(r.cout / 100) : '') + '</td>' : '') +
            '<td class="num">' + (num(p.prix) ? '<b>' + fcfa(p.prix) + '</b>' + ((p.paliers || []).length || (p.paliersCouleur || []).length ? '<div class="muet">dégressif</div>' : '') : badge(aRecette(p) ? 'Prix calculé' : 'Prix à définir', aRecette(p) ? 'b-gris' : 'b-orange')) + '</td>' + (p.actif === false ? '<td>' + badge('Masqué') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></div>').join('')
      : '<div class="carte">' + vide('catalogue', 'Catalogue vide', 'Installez les services DG avec leurs recettes, ou créez vos propres services.', admin ? btn('Installer les services DG', 'installer-depart', 'btn-orange', 'telecharger') : '') + '</div>');
};
POST.catalogue = c => { const q = $('#q-cat', c); if (q) q.oninput = () => { S.f.catQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-cat'); n.focus(); n.setSelectionRange(pos, pos); }; };
function formProduit(p) {
  p = p || { unite: 'unité', actif: true, calc: {} };
  const k0 = Object.assign({ papiers: [], unites: [], options: [] }, p.calc || {});
  const cats = Array.from(new Set(S.data.produits.map(x => x.categorie).filter(Boolean).concat(['Impression et photocopie', 'Cartes', 'Documents scolaires', 'Mémoires et rapports', 'Livres et brochures', 'Grand format', 'Finitions seules', 'Traitement de texte', 'Édition']))).sort();
  const arts = S.data.stock.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  const optArt = sel => '<option value="">— Aucun —</option>' + arts.map(a => '<option value="' + a.id + '"' + (a.id === sel ? ' selected' : '') + '>' + esc(a.nom) + ' · ' + fcfa(puArticle(a)) + ' / ' + esc(a.unite || 'u') + '</option>').join('');
  const pal = (p.paliers || []).concat([{}, {}, {}]).slice(0, 3), palC = (p.paliersCouleur || []).concat([{}, {}, {}]).slice(0, 3);
  const ck = (n, val, lib) => '<label class="check"><input type="checkbox" name="' + n + '"' + (val ? ' checked' : '') + '> ' + lib + '</label>';
  const rowsU = l => l.map(u => '<div class="rl" data-u><select data-k="articleId">' + optArt(u.articleId) + '</select><input data-k="qte" inputmode="decimal" value="' + esc(u.qte == null ? 1 : u.qte) + '" aria-label="Quantité par exemplaire"><button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button></div>').join('');
  const rowsO = l => l.map(o => '<div class="rl ro" data-o><input data-k="nom" value="' + esc(o.nom || '') + '" placeholder="Nom (ex. Plastification)" aria-label="Nom de la finition"><select data-k="articleId">' + optArt(o.articleId) + '</select><input data-k="qte" inputmode="decimal" value="' + esc(o.qte == null ? 1 : o.qte) + '" aria-label="Quantité par exemplaire"><input data-k="minutes" inputmode="decimal" value="' + esc(o.minutes || 0) + '" aria-label="Minutes par exemplaire"><button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button></div>').join('');
  const corps = '<form id="f-prod"><datalist id="dl-cat">' + cats.map(c => '<option value="' + esc(c) + '">').join('') + '</datalist>' +
    '<div class="prod-ph"><div class="prod-ph-v">' + (p.photo ? '<img alt="" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(p.photo) + '&sz=w300">' : I('image')) + '</div><div><b>Photo du service</b><span class="muet">Elle s\'affiche au comptoir et dans le catalogue. Le logo DG est ajouté automatiquement.</span><div class="actions" style="margin-top:6px"><label class="btn btn-clair btn-petit">' + I('image') + (p.photo ? 'Changer la photo' : 'Ajouter une photo') + '<input type="file" accept="image/*" name="photoF" hidden></label>' + (p.photo ? '<button type="button" class="btn btn-clair btn-petit" id="b-ph-x">' + I('x') + 'Retirer</button>' : '') + '</div></div></div>' +
    champ('Nom du service', input('nom', p.nom, 'required placeholder="Ex. : Bulletin scolaire A4"')) +
    '<div class="ligne-champs">' + champ('Catégorie', input('categorie', p.categorie, 'list="dl-cat"')) + champ('Unité de vente', input('unite', p.unite, 'placeholder="page, exemplaire, carte…"')) + '</div>' +
    champ('Famille dans les devis et commandes', select('famille', [{ v: '', l: 'Automatique (' + libFam(familleDe(Object.assign({}, p, { famille: '' }))) + ')' }].concat(FAMILLES_PRS.map(f => ({ v: f[0], l: f[0] + ' · ' + f[1] }))), p.famille || '')) +
    '<div class="ligne-champs">' + champ('Prix public par unité (F) · vide = prix calculé', input('prix', p.prix || '', 'inputmode="numeric" placeholder="calculé"')) + champ('Prix couleur par unité (si différent)', input('prixCouleur', p.prixCouleur || '', 'inputmode="numeric" placeholder="calculé"')) + '</div><div class="ligne-champs">' + champ('Visible au comptoir', select('actif', [{ v: '1', l: 'Oui' }, { v: '0', l: 'Non (masqué)' }], p.actif === false ? '0' : '1')) + '</div>' +
    '<p class="lbl">Tarif dégressif (facultatif)</p><div class="paliers">' + pal.map((x, i) => '<div class="rl"><span class="muet">À partir de</span><input name="pmin' + i + '" inputmode="numeric" value="' + esc(x.min || '') + '" aria-label="Quantité minimum"><span class="muet">unités :</span><input name="ppx' + i + '" inputmode="numeric" value="' + esc(x.prix || '') + '" aria-label="Prix unitaire"><span class="muet">F</span></div>').join('') + '</div>' +
    '<p class="lbl">Tarif dégressif couleur (facultatif)</p><div class="paliers">' + palC.map((x, i) => '<div class="rl"><span class="muet">À partir de</span><input name="pcmin' + i + '" inputmode="numeric" value="' + esc(x.min || '') + '" aria-label="Quantité minimum en couleur"><span class="muet">unités :</span><input name="pcpx' + i + '" inputmode="numeric" value="' + esc(x.prix || '') + '" aria-label="Prix unitaire en couleur"><span class="muet">F</span></div>').join('') + '</div>' +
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
        const paliersCouleur = [0, 1, 2].map(i => ({ min: num(v(f, 'pcmin' + i)), prix: num(v(f, 'pcpx' + i)) })).filter(x => x.min > 0 && x.prix > 0);
        return { nom: v(f, 'nom'), categorie: v(f, 'categorie') || 'Divers', famille: v(f, 'famille') || '', unite: v(f, 'unite') || 'unité', prix: num(v(f, 'prix')), prixCouleur: num(v(f, 'prixCouleur')), actif: v(f, 'actif') === '1', paliers, paliersCouleur,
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
      let photoF = null, photoX = false;
      f.photoF.onchange = () => { photoF = f.photoF.files[0] || null; if (!photoF) return; photoX = false; const u = URL.createObjectURL(photoF); $('.prod-ph-v', el).innerHTML = '<img alt="" src="' + u + '">'; };
      if ($('#b-ph-x', el)) $('#b-ph-x', el).onclick = () => { photoX = true; photoF = null; $('.prod-ph-v', el).innerHTML = I('image'); };
      $('#b-prod', el).onclick = async () => {
        const d = lire(); if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (photoX) d.photo = null;
        if (photoF) { const b = $('#b-prod', el); b.disabled = true; b.textContent = 'Envoi de la photo…';
          try { d.photo = await envoyerImageDrive(await fichierTamponne(photoF), 'service-' + d.nom, 'image'); } catch (e) { b.disabled = false; b.textContent = 'Enregistrer'; return toast('Photo non envoyée : ' + (e.message || e), true); } }
        d.updatedAt = now();
        if (p.id && (num(d.prix) !== num(p.prix) || num(d.prixCouleur) !== num(p.prixCouleur))) journaliser('prix', '« ' + d.nom + ' » : ' + fcfa(p.prix) + ' → ' + fcfa(d.prix) + (num(d.prixCouleur) !== num(p.prixCouleur) ? ' · couleur ' + fcfa(p.prixCouleur) + ' → ' + fcfa(d.prixCouleur) : ''));
        if (p.id) ecrire(db.collection('produits').doc(p.id).update(d)); else ecrire(db.collection('produits').add(Object.assign(d, { createdAt: now() })));
        fermer(); toast('Service enregistré');
      };
      const del = $('#b-del-prod', el);
      if (del) del.onclick = () => supprimer({ libelle: 'le service « ' + p.nom + ' »', items: [{ col: 'produits', id: p.id }] }, fermer);
    }
  });
}

/* ============ Stock et achats ============ */
PAGES.stock = function () {
  const q = norm(S.f.stockQ), gere = !estTerrain();
  const l = S.data.stock.filter(a => !q || norm(a.nom + ' ' + (a.categorie || '')).indexOf(q) >= 0).sort((a, b) => (num(a.quantite) <= num(a.seuil) ? 0 : 1) - (num(b.quantite) <= num(b.seuil) ? 0 : 1) || a.nom.localeCompare(b.nom));
  const alertes = S.data.stock.filter(a => num(a.quantite) <= num(a.seuil)).length;
  const valeur = S.data.stock.reduce((s, a) => s + Math.max(0, num(a.quantite)) * puArticle(a), 0);
  const mv = S.data.mouvements.slice(0, 10), ach = S.data.achats.slice(0, 8);
  return entete('Stock et achats', S.data.stock.length + ' article(s)' + (alertes ? ' · <b style="color:var(--rouge)">' + alertes + ' en alerte</b>' : ''), gere ? btn('Nouvel article', 'nouvel-article', 'btn-clair', 'plus') + btn('Nouvel achat', 'achat', 'btn-orange', 'entree') : '') +
    (gere && S.data.stock.length ? '<div class="grille g3" style="margin-bottom:16px">' + stat('Articles suivis', S.data.stock.length, 'papier, encre, consommables', 'stock', ['#E8F0FC', '#164f96']) + stat('En alerte', alertes, 'sous le seuil minimum', 'alerte', ['#FDECEC', '#a11f1f']) + stat('Valeur du stock', fcfa(valeur), 'au coût moyen d\'achat', 'argent', ['#E5F5EC', '#176b3b']) + '</div>' : '') +
    (S.data.stock.length ? '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-stock" type="search" placeholder="Rechercher un article…" value="' + esc(S.f.stockQ) + '" aria-label="Rechercher"></label><div class="st-v" role="group" aria-label="Affichage">' + [['images', 'Images', 'image'], ['liste', 'Liste', 'liste']].map(([k, lb, ic]) => '<button class="' + ((S.f.stockV || 'images') === k ? 'actif' : '') + '" data-act="st-v" data-k="' + k + '">' + I(ic) + lb + '</button>').join('') + '</div></div>' +
      ((S.f.stockV || 'images') === 'images' ? stockImages(l, gere) : '<div class="carte tableau-wrap" style="margin-bottom:16px"><table class="tab tab-pile"><thead><tr><th>Article</th><th class="num">Quantité</th>' + (gere ? '<th class="num">Prix unitaire</th>' : '') + '<th class="num">Seuil</th><th></th></tr></thead><tbody>' +
      l.map(a => { const bas = num(a.quantite) <= num(a.seuil); return '<tr><td' + (estAdmin() ? ' class="clic" data-act="modifier-article" data-id="' + a.id + '"' : '') + '><div class="fort">' + esc(a.nom) + '</div><div class="muet">' + esc(a.categorie || '') + (a.qteLot ? ' · ' + esc(a.lot || 'lot') + ' de ' + fq(a.qteLot) + ' ' + esc(a.unite || '') : '') + '</div></td>' +
        '<td class="num">' + badge(fq(num(a.quantite)) + ' ' + (a.unite || ''), bas ? 'b-rouge' : 'b-vert') + '</td>' + (gere ? '<td class="num">' + (puArticle(a) ? fcfa(puArticle(a)) + '<div class="muet">par ' + esc(a.unite || 'unité') + '</div>' : badge('à saisir', 'b-orange')) + '</td>' : '') + '<td class="num muet">' + fq(num(a.seuil)) + '</td>' +
        '<td class="num" style="white-space:nowrap">' + (gere ? '<button class="btn btn-clair btn-petit" data-act="achat" data-id="' + a.id + '">' + I('entree') + 'Achat</button> ' : '') + '<button class="btn btn-clair btn-petit" data-act="mvt" data-id="' + a.id + '" data-t="sortie" aria-label="Sortie de stock">' + I('sortieStock') + 'Sortie</button></td></tr>'; }).join('') + '</tbody></table></div>') +
      '<div class="grille g2">' + (gere ? '<div class="carte carte-pad"><h2>Derniers achats</h2>' + (ach.length ? ach.map(x => '<div class="ligne-liste"><div><b>' + esc(x.articleNom) + '</b> <span class="muet">· ' + esc(x.fournisseur || '') + '</span><div class="muet">' + dcourt(toDate(x.createdAt)) + ' · ' + fq(x.quantite) + ' ' + esc(x.unite || '') + ' · ' + fcfa(x.prixUnitaire) + ' l\'unité</div></div><b>' + fcfa(x.montant) + '</b></div>').join('') : '<p class="muet" style="margin:0">Aucun achat enregistré.</p>') + '</div>' : '') +
      '<div class="carte carte-pad"><h2>Derniers mouvements</h2>' + (mv.length ? mv.map(m => '<div class="ligne-liste"><div><b>' + esc(m.articleNom) + '</b> <span class="muet">· ' + esc(m.motif || '') + '</span><div class="muet">' + dhfmt(toDate(m.createdAt)) + ' · ' + esc(m.par || '') + '</div></div>' + badge((m.type === 'entree' ? '+' : '−') + fq(num(m.qte)), m.type === 'entree' ? 'b-vert' : 'b-orange') + '</div>').join('') : '<p class="muet" style="margin:0">Aucun mouvement.</p>') + '</div></div>'
      : '<div class="carte">' + vide('stock', 'Aucun article en stock', 'Installez le stock de départ (papiers, toners, pochettes, spirales) ou créez vos articles.', estAdmin() ? btn('Installer le stock et les services DG', 'installer-depart', 'btn-orange', 'telecharger') : btn('Nouvel article', 'nouvel-article', 'btn-orange', 'plus')) + '</div>');
};
/* Stock en images : chaque article avec sa photo, fond retiré quand il est uni */
const COUL_CAT_ART = { Papier: '#1EA0E6', 'Encre & toner': '#E5007E', Reliure: '#F5A623', Plastification: '#0891B2', Autre: '#7C3AED' };
function stockImages(l, gere) {
  if (!l.length) return '<div class="carte">' + vide('loupe', 'Aucun article trouvé', '') + '</div>';
  return '<div class="st-g">' + l.map(a => { const bas = num(a.quantite) <= num(a.seuil), c = COUL_CAT_ART[a.categorie] || '#64748B';
    return '<div class="st-c' + (bas ? ' bas' : '') + '" style="--c:' + c + '"><button class="st-ph"' + (estAdmin() || role() === 'pao' ? ' data-act="st-photo" data-id="' + a.id + '" aria-label="Photo de ' + esc(a.nom) + '"' : ' tabindex="-1"') + '>' +
      (a.photo ? '<img alt="' + esc(a.nom) + '" loading="lazy" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(a.photo) + '&sz=w500">' : '<span class="st-sans">' + I('stock') + (estAdmin() || role() === 'pao' ? '<small>Ajouter une photo</small>' : '') + '</span>') + (bas ? '<em>Sous le seuil</em>' : '') + '</button>' +
      '<div class="st-i"' + (estAdmin() ? ' data-act="modifier-article" data-id="' + a.id + '"' : '') + '><b>' + esc(a.nom) + '</b><small>' + esc(a.categorie || '') + (gere && puArticle(a) ? ' · ' + fcfa(puArticle(a)) + ' / ' + esc(a.unite || 'unité') : '') + '</small></div>' +
      '<div class="st-b">' + badge(fq(num(a.quantite)) + ' ' + (a.unite || ''), bas ? 'b-rouge' : 'b-vert') + '<span>' + (gere ? '<button class="btn-icone" data-act="achat" data-id="' + a.id + '" aria-label="Achat" title="Achat">' + I('entree') + '</button>' : '') + '<button class="btn-icone" data-act="mvt" data-id="' + a.id + '" data-t="sortie" aria-label="Sortie de stock" title="Sortie">' + I('sortieStock') + '</button></span></div></div>'; }).join('') + '</div>';
}
/* Retire un fond uni : remplissage depuis les bords, puis l'article est centré sur un carré blanc avec une ombre douce */
/* v44 — Rappels : ce que l'application surveille seule, plus les rendez-vous et tâches saisis ; alertes répétées, avec un son */
const RAP_TYPES = [['liv', 'Livraisons promises', 'La veille, le jour même chaque heure, puis toutes les 30 min en cas de retard', 'livraison', '#FDECEC'], ['stock', 'Stock sous le seuil', 'Chaque matin, tant que l\'article n\'est pas racheté', 'stock', '#FFF4E0'], ['impaye', 'Commandes livrées non soldées', 'Tous les 3 jours, avec le montant restant', 'argent', '#E5F5EC'],
  ['devis', 'Devis sans réponse', 'Après 3 jours, puis tous les 3 jours', 'devis', '#E8F0FC'], ['preuve', 'Paiements à vérifier', 'Toutes les heures, pour la caisse', 'ok', '#F1ECFB'], ['perso', 'Rendez-vous et tâches saisis', 'À l\'heure choisie, répété jusqu\'à « C\'est fait »', 'cal', '#F3F1EC']];
const lsJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const rapCfg = () => Object.assign({ son: true, off: {} }, lsJ('dg-rap-cfg', {}));
const rapEtat = () => lsJ('dg-rap', {});
function rapNoter(id, o) { const E = rapEtat(), lim = Date.now() - 12 * 864e5; Object.keys(E).forEach(k => { if ((E[k].t || 0) < lim) delete E[k]; }); E[id] = Object.assign({}, E[id], o, { t: Date.now() }); try { localStorage.setItem('dg-rap', JSON.stringify(E)); } catch (e) { /* rien */ } }
function rappelsAuto() {
  if (!S.profil || estAssocie()) return [];
  const R = [], auj = debutJour(new Date()), j = isoJour(auj), dem = isoJour(new Date(auj.getTime() + 864e5)), n3 = Math.floor(auj.getTime() / (3 * 864e5)), C = S.data.commandes || [], cours = C.filter(enCours), off = rapCfg().off;
  const noms = l => l.slice(0, 3).map(c => c.clientNom || c.numero).join(', ') + (l.length > 3 ? '…' : '');
  if (!off.liv && (peut('commandes') || peut('livraisons'))) {
    const ret = cours.filter(c => c.dateLivraison && c.dateLivraison < j), auJ = cours.filter(c => c.dateLivraison === j), dm = cours.filter(c => c.dateLivraison === dem);
    if (ret.length) R.push({ id: 'liv-retard:' + j, type: 'liv', ic: 'alerte', titre: ret.length + ' commande(s) en retard de livraison', sous: noms(ret), lien: '#/commandes', niv: 'rouge', lib: 'en retard', repete: 30 });
    if (auJ.length) R.push({ id: 'liv-jour:' + j, type: 'liv', ic: 'livraison', titre: auJ.length + ' livraison(s) promise(s) aujourd\'hui', sous: noms(auJ), lien: peut('livraisons') ? '#/livraisons' : '#/commandes', niv: 'rouge', lib: 'aujourd\'hui', repete: 60 });
    if (dm.length) R.push({ id: 'liv-demain:' + j, type: 'liv', ic: 'livraison', titre: dm.length + ' livraison(s) promise(s) demain', sous: noms(dm), lien: '#/commandes', niv: 'orange', lib: 'demain', repete: 0 });
  }
  if (!off.stock && peut('stock')) { const a = (S.data.stock || []).filter(x => num(x.quantite) <= num(x.seuil)); if (a.length) R.push({ id: 'stock:' + j, type: 'stock', ic: 'stock', titre: a.length + ' article(s) à racheter', sous: a.slice(0, 3).map(x => x.nom).join(', ') + (a.length > 3 ? '…' : ''), lien: '#/stock', niv: 'orange', lib: 'à faire', repete: 0 }); }
  if (!off.impaye && peut('encaissements')) { const l = C.filter(c => c.type === 'commande' && c.statut === 'livrée' && reste(c) > 0); if (l.length) R.push({ id: 'impaye:' + n3, type: 'impaye', ic: 'argent', titre: l.length + ' commande(s) livrée(s) non soldée(s)', sous: fcfa(l.reduce((t, c) => t + reste(c), 0)) + ' à encaisser · ' + noms(l), lien: '#/encaissements', niv: 'orange', lib: 'à encaisser', repete: 0 }); }
  if (!off.devis && peut('devis')) { const l = C.filter(c => (c.type === 'devis' || c.devisNumero) && aRelancer(c)); if (l.length) R.push({ id: 'devis:' + n3, type: 'devis', ic: 'devis', titre: l.length + ' devis sans réponse à relancer', sous: noms(l), lien: '#/devis', niv: 'gris', lib: 'à relancer', repete: 0 }); }
  if (!off.preuve && peut('encaissements')) { const n = C.reduce((t, c) => t + (c.preuvesAttente || []).length, 0); if (n) R.push({ id: 'preuve:' + j, type: 'preuve', ic: 'ok', titre: n + ' paiement(s) à vérifier', sous: 'Captures ou SMS reçus, à confirmer', lien: '#/encaissements', niv: 'orange', lib: 'à vérifier', repete: 60 }); }
  return R;
}
const RAP_POUR = [['moi', 'Moi seulement'], ['tous', 'Toute l\'équipe'], ['caisse', 'La caisse'], ['atelier', 'L\'atelier']];
const rapPourMoi = x => x.pour === 'tous' || (x.pour === 'caisse' && (role() === 'caissier' || estAdmin())) || (x.pour === 'atelier' && (['operateur', 'pao'].indexOf(role()) >= 0 || estAdmin())) || x.par === (S.user && S.user.uid);
function rappelsPerso() {
  if (!S.profil || estAssocie() || rapCfg().off.perso) return [];
  const E = rapEtat(), now = Date.now();
  return ((S.rappelsP || {}).items || []).filter(rapPourMoi).map(x => Object.assign({ src: 'p' }, x)).concat((S.mesRappels || []).map(x => Object.assign({ src: 'm' }, x)))
    .filter(x => x.id && x.titre && !(E[x.id] || {}).fait).map(x => { const q = new Date(x.quand), du = q.getTime() <= now, h = Math.round((q.getTime() - now) / 36e5);
      return { id: x.id, type: 'perso', perso: true, src: x.src, ic: 'cal', titre: x.titre, sous: dhfmt(q) + (num(x.repete) ? ' · rappel toutes les ' + (num(x.repete) >= 1440 ? '24 h' : num(x.repete) + ' min') : '') + (x.src === 'p' && x.parNom ? ' · ' + x.parNom : ''), quand: q, du, niv: du ? 'rouge' : h < 24 ? 'orange' : 'gris', lib: du ? 'maintenant' : h < 1 ? 'dans moins d\'1 h' : h < 24 ? 'dans ' + h + ' h' : dcourt(q), repete: num(x.repete), son: x.son !== false }; })
    .sort((a, b) => a.quand - b.quand);
}
const rappelsTous = () => rappelsPerso().concat(rappelsAuto());
function rappelsCarteHtml() {
  if (!S.profil || estAssocie()) return '';
  const E = rapEtat(), L = rappelsTous().filter(r => !(E[r.id] || {}).fait).filter(r => !r.perso || r.du || r.quand.getTime() - Date.now() < 7 * 864e5).slice(0, 6);
  return '<section class="carte carte-pad suivi rap-c"><div class="cj-t"><i class="s-ic">' + I('cloche') + '</i><h2>Rappels et rendez-vous</h2><button class="btn-icone" data-act="rap-reglages" aria-label="Régler les rappels et le son" title="Régler les rappels">' + I('reglages') + '</button><button class="btn-icone rap-plus" data-act="rap-nouveau" aria-label="Nouveau rappel" title="Nouveau rappel">' + I('plus') + '</button></div><div class="rap-l">' +
    (L.length ? L.map(r => '<div class="rap-i n-' + r.niv + '">' + (r.lien ? '<a href="' + r.lien + '">' : '<span class="rap-a">') + '<i>' + I(r.ic) + '</i><span><b>' + esc(r.titre) + '</b><small>' + esc(r.sous || '') + '</small></span><em>' + esc(r.lib) + '</em>' + (r.lien ? '</a>' : '</span>') + '<button class="btn-icone" data-act="rap-fait" data-id="' + esc(r.id) + '" aria-label="C\'est fait" title="C\'est fait">' + I('ok') + '</button></div>').join('')
      : '<p class="rap-v">' + I('ok') + 'Aucun rappel : tout est à jour.</p>') + '</div></section>';
}
/* Son court, sans fichier : deux notes. Sans geste préalable de l'utilisateur, le navigateur reste muet. */
function rapSon() { try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = rapSon.a || (rapSon.a = new A()); if (a.state === 'suspended') a.resume().catch(() => {});
  [[880, 0], [1175, 0.18], [880, 0.5], [1175, 0.68]].forEach(([f, t]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, a.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.16); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.18); }); } catch (e) { /* rien */ } }
function rapAlerter(r) {
  let z = $('#rap-zone'); if (!z) { z = document.createElement('div'); z.id = 'rap-zone'; z.setAttribute('role', 'alert'); document.body.appendChild(z); }
  Array.from(z.children).forEach(c => { if (c.dataset.rid === r.id) c.remove(); });
  while (z.children.length >= 2) z.firstChild.remove();
  const c = document.createElement('div'); c.className = 'rap-al n-' + r.niv; c.dataset.rid = r.id;
  c.innerHTML = '<div class="rap-al-t"><i>' + I('cloche') + '</i><b>' + esc(r.titre) + '</b><button class="btn-icone" data-act="rap-fermer" aria-label="Fermer">' + I('x') + '</button></div>' + (r.sous ? '<p>' + esc(r.sous) + '</p>' : '') +
    '<div class="rap-al-b">' + (r.lien ? '<button class="b1" data-act="rap-voir" data-l="' + r.lien + '">Voir</button>' : '') + '<button class="b2" data-act="rap-report" data-id="' + esc(r.id) + '">Dans 15 min</button><button class="b3" data-act="rap-fait" data-id="' + esc(r.id) + '">C\'est fait</button></div>';
  z.appendChild(c); setTimeout(() => { if (c.isConnected) c.remove(); }, 25000);
  if (rapCfg().son && r.son !== false) rapSon();
}
function rapTic() {
  if (!S.profil || estAssocie() || !S.route) return;
  const E = rapEtat(), now = Date.now(); let n = 0;
  rappelsTous().forEach(r => { const e = E[r.id] || {}; if (e.fait || (r.perso && !r.du) || (e.report && now < e.report) || n >= 2) return;
    if (!e.vu || (e.report && e.report > e.vu) || (r.repete && now - e.vu >= r.repete * 60000)) { rapAlerter(r); rapNoter(r.id, { vu: now }); n++; } });
}
setInterval(rapTic, 30000);
function rapRetirer(id) {
  const P = ((S.rappelsP || {}).items || []), M = S.mesRappels || [];
  if (M.some(x => x.id === id)) { S.mesRappels = M.filter(x => x.id !== id); db.collection('lectures').doc(S.user.uid).set({ uid: S.user.uid, rappels: S.mesRappels }, { merge: true }).catch(() => {}); }
  else if (P.some(x => x.id === id) && estAdmin()) { S.rappelsP = { items: P.filter(x => x.id !== id) }; db.collection('parametres').doc('rappels').set(S.rappelsP).catch(() => {}); }
}
function formRappel() {
  const d = new Date(Date.now() + 36e5), p2 = n => String(n).padStart(2, '0');
  modal({ titre: 'Nouveau rappel', corps: '<form id="f-rap">' + champ('Quoi', input('titre', '', 'required maxlength="90" placeholder="Ex. : appeler le fournisseur de papier"')) +
      '<div class="ligne-champs">' + champ('Le', input('jour', isoJour(d), 'type="date" required')) + champ('À', input('heure', p2(d.getHours()) + ':00', 'type="time" required')) + '</div>' +
      '<div class="ligne-champs">' + champ('Répéter l\'alerte', select('repete', [{ v: '0', l: 'Une seule fois' }, { v: '15', l: 'Toutes les 15 min' }, { v: '30', l: 'Toutes les 30 min' }, { v: '60', l: 'Toutes les heures' }, { v: '1440', l: 'Chaque jour' }], '30')) +
      champ('Pour qui', select('pour', (estAdmin() ? RAP_POUR : RAP_POUR.slice(0, 1)).map(x => ({ v: x[0], l: x[1] })), 'moi')) + '</div>' +
      '<label class="check"><input type="checkbox" name="son" checked> Avec un son</label><p class="muet" style="font-size:12.5px;margin:8px 0 0">L\'alerte revient jusqu\'à ce que quelqu\'un touche « C\'est fait ». Elle s\'affiche quand l\'application est ouverte.</p></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-rap">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-rap', el).onclick = async () => { const f = $('#f-rap', el), titre = v(f, 'titre'); if (!titre) return toast('Écrivez ce qu\'il faut rappeler.', true);
      const q = new Date(v(f, 'jour') + 'T' + (v(f, 'heure') || '08:00')); if (isNaN(q)) return toast('Date ou heure incorrecte.', true);
      const x = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), titre, quand: q.toISOString(), repete: num(v(f, 'repete')), son: f.querySelector('[name=son]').checked, pour: v(f, 'pour'), par: S.user.uid, parNom: S.profil.nom };
      if (x.pour === 'moi') { S.mesRappels = (S.mesRappels || []).concat([x]); await ecrire(db.collection('lectures').doc(S.user.uid).set({ uid: S.user.uid, rappels: S.mesRappels }, { merge: true }), 'Rappel enregistré'); }
      else { S.rappelsP = { items: ((S.rappelsP || {}).items || []).concat([x]) }; await ecrire(db.collection('parametres').doc('rappels').set(S.rappelsP), 'Rappel enregistré pour ' + (RAP_POUR.find(y => y[0] === x.pour) || [])[1].toLowerCase()); }
      rapSon(); fermer(); page(); }; } });
}
/* v44 — Mur des travaux sur ordinateur : à droite, le descriptif du travail, qui change toutes les 9 secondes */
const pcLarge = () => document.documentElement.classList.contains('pc') && window.innerWidth >= 1180;
const SPEC_REAL = [['format', 'Format'], ['interieur', 'Intérieur'], ['couverture', 'Couverture'], ['reliure', 'Reliure et finition'], ['pao', 'Mise en page'], ['delai', 'Délai moyen']];
function murDescHtml(x) {
  const sp = SPEC_REAL.filter(k => x[k[0]]);
  return '<div class="md-h">' + imgReal(x, 300) + '<div><span class="md-f">' + esc(x.famille || 'Réalisation') + '</span><h3>' + esc(x.titre || '') + '</h3>' + (x.client && x.clientOk ? '<small>Réalisé pour ' + esc(x.client) + '</small>' : '') + '</div></div>' +
    (x.desc ? '<p class="md-p">' + esc(x.desc) + '</p>' : '') + (sp.length ? '<div class="md-s">' + sp.map(k => '<div><small>' + k[1] + '</small>' + esc(x[k[0]]) + '</div>').join('') + '</div>' : '') +
    (!x.desc && !sp.length ? '<p class="md-v">' + (peut('realisations') ? 'Ce travail n\'a pas encore de descriptif. Ouvrez-le dans <a href="#/realisations">Réalisations</a> pour indiquer le format, le papier, la couverture, la reliure et le délai.' : 'Un travail réalisé par DG Imprimerie.') + '</p>' : '') +
    (peut('comptoir') ? '<button class="md-b" data-act="acc-action" data-k="commande">Commander le même travail' + I('chevron') + '</button>' : '');
}
function lancerMur() {
  clearInterval(S.murT); const el = $('#mur-d'); if (!el) return;
  const L = reals().filter(x => x.mur !== false).slice(0, 30); if (L.length < 2) return; let i = 0;
  S.murT = setInterval(() => { const z = $('#mur-d'); if (!z) return clearInterval(S.murT); if (z.matches(':hover')) return; i = (i + 1) % L.length; z.classList.add('sort'); setTimeout(() => { z.innerHTML = murDescHtml(L[i]); z.classList.remove('sort'); }, 260); }, 9000);
}
/* v42 — logo DG apposé en bas à droite de chaque photo d'article ou de service */
function tamponLogo(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
  return new Promise(ok => { const im = new Image(); im.onload = () => { const g = c.getContext('2d'), lw = Math.round(c.width * 0.17), lh = Math.round(im.height * lw / im.width), x = c.width - lw - Math.round(c.width * 0.024), y = c.height - lh - Math.round(c.height * 0.02);
      g.save(); g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = Math.max(4, Math.round(lw * 0.07)); g.drawImage(im, x, y, lw, lh); g.restore(); g.drawImage(im, x, y, lw, lh); ok(c); };
    im.onerror = () => ok(c); im.src = 'logo-tampon.png'; });
}
async function fichierTamponne(file) {
  const u = URL.createObjectURL(file), im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Image illisible')); i.src = u; });
  const k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  const t = await tamponLogo(c), blob = await new Promise(r => t.toBlob(r, 'image/jpeg', 0.9)); return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}
function detourer(img, tol, retirer) {
  const k = Math.min(1, 900 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data, masque = new Uint8Array(w * h);
  let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
  if (retirer) {
    const bord = []; for (let x = 0; x < w; x += 3) { bord.push(x, (h - 1) * w + x); } for (let y = 0; y < h; y += 3) { bord.push(y * w, y * w + w - 1); }
    const moy = [0, 1, 2].map(ch => { const v = bord.map(i => p[i * 4 + ch]).sort((a, b) => a - b); return v[v.length >> 1]; });
    const dist = i => Math.abs(p[i * 4] - moy[0]) + Math.abs(p[i * 4 + 1] - moy[1]) + Math.abs(p[i * 4 + 2] - moy[2]);
    const pile = bord.filter(i => dist(i) < tol * 3); pile.forEach(i => { masque[i] = 1; });
    while (pile.length) { const i = pile.pop(), x = i % w, y = (i / w) | 0;
      [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([a, b]) => { if (a < 0 || b < 0 || a >= w || b >= h) return; const j = b * w + a; if (!masque[j] && dist(j) < tol * 3) { masque[j] = 1; pile.push(j); } }); }
    x0 = w; y0 = h; x1 = 0; y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x;
      if (masque[i]) { p[i * 4 + 3] = 0; continue; }
      const voisin = (x > 0 && masque[i - 1]) || (x < w - 1 && masque[i + 1]) || (y > 0 && masque[i - w]) || (y < h - 1 && masque[i + w]); if (voisin) p[i * 4 + 3] = 150;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
    g.putImageData(d, 0, 0);
  }
  const T = 1000, cw = x1 - x0 + 1, ch = y1 - y0 + 1, e = Math.min(T * 0.82 / cw, T * 0.78 / ch), dw = cw * e, dh = ch * e, ox = (T - dw) / 2, oy = (T - dh) / 2 - T * 0.03;
  const o = document.createElement('canvas'); o.width = o.height = T; const q = o.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, T, T);
  if (retirer) { const gr = q.createRadialGradient(T / 2, oy + dh, 4, T / 2, oy + dh, dw * 0.55); gr.addColorStop(0, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.save(); q.translate(T / 2, oy + dh); q.scale(1, 0.16); q.translate(-T / 2, -(oy + dh)); q.fillStyle = gr; q.beginPath(); q.arc(T / 2, oy + dh, dw * 0.55, 0, 7); q.fill(); q.restore(); }
  q.drawImage(c, x0, y0, cw, ch, ox, oy, dw, dh); return o;
}
function formPhotoArticle(a) {
  let img = null, rendu = null;
  modal({ titre: 'Photo de « ' + a.nom + ' »', corps: (a.photo ? '<div class="st-avant"><img alt="" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(a.photo) + '&sz=w500"><span>Photo actuelle</span></div>' : '') +
      '<form id="f-sp">' + champ('Nouvelle photo (prise de face, sur un fond uni de préférence)', '<input type="file" name="ph" accept="image/*" capture="environment">') +
      '<label class="check"><input type="checkbox" name="det" checked> Retirer le fond automatiquement</label><div class="champ"><label>Finesse du détourage</label><input type="range" name="tol" min="6" max="40" value="16"></div>' +
      '<div class="st-prev" hidden><div><canvas id="sp-a"></canvas><span>Avant</span></div><div><canvas id="sp-b"></canvas><span>Après</span></div></div>' +
      '<p class="muet" style="font-size:13px">Fond chargé ou objet de la même couleur que le fond ? Utilisez le prompt ST-01 de la <a href="#/graphique">Banque graphique</a> pour obtenir une photo propre, puis déposez-la ici.</p></form>',
    pied: (a.photo ? '<button class="btn btn-clair" id="b-sp-x" style="margin-right:auto">' + I('x') + 'Retirer la photo</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-sp" disabled>' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { const f = $('#f-sp', el), b = $('#b-sp', el);
      const maj = () => { if (!img) return; rendu = detourer(img, num(f.tol.value), f.det.checked); const A = $('#sp-a', el), B = $('#sp-b', el); [[A, img], [B, rendu]].forEach(([cv, src]) => { const k = 300 / Math.max(src.width, src.height); cv.width = src.width * k; cv.height = src.height * k; cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height); }); $('.st-prev', el).hidden = false; b.disabled = false; };
      f.ph.onchange = () => { const fi = f.ph.files[0]; if (!fi) return; const u = URL.createObjectURL(fi), im = new Image(); im.onload = () => { img = im; maj(); URL.revokeObjectURL(u); }; im.src = u; };
      f.det.onchange = maj; f.tol.oninput = maj;
      if ($('#b-sp-x', el)) $('#b-sp-x', el).onclick = async () => { await ecrire(db.collection('stock').doc(a.id).update({ photo: null, updatedAt: now() }), 'Photo retirée'); fermer(); };
      b.onclick = async () => { if (!rendu) return; b.disabled = true; b.textContent = 'Envoi…';
        try { const tc = await tamponLogo(rendu), blob = await new Promise(r => tc.toBlob(r, 'image/jpeg', 0.9)); const id = await envoyerImageDrive(new File([blob], 'stock.jpg', { type: 'image/jpeg' }), 'stock-' + a.nom, 'image');
          await ecrire(db.collection('stock').doc(a.id).update({ photo: id, updatedAt: now() }), 'Photo enregistrée'); journaliser('stock', 'Photo de l\'article « ' + a.nom + ' »'); fermer(); }
        catch (e) { b.disabled = false; b.textContent = 'Enregistrer'; toast('Erreur : ' + (e.message || e), true); } }; } });
}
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
      if (del) del.onclick = () => supprimer({ libelle: 'l\'article « ' + a.nom + ' »', items: [{ col: 'stock', id: a.id }] }, fermer);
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
      '<label class="check"><input type="checkbox" name="initial"> Stock de départ (déjà payé avant de commencer avec l\'application)</label><label class="check"><input type="checkbox" name="paye" checked> Payé maintenant (enregistrer la dépense en caisse)</label><div class="ligne-champs" style="margin-top:8px">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</div></form>',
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
      const ini = f.querySelector('[name=initial]'), py = f.querySelector('[name=paye]'); ini.onchange = () => { py.closest('label').style.opacity = ini.checked ? .45 : 1; py.disabled = ini.checked; f.querySelector('[name=mode]').closest('.ligne-champs').style.display = ini.checked ? 'none' : ''; };
      $('#b-ach', el).onclick = () => {
        const r = calc(); if (!(r.qte > 0) || !(r.montant > 0)) return toast('Indiquez le nombre de lots, le prix d\'un lot et les unités par lot.', true);
        const b = db.batch(), ra = db.collection('achats').doc(), fournisseur = v(f, 'fournisseur'), initial = f.querySelector('[name=initial]').checked, paye = initial || f.querySelector('[name=paye]').checked;
        b.set(ra, { articleId: r.x.id, articleNom: r.x.nom, unite: r.x.unite || '', fournisseur, nbLots: r.n, prixLot: r.pl, qteLot: r.ql, frais: r.fr, quantite: r.qte, montant: r.montant, prixUnitaire: Math.round(r.pu * 100) / 100, paye, initial, par: S.profil.nom, createdAt: now() });
        b.update(db.collection('stock').doc(r.x.id), { quantite: FV.increment(r.qte), prixUnitaire: Math.round(r.cmup * 100) / 100, prixLot: r.pl, qteLot: r.ql, fournisseur, updatedAt: now() });
        b.set(db.collection('mouvements').doc(), { articleId: r.x.id, articleNom: r.x.nom, type: 'entree', qte: r.qte, motif: (initial ? 'Stock de départ' : 'Achat') + (fournisseur ? ' · ' + fournisseur : ''), par: S.profil.nom, createdAt: now() });
        if (paye && !initial) b.set(db.collection('depenses').doc(), { libelle: 'Achat · ' + fq(r.n) + ' × ' + r.x.nom, montant: r.montant, categorie: r.x.categorie === 'Encre & toner' ? 'Encre & toner' : 'Papier & consommables', mode: v(f, 'mode'), date: TS.now(), achatId: ra.id, par: S.profil.nom, createdAt: now() });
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
    ouvert: (el, fermer) => { $('#b-tarif', el).onclick = () => { const f = $('#f-tarif', el), d = {}; Object.keys(TARIF_DEF).forEach(k => d[k] = num(v(f, k))); const avant = tarif(), ch = Object.keys(d).filter(k => num(avant[k]) !== d[k]);
      if (ch.length) journaliser('prix', 'Paramètres de calcul : ' + ch.map(k => k + ' ' + fq(avant[k]) + ' → ' + fq(d[k])).join(', '));
      ecrire(db.collection('parametres').doc('tarif').set(d, { merge: true })); S.tarif = Object.assign({}, S.tarif, d); fermer(); toast('Paramètres enregistrés'); page(); }; }
  });
}

/* ============ LOT 2 · Rôles, Espace PDG, associés, journal, demandes, corbeille, sécurité ============ */
const estPDG = () => role() === 'pdg';
const estAssocie = () => role() === 'associe';
/* Modules ouverts aux associés : chaque module donne accès à des pages et, dans les règles de sécurité, à des collections */
const MODULES_ASSOC = [
  { k: 'commandes', lib: 'Commandes, comptoir, atelier et livraisons', pages: ['comptoir', 'production', 'livraisons', 'commandes'], ecrit: ['commandes', 'paiements', 'clients', 'compteurs', 'stock', 'mouvements'], lit: ['produits'] },
  { k: 'clients', lib: 'Clients', pages: ['clients'], ecrit: ['clients'], lit: ['commandes'] },
  { k: 'catalogue', lib: 'Catalogue, tarifs et calculateur', pages: ['catalogue', 'calculateur'], ecrit: ['produits'], lit: ['stock'] },
  { k: 'stock', lib: 'Stock et achats', pages: ['stock'], ecrit: ['stock', 'mouvements', 'achats', 'depenses'], lit: [] },
  { k: 'facturation', lib: 'Facturation et avoirs', pages: ['facturation'], ecrit: ['factures', 'commandes', 'compteurs'], lit: ['paiements', 'clients'] },
  { k: 'ecoles', lib: 'Établissements et abonnements DG SCHOOLS', pages: ['etablissements'], ecrit: ['contrats', 'clients', 'commandes', 'factures', 'compteurs'], lit: ['paiements'] },
  { k: 'editions', lib: 'DG Éditions : titres, ventes et droits d\'auteur', pages: ['editions'], ecrit: ['titres', 'auteurs', 'ventesLivres', 'droitsLivres', 'promotions', 'commandes', 'paiements', 'depenses', 'compteurs', 'clients'], lit: ['produits', 'stock'] },
  { k: 'cellule', lib: 'Cellule scientifique', pages: ['cellule'], ecrit: ['projets', 'depenses', 'titres'], lit: ['clients'] },
  { k: 'education', lib: 'Éducation et formation', pages: ['education'], ecrit: ['stagiaires', 'formations', 'missions', 'partenaires', 'commandes', 'factures', 'paiements', 'compteurs', 'clients'], lit: [] },
  { k: 'chantier', lib: 'Projet de construction de l\'école du groupe', pages: ['chantier'], ecrit: ['chantier'], lit: [] },
  { k: 'finances', lib: 'Finances : caisse, dépenses, trésorerie et rapports', pages: ['caisse', 'rapports', 'finances'], ecrit: ['paiements', 'depenses', 'clotures', 'commandes', 'tresorerie', 'budgets', 'achats'], lit: ['clients', 'factures', 'achats', 'stock'] }
];
const POLES = ['DG Imprimerie', 'DG Éditions', 'DG SCHOOLS', 'Cellule scientifique', 'Éducation et formation'];
const droitA = k => (S.profil && S.profil.droits && S.profil.droits[k]) || '';
const niveauPage = r => { if (!estAssocie()) return 'ecrire'; const m = MODULES_ASSOC.find(x => x.pages.indexOf(r) >= 0); return m ? droitA(m.k) : 'lire'; };
/* Accès par collection, calculé à partir des droits par module (c'est ce que lisent les règles Firestore) */
function accesDepuisDroits(droits) {
  const a = {}, rang = { '': 0, lire: 1, ecrire: 2 }, maxi = (c, n) => { if (rang[n] > rang[a[c] || '']) a[c] = n; };
  MODULES_ASSOC.forEach(m => { const n = droits[m.k]; if (!n) return; m.ecrit.forEach(c => maxi(c, n)); m.lit.forEach(c => maxi(c, 'lire')); });
  return a;
}

/* ----- Appareil et journal d'activité (lignes ajoutées, jamais modifiées ni effacées) ----- */
function appareilId() {
  try { let id = localStorage.getItem('dg-appareil'); if (!id) { id = 'A' + Math.random().toString(36).slice(2, 10).toUpperCase(); localStorage.setItem('dg-appareil', id); } return id; } catch (e) { return 'inconnu'; }
}
function appareilNom() {
  const u = navigator.userAgent;
  const sys = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Téléphone Android' : 'Tablette Android') : /Windows/.test(u) ? 'PC Windows' : /Macintosh/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Appareil';
  const nav = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'navigateur';
  return sys + ' · ' + nav;
}
function journaliser(type, texte, extra) {
  if (!S.user || !S.profil) return Promise.resolve();
  return db.collection('journal').add(Object.assign({ type, texte, uid: S.user.uid, par: S.profil.nom || '', role: role(), appareil: appareilId(), createdAt: now() }, extra || {})).catch(e => console.warn('journal', e));
}
/* Traçabilité : une entrée dans le dossier (visible de l'équipe) + une ligne au journal du PDG (que personne ne peut modifier ni effacer) */
const H = (module, action, o) => Object.assign({ module, action, statut: action, le: new Date().toISOString(), par: S.profil ? S.profil.nom : '' }, o || {});
function tracer(module, action, ref, details, motif) {
  const d = (details || []).filter(x => String(x.avant) !== String(x.apres));
  journaliser('dossier', libModule(module) + ' · ' + action + (ref ? ' · ' + ref : '') + (d.length ? ' · ' + d.map(x => x.champ + ' : ' + (x.avant === '' ? '—' : x.avant) + ' → ' + (x.apres === '' ? '—' : x.apres)).join(' ; ') : '') + (motif ? ' · motif : ' + motif : ''), { module, action, ref: ref || '', details: d, motif: motif || '' });
}
const libModule = m => ({ devis: 'Devis', commandes: 'Commandes', encaissements: 'Encaissements', livraisons: 'Livraisons' })[m] || m;
const TYPES_J = { retrait: ['Retrait associé', 'b-violet'], dossier: ['Dossier', 'b-bleu'], paiement: ['Paiement', 'b-orange'], connexion: ['Connexion', 'b-gris'], prix: ['Prix', 'b-orange'], facture: ['Facture', 'b-bleu'], avoir: ['Avoir', 'b-bleu'], suppression: ['Suppression', 'b-rouge'], restauration: ['Restauration', 'b-vert'], droits: ['Droits', 'b-violet'], demande: ['Demande', 'b-orange'], securite: ['Sécurité', 'b-noir'] };

/* ----- Connexion : contrôle de révocation, journal, appareils du PDG ----- */
const tSec = () => Math.floor(Date.now() / 1000);
async function sessionRevoquee(u, p) {
  if (!p || !num(p.revoque)) return false;
  try { const t = await u.getIdTokenResult(); return Math.floor(Date.parse(t.authTime) / 1000) <= num(p.revoque); } catch (e) { return false; }
}
async function apresConnexion() {
  const cle = 'dg-cnx-' + S.user.uid;
  let dejaNote = false; try { dejaNote = sessionStorage.getItem(cle) === '1'; sessionStorage.setItem(cle, '1'); } catch (e) {}
  if (!dejaNote) journaliser('connexion', 'Connexion · ' + appareilNom(), { nav: appareilNom() });
  if (!estPDG()) return;
  try {
    const ref = db.collection('secrets').doc(S.user.uid), d = await ref.get(), x = d.exists ? d.data() : {};
    const ap = (x.appareils || []).slice(), id = appareilId(), i = ap.findIndex(a => a.id === id), le = new Date().toISOString();
    if (i >= 0) ap[i] = Object.assign({}, ap[i], { dernier: le, nom: appareilNom() });
    else { ap.push({ id, nom: appareilNom(), premier: le, dernier: le, nouveau: ap.length > 0 }); if (ap.length > 1) journaliser('securite', 'Nouvel appareil sur le compte PDG · ' + appareilNom()); }
    await ref.set({ appareils: ap.slice(-20) }, { merge: true });
  } catch (e) { console.warn('appareils', e); }
}

/* ----- Corbeille : rien n'est effacé sans trace ; seul le PDG supprime et peut restaurer ----- */
async function lireDoc(col, id) {
  const l = S.data[col]; const x = l && l.find(y => y.id === id);
  if (x) { const c = Object.assign({}, x); delete c.id; return c; }
  try { const d = await db.collection(col).doc(id).get(); return d.exists ? d.data() : null; } catch (e) { return null; }
}
/* o = { libelle, items: [{ col, id }], ajust: [{ col, id, champ, delta }] } */
async function supprimer(o, apres) {
  if (estPDG()) {
    if (!await confirmer('Supprimer ' + o.libelle + ' ? L\'élément part dans la corbeille de l\'Espace PDG : vous pourrez le restaurer.', 'Supprimer', true)) return false;
    await executerSuppression(o); if (apres) apres(); return true;
  }
  if (!await confirmer('Seul le PDG peut supprimer. Envoyer une demande de suppression pour ' + o.libelle + ' ?', 'Envoyer la demande')) return false;
  await envoyerDemande('suppression', 'Supprimer ' + o.libelle, { items: o.items, ajust: o.ajust || [], libelle: o.libelle });
  return false;
}
async function executerSuppression(o) {
  const items = [];
  for (const it of o.items) { const data = await lireDoc(it.col, it.id); if (data) items.push({ col: it.col, id: it.id, data }); }
  if (!items.length) { toast('Élément introuvable (déjà supprimé ?).', true); return; }
  const b = db.batch();
  b.set(db.collection('corbeille').doc(), { libelle: o.libelle, items, ajust: o.ajust || [], par: S.profil.nom, uid: S.user.uid, createdAt: now() });
  items.forEach(it => b.delete(db.collection(it.col).doc(it.id)));
  (o.ajust || []).forEach(a => b.update(db.collection(a.col).doc(a.id), { [a.champ]: FV.increment(num(a.delta)) }));
  await ecrire(b.commit(), 'Supprimé · restaurable depuis la corbeille');
  journaliser('suppression', 'Suppression : ' + o.libelle, { cols: items.map(i => i.col) });
}
async function restaurer(k) {
  if (!await confirmer('Restaurer ' + k.libelle + ' ?', 'Restaurer')) return;
  const b = db.batch();
  (k.items || []).forEach(it => b.set(db.collection(it.col).doc(it.id), it.data));
  (k.ajust || []).forEach(a => b.update(db.collection(a.col).doc(a.id), { [a.champ]: FV.increment(-num(a.delta)) }));
  b.delete(db.collection('corbeille').doc(k.id));
  await ecrire(b.commit(), 'Restauré');
  journaliser('restauration', 'Restauration : ' + k.libelle);
}

/* ----- Demandes d'accord : suppression (PDG), prix sous le plancher et avoir (PDG ou administrateur) ----- */
const TYPES_D = { suppression: 'Suppression', plancher: 'Prix sous le plancher', avoir: 'Avoir' };
function envoyerDemande(type, texte, donnees, batch) {
  const d = { type, texte, donnees: donnees || {}, statut: 'attente', parUid: S.user.uid, par: S.profil.nom, createdAt: now() };
  if (batch) { batch.set(db.collection('demandes').doc(), d); return null; }
  journaliser('demande', 'Demande : ' + texte);
  return ecrire(db.collection('demandes').add(d), 'Demande envoyée au PDG / à l\'administrateur');
}
const peutDecider = d => estPDG() || (estAdmin() && d.type !== 'suppression');
async function deciderDemande(d, accepte) {
  if (!peutDecider(d)) return toast('Seul le PDG peut décider de cette demande.', true);
  if (d.statut !== 'attente') return;
  if (!await confirmer((accepte ? 'Accepter' : 'Refuser') + ' : « ' + d.texte + ' » (demandé par ' + d.par + ') ?', accepte ? 'Accepter' : 'Refuser', !accepte)) return;
  const x = d.donnees || {};
  if (accepte) {
    if (d.type === 'suppression') await executerSuppression({ libelle: x.libelle || d.texte, items: x.items || [], ajust: x.ajust || [] });
    if (d.type === 'plancher' && x.commandeId) await ecrire(db.collection('commandes').doc(x.commandeId).update({ accordPlancher: 'ok', accordPar: S.profil.nom, updatedAt: now() }));
    if (d.type === 'avoir') { const f = S.data.factures.find(y => y.id === x.factureId); if (!f) return toast('Facture introuvable.', true); await creerAvoir(f, num(x.montant), x.motif, true); }
  } else if (d.type === 'plancher' && x.commandeId) await ecrire(db.collection('commandes').doc(x.commandeId).update({ accordPlancher: 'refuse', accordPar: S.profil.nom, updatedAt: now() }));
  await ecrire(db.collection('demandes').doc(d.id).update({ statut: accepte ? 'acceptee' : 'refusee', decidePar: S.profil.nom, decideLe: now() }), accepte ? 'Demande acceptée' : 'Demande refusée');
  journaliser('demande', (accepte ? 'Accord : ' : 'Refus : ') + d.texte + ' (demandé par ' + d.par + ')');
}
function blocDemandes(liste, vide_) {
  if (!liste.length) return '<p class="muet" style="margin:0">' + (vide_ || 'Aucune demande en attente.') + '</p>';
  return liste.map(d => '<div class="ligne-liste" style="cursor:default"><div style="min-width:0"><div>' + badge(TYPES_D[d.type] || d.type, d.type === 'suppression' ? 'b-rouge' : 'b-orange') + ' <b>' + esc(d.texte) + '</b></div><div class="muet">' + esc(d.par) + ' · ' + dhfmt(toDate(d.createdAt)) +
    (d.statut !== 'attente' ? ' · ' + (d.statut === 'acceptee' ? 'acceptée' : 'refusée') + ' par ' + esc(d.decidePar || '') : '') + '</div></div>' +
    (d.statut === 'attente' && peutDecider(d) ? '<div class="actions" style="flex-wrap:nowrap"><button class="btn btn-clair btn-petit" data-act="dem-non" data-id="' + d.id + '">Refuser</button><button class="btn btn-orange btn-petit" data-act="dem-oui" data-id="' + d.id + '">' + I('ok') + 'Accepter</button></div>'
      : badge(d.statut === 'attente' ? 'En attente' : d.statut === 'acceptee' ? 'Acceptée' : 'Refusée', d.statut === 'attente' ? 'b-orange' : d.statut === 'acceptee' ? 'b-vert' : 'b-rouge')) + '</div>').join('');
}
/* Carte de l'accueil : demandes à décider (PDG, administrateur) ou mes demandes (autres rôles) */
function carteDemandes() {
  const l = S.data.demandes || [];
  if (estAdmin()) { const a = l.filter(d => d.statut === 'attente' && peutDecider(d)); return a.length ? '<div class="carte carte-pad" style="margin-bottom:16px;border-color:var(--orange)"><h2>Demandes d\'accord (' + a.length + ')</h2>' + blocDemandes(a) + '</div>' : ''; }
  const m = l.filter(d => d.parUid === S.user.uid).slice(0, 5);
  return m.length ? '<div class="carte carte-pad" style="margin-bottom:16px"><h2>Mes demandes</h2>' + blocDemandes(m) + '</div>' : '';
}

/* ----- PIN de l'Espace PDG (haché, jamais stocké en clair) ----- */
async function hacherPin(pin, sel) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(sel), iterations: 150000, hash: 'SHA-256' }, k, 256);
  return Array.from(new Uint8Array(bits)).map(x => x.toString(16).padStart(2, '0')).join('');
}
/* v50 : délai de verrouillage réglable (1 à 30 min), compte à rebours, verrouillage immédiat, session générale */
const VERROUS = [1, 3, 5, 10, 15, 30], SESSIONS = [0, 15, 30, 60, 120];
const pdgDelaiMin = () => { const m = num((S.secret || {}).verrouMin); return VERROUS.indexOf(m) >= 0 ? m : 10; };
const sessionMin = () => { const m = num((S.secu || {}).sessionMin); return SESSIONS.indexOf(m) >= 0 ? m : 0; };
const pdgOuvert = () => S.pdgOk && Date.now() - (S.pdgActif || 0) < pdgDelaiMin() * 60000;
const pdgReste = () => { const r = Math.max(0, pdgDelaiMin() * 60000 - (Date.now() - (S.pdgActif || 0))); return 'Verrouillage automatique dans ' + Math.floor(r / 60000) + ' min ' + String(Math.floor(r % 60000 / 1000)).padStart(2, '0'); };
function pdgVerrouiller(msg) {
  if (!S.pdgOk) return;
  S.pdgOk = false; S.pdgAlerte = null; fermerTout();
  if (S.route === 'pdg') { const c = $('#contenu'); if (c) c.innerHTML = ''; page(); }
  if (msg) toast(msg);
}
const pdgBlocFin = () => { let t = 0; try { t = +localStorage.getItem('dg-pdg-bloc') || 0; } catch (e) {} return Math.max(t, S.pinBloque || 0, num((S.secret || {}).blocFin)); };
const pdgEssais = v => { try { if (v === undefined) return +localStorage.getItem('dg-pdg-ess') || 0; localStorage.setItem('dg-pdg-ess', String(v)); } catch (e) {} return v || 0; };
const codeFaible = c => /^(.)\1+$/.test(c) || '01234567890123456789'.indexOf(c) >= 0 || '98765432109876543210'.indexOf(c) >= 0 || /^(azerty|qwerty|abcdef|motdepasse|password)/i.test(c);
['pointerdown', 'keydown', 'scroll'].forEach(ev => document.addEventListener(ev, () => {
  S.actif = Date.now();
  if (S.route === 'pdg' && pdgOuvert()) S.pdgActif = Date.now();
}, { passive: true }));
document.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l') && S.pdgOk) { e.preventDefault(); pdgVerrouiller('Espace privé verrouillé'); } });
setInterval(() => {
  if (S.pdgOk) {
    if (!pdgOuvert()) pdgVerrouiller('Espace privé verrouillé après ' + pdgDelaiMin() + ' minute(s) sans activité');
    else { const e = $('#pdg-cpt'); if (e) e.textContent = pdgReste(); }
  }
  /* Session générale : fermeture après le délai d'inactivité choisi par la direction (0 = jamais) */
  if (!S.profil || !S.user) return;
  if (!S.actif) { let t = 0; try { t = +localStorage.getItem('dg-actif') || 0; } catch (e) {} const cnx = Date.parse((S.user.metadata || {}).lastSignInTime || '') || 0; S.actif = Math.max(t, cnx) || Date.now(); }
  const m = sessionMin();
  if (m && Date.now() - S.actif > m * 60000) { S.actif = 0; fermerTout(); toast('Session fermée après ' + (m >= 60 ? (m / 60) + ' h' : m + ' min') + ' sans activité'); auth.signOut(); return; }
  if (Date.now() - (S.actifNote || 0) > 30000) { S.actifNote = Date.now(); try { localStorage.setItem('dg-actif', String(S.actif)); } catch (e) {} }
}, 1000);

/* ============ Page Espace PDG ============ */
const ONGLETS_PDG = [['vue', 'Vue d\'ensemble'], ['associes', 'Associés'], ['demandes', 'Demandes'], ['journal', 'Journal'], ['corbeille', 'Corbeille'], ['securite', 'Sécurité']];
PAGES.pdg = function () {
  if (!estPDG()) return '';
  const sec = S.secret;
  if (sec === undefined) return entete('Espace PDG', 'Chargement…');
  if (!sec || !sec.pinHash) return entete('Espace PDG', 'Première ouverture') + '<div class="carte carte-pad pin-carte"><h2>' + I('bouclier') + 'Créez le mot de passe de l\'espace</h2><p class="muet"><b>Espace privé de la Direction générale.</b> Ce mot de passe (6 à 32 caractères, sans espace), différent de celui de la connexion, sera demandé à chaque entrée, même si votre compte est déjà ouvert sur l\'ordinateur. Ne le communiquez à personne.</p>' +
    '<form id="f-pin-new">' + champ('Mot de passe de l\'espace', '<input name="p1" type="password" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" required>') + champ('Confirmez-le', '<input name="p2" type="password" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" required>') +
    '<button class="btn btn-orange btn-bloc" type="submit">' + I('ok') + 'Enregistrer</button></form></div>';
  if (!pdgOuvert()) {
    const fin = pdgBlocFin(), bloque = Date.now() < fin;
    return entete('Espace PDG', 'Accès protégé') + '<div class="carte carte-pad pin-carte pdg-verrou"><h2>' + I('bouclier') + 'Espace privé de la Direction générale</h2><p class="muet">Saisissez le mot de passe de l\'espace. La connexion à l\'application ne suffit pas pour entrer ici.</p>' +
      (bloque ? '<div class="erreur">Trop d\'essais : espace bloqué jusqu\'à ' + new Date(fin).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.</div>' : '<form id="f-pin">' + champ('Mot de passe de l\'espace', '<input name="pin" type="password" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" required>') + '<button class="btn btn-orange btn-bloc" type="submit">Ouvrir mon espace</button></form><p class="muet pdg-ess">5 essais, puis blocage de 15 minutes.</p>') + '<button class="lien-btn" data-act="pin-oubli">Mot de passe oublié ? Le refaire avec le mot de passe de votre compte</button></div>';
  }
  const t = S.f.pdgT || 'vue', nAtt = (S.data.demandes || []).filter(d => d.statut === 'attente').length, nouveaux = ((sec && sec.appareils) || []).filter(a => a.nouveau).length;
  const al = S.pdgAlerte;
  return entete('Espace PDG', 'Espace privé de la Direction générale · visible de vous seul') +
    '<div class="pdg-bar"><span class="pdg-bar-t">' + I('bouclier') + '<b id="pdg-cpt">' + pdgReste() + '</b></span><span class="pdg-bar-b"><button class="btn btn-clair btn-petit" data-act="pdg-fermer">Fermer mon espace</button><button class="btn btn-clair btn-petit" data-act="changer-util">Changer d\'utilisateur</button><button class="btn btn-danger btn-petit" data-act="pdg-lock" title="Ctrl + Maj + L">' + I('bouclier') + 'Verrouiller immédiatement</button></span></div>' +
    (al ? '<div class="erreur" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span><b>Alerte :</b> ' + al.n + ' mot(s) de passe erroné(s) saisi(s) sur votre espace' + (al.le ? ', le dernier le ' + dhfmt(new Date(al.le)) : '') + (al.ou ? ' · ' + esc(al.ou) : '') + '.</span><button class="btn btn-clair btn-petit" data-act="pdg-alerte-ok">J\'ai vu</button></div>' : '') +
    (nouveaux ? '<div class="erreur" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span><b>Alerte :</b> ' + nouveaux + ' nouvel(s) appareil(s) connecté(s) à votre compte. Vérifiez dans Sécurité.</span><button class="btn btn-clair btn-petit" data-act="pdg-t" data-k="securite">Vérifier</button></div>' : '') +
    '<div class="puces onglets" style="margin-bottom:16px">' + ONGLETS_PDG.map(([k, l]) => '<button class="puce' + (t === k ? ' actif' : '') + '" data-act="pdg-t" data-k="' + k + '">' + l + (k === 'demandes' && nAtt ? ' (' + nAtt + ')' : '') + '</button>').join('') + '</div>' +
    ({ vue: pdgVue, associes: pdgAssocies, demandes: pdgDemandes, journal: pdgJournal, corbeille: pdgCorbeille, securite: pdgSecurite }[t] || pdgVue)();
};
POST.pdg = c => {
  const qj = $('#q-j', c); if (qj) qj.oninput = () => { S.f.jQ = qj.value; const pos = qj.selectionStart; page(); const n = $('#q-j'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
  const fn = $('#f-pin-new', c);
  if (fn) fn.onsubmit = async e => {
    e.preventDefault(); const p1 = v(fn, 'p1'), p2 = v(fn, 'p2');
    if (!/^\S{6,32}$/.test(p1)) return toast('Le mot de passe de l\'espace doit contenir 6 à 32 caractères, sans espace.', true);
    if (codeFaible(p1)) return toast('Mot de passe trop simple (évitez 123456, 000000, azerty…).', true);
    if (p1 !== p2) return toast('Les deux saisies ne sont pas identiques.', true);
    const sel = crypto.getRandomValues(new Uint32Array(4)).join('-'), h = await hacherPin(p1, sel);
    await ecrire(db.collection('secrets').doc(S.user.uid).set({ pinHash: h, pinSel: sel, pinLe: now() }, { merge: true }));
    S.secret = Object.assign({}, S.secret || {}, { pinHash: h, pinSel: sel }); S.pdgOk = true; S.pdgActif = Date.now();
    pdgEssais(0); journaliser('securite', 'Mot de passe de l\'Espace PDG défini'); toast('Mot de passe de l\'espace enregistré'); page();
  };
  const fp = $('#f-pin', c);
  if (fp) { const inp = fp.querySelector('input'); if (inp && window.innerWidth > 900) inp.focus();
    fp.onsubmit = async e => {
      e.preventDefault(); if (Date.now() < pdgBlocFin()) return page();
      const h = await hacherPin(v(fp, 'pin'), S.secret.pinSel), ref = db.collection('secrets').doc(S.user.uid), sec0 = S.secret || {};
      if (h === S.secret.pinHash) {
        S.pdgOk = true; S.pdgActif = Date.now(); S.pinEssais = 0; pdgEssais(0);
        S.pdgAlerte = num(sec0.echecs) > 0 ? { n: num(sec0.echecs), le: sec0.echecLe || '', ou: sec0.echecOu || '' } : null;
        journaliser('securite', 'Espace PDG ouvert · ' + appareilNom(), { nav: appareilNom() });
        page(); return;
      }
      const es = pdgEssais() + 1; pdgEssais(es);
      ref.set({ echecs: num(sec0.echecs) + 1, echecLe: new Date().toISOString(), echecOu: appareilNom() }, { merge: true }).catch(() => {});
      if (es >= 5) {
        const fin = Date.now() + 15 * 60 * 1000; S.pinBloque = fin; pdgEssais(0); try { localStorage.setItem('dg-pdg-bloc', String(fin)); } catch (e2) {}
        ref.set({ blocFin: fin }, { merge: true }).catch(() => {});
        journaliser('securite', '5 mots de passe erronés · Espace PDG bloqué 15 minutes · ' + appareilNom()); page();
        return toast('Trop d\'essais : espace bloqué 15 minutes.', true);
      }
      toast('Mot de passe incorrect (' + (5 - es) + ' essai(s) restant(s))', true); fp.reset();
    };
  }
  const fm = $('#f-mdp', c);
  if (fm) fm.onsubmit = async e => {
    e.preventDefault(); const a = v(fm, 'ancien'), n1 = v(fm, 'n1'), n2 = v(fm, 'n2');
    if (n1.length < 12) return toast('Le nouveau mot de passe doit faire au moins 12 caractères.', true);
    if (!/[a-zA-Z]/.test(n1) || !/\d/.test(n1)) return toast('Mélangez lettres et chiffres.', true);
    if (n1 !== n2) return toast('Les deux nouveaux mots de passe sont différents.', true);
    try {
      await auth.currentUser.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(S.user.email, a));
      await auth.currentUser.updatePassword(n1);
      await db.collection('secrets').doc(S.user.uid).set({ mdpFortLe: now() }, { merge: true });
      S.secret = Object.assign({}, S.secret, { mdpFortLe: new Date() });
      journaliser('securite', 'Mot de passe du PDG changé (12 caractères ou plus)'); fm.reset(); toast('Mot de passe changé'); page();
    } catch (err) { toast((err.code || '').match(/wrong-password|invalid-credential/) ? 'Mot de passe actuel incorrect.' : 'Erreur : ' + (err.message || err.code), true); }
  };
  const fc = $('#f-pin-chg', c);
  if (fc) fc.onsubmit = async e => {
    e.preventDefault(); const a = v(fc, 'a'), p1 = v(fc, 'p1');
    if (await hacherPin(a, S.secret.pinSel) !== S.secret.pinHash) return toast('Mot de passe actuel de l\'espace incorrect.', true);
    if (!/^\S{6,32}$/.test(p1) || codeFaible(p1)) return toast('Nouveau mot de passe : 6 à 32 caractères sans espace, pas trop simple.', true);
    const sel = crypto.getRandomValues(new Uint32Array(4)).join('-'), h = await hacherPin(p1, sel);
    await ecrire(db.collection('secrets').doc(S.user.uid).set({ pinHash: h, pinSel: sel, pinLe: now() }, { merge: true }));
    S.secret = Object.assign({}, S.secret, { pinHash: h, pinSel: sel }); journaliser('securite', 'Mot de passe de l\'Espace PDG changé'); fc.reset(); toast('Mot de passe de l\'espace changé');
  };
};

function pdgVue() {
  const auj = debutJour(new Date()), m0 = debutMois(new Date()), m1 = new Date(m0.getFullYear(), m0.getMonth() - 1, 1);
  const pay = S.data.paiements, dep = S.data.depenses, cmds = S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée');
  const somme = (l, f) => l.reduce((s, x) => s + num(f(x)), 0), entre = (d, a, b) => d && d >= a && (!b || d < b);
  const encM = somme(pay.filter(p => entre(toDate(p.date), m0)), p => p.montant), encP = somme(pay.filter(p => entre(toDate(p.date), m1, m0)), p => p.montant);
  const depM = somme(dep.filter(x => entre(toDate(x.date || x.createdAt), m0)), x => x.montant);
  const caM = somme(cmds.filter(c => entre(toDate(c.createdAt), m0)), c => du(c));
  const evol = encP ? Math.round((encM - encP) / encP * 100) : null;
  /* Trésorerie par compte (depuis le début) : encaissements − dépenses */
  const sc = soldesComptes(), treso = COMPTES.map(c => ({ m: c, e: sc[c].init + sc[c].entrees, s: sc[c].sorties })).filter(x => x.e || x.s);
  /* Créances par ancienneté */
  const ages = [[0, 30, '0 à 30 jours'], [31, 60, '31 à 60 jours'], [61, 1e9, 'Plus de 60 jours']].map(([a, b, l]) => { const cs = cmds.filter(c => reste(c) > 0 && (() => { const j = Math.floor((auj - debutJour(toDate(c.createdAt) || new Date())) / 864e5); return j >= a && j <= b; })()); return { l, n: cs.length, t: somme(cs, reste) }; });
  const debiteurs = {}; cmds.filter(c => reste(c) > 0).forEach(c => { debiteurs[c.clientNom] = (debiteurs[c.clientNom] || 0) + reste(c); });
  const an = new Date(auj.getFullYear() - 1, auj.getMonth(), auj.getDate()), meilleurs = {};
  cmds.filter(c => toDate(c.createdAt) >= an).forEach(c => { meilleurs[c.clientNom] = (meilleurs[c.clientNom] || 0) + du(c); });
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const retards = S.data.commandes.filter(c => enCours(c) && c.dateLivraison && new Date(c.dateLivraison + 'T00:00') < auj).length;
  const sousSeuil = S.data.stock.filter(a => num(a.quantite) <= num(a.seuil)).length, nAtt = (S.data.demandes || []).filter(d => d.statut === 'attente').length;
  const ligne = (a, b, c) => '<div class="ligne-liste" style="cursor:default"><span>' + a + '</span><span class="num">' + b + (c ? '<div class="muet">' + c + '</div>' : '') + '</span></div>';
  return '<div class="grille g4" style="margin-bottom:16px">' +
    stat('Encaissé ce mois', fcfa(encM), evol == null ? 'mois précédent : ' + fcfa(encP) : (evol >= 0 ? '+' : '') + evol + ' % sur le mois précédent', 'argent', ['#E5F5EC', '#176b3b']) +
    stat('Commandé ce mois', fcfa(caM), 'chiffre d\'affaires engagé', 'commandes', ['#E8F0FC', '#164f96']) +
    stat('Dépenses du mois', fcfa(depM), 'résultat de caisse : ' + fcfa(encM - depM), 'caisse', ['#FFF4E0', '#8a4f00']) +
    stat('Créances clients', fcfa(somme(ages, x => x.t)), ages.reduce((s, x) => s + x.n, 0) + ' commande(s) non soldée(s)', 'alerte', ['#FDECEC', '#a11f1f']) + '</div>' +
    '<div class="grille g2" style="margin-bottom:16px"><div class="carte carte-pad"><h2>Chiffre d\'affaires par pôle (ce mois)</h2>' +
    POLES.map((p, i) => { const v_ = somme(cmds.filter(c => entre(toDate(c.createdAt), m0) && (c.pole || 'DG Imprimerie') === p), c => du(c)); return ligne(esc(p), '<b>' + fcfa(v_) + '</b>'); }).join('') + '</div>' +
    '<div class="carte carte-pad"><h2>Trésorerie par compte</h2>' + (treso.length ? treso.map(x => ligne(esc(x.m), '<b style="color:' + (x.e - x.s < 0 ? 'var(--rouge)' : 'inherit') + '">' + fcfa(x.e - x.s) + '</b>', 'entrées ' + fcfa(x.e) + ' · sorties ' + fcfa(x.s))).join('') : '<p class="muet" style="margin:0">Aucun mouvement.</p>') +
    '<p class="muet" style="margin:10px 0 0">Solde théorique, avec soldes de départ, transferts, apports et retraits. <a href="#/finances" data-act="fin-t" data-k="tresorerie">Détail de la trésorerie</a></p></div></div>' +
    '<div class="grille g3" style="margin-bottom:16px"><div class="carte carte-pad"><h2>Créances par ancienneté</h2>' + ages.map(x => ligne(x.l, '<b>' + fcfa(x.t) + '</b>', x.n + ' commande(s)')).join('') + '</div>' +
    '<div class="carte carte-pad"><h2>Plus gros débiteurs</h2>' + (top(debiteurs).map(([n, t]) => ligne(esc(n), '<b style="color:var(--rouge)">' + fcfa(t) + '</b>')).join('') || '<p class="muet" style="margin:0">Aucune créance.</p>') + '</div>' +
    '<div class="carte carte-pad"><h2>Meilleurs clients (12 mois)</h2>' + (top(meilleurs).map(([n, t]) => ligne(esc(n), '<b>' + fcfa(t) + '</b>')).join('') || '<p class="muet" style="margin:0">Pas encore de commandes.</p>') + '</div></div>' +
    '<div class="carte carte-pad"><h2>Alertes</h2>' + ligne('Commandes en retard', retards ? badge(retards, 'b-rouge') : badge('0', 'b-vert')) + ligne('Articles sous le seuil', sousSeuil ? badge(sousSeuil, 'b-orange') : badge('0', 'b-vert')) +
    ligne('Demandes d\'accord en attente', nAtt ? '<button class="btn btn-clair btn-petit" data-act="pdg-t" data-k="demandes">' + nAtt + ' à traiter</button>' : badge('0', 'b-vert')) + '</div>';
}
/* v46 — Compte des associés : part du bénéfice créditée à chaque trimestre validé par le PDG, retraits à la demande */
const PARTS = { debut: new Date(2027, 0, 1), reserve: 20, cat: 'Retrait associé' };
const trimId = d => d.getFullYear() + '-T' + (Math.floor(d.getMonth() / 3) + 1);
const trimBornes = id => { const a = Number(id.slice(0, 4)), t = Number(id.slice(6)); return [new Date(a, (t - 1) * 3, 1), new Date(a, t * 3, 1)]; };
const trimLib = id => ['1er', '2e', '3e', '4e'][Number(id.slice(6)) - 1] + ' trimestre ' + id.slice(0, 4);
const partsClot = () => ((S.secret || {}).parts || {}).clotures || [];
const soldeAssoc = a => (a.compte || []).reduce((t, x) => t + num(x.montant), 0);
function resultatTrim(id) {
  const B = trimBornes(id), dans = t => t && t >= B[0] && t < B[1];
  const enc = S.data.paiements.filter(p => dans(datePay(p))).reduce((t, p) => t + num(p.montant), 0), dep = S.data.depenses.filter(d => d.categorie !== PARTS.cat && dans(dateDep(d))).reduce((t, d) => t + num(d.montant), 0);
  const C = partsClot(), report = C.length ? num(C[C.length - 1].reportSuivant) : 0, net = enc - dep, base = net + report, reserve = base > 0 ? Math.round(base * PARTS.reserve / 100) : 0, dist = base > 0 ? base - reserve : 0;
  const A = (S.data.associes || []).filter(a => a.actif && num(a.partPct) > 0), parts = A.map(a => ({ id: a.id, nom: a.nom, pct: num(a.partPct), montant: Math.round(dist * num(a.partPct) / 100) }));
  return { id, enc, dep, net, report, base, reserve, dist, parts, entreprise: dist - parts.reduce((t, x) => t + x.montant, 0), reportSuivant: base < 0 ? base : 0 };
}
/* Le prochain trimestre à clôturer : le plus ancien non clôturé depuis le 1er janvier 2027 ; « fini » dit s'il est terminé */
function trimSuivant() {
  const C = partsClot(); let d = PARTS.debut;
  if (C.length) d = trimBornes(C[C.length - 1].id)[1];
  const id = trimId(d); return { id, fini: trimBornes(id)[1] <= new Date(), commence: d <= new Date() };
}
const retraitsAttente = () => { const refus = ((S.secret || {}).parts || {}).refus || []; return (S.data.retraits || []).filter(r => r.rid && refus.indexOf(r.rid) < 0 && !(S.data.associes || []).some(a => (a.compte || []).some(x => x.id === 'r-' + r.rid))).sort((a, b) => (toDate(a.createdAt) || 0) - (toDate(b.createdAt) || 0)); };
function compteLignesHtml(a) {
  const L = (a.compte || []).slice().sort((x, y) => String(y.date).localeCompare(String(x.date)));
  return L.length ? '<div class="tableau-wrap"><table class="tab cpa-t"><thead><tr><th>Date</th><th>Opération</th><th class="num">Montant</th></tr></thead><tbody>' + L.map(x => '<tr><td>' + dfmt(new Date(x.date)) + '</td><td>' + (x.type === 'part' ? 'Part du bénéfice · ' + esc(trimLib(x.periode)) + ' <span class="muet">(' + fq(x.pct) + ' % de ' + fcfa(x.base) + ')</span>' : 'Retrait' + (x.vers ? ' · ' + esc(x.vers) : '') + ' ' + badge('payé', 'b-vert')) + '</td><td class="num fort" style="color:' + (num(x.montant) >= 0 ? 'var(--vert)' : 'var(--rouge)') + '">' + (num(x.montant) >= 0 ? '+ ' : '− ') + fcfa(Math.abs(num(x.montant))) + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muet" style="margin:10px 0 0">Aucune opération pour l\'instant.</p>';
}
function compteAssocieHtml() {
  const a = S.profil || {}, C = a.compte || [], solde = soldeAssoc(a), gagne = C.filter(x => num(x.montant) > 0).reduce((t, x) => t + num(x.montant), 0), der = C.filter(x => x.type === 'part').sort((x, y) => String(y.date).localeCompare(String(x.date)))[0];
  let att = null; try { att = JSON.parse(localStorage.getItem('dg-retrait-' + S.user.uid) || 'null'); } catch (e) { /* rien */ }
  if (att && C.some(x => x.id === 'r-' + att.rid)) att = null;
  return '<div class="carte carte-pad cpa" style="margin-bottom:16px"><h2>Mon compte d\'associé</h2><p class="muet" style="margin:-6px 0 12px">' + (num(a.partPct) ? 'Part : ' + fq(a.partPct) + ' % des bénéfices à répartir' : 'Votre part n\'est pas encore enregistrée') + ' · compte à partir du ' + dfmt(PARTS.debut) + ' · crédité à chaque trimestre clôturé par le PDG</p>' +
    '<div class="cpa-s"><div><small>Solde disponible</small><b>' + fcfa(solde) + '</b></div>' + (solde > 0 && !att ? '<button class="btn btn-orange" data-act="cpa-demander">Demander un retrait</button>' : '') + '</div>' +
    (att ? '<div class="info" style="margin-top:10px">Demande de retrait de <b>' + fcfa(att.montant) + '</b> envoyée le ' + dfmt(new Date(att.le)) + (att.vers ? ' · vers ' + esc(att.vers) : '') + ' : en attente du paiement par le PDG.</div>' : '') +
    '<div class="cpa-k"><div><small>Gagné depuis le début</small><b>' + fcfa(gagne) + '</b></div><div><small>Déjà retiré</small><b>' + fcfa(gagne - solde) + '</b></div><div><small>Dernier trimestre crédité</small><b>' + (der ? fcfa(der.montant) : '—') + '</b></div></div>' + compteLignesHtml(a) + '</div>';
}
function partsPdgHtml() {
  const A = (S.data.associes || []).filter(a => num(a.partPct) > 0 || (a.compte || []).length), T = trimSuivant(), R = T.commence ? resultatTrim(T.id) : null, C = partsClot(), W = retraitsAttente(), totPct = (S.data.associes || []).filter(a => a.actif).reduce((t, a) => t + num(a.partPct), 0);
  const calc = r => '<div class="cpa-c"><div><span>Encaissements reçus</span><b>' + fcfa(r.enc) + '</b></div><div><span>Dépenses payées (hors retraits des associés)</span><b>− ' + fcfa(r.dep) + '</b></div><div class="t"><span>Bénéfice net du trimestre</span><b>' + fcfa(r.net) + '</b></div>' + (r.report ? '<div><span>Perte reportée des trimestres précédents</span><b>− ' + fcfa(-r.report) + '</b></div>' : '') + '<div><span>Réserve de l\'entreprise (' + PARTS.reserve + ' %)</span><b>− ' + fcfa(r.reserve) + '</b></div><div class="t"><span>Bénéfice à répartir</span><b>' + fcfa(r.dist) + '</b></div></div>' +
    (r.dist > 0 ? '<div class="tableau-wrap"><table class="tab"><thead><tr><th>Bénéficiaire</th><th>Part</th><th class="num">Montant</th></tr></thead><tbody>' + r.parts.map(x => '<tr><td>' + esc(x.nom) + '</td><td>' + fq(x.pct) + ' %</td><td class="num fort">' + fcfa(x.montant) + '</td></tr>').join('') + '<tr><td>DG Imprimerie (reste)</td><td>' + fq(100 - r.parts.reduce((t, x) => t + x.pct, 0)) + ' %</td><td class="num fort">' + fcfa(r.entreprise) + '</td></tr></tbody></table></div>' : '<p class="muet" style="margin:8px 0 0">Trimestre sans bénéfice à répartir : rien n\'est crédité' + (r.reportSuivant < 0 ? ', et la perte de ' + fcfa(-r.reportSuivant) + ' sera déduite du trimestre suivant.' : '.') + '</p>');
  return '<div class="carte carte-pad cpa" style="margin-bottom:16px"><h2>Parts des bénéfices des associés</h2><p class="muet" style="margin:-6px 0 12px">Réserve de l\'entreprise : ' + PARTS.reserve + ' % · crédit à chaque trimestre, après votre validation · compte à partir du ' + dfmt(PARTS.debut) + ' · total des parts : ' + fq(totPct) + ' %</p>' +
    (W.length ? '<div class="cpa-w"><b>Demandes de retrait à traiter</b>' + W.map(r => { const a = (S.data.associes || []).find(x => x.id === r.uid) || {}; return '<div><span><b>' + esc(a.nom || r.par || '') + '</b> · ' + fcfa(r.montant) + (r.vers ? ' · vers ' + esc(r.vers) : '') + '<small>Demandé le ' + dfmt(toDate(r.createdAt) || new Date()) + ' · solde : ' + fcfa(soldeAssoc(a)) + '</small></span><button class="btn btn-clair btn-petit" data-act="cpa-refuser" data-rid="' + esc(r.rid) + '">Refuser</button><button class="btn btn-vert btn-petit" data-act="cpa-payer" data-id="' + esc(r.uid) + '" data-rid="' + esc(r.rid) + '">Payer</button></div>'; }).join('') + '</div>' : '') +
    (A.length ? '<div class="tableau-wrap"><table class="tab"><thead><tr><th>Associé</th><th>Part</th><th class="num">Solde de son compte</th><th></th></tr></thead><tbody>' + A.map(a => '<tr><td class="fort">' + esc(a.nom) + '</td><td>' + fq(a.partPct) + ' %</td><td class="num fort">' + fcfa(soldeAssoc(a)) + '</td><td class="num"><button class="btn btn-clair btn-petit" data-act="cpa-releve" data-id="' + a.id + '">Relevé</button> ' + (soldeAssoc(a) > 0 ? '<button class="btn btn-clair btn-petit" data-act="cpa-payer" data-id="' + a.id + '">Retrait</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muet">Aucun associé n\'a encore de part. Ouvrez la fiche d\'un associé et remplissez « Part des bénéfices (%) ».</p>') +
    '<h3 class="cpa-h">' + (R ? esc(trimLib(T.id)) + (T.fini ? ' · à clôturer' : ' · en cours (estimation à ce jour)') : 'Prochaine clôture') + '</h3>' +
    (R ? calc(R) + (T.fini ? '<div class="actions" style="margin-top:12px">' + btn('Valider et créditer les associés', 'cpa-cloturer', 'btn-orange', 'ok', ' data-k="' + T.id + '"') + '</div>' : '<p class="muet" style="margin:8px 0 0">La clôture sera possible à partir du ' + dfmt(trimBornes(T.id)[1]) + '.</p>')
      : '<p class="muet" style="margin:0">Le comptage commence le ' + dfmt(PARTS.debut) + '. La première clôture (1er trimestre 2027) sera possible à partir du ' + dfmt(trimBornes('2027-T1')[1]) + '.</p>') +
    (C.length ? '<details class="recette" style="margin-top:14px"><summary>Trimestres déjà clôturés (' + C.length + ')</summary><div class="tableau-wrap"><table class="tab"><thead><tr><th>Trimestre</th><th class="num">Bénéfice net</th><th class="num">Réserve</th><th class="num">Réparti aux associés</th></tr></thead><tbody>' + C.slice().reverse().map(c => '<tr><td>' + esc(trimLib(c.id)) + '<div class="muet">clôturé le ' + dfmt(new Date(c.le)) + '</div></td><td class="num">' + fcfa(c.net) + '</td><td class="num">' + fcfa(c.reserve) + '</td><td class="num fort">' + fcfa((c.parts || []).reduce((t, x) => t + num(x.montant), 0)) + '</td></tr>').join('') + '</tbody></table></div></details>' : '') + '</div>';
}
function formRetraitPdg(a, dem) {
  const solde = soldeAssoc(a);
  modal({ titre: 'Retrait · ' + a.nom, corps: '<form id="f-ret"><p class="muet" style="margin-top:0">Solde du compte : <b>' + fcfa(solde) + '</b>. Le retrait sort de la caisse et s\'inscrit dans les dépenses (« ' + PARTS.cat + ' »), sans réduire le bénéfice à répartir.</p>' + champ('Montant payé (F)', input('montant', dem ? dem.montant : solde, 'inputmode="numeric" required')) + '<div class="ligne-champs">' + champ('Payé depuis', select('mode', MODES, dem && /wave/i.test(dem.vers || '') ? 'Wave' : MODES[0])) + champ('Versé sur (compte de l\'associé)', input('vers', dem ? dem.vers : '', 'maxlength="80" placeholder="Wave 07…, banque…"')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-vert" id="b-ret">' + I('ok') + 'Marquer payé</button>',
    ouvert: (el, fermer) => { $('#b-ret', el).onclick = async () => { const f = $('#f-ret', el), m = num(v(f, 'montant')), b = $('#b-ret', el);
      if (m <= 0) return toast('Montant incorrect.', true); if (m > solde) return toast('Le montant dépasse le solde du compte (' + fcfa(solde) + ').', true);
      b.disabled = true; const rid = dem ? dem.rid : 'd' + Date.now().toString(36), bt = db.batch();
      bt.update(db.collection('associes').doc(a.id), { compte: FV.arrayUnion({ id: 'r-' + rid, type: 'retrait', date: new Date().toISOString(), montant: -m, vers: v(f, 'vers'), mode: v(f, 'mode') }), role: 'associe', updatedAt: now() });
      bt.set(db.collection('depenses').doc(), { libelle: 'Retrait de l\'associé ' + a.nom, montant: m, categorie: PARTS.cat, mode: v(f, 'mode'), pole: 'DG Imprimerie', date: TS.now(), par: S.profil.nom, createdAt: now() });
      await ecrire(bt.commit(), 'Retrait de ' + fcfa(m) + ' enregistré'); journaliser('paiement', 'Retrait associé ' + a.nom + ' : ' + fcfa(m) + (v(f, 'vers') ? ' vers ' + v(f, 'vers') : '')); fermer(); page(); }; } });
}
function pdgAssocies() {
  const l = (S.data.associes || []).slice().sort((a, b) => (a.nom || '').localeCompare(b.nom || ''));
  const etat = a => !a.actif ? badge('Suspendu', 'b-rouge') : a.fin && toDate(a.fin) < new Date() ? badge('Accès expiré', 'b-gris') : badge('Actif', 'b-vert');
  return partsPdgHtml() + '<div class="barre-outils" style="justify-content:space-between"><p class="muet" style="margin:0;max-width:640px">Chaque associé ne voit que son propre profil et les modules que vous lui ouvrez. Il ne sait pas qui sont les autres associés : les règles de sécurité de la base l\'interdisent.</p>' + btn('Nouvel associé', 'assoc-nouveau', 'btn-orange', 'plus') + '</div>' +
    (l.length ? '<div class="grille g2">' + l.map(a => '<div class="carte carte-pad clic" data-act="assoc-voir" data-id="' + a.id + '" style="cursor:pointer"><div style="display:flex;gap:12px;align-items:center;justify-content:space-between"><div style="display:flex;gap:12px;align-items:center;min-width:0"><div class="avatar">' + esc(initiales(a.nom)) + '</div><div style="min-width:0"><div class="fort">' + esc(a.nom) + '</div><div class="muet">' + esc(a.email || '') + (a.tel ? ' · ' + esc(a.tel) : '') + '</div></div></div>' + etat(a) + '</div>' +
      '<div class="puces" style="margin-top:12px">' + MODULES_ASSOC.filter(m => (a.droits || {})[m.k]).map(m => badge(m.lib.split(/[,:]/)[0] + ' · ' + ((a.droits || {})[m.k] === 'ecrire' ? 'écriture' : 'lecture'), (a.droits || {})[m.k] === 'ecrire' ? 'b-bleu' : 'b-gris')).join('') + ((a.poles || []).length ? '' : '') + '</div>' +
      ((a.poles || []).length || a.part ? '<p class="muet" style="margin:10px 0 0">' + esc((a.poles || []).join(', ')) + (a.part ? ' · ' + esc(a.part) : '') + (a.fin ? ' · jusqu\'au ' + dfmt(toDate(a.fin)) : '') + '</p>' : '') + '</div>').join('') + '</div>'
      : '<div class="carte">' + vide('equipe', 'Aucun associé', 'Ajoutez vos associés et ouvrez-leur seulement les modules qui les concernent.') + '</div>');
}
function pdgDemandes() {
  const l = S.data.demandes || [], att = l.filter(d => d.statut === 'attente'), faites = l.filter(d => d.statut !== 'attente').slice(0, 30);
  return '<div class="carte carte-pad" style="margin-bottom:16px"><h2>En attente</h2>' + blocDemandes(att) + '</div><div class="carte carte-pad"><h2>Décisions récentes</h2>' + blocDemandes(faites, 'Aucune décision pour le moment.') + '</div>';
}
function pdgJournal() {
  const t = S.f.jT || '', q = norm(S.f.jQ || ''), l = (S.data.journal || []).filter(j => (!t || j.type === t) && (!q || norm(j.texte + ' ' + j.par).indexOf(q) >= 0));
  return '<div class="barre-outils"><div class="puces"><button class="puce' + (!t ? ' actif' : '') + '" data-act="j-t" data-k="">Tout</button>' + Object.keys(TYPES_J).map(k => '<button class="puce' + (t === k ? ' actif' : '') + '" data-act="j-t" data-k="' + k + '">' + TYPES_J[k][0] + '</button>').join('') + '</div>' +
    '<label class="recherche">' + I('loupe') + '<input id="q-j" type="search" placeholder="Rechercher dans le journal…" value="' + esc(S.f.jQ || '') + '" aria-label="Rechercher"></label></div>' +
    '<div class="carte carte-pad"><p class="muet" style="margin:0 0 8px">Journal non modifiable : on peut y ajouter des lignes, jamais en modifier ni en effacer. 300 dernières lignes.</p>' +
    (l.length ? l.slice(0, 300).map(j => '<div class="ligne-liste" style="cursor:default"><div style="min-width:0">' + badge((TYPES_J[j.type] || [j.type])[0], (TYPES_J[j.type] || [])[1]) + ' ' + esc(j.texte) + '<div class="muet">' + esc(j.par) + ' · ' + esc(ROLES[j.role] || j.role || '') + ' · appareil ' + esc(j.appareil || '') + '</div></div><span class="muet num">' + dhfmt(toDate(j.createdAt)) + '</span></div>').join('') : '<p class="muet" style="margin:0">Aucune ligne.</p>') + '</div>';
}
function pdgCorbeille() {
  const l = S.data.corbeille || [];
  return '<div class="carte carte-pad"><p class="muet" style="margin:0 0 8px">Tout ce qui est supprimé arrive ici avec son contenu complet. Restaurer remet l\'élément exactement comme avant.</p>' +
    (l.length ? l.map(k => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(k.libelle) + '</b><div class="muet">' + esc(k.par) + ' · ' + dhfmt(toDate(k.createdAt)) + ' · ' + (k.items || []).length + ' élément(s)</div></div><button class="btn btn-clair btn-petit" data-act="corb-restaurer" data-id="' + k.id + '">Restaurer</button></div>').join('') : '<p class="muet" style="margin:0">La corbeille est vide.</p>') + '</div>';
}
function pdgSecurite() {
  const s = S.secret || {}, ap = (s.appareils || []).slice().sort((a, b) => (b.dernier || '').localeCompare(a.dernier || ''));
  const ok = (b, l, d) => '<div class="ligne-liste" style="cursor:default"><div><b>' + l + '</b><div class="muet">' + d + '</div></div>' + (b ? badge('En place', 'b-vert') : badge('À faire', 'b-orange')) + '</div>';
  return '<div class="grille g2"><div class="carte carte-pad"><h2>Protection du compte PDG</h2>' +
    ok(true, 'Rôle PDG verrouillé', 'Personne ne peut créer un autre PDG, ni modifier ou retirer vos droits.') +
    ok(!!s.pinHash, 'Mot de passe de l\'Espace PDG', 'Demandé à chaque entrée, verrouillage après ' + pdgDelaiMin() + ' min sans activité.') +
    ok(!!s.mdpFortLe, 'Mot de passe de 12 caractères ou plus', s.mdpFortLe ? 'Changé le ' + dfmt(toDate(s.mdpFortLe)) : 'Changez-le ci-dessous.') +
    ok(!!s.gmail2, 'Validation en deux étapes de Google', 'Gratuite. Protège la boîte e-mail qui permet de réinitialiser le mot de passe.') +
    '<div class="actions" style="margin-top:12px"><a class="btn btn-clair btn-petit" href="https://myaccount.google.com/signinoptions/twosv" target="_blank" rel="noopener">Activer sur Google</a>' + (s.gmail2 ? '' : btn('J\'ai activé la validation Google', 'pdg-gmail2', 'btn-clair btn-petit')) + '</div></div>' +
    '<div class="carte carte-pad"><h2>Verrouillage automatique</h2><p class="lbl">Espace PDG : verrouillage après inactivité</p><div class="puces sec-p">' + VERROUS.map(m => '<button class="puce' + (pdgDelaiMin() === m ? ' actif' : '') + '" data-act="pdg-verrou" data-k="' + m + '">' + m + ' min</button>').join('') + '</div>' +
    '<p class="lbl" style="margin-top:14px">Session générale : fermeture après inactivité (tous les comptes)</p><div class="puces sec-p">' + SESSIONS.map(m => '<button class="puce' + (sessionMin() === m ? ' actif' : '') + '" data-act="pdg-session" data-k="' + m + '">' + (m ? (m >= 60 ? (m / 60) + ' h' : m + ' min') : 'Jamais') + '</button>').join('') + '</div>' +
    '<p class="muet" style="margin:12px 0 0">Les deux délais sont indépendants : l\'espace PDG se verrouille sans fermer les autres modules. Raccourci de verrouillage immédiat : Ctrl + Maj + L.</p></div>' +
    '<div class="carte carte-pad"><h2>Mes appareils et sessions</h2>' + (ap.length ? ap.map(a => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(a.nom) + '</b>' + (a.id === appareilId() ? ' <span class="muet">(cet appareil)</span>' : '') + '<div class="muet">Première fois ' + dhfmt(new Date(a.premier)) + ' · dernière ' + dhfmt(new Date(a.dernier)) + '</div><button class="lien-btn sec-t" data-act="pdg-app-type" data-id="' + a.id + '">' + (a.perso ? 'Appareil personnel' : 'Appareil partagé') + ' · changer</button></div><div class="sec-a">' + (a.nouveau ? '<button class="btn btn-clair btn-petit" data-act="pdg-app-ok" data-id="' + a.id + '">C\'est moi</button>' : badge('Connu', 'b-gris')) + (a.id === appareilId() ? '' : '<button class="btn btn-clair btn-petit" data-act="pdg-app-retirer" data-id="' + a.id + '">Retirer</button>') + '</div></div>').join('') : '<p class="muet">Aucun appareil enregistré.</p>') +
    '<p class="muet" style="margin:12px 0 0">Tout appareil est considéré comme partagé tant que vous ne l\'avez pas déclaré personnel : le mot de passe de l\'espace y est toujours demandé.</p>' +
    '<p class="muet" style="margin:12px 0 8px">Un appareil inconnu ? Déconnectez tous les appareils, puis changez votre mot de passe.</p>' + btn('Déconnecter tous mes appareils', 'pdg-revoquer', 'btn-danger', 'sortie') + '</div>' +
    '<div class="carte carte-pad"><h2>Changer mon mot de passe</h2><form id="f-mdp">' + champ('Mot de passe actuel', '<input name="ancien" type="password" autocomplete="current-password" required>') + champ('Nouveau (12 caractères minimum, lettres et chiffres)', '<input name="n1" type="password" minlength="12" autocomplete="new-password" required>') + champ('Confirmez le nouveau', '<input name="n2" type="password" minlength="12" autocomplete="new-password" required>') + '<button class="btn btn-orange" type="submit">' + I('ok') + 'Changer le mot de passe</button></form></div>' +
    '<div class="carte carte-pad"><h2>Changer le mot de passe de l\'espace</h2><form id="f-pin-chg">' + champ('Mot de passe actuel de l\'espace', '<input name="a" type="password" maxlength="32" autocomplete="off" autocapitalize="off" required>') + champ('Nouveau (6 à 32 caractères, sans espace)', '<input name="p1" type="password" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" required>') + '<button class="btn btn-orange" type="submit">' + I('ok') + 'Changer</button></form></div>' +
    '<div class="carte carte-pad"><h2>Historique des accès à l\'espace</h2>' + (function () { const l = (S.data.journal || []).filter(j => j.type === 'securite' && /Espace PDG/.test(j.texte || '')).slice(0, 8); return l.length ? l.map(j => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(j.texte) + '</b><div class="muet">' + dhfmt(toDate(j.createdAt)) + '</div></div></div>').join('') : '<p class="muet">Aucune entrée enregistrée pour l\'instant.</p>'; })() + '<div class="actions" style="margin-top:10px">' + btn('Voir tout le journal', 'pdg-t', 'btn-clair btn-petit') .replace('data-act="pdg-t"', 'data-act="pdg-t" data-k="journal"') + '</div></div></div>';
}

/* ----- Fiche associé ----- */
function formAssocie(x) {
  const nouveau = !x;
  x = x || { actif: true, droits: {}, poles: ['DG Imprimerie'] };
  const fin = x.fin && toDate(x.fin) && toDate(x.fin).getFullYear() < 2099 ? isoJour(toDate(x.fin)) : '';
  const niv = k => (x.droits || {})[k] || '';
  modal({
    titre: nouveau ? 'Nouvel associé' : x.nom, large: true,
    corps: '<form id="f-assoc"><div class="ligne-champs">' + champ('Nom complet', input('nom', x.nom, 'required')) + champ('Téléphone', input('tel', x.tel, 'type="tel"')) + '</div>' +
      (nouveau ? '<div class="ligne-champs">' + champ('E-mail (identifiant de connexion)', input('email', '', 'type="email" required')) + champ('Mot de passe provisoire (8 caractères min.)', input('mdp', '', 'type="text" minlength="8" autocomplete="off" required')) + '</div>' : '<div class="info" style="background:var(--pale2);color:var(--texte)">Identifiant : <b>' + esc(x.email) + '</b></div>') +
      '<p class="lbl">Pôles concernés</p><div class="checks">' + POLES.map(p => '<label class="check"><input type="checkbox" name="pole" value="' + esc(p) + '"' + ((x.poles || []).indexOf(p) >= 0 ? ' checked' : '') + '>' + esc(p) + '</label>').join('') + '</div>' +
      '<div class="ligne-champs">' + champ('Part des bénéfices (%)', input('partPct', x.partPct || '', 'inputmode="decimal" placeholder="Ex. : 20"')) + champ('Apport (facultatif)', input('part', x.part, 'placeholder="Ex. : 2 000 000 F"')) + champ('Fin d\'accès (facultatif)', input('fin', fin, 'type="date"')) + '</div>' +
      '<p class="lbl">Droits par module</p><div class="droits">' + MODULES_ASSOC.map(m => '<div class="droit"><span>' + esc(m.lib) + '</span><div class="seg">' + [['', 'Aucun'], ['lire', 'Lecture'], ['ecrire', 'Écriture']].map(([k, l]) => '<label><input type="radio" name="d_' + m.k + '" value="' + k + '"' + (niv(m.k) === k ? ' checked' : '') + '><span>' + l + '</span></label>').join('') + '</div></div>').join('') + '</div>' +
      champ('Accès', select('actif', [{ v: '1', l: 'Actif' }, { v: '0', l: 'Suspendu (ne peut plus se connecter)' }], x.actif ? '1' : '0')) + '</form>',
    pied: (!nouveau ? '<button class="btn btn-clair" id="b-assoc-rev" style="margin-right:auto">' + I('sortie') + 'Déconnecter ses appareils</button>' : '') + '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-assoc">' + I('ok') + (nouveau ? 'Créer l\'accès' : 'Enregistrer') + '</button>',
    ouvert: (el, fermer) => {
      const rev = $('#b-assoc-rev', el);
      if (rev) rev.onclick = async () => { if (await confirmer('Déconnecter ' + x.nom + ' de tous ses appareils ? Il devra se reconnecter.', 'Déconnecter')) { await ecrire(db.collection('associes').doc(x.id).update({ revoque: tSec(), updatedAt: now() }), 'Appareils de ' + x.nom + ' déconnectés'); journaliser('droits', 'Associé ' + x.nom + ' : appareils déconnectés'); } };
      $('#b-assoc', el).onclick = async () => {
        const f = $('#f-assoc', el), droits = {};
        MODULES_ASSOC.forEach(m => { const r = f.querySelector('[name="d_' + m.k + '"]:checked'); if (r && r.value) droits[m.k] = r.value; });
        const finV = v(f, 'fin');
        const d = { nom: v(f, 'nom'), tel: v(f, 'tel'), part: v(f, 'part'), partPct: Math.max(0, Math.min(100, num(String(v(f, 'partPct')).replace(',', '.')))), poles: $$('[name=pole]:checked', f).map(c => c.value), droits, acces: accesDepuisDroits(droits), actif: v(f, 'actif') === '1',
          fin: TS.fromDate(finV ? new Date(finV + 'T23:59:59') : new Date('2100-01-01T00:00:00')), role: 'associe', updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if ((S.data.associes || []).filter(a => a.id !== x.id && a.actif).reduce((t, a) => t + num(a.partPct), 0) + d.partPct > 100) return toast('Le total des parts des associés dépasserait 100 %.', true);
        const resume = Object.keys(droits).map(k => k + ' ' + droits[k]).join(', ') || 'aucun module';
        if (!nouveau) { await ecrire(db.collection('associes').doc(x.id).update(d)); journaliser('droits', 'Associé ' + d.nom + ' : ' + resume + (d.actif ? '' : ' · suspendu')); fermer(); toast('Associé mis à jour'); return; }
        const email = v(f, 'email'), mdp = v(f, 'mdp');
        if (!email || mdp.length < 8) return toast('E-mail et mot de passe provisoire (8 caractères min.) obligatoires.', true);
        const b = $('#b-assoc', el); b.disabled = true;
        try {
          const sec = firebase.apps.find(a => a.name === 'secondaire') || firebase.initializeApp(window.FIREBASE_CONFIG, 'secondaire');
          const cred = await sec.auth().createUserWithEmailAndPassword(email, mdp); await sec.auth().signOut();
          await db.collection('associes').doc(cred.user.uid).set(Object.assign(d, { email, createdAt: now() }));
          journaliser('droits', 'Nouvel associé ' + d.nom + ' : ' + resume); fermer(); toast('Accès de ' + d.nom + ' créé');
        } catch (err) { b.disabled = false; toast((err.code || '').indexOf('email-already') >= 0 ? 'Cette adresse e-mail a déjà un compte.' : 'Erreur : ' + (err.message || err.code), true); }
      };
    }
  });
}

/* ----- Devenir le PDG : une seule fois, pour l'administrateur fondateur ----- */
function cartePromotion() {
  if (role() !== 'admin' || S.pdgExiste !== false) return '';
  return '<div class="carte carte-pad" style="margin-bottom:16px;border-color:var(--orange)"><h2>' + I('bouclier') + 'Activer le compte PDG</h2><p class="muet" style="margin-top:-4px;line-height:1.5">Le compte PDG est unique et verrouillé : personne ne pourra le modifier ni vous retirer vos droits. Il ouvre l\'Espace PDG (associés, journal, corbeille, sécurité). Seul le premier qui l\'active le devient : faites-le vous-même, maintenant.</p>' + btn('Devenir le PDG', 'devenir-pdg', 'btn-orange', 'bouclier') + '</div>';
}
async function devenirPDG() {
  if (!await confirmer('Faire de votre compte (' + S.profil.nom + ') le compte PDG unique de DG Imprimerie ? C\'est définitif.', 'Devenir le PDG')) return;
  const b = db.batch();
  b.update(db.collection('users').doc(S.user.uid), { role: 'pdg', updatedAt: now() });
  b.set(db.collection('meta').doc('pdg'), { uid: S.user.uid, nom: S.profil.nom, le: now() });
  try { await b.commit(); S.pdgExiste = true; toast('Vous êtes maintenant le PDG'); journaliser('droits', 'Activation du compte PDG'); }
  catch (e) { toast('Impossible : le compte PDG existe peut-être déjà.', true); }
}

/* ============ LOT 3 · Établissements et abonnements DG SCHOOLS ============ */
const MODES_CONTRAT = {
  eleve_mois: { lib: 'Prix par élève et par mois', court: 'par élève / mois', parEleve: true, mensuel: true },
  eleve_an: { lib: 'Prix par élève et par an', court: 'par élève / an', parEleve: true, mensuel: false },
  forfait_mois: { lib: 'Forfait mensuel', court: 'forfait / mois', parEleve: false, mensuel: true },
  forfait_an: { lib: 'Forfait annuel', court: 'forfait / an', parEleve: false, mensuel: false }
};
const MOIS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const cleMois = (a, m) => a + '-' + String(m).padStart(2, '0');
const libMois = k => { const [a, m] = k.split('-'); return MOIS_LONG[+m - 1] + ' ' + a; };
const contratDe = clientId => S.data.contrats.find(k => k.clientId === clientId && k.statut !== 'termine');
const ecoles = () => S.data.clients.filter(c => c.type === 'etablissement');

/* Liste des échéances d'un contrat (passées et à venir), de son début jusqu'à horizon */
function echeancesContrat(k, horizon) {
  const out = [], md = Math.min(12, Math.max(1, num(k.moisDebut) || 10)), nb = Math.min(12, Math.max(1, num(k.nbMois) || 9));
  const debut = k.dateDebut ? new Date(k.dateDebut + 'T00:00') : new Date(), fin = !k.renouvAuto && k.dateFin ? new Date(k.dateFin + 'T23:59') : null;
  const M = MODES_CONTRAT[k.mode] || MODES_CONTRAT.forfait_mois, eff = num(k.effectif), prix = num(k.prix), jour = Math.min(28, Math.max(1, num(k.jour) || 5));
  if (num(k.installation) > 0) out.push({ cle: 'installation', lib: 'Frais d\'installation et de formation', date: debut, montant: num(k.installation), qte: 1, pu: num(k.installation) });
  /* première rentrée scolaire concernée : celle qui contient la date de début */
  let an = debut.getFullYear(); if (debut.getMonth() + 1 < md) an--;
  for (let s = 0; s < 6; s++, an++) {
    const moisScol = []; for (let i = 0; i < nb; i++) { const m = (md - 1 + i) % 12 + 1, a = an + Math.floor((md - 1 + i) / 12); moisScol.push([a, m]); }
    const annee = an + '-' + (an + 1);
    let lignes = [];
    if (M.mensuel) lignes = moisScol.map(([a, m]) => ({ a, m, part: 1 }));
    else { const n = Math.min(nb, Math.max(1, num(k.nbEcheances) || 1)); for (let i = 0; i < n; i++) { const [a, m] = moisScol[Math.floor(i * nb / n)]; lignes.push({ a, m, part: 1 / n, i, n }); } }
    for (const l of lignes) {
      const date = new Date(l.a, l.m - 1, jour);
      if (date < new Date(debut.getFullYear(), debut.getMonth(), 1)) continue;
      if (fin && date > fin) return out;
      if (horizon && date > horizon) return out;
      let montant, qte, pu, lib;
      if (M.mensuel) { qte = M.parEleve ? eff : 1; pu = prix; montant = qte * pu; lib = 'Abonnement DG SCHOOLS · ' + libMois(cleMois(l.a, l.m)) + (M.parEleve ? ' · ' + eff + ' élèves × ' + fcfa(prix) : ''); }
      else { const annuel = M.parEleve ? eff * prix : prix; montant = Math.round(annuel * l.part); qte = 1; pu = montant; lib = 'Abonnement DG SCHOOLS ' + annee + (l.n > 1 ? ' · échéance ' + (l.i + 1) + '/' + l.n : '') + (M.parEleve ? ' · ' + eff + ' élèves × ' + fcfa(prix) + ' / an' : ''); }
      if (num(k.minimum) > montant) { montant = num(k.minimum); qte = 1; pu = montant; lib += ' (minimum contractuel)'; }
      out.push({ cle: cleMois(l.a, l.m), lib, date, montant, qte, pu, annee });
    }
  }
  return out;
}
/* Échéances dues (date atteinte) et pas encore facturées, tous contrats actifs */
function echeancesAEmettre() {
  const auj = new Date(), l = [];
  S.data.contrats.filter(k => k.statut === 'actif').forEach(k => {
    const deja = k.facturees || [];
    echeancesContrat(k, auj).forEach(e => { if (deja.indexOf(e.cle) < 0 && !S.data.commandes.some(c => c.id === 'ab_' + k.id + '_' + e.cle)) l.push(Object.assign({ contrat: k }, e)); });
  });
  return l.sort((a, b) => a.date - b.date);
}
/* Commandes (logiciel et impressions) d'une école, avec état du contrat */
function situationEcole(clientId) {
  const cs = S.data.commandes.filter(c => c.clientId === clientId && c.type === 'commande' && c.statut !== 'annulée');
  const ab = cs.filter(c => c.origine === 'abonnement'), imp = cs.filter(c => c.origine !== 'abonnement');
  const somme = (l, f) => l.reduce((s, c) => s + f(c), 0), auj = debutJour(new Date());
  /* En retard : reste dû plus de 15 jours après la date d'échéance */
  const retard = ab.filter(c => reste(c) > 0 && (auj - debutJour(c.dateLivraison ? new Date(c.dateLivraison + 'T00:00') : (toDate(c.createdAt) || new Date()))) / 864e5 > 15);
  return { ab, imp, resteAb: somme(ab, reste), resteImp: somme(imp, reste), totalAb: somme(ab, du), totalImp: somme(imp, du), retard, resteRetard: somme(retard, reste) };
}
const etatContrat = (k, s) => !k ? badge('Sans contrat', 'b-gris') : k.statut === 'suspendu' ? badge('Suspendu', 'b-rouge') : k.statut === 'termine' ? badge('Terminé', 'b-gris') : s.retard.length ? badge('En retard', 'b-orange') : badge('À jour', 'b-vert');
const resumeContrat = k => { const M = MODES_CONTRAT[k.mode] || {}; return fcfa(k.prix) + ' ' + (M.court || '') + (M.parEleve ? ' · ' + num(k.effectif) + ' élèves' : '') + (!M.mensuel && num(k.nbEcheances) > 1 ? ' · en ' + num(k.nbEcheances) + ' fois' : ''); };
/* Revenu mensuel moyen d'un contrat (pour le pilotage) */
const mensuelContrat = k => { const M = MODES_CONTRAT[k.mode]; if (!M || k.statut !== 'actif') return 0; const base = M.parEleve ? num(k.effectif) * num(k.prix) : num(k.prix); return M.mensuel ? Math.max(base, num(k.minimum)) * num(k.nbMois || 9) / 12 : base / 12; };

/* Régularisation trimestrielle : rappel tous les 3 mois scolaires facturés depuis la dernière */
const regulAttendue = k => MODES_CONTRAT[k.mode] && MODES_CONTRAT[k.mode].parEleve && k.statut === 'actif' && (k.facturees || []).filter(x => x !== 'installation' && x.indexOf('regul') < 0).length - num(k.regulApres) >= 3;

/* ----- Émission en un clic : commande « abonnement » + facture numérotée, sans doublon ----- */
async function emettreEcheances(liste) {
  let n = 0;
  for (const e of liste) {
    const k = e.contrat, id = 'ab_' + k.id + '_' + e.cle, cli = client(k.clientId) || {};
    try {
      const ex = await db.collection('commandes').doc(id).get(); if (ex.exists) continue;
      const numCmd = await prochainNumero('commande'), numFac = await prochainNumero('facture'), rf = db.collection('factures').doc(), b = db.batch();
      const lignes = [{ designation: e.lib, qte: e.qte, pu: e.pu, montant: e.montant }];
      const c = { numero: numCmd, type: 'commande', statut: 'livrée', origine: 'abonnement', pole: 'DG SCHOOLS', contratId: k.id, periode: e.cle, clientId: k.clientId, clientNom: cli.nom || k.clientNom, clientTel: cli.tel || '', lignes, remise: 0, total: e.montant, paye: 0,
        dateLivraison: isoJour(e.date), notes: '', factureId: rf.id, factureNumero: numFac, historique: [{ statut: 'livrée', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() };
      b.set(db.collection('commandes').doc(id), c);
      b.set(rf, { type: 'facture', numero: numFac, commandeId: id, commandeNumero: numCmd, clientId: k.clientId, clientNom: c.clientNom, clientTel: c.clientTel, lignes, remise: 0, total: e.montant, pole: 'DG SCHOOLS', technique: {}, notes: '', date: TS.now(), echeance: isoJour(e.date), par: S.profil.nom, createdAt: now() });
      b.update(db.collection('contrats').doc(k.id), { facturees: FV.arrayUnion(e.cle), updatedAt: now() });
      await b.commit(); n++;
      journaliser('facture', 'Facture ' + numFac + ' · abonnement ' + c.clientNom + ' · ' + e.lib + ' · ' + fcfa(e.montant));
    } catch (err) { console.error(err); toast('Erreur sur ' + (cli.nom || '') + ' : ' + (err.message || err.code), true); break; }
  }
  if (n) toast(n + ' facture(s) d\'abonnement émise(s)');
  return n;
}
/* Facture ponctuelle (régularisation d'effectif, mission de conseil…) */
async function factureAbonnementLibre(k, cle, lib, montant) {
  const e = { cle, lib, date: new Date(), montant, qte: 1, pu: montant, contrat: k };
  return emettreEcheances([e]);
}

/* Encadré « Factures d'abonnement à émettre » (accueil et page Établissements) */
function encadreAbonnements(compact) {
  if (!peut('etablissements') || (estAssocie() && niveauPage('etablissements') !== 'ecrire')) return '';
  const l = echeancesAEmettre(), regul = S.data.contrats.filter(regulAttendue);
  if (!l.length && !regul.length) return '';
  const tot = l.reduce((s, e) => s + e.montant, 0);
  return '<div class="carte carte-pad encadre-ab" style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">' + I('ecole') + 'Factures d\'abonnement à émettre</h2>' +
    (l.length ? '<button class="btn btn-orange" data-act="ab-tout">' + I('ok') + 'Tout émettre (' + l.length + ' · ' + fcfa(tot) + ')</button>' : '') + '</div>' +
    (compact ? '<p class="muet" style="margin:8px 0 0">' + (l.length ? l.length + ' échéance(s) arrivée(s) : ' + Array.from(new Set(l.map(e => e.contrat.clientNom))).slice(0, 4).map(esc).join(', ') + '. ' : '') + (regul.length ? regul.length + ' régularisation(s) d\'effectif à faire. ' : '') + '<a href="#/etablissements">Voir le détail</a></p>'
      : (l.length ? '<div style="margin-top:8px">' + l.map(e => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(e.contrat.clientNom) + '</b><div class="muet">' + esc(e.lib) + ' · échéance du ' + dfmt(e.date) + '</div></div><span class="num fort">' + fcfa(e.montant) + '</span></div>').join('') + '</div>' : '') +
        (regul.length ? '<div class="info" style="margin:10px 0 0">Régularisation trimestrielle de l\'effectif à faire : ' + regul.map(k => '<a href="#" data-act="ecole-voir" data-id="' + k.clientId + '">' + esc(k.clientNom) + '</a>').join(', ') + '.</div>' : '')) + '</div>';
}

/* ============ Page Établissements ============ */
PAGES.etablissements = function () {
  const q = norm(S.f.ecQ || ''), f = S.f.ecF || 'tous';
  const l = ecoles().map(c => { const k = contratDe(c.id), s = situationEcole(c.id); return { c, k, s }; })
    .filter(({ c, k, s }) => (!q || norm([c.nom, (c.ecole || {}).ville, (c.ecole || {}).directeur, (c.ecole || {}).idSchools].join(' ')).indexOf(q) >= 0) &&
      (f === 'tous' || (f === 'retard' && s.retard.length) || (f === 'sans' && !k) || (f === 'suspendus' && k && k.statut === 'suspendu')))
    .sort((a, b) => a.c.nom.localeCompare(b.c.nom));
  const actifs = S.data.contrats.filter(k => k.statut === 'actif'), mrr = actifs.reduce((s, k) => s + mensuelContrat(k), 0);
  const impAb = ecoles().reduce((s, c) => s + situationEcole(c.id).resteAb, 0), eleves = actifs.reduce((s, k) => s + ((MODES_CONTRAT[k.mode] || {}).parEleve ? num(k.effectif) : 0), 0);
  const ecrit = !estAssocie() || niveauPage('etablissements') === 'ecrire';
  return entete('Établissements', 'Écoles clientes, contrats DG SCHOOLS, échéances et impayés', ecrit ? btn('Nouvelle école', 'ecole-nouvelle', 'btn-orange', 'plus') : '') +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Écoles sous contrat', actifs.length, ecoles().length + ' établissement(s) clients', 'ecole', ['#E8F0FC', '#164f96']) +
    stat('Revenu mensuel moyen', fcfa(mrr), 'abonnements actifs, lissé sur 12 mois', 'argent', ['#E5F5EC', '#176b3b']) +
    stat('Élèves couverts', eleves, 'effectifs déclarés (contrats par élève)', 'equipe', ['#FFF4E0', '#8a4f00']) +
    stat('Abonnements impayés', fcfa(impAb), ecoles().filter(c => situationEcole(c.id).retard.length).length + ' école(s) en retard', 'alerte', ['#FDECEC', '#a11f1f']) + '</div>' +
    encadreAbonnements(false) +
    '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-ec" type="search" placeholder="École, ville, directeur, identifiant DG SCHOOLS…" value="' + esc(S.f.ecQ || '') + '" aria-label="Rechercher"></label>' +
    '<div class="puces">' + [['tous', 'Toutes'], ['retard', 'En retard'], ['sans', 'Sans contrat'], ['suspendus', 'Suspendues']].map(([k, lib]) => '<button class="puce' + (f === k ? ' actif' : '') + '" data-act="ec-f" data-k="' + k + '">' + lib + '</button>').join('') + '</div></div>' +
    (l.length ? '<div class="grille g3">' + l.map(({ c, k, s }) => '<div class="carte carte-pad clic ecole-carte" data-act="ecole-voir" data-id="' + c.id + '"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div style="min-width:0"><div class="fort">' + esc(c.nom) + '</div><div class="muet">' + esc([(c.ecole || {}).ville, (c.ecole || {}).directeur].filter(Boolean).join(' · ') || '—') + '</div></div>' + etatContrat(k, s) + '</div>' +
      '<div class="muet" style="margin:10px 0">' + (k ? esc(MODES_CONTRAT[k.mode].lib) + ' · ' + resumeContrat(k) : 'Aucun contrat DG SCHOOLS') + '</div>' +
      '<div class="calc-m"><div><span class="muet">Logiciel dû</span><b style="' + (s.resteAb ? 'color:var(--rouge)' : '') + '">' + fcfa(s.resteAb) + '</b></div><div><span class="muet">Impressions dues</span><b style="' + (s.resteImp ? 'color:var(--rouge)' : '') + '">' + fcfa(s.resteImp) + '</b></div><div><span class="muet">Total facturé</span><b>' + fcfa(s.totalAb + s.totalImp) + '</b></div></div></div>').join('') + '</div>'
      : '<div class="carte">' + vide('ecole', ecoles().length ? 'Aucune école ne correspond' : 'Aucune école', 'Ajoutez vos écoles clientes et leur contrat DG SCHOOLS : les factures se prépareront seules à chaque échéance.', ecrit && !ecoles().length ? btn('Ajouter la première école', 'ecole-nouvelle', 'btn-orange', 'plus') : '') + '</div>');
};
POST.etablissements = c => { const q = $('#q-ec', c); if (q) q.oninput = () => { S.f.ecQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-ec'); n.focus(); n.setSelectionRange(pos, pos); }; };

/* ----- Fiche école ----- */
function ficheEcole(id) {
  const c = client(id); if (!c) return;
  const e = c.ecole || {}, k = contratDe(id), s = situationEcole(id), ecrit = !estAssocie() || niveauPage('etablissements') === 'ecrire';
  const ech = k ? echeancesContrat(k, new Date(Date.now() + 120 * 864e5)) : [];
  const etatEch = x => { const cmd = S.data.commandes.find(y => y.id === 'ab_' + k.id + '_' + x.cle); if (cmd) return reste(cmd) ? badge((cmd.paye ? 'Partiel · ' : 'À payer · ') + cmd.factureNumero, 'b-orange') : badge('Payée · ' + cmd.factureNumero, 'b-vert'); return x.date <= new Date() ? badge('À émettre', 'b-rouge') : badge('À venir', 'b-gris'); };
  modal({
    titre: c.nom, large: true,
    corps: '<div class="detail-grille"><div><span>Ville</span>' + esc(e.ville || '—') + '</div><div><span>Fondateur / directeur</span>' + esc(e.directeur || '—') + '</div><div><span>Contact</span>' + esc(c.tel || '—') + (e.contact2 ? '<br>' + esc(e.contact2) : '') + '</div><div><span>Identifiant DG SCHOOLS</span>' + esc(e.idSchools || '—') + '</div><div><span>Effectif déclaré</span>' + (k && MODES_CONTRAT[k.mode].parEleve ? num(k.effectif) : esc(e.effectif || '—')) + '</div><div><span>État</span>' + etatContrat(k, s) + '</div></div>' +
      '<div class="grille g3" style="margin:4px 0 16px">' + stat('Logiciel', fcfa(s.resteAb), 'reste dû sur ' + fcfa(s.totalAb) + ' facturés', 'ecole', ['#E8F0FC', '#164f96']) + stat('Impressions', fcfa(s.resteImp), 'reste dû sur ' + fcfa(s.totalImp), 'atelier', ['#FFF4E0', '#8a4f00']) + stat('Situation globale', fcfa(s.resteAb + s.resteImp), s.retard.length ? s.retard.length + ' facture(s) d\'abonnement en retard' : 'à jour', 'argent', s.resteAb + s.resteImp ? ['#FDECEC', '#a11f1f'] : ['#E5F5EC', '#176b3b']) + '</div>' +
      (k ? '<h3 class="h3">Contrat DG SCHOOLS</h3><div class="detail-grille"><div><span>Mode</span>' + esc(MODES_CONTRAT[k.mode].lib) + '</div><div><span>Tarif</span>' + resumeContrat(k) + '</div><div><span>Année scolaire</span>' + num(k.nbMois || 9) + ' mois à partir de ' + MOIS_LONG[(num(k.moisDebut) || 10) - 1] + '</div><div><span>Période</span>du ' + (k.dateDebut ? dfmt(new Date(k.dateDebut + 'T00:00')) : '—') + (k.renouvAuto ? ', renouvelé automatiquement' : k.dateFin ? ' au ' + dfmt(new Date(k.dateFin + 'T00:00')) : '') + '</div>' +
        (num(k.installation) ? '<div><span>Installation et formation</span>' + fcfa(k.installation) + '</div>' : '') + (num(k.garantie) ? '<div><span>Garantie</span>' + esc(k.garantieType || 'Avance') + ' de ' + fcfa(k.garantie) + '</div>' : '') + (num(k.minimum) ? '<div><span>Minimum par échéance</span>' + fcfa(k.minimum) + '</div>' : '') + '</div>' +
        '<h3 class="h3">Échéancier</h3>' + (ech.length ? '<div class="tableau-wrap" style="border:1px solid var(--bord);border-radius:12px;max-height:320px;overflow-y:auto"><table class="tab tab-pile"><tbody>' + ech.slice().reverse().map(x => '<tr><td><b>' + esc(x.cle === 'installation' ? 'Installation' : libMois(x.cle)) + '</b><div class="muet">' + esc(x.lib) + '</div></td><td class="num">' + fcfa(x.montant) + '</td><td>' + etatEch(x) + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muet">Aucune échéance pour le moment.</p>')
        : '<div class="info">Cette école n\'a pas de contrat DG SCHOOLS. ' + (ecrit ? 'Ajoutez-en un pour préparer automatiquement ses factures.' : '') + '</div>') +
      (s.ab.concat(s.imp).filter(x => reste(x) > 0).length ? '<h3 class="h3">Factures non soldées</h3>' + s.ab.concat(s.imp).filter(x => reste(x) > 0).map(x => '<div class="ligne-liste" data-cmd="' + x.id + '"><div><b>' + esc(x.factureNumero || x.numero) + '</b> <span class="muet">· ' + esc(resumeLignes(x)) + '</span><div class="muet">' + dfmt(toDate(x.createdAt)) + '</div></div><span class="num fort" style="color:var(--rouge)">' + fcfa(reste(x)) + '</span></div>').join('') : ''),
    pied: (ecrit ? '<button class="btn btn-clair btn-petit" data-a="ecole">' + I('modifier') + 'École</button><button class="btn btn-clair btn-petit" data-a="contrat">' + I('ecole') + (k ? 'Contrat' : 'Créer le contrat') + '</button>' +
      (k && MODES_CONTRAT[k.mode].parEleve && k.statut === 'actif' ? '<button class="btn btn-clair btn-petit" data-a="regul">Régulariser l\'effectif</button>' : '') +
      (k && k.statut !== 'termine' ? '<button class="btn btn-clair btn-petit" data-a="susp">' + (k.statut === 'suspendu' ? 'Réactiver' : 'Suspendre') + '</button>' : '') : '') +
      (s.resteAb + s.resteImp > 0 ? '<button class="btn btn-clair btn-petit" data-a="lettre">' + I('imprimer') + 'Lettre de relance</button>' + (c.tel ? '<button class="btn btn-vert btn-petit" data-a="wa">' + I('message') + 'Relancer</button>' : '') : '') +
      (peut('commandes') && !estTerrain() && !estAssocie() ? '<button class="btn btn-orange btn-petit" data-a="imp">' + I('plus') + 'Commande d\'impression</button>' : ''),
    ouvert: (el, fermer) => el.addEventListener('click', async ev => {
      const r = ev.target.closest('[data-cmd]'); if (r) { fermer(); detailCommande(r.dataset.cmd); return; }
      const a = ev.target.closest('[data-a]'); if (!a) return; const act = a.dataset.a;
      if (act === 'ecole') { fermer(); formEcole(c); }
      else if (act === 'contrat') { fermer(); formContrat(c, k); }
      else if (act === 'regul') { fermer(); formRegul(k); }
      else if (act === 'susp') { const nv = k.statut === 'suspendu' ? 'actif' : 'suspendu'; if (await confirmer((nv === 'suspendu' ? 'Suspendre' : 'Réactiver') + ' le contrat de ' + c.nom + ' ?' + (nv === 'suspendu' ? ' Aucune facture ne sera préparée pendant la suspension.' : ''), nv === 'suspendu' ? 'Suspendre' : 'Réactiver', nv === 'suspendu')) { await ecrire(db.collection('contrats').doc(k.id).update({ statut: nv, updatedAt: now() }), 'Contrat ' + (nv === 'suspendu' ? 'suspendu' : 'réactivé')); journaliser('droits', 'Contrat DG SCHOOLS ' + c.nom + ' : ' + nv); fermer(); } }
      else if (act === 'lettre') lettreRelance(c, s);
      else if (act === 'wa') relanceWa(c, s);
      else if (act === 'imp') { fermer(); if (peut('comptoir')) { S.cpt = null; cptInit(); S.cpt.clientNom = c.nom; S.cpt.clientTel = c.tel || ''; location.hash = '#/comptoir'; } else formCommande(null, 'commande', c); }
    })
  });
}

/* ----- Formulaires ----- */
function formEcole(x, suite) {
  const nouveau = !x; x = x || { type: 'etablissement', ecole: {} };
  const e = x.ecole || {};
  modal({
    titre: nouveau ? 'Nouvelle école' : 'École · ' + x.nom,
    corps: '<form id="f-ecole">' + champ('Nom de l\'établissement', input('nom', x.nom, 'required placeholder="Ex. : Institut Franco-Arabe Ibn Baz"')) +
      '<div class="ligne-champs">' + champ('Ville / commune', input('ville', e.ville, 'placeholder="Ex. : Anyama"')) + champ('Fondateur ou directeur', input('directeur', e.directeur)) + '</div>' +
      '<div class="ligne-champs">' + champ('Téléphone / WhatsApp', input('tel', x.tel, 'type="tel" inputmode="tel"')) + champ('Autre contact (comptable, secrétariat…)', input('contact2', e.contact2)) + '</div>' +
      '<div class="ligne-champs">' + champ('E-mail', input('email', x.email, 'type="email"')) + champ('Identifiant de l\'école dans DG SCHOOLS', input('idSchools', e.idSchools, 'placeholder="Ex. : IFAIB-001"')) + '</div>' +
      champ('Remise sur les impressions (%)', input('remisePct', x.remisePct || '', (estAdmin() ? '' : 'disabled ') + 'inputmode="decimal" placeholder="0"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ecole">' + I('ok') + (nouveau ? 'Enregistrer et créer le contrat' : 'Enregistrer') + '</button>',
    ouvert: (el, fermer) => {
      $('#b-ecole', el).onclick = async () => {
        const f = $('#f-ecole', el), d = { nom: v(f, 'nom'), tel: v(f, 'tel'), whatsapp: v(f, 'tel'), email: v(f, 'email'), type: 'etablissement', entreprise: v(f, 'nom'), adresse: v(f, 'ville'),
          ecole: { ville: v(f, 'ville'), directeur: v(f, 'directeur'), contact2: v(f, 'contact2'), idSchools: v(f, 'idSchools'), effectif: (x.ecole || {}).effectif || '' }, updatedAt: now() };
        if (estAdmin()) d.remisePct = num(v(f, 'remisePct'));
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        if (nouveau && S.data.clients.some(y => norm(y.nom) === norm(d.nom))) {
          const ex = S.data.clients.find(y => norm(y.nom) === norm(d.nom));
          if (!await confirmer('« ' + ex.nom + ' » existe déjà dans les clients. Le transformer en établissement ?', 'Oui, c\'est la même école')) return;
          await ecrire(db.collection('clients').doc(ex.id).update(d)); fermer(); toast('Client transformé en établissement'); setTimeout(() => formContrat(Object.assign({}, ex, d), null), 250); return;
        }
        if (!nouveau) { await ecrire(db.collection('clients').doc(x.id).update(d)); fermer(); toast('École enregistrée'); return; }
        const r = db.collection('clients').doc(); await ecrire(r.set(Object.assign(d, { createdAt: now() }))); fermer(); toast('École ajoutée');
        setTimeout(() => formContrat(Object.assign({ id: r.id }, d), null), 250);
      };
    }
  });
}
function formContrat(c, k) {
  const nouveau = !k, an = new Date().getFullYear(), mm = new Date().getMonth() + 1;
  k = k || { mode: 'eleve_mois', moisDebut: 10, nbMois: 9, jour: 5, nbEcheances: 3, dateDebut: isoJour(new Date()), renouvAuto: true, statut: 'actif', garantieType: 'Avance' };
  const opts = Object.keys(MODES_CONTRAT).map(m => '<label class="mode-c"><input type="radio" name="mode" value="' + m + '"' + (k.mode === m ? ' checked' : '') + '><span><b>' + MODES_CONTRAT[m].lib + '</b><small>' + ({ eleve_mois: 'Effectif × prix × mois facturés', eleve_an: 'Effectif × prix annuel, en une ou plusieurs fois', forfait_mois: 'Montant fixe chaque mois scolaire', forfait_an: 'Montant fixe par année, en une ou plusieurs fois' })[m] + '</small></span></label>').join('');
  modal({
    titre: (nouveau ? 'Contrat DG SCHOOLS · ' : 'Contrat · ') + c.nom, large: true,
    corps: '<form id="f-contrat"><p class="lbl">Mode de facturation</p><div class="modes-c">' + opts + '</div>' +
      '<div class="ligne-champs">' + champ('Prix (F CFA)', input('prix', k.prix || '', 'inputmode="numeric" required')) + champ('Effectif déclaré (élèves)', input('effectif', k.effectif || '', 'inputmode="numeric"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Premier mois de l\'année scolaire', select('moisDebut', MOIS_LONG.map((m, i) => ({ v: String(i + 1), l: m })), String(k.moisDebut || 10))) + champ('Mois scolaires facturés', select('nbMois', [8, 9, 10, 11, 12].map(n => ({ v: String(n), l: n + ' mois' })), String(k.nbMois || 9))) + '</div>' +
      '<div class="ligne-champs">' + champ('Paiement annuel en', select('nbEcheances', [1, 2, 3, 4, 9].map(n => ({ v: String(n), l: n === 1 ? 'une fois' : n + ' fois' })), String(k.nbEcheances || 3))) + champ('Jour d\'échéance dans le mois', input('jour', k.jour || 5, 'inputmode="numeric"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Date de début', input('dateDebut', k.dateDebut, 'type="date" required')) + champ('Date de fin (vide si renouvelé)', input('dateFin', k.dateFin || '', 'type="date"')) + '</div>' +
      '<label class="check" style="margin-bottom:12px"><input type="checkbox" name="renouvAuto"' + (k.renouvAuto ? ' checked' : '') + '> Renouvellement automatique chaque année scolaire</label>' +
      '<div class="ligne-champs">' + champ('Frais d\'installation et de formation (F)', input('installation', k.installation || '', 'inputmode="numeric" placeholder="0"')) + champ('Minimum facturé par échéance (F)', input('minimum', k.minimum || '', 'inputmode="numeric" placeholder="aucun"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Garantie de paiement', select('garantieType', ['Avance', 'Caution'], k.garantieType || 'Avance')) + champ('Montant de la garantie (F)', input('garantie', k.garantie || '', 'inputmode="numeric" placeholder="0"')) + '</div>' +
      '<div id="ct-apercu"></div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-contrat">' + I('ok') + 'Enregistrer le contrat</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-contrat', el);
      const lire = () => ({ mode: (f.querySelector('[name=mode]:checked') || {}).value || 'eleve_mois', prix: num(v(f, 'prix')), effectif: num(v(f, 'effectif')), moisDebut: num(v(f, 'moisDebut')), nbMois: num(v(f, 'nbMois')), nbEcheances: num(v(f, 'nbEcheances')),
        jour: Math.min(28, Math.max(1, num(v(f, 'jour')) || 5)), dateDebut: v(f, 'dateDebut'), dateFin: v(f, 'dateFin'), renouvAuto: f.querySelector('[name=renouvAuto]').checked, installation: num(v(f, 'installation')), minimum: num(v(f, 'minimum')),
        garantieType: v(f, 'garantieType'), garantie: num(v(f, 'garantie')) });
      const apercu = () => {
        const d = lire(), M = MODES_CONTRAT[d.mode];
        f.querySelector('[name=effectif]').closest('.champ').style.opacity = M.parEleve ? 1 : .45;
        f.querySelector('[name=nbEcheances]').closest('.champ').style.opacity = M.mensuel ? .45 : 1;
        const annuel = M.mensuel ? Math.max(M.parEleve ? d.effectif * d.prix : d.prix, d.minimum) * d.nbMois : (M.parEleve ? d.effectif * d.prix : d.prix);
        const parEch = M.mensuel ? annuel / Math.max(1, d.nbMois) : annuel / Math.max(1, d.nbEcheances);
        const prochaines = d.dateDebut ? echeancesContrat(Object.assign({}, d, { id: 'x' }), new Date(Date.now() + 400 * 864e5)).filter(e => e.cle !== 'installation').slice(0, 3) : [];
        $('#ct-apercu', el).innerHTML = '<div class="apercu"><div><span class="muet">Par année scolaire</span><b>' + fcfa(annuel) + '</b></div><div><span class="muet">Par échéance</span><b>' + fcfa(Math.round(parEch)) + '</b></div><div><span class="muet">Revenu mensuel moyen</span><b>' + fcfa(Math.round(annuel / 12)) + '</b></div></div>' +
          (prochaines.length ? '<p class="muet" style="margin:8px 0 0">Premières échéances : ' + prochaines.map(e => libMois(e.cle) + ' (' + fcfa(e.montant) + ')').join(', ') + '.</p>' : '');
      };
      f.addEventListener('input', apercu); f.addEventListener('change', apercu); apercu();
      $('#b-contrat', el).onclick = async () => {
        const d = lire(); if (!d.prix) return toast('Indiquez le prix.', true);
        if (MODES_CONTRAT[d.mode].parEleve && !d.effectif) return toast('Indiquez l\'effectif déclaré.', true);
        if (!d.dateDebut) return toast('Indiquez la date de début.', true);
        Object.assign(d, { clientId: c.id, clientNom: c.nom, updatedAt: now() });
        if (nouveau) { await ecrire(db.collection('contrats').add(Object.assign(d, { statut: 'actif', facturees: [], regulApres: 0, createdAt: now(), createdBy: S.profil.nom }))); journaliser('prix', 'Nouveau contrat DG SCHOOLS ' + c.nom + ' : ' + MODES_CONTRAT[d.mode].lib + ' · ' + fcfa(d.prix)); }
        else {
          const ch = ['mode', 'prix', 'effectif', 'minimum'].filter(x => String(k[x] || 0) !== String(d[x] || 0));
          await ecrire(db.collection('contrats').doc(k.id).update(d));
          if (ch.length) journaliser('prix', 'Contrat DG SCHOOLS ' + c.nom + ' modifié : ' + ch.map(x => x + ' ' + (k[x] || 0) + ' → ' + d[x]).join(', '));
        }
        if (num(d.effectif)) db.collection('clients').doc(c.id).update({ 'ecole.effectif': d.effectif }).catch(() => {});
        fermer(); toast('Contrat enregistré'); setTimeout(() => ficheEcole(c.id), 250);
      };
    }
  });
}
function formRegul(k) {
  const M = MODES_CONTRAT[k.mode], an = echeancesContrat(k, new Date());
  const facturees = an.filter(e => e.cle !== 'installation' && (k.facturees || []).indexOf(e.cle) >= 0);
  const dernieres = facturees.slice(-3);
  modal({
    titre: 'Régularisation de l\'effectif · ' + k.clientNom,
    corps: '<div class="info">Effectif facturé : <b>' + num(k.effectif) + ' élèves</b>. Si l\'école en a davantage, le complément est facturé sur les ' + (M.mensuel ? dernieres.length + ' derniers mois facturés' : 'échéances déjà facturées de l\'année') + ', et le nouvel effectif s\'applique aux prochaines factures.</div>' +
      '<form id="f-regul">' + champ('Effectif réel constaté (élèves)', input('reel', '', 'inputmode="numeric" required')) + champ('Source (facultatif)', input('src', '', 'placeholder="Ex. : liste des élèves DG SCHOOLS du ' + dfmt(new Date()) + '"')) + '</form><div id="rg-res"></div>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-regul">' + I('ok') + 'Valider</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-regul', el);
      const calc = () => {
        const reel = num(v(f, 'reel')), ecart = reel - num(k.effectif);
        const base = M.mensuel ? dernieres : facturees.filter(e => e.annee === (facturees[facturees.length - 1] || {}).annee);
        const montant = ecart > 0 ? Math.round(base.reduce((s, e) => s + (M.mensuel ? ecart * num(k.prix) : ecart * num(k.prix) * (e.montant / Math.max(1, num(k.effectif) * num(k.prix)))), 0)) : 0;
        $('#rg-res', el).innerHTML = reel ? '<div class="apercu"><div><span class="muet">Écart</span><b>' + (ecart > 0 ? '+' : '') + ecart + ' élève(s)</b></div><div><span class="muet">Complément à facturer</span><b>' + fcfa(montant) + '</b></div></div>' + (ecart < 0 ? '<p class="muet" style="margin:8px 0 0">Effectif en baisse : rien n\'est remboursé ; le nouvel effectif s\'appliquera aux prochaines factures.</p>' : '') : '';
        return { reel, ecart, montant, base };
      };
      f.addEventListener('input', calc);
      $('#b-regul', el).onclick = async () => {
        const r = calc(); if (!r.reel) return toast('Indiquez l\'effectif réel.', true);
        const nbFact = (k.facturees || []).filter(x => x !== 'installation' && x.indexOf('regul') < 0).length;
        if (r.montant > 0) {
          if (!await confirmer('Facturer un complément de ' + fcfa(r.montant) + ' (' + r.ecart + ' élève(s) de plus) à ' + k.clientNom + ' ?', 'Facturer le complément')) return;
          await factureAbonnementLibre(k, 'regul-' + isoJour(new Date()) + '-' + Date.now().toString(36), 'Régularisation d\'effectif DG SCHOOLS · ' + num(k.effectif) + ' → ' + r.reel + ' élèves · ' + (M.mensuel ? r.base.map(e => libMois(e.cle)).join(', ') : 'année ' + ((r.base[0] || {}).annee || '')), r.montant);
        }
        await ecrire(db.collection('contrats').doc(k.id).update({ effectif: r.reel, regulApres: nbFact, regularisations: FV.arrayUnion({ le: new Date().toISOString(), de: num(k.effectif), a: r.reel, montant: r.montant, source: v(f, 'src'), par: S.profil.nom }), updatedAt: now() }));
        db.collection('clients').doc(k.clientId).update({ 'ecole.effectif': r.reel }).catch(() => {});
        journaliser('prix', 'Régularisation d\'effectif ' + k.clientNom + ' : ' + num(k.effectif) + ' → ' + r.reel + (r.montant ? ' · complément ' + fcfa(r.montant) : ''));
        fermer(); toast('Effectif mis à jour'); setTimeout(() => ficheEcole(k.clientId), 250);
      };
    }
  });
}

/* ----- Relances ----- */
function relanceWa(c, s) {
  const tel = telWa(c.tel); if (!tel) return toast('Pas de numéro pour cette école.', true);
  const l = s.ab.concat(s.imp).filter(x => reste(x) > 0), e = ent();
  const t = 'Bonjour ' + ((c.ecole || {}).directeur || c.nom) + ',\nSauf erreur de notre part, les factures suivantes de ' + c.nom + ' restent à régler chez ' + e.nom + ' :\n' + l.map(x => '• ' + (x.factureNumero || x.numero) + ' du ' + dfmt(toDate(x.createdAt)) + ' : ' + fcfa(reste(x))).join('\n') + '\nTOTAL : ' + fcfa(s.resteAb + s.resteImp) + '\nMerci de nous indiquer la date de règlement (espèces, Wave, Orange Money…).\nCordialement, ' + S.profil.nom + ' · ' + e.nom + (e.tel ? ' · ' + e.tel : '');
  window.open('https://wa.me/' + tel + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  journaliser('demande', 'Relance WhatsApp ' + c.nom + ' · ' + fcfa(s.resteAb + s.resteImp));
}
function lettreRelance(c, s) {
  const l = s.ab.concat(s.imp).filter(x => reste(x) > 0), e = ent(), ec = c.ecole || {};
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() +
    '<div style="display:flex;justify-content:space-between;gap:20px;margin:18px 0"><div>Réf. : RL-' + isoJour(new Date()).replace(/-/g, '') + '<br>Objet : <b>relance pour factures impayées</b></div><div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:240px"><b>' + esc(c.nom) + '</b>' + (ec.directeur ? '<br>À l\'attention de ' + esc(ec.directeur) : '') + (ec.ville ? '<br>' + esc(ec.ville) : '') + '</div></div>' +
    '<p style="text-align:right">' + esc(ec.ville ? 'Abidjan' : 'Abidjan') + ', le ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' +
    '<p>Madame, Monsieur,</p><p style="line-height:1.6">Sauf erreur ou omission de notre part, les factures ci-dessous restent impayées à ce jour. Nous vous remercions de bien vouloir procéder à leur règlement dans les meilleurs délais, ou de nous contacter pour convenir d\'un échéancier.</p>' +
    '<table><thead><tr><th>Facture</th><th>Date</th><th>Objet</th><th class="num">Montant</th><th class="num">Reste dû</th></tr></thead><tbody>' + l.map(x => '<tr><td>' + esc(x.factureNumero || x.numero) + '</td><td>' + dfmt(toDate(x.createdAt)) + '</td><td>' + esc(resumeLignes(x)) + '</td><td class="num">' + fcfa(du(x)) + '</td><td class="num"><b>' + fcfa(reste(x)) + '</b></td></tr>').join('') + '</tbody></table>' +
    '<div class="tot"><div class="g"><span>TOTAL DÛ</span><span>' + fcfa(s.resteAb + s.resteImp) + '</span></div></div>' +
    '<p style="line-height:1.6;margin-top:18px">Si le règlement a été effectué entre-temps, nous vous prions de ne pas tenir compte de cette lettre. Nous vous remercions de votre confiance et vous prions d\'agréer, Madame, Monsieur, l\'expression de nos salutations distinguées.</p>' +
    '<div class="doc-sign"><div></div><div>Pour ' + esc(e.nom) + '<br>' + esc(S.profil.nom) + '<br><br>Signature et cachet</div></div><div class="doc-pied">' + esc(e.pied) + '</div></div>';
  journaliser('demande', 'Lettre de relance ' + c.nom + ' · ' + fcfa(s.resteAb + s.resteImp));
  setTimeout(() => window.print(), 150);
}

/* ============ LOT 4 · DG Éditions et auteurs ============ */
const ETAPES_ED = ['manuscrit reçu', 'lecture du comité', 'accepté', 'correction', 'mise en page', 'couverture', 'BAT auteur', 'ISBN et dépôt légal', 'impression', 'diffusion'];
const FORMATS_LIVRE = ['13 × 20 cm (roman)', 'A5 · 14,8 × 21 cm', '17 × 24 cm (manuel)', 'A4 · 21 × 29,7 cm', '24 × 24 cm (album jeunesse)'];
const GENRES = ['Roman', 'Nouvelles', 'Poésie', 'Essai', 'Religion', 'Jeunesse', 'Manuel scolaire', 'Parascolaire', 'Biographie', 'Autre'];
const TYPES_CT = {
  editeur: { lib: 'À compte d\'éditeur', aide: 'DG Éditions finance ; l\'auteur touche des droits sur le prix public.', pctLib: 'Droits d\'auteur (% du prix public)', defPct: 10 },
  auteur: { lib: 'À compte d\'auteur', aide: 'L\'auteur paie la fabrication sur devis ; il reçoit sa part des recettes des ventes faites par DG.', pctLib: 'Part de l\'auteur (% des recettes nettes)', defPct: 70 },
  coedition: { lib: 'Coédition', aide: 'Frais et recettes partagés ; l\'auteur ou le coéditeur reçoit sa part des recettes nettes.', pctLib: 'Part du coéditeur (% des recettes nettes)', defPct: 50 }
};
const CANAUX = { boutique: 'Boutique DG', salon: 'Salon / dédicace', ligne: 'Vente en ligne', depot: 'Dépositaire (dépôt-vente)' };
const MAGASIN = 'magasin';
const cleLieu = n => norm(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'lieu';
const titre = id => S.data.titres.find(t => t.id === id);
const auteur = id => S.data.auteurs.find(a => a.id === id);
const stockLieu = (t, k) => num((t.stockLieux || {})[k]);
const stockTotal = t => Object.values(t.stockLieux || {}).reduce((s, x) => s + num(x), 0);
const nomLieu = (t, k) => k === MAGASIN ? 'Magasin DG' : ((t.lieux || {})[k] || k);
const ventesTitre = t => S.data.ventesLivres.filter(v_ => v_.titreId === t.id && v_.type === 'vente');
const estAr = t => t.langue === 'ar';
const badgeEtape = e => badge(e, e === 'refusé' ? 'b-rouge' : e === 'diffusion' ? 'b-vert' : ETAPES_ED.indexOf(e) <= 1 ? 'b-gris' : ETAPES_ED.indexOf(e) <= 2 ? 'b-bleu' : 'b-orange');
const titreAffiche = t => '<span' + (estAr(t) ? ' dir="rtl" lang="ar" class="ar"' : '') + '>' + esc(t.titre) + '</span>';

/* ----- Période des relevés de droits ----- */
function periodeDroits(k) {
  const d = new Date(), a = d.getFullYear(), q = Math.floor(d.getMonth() / 3);
  if (k === 'trimp') { const qq = q === 0 ? 3 : q - 1, aa = q === 0 ? a - 1 : a; return { du: new Date(aa, qq * 3, 1), au: new Date(aa, qq * 3 + 3, 1), lib: (qq + 1) + 'e trimestre ' + aa }; }
  if (k === 'sem') { const s = d.getMonth() < 6 ? 0 : 6; return { du: new Date(a, s, 1), au: new Date(a, s + 6, 1), lib: (s ? '2e' : '1er') + ' semestre ' + a }; }
  if (k === 'an') return { du: new Date(a, 0, 1), au: new Date(a + 1, 0, 1), lib: 'année ' + a };
  if (k === 'anp') return { du: new Date(a - 1, 0, 1), au: new Date(a, 0, 1), lib: 'année ' + (a - 1) };
  return { du: new Date(a, q * 3, 1), au: new Date(a, q * 3 + 3, 1), lib: (q + 1) + 'e trimestre ' + a };
}
/* Droits d'un titre sur une période : exemplaires vendus × prix × %, moins l'avance non encore récupérée */
function droitsTitre(t, p) {
  const ct = t.contrat || {}, T = TYPES_CT[ct.type]; if (!T) return null;
  const vs = ventesTitre(t).filter(v_ => { const d = toDate(v_.date || v_.createdAt); return d && d >= p.du && d < p.au; });
  const qte = vs.reduce((s, v_) => s + num(v_.qte), 0), recettes = vs.reduce((s, v_) => s + num(v_.montant) - num(v_.commission) - num(v_.commissionApporteur), 0);
  const pct = num(ct.droitsPct), base = ct.type === 'editeur' ? qte * num(t.prixPublic) : recettes, brut = Math.round(base * pct / 100);
  const regs = S.data.droitsLivres.filter(r => r.titreId === t.id), deja = regs.find(r => r.periodeCle === isoJour(p.du) + '_' + isoJour(p.au));
  const avanceRest = Math.max(0, num(ct.avanceVersee ? ct.avance : 0) - regs.reduce((s, r) => s + num(r.avanceImputee), 0) + (deja ? num(deja.avanceImputee) : 0));
  const imputee = Math.min(avanceRest, brut);
  return { t, T, ct, vs, qte, recettes, pct, base, brut, avanceRest, imputee, net: brut - imputee, deja };
}

/* ============ Page DG Éditions ============ */
const ONGLETS_ED = [['titres', 'Titres et manuscrits'], ['ventes', 'Ventes et stock'], ['droits', 'Droits d\'auteur'], ['auteurs', 'Auteurs'], ['promotion', 'Promotion'], ['commissions', 'Commissions']];
PAGES.editions = function () {
  const t = S.f.edT || 'titres', ecrit = !estAssocie() || niveauPage('editions') === 'ecrire';
  const m0 = debutMois(new Date()), vm = S.data.ventesLivres.filter(v_ => v_.type === 'vente' && toDate(v_.date || v_.createdAt) >= m0);
  const enCoursEd = S.data.titres.filter(x => x.etape !== 'diffusion' && x.etape !== 'refusé').length;
  return entete('DG Éditions', 'Manuscrits, chaîne éditoriale, ventes, stock et droits d\'auteur',
    ecrit ? (t === 'auteurs' ? btn('Nouvel auteur', 'ed-auteur', 'btn-orange', 'plus') : t === 'promotion' ? btn('Nouvel événement', 'ed-promo', 'btn-orange', 'plus') : t === 'ventes' ? btn('Placer en dépôt', 'ed-depot', 'btn-clair', 'livraison') + btn('Nouvelle vente', 'ed-vente', 'btn-orange', 'plus') : btn('Nouveau manuscrit', 'ed-titre', 'btn-orange', 'plus')) : '') +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Titres en préparation', enCoursEd, S.data.titres.filter(x => x.etape === 'diffusion').length + ' titre(s) en diffusion', 'livre', ['#E8F0FC', '#164f96']) +
    stat('Exemplaires vendus ce mois', vm.reduce((s, v_) => s + num(v_.qte), 0), fcfa(vm.reduce((s, v_) => s + num(v_.montant), 0)) + ' de ventes', 'argent', ['#E5F5EC', '#176b3b']) +
    stat('Stock d\'exemplaires', S.data.titres.reduce((s, x) => s + stockTotal(x), 0), S.data.titres.reduce((s, x) => s + stockTotal(x) - stockLieu(x, MAGASIN), 0) + ' en dépôt-vente', 'stock', ['#FFF4E0', '#8a4f00']) +
    stat('Manuscrits à lire', S.data.titres.filter(x => x.etape === 'manuscrit reçu' || x.etape === 'lecture du comité').length, 'en attente de décision', 'alerte', ['#FDECEC', '#a11f1f']) + '</div>' +
    '<div class="puces onglets" style="margin-bottom:16px">' + ONGLETS_ED.map(([k, l]) => '<button class="puce' + (t === k ? ' actif' : '') + '" data-act="ed-t" data-k="' + k + '">' + l + '</button>').join('') + '</div>' +
    ({ titres: edTitres, ventes: edVentes, droits: edDroits, auteurs: edAuteurs, promotion: edPromotion, commissions: edCommissions }[t] || edTitres)();
};
POST.editions = c => { const q = $('#q-ed', c); if (q) q.oninput = () => { S.f.edQ = q.value; const pos = q.selectionStart; page(); const n = $('#q-ed'); n.focus(); n.setSelectionRange(pos, pos); }; };

function edTitres() {
  const f = S.f.edE || '', q = norm(S.f.edQ || '');
  const l = S.data.titres.filter(t => (!f || (f === 'prep' ? ETAPES_ED.indexOf(t.etape) >= 2 && t.etape !== 'diffusion' : f === 'lecture' ? ETAPES_ED.indexOf(t.etape) < 2 : t.etape === f)) && (!q || norm([t.titre, t.auteurNom, t.isbn, t.genre].join(' ')).indexOf(q) >= 0))
    .sort((a, b) => (toDate(b.createdAt) || 0) - (toDate(a.createdAt) || 0));
  return '<div class="barre-outils"><label class="recherche">' + I('loupe') + '<input id="q-ed" type="search" placeholder="Titre, auteur, ISBN, genre…" value="' + esc(S.f.edQ || '') + '" aria-label="Rechercher"></label><div class="puces">' +
    [['', 'Tous'], ['lecture', 'À lire'], ['prep', 'En fabrication'], ['diffusion', 'En diffusion'], ['refusé', 'Refusés']].map(([k, lib]) => '<button class="puce' + (f === k ? ' actif' : '') + '" data-act="ed-e" data-k="' + k + '">' + lib + '</button>').join('') + '</div></div>' +
    (l.length ? '<div class="grille g3">' + l.map(t => { const i = ETAPES_ED.indexOf(t.etape), vendus = ventesTitre(t).reduce((s, v_) => s + num(v_.qte), 0);
      return '<div class="carte carte-pad clic livre-carte" data-act="ed-voir" data-id="' + t.id + '"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div style="min-width:0"><div class="fort">' + titreAffiche(t) + '</div><div class="muet">' + esc(t.auteurNom || '—') + ' · ' + esc(t.genre || '') + (t.pages ? ' · ' + num(t.pages) + ' p.' : '') + '</div></div>' + badge(estAr(t) ? 'Arabe' : 'Français', estAr(t) ? 'b-violet' : 'b-gris') + '</div>' +
        '<div style="margin:10px 0 8px">' + badgeEtape(t.etape) + (t.contrat && t.contrat.type ? ' ' + badge(TYPES_CT[t.contrat.type].lib, 'b-gris') : '') + '</div>' +
        (i >= 0 ? '<div class="progression" title="' + esc(t.etape) + '"><i style="width:' + Math.round((i + 1) / ETAPES_ED.length * 100) + '%"></i></div>' : '') +
        (t.etape === 'diffusion' ? '<div class="calc-m" style="margin-top:10px"><div><span class="muet">Prix public</span><b>' + fcfa(t.prixPublic) + '</b></div><div><span class="muet">Vendus</span><b>' + vendus + '</b></div><div><span class="muet">En stock</span><b>' + stockTotal(t) + '</b></div></div>' : '') + '</div>'; }).join('') + '</div>'
      : '<div class="carte">' + vide('livre', 'Aucun titre', 'Enregistrez chaque manuscrit reçu : il suivra la chaîne jusqu\'à la diffusion.', btn('Nouveau manuscrit', 'ed-titre', 'btn-orange', 'plus')) + '</div>');
}
function edVentes() {
  const l = S.data.ventesLivres.slice(0, 80), ec = S.data.titres.filter(t => stockTotal(t) > 0 || t.etape === 'diffusion');
  return '<div class="grille g-tableau"><div class="carte"><div class="carte-pad" style="padding-bottom:4px"><h2 style="margin:0">Mouvements récents</h2></div>' + (l.length ? '<div class="tableau-wrap"><table class="tab tab-pile"><tbody>' + l.map(v_ => { const t = titre(v_.titreId) || {};
      return '<tr><td><b>' + esc(v_.titreTitre || t.titre || '') + '</b><div class="muet">' + dhfmt(toDate(v_.date || v_.createdAt)) + ' · ' + esc(v_.type === 'vente' ? CANAUX[v_.canal] + (v_.lieuNom && v_.canal === 'depot' ? ' · ' + v_.lieuNom : '') : v_.type === 'depot' ? 'Dépôt chez ' + v_.lieuNom : v_.type === 'retour' ? 'Retour de ' + v_.lieuNom : v_.type === 'tirage' ? 'Entrée du tirage' : v_.type) + '</div></td>' +
        '<td class="num">' + (v_.type === 'vente' ? '−' : v_.type === 'tirage' ? '+' : '') + num(v_.qte) + ' ex.</td><td class="num">' + (v_.type === 'vente' ? '<b>' + fcfa(v_.montant) + '</b>' + (num(v_.commission) ? '<div class="muet">commission ' + fcfa(v_.commission) + '</div>' : '') : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="carte-pad"><p class="muet" style="margin:0">Aucune vente enregistrée.</p></div>') + '</div>' +
    '<div class="carte carte-pad"><h2>Stock par titre et par lieu</h2>' + (ec.length ? ec.map(t => '<div class="ligne-liste" data-act="ed-voir" data-id="' + t.id + '"><div style="min-width:0"><b>' + titreAffiche(t) + '</b><div class="muet">' + Object.keys(t.stockLieux || {}).filter(k => num(t.stockLieux[k])).map(k => esc(nomLieu(t, k)) + ' : ' + num(t.stockLieux[k])).join(' · ') + '</div></div>' + badge(stockTotal(t) + ' ex.', stockTotal(t) < 20 ? 'b-orange' : 'b-gris') + '</div>').join('') : '<p class="muet" style="margin:0">Aucun exemplaire en stock.</p>') +
    (ec.some(t => stockTotal(t) - stockLieu(t, MAGASIN) > 0) ? '<div class="actions" style="margin-top:12px">' + btn('Retour d\'un dépositaire', 'ed-retour', 'btn-clair btn-petit') + '</div>' : '') + '</div></div>';
}
function edDroits() {
  const k = S.f.drP || 'trimp', p = periodeDroits(k), l = S.data.titres.filter(t => t.contrat && TYPES_CT[t.contrat.type]).map(t => droitsTitre(t, p)).filter(Boolean);
  const tot = l.reduce((s, x) => s + x.net, 0);
  return '<div class="barre-outils"><span class="muet">Période :</span><div class="puces">' + [['trim', 'Trimestre en cours'], ['trimp', 'Trimestre précédent'], ['sem', 'Semestre'], ['an', 'Année en cours'], ['anp', 'Année précédente']].map(([x, lib]) => '<button class="puce' + (k === x ? ' actif' : '') + '" data-act="dr-p" data-k="' + x + '">' + lib + '</button>').join('') + '</div></div>' +
    '<div class="info">Droits du <b>' + dfmt(p.du) + '</b> au <b>' + dfmt(new Date(p.au - 864e5)) + '</b> (' + p.lib + ') · total à verser : <b>' + fcfa(tot) + '</b>. L\'avance versée à la signature est déduite jusqu\'à son remboursement complet.</div>' +
    (l.length ? '<div class="carte tableau-wrap"><table class="tab tab-pile"><thead><tr><th>Titre et auteur</th><th class="num">Vendus</th><th class="num">Base</th><th class="num">Droits</th><th class="num">Avance déduite</th><th class="num">À verser</th><th></th></tr></thead><tbody>' +
      l.map(x => '<tr><td><b>' + titreAffiche(x.t) + '</b><div class="muet">' + esc(x.t.auteurNom || '') + ' · ' + esc(x.T.lib) + ' · ' + fq(x.pct) + ' %</div></td><td class="num">' + x.qte + ' ex.</td><td class="num">' + fcfa(x.base) + '</td><td class="num">' + fcfa(x.brut) + '</td><td class="num">' + (x.imputee ? '−' + fcfa(x.imputee) : '—') + '</td><td class="num"><b>' + fcfa(x.net) + '</b></td>' +
        '<td class="num" style="white-space:nowrap"><button class="btn btn-clair btn-petit" data-act="dr-releve" data-id="' + x.t.id + '">' + I('imprimer') + 'Relevé</button>' + (x.deja ? ' ' + badge('Réglé le ' + dfmt(toDate(x.deja.createdAt)), 'b-vert') : (x.brut > 0 && estAdmin() ? ' <button class="btn btn-orange btn-petit" data-act="dr-payer" data-id="' + x.t.id + '">Régler</button>' : '')) + '</td></tr>').join('') + '</tbody></table></div>'
      : '<div class="carte">' + vide('livre', 'Aucun contrat d\'auteur', 'Les droits se calculent pour les titres qui ont un contrat (à compte d\'éditeur, d\'auteur ou coédition).') + '</div>');
}
function edAuteurs() {
  const l = S.data.auteurs.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  return l.length ? '<div class="grille g3">' + l.map(a => { const ts = S.data.titres.filter(t => t.auteurId === a.id);
    return '<div class="carte carte-pad clic" data-act="ed-auteur" data-id="' + a.id + '" style="cursor:pointer"><div style="display:flex;gap:12px;align-items:center"><div class="avatar">' + esc(initiales(a.nom)) + '</div><div style="min-width:0"><div class="fort">' + esc(a.nom) + '</div><div class="muet">' + esc([a.tel, a.ville].filter(Boolean).join(' · ') || '—') + '</div></div></div>' +
      '<p class="muet" style="margin:10px 0 0">' + ts.length + ' titre(s)' + (ts.length ? ' : ' + ts.slice(0, 3).map(t => esc(t.titre)).join(', ') : '') + '</p></div>'; }).join('') + '</div>'
    : '<div class="carte">' + vide('equipe', 'Aucun auteur', 'Ajoutez vos auteurs : biographie, photo, réseaux sociaux et leurs titres.', btn('Nouvel auteur', 'ed-auteur', 'btn-orange', 'plus')) + '</div>';
}
function edPromotion() {
  const l = S.data.promotions.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const ventesEv = e => S.data.ventesLivres.filter(v_ => v_.type === 'vente' && v_.promoId === e.id);
  return l.length ? '<div class="carte tableau-wrap"><table class="tab tab-pile"><thead><tr><th>Événement</th><th>Date</th><th class="num">Budget</th><th class="num">Dépensé</th><th class="num">Ventes</th><th class="num">Résultat</th></tr></thead><tbody>' + l.map(e => { const vs = ventesEv(e), ca = vs.reduce((s, v_) => s + num(v_.montant), 0), res = ca - num(e.depense);
    return '<tr class="clic" data-act="ed-promo" data-id="' + e.id + '"><td><b>' + esc(e.nom) + '</b><div class="muet">' + esc(e.type) + (e.lieu ? ' · ' + esc(e.lieu) : '') + ((e.titres || []).length ? ' · ' + (e.titres || []).map(id => esc((titre(id) || {}).titre || '')).join(', ') : '') + '</div></td><td class="muet">' + (e.date ? dfmt(new Date(e.date + 'T00:00')) : '—') + '</td><td class="num">' + fcfa(e.budget) + '</td><td class="num">' + fcfa(e.depense) + '</td><td class="num">' + vs.reduce((s, v_) => s + num(v_.qte), 0) + ' ex. · ' + fcfa(ca) + '</td><td class="num"><b style="color:' + (res < 0 ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(res) + '</b></td></tr>'; }).join('') + '</tbody></table></div>'
    : '<div class="carte">' + vide('livre', 'Aucun événement', 'Dédicaces, salons, lancements : suivez le budget, les dépenses et les ventes réalisées.', btn('Nouvel événement', 'ed-promo', 'btn-orange', 'plus')) + '</div>';
}
function edCommissions() {
  const v = S.data.ventesLivres.filter(x => x.type === 'vente');
  const dep = {}; v.filter(x => num(x.commission)).forEach(x => { const k = x.lieuNom || '—'; dep[k] = dep[k] || { n: 0, c: 0, m: 0 }; dep[k].n += num(x.qte); dep[k].c += num(x.commission); dep[k].m += num(x.montant); });
  const app = {}; v.filter(x => num(x.commissionApporteur)).forEach(x => { const k = x.apporteurNom || '—'; app[k] = app[k] || { du: 0, paye: 0, ids: [] }; if (x.apporteurPaye) app[k].paye += num(x.commissionApporteur); else { app[k].du += num(x.commissionApporteur); app[k].ids.push(x.id); } });
  return '<div class="grille g2"><div class="carte carte-pad"><h2>Dépositaires (dépôt-vente)</h2><p class="muet" style="margin-top:-6px">Commission retenue par la librairie sur chaque vente.</p>' + (Object.keys(dep).length ? Object.entries(dep).map(([k, x]) => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(k) + '</b><div class="muet">' + x.n + ' ex. vendus · ' + fcfa(x.m) + '</div></div><span class="num">' + fcfa(x.c) + '</span></div>').join('') : '<p class="muet" style="margin:0">Aucune vente en dépôt.</p>') + '</div>' +
    '<div class="carte carte-pad"><h2>Apporteurs d\'affaires</h2><p class="muet" style="margin-top:-6px">Commission prévue au contrat du titre, sur chaque vente.</p>' + (Object.keys(app).length ? Object.entries(app).map(([k, x]) => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(k) + '</b><div class="muet">déjà payé ' + fcfa(x.paye) + '</div></div><div style="display:flex;gap:8px;align-items:center"><span class="num fort">' + fcfa(x.du) + '</span>' + (x.du && estAdmin() ? '<button class="btn btn-orange btn-petit" data-act="com-payer" data-k="' + esc(k) + '">Payer</button>' : '') + '</div></div>').join('') : '<p class="muet" style="margin:0">Aucun apporteur d\'affaires.</p>') + '</div></div>';
}

/* ----- Fiche titre ----- */
function ficheTitre(id) {
  const t = titre(id); if (!t) return;
  const i = ETAPES_ED.indexOf(t.etape), ct = t.contrat || {}, vs = ventesTitre(t), ecrit = !estAssocie() || niveauPage('editions') === 'ecrire';
  const suivante = i >= 2 && i < ETAPES_ED.length - 1 ? ETAPES_ED[i + 1] : '';
  modal({
    titre: t.titre, large: true,
    corps: '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' + badgeEtape(t.etape) + badge(estAr(t) ? 'Arabe · lecture de droite à gauche' : 'Français', estAr(t) ? 'b-violet' : 'b-gris') + (ct.type ? badge(TYPES_CT[ct.type].lib, 'b-bleu') : '') + '</div>' +
      (estAr(t) ? '<p class="ar" dir="rtl" lang="ar" style="font-size:20px;margin:0 0 10px">' + esc(t.titre) + '</p>' : '') +
      '<div class="chaine">' + ETAPES_ED.map((e, j) => '<span class="' + (j < i ? 'fait' : j === i ? 'actuel' : '') + '">' + esc(e) + '</span>').join('') + '</div>' +
      '<div class="detail-grille"><div><span>Auteur</span>' + esc(t.auteurNom || '—') + '</div><div><span>Genre</span>' + esc(t.genre || '—') + '</div><div><span>Pages</span>' + (num(t.pages) || '—') + '</div><div><span>Format</span>' + esc(t.format || '—') + '</div>' +
      '<div><span>ISBN</span>' + esc(t.isbn || '—') + '</div><div><span>Dépôt légal</span>' + esc(t.depotLegal || '—') + '</div><div><span>Prix public</span>' + (num(t.prixPublic) ? fcfa(t.prixPublic) : '—') + '</div><div><span>Coût de revient / ex.</span>' + (num(t.coutRevient) ? fcfa(t.coutRevient) : '—') + (num(t.prixPublic) && num(t.coutRevient) ? ' <span class="muet">(marge ' + Math.round((t.prixPublic - t.coutRevient) / t.prixPublic * 100) + ' %)</span>' : '') + '</div>' +
      (t.lienDrive ? '<div><span>Fichiers</span><a href="' + esc(t.lienDrive) + '" target="_blank" rel="noopener">Ouvrir le dossier Google Drive</a></div>' : '') + '</div>' +
      (ETAPES_ED.indexOf(t.etape) <= 1 || (t.avis || []).length ? '<h3 class="h3">Avis du comité de lecture</h3>' + ((t.avis || []).length ? (t.avis || []).map(a => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(a.par) + '</b> · ' + '★'.repeat(num(a.note)) + '<span class="muet">' + '★'.repeat(5 - num(a.note)) + '</span><div class="muet">' + esc(a.avis) + '</div></div>' + badge(a.reco, a.reco === 'accepter' ? 'b-vert' : a.reco === 'refuser' ? 'b-rouge' : 'b-orange') + '</div>').join('') : '<p class="muet">Aucun avis pour le moment.</p>') : '') +
      (ct.type ? '<h3 class="h3">Contrat</h3><div class="detail-grille"><div><span>Type</span>' + esc(TYPES_CT[ct.type].lib) + '</div><div><span>' + esc(TYPES_CT[ct.type].pctLib) + '</span>' + fq(ct.droitsPct) + ' %</div><div><span>Avance</span>' + (num(ct.avance) ? fcfa(ct.avance) + (ct.avanceVersee ? ' · versée' : ' · <b style="color:var(--rouge)">à verser</b>') : '—') + '</div><div><span>Relevés</span>' + esc(({ trim: 'trimestriels', sem: 'semestriels', an: 'annuels' })[ct.periode] || 'trimestriels') + '</div>' +
        (ct.apporteurNom ? '<div><span>Apporteur d\'affaires</span>' + esc(ct.apporteurNom) + ' · ' + fq(ct.apporteurPct) + ' %</div>' : '') + (num(ct.prestation) ? '<div><span>Prestation (compte d\'auteur)</span>' + fcfa(ct.prestation) + '</div>' : '') + '</div>' : '') +
      ((t.tirages || []).length ? '<h3 class="h3">Tirages</h3>' + t.tirages.map((x, j) => '<div class="ligne-liste" style="cursor:default"><div><b>' + num(x.qte) + ' exemplaires</b><div class="muet">' + dfmt(new Date(x.le)) + (x.numero ? ' · commande atelier ' + esc(x.numero) : '') + '</div></div>' + (x.recu ? badge('Reçu en stock', 'b-vert') : ecrit ? '<button class="btn btn-clair btn-petit" data-tirage="' + j + '">Réceptionner</button>' : badge('En fabrication', 'b-orange')) + '</div>').join('') : '') +
      (stockTotal(t) || vs.length ? '<h3 class="h3">Stock et ventes</h3><div class="calc-m"><div><span class="muet">En stock</span><b>' + stockTotal(t) + ' ex.</b></div><div><span class="muet">Vendus</span><b>' + vs.reduce((s, v_) => s + num(v_.qte), 0) + ' ex.</b></div><div><span class="muet">Chiffre d\'affaires</span><b>' + fcfa(vs.reduce((s, v_) => s + num(v_.montant), 0)) + '</b></div></div>' +
        '<p class="muet" style="margin:8px 0 0">' + Object.keys(t.stockLieux || {}).filter(k => num(t.stockLieux[k])).map(k => esc(nomLieu(t, k)) + ' : ' + num(t.stockLieux[k])).join(' · ') + '</p>' : '') +
      (t.notes ? '<p style="margin-top:12px"><b>Notes :</b> ' + esc(t.notes) + '</p>' : ''),
    pied: ecrit ? ('<button class="btn btn-clair btn-petit" data-a="mod">' + I('modifier') + 'Fiche</button>' +
      (ETAPES_ED.indexOf(t.etape) <= 1 ? '<button class="btn btn-clair btn-petit" data-a="avis">Donner un avis</button>' + (estAdmin() ? '<button class="btn btn-danger btn-petit" data-a="refus">Refuser</button><button class="btn btn-orange btn-petit" data-a="accepte">' + I('ok') + 'Accepter</button>' : '') : '') +
      (t.etape !== 'refusé' && ETAPES_ED.indexOf(t.etape) >= 2 ? '<button class="btn btn-clair btn-petit" data-a="contrat">' + (ct.type ? 'Contrat' : 'Établir le contrat') + '</button>' : '') +
      (ct.type && num(ct.avance) && !ct.avanceVersee && estAdmin() ? '<button class="btn btn-clair btn-petit" data-a="avance">Verser l\'avance</button>' : '') +
      (ct.type === 'auteur' && peut('comptoir') ? '<button class="btn btn-clair btn-petit" data-a="devis">Devis de prestation</button>' : '') +
      (t.etape === 'impression' || t.etape === 'diffusion' ? '<button class="btn btn-clair btn-petit" data-a="tirage">' + I('atelier') + 'Commander un tirage</button>' : '') +
      (suivante ? '<button class="btn btn-orange btn-petit" data-a="suite">' + esc(suivante) + ' ' + I('fleche') + '</button>' : '')) : '',
    ouvert: (el, fermer) => el.addEventListener('click', async ev => {
      const tr = ev.target.closest('[data-tirage]');
      if (tr) { const j = +tr.dataset.tirage, x = t.tirages[j]; if (await confirmer('Entrer ' + num(x.qte) + ' exemplaires dans le stock du magasin ?', 'Réceptionner')) { const ts = t.tirages.map((y, k) => k === j ? Object.assign({}, y, { recu: true, recuLe: new Date().toISOString() }) : y); const b = db.batch(); b.update(db.collection('titres').doc(t.id), { tirages: ts, ['stockLieux.' + MAGASIN]: FV.increment(num(x.qte)), updatedAt: now() }); b.set(db.collection('ventesLivres').doc(), { type: 'tirage', titreId: t.id, titreTitre: t.titre, qte: num(x.qte), lieu: MAGASIN, lieuNom: 'Magasin DG', date: TS.now(), par: S.profil.nom, createdAt: now() }); await ecrire(b.commit(), 'Stock mis à jour'); fermer(); setTimeout(() => ficheTitre(t.id), 250); } return; }
      const a = ev.target.closest('[data-a]'); if (!a) return; const act = a.dataset.a;
      if (act === 'mod') { fermer(); formTitre(t); }
      else if (act === 'avis') { fermer(); formAvis(t); }
      else if (act === 'accepte') { await ecrire(db.collection('titres').doc(t.id).update({ etape: 'accepté', decision: { le: new Date().toISOString(), par: S.profil.nom, accepte: true }, updatedAt: now() }), 'Manuscrit accepté'); fermer(); setTimeout(() => formContratEd(Object.assign({}, t, { etape: 'accepté' })), 250); }
      else if (act === 'refus') { if (await confirmer('Refuser le manuscrit « ' + t.titre + ' » ?', 'Refuser', true)) { await ecrire(db.collection('titres').doc(t.id).update({ etape: 'refusé', decision: { le: new Date().toISOString(), par: S.profil.nom, accepte: false }, updatedAt: now() }), 'Manuscrit refusé'); fermer(); } }
      else if (act === 'contrat') { fermer(); formContratEd(t); }
      else if (act === 'avance') { fermer(); verserAvance(t); }
      else if (act === 'devis') { fermer(); const au = auteur(t.auteurId) || {}; S.cpt = null; cptInit(); S.cpt.clientNom = t.auteurNom; S.cpt.clientTel = au.tel || ''; S.cpt.notes = 'Prestation d\'édition à compte d\'auteur : « ' + t.titre + ' »'; location.hash = '#/comptoir'; }
      else if (act === 'tirage') { fermer(); formTirage(t); }
      else if (act === 'suite') {
        if (suivante === 'impression' && !t.isbn && !await confirmer('L\'ISBN n\'est pas encore saisi. Passer quand même à l\'impression ?', 'Continuer')) return;
        if (suivante === 'diffusion' && !num(t.prixPublic)) { toast('Indiquez d\'abord le prix public dans la fiche.', true); return; }
        await ecrire(db.collection('titres').doc(t.id).update({ etape: suivante, historique: FV.arrayUnion({ etape: suivante, le: new Date().toISOString(), par: S.profil.nom }), updatedAt: now() }), 'Étape : ' + suivante);
        fermer(); setTimeout(() => { if (suivante === 'impression') formTirage(Object.assign({}, t, { etape: suivante })); else ficheTitre(t.id); }, 250);
      }
    })
  });
}

/* ----- Formulaires DG Éditions ----- */
function formTitre(t) {
  const nouveau = !t; t = t || { langue: 'fr', genre: 'Roman', etape: 'manuscrit reçu' };
  modal({
    titre: nouveau ? 'Nouveau manuscrit' : 'Fiche · ' + t.titre, large: true,
    corps: '<form id="f-titre"><datalist id="dl-aut">' + S.data.auteurs.map(a => '<option value="' + esc(a.nom) + '">').join('') + '</datalist>' +
      '<div class="ligne-champs">' + champ('Titre', input('titre', t.titre, 'required')) + champ('Auteur (nouveau ou existant)', input('auteurNom', t.auteurNom, 'list="dl-aut" required')) + '</div>' +
      '<div class="ligne-champs">' + champ('Langue', select('langue', [{ v: 'fr', l: 'Français' }, { v: 'ar', l: 'Arabe (lecture de droite à gauche)' }], t.langue)) + champ('Genre', select('genre', GENRES, t.genre)) + '</div>' +
      '<div class="ligne-champs">' + champ('Nombre de pages', input('pages', t.pages, 'inputmode="numeric"')) + champ('Format', select('format', [''].concat(FORMATS_LIVRE).map(x => ({ v: x, l: x || '— à définir —' })), t.format || '')) + '</div>' +
      champ('Lien Google Drive (manuscrit, fichiers)', input('lienDrive', t.lienDrive, 'type="url" placeholder="https://drive.google.com/…"')) +
      (!nouveau ? '<div class="ligne-champs">' + champ('ISBN', input('isbn', t.isbn, 'placeholder="978-…"')) + champ('N° de dépôt légal', input('depotLegal', t.depotLegal)) + '</div>' +
        '<div class="ligne-champs">' + champ('Prix public (F)', input('prixPublic', t.prixPublic, 'inputmode="numeric"')) + champ('Coût de revient par exemplaire (F)', input('coutRevient', t.coutRevient, 'inputmode="numeric" placeholder="voir le calculateur"')) + '</div>' : '') +
      champ('Notes', '<textarea name="notes">' + esc(t.notes || '') + '</textarea>') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-titre">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#b-titre', el).onclick = async () => {
        const f = $('#f-titre', el), d = { titre: v(f, 'titre'), auteurNom: v(f, 'auteurNom'), langue: v(f, 'langue'), genre: v(f, 'genre'), pages: num(v(f, 'pages')), format: v(f, 'format'), lienDrive: v(f, 'lienDrive'), notes: v(f, 'notes'), updatedAt: now() };
        if (!nouveau) Object.assign(d, { isbn: v(f, 'isbn'), depotLegal: v(f, 'depotLegal'), prixPublic: num(v(f, 'prixPublic')), coutRevient: num(v(f, 'coutRevient')) });
        if (!d.titre || !d.auteurNom) return toast('Titre et auteur obligatoires.', true);
        if (d.lienDrive && !/^https?:\/\//.test(d.lienDrive)) return toast('Le lien doit commencer par https://', true);
        let a = S.data.auteurs.find(x => norm(x.nom) === norm(d.auteurNom));
        const b = db.batch();
        if (!a) { const r = db.collection('auteurs').doc(); a = { id: r.id }; b.set(r, { nom: d.auteurNom, createdAt: now() }); }
        d.auteurId = a.id;
        if (!nouveau && num(t.prixPublic) !== num(d.prixPublic) && num(t.prixPublic)) journaliser('prix', 'Livre « ' + d.titre + ' » : prix public ' + fcfa(t.prixPublic) + ' → ' + fcfa(d.prixPublic));
        const ref = nouveau ? db.collection('titres').doc() : db.collection('titres').doc(t.id);
        if (nouveau) b.set(ref, Object.assign(d, { etape: 'manuscrit reçu', avis: [], stockLieux: {}, lieux: {}, tirages: [], historique: [{ etape: 'manuscrit reçu', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom }));
        else b.update(ref, d);
        await ecrire(b.commit(), nouveau ? 'Manuscrit enregistré' : 'Fiche enregistrée'); fermer(); setTimeout(() => ficheTitre(ref.id), 300);
      };
    }
  });
}
function formAvis(t) {
  modal({
    titre: 'Avis sur « ' + t.titre + ' »',
    corps: '<form id="f-avis"><p class="lbl">Note</p><div class="seg" style="margin-bottom:14px">' + [1, 2, 3, 4, 5].map(n => '<label><input type="radio" name="note" value="' + n + '"' + (n === 3 ? ' checked' : '') + '><span>' + n + ' ★</span></label>').join('') + '</div>' +
      champ('Recommandation', select('reco', [{ v: 'accepter', l: 'Accepter' }, { v: 'à retravailler', l: 'À retravailler' }, { v: 'refuser', l: 'Refuser' }], 'accepter')) + champ('Avis motivé', '<textarea name="avis" required placeholder="Qualité du texte, public visé, potentiel commercial, corrections nécessaires…"></textarea>') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-avis">' + I('ok') + 'Enregistrer l\'avis</button>',
    ouvert: (el, fermer) => { $('#b-avis', el).onclick = async () => { const f = $('#f-avis', el), a = { par: S.profil.nom, note: num((f.querySelector('[name=note]:checked') || {}).value), reco: v(f, 'reco'), avis: v(f, 'avis'), le: new Date().toISOString() }; if (!a.avis) return toast('Rédigez l\'avis.', true);
      await ecrire(db.collection('titres').doc(t.id).update({ avis: FV.arrayUnion(a), etape: t.etape === 'manuscrit reçu' ? 'lecture du comité' : t.etape, updatedAt: now() }), 'Avis enregistré'); fermer(); setTimeout(() => ficheTitre(t.id), 250); }; }
  });
}
function formContratEd(t) {
  const ct = Object.assign({ type: 'editeur', droitsPct: 10, periode: 'trim' }, t.contrat || {});
  modal({
    titre: 'Contrat · ' + t.titre, large: true,
    corps: '<form id="f-cted"><p class="lbl">Type de contrat</p><div class="modes-c">' + Object.keys(TYPES_CT).map(k => '<label class="mode-c"><input type="radio" name="type" value="' + k + '"' + (ct.type === k ? ' checked' : '') + '><span><b>' + TYPES_CT[k].lib + '</b><small>' + TYPES_CT[k].aide + '</small></span></label>').join('') + '</div>' +
      '<div class="ligne-champs">' + champ('<span id="pct-lib">' + TYPES_CT[ct.type].pctLib + '</span>', input('droitsPct', ct.droitsPct, 'inputmode="decimal" required')) + champ('Relevés de droits', select('periode', [{ v: 'trim', l: 'Chaque trimestre' }, { v: 'sem', l: 'Chaque semestre' }, { v: 'an', l: 'Chaque année' }], ct.periode)) + '</div>' +
      '<div class="ligne-champs">' + champ('Avance sur droits (F)', input('avance', ct.avance || '', 'inputmode="numeric" placeholder="0"')) + champ('Prestation facturée à l\'auteur (compte d\'auteur, F)', input('prestation', ct.prestation || '', 'inputmode="numeric" placeholder="0"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Apporteur d\'affaires (facultatif)', input('apporteurNom', ct.apporteurNom)) + champ('Commission de l\'apporteur (% des ventes)', input('apporteurPct', ct.apporteurPct || '', 'inputmode="decimal" placeholder="0"')) + '</div>' +
      champ('Date de signature', input('signeLe', ct.signeLe || isoJour(new Date()), 'type="date"')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-cted">' + I('ok') + 'Enregistrer le contrat</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-cted', el);
      f.addEventListener('change', e => { if (e.target.name === 'type') { $('#pct-lib', el).textContent = TYPES_CT[e.target.value].pctLib; f.querySelector('[name=droitsPct]').value = TYPES_CT[e.target.value].defPct; } });
      $('#b-cted', el).onclick = async () => {
        const d = { type: (f.querySelector('[name=type]:checked') || {}).value, droitsPct: num(v(f, 'droitsPct')), periode: v(f, 'periode'), avance: num(v(f, 'avance')), prestation: num(v(f, 'prestation')), apporteurNom: v(f, 'apporteurNom'), apporteurPct: num(v(f, 'apporteurPct')), signeLe: v(f, 'signeLe'), avanceVersee: !!(t.contrat || {}).avanceVersee };
        if (d.droitsPct <= 0 || d.droitsPct > 100) return toast('Pourcentage entre 0 et 100.', true);
        await ecrire(db.collection('titres').doc(t.id).update({ contrat: d, etape: t.etape === 'accepté' ? 'correction' : t.etape, updatedAt: now() }), 'Contrat enregistré');
        journaliser('prix', 'Contrat d\'édition « ' + t.titre + ' » : ' + TYPES_CT[d.type].lib + ' · ' + fq(d.droitsPct) + ' %' + (d.avance ? ' · avance ' + fcfa(d.avance) : ''));
        fermer(); setTimeout(() => ficheTitre(t.id), 250);
      };
    }
  });
}
function verserAvance(t) {
  const ct = t.contrat;
  modal({ titre: 'Verser l\'avance · ' + t.auteurNom, corps: '<div class="info">Avance sur droits prévue au contrat : <b>' + fcfa(ct.avance) + '</b>. Elle sera déduite des prochains droits.</div><form id="f-av2">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-av2">' + I('ok') + 'Enregistrer le versement</button>',
    ouvert: (el, fermer) => { $('#b-av2', el).onclick = async () => { const b = db.batch(); b.update(db.collection('titres').doc(t.id), { 'contrat.avanceVersee': true, 'contrat.avanceLe': new Date().toISOString(), updatedAt: now() });
      b.set(db.collection('depenses').doc(), { libelle: 'Avance sur droits · ' + t.auteurNom + ' · « ' + t.titre + ' »', montant: num(ct.avance), categorie: 'Droits d\'auteur', mode: v($('#f-av2', el), 'mode'), pole: 'DG Éditions', date: TS.now(), par: S.profil.nom, createdAt: now() });
      await ecrire(b.commit(), 'Avance enregistrée'); journaliser('prix', 'Avance versée à ' + t.auteurNom + ' : ' + fcfa(ct.avance)); fermer(); }; } });
}
function formTirage(t) {
  const p = S.data.produits.find(x => /livre|brochure|manuel/i.test(x.nom) && aRecette(x));
  modal({ titre: 'Commander un tirage · ' + t.titre,
    corps: '<div class="info">Le tirage part à l\'atelier comme une commande interne du pôle DG Éditions. Une fois imprimé, réceptionnez-le depuis la fiche du titre pour l\'entrer en stock.</div><form id="f-tir">' +
      '<div class="ligne-champs">' + champ('Nombre d\'exemplaires', input('qte', '500', 'inputmode="numeric" required')) + champ('Coût interne par exemplaire (F)', input('cout', t.coutRevient || '', 'inputmode="numeric" placeholder="' + (p ? 'calculé' : '0') + '"')) + '</div>' +
      champ('Date souhaitée', input('date', '', 'type="date"')) + '</form><div id="tir-res"></div>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-tir">' + I('atelier') + 'Envoyer à l\'atelier</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-tir', el);
      const calc = () => { const q = num(v(f, 'qte')); let cu = num(v(f, 'cout'));
        if (!cu && p) { const r = calculer(p, Object.assign(cfgDefaut(p), { qte: q, pages: t.pages || cfgDefaut(p).pages }), null); cu = q ? r.cout / q : 0; }
        $('#tir-res', el).innerHTML = q ? '<div class="apercu"><div><span class="muet">Coût par exemplaire</span><b>' + fcfa(Math.round(cu)) + '</b></div><div><span class="muet">Coût du tirage</span><b>' + fcfa(Math.round(cu * q)) + '</b></div>' + (num(t.prixPublic) ? '<div><span class="muet">Marge sur prix public</span><b>' + (cu ? Math.round((t.prixPublic - cu) / t.prixPublic * 100) : 100) + ' %</b></div>' : '') + '</div>' : ''; return { q, cu }; };
      f.addEventListener('input', calc); calc();
      $('#b-tir', el).onclick = async () => {
        const r = calc(); if (!(r.q > 0)) return toast('Indiquez le nombre d\'exemplaires.', true);
        const numero = await prochainNumero('commande'), ref = db.collection('commandes').doc(), b = db.batch(), cout = Math.round(r.cu * r.q);
        b.set(ref, { numero, type: 'commande', statut: 'reçue', origine: 'edition', pole: 'DG Éditions', interne: true, clientId: '', clientNom: 'DG Éditions (interne)', clientTel: '', lignes: [{ designation: 'Tirage « ' + t.titre + ' » · ' + (t.format || '') + ' · ' + (num(t.pages) || '?') + ' p.', qte: r.q, pu: 0, montant: 0, cout }], remise: 0, total: 0, paye: 0,
          dateLivraison: v(f, 'date'), notes: 'Commande interne DG Éditions · ISBN ' + (t.isbn || 'à venir') + (estAr(t) ? ' · LIVRE EN ARABE : reliure à droite' : ''), technique: { format: t.format || '', impression: 'Livre', finitions: estAr(t) ? 'Reliure à droite (arabe)' : '' }, titreId: t.id,
          historique: [{ statut: 'reçue', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() });
        b.update(db.collection('titres').doc(t.id), { tirages: FV.arrayUnion({ qte: r.q, le: new Date().toISOString(), commandeId: ref.id, numero, cout, recu: false }), coutRevient: num(t.coutRevient) || Math.round(r.cu), updatedAt: now() });
        await ecrire(b.commit(), 'Tirage envoyé à l\'atelier (' + numero + ')'); fermer();
      };
    } });
}
function formAuteur(a) {
  const nouveau = !a; a = a || {};
  modal({ titre: nouveau ? 'Nouvel auteur' : a.nom, large: true,
    corps: '<form id="f-aut"><div class="ligne-champs">' + champ('Nom complet', input('nom', a.nom, 'required')) + champ('Téléphone / WhatsApp', input('tel', a.tel, 'type="tel"')) + '</div>' +
      '<div class="ligne-champs">' + champ('E-mail', input('email', a.email, 'type="email"')) + champ('Ville', input('ville', a.ville)) + '</div>' +
      champ('Biographie', '<textarea name="bio" placeholder="Parcours, ouvrages, distinctions…">' + esc(a.bio || '') + '</textarea>') +
      '<div class="ligne-champs">' + champ('Photo (lien)', input('photo', a.photo, 'type="url" placeholder="https://…"')) + champ('Réseaux sociaux', input('reseaux', a.reseaux, 'placeholder="Facebook, TikTok, YouTube…"')) + '</div></form>' +
      (!nouveau ? '<h3 class="h3">Titres</h3>' + (S.data.titres.filter(t => t.auteurId === a.id).map(t => '<div class="ligne-liste" data-titre="' + t.id + '"><b>' + titreAffiche(t) + '</b>' + badgeEtape(t.etape) + '</div>').join('') || '<p class="muet">Aucun titre.</p>') : ''),
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-aut">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      el.addEventListener('click', e => { const r = e.target.closest('[data-titre]'); if (r) { fermer(); ficheTitre(r.dataset.titre); } });
      $('#b-aut', el).onclick = async () => {
        const f = $('#f-aut', el), d = {}; ['nom', 'tel', 'email', 'ville', 'bio', 'photo', 'reseaux'].forEach(k => d[k] = v(f, k)); d.updatedAt = now();
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        const b = db.batch();
        /* l'auteur est aussi un client (devis de prestation, achats d'exemplaires) */
        let cli = S.data.clients.find(c => norm(c.nom) === norm(d.nom));
        if (!cli) { const r = db.collection('clients').doc(); cli = { id: r.id }; b.set(r, { nom: d.nom, tel: d.tel, whatsapp: d.tel, email: d.email, type: 'auteur', entreprise: '', adresse: d.ville, remisePct: 0, createdAt: now() }); }
        d.clientId = cli.id;
        if (nouveau) b.set(db.collection('auteurs').doc(), Object.assign(d, { createdAt: now() })); else b.update(db.collection('auteurs').doc(a.id), d);
        if (!nouveau && a.nom !== d.nom) S.data.titres.filter(t => t.auteurId === a.id).forEach(t => b.update(db.collection('titres').doc(t.id), { auteurNom: d.nom }));
        await ecrire(b.commit(), 'Auteur enregistré'); fermer();
      };
    } });
}
function formVente() {
  const ts = S.data.titres.filter(t => stockTotal(t) > 0);
  if (!ts.length) return toast('Aucun titre en stock. Réceptionnez d\'abord un tirage.', true);
  const promos = S.data.promotions.filter(e => !e.date || new Date(e.date + 'T00:00') >= new Date(Date.now() - 60 * 864e5));
  modal({ titre: 'Nouvelle vente de livres', large: true,
    corps: '<form id="f-vl">' + champ('Titre', '<select name="titreId">' + ts.map(t => '<option value="' + t.id + '">' + esc(t.titre) + ' · ' + stockTotal(t) + ' ex.</option>').join('') + '</select>') +
      '<div class="ligne-champs">' + champ('Canal', select('canal', Object.keys(CANAUX).map(k => ({ v: k, l: CANAUX[k] })), 'boutique')) + champ('Vendu depuis', '<select name="lieu"></select>') + '</div>' +
      '<div class="ligne-champs">' + champ('Quantité', input('qte', '1', 'inputmode="numeric" required')) + champ('Prix unitaire (F)', input('prix', '', 'inputmode="numeric" required')) + '</div>' +
      '<div class="ligne-champs">' + champ('Commission du dépositaire (%)', input('commPct', '', 'inputmode="decimal" placeholder="0"')) + champ('Acheteur (facultatif)', input('acheteur', '', 'placeholder="Nom ou école"')) + '</div>' +
      (promos.length ? champ('Événement de promotion (facultatif)', select('promoId', [{ v: '', l: '—' }].concat(promos.map(e => ({ v: e.id, l: e.nom }))), '')) : '') +
      '<div class="ligne-champs">' + champ('Paiement', select('enc', [{ v: '1', l: 'Encaissé maintenant' }, { v: '0', l: 'À encaisser plus tard (créance)' }], '1')) + champ('Mode', select('mode', MODES, 'Espèces')) + '</div></form><div id="vl-res"></div>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-vl">' + I('ok') + 'Enregistrer la vente</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-vl', el), sel = n => f.querySelector('[name=' + n + ']');
      const majLieux = () => { const t = titre(sel('titreId').value), dep = sel('canal').value === 'depot';
        const ks = Object.keys(t.stockLieux || {}).filter(k => num(t.stockLieux[k]) > 0 && (dep ? k !== MAGASIN : k === MAGASIN));
        sel('lieu').innerHTML = ks.length ? ks.map(k => '<option value="' + k + '">' + esc(nomLieu(t, k)) + ' (' + num(t.stockLieux[k]) + ' ex.)</option>').join('') : '<option value="">' + (dep ? 'Aucun dépôt pour ce titre' : 'Magasin vide') + '</option>';
        if (!sel('prix').value || sel('prix').dataset.auto) { sel('prix').value = num(t.prixPublic) || ''; sel('prix').dataset.auto = '1'; }
        sel('commPct').closest('.champ').style.opacity = dep ? 1 : .45; if (dep && !sel('commPct').value) sel('commPct').value = (t.commissions || {})[sel('lieu').value] || 30;
        if (!dep) sel('commPct').value = ''; calc(); };
      const calc = () => { const t = titre(sel('titreId').value), q = num(v(f, 'qte')), px = num(v(f, 'prix')), m = q * px, cp = sel('canal').value === 'depot' ? num(v(f, 'commPct')) : 0, com = Math.round(m * cp / 100), ap = t.contrat && num(t.contrat.apporteurPct) ? Math.round(m * t.contrat.apporteurPct / 100) : 0;
        $('#vl-res', el).innerHTML = q && px ? '<div class="apercu"><div><span class="muet">Montant de la vente</span><b>' + fcfa(m) + '</b></div>' + (com ? '<div><span class="muet">Commission dépositaire</span><b>' + fcfa(com) + '</b></div>' : '') + '<div><span class="muet">Revenant à DG</span><b>' + fcfa(m - com) + '</b></div></div>' + (ap ? '<p class="muet" style="margin:8px 0 0">Commission de l\'apporteur ' + esc(t.contrat.apporteurNom) + ' : ' + fcfa(ap) + '.</p>' : '') : '';
        return { t, q, px, m, cp, com, ap }; };
      sel('titreId').onchange = () => { sel('prix').dataset.auto = '1'; sel('prix').value = ''; majLieux(); }; sel('canal').onchange = majLieux; sel('lieu').onchange = majLieux;
      sel('prix').oninput = () => { delete sel('prix').dataset.auto; }; f.addEventListener('input', calc); majLieux();
      $('#b-vl', el).onclick = async () => {
        const r = calc(), lieu = sel('lieu').value; if (!lieu) return toast('Aucun stock disponible à cet endroit.', true);
        if (!(r.q > 0) || !(r.px > 0)) return toast('Quantité et prix obligatoires.', true);
        if (r.q > stockLieu(r.t, lieu)) return toast('Stock insuffisant : ' + stockLieu(r.t, lieu) + ' ex. à cet endroit.', true);
        const canal = sel('canal').value, enc = v(f, 'enc') === '1', acheteur = v(f, 'acheteur'), net = r.m - r.com;
        const numero = await prochainNumero('commande'), rc = db.collection('commandes').doc(), b = db.batch(), lieuNom = nomLieu(r.t, lieu);
        const cliNom = acheteur || (canal === 'depot' ? lieuNom : CANAUX[canal]);
        const cli = S.data.clients.find(c => norm(c.nom) === norm(cliNom));
        b.set(db.collection('ventesLivres').doc(), { type: 'vente', titreId: r.t.id, titreTitre: r.t.titre, auteurId: r.t.auteurId || '', canal, lieu, lieuNom, qte: r.q, prixUnitaire: r.px, montant: r.m, commissionPct: r.cp, commission: r.com, apporteurNom: r.ap ? r.t.contrat.apporteurNom : '', commissionApporteur: r.ap, apporteurPaye: false, promoId: v(f, 'promoId') || '', acheteur, commandeId: rc.id, date: TS.now(), par: S.profil.nom, createdAt: now() });
        b.update(db.collection('titres').doc(r.t.id), Object.assign({ ['stockLieux.' + lieu]: FV.increment(-r.q), updatedAt: now() }, canal === 'depot' ? { ['commissions.' + lieu]: r.cp } : {}));
        b.set(rc, { numero, type: 'commande', statut: 'livrée', origine: 'livre', pole: 'DG Éditions', clientId: cli ? cli.id : '', clientNom: cliNom, clientTel: cli ? cli.tel || '' : '', lignes: [{ designation: '« ' + r.t.titre + ' » (livre)' + (r.com ? ' · net de commission ' + fq(r.cp) + ' %' : ''), qte: r.q, pu: Math.round(net / r.q * 100) / 100, montant: net }], remise: 0, total: net, paye: enc ? net : 0, dateLivraison: isoJour(new Date()), notes: canal === 'depot' ? 'Vente déclarée par le dépositaire ' + lieuNom : '', historique: [{ statut: 'livrée', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() });
        if (enc && net > 0) b.set(db.collection('paiements').doc(), { commandeId: rc.id, numero, clientNom: cliNom, montant: net, mode: v(f, 'mode'), note: 'Vente de livres', date: TS.now(), par: S.profil.nom, createdAt: now() });
        await ecrire(b.commit(), 'Vente enregistrée · ' + numero); fermer();
      };
    } });
}
function formDepot(retour) {
  const ts = S.data.titres.filter(t => retour ? stockTotal(t) - stockLieu(t, MAGASIN) > 0 : stockLieu(t, MAGASIN) > 0);
  if (!ts.length) return toast(retour ? 'Aucun exemplaire en dépôt.' : 'Le magasin est vide pour tous les titres.', true);
  const lieuxConnus = Array.from(new Set(S.data.titres.reduce((l, t) => l.concat(Object.values(t.lieux || {})), [])));
  modal({ titre: retour ? 'Retour d\'un dépositaire' : 'Placer des exemplaires en dépôt-vente',
    corps: '<form id="f-dep2"><datalist id="dl-lieux">' + lieuxConnus.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' + champ('Titre', '<select name="titreId">' + ts.map(t => '<option value="' + t.id + '">' + esc(t.titre) + '</option>').join('') + '</select>') +
      (retour ? champ('Dépositaire', '<select name="lieu"></select>') : champ('Dépositaire (librairie, point de vente)', input('lieuNom', '', 'list="dl-lieux" required placeholder="Ex. : Librairie de France, Plateau"'))) +
      '<div class="ligne-champs">' + champ('Quantité', input('qte', '', 'inputmode="numeric" required')) + (retour ? '' : champ('Commission du dépositaire (%)', input('commPct', '30', 'inputmode="decimal"'))) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-dep2">' + I('ok') + (retour ? 'Enregistrer le retour' : 'Enregistrer le dépôt') + '</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-dep2', el), st = f.querySelector('[name=titreId]');
      const maj = () => { const t = titre(st.value), l = f.querySelector('[name=lieu]'); if (l) l.innerHTML = Object.keys(t.stockLieux || {}).filter(k => k !== MAGASIN && num(t.stockLieux[k]) > 0).map(k => '<option value="' + k + '">' + esc(nomLieu(t, k)) + ' (' + num(t.stockLieux[k]) + ' ex.)</option>').join(''); };
      st.onchange = maj; maj();
      $('#b-dep2', el).onclick = async () => {
        const t = titre(st.value), q = num(v(f, 'qte')); if (!(q > 0)) return toast('Indiquez la quantité.', true);
        const lieu = retour ? v(f, 'lieu') : cleLieu(v(f, 'lieuNom')), lieuNom = retour ? nomLieu(t, lieu) : v(f, 'lieuNom');
        if (!lieuNom) return toast('Indiquez le dépositaire.', true);
        const src = retour ? lieu : MAGASIN, dst = retour ? MAGASIN : lieu;
        if (q > stockLieu(t, src)) return toast('Stock insuffisant : ' + stockLieu(t, src) + ' ex.', true);
        const b = db.batch(), maj_ = { ['stockLieux.' + src]: FV.increment(-q), ['stockLieux.' + dst]: FV.increment(q), updatedAt: now() };
        if (!retour) { maj_['lieux.' + lieu] = lieuNom; maj_['commissions.' + lieu] = num(v(f, 'commPct')); }
        b.update(db.collection('titres').doc(t.id), maj_);
        b.set(db.collection('ventesLivres').doc(), { type: retour ? 'retour' : 'depot', titreId: t.id, titreTitre: t.titre, lieu, lieuNom, qte: q, date: TS.now(), par: S.profil.nom, createdAt: now() });
        await ecrire(b.commit(), retour ? 'Retour enregistré' : 'Dépôt enregistré'); fermer();
        if (!retour && await confirmer('Imprimer le bon de dépôt à faire signer par ' + lieuNom + ' ?', 'Imprimer')) bonDepot(t, lieuNom, q, num(v(f, 'commPct')));
      };
    } });
}
function bonDepot(t, lieuNom, q, pct) {
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() + '<div class="doc-titre"><div><h1>BON DE DÉPÔT-VENTE</h1><div>Date : ' + dfmt(new Date()) + '</div></div><div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">DÉPOSITAIRE</div><b>' + esc(lieuNom) + '</b></div></div>' +
    '<table><thead><tr><th>Titre</th><th>ISBN</th><th class="num">Prix public</th><th class="num">Quantité</th></tr></thead><tbody><tr><td>' + esc(t.titre) + '<div style="font-size:9pt;color:#666">' + esc(t.auteurNom || '') + '</div></td><td>' + esc(t.isbn || '—') + '</td><td class="num">' + fcfa(t.prixPublic) + '</td><td class="num"><b>' + q + '</b></td></tr></tbody></table>' +
    '<p style="line-height:1.6">Les exemplaires restent la propriété de ' + esc(ent().nom) + ' jusqu\'à leur vente. Le dépositaire retient une commission de <b>' + fq(pct) + ' %</b> du prix public sur chaque exemplaire vendu, déclare ses ventes et règle le solde chaque mois. Les invendus sont restitués sur demande.</p>' +
    '<div class="doc-sign"><div>Le dépositaire<br><br>Signature et cachet</div><div>Pour ' + esc(ent().nom) + '<br>' + esc(S.profil.nom) + '</div></div></div>';
  setTimeout(() => window.print(), 150);
}
function formPromo(e) {
  const nouveau = !e; e = e || { type: 'Dédicace', titres: [] };
  modal({ titre: nouveau ? 'Nouvel événement de promotion' : e.nom,
    corps: '<form id="f-pr">' + champ('Nom de l\'événement', input('nom', e.nom, 'required placeholder="Ex. : Dédicace au SILA 2027"')) +
      '<div class="ligne-champs">' + champ('Type', select('type', ['Dédicace', 'Salon du livre', 'Lancement', 'Médias', 'Autre'], e.type)) + champ('Date', input('date', e.date, 'type="date"')) + '</div>' + champ('Lieu', input('lieu', e.lieu)) +
      '<p class="lbl">Titres concernés</p><div class="checks">' + S.data.titres.filter(t => t.etape !== 'refusé').map(t => '<label class="check"><input type="checkbox" name="titre" value="' + t.id + '"' + ((e.titres || []).indexOf(t.id) >= 0 ? ' checked' : '') + '>' + esc(t.titre) + '</label>').join('') + '</div>' +
      '<div class="ligne-champs">' + champ('Budget prévu (F)', input('budget', e.budget || '', 'inputmode="numeric"')) + champ('Dépenses réelles (F)', input('depense', e.depense || '', 'inputmode="numeric"')) + '</div>' + champ('Résultats, contacts, remarques', '<textarea name="notes">' + esc(e.notes || '') + '</textarea>') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-pr">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-pr', el).onclick = async () => { const f = $('#f-pr', el), d = { nom: v(f, 'nom'), type: v(f, 'type'), date: v(f, 'date'), lieu: v(f, 'lieu'), titres: $$('[name=titre]:checked', f).map(c => c.value), budget: num(v(f, 'budget')), depense: num(v(f, 'depense')), notes: v(f, 'notes'), updatedAt: now() };
      if (!d.nom) return toast('Le nom est obligatoire.', true);
      await ecrire(nouveau ? db.collection('promotions').add(Object.assign(d, { createdAt: now() })) : db.collection('promotions').doc(e.id).update(d), 'Événement enregistré'); fermer(); }; } });
}

/* ----- Droits d'auteur : relevé imprimable et règlement tracé ----- */
function releveDroits(x, p) {
  const e = ent(), au = auteur(x.t.auteurId) || {}, parCanal = {};
  x.vs.forEach(v_ => { const k = CANAUX[v_.canal] + (v_.canal === 'depot' ? ' · ' + v_.lieuNom : ''); parCanal[k] = parCanal[k] || { q: 0, m: 0, n: 0 }; parCanal[k].q += num(v_.qte); parCanal[k].m += num(v_.montant); parCanal[k].n += num(v_.montant) - num(v_.commission) - num(v_.commissionApporteur); });
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() + '<div class="doc-titre"><div><h1>RELEVÉ DE DROITS D\'AUTEUR</h1><div>Période : du ' + dfmt(p.du) + ' au ' + dfmt(new Date(p.au - 864e5)) + '</div><div>Établi le ' + dfmt(new Date()) + '</div></div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:240px"><div style="font-size:9pt;color:#666">AUTEUR</div><b>' + esc(x.t.auteurNom || '') + '</b>' + (au.tel ? '<br>' + esc(au.tel) : '') + '</div></div>' +
    '<p><b>' + esc(x.t.titre) + '</b>' + (x.t.isbn ? ' · ISBN ' + esc(x.t.isbn) : '') + '<br>Contrat ' + esc(x.T.lib.toLowerCase()) + ' · ' + esc(x.T.pctLib.toLowerCase()) + ' : <b>' + fq(x.pct) + ' %</b>' + (x.ct.type === 'editeur' ? ' · prix public ' + fcfa(x.t.prixPublic) : '') + '</p>' +
    '<table><thead><tr><th>Canal de vente</th><th class="num">Exemplaires</th><th class="num">Ventes</th><th class="num">Recettes nettes</th></tr></thead><tbody>' + (Object.keys(parCanal).length ? Object.entries(parCanal).map(([k, y]) => '<tr><td>' + esc(k) + '</td><td class="num">' + y.q + '</td><td class="num">' + fcfa(y.m) + '</td><td class="num">' + fcfa(y.n) + '</td></tr>').join('') : '<tr><td colspan="4">Aucune vente sur la période.</td></tr>') + '</tbody></table>' +
    '<div class="tot"><div><span>Base de calcul</span><span>' + fcfa(x.base) + '</span></div><div><span>Droits (' + fq(x.pct) + ' %)</span><span>' + fcfa(x.brut) + '</span></div>' + (x.imputee ? '<div><span>Avance déduite</span><span>−' + fcfa(x.imputee) + '</span></div>' : '') + '<div class="g"><span>NET À VERSER</span><span>' + fcfa(x.net) + '</span></div>' +
    (num(x.ct.avance) ? '<div><span>Avance restant à récupérer après ce relevé</span><span>' + fcfa(Math.max(0, x.avanceRest - x.imputee)) + '</span></div>' : '') + '</div>' +
    (x.deja ? '<p style="margin-top:14px">Réglé le ' + dfmt(toDate(x.deja.createdAt)) + ' (' + esc(x.deja.mode || '') + ').</p>' : '') +
    '<div class="doc-sign"><div>L\'auteur<br><br>Bon pour accord</div><div>Pour ' + esc(e.nom) + '<br>' + esc(S.profil.nom) + '</div></div><div class="doc-pied">' + esc(e.pied) + '</div></div>';
  setTimeout(() => window.print(), 150);
}
function formPayerDroits(x, p) {
  modal({ titre: 'Régler les droits · ' + x.t.auteurNom,
    corps: '<div class="info">« ' + esc(x.t.titre) + ' » · ' + esc(p.lib) + '<br>Droits ' + fcfa(x.brut) + (x.imputee ? ' − avance ' + fcfa(x.imputee) : '') + ' = <b>' + fcfa(x.net) + '</b> à verser.</div><form id="f-dr">' + (x.net > 0 ? champ('Mode de paiement', select('mode', MODES, 'Espèces')) : '<p class="muet">Rien à verser : les droits de la période remboursent l\'avance.</p>') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-dr">' + I('ok') + 'Enregistrer le règlement</button>',
    ouvert: (el, fermer) => { $('#b-dr', el).onclick = async () => {
      const mode = x.net > 0 ? v($('#f-dr', el), 'mode') : '', b = db.batch(), cle = isoJour(p.du) + '_' + isoJour(p.au);
      b.set(db.collection('droitsLivres').doc(x.t.id + '_' + cle), { titreId: x.t.id, titreTitre: x.t.titre, auteurId: x.t.auteurId || '', auteurNom: x.t.auteurNom, periodeCle: cle, periodeLib: p.lib, exemplaires: x.qte, base: x.base, pct: x.pct, brut: x.brut, avanceImputee: x.imputee, net: x.net, mode, par: S.profil.nom, createdAt: now() });
      if (x.net > 0) b.set(db.collection('depenses').doc(), { libelle: 'Droits d\'auteur · ' + x.t.auteurNom + ' · « ' + x.t.titre + ' » · ' + p.lib, montant: x.net, categorie: 'Droits d\'auteur', mode, pole: 'DG Éditions', date: TS.now(), par: S.profil.nom, createdAt: now() });
      await ecrire(b.commit(), 'Règlement enregistré'); journaliser('prix', 'Droits réglés à ' + x.t.auteurNom + ' (' + p.lib + ') : ' + fcfa(x.net)); fermer();
      if (await confirmer('Imprimer le relevé réglé pour l\'auteur ?', 'Imprimer')) releveDroits(Object.assign({}, x, { deja: { createdAt: new Date(), mode } }), p);
    }; } });
}

/* ============ LOT 5 · Cellule scientifique, Éducation et formation, projet d'école ============ */
const ETAPES_PRJ = ['conception', 'rédaction', 'relecture scientifique', 'mise en page', 'validation', 'terminé'];
const TYPES_PRJ = ['Manuel', 'Cahier d\'activités', 'Fiches pédagogiques', 'Guide pédagogique', 'Évaluations', 'Autre'];
const ROLES_PRJ = ['Coordinateur', 'Auteur', 'Relecteur scientifique', 'Illustrateur', 'Traducteur', 'Maquettiste'];
const TYPES_STG = ['Affecté de l\'État', 'Volontaire', 'Stage académique'];
const CRITERES_STG = ['Assiduité et ponctualité', 'Qualité du travail', 'Esprit d\'initiative', 'Comportement et intégration', 'Progrès réalisés'];
const POLE_EDU = 'Éducation et formation', POLE_CS = 'Cellule scientifique';
const sommeDep = l => (l || []).reduce((s, x) => s + num(x.montant), 0);
const ecrireModule = id => !estAssocie() || niveauPage(id) === 'ecrire';

/* Facture d'un service du groupe (formation, conseil, sponsoring) : commande numérotée + facture, sans production */
async function facturerService(o) {
  const numCmd = await prochainNumero('commande'), numFac = await prochainNumero('facture'), rc = db.collection('commandes').doc(), rf = db.collection('factures').doc(), b = db.batch();
  const cli = o.clientId ? client(o.clientId) : S.data.clients.find(c => norm(c.nom) === norm(o.clientNom || ''));
  const lignes = [{ designation: o.designation, qte: num(o.qte) || 1, pu: Math.round(num(o.montant) / (num(o.qte) || 1)), montant: num(o.montant) }];
  const c = { numero: numCmd, type: 'commande', statut: 'livrée', origine: o.origine, pole: o.pole, clientId: cli ? cli.id : '', clientNom: cli ? cli.nom : o.clientNom, clientTel: cli ? cli.tel || '' : (o.clientTel || ''), lignes, remise: 0, total: num(o.montant), paye: o.encaisse ? num(o.montant) : 0,
    dateLivraison: isoJour(new Date()), notes: o.notes || '', factureId: rf.id, factureNumero: numFac, historique: [{ statut: 'livrée', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() };
  b.set(rc, c);
  b.set(rf, { type: 'facture', numero: numFac, commandeId: rc.id, commandeNumero: numCmd, clientId: c.clientId, clientNom: c.clientNom, clientTel: c.clientTel, lignes, remise: 0, total: c.total, pole: o.pole, technique: {}, notes: '', date: TS.now(), par: S.profil.nom, createdAt: now() });
  if (o.encaisse && num(o.montant) > 0) b.set(db.collection('paiements').doc(), { commandeId: rc.id, numero: numCmd, clientNom: c.clientNom, montant: num(o.montant), mode: o.mode || 'Espèces', note: o.designation, date: TS.now(), par: S.profil.nom, createdAt: now() });
  if (o.extra) o.extra(b, rc.id, numFac);
  await b.commit();
  journaliser('facture', 'Facture ' + numFac + ' · ' + c.clientNom + ' · ' + o.designation + ' · ' + fcfa(o.montant));
  return Object.assign({ id: rc.id }, c);
}

/* ============ Cellule scientifique ============ */
PAGES.cellule = function () {
  const f = S.f.csF || 'encours', l = S.data.projets.filter(p => f === 'tous' || (f === 'encours' ? p.etape !== 'terminé' : p.etape === 'terminé')).sort((a, b) => String(a.echeance || '9999').localeCompare(String(b.echeance || '9999')));
  const auj = isoJour(new Date()), enRetard = S.data.projets.filter(p => p.etape !== 'terminé' && p.echeance && p.echeance < auj).length;
  const taches = S.data.projets.filter(p => p.etape !== 'terminé').reduce((s, p) => s + (p.equipe || []).filter(m => !m.fait && m.echeance && m.echeance < auj).length, 0);
  return entete('Cellule scientifique', 'Manuels, cahiers, fiches et guides pédagogiques, en français et en arabe', ecrireModule('cellule') ? btn('Nouveau projet', 'cs-nouveau', 'btn-orange', 'plus') : '') +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Projets en cours', S.data.projets.filter(p => p.etape !== 'terminé').length, S.data.projets.filter(p => p.etape === 'terminé').length + ' terminé(s)', 'livre', ['#E8F0FC', '#164f96']) +
    stat('En retard', enRetard, 'échéance de projet dépassée', 'alerte', ['#FDECEC', '#a11f1f']) + stat('Tâches en retard', taches, 'membres d\'équipe', 'horloge', ['#FFF4E0', '#8a4f00']) +
    stat('Budget engagé', fcfa(S.data.projets.reduce((s, p) => s + sommeDep(p.depenses), 0)), 'sur ' + fcfa(S.data.projets.reduce((s, p) => s + num(p.budget), 0)) + ' prévus', 'argent', ['#E5F5EC', '#176b3b']) + '</div>' +
    '<div class="barre-outils"><div class="puces">' + [['encours', 'En cours'], ['termines', 'Terminés'], ['tous', 'Tous']].map(([k, x]) => '<button class="puce' + (f === k ? ' actif' : '') + '" data-act="cs-f" data-k="' + k + '">' + x + '</button>').join('') + '</div></div>' +
    (l.length ? '<div class="grille g3">' + l.map(p => { const i = ETAPES_PRJ.indexOf(p.etape), dep = sommeDep(p.depenses), retard = p.etape !== 'terminé' && p.echeance && p.echeance < auj;
      return '<div class="carte carte-pad clic livre-carte" data-act="cs-voir" data-id="' + p.id + '"><div style="display:flex;justify-content:space-between;gap:10px"><div style="min-width:0"><div class="fort">' + esc(p.titre) + '</div><div class="muet">' + esc(p.type) + ' · ' + esc(p.commanditaire === 'Interne' ? 'Interne' : p.commanditaireNom || p.commanditaire) + '</div></div><div>' + (p.langues || []).map(x => badge(x === 'ar' ? 'AR' : 'FR', x === 'ar' ? 'b-violet' : 'b-gris')).join(' ') + '</div></div>' +
        '<div style="margin:10px 0 8px">' + badge(p.etape, p.etape === 'terminé' ? 'b-vert' : 'b-orange') + (retard ? ' ' + badge('En retard', 'b-rouge') : '') + (p.echeance ? ' <span class="muet">échéance ' + dfmt(new Date(p.echeance + 'T00:00')) + '</span>' : '') + '</div>' +
        '<div class="progression"><i style="width:' + Math.round((i + 1) / ETAPES_PRJ.length * 100) + '%"></i></div>' +
        '<p class="muet" style="margin:10px 0 0">' + (p.equipe || []).length + ' membre(s) · budget ' + fcfa(dep) + ' / ' + fcfa(p.budget) + (num(p.budget) && dep > num(p.budget) ? ' · <b style="color:var(--rouge)">dépassé</b>' : '') + '</p></div>'; }).join('') + '</div>'
      : '<div class="carte">' + vide('livre', 'Aucun projet', 'Créez un projet pédagogique : équipe, étapes, budget et fichiers au même endroit.', ecrireModule('cellule') ? btn('Nouveau projet', 'cs-nouveau', 'btn-orange', 'plus') : '') + '</div>');
};
function ficheProjet(id) {
  const p = S.data.projets.find(x => x.id === id); if (!p) return;
  const i = ETAPES_PRJ.indexOf(p.etape), suivante = i < ETAPES_PRJ.length - 2 ? ETAPES_PRJ[i + 1] : '', ecrit = ecrireModule('cellule'), auj = isoJour(new Date()), dep = sommeDep(p.depenses);
  modal({ titre: p.titre, large: true,
    corps: '<div class="chaine">' + ETAPES_PRJ.map((e, j) => '<span class="' + (j < i ? 'fait' : j === i ? 'actuel' : '') + '">' + esc(e) + '</span>').join('') + '</div>' +
      '<div class="detail-grille"><div><span>Type</span>' + esc(p.type) + '</div><div><span>Commanditaire</span>' + esc(p.commanditaire) + (p.commanditaireNom ? ' · ' + esc(p.commanditaireNom) : '') + '</div><div><span>Langues</span>' + (p.langues || []).map(x => x === 'ar' ? 'arabe' : 'français').join(' et ') + '</div><div><span>Échéance</span>' + (p.echeance ? dfmt(new Date(p.echeance + 'T00:00')) : '—') + '</div>' +
      (p.lienDrive ? '<div><span>Fichiers</span><a href="' + esc(p.lienDrive) + '" target="_blank" rel="noopener">Dossier Google Drive</a></div>' : '') + (p.destination ? '<div><span>Envoyé vers</span>' + esc(p.destination) + '</div>' : '') + '</div>' +
      '<h3 class="h3">Équipe</h3>' + ((p.equipe || []).length ? p.equipe.map((m, j) => '<div class="ligne-liste" style="cursor:default"><label class="check" style="min-height:0"><input type="checkbox" data-fait="' + j + '"' + (m.fait ? ' checked' : '') + (ecrit ? '' : ' disabled') + '><span><b>' + esc(m.nom) + '</b> · ' + esc(m.role) + (m.tache ? '<div class="muet">' + esc(m.tache) + '</div>' : '') + '</span></label>' + (m.echeance ? badge(dfmt(new Date(m.echeance + 'T00:00')), m.fait ? 'b-vert' : m.echeance < auj ? 'b-rouge' : 'b-gris') : '') + '</div>').join('') : '<p class="muet">Aucun membre.</p>') +
      (ecrit ? '<form id="f-mbr" class="rl" style="flex-wrap:wrap;margin-top:8px"><input name="nom" placeholder="Nom" aria-label="Nom du membre" style="flex:1;min-width:120px"><select name="role" aria-label="Rôle">' + ROLES_PRJ.map(r => '<option>' + r + '</option>').join('') + '</select><input name="tache" placeholder="Tâche" aria-label="Tâche" style="flex:1;min-width:120px"><input name="ech" type="date" aria-label="Échéance" style="width:auto"><button class="btn btn-clair btn-petit" type="submit">' + I('plus') + 'Ajouter</button></form>' : '') +
      '<h3 class="h3">Budget</h3><div class="calc-m"><div><span class="muet">Prévu</span><b>' + fcfa(p.budget) + '</b></div><div><span class="muet">Dépensé</span><b style="' + (num(p.budget) && dep > num(p.budget) ? 'color:var(--rouge)' : '') + '">' + fcfa(dep) + '</b></div><div><span class="muet">Reste</span><b>' + fcfa(num(p.budget) - dep) + '</b></div></div>' +
      ((p.depenses || []).length ? (p.depenses || []).map(d => '<div class="ligne-liste" style="cursor:default"><span>' + esc(d.libelle) + ' <span class="muet">· ' + dfmt(new Date(d.le)) + '</span></span><span class="num">' + fcfa(d.montant) + '</span></div>').join('') : '') +
      (ecrit ? '<form id="f-dpj" class="rl" style="margin-top:8px;flex-wrap:wrap"><input name="libelle" placeholder="Dépense (ex. : honoraires relecture)" aria-label="Libellé" style="flex:1;min-width:160px"><input name="montant" inputmode="numeric" placeholder="Montant" aria-label="Montant" style="width:110px"><select name="mode" aria-label="Mode">' + MODES.map(m => '<option>' + m + '</option>').join('') + '</select><button class="btn btn-clair btn-petit" type="submit">' + I('plus') + 'Dépense</button></form><p class="muet" style="margin:6px 0 0">Chaque dépense est aussi enregistrée dans la caisse (pôle Cellule scientifique).</p>' : ''),
    pied: ecrit ? '<button class="btn btn-clair btn-petit" data-a="mod">' + I('modifier') + 'Modifier</button>' +
      (p.etape === 'validation' ? '<button class="btn btn-clair btn-petit" data-a="editions">' + I('livre') + 'Envoyer à DG Éditions</button><button class="btn btn-orange btn-petit" data-a="atelier">' + I('atelier') + 'Envoyer à l\'atelier</button>' : '') +
      (suivante ? '<button class="btn btn-orange btn-petit" data-a="suite">' + esc(suivante) + ' ' + I('fleche') + '</button>' : '') : '',
    ouvert: (el, fermer) => {
      const ref = db.collection('projets').doc(p.id), rouvrir = () => { fermer(); setTimeout(() => ficheProjet(p.id), 200); };
      $$('[data-fait]', el).forEach(cb => cb.onchange = async () => { const eq = p.equipe.map((m, j) => j === +cb.dataset.fait ? Object.assign({}, m, { fait: cb.checked }) : m); await ecrire(ref.update({ equipe: eq, updatedAt: now() })); p.equipe = eq; });
      const fm = $('#f-mbr', el); if (fm) fm.onsubmit = async e => { e.preventDefault(); const m = { nom: v(fm, 'nom'), role: v(fm, 'role'), tache: v(fm, 'tache'), echeance: v(fm, 'ech'), fait: false }; if (!m.nom) return toast('Indiquez le nom.', true); await ecrire(ref.update({ equipe: FV.arrayUnion(m), updatedAt: now() })); rouvrir(); };
      const fd = $('#f-dpj', el); if (fd) fd.onsubmit = async e => { e.preventDefault(); const d = { libelle: v(fd, 'libelle'), montant: num(v(fd, 'montant')), le: new Date().toISOString(), par: S.profil.nom }; if (!d.libelle || !d.montant) return toast('Libellé et montant obligatoires.', true);
        const b = db.batch(); b.update(ref, { depenses: FV.arrayUnion(d), updatedAt: now() }); b.set(db.collection('depenses').doc(), { libelle: 'Projet « ' + p.titre + ' » · ' + d.libelle, montant: d.montant, categorie: 'Autre', mode: v(fd, 'mode'), pole: POLE_CS, projetId: p.id, date: TS.now(), par: S.profil.nom, createdAt: now() });
        await ecrire(b.commit(), 'Dépense enregistrée'); rouvrir(); };
      el.addEventListener('click', async ev => { const a = ev.target.closest('[data-a]'); if (!a) return; const act = a.dataset.a;
        if (act === 'mod') { fermer(); formProjet(p); }
        else if (act === 'suite') { await ecrire(ref.update({ etape: suivante, historique: FV.arrayUnion({ etape: suivante, le: new Date().toISOString(), par: S.profil.nom }), updatedAt: now() }), 'Étape : ' + suivante); rouvrir(); }
        else if (act === 'editions') {
          if (!await confirmer('Créer le titre « ' + p.titre + ' » dans DG Éditions (étape correction) et clore le projet ?', 'Envoyer à DG Éditions')) return;
          const b = db.batch(), rt = db.collection('titres').doc(), coord = (p.equipe || []).find(m => /Coordinateur|Auteur/.test(m.role)) || {};
          b.set(rt, { titre: p.titre, auteurNom: coord.nom || 'Cellule scientifique DG', auteurId: '', langue: (p.langues || [])[0] === 'ar' ? 'ar' : 'fr', genre: /Manuel/.test(p.type) ? 'Manuel scolaire' : 'Parascolaire', pages: 0, format: '', lienDrive: p.lienDrive || '', notes: 'Issu du projet de la Cellule scientifique.', etape: 'correction', avis: [], stockLieux: {}, lieux: {}, tirages: [], projetId: p.id, historique: [{ etape: 'correction', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom, updatedAt: now() });
          b.update(ref, { etape: 'terminé', destination: 'DG Éditions', titreId: rt.id, updatedAt: now() });
          await ecrire(b.commit(), 'Titre créé dans DG Éditions'); fermer(); }
        else if (act === 'atelier') {
          await ecrire(ref.update({ etape: 'terminé', destination: 'Atelier (tirage)', updatedAt: now() }));
          fermer(); if (peut('comptoir')) { S.cpt = null; cptInit(); S.cpt.clientNom = p.commanditaire === 'Interne' ? 'DG Imprimerie (interne)' : (p.commanditaireNom || ''); S.cpt.notes = 'Tirage du projet « ' + p.titre + ' » (Cellule scientifique) · fichiers : ' + (p.lienDrive || '—'); location.hash = '#/comptoir'; } else toast('Projet clos : la commande de tirage se fait au comptoir.'); }
      });
    } });
}
function formProjet(p) {
  const nouveau = !p; p = p || { type: 'Manuel', commanditaire: 'Interne', langues: ['fr'], etape: 'conception' };
  modal({ titre: nouveau ? 'Nouveau projet pédagogique' : p.titre, large: true,
    corps: '<form id="f-prj">' + champ('Titre du projet', input('titre', p.titre, 'required placeholder="Ex. : Cahier d\'écriture CP1"')) +
      '<div class="ligne-champs">' + champ('Type', select('type', TYPES_PRJ, p.type)) + champ('Commanditaire', select('commanditaire', ['Interne', 'École', 'Institution'], p.commanditaire)) + '</div>' +
      '<datalist id="dl-cli-prj">' + S.data.clients.map(c => '<option value="' + esc(c.nom) + '">').join('') + '</datalist>' +
      '<div class="ligne-champs">' + champ('Nom du commanditaire (école, institution)', input('commanditaireNom', p.commanditaireNom, 'list="dl-cli-prj"')) + champ('Échéance', input('echeance', p.echeance, 'type="date"')) + '</div>' +
      '<p class="lbl">Versions</p><div class="checks"><label class="check"><input type="checkbox" name="lg" value="fr"' + ((p.langues || []).indexOf('fr') >= 0 ? ' checked' : '') + '>Français</label><label class="check"><input type="checkbox" name="lg" value="ar"' + ((p.langues || []).indexOf('ar') >= 0 ? ' checked' : '') + '>Arabe</label></div>' +
      '<div class="ligne-champs">' + champ('Budget prévu (F)', input('budget', p.budget || '', 'inputmode="numeric"')) + champ('Lien Google Drive', input('lienDrive', p.lienDrive, 'type="url" placeholder="https://drive.google.com/…"')) + '</div>' +
      champ('Notes', '<textarea name="notes">' + esc(p.notes || '') + '</textarea>') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-prj">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-prj', el).onclick = async () => { const f = $('#f-prj', el), d = { titre: v(f, 'titre'), type: v(f, 'type'), commanditaire: v(f, 'commanditaire'), commanditaireNom: v(f, 'commanditaireNom'), echeance: v(f, 'echeance'), langues: $$('[name=lg]:checked', f).map(c => c.value), budget: num(v(f, 'budget')), lienDrive: v(f, 'lienDrive'), notes: v(f, 'notes'), updatedAt: now() };
      if (!d.titre) return toast('Le titre est obligatoire.', true); if (!d.langues.length) return toast('Choisissez au moins une langue.', true);
      const ref = nouveau ? db.collection('projets').doc() : db.collection('projets').doc(p.id);
      await ecrire(nouveau ? ref.set(Object.assign(d, { etape: 'conception', equipe: [], depenses: [], historique: [{ etape: 'conception', le: new Date().toISOString(), par: S.profil.nom }], createdAt: now(), createdBy: S.profil.nom })) : ref.update(d), 'Projet enregistré'); fermer(); setTimeout(() => ficheProjet(ref.id), 250); }; } });
}

/* ============ Éducation et formation ============ */
const ONGLETS_EDU = [['stagiaires', 'Stagiaires'], ['presences', 'Présences du jour'], ['formations', 'Formations'], ['missions', 'Conseil aux écoles'], ['sponsoring', 'Sponsoring et partenariats']];
const stgActif = s => s.statut !== 'terminé' && (!s.fin || s.fin >= isoJour(new Date())) && (!s.debut || s.debut <= isoJour(new Date()));
PAGES.education = function () {
  const t = S.f.eduT || 'stagiaires', ecrit = ecrireModule('education');
  const actifs = S.data.stagiaires.filter(stgActif), auj = isoJour(new Date());
  const presAuj = actifs.filter(s => (s.presences || {})[auj] === 'P' || (s.presences || {})[auj] === 'R').length;
  const sponsorsAttendus = S.data.partenaires.reduce((s, p) => s + (p.echeances || []).filter(e => !e.recu).reduce((x, e) => x + num(e.montant), 0), 0);
  const actions = { stagiaires: btn('Nouveau stagiaire', 'edu-stg', 'btn-orange', 'plus'), presences: '', formations: btn('Nouvelle session', 'edu-form', 'btn-orange', 'plus'), missions: btn('Nouvelle mission', 'edu-mis', 'btn-orange', 'plus'), sponsoring: btn('Nouveau partenaire', 'edu-par', 'btn-orange', 'plus') };
  return entete('Éducation et formation', 'Stagiaires, formations, conseil aux écoles, sponsoring et partenariats', ecrit ? actions[t] : '') +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Stagiaires en cours', actifs.length, presAuj + ' présent(s) aujourd\'hui', 'equipe', ['#E8F0FC', '#164f96']) +
    stat('Formations', S.data.formations.length, S.data.formations.reduce((s, f) => s + (f.participants || []).length, 0) + ' participant(s) au total', 'ecole', ['#FFF4E0', '#8a4f00']) +
    stat('Missions de conseil', S.data.missions.filter(m => m.statut !== 'terminée').length, 'en cours', 'reglages', ['#E5F5EC', '#176b3b']) +
    stat('Sponsoring attendu', fcfa(sponsorsAttendus), S.data.partenaires.length + ' partenaire(s)', 'argent', ['#F0E9FB', '#5b2d9e']) + '</div>' +
    '<div class="puces onglets" style="margin-bottom:16px">' + ONGLETS_EDU.map(([k, l]) => '<button class="puce' + (t === k ? ' actif' : '') + '" data-act="edu-t" data-k="' + k + '">' + l + '</button>').join('') + '</div>' +
    ({ stagiaires: eduStagiaires, presences: eduPresences, formations: eduFormations, missions: eduMissions, sponsoring: eduSponsoring }[t] || eduStagiaires)();
};
function eduStagiaires() {
  const l = S.data.stagiaires.slice().sort((a, b) => (stgActif(b) ? 1 : 0) - (stgActif(a) ? 1 : 0) || a.nom.localeCompare(b.nom));
  return l.length ? '<div class="carte tableau-wrap"><table class="tab tab-pile"><thead><tr><th>Stagiaire</th><th>Type</th><th>Période</th><th>Pôle et tuteur</th><th class="num">Présence</th><th></th></tr></thead><tbody>' + l.map(s => { const p = Object.values(s.presences || {}), taux = p.length ? Math.round(p.filter(x => x !== 'A').length / p.length * 100) : null;
    return '<tr class="clic" data-act="edu-stg-voir" data-id="' + s.id + '"><td><b>' + esc(s.nom) + '</b><div class="muet">' + esc(s.ecole || '') + (s.filiere ? ' · ' + esc(s.filiere) : '') + '</div></td><td>' + badge(s.type, s.type === TYPES_STG[0] ? 'b-bleu' : 'b-gris') + '</td><td class="muet">' + (s.debut ? dfmt(new Date(s.debut + 'T00:00')) : '—') + ' → ' + (s.fin ? dfmt(new Date(s.fin + 'T00:00')) : '—') + '</td><td>' + esc(s.pole || '') + '<div class="muet">' + esc(s.tuteur || '') + '</div></td><td class="num">' + (taux == null ? '—' : taux + ' %') + '</td><td>' + (stgActif(s) ? badge('En stage', 'b-vert') : s.evaluation ? badge('Évalué', 'b-gris') : badge(s.statut === 'terminé' ? 'Terminé' : 'Hors période', 'b-gris')) + '</td></tr>'; }).join('') + '</tbody></table></div>'
    : '<div class="carte">' + vide('equipe', 'Aucun stagiaire', 'Enregistrez les stagiaires affectés par l\'État, volontaires ou académiques : présences, évaluation et attestation.', btn('Nouveau stagiaire', 'edu-stg', 'btn-orange', 'plus')) + '</div>';
}
function eduPresences() {
  const auj = isoJour(new Date()), l = S.data.stagiaires.filter(stgActif);
  if (!l.length) return '<div class="carte">' + vide('ok', 'Aucun stagiaire en période de stage', 'Les stagiaires dont le stage est en cours apparaissent ici chaque jour.') + '</div>';
  return '<div class="carte carte-pad"><h2>' + new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '</h2>' + l.map(s => { const x = (s.presences || {})[auj] || '';
    return '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(s.nom) + '</b><div class="muet">' + esc(s.pole || '') + '</div></div><div class="seg">' + [['P', 'Présent'], ['R', 'Retard'], ['A', 'Absent']].map(([k, lib]) => '<label><input type="radio" name="pr_' + s.id + '" data-pres="' + s.id + '" value="' + k + '"' + (x === k ? ' checked' : '') + '><span>' + lib + '</span></label>').join('') + '</div></div>'; }).join('') + '</div>';
}
POST.education = c => { $$('[data-pres]', c).forEach(r => r.onchange = () => { const auj = isoJour(new Date()); ecrire(db.collection('stagiaires').doc(r.dataset.pres).update({ ['presences.' + auj]: r.value, updatedAt: now() })); }); };
function eduFormations() {
  const l = S.data.formations.slice().sort((a, b) => String(b.debut || '').localeCompare(String(a.debut || '')));
  return l.length ? '<div class="grille g2">' + l.map(f => { const ps = f.participants || [], payes = ps.filter(p => p.paye).length;
    return '<div class="carte carte-pad clic" data-act="edu-form-voir" data-id="' + f.id + '" style="cursor:pointer"><div style="display:flex;justify-content:space-between;gap:10px"><div><div class="fort">' + esc(f.intitule) + '</div><div class="muet">' + (f.debut ? dfmt(new Date(f.debut + 'T00:00')) : '') + (f.lieu ? ' · ' + esc(f.lieu) : '') + (f.formateur ? ' · ' + esc(f.formateur) : '') + '</div></div>' + badge(fcfa(f.prix) + ' / pers.', 'b-gris') + '</div>' +
      '<div class="calc-m" style="margin-top:10px"><div><span class="muet">Participants</span><b>' + ps.length + '</b></div><div><span class="muet">Ont payé</span><b>' + payes + '</b></div><div><span class="muet">Encaissé</span><b>' + fcfa(payes * num(f.prix)) + '</b></div></div></div>'; }).join('') + '</div>'
    : '<div class="carte">' + vide('ecole', 'Aucune formation', 'Organisez vos sessions : participants, frais encaissés, présences et certificats.', btn('Nouvelle session', 'edu-form', 'btn-orange', 'plus')) + '</div>';
}
function eduMissions() {
  const l = S.data.missions.slice().sort((a, b) => String(b.debut || '').localeCompare(String(a.debut || '')));
  return l.length ? '<div class="carte tableau-wrap"><table class="tab tab-pile"><thead><tr><th>École et objet</th><th>Période</th><th class="num">Honoraires</th><th>État</th><th></th></tr></thead><tbody>' + l.map(m => { const c = m.commandeId && S.data.commandes.find(x => x.id === m.commandeId);
    return '<tr><td><b>' + esc(m.clientNom) + '</b><div class="muet">' + esc(m.objet) + '</div></td><td class="muet">' + (m.debut ? dfmt(new Date(m.debut + 'T00:00')) : '—') + (m.fin ? ' → ' + dfmt(new Date(m.fin + 'T00:00')) : '') + '</td><td class="num"><b>' + fcfa(m.honoraires) + '</b></td><td>' + badge(m.statut || 'en cours', m.statut === 'terminée' ? 'b-vert' : 'b-orange') + (c ? ' ' + badge(c.factureNumero + (reste(c) ? ' · à payer' : ' · payée'), reste(c) ? 'b-orange' : 'b-vert') : '') + '</td>' +
      '<td class="num" style="white-space:nowrap">' + (ecrireModule('education') ? (!c ? '<button class="btn btn-orange btn-petit" data-act="mis-facturer" data-id="' + m.id + '">Facturer</button> ' : '') + (m.statut !== 'terminée' ? '<button class="btn btn-clair btn-petit" data-act="mis-fin" data-id="' + m.id + '">Terminer</button>' : '') : '') + '</td></tr>'; }).join('') + '</tbody></table></div>'
    : '<div class="carte">' + vide('reglages', 'Aucune mission', 'Missions de conseil et de gestion d\'établissements : honoraires facturés en un clic.', btn('Nouvelle mission', 'edu-mis', 'btn-orange', 'plus')) + '</div>';
}
function eduSponsoring() {
  const l = S.data.partenaires.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  return l.length ? '<div class="grille g2">' + l.map(p => { const ec = p.echeances || [], recu = ec.filter(e => e.recu).reduce((s, e) => s + num(e.montant), 0);
    return '<div class="carte carte-pad"><div style="display:flex;justify-content:space-between;gap:10px"><div><div class="fort">' + esc(p.nom) + '</div><div class="muet">' + esc(p.type) + (p.contact ? ' · ' + esc(p.contact) : '') + '</div></div>' + badge(fcfa(p.montant), 'b-violet') + '</div>' +
      (p.contreparties ? '<p class="muet" style="margin:8px 0">Contreparties : ' + esc(p.contreparties) + '</p>' : '') +
      ec.map((e, j) => '<div class="ligne-liste" style="cursor:default"><span>' + (e.date ? dfmt(new Date(e.date + 'T00:00')) : '—') + ' · <b>' + fcfa(e.montant) + '</b></span>' + (e.recu ? badge('Reçu', 'b-vert') : ecrireModule('education') ? '<button class="btn btn-orange btn-petit" data-act="par-recu" data-id="' + p.id + '" data-k="' + j + '">Encaisser</button>' : badge('Attendu', 'b-orange')) + '</div>').join('') +
      '<p class="muet" style="margin:8px 0 0">Reçu ' + fcfa(recu) + ' sur ' + fcfa(p.montant) + '</p>' + (ecrireModule('education') ? '<div class="actions" style="margin-top:8px">' + btn('Modifier', 'edu-par', 'btn-clair btn-petit', 'modifier', ' data-id="' + p.id + '"') + '</div>' : '') + '</div>'; }).join('') + '</div>'
    : '<div class="carte">' + vide('argent', 'Aucun partenaire', 'Sponsors et partenaires : montants, contreparties et échéances, encaissés en caisse.', btn('Nouveau partenaire', 'edu-par', 'btn-orange', 'plus')) + '</div>';
}

/* ----- Stagiaires ----- */
function formStagiaire(s) {
  const nouveau = !s; s = s || { type: TYPES_STG[0], pole: 'DG Imprimerie', debut: isoJour(new Date()) };
  modal({ titre: nouveau ? 'Nouveau stagiaire' : s.nom, large: true,
    corps: '<form id="f-stg"><div class="ligne-champs">' + champ('Nom complet', input('nom', s.nom, 'required')) + champ('Téléphone', input('tel', s.tel, 'type="tel"')) + '</div>' +
      '<div class="ligne-champs">' + champ('École d\'origine', input('ecole', s.ecole, 'placeholder="Ex. : Lycée professionnel d\'Abobo"')) + champ('Filière / niveau', input('filiere', s.filiere)) + '</div>' +
      '<div class="ligne-champs">' + champ('Type de stage', select('type', TYPES_STG, s.type)) + champ('Pôle d\'accueil', select('pole', POLES, s.pole)) + '</div>' +
      '<div class="ligne-champs">' + champ('Début', input('debut', s.debut, 'type="date" required')) + champ('Fin', input('fin', s.fin, 'type="date" required')) + '</div>' +
      champ('Tuteur (encadrant)', input('tuteur', s.tuteur)) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-stg">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-stg', el).onclick = async () => { const f = $('#f-stg', el), d = {}; ['nom', 'tel', 'ecole', 'filiere', 'type', 'pole', 'debut', 'fin', 'tuteur'].forEach(k => d[k] = v(f, k)); d.updatedAt = now();
      if (!d.nom || !d.debut || !d.fin) return toast('Nom et période obligatoires.', true); if (d.fin < d.debut) return toast('La fin doit être après le début.', true);
      await ecrire(nouveau ? db.collection('stagiaires').add(Object.assign(d, { presences: {}, statut: 'en cours', createdAt: now() })) : db.collection('stagiaires').doc(s.id).update(d), 'Stagiaire enregistré'); fermer(); }; } });
}
function ficheStagiaire(id) {
  const s = S.data.stagiaires.find(x => x.id === id); if (!s) return;
  const p = s.presences || {}, jours = Object.keys(p).sort(), nP = jours.filter(j => p[j] === 'P').length, nR = jours.filter(j => p[j] === 'R').length, nA = jours.filter(j => p[j] === 'A').length, ev = s.evaluation, ecrit = ecrireModule('education');
  modal({ titre: s.nom, large: true,
    corps: '<div class="detail-grille"><div><span>École</span>' + esc(s.ecole || '—') + '</div><div><span>Filière</span>' + esc(s.filiere || '—') + '</div><div><span>Type</span>' + esc(s.type) + '</div><div><span>Pôle</span>' + esc(s.pole || '—') + '</div><div><span>Période</span>' + (s.debut ? dfmt(new Date(s.debut + 'T00:00')) : '—') + ' → ' + (s.fin ? dfmt(new Date(s.fin + 'T00:00')) : '—') + '</div><div><span>Tuteur</span>' + esc(s.tuteur || '—') + '</div></div>' +
      '<h3 class="h3">Présences</h3><div class="calc-m"><div><span class="muet">Présent</span><b>' + nP + ' j</b></div><div><span class="muet">Retards</span><b>' + nR + '</b></div><div><span class="muet">Absences</span><b style="' + (nA ? 'color:var(--rouge)' : '') + '">' + nA + '</b></div></div>' +
      '<h3 class="h3">Évaluation</h3>' + (ev ? '<div class="detail-grille">' + CRITERES_STG.map((c, j) => '<div><span>' + esc(c) + '</span>' + '★'.repeat(num(ev.notes[j])) + '<span class="muet">' + '★'.repeat(5 - num(ev.notes[j])) + '</span></div>').join('') + '</div><p><b>Appréciation :</b> ' + esc(ev.appreciation) + '</p>' : '<p class="muet">Pas encore évalué.</p>'),
    pied: ecrit ? '<button class="btn btn-clair btn-petit" data-a="mod">' + I('modifier') + 'Modifier</button><button class="btn btn-clair btn-petit" data-a="eval">Évaluer</button><button class="btn btn-orange btn-petit" data-a="att">' + I('imprimer') + 'Attestation de stage</button>' : '<button class="btn btn-orange btn-petit" data-a="att">' + I('imprimer') + 'Attestation</button>',
    ouvert: (el, fermer) => el.addEventListener('click', ev_ => { const a = ev_.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'mod') { fermer(); formStagiaire(s); } else if (a.dataset.a === 'eval') { fermer(); formEvaluation(s); } else attestationStage(s); }) });
}
function formEvaluation(s) {
  const ev = s.evaluation || { notes: CRITERES_STG.map(() => 4), appreciation: '' };
  modal({ titre: 'Évaluation · ' + s.nom, large: true,
    corps: '<form id="f-ev">' + CRITERES_STG.map((c, j) => '<div class="droit"><span>' + esc(c) + '</span><div class="seg">' + [1, 2, 3, 4, 5].map(n => '<label><input type="radio" name="c' + j + '" value="' + n + '"' + (num(ev.notes[j]) === n ? ' checked' : '') + '><span>' + n + '</span></label>').join('') + '</div></div>').join('') +
      champ('Appréciation générale (reprise sur l\'attestation)', '<textarea name="app" required>' + esc(ev.appreciation) + '</textarea>') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ev">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-ev', el).onclick = async () => { const f = $('#f-ev', el), d = { notes: CRITERES_STG.map((c, j) => num((f.querySelector('[name=c' + j + ']:checked') || {}).value)), appreciation: v(f, 'app'), par: S.profil.nom, le: new Date().toISOString() };
      if (!d.appreciation) return toast('Rédigez l\'appréciation.', true);
      await ecrire(db.collection('stagiaires').doc(s.id).update({ evaluation: d, updatedAt: now() }), 'Évaluation enregistrée'); fermer(); setTimeout(() => ficheStagiaire(s.id), 250); }; } });
}
function attestationStage(s) {
  const e = ent(), p = s.presences || {}, jours = Object.keys(p).length, pres = Object.values(p).filter(x => x !== 'A').length, ev = s.evaluation;
  $('#print-root').innerHTML = '<div class="doc attestation">' + enteteDoc() + '<h1 class="att-titre">ATTESTATION DE STAGE</h1>' +
    '<p class="att-corps">Je soussigné(e), <b>' + esc(S.profil.nom) + '</b>, ' + esc(ROLES[role()] || '') + ' de <b>' + esc(e.nom) + '</b>, atteste que :</p>' +
    '<p class="att-nom">' + esc(s.nom) + '</p>' +
    '<p class="att-corps">' + (s.ecole ? 'élève / étudiant(e) de <b>' + esc(s.ecole) + '</b>' + (s.filiere ? ' (' + esc(s.filiere) + ')' : '') + ', ' : '') + 'a effectué un stage <b>' + esc(s.type.toLowerCase()) + '</b> au sein de notre pôle <b>' + esc(s.pole) + '</b>, du <b>' + (s.debut ? dfmt(new Date(s.debut + 'T00:00')) : '—') + '</b> au <b>' + (s.fin ? dfmt(new Date(s.fin + 'T00:00')) : '—') + '</b>' + (s.tuteur ? ', sous la responsabilité de ' + esc(s.tuteur) : '') + '.</p>' +
    (jours ? '<p class="att-corps">Assiduité : ' + pres + ' jour(s) de présence sur ' + jours + ' jour(s) pointé(s).</p>' : '') +
    (ev ? '<p class="att-corps"><b>Appréciation :</b> ' + esc(ev.appreciation) + '</p>' : '') +
    '<p class="att-corps">En foi de quoi, la présente attestation lui est délivrée pour servir et valoir ce que de droit.</p>' +
    '<p style="text-align:right;margin-top:24px">Fait à Abidjan, le ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' +
    '<div class="doc-sign"><div></div><div>Pour ' + esc(e.nom) + '<br>' + esc(S.profil.nom) + '<br><br><br>Signature et cachet</div></div><div class="doc-pied">' + esc(e.pied) + '</div></div>';
  setTimeout(() => window.print(), 150);
}

/* ----- Formations ----- */
function formFormation(f0) {
  const nouveau = !f0; f0 = f0 || { participants: [] };
  modal({ titre: nouveau ? 'Nouvelle session de formation' : f0.intitule,
    corps: '<form id="f-fo">' + champ('Intitulé', input('intitule', f0.intitule, 'required placeholder="Ex. : Gestion scolaire avec DG SCHOOLS"')) +
      '<div class="ligne-champs">' + champ('Début', input('debut', f0.debut, 'type="date" required')) + champ('Fin', input('fin', f0.fin, 'type="date"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Lieu', input('lieu', f0.lieu)) + champ('Formateur', input('formateur', f0.formateur)) + '</div>' +
      '<div class="ligne-champs">' + champ('Frais par participant (F)', input('prix', f0.prix || '', 'inputmode="numeric"')) + champ('Durée (heures)', input('heures', f0.heures || '', 'inputmode="numeric"')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-fo">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-fo', el).onclick = async () => { const f = $('#f-fo', el), d = { intitule: v(f, 'intitule'), debut: v(f, 'debut'), fin: v(f, 'fin'), lieu: v(f, 'lieu'), formateur: v(f, 'formateur'), prix: num(v(f, 'prix')), heures: num(v(f, 'heures')), updatedAt: now() };
      if (!d.intitule || !d.debut) return toast('Intitulé et date obligatoires.', true);
      const ref = nouveau ? db.collection('formations').doc() : db.collection('formations').doc(f0.id);
      await ecrire(nouveau ? ref.set(Object.assign(d, { participants: [], createdAt: now() })) : ref.update(d), 'Session enregistrée'); fermer(); setTimeout(() => ficheFormation(ref.id), 250); }; } });
}
function ficheFormation(id) {
  const f = S.data.formations.find(x => x.id === id); if (!f) return;
  const ps = f.participants || [], ecrit = ecrireModule('education');
  modal({ titre: f.intitule, large: true,
    corps: '<div class="detail-grille"><div><span>Dates</span>' + (f.debut ? dfmt(new Date(f.debut + 'T00:00')) : '—') + (f.fin ? ' → ' + dfmt(new Date(f.fin + 'T00:00')) : '') + '</div><div><span>Lieu</span>' + esc(f.lieu || '—') + '</div><div><span>Formateur</span>' + esc(f.formateur || '—') + '</div><div><span>Frais</span>' + fcfa(f.prix) + ' par participant</div></div>' +
      '<h3 class="h3">Participants (' + ps.length + ')</h3>' + (ps.length ? ps.map((p, j) => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(p.nom) + '</b><div class="muet">' + esc([p.structure, p.tel].filter(Boolean).join(' · ')) + '</div></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">' +
        (ecrit ? '<label class="check" style="min-height:0"><input type="checkbox" data-pp="' + j + '"' + (p.present ? ' checked' : '') + '>Présent</label>' : '') +
        (p.paye ? badge('Payé · ' + (p.factureNumero || ''), 'b-vert') : num(f.prix) && ecrit ? '<button class="btn btn-orange btn-petit" data-payer="' + j + '">Encaisser ' + fcfa(f.prix) + '</button>' : '') +
        (p.present ? '<button class="btn btn-clair btn-petit" data-cert="' + j + '">' + I('imprimer') + 'Certificat</button>' : '') + '</div></div>').join('') : '<p class="muet">Aucun participant.</p>') +
      (ecrit ? '<form id="f-pa" class="rl" style="flex-wrap:wrap;margin-top:8px"><input name="nom" placeholder="Nom du participant" aria-label="Nom" style="flex:1;min-width:140px"><input name="structure" placeholder="École / structure" aria-label="Structure" style="flex:1;min-width:120px"><input name="tel" placeholder="Téléphone" aria-label="Téléphone" style="width:130px"><button class="btn btn-clair btn-petit" type="submit">' + I('plus') + 'Inscrire</button></form>' : ''),
    pied: '<button class="btn btn-clair btn-petit" data-a="mod">' + I('modifier') + 'Modifier la session</button>' + (ps.some(p => p.present) ? '<button class="btn btn-orange btn-petit" data-a="certs">' + I('imprimer') + 'Tous les certificats</button>' : ''),
    ouvert: (el, fermer) => {
      const ref = db.collection('formations').doc(f.id), rouvrir = () => { fermer(); setTimeout(() => ficheFormation(f.id), 200); };
      const fa = $('#f-pa', el); if (fa) fa.onsubmit = async e => { e.preventDefault(); const p = { nom: v(fa, 'nom'), structure: v(fa, 'structure'), tel: v(fa, 'tel'), paye: false, present: false }; if (!p.nom) return toast('Indiquez le nom.', true); await ecrire(ref.update({ participants: FV.arrayUnion(p), updatedAt: now() })); rouvrir(); };
      $$('[data-pp]', el).forEach(cb => cb.onchange = async () => { const l = ps.map((p, j) => j === +cb.dataset.pp ? Object.assign({}, p, { present: cb.checked }) : p); await ecrire(ref.update({ participants: l, updatedAt: now() })); rouvrir(); });
      el.addEventListener('click', async ev => {
        const pay = ev.target.closest('[data-payer]');
        if (pay) { const j = +pay.dataset.payer, p = ps[j]; const mode = await choisirMode('Encaisser ' + fcfa(f.prix) + ' de ' + p.nom + ' ?'); if (!mode) return;
          const c = await facturerService({ clientNom: p.structure || p.nom, clientTel: p.tel, designation: 'Formation « ' + f.intitule + ' » · ' + p.nom, montant: f.prix, origine: 'formation', pole: POLE_EDU, encaisse: true, mode });
          await ecrire(ref.update({ participants: ps.map((x, k) => k === j ? Object.assign({}, x, { paye: true, factureNumero: c.factureNumero, commandeId: c.id }) : x), updatedAt: now() }), 'Paiement encaissé · ' + c.factureNumero); rouvrir(); return; }
        const ce = ev.target.closest('[data-cert]'); if (ce) { certificats(f, [ps[+ce.dataset.cert]]); return; }
        const a = ev.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'mod') { fermer(); formFormation(f); } else certificats(f, ps.filter(p => p.present));
      });
    } });
}
function choisirMode(question) {
  return new Promise(res => { let ok = false; modal({ titre: 'Encaissement', corps: '<p style="margin-top:0">' + esc(question) + '</p><form id="f-cm">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-cm">' + I('ok') + 'Encaisser</button>',
    ouvert: (el, fermer) => { $('#b-cm', el).onclick = () => { ok = true; const m = v($('#f-cm', el), 'mode'); fermer(); res(m); }; const obs = new MutationObserver(() => { if (!el.isConnected) { obs.disconnect(); if (!ok) res(null); } }); obs.observe($('#modal-root'), { childList: true }); } }); });
}
function certificats(f, ps) {
  const e = ent();
  $('#print-root').innerHTML = ps.map(p => '<div class="doc certificat">' + '<div class="cert-logo">' + logoSVG(false) + '</div><h1>CERTIFICAT DE FORMATION</h1><p class="cert-txt">Le présent certificat est décerné à</p><p class="cert-nom">' + esc(p.nom) + '</p>' + (p.structure ? '<p class="cert-txt">' + esc(p.structure) + '</p>' : '') +
    '<p class="cert-txt">pour avoir suivi avec assiduité la formation</p><p class="cert-intitule">« ' + esc(f.intitule) + ' »</p><p class="cert-txt">' + (f.debut ? 'du ' + dfmt(new Date(f.debut + 'T00:00')) : '') + (f.fin && f.fin !== f.debut ? ' au ' + dfmt(new Date(f.fin + 'T00:00')) : '') + (f.heures ? ' · ' + num(f.heures) + ' heures' : '') + (f.lieu ? ' · ' + esc(f.lieu) : '') + '</p>' +
    '<div class="doc-sign"><div>Le formateur<br>' + esc(f.formateur || '') + '</div><div>Pour ' + esc(e.nom) + '<br>' + esc(S.profil.nom) + '</div></div></div>').join('');
  setTimeout(() => window.print(), 150);
}

/* ----- Missions de conseil et sponsoring ----- */
function formMission() {
  const ecs = S.data.clients.filter(c => c.type === 'etablissement');
  modal({ titre: 'Nouvelle mission de conseil',
    corps: '<form id="f-mi"><datalist id="dl-ec">' + ecs.map(c => '<option value="' + esc(c.nom) + '">').join('') + '</datalist>' + champ('École / établissement', input('clientNom', '', 'list="dl-ec" required')) + champ('Objet de la mission', input('objet', '', 'required placeholder="Ex. : audit de gestion et mise en place des procédures"')) +
      '<div class="ligne-champs">' + champ('Début', input('debut', isoJour(new Date()), 'type="date"')) + champ('Fin prévue', input('fin', '', 'type="date"')) + '</div>' + champ('Honoraires (F)', input('honoraires', '', 'inputmode="numeric" required')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-mi">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-mi', el).onclick = async () => { const f = $('#f-mi', el), d = { clientNom: v(f, 'clientNom'), objet: v(f, 'objet'), debut: v(f, 'debut'), fin: v(f, 'fin'), honoraires: num(v(f, 'honoraires')), statut: 'en cours', createdAt: now() };
      if (!d.clientNom || !d.objet || !d.honoraires) return toast('École, objet et honoraires obligatoires.', true);
      const c = S.data.clients.find(x => norm(x.nom) === norm(d.clientNom)); d.clientId = c ? c.id : '';
      await ecrire(db.collection('missions').add(d), 'Mission enregistrée'); fermer(); }; } });
}
function formPartenaire(p) {
  const nouveau = !p; p = p || { type: 'Sponsor', echeances: [{ date: isoJour(new Date()), montant: '' }] };
  const ligneEch = (e, j) => '<div class="rl" data-ech><input type="date" data-k="date" value="' + esc(e.date || '') + '" aria-label="Date" style="width:auto;flex:1"><input data-k="montant" inputmode="numeric" placeholder="Montant" value="' + esc(e.montant || '') + '" aria-label="Montant" style="flex:1">' + (e.recu ? badge('Reçu', 'b-vert') : '<button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button>') + '</div>';
  modal({ titre: nouveau ? 'Nouveau partenaire' : p.nom,
    corps: '<form id="f-pa2"><div class="ligne-champs">' + champ('Nom', input('nom', p.nom, 'required')) + champ('Type', select('type', ['Sponsor', 'Partenaire institutionnel', 'Mécène', 'Partenaire technique'], p.type)) + '</div>' +
      champ('Contact', input('contact', p.contact, 'placeholder="Nom, téléphone"')) + champ('Montant total de l\'engagement (F)', input('montant', p.montant || '', 'inputmode="numeric"')) + champ('Contreparties', '<textarea name="contreparties" placeholder="Logo sur les manuels, visibilité aux salons…">' + esc(p.contreparties || '') + '</textarea>') +
      '<p class="lbl">Échéances de versement</p><div id="ech-l">' + (p.echeances || []).map(ligneEch).join('') + '</div><button type="button" class="btn btn-clair btn-petit" id="add-ech">' + I('plus') + 'Ajouter une échéance</button></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-pa2">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#add-ech', el).onclick = () => $('#ech-l', el).insertAdjacentHTML('beforeend', ligneEch({}, 0));
      el.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) d.parentElement.remove(); });
      $('#b-pa2', el).onclick = async () => { const f = $('#f-pa2', el), anciens = p.echeances || [];
        const ech = $$('[data-ech]', el).map((r, j) => ({ date: r.querySelector('[data-k=date]').value, montant: num(r.querySelector('[data-k=montant]').value), recu: !!(anciens[j] && anciens[j].recu && num(anciens[j].montant) === num(r.querySelector('[data-k=montant]').value)) })).filter(e => e.montant > 0);
        const d = { nom: v(f, 'nom'), type: v(f, 'type'), contact: v(f, 'contact'), montant: num(v(f, 'montant')) || ech.reduce((s, e) => s + e.montant, 0), contreparties: v(f, 'contreparties'), echeances: ech, updatedAt: now() };
        if (!d.nom) return toast('Le nom est obligatoire.', true);
        await ecrire(nouveau ? db.collection('partenaires').add(Object.assign(d, { createdAt: now() })) : db.collection('partenaires').doc(p.id).update(d), 'Partenaire enregistré'); fermer(); };
    } });
}

/* ============ Projet de construction de l'école du groupe (PDG et associés autorisés) ============ */
const ETAPES_CH = ['Terrain', 'Autorisations', 'Plans', 'Gros œuvre', 'Second œuvre', 'Équipement', 'Ouverture'];
PAGES.chantier = function () {
  const k = S.data.chantier.find(x => x.id === 'principal') || { postes: [], etapes: ETAPES_CH.map(n => ({ nom: n, statut: 'à venir' })), documents: [] };
  const deps = S.data.chantier.filter(x => x.type === 'depense').sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const parPoste = {}; deps.forEach(d => { parPoste[d.poste] = (parPoste[d.poste] || 0) + num(d.montant); });
  const budget = (k.postes || []).reduce((s, p) => s + num(p.budget), 0), reel = deps.reduce((s, d) => s + num(d.montant), 0), ecrit = ecrireModule('chantier');
  return entete('Projet d\'école du groupe', 'Budget par poste, dépenses réelles, étapes et documents · visible du PDG et des associés autorisés', ecrit ? btn('Postes et étapes', 'ch-config', 'btn-clair', 'reglages') + btn('Nouvelle dépense', 'ch-dep', 'btn-orange', 'plus') : '') +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Budget total', fcfa(budget), (k.postes || []).length + ' poste(s)', 'argent', ['#E8F0FC', '#164f96']) + stat('Dépensé', fcfa(reel), budget ? Math.round(reel / budget * 100) + ' % du budget' : '—', 'caisse', ['#FFF4E0', '#8a4f00']) +
    stat('Écart', fcfa(budget - reel), budget - reel < 0 ? 'dépassement' : 'reste disponible', 'alerte', budget - reel < 0 ? ['#FDECEC', '#a11f1f'] : ['#E5F5EC', '#176b3b']) + stat('Avancement', (k.etapes || []).filter(e => e.statut === 'terminée').length + ' / ' + (k.etapes || []).length, 'étapes terminées', 'ok', ['#F0E9FB', '#5b2d9e']) + '</div>' +
    '<div class="carte carte-pad" style="margin-bottom:16px"><h2>Étapes</h2><div class="chaine">' + (k.etapes || []).map((e, j) => '<span class="' + (e.statut === 'terminée' ? 'fait' : e.statut === 'en cours' ? 'actuel' : '') + (ecrit ? ' clic' : '') + '"' + (ecrit ? ' data-act="ch-etape" data-k="' + j + '" title="Changer le statut"' : '') + '>' + esc(e.nom) + (e.date ? ' · ' + dfmt(new Date(e.date + 'T00:00')) : '') + '</span>').join('') + '</div>' + (ecrit ? '<p class="muet" style="margin:0">Touchez une étape pour la passer à « en cours » puis « terminée ».</p>' : '') + '</div>' +
    '<div class="grille g2"><div class="carte carte-pad"><h2>Budget par poste</h2>' + ((k.postes || []).length ? k.postes.map(p => { const r = parPoste[p.nom] || 0, pct = num(p.budget) ? Math.min(100, Math.round(r / p.budget * 100)) : 0;
      return '<div style="padding:8px 0;border-bottom:1px solid #F0EDE8"><div style="display:flex;justify-content:space-between;gap:10px"><b>' + esc(p.nom) + '</b><span class="num">' + fcfa(r) + ' / ' + fcfa(p.budget) + '</span></div><div class="progression" style="margin-top:6px"><i style="width:' + pct + '%;' + (r > num(p.budget) ? 'background:var(--rouge)' : '') + '"></i></div></div>'; }).join('') : '<p class="muet" style="margin:0">Ajoutez les postes du budget (terrain, gros œuvre, menuiserie, équipement…).</p>') + '</div>' +
    '<div class="carte carte-pad"><h2>Dernières dépenses</h2>' + (deps.length ? deps.slice(0, 15).map(d => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(d.libelle) + '</b><div class="muet">' + esc(d.poste) + ' · ' + (d.date ? dfmt(new Date(d.date + 'T00:00')) : '') + (d.lien ? ' · <a href="' + esc(d.lien) + '" target="_blank" rel="noopener">justificatif</a>' : '') + '</div></div><span class="num fort">' + fcfa(d.montant) + '</span></div>').join('') : '<p class="muet" style="margin:0">Aucune dépense.</p>') +
    '<h2 style="margin-top:16px">Documents</h2>' + ((k.documents || []).length ? k.documents.map(d => '<div class="ligne-liste" style="cursor:default"><a href="' + esc(d.lien) + '" target="_blank" rel="noopener">' + esc(d.nom) + '</a></div>').join('') : '<p class="muet" style="margin:0">Aucun document (titre foncier, permis, plans…).</p>') + '</div></div>';
};
function formChantierConfig() {
  const k = S.data.chantier.find(x => x.id === 'principal') || { postes: [], etapes: ETAPES_CH.map(n => ({ nom: n, statut: 'à venir' })), documents: [] };
  const lp = p => '<div class="rl" data-poste><input data-k="nom" value="' + esc(p.nom || '') + '" placeholder="Poste" aria-label="Poste" style="flex:2"><input data-k="budget" inputmode="numeric" value="' + esc(p.budget || '') + '" placeholder="Budget" aria-label="Budget" style="flex:1"><button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button></div>';
  const ld = d => '<div class="rl" data-doc><input data-k="nom" value="' + esc(d.nom || '') + '" placeholder="Document" aria-label="Document" style="flex:1"><input data-k="lien" type="url" value="' + esc(d.lien || '') + '" placeholder="Lien Google Drive" aria-label="Lien" style="flex:2"><button type="button" class="btn-icone" data-del aria-label="Retirer">' + I('x') + '</button></div>';
  modal({ titre: 'Postes du budget, étapes et documents', large: true,
    corps: '<p class="lbl">Postes du budget</p><div id="ch-p">' + ((k.postes || []).length ? k.postes : [{ nom: 'Terrain' }, { nom: 'Gros œuvre' }, { nom: 'Second œuvre' }, { nom: 'Équipement et mobilier' }]).map(lp).join('') + '</div><button type="button" class="btn btn-clair btn-petit" id="ch-ap">' + I('plus') + 'Poste</button>' +
      '<p class="lbl" style="margin-top:14px">Documents</p><div id="ch-d">' + (k.documents || []).map(ld).join('') + '</div><button type="button" class="btn btn-clair btn-petit" id="ch-ad">' + I('plus') + 'Document</button>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ch">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      $('#ch-ap', el).onclick = () => $('#ch-p', el).insertAdjacentHTML('beforeend', lp({})); $('#ch-ad', el).onclick = () => $('#ch-d', el).insertAdjacentHTML('beforeend', ld({}));
      el.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) d.parentElement.remove(); });
      $('#b-ch', el).onclick = async () => {
        const postes = $$('[data-poste]', el).map(r => ({ nom: r.querySelector('[data-k=nom]').value.trim(), budget: num(r.querySelector('[data-k=budget]').value) })).filter(p => p.nom);
        const documents = $$('[data-doc]', el).map(r => ({ nom: r.querySelector('[data-k=nom]').value.trim(), lien: r.querySelector('[data-k=lien]').value.trim() })).filter(d => d.nom && /^https?:\/\//.test(d.lien));
        await ecrire(db.collection('chantier').doc('principal').set({ type: 'config', postes, documents, etapes: k.etapes || ETAPES_CH.map(n => ({ nom: n, statut: 'à venir' })), updatedAt: now() }, { merge: true }), 'Projet enregistré'); fermer(); };
    } });
}
function formChantierDep() {
  const k = S.data.chantier.find(x => x.id === 'principal');
  if (!k || !(k.postes || []).length) return toast('Créez d\'abord les postes du budget.', true);
  modal({ titre: 'Dépense du projet d\'école',
    corps: '<form id="f-chd">' + champ('Libellé', input('libelle', '', 'required placeholder="Ex. : livraison de ciment, 200 sacs"')) + '<div class="ligne-champs">' + champ('Poste', select('poste', k.postes.map(p => p.nom), k.postes[0].nom)) + champ('Montant (F)', input('montant', '', 'inputmode="numeric" required')) + '</div>' +
      '<div class="ligne-champs">' + champ('Date', input('date', isoJour(new Date()), 'type="date"')) + champ('Justificatif (lien)', input('lien', '', 'type="url" placeholder="https://…"')) + '</div></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-chd">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-chd', el).onclick = async () => { const f = $('#f-chd', el), d = { type: 'depense', libelle: v(f, 'libelle'), poste: v(f, 'poste'), montant: num(v(f, 'montant')), date: v(f, 'date'), lien: v(f, 'lien'), par: S.profil.nom, createdAt: now() };
      if (!d.libelle || !d.montant) return toast('Libellé et montant obligatoires.', true);
      await ecrire(db.collection('chantier').add(d), 'Dépense enregistrée'); journaliser('prix', 'Projet d\'école · dépense ' + d.poste + ' : ' + d.libelle + ' · ' + fcfa(d.montant)); fermer(); }; } });
}

/* ============ LOT 6 · Finances consolidées, trésorerie, budget, dossier comptable ============ */
const COMPTES = ['Caisse espèces', 'Wave', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Banque'];
const MODE_COMPTE = { 'Espèces': 'Caisse espèces', 'Wave': 'Wave', 'Orange Money': 'Orange Money', 'MTN MoMo': 'MTN MoMo', 'Moov Money': 'Moov Money', 'Virement': 'Banque', 'Chèque': 'Banque' };
const compteDe = mode => MODE_COMPTE[mode || 'Espèces'] || 'Caisse espèces';
const poleCmd = c => (c && c.pole) || 'DG Imprimerie';
const poleDep = d => d.pole || 'DG Imprimerie';
const datePay = p => toDate(p.date || p.createdAt);
const dateDep = d => toDate(d.date || d.createdAt);
const moisCle = d => d ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') : '';
const libMoisCourt = k => { const [a, m] = k.split('-'); return MOIS[+m - 1] + ' ' + String(a).slice(2); };
const decalerMois = (k, n) => { const [a, m] = k.split('-').map(Number), d = new Date(a, m - 1 + n, 1); return moisCle(d); };

/* Soldes des comptes de trésorerie : solde initial + encaissements − dépenses ± transferts, apports, retraits */
function soldesComptes(jusqua) {
  const s = {}; COMPTES.forEach(c => { s[c] = { init: 0, entrees: 0, sorties: 0, solde: 0 }; });
  const ok = d => !jusqua || (d && d < jusqua);
  S.data.tresorerie.forEach(t => {
    if (t.type === 'init' && s[t.compte]) s[t.compte].init = num(t.montant);
    if (!ok(toDate(t.date ? new Date(t.date + 'T12:00') : t.createdAt))) return;
    if (t.type === 'transfert') { if (s[t.de]) s[t.de].sorties += num(t.montant); if (s[t.vers]) s[t.vers].entrees += num(t.montant); }
    if (t.type === 'apport' && s[t.compte]) s[t.compte].entrees += num(t.montant);
    if (t.type === 'retrait' && s[t.compte]) s[t.compte].sorties += num(t.montant);
  });
  S.data.paiements.forEach(p => { if (ok(datePay(p))) s[compteDe(p.mode)].entrees += num(p.montant); });
  S.data.depenses.forEach(d => { if (ok(dateDep(d))) s[compteDe(d.mode)].sorties += num(d.montant); });
  COMPTES.forEach(c => { s[c].solde = s[c].init + s[c].entrees - s[c].sorties; });
  return s;
}
/* Chiffres d'un mois, par pôle : chiffre d'affaires facturé/engagé, encaissements, dépenses, résultat */
function chiffresMois(k) {
  const [a, m] = k.split('-').map(Number), d0 = new Date(a, m - 1, 1), d1 = new Date(a, m, 1), dans = d => d && d >= d0 && d < d1;
  const cmdById = {}; S.data.commandes.forEach(c => { cmdById[c.id] = c; });
  const P = {}; POLES.forEach(p => { P[p] = { ca: 0, enc: 0, dep: 0 }; });
  const add = (p, k_, v_) => { if (!P[p]) P[p] = { ca: 0, enc: 0, dep: 0 }; P[p][k_] += v_; };
  S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée' && !c.interne && dans(toDate(c.createdAt))).forEach(c => add(poleCmd(c), 'ca', du(c)));
  S.data.factures.filter(f => f.type === 'avoir' && dans(toDate(f.date || f.createdAt))).forEach(f => { const c = cmdById[f.commandeId]; if (!c || !dans(toDate(c.createdAt))) add(poleCmd(c), 'ca', -num(f.montant)); });
  S.data.paiements.filter(p => dans(datePay(p))).forEach(p => add(poleCmd(cmdById[p.commandeId]), 'enc', num(p.montant)));
  const cat = {}; S.data.depenses.filter(d => dans(dateDep(d))).forEach(d => { add(poleDep(d), 'dep', num(d.montant)); cat[d.categorie || 'Autre'] = (cat[d.categorie || 'Autre'] || 0) + num(d.montant); });
  const tot = Object.values(P).reduce((s, x) => ({ ca: s.ca + x.ca, enc: s.enc + x.enc, dep: s.dep + x.dep }), { ca: 0, enc: 0, dep: 0 });
  return { k, d0, d1, P, cat, tot };
}
/* Dettes fournisseurs : achats non payés */
const dettes = () => S.data.achats.filter(x => x.paye === false && !x.regle);

/* ============ Page Finances ============ */
const ONGLETS_FIN = [['synthese', 'Synthèse du mois'], ['tresorerie', 'Trésorerie'], ['creances', 'Créances et dettes'], ['budget', 'Budget'], ['comptable', 'Dossier comptable']];
PAGES.finances = function () {
  const t = S.f.finT || 'synthese', k = S.f.finM || moisCle(new Date());
  return entete('Finances du groupe', 'Comptabilité de gestion : elle prépare le travail du comptable, elle ne le remplace pas',
    '<div class="mois-nav"><button class="btn-icone" data-act="fin-m" data-k="-1" aria-label="Mois précédent">' + I('fleche-g') + '</button><b>' + esc(MOIS_LONG[+k.split('-')[1] - 1] + ' ' + k.split('-')[0]) + '</b><button class="btn-icone" data-act="fin-m" data-k="1" aria-label="Mois suivant"' + (k >= moisCle(new Date()) ? ' disabled' : '') + '>' + I('fleche') + '</button></div>') +
    '<div class="puces onglets" style="margin-bottom:16px">' + ONGLETS_FIN.map(([x, l]) => '<button class="puce' + (t === x ? ' actif' : '') + '" data-act="fin-t" data-k="' + x + '">' + l + '</button>').join('') + '</div>' +
    ({ synthese: finSynthese, tresorerie: finTresorerie, creances: finCreances, budget: finBudget, comptable: finComptable }[t] || finSynthese)(k);
};
function finSynthese(k) {
  const c = chiffresMois(k), prev = chiffresMois(decalerMois(k, -1)), T = c.tot, res = T.ca - T.dep, cash = T.enc - T.dep;
  const ev = (a, b) => b ? ' · ' + (a >= b ? '+' : '') + Math.round((a - b) / Math.abs(b) * 100) + ' % / mois précédent' : '';
  const mois = []; for (let i = 11; i >= 0; i--) mois.push(chiffresMois(decalerMois(k, -i)));
  const max = Math.max(1, ...mois.map(x => Math.max(x.tot.ca, x.tot.dep, x.tot.enc)));
  const cats = Object.entries(c.cat).sort((a, b) => b[1] - a[1]), totCat = cats.reduce((s, x) => s + x[1], 0);
  return '<div class="grille g4" style="margin-bottom:16px">' + stat('Chiffre d\'affaires', fcfa(T.ca), 'commandes du mois, avoirs déduits' + ev(T.ca, prev.tot.ca), 'commandes', ['#E8F0FC', '#164f96']) +
    stat('Encaissements', fcfa(T.enc), 'argent reçu ce mois' + ev(T.enc, prev.tot.enc), 'argent', ['#E5F5EC', '#176b3b']) + stat('Dépenses', fcfa(T.dep), 'toutes catégories' + ev(T.dep, prev.tot.dep), 'caisse', ['#FFF4E0', '#8a4f00']) +
    stat('Résultat de gestion', fcfa(res), 'trésorerie du mois : ' + fcfa(cash), res >= 0 ? 'ok' : 'alerte', res >= 0 ? ['#E5F5EC', '#176b3b'] : ['#FDECEC', '#a11f1f']) + '</div>' +
    '<div class="carte tableau-wrap" style="margin-bottom:16px"><table class="tab tab-pile"><thead><tr><th>Pôle (centre de profit)</th><th class="num">Chiffre d\'affaires</th><th class="num">Encaissé</th><th class="num">Dépenses</th><th class="num">Résultat</th><th class="num">Marge</th></tr></thead><tbody>' +
    Object.entries(c.P).map(([p, x]) => { const r = x.ca - x.dep; return '<tr><td><b>' + esc(p) + '</b></td><td class="num" data-l="CA">' + fcfa(x.ca) + '</td><td class="num" data-l="Encaissé">' + fcfa(x.enc) + '</td><td class="num" data-l="Dépenses">' + fcfa(x.dep) + '</td><td class="num" data-l="Résultat"><b style="color:' + (r < 0 ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(r) + '</b></td><td class="num muet">' + (x.ca ? Math.round(r / x.ca * 100) + ' %' : '—') + '</td></tr>'; }).join('') +
    '<tr class="total"><td><b>Groupe DG</b></td><td class="num"><b>' + fcfa(T.ca) + '</b></td><td class="num"><b>' + fcfa(T.enc) + '</b></td><td class="num"><b>' + fcfa(T.dep) + '</b></td><td class="num"><b style="color:' + (res < 0 ? 'var(--rouge)' : 'var(--vert)') + '">' + fcfa(res) + '</b></td><td class="num">' + (T.ca ? Math.round(res / T.ca * 100) + ' %' : '—') + '</td></tr></tbody></table></div>' +
    '<div class="grille g-tableau"><div class="carte carte-pad"><h2>12 derniers mois</h2><div class="barres">' + mois.map(x => '<div class="barre-m" title="' + esc(libMoisCourt(x.k)) + ' · CA ' + fcfa(x.tot.ca) + ' · encaissé ' + fcfa(x.tot.enc) + ' · dépenses ' + fcfa(x.tot.dep) + '"><div class="barre-g"><i class="b-ca" style="height:' + Math.round(x.tot.ca / max * 100) + '%"></i><i class="b-enc" style="height:' + Math.round(x.tot.enc / max * 100) + '%"></i><i class="b-dep" style="height:' + Math.round(x.tot.dep / max * 100) + '%"></i></div><span' + (x.k === k ? ' class="fort"' : '') + '>' + esc(libMoisCourt(x.k)) + '</span></div>').join('') + '</div>' +
    '<div class="legende"><span><i class="b-ca"></i>Chiffre d\'affaires</span><span><i class="b-enc"></i>Encaissé</span><span><i class="b-dep"></i>Dépenses</span></div></div>' +
    '<div class="carte carte-pad"><h2>Dépenses par catégorie</h2>' + (cats.length ? cats.map(([n, v_]) => '<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;gap:8px"><span>' + esc(n) + '</span><span class="num">' + fcfa(v_) + '</span></div><div class="progression" style="margin-top:4px"><i style="width:' + Math.round(v_ / totCat * 100) + '%"></i></div></div>').join('') : '<p class="muet" style="margin:0">Aucune dépense ce mois.</p>') + '</div></div>';
}
function finTresorerie(k) {
  const s = soldesComptes(), tot = COMPTES.reduce((x, c) => x + s[c].solde, 0), ecrit = ecrireModule('finances');
  const mv = S.data.tresorerie.filter(t => t.type !== 'init').slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 40);
  return (ecrit ? '<div class="actions" style="margin-bottom:14px">' + btn('Transfert entre comptes', 'tr-transfert', 'btn-orange', 'livraison') + btn('Apport', 'tr-apport', 'btn-clair', 'entree') + btn('Retrait / prélèvement', 'tr-retrait', 'btn-clair', 'sortie') + btn('Soldes de départ', 'tr-init', 'btn-clair', 'reglages') + '</div>' : '') +
    '<div class="grille g3" style="margin-bottom:16px">' + COMPTES.map(c => '<div class="carte carte-pad compte"><div class="muet">' + esc(c) + '</div><div class="compte-solde" style="color:' + (s[c].solde < 0 ? 'var(--rouge)' : 'inherit') + '">' + fcfa(s[c].solde) + '</div><div class="muet">départ ' + fcfa(s[c].init) + ' · entrées ' + fcfa(s[c].entrees) + ' · sorties ' + fcfa(s[c].sorties) + '</div></div>').join('') + '</div>' +
    '<div class="info"><b>Trésorerie totale théorique : ' + fcfa(tot) + '</b>. Comparez chaque solde avec la réalité (billets en caisse, solde Wave ou Orange Money, relevé bancaire) : un écart révèle un oubli de saisie.' + (COMPTES.some(c => s[c].solde < 0) ? ' <b style="color:var(--rouge)">Un solde négatif signale une dépense saisie sur le mauvais compte ou un solde de départ manquant.</b>' : '') + '</div>' +
    '<div class="carte carte-pad"><h2>Transferts, apports et retraits</h2>' + (mv.length ? mv.map(t => '<div class="ligne-liste" style="cursor:default"><div><b>' + (t.type === 'transfert' ? esc(t.de) + ' → ' + esc(t.vers) : t.type === 'apport' ? 'Apport sur ' + esc(t.compte) : 'Retrait de ' + esc(t.compte)) + '</b><div class="muet">' + (t.date ? dfmt(new Date(t.date + 'T00:00')) : '') + (t.motif ? ' · ' + esc(t.motif) : '') + ' · ' + esc(t.par || '') + '</div></div><span class="num fort" style="color:' + (t.type === 'retrait' ? 'var(--rouge)' : t.type === 'apport' ? 'var(--vert)' : 'inherit') + '">' + (t.type === 'retrait' ? '−' : t.type === 'apport' ? '+' : '') + fcfa(t.montant) + '</span></div>').join('') : '<p class="muet" style="margin:0">Aucun mouvement. Exemple : verser la recette en espèces à la banque, ou recharger Wave depuis la caisse.</p>') + '</div>';
}
function finCreances() {
  const auj = debutJour(new Date()), cmds = S.data.commandes.filter(c => c.type === 'commande' && c.statut !== 'annulée' && reste(c) > 0);
  const age = c => Math.floor((auj - debutJour(c.dateLivraison && c.origine === 'abonnement' ? new Date(c.dateLivraison + 'T00:00') : (toDate(c.createdAt) || new Date()))) / 864e5);
  const tranches = [[0, 30, '0 à 30 jours', 'b-vert'], [31, 60, '31 à 60 jours', 'b-orange'], [61, 1e9, 'Plus de 60 jours', 'b-rouge']];
  const parCli = {}; cmds.forEach(c => { const x = parCli[c.clientNom] = parCli[c.clientNom] || { n: 0, t: 0, vieux: 0, tel: c.clientTel, ids: [] }; x.n++; x.t += reste(c); x.vieux = Math.max(x.vieux, age(c)); x.ids.push(c.id); });
  const ds = dettes(), parF = {}; ds.forEach(a => { const f = a.fournisseur || 'Fournisseur non précisé'; (parF[f] = parF[f] || []).push(a); });
  return '<div class="grille g3" style="margin-bottom:16px">' + tranches.map(([a, b, l, cl]) => { const l_ = cmds.filter(c => age(c) >= a && age(c) <= b); return '<div class="carte carte-pad"><div class="muet">' + l + '</div><div class="compte-solde">' + fcfa(l_.reduce((s, c) => s + reste(c), 0)) + '</div>' + badge(l_.length + ' facture(s)', cl) + '</div>'; }).join('') + '</div>' +
    '<div class="grille g2"><div class="carte carte-pad"><h2>Créances clients</h2>' + (Object.keys(parCli).length ? Object.entries(parCli).sort((a, b) => b[1].t - a[1].t).map(([n, x]) => '<div class="ligne-liste" data-act="voir-commande" data-id="' + x.ids[0] + '"><div><b>' + esc(n) + '</b><div class="muet">' + x.n + ' facture(s) · la plus ancienne : ' + x.vieux + ' jours</div></div><span class="num fort" style="color:' + (x.vieux > 60 ? 'var(--rouge)' : 'inherit') + '">' + fcfa(x.t) + '</span></div>').join('') : '<p class="muet" style="margin:0">Aucune créance : tout est encaissé.</p>') + '</div>' +
    '<div class="carte carte-pad"><h2>Dettes fournisseurs</h2><p class="muet" style="margin-top:-6px">Achats de stock enregistrés « non payés ».</p>' + (Object.keys(parF).length ? Object.entries(parF).map(([f, l]) => '<div class="ligne-liste" style="cursor:default"><div><b>' + esc(f) + '</b><div class="muet">' + l.map(a => esc(a.articleNom) + ' (' + dfmt(toDate(a.createdAt)) + ')').join(', ') + '</div></div><div style="display:flex;gap:8px;align-items:center"><span class="num fort">' + fcfa(l.reduce((s, a) => s + num(a.montant), 0)) + '</span>' + (ecrireModule('finances') ? '<button class="btn btn-orange btn-petit" data-act="dette-regler" data-k="' + esc(f) + '">Régler</button>' : '') + '</div></div>').join('') : '<p class="muet" style="margin:0">Aucune dette fournisseur.</p>') + '</div></div>';
}
function finBudget(k) {
  const an = k.split('-')[0], b = S.data.budgets.find(x => x.id === an) || { poles: {} }, c = chiffresMois(k), ecrit = ecrireModule('finances');
  const cumul = (() => { const r = {}; POLES.forEach(p => { r[p] = { ca: 0, dep: 0 }; }); for (let m = 1; m <= +k.split('-')[1]; m++) { const x = chiffresMois(an + '-' + String(m).padStart(2, '0')); Object.entries(x.P).forEach(([p, v_]) => { r[p] = r[p] || { ca: 0, dep: 0 }; r[p].ca += v_.ca; r[p].dep += v_.dep; }); } return r; })();
  const nbM = +k.split('-')[1], ecart = (r, p) => p ? Math.round((r - p) / p * 100) : null, pct = (r, p) => { const e = ecart(r, p); return e == null ? '<span class="muet">—</span>' : '<span style="color:' + (e >= 0 ? 'var(--vert)' : 'var(--rouge)') + '">' + (e >= 0 ? '+' : '') + e + ' %</span>'; };
  const pctDep = (r, p) => { const e = ecart(r, p); return e == null ? '<span class="muet">—</span>' : '<span style="color:' + (e <= 0 ? 'var(--vert)' : 'var(--rouge)') + '">' + (e >= 0 ? '+' : '') + e + ' %</span>'; };
  return (ecrit ? '<div class="actions" style="margin-bottom:14px">' + btn('Budget ' + an, 'bud-edit', 'btn-orange', 'modifier', ' data-k="' + an + '"') + '</div>' : '') +
    (Object.keys(b.poles || {}).length ? '<div class="carte tableau-wrap" style="margin-bottom:16px"><table class="tab tab-pile"><thead><tr><th>Pôle · ' + esc(MOIS_LONG[nbM - 1]) + '</th><th class="num">CA prévu</th><th class="num">CA réel</th><th class="num">Écart</th><th class="num">Dépenses prévues</th><th class="num">Dépenses réelles</th><th class="num">Écart</th></tr></thead><tbody>' +
      POLES.map(p => { const pb = (b.poles || {})[p] || {}, x = c.P[p] || { ca: 0, dep: 0 }; return '<tr><td><b>' + esc(p) + '</b></td><td class="num">' + fcfa(pb.ca) + '</td><td class="num">' + fcfa(x.ca) + '</td><td class="num">' + pct(x.ca, num(pb.ca)) + '</td><td class="num">' + fcfa(pb.dep) + '</td><td class="num">' + fcfa(x.dep) + '</td><td class="num">' + pctDep(x.dep, num(pb.dep)) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="carte tableau-wrap"><table class="tab tab-pile"><thead><tr><th>Cumul janvier → ' + esc(MOIS_LONG[nbM - 1]) + ' ' + an + '</th><th class="num">CA prévu</th><th class="num">CA réel</th><th class="num">Dépenses prévues</th><th class="num">Dépenses réelles</th><th class="num">Résultat réel</th></tr></thead><tbody>' +
      POLES.map(p => { const pb = (b.poles || {})[p] || {}, x = cumul[p] || { ca: 0, dep: 0 }; return '<tr><td><b>' + esc(p) + '</b></td><td class="num">' + fcfa(num(pb.ca) * nbM) + '</td><td class="num">' + fcfa(x.ca) + '</td><td class="num">' + fcfa(num(pb.dep) * nbM) + '</td><td class="num">' + fcfa(x.dep) + '</td><td class="num"><b>' + fcfa(x.ca - x.dep) + '</b></td></tr>'; }).join('') + '</tbody></table></div>'
      : '<div class="carte">' + vide('rapports', 'Pas encore de budget pour ' + an, 'Fixez un objectif mensuel de chiffre d\'affaires et un plafond de dépenses par pôle : l\'application compare chaque mois le prévu et le réel.', ecrit ? btn('Établir le budget ' + an, 'bud-edit', 'btn-orange', 'plus', ' data-k="' + an + '"') : '') + '</div>');
}
function finComptable(k) {
  const fac = S.data.factures.filter(f => f.type === 'facture'), parAn = {};
  fac.forEach(f => { const m = /^FAC-(\d{4})-(\d+)$/.exec(f.numero || ''); if (m) (parAn[m[1]] = parAn[m[1]] || []).push(+m[2]); });
  const controle = Object.entries(parAn).map(([a, l]) => { l.sort((x, y) => x - y); const trous = []; for (let i = 1; i <= l[l.length - 1]; i++) if (l.indexOf(i) < 0) trous.push(i); const doubles = l.filter((x, i) => l.indexOf(x) !== i); return { a, n: l.length, max: l[l.length - 1], trous, doubles }; });
  const e = ent();
  return '<div class="grille g2"><div class="carte carte-pad"><h2>Exports Excel pour le comptable</h2><p class="muet" style="margin-top:-6px">Un vrai fichier Excel (.xlsx) avec un onglet par journal, pour le mois choisi ou toute l\'année.</p>' +
    '<div class="actions">' + btn('Dossier du mois (' + libMoisCourt(k) + ')', 'xl-mois', 'btn-orange', 'telecharger') + btn('Dossier de l\'année ' + k.split('-')[0], 'xl-an', 'btn-clair', 'telecharger') + '</div>' +
    '<p class="muet" style="margin:12px 0 0">Onglets : ventes et avoirs, encaissements, dépenses, achats et dettes, trésorerie, résultat par pôle.</p></div>' +
    '<div class="carte carte-pad"><h2>Contrôle de la numérotation des factures</h2>' + (controle.length ? controle.map(x => '<div class="ligne-liste" style="cursor:default"><div><b>' + x.a + '</b><div class="muet">' + x.n + ' facture(s), de FAC-' + x.a + '-0001 à FAC-' + x.a + '-' + String(x.max).padStart(4, '0') + '</div></div>' + (x.trous.length || x.doubles.length ? badge((x.trous.length ? x.trous.length + ' numéro(s) manquant(s)' : '') + (x.doubles.length ? ' doublon(s)' : ''), 'b-rouge') : badge('Continue, sans trou', 'b-vert')) + '</div>' + (x.trous.length ? '<p class="muet" style="margin:4px 0 8px">Manquants : ' + x.trous.slice(0, 20).map(n => 'FAC-' + x.a + '-' + String(n).padStart(4, '0')).join(', ') + '</p>' : '')).join('') : '<p class="muet" style="margin:0">Aucune facture émise.</p>') + '</div>' +
    '<div class="carte carte-pad"><h2>Mentions légales des documents</h2><div class="detail-grille"><div><span>Raison sociale</span>' + esc(e.nom) + '</div><div><span>RCCM</span>' + esc(e.rccm || '—') + '</div><div><span>N° compte contribuable</span>' + esc(e.ncc || '—') + '</div><div><span>Régime fiscal</span>' + esc(e.regime || '—') + '</div><div><span>Banque / RIB</span>' + esc(e.banque || '—') + '</div><div><span>Mention fiscale</span>' + esc(e.mentionFiscale || '—') + '</div></div>' +
    (estAdmin() ? btn('Modifier les mentions légales', 'mentions', 'btn-clair', 'modifier') : '') + '</div></div>';
}

/* ----- Formulaires de trésorerie, budget, dettes, mentions ----- */
function formTresorerie(type) {
  const titres = { transfert: 'Transfert entre comptes', apport: 'Apport de fonds', retrait: 'Retrait / prélèvement', init: 'Soldes de départ des comptes' };
  const s = soldesComptes();
  modal({ titre: titres[type],
    corps: '<form id="f-tr">' + (type === 'init' ? '<div class="info">Saisissez ce qu\'il y avait sur chaque compte <b>avant</b> le premier encaissement enregistré dans l\'application.</div>' + COMPTES.map(c => champ(c, input('i_' + cleLieu(c), (S.data.tresorerie.find(t => t.type === 'init' && t.compte === c) || {}).montant || '', 'inputmode="numeric" placeholder="0"'))).join('') :
      (type === 'transfert' ? '<div class="ligne-champs">' + champ('Depuis', select('de', COMPTES.map(c => ({ v: c, l: c + ' (' + fcfa(s[c].solde) + ')' })), 'Caisse espèces')) + champ('Vers', select('vers', COMPTES, 'Banque')) + '</div>' : champ('Compte', select('compte', COMPTES, type === 'apport' ? 'Banque' : 'Caisse espèces'))) +
      '<div class="ligne-champs">' + champ('Montant (F)', input('montant', '', 'inputmode="numeric" required')) + champ('Date', input('date', isoJour(new Date()), 'type="date"')) + '</div>' +
      champ('Motif', input('motif', '', 'placeholder="' + (type === 'transfert' ? 'Ex. : versement de la recette à la banque' : type === 'apport' ? 'Ex. : apport du PDG, prêt bancaire' : 'Ex. : prélèvement du gérant, remboursement d\'emprunt') + '"'))) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-tr">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-tr', el).onclick = async () => { const f = $('#f-tr', el);
      if (type === 'init') { const b = db.batch(); COMPTES.forEach(c => b.set(db.collection('tresorerie').doc('init_' + cleLieu(c)), { type: 'init', compte: c, montant: num(v(f, 'i_' + cleLieu(c))), par: S.profil.nom, createdAt: now() })); await ecrire(b.commit(), 'Soldes de départ enregistrés'); journaliser('prix', 'Soldes de départ de trésorerie enregistrés'); fermer(); return; }
      const d = { type, montant: num(v(f, 'montant')), date: v(f, 'date'), motif: v(f, 'motif'), par: S.profil.nom, createdAt: now() };
      if (type === 'transfert') { d.de = v(f, 'de'); d.vers = v(f, 'vers'); if (d.de === d.vers) return toast('Choisissez deux comptes différents.', true); } else d.compte = v(f, 'compte');
      if (!(d.montant > 0)) return toast('Indiquez le montant.', true);
      await ecrire(db.collection('tresorerie').add(d), 'Mouvement enregistré'); journaliser('prix', titres[type] + ' · ' + fcfa(d.montant) + (d.motif ? ' · ' + d.motif : '')); fermer(); }; } });
}
function formBudget(an) {
  const b = S.data.budgets.find(x => x.id === an) || { poles: {} };
  modal({ titre: 'Budget mensuel ' + an, large: true,
    corps: '<div class="info">Pour chaque pôle : l\'objectif de chiffre d\'affaires <b>par mois</b> et le plafond de dépenses <b>par mois</b>. Laissez à 0 les pôles pas encore actifs.</div><form id="f-bud">' + POLES.map(p => '<div class="ligne-champs"><div class="champ"><label>' + esc(p) + ' · CA par mois (F)</label>' + input('ca_' + cleLieu(p), ((b.poles || {})[p] || {}).ca || '', 'inputmode="numeric" placeholder="0"') + '</div><div class="champ"><label>Dépenses par mois (F)</label>' + input('dep_' + cleLieu(p), ((b.poles || {})[p] || {}).dep || '', 'inputmode="numeric" placeholder="0"') + '</div></div>').join('') + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-bud">' + I('ok') + 'Enregistrer le budget</button>',
    ouvert: (el, fermer) => { $('#b-bud', el).onclick = async () => { const f = $('#f-bud', el), poles = {}; POLES.forEach(p => { poles[p] = { ca: num(v(f, 'ca_' + cleLieu(p))), dep: num(v(f, 'dep_' + cleLieu(p))) }; });
      await ecrire(db.collection('budgets').doc(an).set({ annee: an, poles, par: S.profil.nom, updatedAt: now() }), 'Budget ' + an + ' enregistré'); journaliser('prix', 'Budget ' + an + ' mis à jour'); fermer(); }; } });
}
function formRegler(fournisseur) {
  const l = dettes().filter(a => (a.fournisseur || 'Fournisseur non précisé') === fournisseur), tot = l.reduce((s, a) => s + num(a.montant), 0);
  modal({ titre: 'Régler ' + fournisseur, corps: '<div class="info">' + l.length + ' achat(s) non payé(s) : <b>' + fcfa(tot) + '</b>.</div><form id="f-rg">' + champ('Mode de paiement', select('mode', MODES, 'Espèces')) + '</form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-rg">' + I('ok') + 'Enregistrer le règlement</button>',
    ouvert: (el, fermer) => { $('#b-rg', el).onclick = async () => { const mode = v($('#f-rg', el), 'mode'), b = db.batch();
      l.forEach(a => { b.update(db.collection('achats').doc(a.id), { paye: true, regle: true, regleLe: new Date().toISOString() }); b.set(db.collection('depenses').doc(), { libelle: 'Règlement fournisseur ' + fournisseur + ' · ' + a.articleNom, montant: num(a.montant), categorie: /encre|toner/i.test(a.articleNom || '') ? 'Encre & toner' : 'Papier & consommables', mode, achatId: a.id, date: TS.now(), par: S.profil.nom, createdAt: now() }); });
      await ecrire(b.commit(), 'Fournisseur réglé'); fermer(); }; } });
}
function formMentions() {
  const e = ent();
  modal({ titre: 'Mentions légales', corps: '<form id="f-ml">' + champ('RCCM', input('rccm', e.rccm, 'placeholder="CI-ABJ-…"')) + champ('N° de compte contribuable (NCC)', input('ncc', e.ncc)) + champ('Régime fiscal', select('regime', ['', 'Taxe d\'État de l\'entreprenant (TEE)', 'Régime des microentreprises (RME)', 'Régime simplifié d\'imposition (RSI)', 'Régime normal d\'imposition (RNI)'], e.regime || '')) +
    champ('Banque et RIB (affichés sur les factures)', input('banque', e.banque)) + champ('Mention fiscale sur les factures', input('mentionFiscale', e.mentionFiscale, 'placeholder="Ex. : TVA non applicable"')) + '</form><p class="muet">Vérifiez ces mentions avec votre comptable : elles dépendent de votre régime fiscal.</p>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-ml">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-ml', el).onclick = async () => { const f = $('#f-ml', el), d = {}; ['rccm', 'ncc', 'regime', 'banque', 'mentionFiscale'].forEach(x => d[x] = v(f, x));
      await ecrire(db.collection('parametres').doc('entreprise').set(d, { merge: true }), 'Mentions enregistrées'); S.params = Object.assign({}, S.params, d); fermer(); page(); }; } });
}

/* ============ Écriture d'un vrai fichier Excel (.xlsx) sans bibliothèque ============ */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(fichiers) {
  const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
  const u16 = n => [n & 255, (n >>> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  fichiers.forEach(([nom, txt]) => {
    const nb = enc.encode(nom), data = enc.encode(txt), crc = crc32(data);
    const loc = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nb.length), ...u16(0)]);
    parts.push(loc, nb, data);
    cent.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
    off += loc.length + nb.length + data.length;
  });
  const tailleC = cent.reduce((s, p) => s + p.length, 0);
  const fin = new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(fichiers.length), ...u16(fichiers.length), ...u32(tailleC), ...u32(off), ...u16(0)]);
  return new Blob(parts.concat(cent, [fin]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xe = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const colL = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
/* feuilles : [{ nom, entetes, lignes, largeurs }] ; les nombres sont écrits en nombres (sommes possibles dans Excel) */
function xlsx(nomFichier, feuilles) {
  const sheet = f => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    '<cols>' + f.entetes.map((h, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + ((f.largeurs || [])[i] || Math.max(12, Math.min(45, h.length + 4))) + '" customWidth="1"/>').join('') + '</cols><sheetData>' +
    [f.entetes].concat(f.lignes).map((l, r) => '<row r="' + (r + 1) + '">' + l.map((v_, c) => { const ref = colL(c) + (r + 1);
      if (typeof v_ === 'number' && isFinite(v_)) return '<c r="' + ref + '" s="' + (r === 0 ? 1 : Number.isInteger(v_) ? 2 : 3) + '"><v>' + v_ + '</v></c>';
      return '<c r="' + ref + '" t="inlineStr"' + (r === 0 ? ' s="1"' : '') + '><is><t xml:space="preserve">' + xe(v_) + '</t></is></c>'; }).join('') + '</row>').join('') +
    '</sheetData>' + (f.lignes.length ? '<autoFilter ref="A1:' + colL(f.entetes.length - 1) + (f.lignes.length + 1) + '"/>' : '') + '</worksheet>';
  const noms = feuilles.map((f, i) => xe(String(f.nom).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31)) || 'Feuille' + (i + 1));
  const fichiers = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + feuilles.map((f, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + noms.map((n, i) => '<sheet name="' + n + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + feuilles.map((f, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (feuilles.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF111111"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
  ].concat(feuilles.map((f, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', sheet(f)]));
  const blob = zipStore(fichiers), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nomFichier; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  return blob;
}
/* Dossier comptable d'une période */
function dossierComptable(d0, d1, lib) {
  const dans = d => d && d >= d0 && d < d1, cmdById = {}; S.data.commandes.forEach(c => { cmdById[c.id] = c; });
  const fac = S.data.factures.filter(f => dans(toDate(f.date || f.createdAt))).sort((a, b) => String(a.numero).localeCompare(String(b.numero)));
  const pay = S.data.paiements.filter(p => dans(datePay(p))).sort((a, b) => datePay(a) - datePay(b));
  const dep = S.data.depenses.filter(d => dans(dateDep(d))).sort((a, b) => dateDep(a) - dateDep(b));
  const ach = S.data.achats.filter(a => dans(toDate(a.createdAt)));
  const s = soldesComptes(d1), s0 = soldesComptes(d0);
  const mois = []; for (let k = moisCle(d0); k < moisCle(d1); k = decalerMois(k, 1)) mois.push(chiffresMois(k));
  const feuilles = [
    { nom: 'Ventes et avoirs', entetes: ['Date', 'N° pièce', 'Type', 'Client', 'Commande', 'Pôle', 'Montant'], largeurs: [12, 16, 10, 32, 16, 22, 14],
      lignes: fac.map(f => [dfmt(toDate(f.date || f.createdAt)), f.numero, f.type === 'avoir' ? 'Avoir' : 'Facture', f.clientNom, f.commandeNumero || '', f.pole || poleCmd(cmdById[f.commandeId]), f.type === 'avoir' ? -num(f.montant) : num(f.total)]) },
    { nom: 'Encaissements', entetes: ['Date', 'Commande', 'Client', 'Pôle', 'Compte', 'Mode', 'Objet', 'Montant', 'Encaissé par'], largeurs: [16, 16, 30, 22, 16, 14, 30, 14, 20],
      lignes: pay.map(p => [dhfmt(datePay(p)), p.numero, p.clientNom, poleCmd(cmdById[p.commandeId]), compteDe(p.mode), p.mode, p.note || '', num(p.montant), p.par || '']) },
    { nom: 'Dépenses', entetes: ['Date', 'Libellé', 'Catégorie', 'Pôle', 'Compte', 'Mode', 'Montant', 'Saisi par'], largeurs: [16, 45, 22, 22, 16, 14, 14, 20],
      lignes: dep.map(d => [dhfmt(dateDep(d)), d.libelle, d.categorie || '', poleDep(d), compteDe(d.mode), d.mode || '', num(d.montant), d.par || '']) },
    { nom: 'Achats et dettes', entetes: ['Date', 'Article', 'Fournisseur', 'Quantité', 'Unité', 'Prix unitaire', 'Montant', 'Payé'], largeurs: [12, 32, 26, 10, 10, 14, 14, 8],
      lignes: ach.map(a => [dfmt(toDate(a.createdAt)), a.articleNom, a.fournisseur || '', num(a.quantite), a.unite || '', num(a.prixUnitaire), num(a.montant), a.paye === false && !a.regle ? 'Non' : 'Oui']) },
    { nom: 'Trésorerie', entetes: ['Compte', 'Solde au début', 'Solde à la fin', 'Variation'], largeurs: [20, 16, 16, 16], lignes: COMPTES.map(c => [c, s0[c].solde, s[c].solde, s[c].solde - s0[c].solde]).concat([['TOTAL', COMPTES.reduce((x, c) => x + s0[c].solde, 0), COMPTES.reduce((x, c) => x + s[c].solde, 0), COMPTES.reduce((x, c) => x + s[c].solde - s0[c].solde, 0)]]) },
    { nom: 'Résultat par pôle', entetes: ['Mois', 'Pôle', 'Chiffre d\'affaires', 'Encaissé', 'Dépenses', 'Résultat'], largeurs: [12, 24, 16, 16, 16, 16],
      lignes: mois.reduce((l, m) => l.concat(Object.entries(m.P).filter(([p, x]) => x.ca || x.enc || x.dep).map(([p, x]) => [libMoisCourt(m.k), p, x.ca, x.enc, x.dep, x.ca - x.dep])), []) }
  ];
  xlsx('DG-dossier-comptable-' + lib + '.xlsx', feuilles);
  journaliser('facture', 'Export du dossier comptable ' + lib);
}

/* ============ Aide contextuelle « ? » ============ */
/* Chaque entrée : [libellés (début du texte affiché), titre, explication HTML, contexte facultatif (expression sur le titre de la fenêtre ou la page)] */
const AIDE = [
  /* ---------- Paramètres de calcul des prix ---------- */
  [['Coût de la main-d\'œuvre'], 'Coût de la main-d\'œuvre', '<p>C\'est ce que vous coûte <b>une heure de travail</b> d\'un employé à l\'atelier (salaire et charges divisés par les heures travaillées).</p><p>L\'application le multiplie par le temps passé sur chaque travail (temps par exemplaire, temps fixe, finitions).</p><p class="ex">Exemple : un employé payé 120 000 F par mois pour environ 180 heures coûte à peu près 700 F de l\'heure. Si vous voulez compter aussi votre propre travail, mettez 1 500 F.</p>'],
  [['Frais généraux'], 'Frais généraux (%)', '<p>Ce sont les dépenses qu\'on ne peut pas attribuer à un travail précis : <b>électricité, loyer, entretien et usure des machines, internet</b>.</p><p>Ce pourcentage est ajouté au coût des matières et de la main-d\'œuvre pour obtenir le vrai <b>coût de revient</b>.</p><p class="ex">Exemple : 10 % signifie qu\'un travail qui consomme 1 000 F de papier, d\'encre et de temps coûte en réalité 1 100 F.</p><p>Conseil : 10 à 15 % pour une petite imprimerie.</p>'],
  [['Marge générale'], 'Marge générale (%)', '<p>C\'est votre <b>bénéfice</b>, ajouté au coût de revient pour obtenir le <b>prix conseillé</b>.</p><p class="ex">Exemple : coût de revient 1 000 F, marge 35 % → prix conseillé 1 350 F (arrondi).</p><p>Elle s\'applique à tous les services, sauf ceux qui ont leur propre « marge spécifique » dans leur recette.</p><p>Conseil : 30 à 50 % pour l\'impression courante. Une marge trop basse ne couvre pas les imprévus (panne, papier gâché, impayés).</p>'],
  [['Marge minimale', 'Prix plancher'], 'Marge minimale (prix plancher)', '<p>C\'est la <b>limite en dessous de laquelle personne ne peut vendre</b> sans votre accord.</p><p>Prix plancher = coût de revient + cette marge minimale.</p><p>Si un caissier accorde une remise qui fait passer le prix sous ce plancher, l\'application le signale et envoie une <b>demande d\'accord</b> dans votre Espace PDG. La commande attend votre décision.</p><p class="ex">Exemple : coût 1 000 F, marge minimale 10 % → personne ne peut vendre à moins de 1 100 F sans votre accord.</p>'],
  [['Gâche de papier'], 'Gâche de papier (%)', '<p>La <b>gâche</b>, ce sont les feuilles perdues : essais de réglage, bourrages, impressions ratées.</p><p>L\'application ajoute ce pourcentage de feuilles au calcul du papier et de l\'encre, pour que ces pertes soient payées par le client et non par vous.</p><p class="ex">Exemple : 3 % sur 500 feuilles → 515 feuilles comptées. Pour une seule photocopie, rien n\'est ajouté.</p>'],
  [['Majoration urgence'], 'Majoration urgence (%)', '<p>Supplément appliqué quand le client coche <b>« Urgent »</b> au comptoir (travail à livrer le jour même ou à faire passer avant les autres).</p><p class="ex">Exemple : 25 % → un travail de 10 000 F devient 12 500 F en urgence.</p>'],
  [['Arrondi des prix'], 'Arrondi des prix', '<p>Les prix calculés tombent rarement juste (ex. 1 337 F). L\'application les <b>arrondit vers le haut</b> pour faciliter la monnaie.</p><p>Pour les petits montants (une photocopie, une page), elle arrondit plus finement (au 5 F ou au 25 F) pour ne pas gonfler les petits prix.</p><p class="ex">Exemple : arrondi au 50 F → 1 337 F devient 1 350 F.</p>'],
  [['Acompte conseillé'], 'Acompte conseillé (%)', '<p>La part du prix que vous demandez au client <b>avant de commencer</b> le travail. L\'application la propose automatiquement au comptoir.</p><p class="ex">Exemple : 50 % sur une commande de 40 000 F → l\'application suggère un acompte de 20 000 F.</p><p>Conseil : exigez toujours un acompte pour les gros travaux et les travaux personnalisés (le client ne peut pas les refuser après impression).</p>'],

  /* ---------- Fiche d'un service (recette) ---------- */
  [['Nom du service'], 'Nom du service', '<p>Le nom tel que le caissier le verra au comptoir et tel qu\'il apparaîtra sur le devis et la facture.</p><p class="ex">Exemple : « Bulletin scolaire A4 », « Carte de visite », « Reliure spirale ».</p>'],
  [['Famille'], 'Famille', '<p>Le rayon où le service est rangé au comptoir et dans le catalogue. Il sert aussi aux statistiques (quelles familles rapportent le plus).</p><p class="ex">Exemple : Cartes, Documents scolaires, Mémoires et rapports.</p>', /service|catalogue/],
  [['Unité de vente'], 'Unité de vente', '<p>Ce que le client achète et ce que vous comptez sur la facture.</p><p class="ex">Exemple : « page » pour la photocopie, « exemplaire » pour un mémoire, « carte » pour une carte de visite, « boîte de 100 ».</p><p>Si l\'unité est « page » et que le nombre de pages est variable, le prix public est compté par page.</p>'],
  [['Prix public par unité'], 'Prix public par unité', '<p>Le prix que <b>vous</b> décidez d\'afficher au client, par unité.</p><p><b>Laissez vide</b> pour que l\'application utilise le <b>prix conseillé</b> calculé à partir de la recette (coût + marge). C\'est recommandé tant que vous n\'avez pas de prix habituel.</p><p>Si vous le remplissez, le comptoir utilisera ce prix, et le calculateur vous montrera si votre marge reste bonne.</p><p class="ex">Exemple : vous vendez la photocopie 25 F partout en ville → mettez 25.</p>'],
  [['Prix couleur par unité'], 'Prix couleur par unité', '<p>Le prix public quand le client choisit la <b>couleur</b>, si ce service existe en noir et blanc et en couleur.</p><p>Laissez vide pour que l\'application calcule le prix couleur à partir du coût de l\'encre couleur.</p><p class="ex">Exemple : photocopie 25 F en noir et blanc, 150 F en couleur.</p>'],
  [['Visible au comptoir'], 'Visible au comptoir', '<p><b>Oui</b> : le service apparaît au comptoir et peut être vendu.</p><p><b>Non</b> : il est masqué mais pas supprimé (son historique de ventes est conservé). Utile pour un service que vous ne proposez plus, ou un ancien produit remplacé.</p>'],
  [['Tarif dégressif'], 'Tarif dégressif', '<p>Un prix plus bas quand le client commande en <b>grande quantité</b>. Facultatif.</p><p class="ex">Exemple : 25 F la page jusqu\'à 99 ; à partir de 100 pages : 20 F ; à partir de 1 000 : 15 F.</p><p>Remplissez la quantité minimum à gauche et le prix unitaire à droite. Le comptoir choisit tout seul le bon palier.</p>'],
  [['Recette et calcul du coût de revient'], 'La recette d\'un service', '<p>La <b>recette</b> décrit ce qu\'il faut pour fabriquer <b>un exemplaire</b> : quel papier, quelle encre, quels consommables (pochette, spirale…), combien de minutes de travail.</p><p>Grâce à elle, l\'application :</p><ul><li>calcule le <b>coût de revient</b> exact et le <b>prix conseillé</b> ;</li><li><b>retire automatiquement du stock</b> ce qui est consommé à chaque commande ;</li><li>vous prévient si un prix est vendu à perte.</li></ul><p>Les services DG installés ont déjà leur recette. Vous ne les modifiez que si votre façon de travailler est différente.</p>'],
  [['Format fini'], 'Format fini', '<p>Le format du document une fois terminé (après coupe). Il s\'affiche sur la fiche technique pour l\'atelier.</p><p class="ex">Exemple : A4, A5, 85 × 55 mm pour une carte de visite.</p>'],
  [['Exemplaires par feuille'], 'Exemplaires par feuille (poses)', '<p>Combien d\'exemplaires on imprime <b>sur une seule feuille</b> avant de couper.</p><p class="ex">Exemple : 10 cartes de visite tiennent sur une feuille A4 → mettez 10. Une feuille donne alors 10 cartes : le papier et l\'encre sont divisés par 10.</p><p>Pour un document A4 imprimé sur du A4 : 1.</p>'],
  [['Coefficient page'], 'Coefficient page', '<p>Sert à compter l\'encre quand on imprime sur un format plus grand que l\'A4.</p><p><b>1</b> = une page A4. <b>2</b> = une page A3 (deux fois plus grande, donc deux fois plus d\'encre).</p><p>Laissez 1 dans presque tous les cas.</p>'],
  [['Marge spécifique'], 'Marge spécifique', '<p>Une marge propre à ce service, si elle doit être différente de la marge générale.</p><p><b>Vide</b> = la marge générale s\'applique.</p><p class="ex">Exemple : vous acceptez une petite marge sur la photocopie (15 %) mais une grosse sur les cartes de visite personnalisées (60 %).</p>'],
  [['Nombre de pages variable'], 'Nombre de pages variable', '<p>Cochez si le client indique un <b>nombre de pages</b> à chaque commande (mémoire, rapport, livre, photocopie d\'un document).</p><p>Le comptoir demandera alors « combien de pages ? » en plus de la quantité.</p>'],
  [['Recto-verso possible'], 'Recto-verso possible', '<p>Cochez si ce service peut être imprimé des deux côtés de la feuille. Le comptoir proposera l\'option, et le calcul utilisera deux fois moins de papier (mais autant d\'encre).</p>'],
  [['Couleur par défaut'], 'Couleur par défaut', '<p>Cochez si ce service est presque toujours imprimé en couleur (cartes, affiches). Le comptoir proposera la couleur d\'office ; le caissier peut toujours changer.</p>'],
  [['Papiers possibles'], 'Papiers possibles', '<p>Les papiers que le client peut choisir pour ce service. Le premier coché est proposé par défaut.</p><p>Chaque papier vient de <b>Stock et achats</b> avec son prix à la feuille : c\'est ce prix qui entre dans le coût de revient.</p><p class="ex">Exemple : pour une carte de visite, cochez « Bristol 250 g » et « Papier couché 300 g ».</p>'],
  [['Impression noir et blanc'], 'Impression noir et blanc', '<p>L\'article de stock qui représente <b>l\'encre ou le toner noir</b>, compté à la page.</p><p>Son prix par page vient de vos achats (prix de la cartouche ÷ nombre de pages qu\'elle imprime).</p>'],
  [['Impression couleur'], 'Impression couleur', '<p>L\'article de stock qui représente <b>l\'encre ou les toners couleur</b>, compté à la page.</p><p>Laissez « Aucun » si ce service n\'est jamais en couleur.</p>'],
  [['Consommables par exemplaire'], 'Consommables par exemplaire', '<p>Tout ce qui est utilisé pour <b>un exemplaire</b>, en dehors du papier et de l\'encre.</p><p class="ex">Exemple pour un mémoire relié : 1 spirale, 2 couvertures transparentes, 1 dos cartonné.</p><p>Ces quantités sont retirées du stock à chaque commande.</p>'],
  [['Finitions proposées au comptoir'], 'Finitions proposées', '<p>Les options que le client peut ajouter : plastification, reliure, coupe, pelliculage…</p><p>Pour chaque finition : son nom, l\'article de stock consommé (s\'il y en a), la quantité et les minutes de travail <b>par exemplaire</b>.</p><p>Le comptoir affiche une case à cocher pour chacune, et le prix s\'ajuste tout seul.</p>'],
  [['Temps de travail par exemplaire'], 'Temps de travail par exemplaire', '<p>Les minutes nécessaires pour fabriquer <b>un</b> exemplaire (impression, assemblage, découpe…).</p><p>Multiplié par la quantité puis par le coût de l\'heure de main-d\'œuvre.</p><p class="ex">Exemple : relier un mémoire prend 5 minutes → mettez 5.</p>'],
  [['Temps fixe par commande'], 'Temps fixe par commande', '<p>Le temps passé <b>une seule fois</b> par commande, quelle que soit la quantité : réglage de la machine, mise en page, préparation du fichier.</p><p class="ex">Exemple : 15 minutes de mise en page pour des cartes de visite, qu\'on en imprime 100 ou 1 000.</p>'],
  [['Détail du coût de revient'], 'Détail du coût de revient', '<p>Le calcul ligne par ligne : papier, encre, consommables, main-d\'œuvre, puis frais généraux. La somme donne le <b>coût de revient</b>, c\'est-à-dire ce que le travail vous coûte réellement.</p>'],

  /* ---------- Stock et achats ---------- */
  [['Nom de l\'article'], 'Nom de l\'article', '<p>Le nom du consommable tel que vous l\'achetez. Soyez précis pour ne pas confondre.</p><p class="ex">Exemple : « Papier A4 80 g », « Toner noir HP 26A », « Spirale 10 mm ».</p>'],
  [['Catégorie'], 'Catégorie', '<p>Le type d\'article. Il sert à classer le stock et à ranger la dépense dans la bonne catégorie quand vous payez un achat.</p>', /article/],
  [['Catégorie'], 'Catégorie de dépense', '<p>Le type de dépense. Il permet de voir où part l\'argent (rapports, finances, dossier comptable).</p><p class="ex">Exemple : Électricité, Loyer, Salaires, Transport.</p><p>Choisissez « Droits d\'auteur » pour les sommes versées aux auteurs.</p>', /depense/],
  [['Unité de consommation'], 'Unité de consommation', '<p>L\'unité dans laquelle l\'article est <b>utilisé</b> (pas acheté).</p><p class="ex">Exemples : le papier s\'achète en rame mais s\'utilise à la <b>feuille</b>. Le toner s\'achète en cartouche mais s\'utilise à la <b>page</b>. Les spirales s\'utilisent à la <b>pièce</b>.</p>'],
  [['Acheté par'], 'Acheté par (nom du lot)', '<p>Comment vous achetez cet article chez le fournisseur.</p><p class="ex">Exemple : rame, boîte, cartouche, paquet, carton.</p>'],
  [['Unités par lot'], 'Unités par lot', '<p>Combien d\'unités de consommation il y a dans un lot.</p><p class="ex">Exemples : une rame = 500 feuilles. Une boîte de spirales = 100. Une cartouche de toner = le <b>rendement</b> écrit sur la boîte, par exemple 3 100 pages.</p><p>C\'est ce chiffre qui permet de connaître le prix d\'une seule feuille ou d\'une seule page.</p>'],
  [['Prix d\'un lot'], 'Prix d\'un lot', '<p>Ce que vous payez pour <b>un</b> lot (une rame, une cartouche…), sans le transport.</p><p class="ex">Exemple : la rame de papier A4 à 3 500 F.</p>'],
  [['Nombre de lots achetés'], 'Nombre de lots achetés', '<p>Combien de lots vous avez achetés cette fois-ci.</p><p class="ex">Exemple : 5 rames → mettez 5. Le stock augmentera de 5 × 500 = 2 500 feuilles.</p>'],
  [['Transport et frais'], 'Transport et frais', '<p>Le transport, la livraison ou d\'autres frais payés pour cet achat. Ils sont répartis sur chaque unité, pour que le coût de revient soit juste.</p>'],
  [['Fournisseur'], 'Fournisseur', '<p>Le magasin ou la personne qui vous a vendu l\'article. Utile pour retrouver où vous achetez le moins cher et pour suivre vos dettes fournisseurs.</p>'],
  [['Stock de départ'], 'Stock de départ', '<p>Cochez quand vous saisissez ce que vous aviez <b>déjà</b> en magasin avant d\'utiliser l\'application, et qui est déjà payé.</p><p>Le stock et le prix de revient sont mis à jour, mais <b>aucune dépense</b> n\'est enregistrée aujourd\'hui : votre caisse et vos finances restent justes.</p><p class="ex">Exemple : il vous reste 3 rames de papier achetées 3 500 F la rame le mois dernier → 3 lots, 3 500 F, 500 unités par lot, case cochée.</p><p>Pour les vrais achats à partir de maintenant, laissez cette case vide.</p>'],
  [['Payé maintenant'], 'Payé maintenant', '<p><b>Coché</b> : l\'achat est payé tout de suite. L\'application enregistre aussi la dépense dans la caisse (ou le compte choisi).</p><p><b>Décoché</b> : vous achetez à crédit. L\'achat apparaîtra dans les <b>dettes fournisseurs</b> (Finances du groupe).</p>'],
  [['Quantité en stock'], 'Quantité en stock', '<p>Ce que vous avez <b>aujourd\'hui</b> dans le magasin, compté dans l\'unité de consommation.</p><p class="ex">Exemple : 3 rames entamées + 200 feuilles = 1 700 feuilles.</p><p>Ensuite, ne la modifiez plus à la main : elle augmente avec les achats et diminue toute seule avec les commandes.</p>'],
  [['Seuil d\'alerte'], 'Seuil d\'alerte', '<p>La quantité en dessous de laquelle l\'application vous <b>prévient</b> qu\'il faut racheter (alerte rouge à l\'accueil et dans le stock).</p><p class="ex">Exemple : 1 000 feuilles pour le papier A4, soit deux rames.</p><p>Conseil : prévoyez de quoi tenir le temps d\'aller chez le fournisseur.</p>'],
  [['Valeur du stock'], 'Valeur du stock', '<p>Ce que vaut tout ce qui est dans votre magasin, au prix où vous l\'avez acheté. C\'est de l\'argent « immobilisé » sur les étagères.</p>'],
  [['Nouveau coût moyen'], 'Coût moyen (CMUP)', '<p>Quand vous rachetez un article à un prix différent, l\'application calcule un <b>prix moyen</b> entre ce qui reste en stock et ce qui arrive. C\'est ce prix moyen qui sert aux calculs.</p><p class="ex">Exemple : il vous reste 500 feuilles à 7 F et vous en achetez 500 à 8 F → le nouveau coût moyen est 7,50 F la feuille.</p>'],

  /* ---------- Clients ---------- */
  [['Nom complet ou raison sociale'], 'Nom du client', '<p>Le nom de la personne, ou le nom officiel de l\'entreprise ou de l\'école. C\'est ce qui sera écrit sur les factures.</p>'],
  [['Téléphone / WhatsApp'], 'Téléphone / WhatsApp', '<p>Le numéro du client. Il sert à lui envoyer un message WhatsApp en un clic (travail prêt, relance de paiement, envoi du devis).</p>'],
  [['Type de client'], 'Type de client', '<p>Sert à classer vos clients et à suivre ce que rapporte chaque type.</p><p>Choisissez <b>Établissement scolaire</b> pour les écoles : elles pourront avoir un contrat DG SCHOOLS. Choisissez <b>Auteur</b> pour les auteurs de DG Éditions.</p>'],
  [['Remise permanente', 'Remise sur les impressions'], 'Remise permanente (tarif conventionné)', '<p>Un pourcentage de réduction appliqué <b>automatiquement</b> à chaque commande de ce client.</p><p class="ex">Exemple : une école partenaire a 10 % de remise sur toutes ses impressions.</p><p>Seul le PDG ou l\'administrateur peut la modifier. Elle reste soumise au prix plancher.</p>'],

  /* ---------- Comptoir et commandes ---------- */
  [['Remise globale'], 'Remise globale', '<p>Une réduction en francs sur <b>tout le panier</b>.</p><p>Si elle fait descendre le prix sous le <b>prix plancher</b>, la commande est mise en attente et une demande d\'accord est envoyée au PDG.</p>'],
  [['Livraison promise'], 'Livraison promise', '<p>La date à laquelle vous promettez au client que son travail sera prêt. L\'atelier voit cette date, et l\'application signale les travaux en retard.</p>'],
  [['Acompte versé'], 'Acompte versé', '<p>L\'argent que le client paie <b>maintenant</b>, avant la fin du travail. Il est enregistré dans la caisse et déduit du reste à payer.</p><p>Il ne peut pas dépasser le total de la commande.</p>'],
  [['Mode de paiement'], 'Mode de paiement', '<p>Comment le client a payé : espèces, Wave, Orange Money, MTN MoMo, Moov Money, virement ou chèque.</p><p>Important : l\'application range l\'argent dans le bon <b>compte</b> (caisse espèces, Wave, banque…). Choisissez bien, sinon la caisse du soir ne tombera pas juste.</p>'],
  [['Responsable du travail'], 'Responsable du travail', '<p>L\'employé chargé de réaliser cette commande à l\'atelier. Il la verra dans « Mes travaux ».</p>'],
  [['Fiche technique'], 'Fiche technique', '<p>Les informations dont l\'atelier a besoin pour fabriquer le travail sans se tromper : format, papier, impression, finitions. Elles sont imprimées sur le bon de travail.</p>'],
  [['Consignes pour l\'atelier', 'Notes (détails'], 'Consignes pour l\'atelier', '<p>Tout ce que l\'atelier doit savoir : couleurs voulues, texte à corriger, fichier sur clé USB, détails demandés par le client.</p>'],
  [['Avancement (appuyez'], 'Avancement', '<p>Les étapes du travail : reçue → maquette → BAT validé → impression → finition → prête → livrée.</p><p>Appuyez sur une étape pour faire avancer la commande. Le <b>BAT</b> (« bon à tirer ») est l\'accord du client sur la maquette avant l\'impression : ne lancez jamais une grosse impression sans BAT validé.</p>'],
  [['Imprimer le bon de livraison'], 'Bon de livraison', '<p>Un document que le client signe en recevant son travail. Il vous protège en cas de contestation (« je n\'ai jamais reçu »).</p>'],
  [['Remis à'], 'Remis à', '<p>Le nom de la personne qui a récupéré le travail (le client lui-même, son chauffeur, un enseignant…). Il est écrit sur le bon de livraison.</p>'],

  /* ---------- Calculateur ---------- */
  [['Coût de revient'], 'Coût de revient', '<p>Ce que le travail vous <b>coûte réellement</b> : papier + encre + consommables + main-d\'œuvre + frais généraux.</p><p>Si vous vendez en dessous, vous perdez de l\'argent.</p>'],
  [['Prix conseillé'], 'Prix conseillé', '<p>Le prix proposé par l\'application : coût de revient + votre marge (+ urgence s\'il y a lieu), arrondi.</p><p>C\'est le prix utilisé quand le « prix public » du service est laissé vide.</p>'],
  [['Prix public'], 'Prix public', '<p>Le prix que vous avez décidé d\'afficher pour ce service (s\'il est rempli). S\'il est vide, c\'est le prix conseillé qui s\'applique.</p>', /calculateur|catalogue/],
  [['Marge réelle'], 'Marge réelle', '<p>Ce que vous gagnez vraiment sur ce service au prix pratiqué, en pourcentage du coût.</p><p><b>En rouge</b> : vous êtes sous le plancher, voire à perte. Augmentez le prix public ou vérifiez la recette.</p>'],

  /* ---------- Caisse ---------- */
  [['Fond de caisse'], 'Fond de caisse', '<p>Les espèces laissées dans la caisse <b>le matin</b>, avant la première vente, pour rendre la monnaie.</p><p class="ex">Exemple : 20 000 F en petites coupures.</p>'],
  [['Espèces comptées'], 'Espèces comptées', '<p>Le soir, comptez <b>tous les billets et pièces</b> présents dans la caisse et inscrivez le total.</p><p>L\'application le compare à ce qui devrait y être (fond de caisse + encaissements en espèces − dépenses en espèces). La différence est l\'<b>écart</b>.</p>'],
  [['Écart'], 'Écart de caisse', '<p>La différence entre l\'argent compté et l\'argent attendu.</p><p><b>0</b> : parfait. <b>Négatif</b> : il manque de l\'argent (erreur de monnaie, oubli d\'enregistrement, vol). <b>Positif</b> : une vente n\'a pas été enregistrée.</p><p>Conseil : un écart répété doit toujours être expliqué.</p>', /cloture|#caisse/],
  [['Écart'], 'Écart', '<p>La différence entre ce qui était <b>prévu</b> et ce qui s\'est <b>réellement</b> passé. Un gros écart demande une explication : dépense imprévue, vente en baisse, budget mal estimé.</p>', /#finances|#chantier|#cellule/],
  [['Justificatif'], 'Justificatif', '<p>Un lien vers la photo du reçu ou de la facture (par exemple dans Google Drive). Utile pour le comptable et en cas de contrôle.</p>'],

  /* ---------- Factures et avoirs ---------- */
  [['Montant de l\'avoir'], 'Avoir', '<p>Une facture ne peut jamais être modifiée ni supprimée (c\'est la loi et c\'est une protection contre la fraude).</p><p>Pour corriger une erreur ou rembourser un client, on fait un <b>avoir</b> : un document qui annule tout ou partie d\'une facture.</p><p>Si ce n\'est pas le PDG, l\'avoir part en demande d\'accord.</p>'],
  [['Contrôle de la numérotation'], 'Contrôle de la numérotation', '<p>Les factures doivent se suivre <b>sans trou</b> (F-2026-0001, 0002, 0003…). Un numéro manquant peut faire croire à une facture cachée.</p><p>Cet encadré vérifie la suite et vous signale tout trou ou doublon.</p>'],

  /* ---------- Paramètres ---------- */
  [['Message en bas des documents'], 'Message en bas des documents', '<p>Une phrase imprimée en bas de tous vos devis, factures et reçus.</p><p class="ex">Exemple : « Merci pour votre confiance ! Groupe DG : imprimerie, édition, éducation ».</p>'],
  [['RCCM / N° contribuable', 'RCCM'], 'RCCM', '<p>Le numéro du <b>Registre du commerce et du crédit mobilier</b>, donné quand l\'entreprise est légalisée (CEPICI). Il prouve que l\'entreprise existe officiellement.</p><p class="ex">Forme : CI-ABJ-2026-B-12345.</p><p>Laissez vide tant que l\'entreprise n\'est pas légalisée.</p>'],
  [['N° de compte contribuable'], 'Numéro de compte contribuable (NCC)', '<p>Le numéro donné par les <b>impôts</b> (DGI). Les administrations et beaucoup d\'écoles l\'exigent sur les factures pour pouvoir payer.</p><p>Laissez vide tant que vous ne l\'avez pas.</p>'],
  [['Régime fiscal'], 'Régime fiscal', '<p>La façon dont l\'entreprise paie ses impôts. Il dépend surtout du chiffre d\'affaires annuel :</p><ul><li><b>TEE</b> : taxe d\'État de l\'entreprenant, pour les très petites activités ;</li><li><b>RME</b> : régime des micro-entreprises ;</li><li><b>RSI</b> : régime simplifié d\'imposition ;</li><li><b>RNI</b> : régime du réel normal, pour les grandes entreprises.</li></ul><p>C\'est l\'administration fiscale qui vous l\'attribue : demandez à votre comptable.</p>'],
  [['Banque et RIB'], 'Banque et RIB', '<p>Le nom de votre banque et votre <b>RIB</b> (relevé d\'identité bancaire). Imprimés sur les factures pour que les écoles et les institutions puissent payer par virement.</p>'],
  [['Mention fiscale'], 'Mention fiscale', '<p>Une phrase obligatoire selon votre situation fiscale, imprimée sur chaque facture.</p><p class="ex">Exemple : « TVA non applicable » si vous n\'êtes pas assujetti à la TVA.</p><p>Demandez la bonne mention à votre comptable : une mention fausse peut poser problème lors d\'un contrôle.</p>'],
  [['Mentions légales des documents'], 'Mentions légales', '<p>Les informations officielles de l\'entreprise (RCCM, NCC, régime fiscal, banque) imprimées sur tous les documents. Elles s\'ajoutent toutes seules dès que vous les remplissez.</p>'],

  /* ---------- Établissements DG SCHOOLS ---------- */
  [['Mode de facturation'], 'Mode de facturation', '<p>Comment l\'école paie l\'abonnement DG SCHOOLS :</p><ul><li><b>Par élève et par mois</b> : effectif × prix × mois scolaires. Le plus juste : l\'école paie selon sa taille.</li><li><b>Par élève et par an</b> : effectif × prix annuel, payé en une ou plusieurs fois.</li><li><b>Forfait mensuel</b> : même montant chaque mois, quel que soit l\'effectif.</li><li><b>Forfait annuel</b> : un montant fixe pour l\'année.</li></ul><p>L\'application crée tout l\'échéancier à partir de ce choix.</p>'],
  [['Prix (F CFA)'], 'Prix', '<p>Le prix selon le mode choisi : <b>par élève</b> (par mois ou par an) ou le <b>montant du forfait</b>.</p><p class="ex">Exemple : 300 F par élève et par mois pour une école de 400 élèves → 120 000 F par mois.</p>', /contrat/],
  [['Effectif déclaré'], 'Effectif déclaré', '<p>Le nombre d\'élèves annoncé par l\'école à la signature. Il sert à calculer les factures « par élève ».</p><p>Chaque trimestre, vous pourrez le corriger avec la <b>régularisation d\'effectif</b> si l\'école a plus d\'élèves que prévu.</p>'],
  [['Effectif réel constaté'], 'Effectif réel constaté', '<p>Le vrai nombre d\'élèves, vérifié dans DG SCHOOLS. S\'il est supérieur à l\'effectif déclaré, l\'application facture la différence sur les mois déjà passés et applique le nouvel effectif aux prochaines factures.</p>'],
  [['Premier mois de l\'année scolaire'], 'Premier mois de l\'année scolaire', '<p>Le mois de la rentrée, à partir duquel l\'abonnement est facturé. En Côte d\'Ivoire, généralement <b>septembre</b> ou <b>octobre</b>.</p>'],
  [['Mois scolaires facturés'], 'Mois scolaires facturés', '<p>Combien de mois sont facturés dans l\'année. Souvent 9 mois (octobre à juin), sans les vacances.</p>'],
  [['Paiement annuel en'], 'Paiement annuel en…', '<p>Pour les contrats <b>annuels</b> : en combien de fois l\'école paie.</p><p class="ex">Exemple : 3 fois = une facture par trimestre.</p>'],
  [['Jour d\'échéance'], 'Jour d\'échéance', '<p>Le jour du mois où chaque facture doit être payée. Après cette date, l\'application considère la facture en retard et propose une relance.</p>'],
  [['Date de fin'], 'Date de fin', '<p>Laissez vide si le contrat se renouvelle chaque année. Remplissez seulement si l\'abonnement doit s\'arrêter à une date précise.</p>', /contrat/],
  [['Renouvellement automatique'], 'Renouvellement automatique', '<p>Coché : à chaque nouvelle année scolaire, l\'échéancier recommence sans que vous ayez à refaire le contrat.</p>'],
  [['Frais d\'installation'], 'Frais d\'installation et de formation', '<p>Une somme payée <b>une seule fois</b> au début : installation de DG SCHOOLS, saisie des élèves, formation du personnel de l\'école.</p>'],
  [['Minimum facturé'], 'Minimum facturé', '<p>Le montant le plus bas d\'une facture, même si l\'école a peu d\'élèves. Il protège contre les abonnements qui ne couvrent pas vos frais.</p><p class="ex">Exemple : minimum 25 000 F par mois.</p>'],
  [['Garantie de paiement'], 'Garantie de paiement', '<p>Une sécurité si l\'école ne paie pas.</p><p><b>Avance</b> : l\'école paie une somme d\'avance, à déduire plus tard (souvent sur la dernière échéance).</p><p><b>Caution</b> : une somme que vous gardez et rendez en fin de contrat si tout est payé.</p><p>L\'application l\'inscrit sur le contrat pour mémoire ; elle ne la déduit pas toute seule des factures.</p>'],
  [['Montant de la garantie'], 'Montant de la garantie', '<p>Le montant de l\'avance ou de la caution. Conseil : l\'équivalent d\'un mois d\'abonnement.</p>'],
  [['Identifiant de l\'école'], 'Identifiant DG SCHOOLS', '<p>Le code de l\'école dans l\'application DG SCHOOLS, pour relier les deux et retrouver facilement l\'école.</p><p class="ex">Exemple : IFAIB-001.</p>'],
  [['Fondateur ou directeur'], 'Fondateur ou directeur', '<p>La personne qui décide et signe pour l\'école. C\'est à elle que s\'adressent les lettres de relance.</p>'],
  [['Autre contact'], 'Autre contact', '<p>La personne qui s\'occupe des paiements au quotidien (comptable, secrétaire). Souvent la plus efficace à contacter pour une relance.</p>'],

  /* ---------- DG Éditions ---------- */
  [['Type de contrat'], 'Type de contrat d\'édition', '<ul><li><b>À compte d\'éditeur</b> : DG Éditions paie la fabrication ; l\'auteur reçoit un pourcentage du prix public de chaque livre vendu (souvent 8 à 10 %).</li><li><b>À compte d\'auteur</b> : l\'auteur paie la fabrication ; il reçoit la plus grande part des recettes.</li><li><b>Coédition</b> : les frais et les recettes sont partagés.</li></ul>'],
  [['Droits d\'auteur (% du prix public)'], 'Droits d\'auteur', '<p>Le pourcentage du <b>prix public</b> versé à l\'auteur pour chaque exemplaire vendu.</p><p class="ex">Exemple : 10 % d\'un livre à 3 000 F = 300 F par livre vendu.</p>'],
  [['Part de l\'auteur', 'Part du coéditeur'], 'Part sur les recettes nettes', '<p>Le pourcentage des <b>recettes nettes</b> (ce qui reste après la commission des dépositaires) versé à l\'auteur ou au coéditeur.</p>'],
  [['Relevés de droits'], 'Relevés de droits', '<p>Tous les combien vous faites les comptes avec l\'auteur et lui versez ses droits : chaque trimestre, semestre ou année. L\'application calcule le relevé en un clic.</p>'],
  [['Avance sur droits'], 'Avance sur droits', '<p>Une somme versée à l\'auteur <b>avant</b> les ventes. Elle est ensuite retirée de ses premiers droits : l\'auteur ne touche plus rien tant que l\'avance n\'est pas « remboursée » par les ventes.</p>'],
  [['Prestation facturée à l\'auteur'], 'Prestation facturée à l\'auteur', '<p>Pour un contrat à compte d\'auteur : le montant que l\'auteur paie à DG Éditions pour la correction, la mise en page, la couverture et l\'impression.</p>'],
  [['Apporteur d\'affaires'], 'Apporteur d\'affaires', '<p>Une personne qui vous a amené ce client ou cet auteur et qui touche une commission. L\'application calcule ce que vous lui devez dans l\'onglet « Commissions ».</p>'],
  [['Commission de l\'apporteur'], 'Commission de l\'apporteur', '<p>Le pourcentage des ventes reversé à l\'apporteur d\'affaires.</p>'],
  [['ISBN'], 'ISBN', '<p>Le numéro international unique d\'un livre (13 chiffres). Il permet de le vendre en librairie et de le retrouver partout. Il est attribué par l\'agence ISBN.</p>'],
  [['N° de dépôt légal'], 'Dépôt légal', '<p>Le numéro reçu quand on dépose des exemplaires du livre à la Bibliothèque nationale. C\'est une obligation légale pour tout livre publié.</p>'],
  [['Coût de revient par exemplaire', 'Coût interne par exemplaire'], 'Coût par exemplaire', '<p>Ce que coûte la fabrication d\'un livre (papier, impression, couverture, reliure). Il est calculé par l\'atelier et sert à connaître votre bénéfice par livre.</p>'],
  [['Prix public'], 'Prix public du livre', '<p>Le prix de vente du livre au lecteur. Les droits d\'auteur et les commissions des dépositaires sont calculés sur ce prix.</p>', /titre|livre|edition/],
  [['Commission du dépositaire'], 'Commission du dépositaire', '<p>Une librairie ou un point de vente qui vend vos livres en <b>dépôt-vente</b> garde un pourcentage de chaque livre vendu (souvent 25 à 35 %). Vous ne payez rien tant que rien n\'est vendu, et les invendus vous sont rendus.</p>'],
  [['Canal'], 'Canal de vente', '<p>Où le livre a été vendu : boutique DG, salon ou dédicace, en ligne, ou chez un dépositaire. Sert à savoir ce qui marche le mieux.</p>'],
  [['Vendu depuis'], 'Vendu depuis', '<p>Le lieu de stock d\'où sortent les livres (magasin DG, salon, dépositaire). Le stock de ce lieu diminue automatiquement.</p>'],
  [['Événement de promotion'], 'Événement de promotion', '<p>Si la vente a eu lieu pendant une dédicace ou un salon, choisissez-le : vous saurez combien chaque événement a rapporté.</p>'],

  /* ---------- Cellule, éducation, chantier ---------- */
  [['Commanditaire'], 'Commanditaire', '<p>Pour qui le projet est réalisé : <b>Interne</b> (pour le groupe DG), une <b>école</b> ou une <b>institution</b> qui le finance.</p>'],
  [['Type de stage'], 'Type de stage', '<ul><li><b>Affecté de l\'État</b> : stagiaire envoyé par un ministère ou une structure publique.</li><li><b>Volontaire</b> : personne venue d\'elle-même apprendre le métier.</li><li><b>Stage académique</b> : étudiant en stage obligatoire pour son diplôme.</li></ul>'],
  [['Pôle d\'accueil'], 'Pôle d\'accueil', '<p>Le pôle du groupe où le stagiaire travaille (imprimerie, éditions, cellule scientifique…).</p>'],
  [['Tuteur'], 'Tuteur', '<p>La personne qui encadre le stagiaire au quotidien et qui l\'évalue à la fin.</p>'],
  [['Frais par participant'], 'Frais par participant', '<p>Ce que chaque personne paie pour suivre la formation. Laissez 0 si elle est gratuite ou financée par un partenaire.</p>'],
  [['Honoraires'], 'Honoraires', '<p>Le montant facturé à l\'école pour la mission de conseil (audit, organisation, formation du personnel).</p>'],
  [['Contreparties'], 'Contreparties', '<p>Ce que le groupe DG offre en échange du sponsoring : logo sur les manuels, banderole lors d\'un événement, remerciements, places à une formation…</p>'],
  [['Pôle concerné', 'Pôle d\''], 'Pôle concerné', '<p>Le pôle du groupe auquel se rattache cette recette ou cette dépense (DG Imprimerie, DG Éditions, DG SCHOOLS, Cellule scientifique, Éducation et formation).</p><p>Cela permet de savoir <b>quel pôle gagne de l\'argent et lequel en perd</b>.</p>'],

  /* ---------- Finances du groupe ---------- */
  [['Compte'], 'Compte', '<p>Où se trouve l\'argent : caisse espèces, Wave, Orange Money, MTN MoMo, Moov Money ou banque.</p><p>Chaque compte a son propre solde dans « Trésorerie ».</p>'],
  [['Depuis'], 'Depuis', '<p>Le compte d\'où l\'argent <b>sort</b>.</p><p class="ex">Exemple : vous déposez les espèces à la banque → Depuis « Caisse espèces », Vers « Banque ».</p>'],
  [['Vers'], 'Vers', '<p>Le compte où l\'argent <b>arrive</b>.</p>'],
  [['Trésorerie par compte'], 'Trésorerie par compte', '<p>L\'argent disponible dans chaque compte : <b>solde de départ</b> + encaissements − dépenses ± transferts, apports et retraits.</p><p>Comparez régulièrement avec la réalité (billets en caisse, solde Wave, relevé bancaire).</p>'],
  [['Transferts, apports et retraits'], 'Transferts, apports et retraits', '<ul><li><b>Transfert</b> : de l\'argent qui passe d\'un compte à un autre (de la caisse à la banque). Il n\'y a ni gain ni perte.</li><li><b>Apport</b> : de l\'argent que vous mettez de votre poche dans l\'entreprise.</li><li><b>Retrait</b> : de l\'argent que vous prenez pour vous.</li></ul><p>Bien les enregistrer évite que les soldes soient faux.</p>'],
  [['Créances'], 'Créances', '<p>L\'argent que les <b>clients vous doivent</b> : commandes livrées non payées, factures d\'abonnement en attente.</p><p>Plus une créance est ancienne, plus elle risque de ne jamais être payée : relancez vite.</p>'],
  [['Dettes fournisseurs'], 'Dettes fournisseurs', '<p>L\'argent que <b>vous devez</b> à vos fournisseurs pour des achats non payés.</p>'],
  [['Budget prévu'], 'Budget prévu', '<p>Ce que vous prévoyez de gagner ou de dépenser pour ce poste ce mois-ci. L\'application compare ensuite avec le <b>réel</b> et vous montre l\'écart.</p>'],
  [['Résultat de gestion', 'Résultat'], 'Résultat', '<p>Ce qui reste quand on retire les dépenses des recettes. <b>Positif</b> : vous gagnez de l\'argent. <b>Négatif</b> : vous en perdez.</p><p>Ce n\'est pas le résultat comptable officiel (il ne compte pas l\'usure des machines ni les impôts), mais c\'est un très bon indicateur pour piloter.</p>'],
  [['Exports Excel pour le comptable', 'Dossier comptable'], 'Dossier comptable', '<p>Un fichier Excel avec toutes les factures, avoirs, encaissements, dépenses et achats de la période. Envoyez-le à votre comptable chaque mois : il n\'aura rien à ressaisir.</p>'],

  /* ---------- Équipe et PDG ---------- */
  [['Rôle'], 'Rôle', '<ul><li><b>Administrateur (gérant)</b> : gère tout au quotidien, sauf l\'Espace PDG.</li><li><b>Caissier / Accueil</b> : comptoir, encaissements, livraisons, clients.</li><li><b>Opérateur atelier</b> : voit les travaux à réaliser, pas l\'argent.</li><li><b>Éditeur / correcteur</b> : DG Éditions et cellule scientifique.</li></ul><p>Donnez à chacun le minimum dont il a besoin.</p>', /#equipe/],
  [['Accès'], 'Accès', '<p><b>Actif</b> : la personne peut se connecter.</p><p><b>Désactivé / suspendu</b> : elle ne peut plus entrer, mais tout ce qu\'elle a fait reste dans l\'historique. Utilisez-le quand un employé part, plutôt que de supprimer son compte.</p>', /#equipe|#pdg/],
  [['Mot de passe provisoire'], 'Mot de passe provisoire', '<p>Un premier mot de passe que vous donnez à l\'employé. Demandez-lui de le changer dès sa première connexion (Paramètres → Changer mon mot de passe).</p>'],
  [['Droits par module'], 'Droits par module', '<p>Pour chaque partie de l\'application, ce que l\'associé peut faire :</p><ul><li><b>Aucun</b> : il ne voit pas du tout ce module ;</li><li><b>Lecture</b> : il consulte sans rien modifier ;</li><li><b>Écriture</b> : il peut aussi ajouter et modifier.</li></ul><p>Personne d\'autre que vous ne peut supprimer définitivement.</p>'],
  [['Pôles concernés'], 'Pôles concernés', '<p>Les pôles du groupe dans lesquels cet associé est impliqué. C\'est une information pour vous ; ce sont les « droits par module » qui décident de ce qu\'il voit.</p>'],
  [['Apport ou part'], 'Apport ou part', '<p>Ce que l\'associé a apporté au groupe ou la part qu\'il détient. Simple information, visible par vous seul.</p>'],
  [['Fin d\'accès'], 'Fin d\'accès', '<p>Une date après laquelle l\'associé ne peut plus se connecter automatiquement. Pratique pour un accès temporaire (audit, partenaire ponctuel).</p>'],
  [['Code PIN', 'Nouveau PIN', 'Nouveau code PIN', 'PIN actuel', 'Confirmez le code', 'Changer mon code PIN'], 'Code PIN', '<p>Un deuxième verrou, en plus du mot de passe, pour ouvrir l\'Espace PDG. Il se reverrouille après 10 minutes sans activité.</p><p>Choisissez 4 à 6 chiffres <b>que personne ne peut deviner</b> (pas votre date de naissance, pas 1234).</p>'],
  [['Protection du compte PDG'], 'Protection du compte PDG', '<p>La liste des protections de votre compte. Le but : que <b>personne d\'autre que vous</b> ne puisse entrer, même avec votre téléphone ou votre mot de passe.</p><ul><li><b>Mot de passe de 12 caractères</b> : difficile à deviner.</li><li><b>Code PIN</b> : verrouille l\'Espace PDG.</li><li><b>Validation en deux étapes Google</b> : protège votre Gmail, qui permet de changer le mot de passe.</li></ul>'],
  [['Appareils connectés'], 'Appareils connectés', '<p>Les téléphones et ordinateurs où votre compte est ouvert. Si vous voyez un appareil inconnu ou perdu, appuyez sur « Déconnecter tous mes appareils », puis changez votre mot de passe.</p>'],
  [['Demandes d\'accord'], 'Demandes d\'accord', '<p>Les actions de vos employés qui attendent votre décision : suppression, prix sous le plancher, avoir. Rien ne se fait tant que vous n\'avez pas accepté.</p>'],
  [['Sauvegarde'], 'Sauvegarde', '<p>Télécharge une copie de toutes vos données dans un fichier. Les données sont déjà en sécurité chez Google, mais une copie de temps en temps (une fois par mois) est une bonne précaution.</p>'],

  [['Remise spéciale'], 'Remise spéciale', '<p>Une réduction <b>autorisée d\'avance par le directeur général</b> : ancien client, école partenaire, promotion…</p><p>Le caissier la choisit dans la liste : elle s\'applique en pourcentage sur le sous-total, sans demande d\'accord.</p><p>La liste se règle dans Paramètres → « Remises spéciales et livraison » (le PDG seul peut la modifier).</p>'],
  [['Livraison'], 'Livraison', '<p>Choisissez la zone du client : les frais de livraison s\'ajoutent au total et apparaissent sur la facture.</p><p>Au-delà du montant fixé dans les réglages, la livraison est <b>offerte</b> automatiquement.</p><p>Les zones et les prix se règlent dans Paramètres → « Remises spéciales et livraison ».</p>', /#comptoir/],
  [['Tarif dégressif couleur'], 'Tarif dégressif couleur', '<p>Comme le tarif dégressif, mais pour les impressions <b>en couleur</b>.</p><p class="ex">Exemple : 50 F la page couleur ; à partir de 51 pages : 40 F ; à partir de 151 : 30 F.</p><p>Il s\'applique seulement si un « prix couleur » est rempli.</p>'],
  [['Remises spéciales du directeur général'], 'Remises spéciales', '<p>Les réductions que vous autorisez d\'avance. Donnez un nom clair et un pourcentage.</p><p class="ex">Exemple : « Ancien client » −10 %, « École partenaire » −15 %.</p><p>Au comptoir, le caissier n\'a qu\'à choisir dans la liste.</p>'],
  [['Zones de livraison'], 'Zones de livraison', '<p>Les zones où vous livrez et le prix de chacune. Gardez « Retrait sur place » à 0 F.</p><p class="ex">Exemple : Abobo 500 F, communes voisines 1 000 F, autres communes 2 000 F.</p>'],
  [['Affichage'], 'Styles d\'affichage', '<p>Dix façons d\'afficher l\'application. Touchez un style : il s\'applique tout de suite, sans rien perdre.</p><ul><li><b>Compact</b> : plus d\'informations à l\'écran, idéal sur PC.</li><li><b>Grand confort</b> : tout est plus grand, idéal sur tablette.</li><li><b>Menu en haut</b>, <b>Menu à icônes</b>, <b>Tuiles</b> : d\'autres façons de naviguer.</li><li><b>Nuit</b> et <b>Contraste élevé</b> : pour le soir ou le plein soleil.</li><li><b>Verre dépoli</b> et <b>Bandeau nuit et or</b> : repris de DG SCHOOLS.</li></ul><p>Choisissez ensuite les <b>couleurs</b> : douze thèmes repris de DG SCHOOLS, combinables avec chaque style.</p><p>Le choix est enregistré <b>sur cet appareil seulement</b>.</p>'],
  [['Nouveau message au personnel'], 'Messages au personnel', '<p>Écrivez un message court : il défile dans le bandeau de l\'accueil de chaque employé concerné, jusqu\'à la date choisie.</p><p>Cochez « important » pour qu\'il s\'affiche aussi en fenêtre à l\'ouverture de l\'application.</p><p class="ex">Exemple : « Réunion d\'équipe lundi à 8 h ».</p>'],
  [['Pour qui'], 'Pour qui ?', '<p><b>Tout le personnel</b> : tout le monde le voit.</p><p><b>L\'atelier</b> : seulement les opérateurs. <b>La caisse et l\'accueil</b> : seulement les caissiers.</p><p>Le PDG et le gérant voient tous les messages.</p>'],
  [['Messages d\'accueil'], 'Messages d\'accueil', '<p>Les phrases qui défilent en permanence dans le bandeau : vos valeurs, vos promesses. Une phrase par ligne, courte de préférence.</p>'],
  [['Offres du moment'], 'Offres du moment', '<p>Vos promotions en cours. Elles défilent entre les messages d\'accueil, avec l\'étiquette « Offre ».</p>'],
  [['Choisir les touches rapides', 'Touches rapides du comptoir'], 'Touches rapides', '<p>De grosses touches, comme sur une caisse : un appui ouvre le comptoir avec le service déjà choisi. Il ne reste qu\'à indiquer la quantité.</p><p>Sans choix de votre part, ce sont vos services les plus vendus.</p>'],
  [['Adresse du relais d'], 'Relais d\'images Google Drive', '<p>L\'adresse du petit programme qui range vos photos dans le Google Drive de l\'entreprise. Elle est remplie une fois pour toutes à l\'installation : n\'y touchez pas.</p>'],
  [['Le client est d'], 'Accord du client', '<p>Cochez seulement si le client accepte que son nom apparaisse à côté du travail. Sinon, seul le type de travail est affiché.</p>'],
  /* ---------- Indicateurs ---------- */
  [['Reste à encaisser'], 'Reste à encaisser', '<p>Le total que les clients doivent encore payer sur leurs commandes.</p>'],
  [['Commandes en cours'], 'Commandes en cours', '<p>Les commandes reçues qui ne sont pas encore livrées.</p>'],
  [['Encaissé'], 'Encaissé', '<p>L\'argent réellement reçu (espèces, mobile money, virements), pas seulement facturé.</p>'],
  [['Facturé ce mois'], 'Facturé', '<p>Le total des factures émises. Une facture n\'est pas encore de l\'argent : regardez aussi ce qui est encaissé.</p>'],
  [['Terminées sans facture'], 'Terminées sans facture', '<p>Des travaux livrés pour lesquels aucune facture n\'a été émise. Pensez à les facturer, surtout pour les entreprises et les écoles.</p>'],
  [['Situation globale'], 'Situation globale', '<p>L\'argent disponible dans tous vos comptes réunis (caisse, mobile money, banque).</p>'],
  /* ---------- Compléments ---------- */
  [['Mot de passe actuel'], 'Mot de passe actuel', '<p>Le mot de passe que vous utilisez aujourd\'hui pour vous connecter. Il est demandé pour vérifier que c\'est bien vous qui faites le changement.</p>'],
  [['Nouveau (12 caractères'], 'Nouveau mot de passe', '<p>Au moins <b>12 caractères</b>, avec des lettres et des chiffres. Plus il est long, plus il est difficile à deviner.</p><p class="ex">Astuce : une petite phrase facile à retenir, par exemple « Abobo2026Imprime ».</p><p>Ne le donnez à personne et ne le notez pas sur un papier collé à l\'ordinateur.</p>'],
  [['Mode'], 'Mode de paiement', '<p>Comment l\'argent a été payé : espèces, Wave, Orange Money, MTN MoMo, Moov Money, virement ou chèque.</p><p>L\'application range la somme dans le bon <b>compte</b> de trésorerie selon ce choix.</p>'],
  [['Paiement'], 'Paiement', '<p>Indique si la somme est payée et par quel moyen. Le choix détermine le compte (caisse, mobile money, banque) qui est mouvementé.</p>'],
  [['Désignation'], 'Désignation', '<p>Le nom du travail tel qu\'il sera écrit sur le devis et la facture. Soyez clair pour le client.</p><p class="ex">Exemple : « Bulletins de notes A4 couleur, 2e trimestre ».</p>'],
  [['Remise (F CFA)'], 'Remise', '<p>Une réduction en francs accordée au client. Elle reste soumise au prix plancher : en dessous, il faut l\'accord du PDG.</p>'],
  [['Échéance'], 'Échéance', '<p>La date limite de paiement. Après cette date, la somme est considérée en retard et apparaît dans les relances.</p>'],
  [['Nombre d\'exemplaires'], 'Nombre d\'exemplaires', '<p>Combien de livres faire imprimer (le <b>tirage</b>). L\'atelier reçoit la commande, et les livres entrent en stock une fois imprimés.</p><p>Conseil : pour un premier tirage, restez prudent (300 à 500) ; vous pourrez réimprimer.</p>', /tirage/],
  [['Date souhaitée'], 'Date souhaitée', '<p>La date à laquelle vous voulez que le travail soit terminé. L\'atelier la voit comme date de livraison.</p>'],
  [['Lien Google Drive'], 'Lien Google Drive', '<p>L\'adresse d\'un dossier Google Drive où sont rangés les fichiers (manuscrit, maquette, couverture). Toute l\'équipe peut les ouvrir d\'un clic depuis l\'application.</p><p>Dans Drive : clic droit sur le dossier → « Partager » → « Copier le lien », puis collez ici.</p>'],
  [['Avis motivé'], 'Avis motivé', '<p>L\'avis du membre du comité de lecture sur le manuscrit, avec ses raisons : qualité du texte, intérêt pour le public, corrections nécessaires.</p>'],
  [['Recommandation'], 'Recommandation', '<p>La décision proposée par le lecteur : publier, publier après corrections, ou refuser. La décision finale revient au comité.</p>'],
  [['Appréciation générale'], 'Appréciation générale', '<p>Une ou deux phrases sur le stage, recopiées sur l\'<b>attestation</b> remise au stagiaire. Restez factuel et positif.</p>'],
  [['Montant total de l\'engagement'], 'Montant de l\'engagement', '<p>La somme totale que le partenaire s\'engage à verser. Vous enregistrez ensuite chaque versement reçu ; l\'application calcule ce qui reste attendu.</p>'],
  [['Dépenses réelles'], 'Dépenses réelles', '<p>Ce qui a vraiment été dépensé pour ce poste. Comparé au budget prévu, il montre si vous dépassez.</p>'],
  [['Langue'], 'Langue', '<p>La langue du livre. Si vous choisissez l\'arabe, les documents s\'affichent de droite à gauche.</p>']
];

/* Aide de chaque page (bouton « ? » à côté du titre) */
const AIDE_PAGES = {
  pointage: ['Pointage et cartes professionnelles', '<p>Chaque employé a une carte professionnelle avec un QR code. À l\'arrivée et au départ, le responsable appuie sur « Scanner une carte » et présente la carte devant la caméra du téléphone ou du PC : l\'heure est enregistrée toute seule.</p><p>Sans caméra, tapez le matricule inscrit sur la carte. En cas d\'oubli, appuyez sur la ligne de l\'employé pour saisir l\'heure à la main.</p><p>La journée de travail se termine à 5 h du matin : un départ à 3 h compte pour la veille. Le retard se calcule à partir de l\'heure d\'arrivée prévue, après la tolérance.</p><p>Chaque employé voit sa propre carte et ses propres présences, jamais celles des autres.</p>'],
  vitrine: ['La vitrine en ligne', '<p>C\'est la page publique de l\'imprimerie : n\'importe qui peut l\'ouvrir avec le lien ou le QR code, sans mot de passe.</p><p>Elle montre vos travaux (la bibliothèque des réalisations), vos services avec les prix que vous choisissez d\'afficher, vos livres en diffusion et un bouton « Commander » qui ouvre WhatsApp sur le numéro de l\'imprimerie.</p><p>Elle se met à jour toute seule quand un responsable ajoute un travail ou change un prix. Vos coûts, vos marges et les noms des clients qui n\'ont pas donné leur accord ne sont jamais publiés.</p>'],
  tableau: ['L\'accueil', '<p>Le résumé de la journée : argent encaissé, travaux en cours, ce qui reste à payer, alertes de stock et demandes en attente.</p><p>Les cadres oranges ou rouges signalent ce qui demande votre attention.</p>'],
  comptoir: ['Le comptoir', '<p>C\'est ici qu\'on reçoit le client, en trois temps :</p><ol><li><b>Client</b> : cherchez-le ou créez-le (le nom et le téléphone suffisent).</li><li><b>Service</b> : choisissez le travail, la quantité, le papier, la couleur, les finitions. Le prix se calcule tout seul.</li><li><b>Panier</b> : ajoutez, indiquez l\'acompte et la date promise, puis validez.</li></ol><p>La commande part directement à l\'atelier et le reçu peut être imprimé ou envoyé par WhatsApp.</p>'],
  production: ['L\'atelier', '<p>Tous les travaux à réaliser, rangés en colonnes selon leur étape (reçue, maquette, BAT validé, impression, finition, prête).</p><p>Appuyez sur un travail pour le faire avancer. Quand il est « prêt », le caissier peut prévenir le client par WhatsApp.</p>'],
  livraisons: ['Les livraisons', '<p>Les travaux prêts à remettre aux clients. Au moment de la remise, encaissez le reste à payer et faites signer le bon de livraison.</p>'],
  commandes: ['Gestion des commandes', '<p>Toutes les commandes, rangées par étape : en attente, maquette et BAT, production, finition, prêtes, livrées. Le chiffre sur chaque onglet indique combien de commandes s\'y trouvent.</p><p>« Nouvelle commande » ouvre le comptoir : on y coche plusieurs prestations de familles différentes dans un même dossier.</p>'],
  encaissements: ['Encaissements', '<p>Tout l\'argent qui entre : ce qui est encaissé aujourd\'hui (espèces et mobile money), ce qui reste à encaisser, les commandes non soldées.</p><ol><li><b>Encaisser</b> : montant (Solde, Moitié ou autre), mode, valider. Le reçu suit.</li><li><b>Preuve</b> : joignez la capture Wave ou Orange, ou collez le SMS. L\'application lit le montant et la référence.</li><li><b>Vérification</b> : tant que personne n\'a vu l\'argent sur le compte de l\'entreprise, le paiement reste « à vérifier » et ne compte pas dans la caisse.</li></ol><p>Une même référence ne peut servir qu\'une fois. Un paiement validé ne s\'efface plus : la direction peut l\'annuler avec un motif.</p>'],
  devis: ['Gestion des devis', '<p>Tous les devis, rangés par état : brouillon, en attente, envoyé, accepté, refusé, expiré, archivé.</p><ol><li>« Nouveau devis » : cochez les prestations, joignez les documents, fixez la validité.</li><li>Envoyez-le par WhatsApp : il passe en « Envoyé ».</li><li>Quand le client accepte, « Accepté → Commande » le transforme sans rien retaper.</li></ol><p>Un devis dont la date de validité est passée devient « Expiré » tout seul : vous pouvez le dupliquer au prix du jour.</p>'],
  clients: ['Les clients', '<p>Votre carnet de clients, avec l\'historique de leurs commandes et ce qu\'ils vous doivent. Vous pouvez leur donner une remise permanente.</p>'],
  catalogue: ['Catalogue et tarifs', '<p>La liste de tous les services que vous vendez. Chaque service a une <b>recette</b> (papier, encre, consommables, temps) qui permet de calculer son coût et son prix.</p><p>Bouton « Paramètres de calcul » : main-d\'œuvre, frais généraux, marges, arrondi.</p>'],
  calculateur: ['Le calculateur', '<p>Pour chaque service, il compare le <b>coût de revient</b>, le <b>prix conseillé</b> et votre <b>prix public</b>, et calcule la <b>marge réelle</b>.</p><p>Une ligne rouge = un service vendu trop bas : à corriger.</p><p>Les prix ne s\'affichent qu\'une fois les achats de consommables saisis dans Stock et achats.</p>'],
  facturation: ['La facturation', '<p>Les factures et les avoirs. Une facture ne peut plus être modifiée une fois émise ; pour corriger, on fait un avoir.</p>'],
  caisse: ['Caisse et dépenses', '<p>Les entrées et les sorties d\'argent. Le soir, faites la <b>clôture de caisse</b> : comptez les espèces, l\'application calcule l\'écart.</p>'],
  stock: ['Stock et achats', '<p>Vos consommables (papier, toner, spirales…). Enregistrez chaque <b>achat</b> : le stock augmente et le prix de revient est mis à jour.</p><p>Le stock diminue tout seul à chaque commande, grâce aux recettes.</p>'],
  etablissements: ['Établissements DG SCHOOLS', '<p>Les écoles abonnées à DG SCHOOLS : contrats, échéancier des factures, paiements, relances et régularisation de l\'effectif.</p>'],
  editions: ['DG Éditions', '<p>Toute la vie d\'un livre : manuscrit, avis du comité, contrat, correction et mise en page, impression, stock, ventes, droits d\'auteur et promotion.</p>'],
  cellule: ['Cellule scientifique', '<p>Les projets pédagogiques (manuels, cahiers, guides) : équipe, étapes, budget. Un projet terminé peut être envoyé à DG Éditions ou à l\'atelier.</p>'],
  education: ['Éducation et formation', '<p>Les stagiaires (présences, évaluation, attestation), les formations, les missions de conseil aux écoles et le sponsoring.</p>'],
  pdg: ['Espace PDG', '<p>Votre espace personnel, protégé par le code PIN : vue d\'ensemble, associés, demandes d\'accord, journal de tout ce qui se fait, corbeille et sécurité du compte.</p>'],
  chantier: ['Projet d\'école', '<p>Le suivi du projet de construction de l\'école du groupe : étapes, budget, dépenses et documents.</p>'],
  finances: ['Finances du groupe', '<p>La santé financière de tout le groupe : résultat par pôle, argent disponible dans chaque compte, ce qu\'on vous doit et ce que vous devez, budget, et fichier Excel pour le comptable.</p>'],
  rapports: ['Rapports', '<p>Les chiffres sur une période : ventes, travaux les plus vendus, meilleurs clients, dépenses par catégorie. Exportables vers Excel.</p>'],
  equipe: ['L\'équipe', '<p>Les comptes de vos employés. Chacun a son propre identifiant et un rôle qui limite ce qu\'il peut voir et faire.</p>'],
  graphique: ['Banque graphique', '<p>Vos modèles d\'images, rangés par code : cartes professionnelles (BP), cartes de visite (CV), flyers (FL), affiches (AF), documents scolaires (SC), photos du stock (ST).</p><p>Onglet « Prompts » : copiez un prompt, collez-le dans un générateur d\'images, puis déposez ici l\'image obtenue avec son code.</p><p>Un fond de carte professionnelle (BP) peut servir à imprimer les cartes de toute l\'équipe : l\'application y place la photo, le nom, le poste et le vrai QR code.</p>'],
  realisations: ['Réalisations', '<p>La bibliothèque d\'images de vos travaux terminés. Chaque photo est rangée dans le Google Drive de l\'entreprise.</p><p>Les travaux cochés « mur » défilent sur l\'accueil. « Copier le lien » et « WhatsApp » servent à montrer un travail à un client.</p><p>Ne montrez le nom d\'un client que s\'il est d\'accord.</p>'],
  messages: ['Messages et accueil', '<p>Ici, vous écrivez les messages qui défilent dans le bandeau de l\'accueil, vous réglez ce qui s\'affiche sur l\'accueil (bandeau, touches rapides, chiffres) et vous indiquez vos liens Facebook, TikTok et WhatsApp.</p>'],
  parametres: ['Paramètres', '<p>Les informations de l\'imprimerie imprimées sur vos documents, votre compte, l\'installation de l\'application et la sauvegarde.</p>']
};

const aideN = s => norm(s).replace(/[«»"“”:*?]/g, ' ').replace(/\s+/g, ' ').trim();
const AIDE_IDX = [];
AIDE.forEach((e, i) => e[0].forEach(k => AIDE_IDX.push({ k: aideN(k), ctx: e[3] || null, i })));
function aideDe(txt, ctx) {
  const t = aideN(txt); if (!t) return -1;
  let best = null;
  AIDE_IDX.forEach(e => {
    if (e.ctx && !e.ctx.test(ctx)) return;
    const ok = t === e.k || (e.k.length >= 5 && t.indexOf(e.k) === 0);
    if (!ok) return;
    if (!best || e.k.length > best.k.length || (e.k.length === best.k.length && e.ctx && !best.ctx)) best = e;
  });
  return best ? best.i : -1;
}
const aideActive = () => { try { return localStorage.getItem('dg-aide') !== '0'; } catch (e) { return true; } };
const SEL_AIDE = '.champ>label, label.check, p.lbl, summary, h2, .stat .lib, th, .entete h1, .tot span:first-child';
function poserAides() {
  if (!aideActive()) return;
  document.querySelectorAll(SEL_AIDE).forEach(el => {
    if (el.dataset.aq || el.closest('.modal-tete') || (el.closest('.modal') && el.closest('.modal').querySelector('.modal-aide'))) return;
    el.dataset.aq = '1';
    let i, cle;
    if (el.closest('.acc-hero')) return;
    if (el.matches('.entete h1')) {
      if (!AIDE_PAGES[S.route] || el.closest('.modal')) return;
      cle = 'p:' + S.route;
    } else {
      const m = el.closest('.modal'), ctx = aideN(m ? (m.querySelector('.modal-tete h2') || {}).textContent || '' : '') + ' #' + S.route;
      const txt = Array.from(el.childNodes).filter(n => n.nodeType === 3 || (n.nodeType === 1 && !/^(INPUT|SELECT|TEXTAREA|BUTTON|svg)$/i.test(n.tagName))).map(n => n.textContent).join(' ');
      i = aideDe(txt, ctx); if (i < 0) return;
      cle = 'a:' + i;
    }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'aide-q'; b.dataset.aide = cle; b.setAttribute('aria-label', 'Explication'); b.textContent = '?';
    el.appendChild(b);
  });
}
function ouvrirAide(cle) {
  const [t, x] = cle.indexOf('p:') === 0 ? AIDE_PAGES[cle.slice(2)] : AIDE[+cle.slice(2)].slice(1, 3);
  modal({
    titre: t, corps: '<div class="modal-aide">' + x + '</div>',
    pied: '<button class="btn btn-clair" data-aide-off>Masquer les « ? »</button><button class="btn btn-noir" data-ferme>J\'ai compris</button>',
    ouvert: (el, fermer) => { el.querySelector('[data-aide-off]').onclick = () => { basculerAide(false); fermer(); toast('Points d\'aide masqués · réactivez-les dans Paramètres'); }; }
  });
}
function basculerAide(on) {
  try { localStorage.setItem('dg-aide', on ? '1' : '0'); } catch (e) { /* stockage indisponible */ }
  document.querySelectorAll('.aide-q').forEach(b => b.remove());
  document.querySelectorAll('[data-aq]').forEach(el => delete el.dataset.aq);
  if (on) poserAides();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.aide-q'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); ouvrirAide(b.dataset.aide);
}, true);
let aideRaf = 0;
new MutationObserver(() => { if (!aideRaf) aideRaf = requestAnimationFrame(() => { aideRaf = 0; poserAides(); }); }).observe(document.body, { childList: true, subtree: true });

/* ============ Accueil vivant : fil DG (bandeau défilant), messages au personnel, touches rapides, réseaux ============ */
const SLOGANS_DEF = ['Bienvenue chez DG Imprimerie', 'Votre satisfaction, notre première exigence', 'La qualité d\'abord : chaque travail est vérifié avant la livraison', 'Des prix jamais vus à Abidjan', 'Délai tenu, parole tenue', 'L\'imprimerie comme vous ne l\'avez jamais vue'];
const CIBLES_MSG = { tous: 'Tout le personnel', atelier: 'L\'atelier', caisse: 'La caisse et l\'accueil' };
const acc = () => Object.assign({ fil: true, touchesOn: true, chiffres: true, vitesse: 'normale', slogans: SLOGANS_DEF, offres: [], messages: [], touches: [], reseaux: {} }, S.accueil || {});
const jourISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function messagesPourMoi() {
  const r = role(), auj = jourISO();
  return (acc().messages || []).filter(m => m && m.t && (!m.fin || m.fin >= auj) && (m.cible === 'tous' || !m.cible || estAdmin() || (m.cible === 'atelier' && (r === 'operateur' || r === 'pao')) || (m.cible === 'caisse' && r === 'caissier')));
}
function filHtml() {
  const A = acc(); if (!A.fil) return estAdmin() ? '' : '';
  const L = [];
  messagesPourMoi().forEach(m => L.push('<p class="f-eq"><span>Équipe</span>' + esc(m.t) + '</p>'));
  (A.slogans || []).filter(Boolean).forEach((t, i) => { L.push('<p class="f-s' + (i % 2 ? ' b' : '') + '">' + esc(t) + '</p>'); const o = (A.offres || []).filter(Boolean)[i]; if (o) L.push('<p class="f-of"><span>Offre</span>' + esc(o) + '</p>'); });
  (A.offres || []).filter(Boolean).slice((A.slogans || []).length).forEach(o => L.push('<p class="f-of"><span>Offre</span>' + esc(o) + '</p>'));
  if (!L.length) return '';
  let piste = L.slice(); while (piste.length < 8) piste = piste.concat(L);
  const sec = piste.length * ({ lente: 4.6, normale: 3.2, rapide: 2 }[A.vitesse] || 3.2);
  return '<section class="fil" aria-label="Le fil DG"><div class="fil-t"><span>Le fil DG</span>' + (estAdmin() ? '<a href="#/messages" class="fil-ed">' + I('crayon') + 'Écrire un message</a>' : '') + '</div>' +
    '<div class="fil-p" style="animation-duration:' + Math.round(sec) + 's">' + piste.join('') + '<span aria-hidden="true" style="display:contents">' + piste.join('') + '</span></div><div class="fil-f"></div></section>';
}
function touchesDe() {
  const A = acc(), P0 = S.data.produits.filter(p => p.actif !== false);
  let l = (A.touches || []).map(id => P0.find(p => p.id === id)).filter(Boolean);
  if (!l.length) {
    const n = {}; S.data.commandes.forEach(c => (c.lignes || []).forEach(x => { if (x.produitId) n[x.produitId] = (n[x.produitId] || 0) + 1; }));
    l = P0.filter(p => num(p.prix) > 0).sort((a, b) => (n[b.id] || 0) - (n[a.id] || 0) || num(a.prix) - num(b.prix)).slice(0, 12);
  }
  return l.slice(0, 12);
}
function touchesHtml() {
  if (!acc().touchesOn || !peut('comptoir')) return '';
  const l = touchesDe(); if (!l.length) return '';
  return '<section class="tk-zone"><h2 class="tk-h">Touches rapides du comptoir</h2><div class="tk">' + l.map((p, i) => '<button class="tk-b t' + (i % 4) + '" data-act="touche" data-id="' + p.id + '"><b>' + esc(p.nom) + '</b><span>' + (num(p.prix) ? fcfa(p.prix) + ' / ' + esc(p.unite || 'unité') : 'prix calculé') + '</span></button>').join('') + '</div></section>';
}
const lienWa = n => { let x = String(n || '').replace(/\D/g, ''); if (x.length === 10 && x[0] === '0') x = '225' + x; return x ? 'https://wa.me/' + x : ''; };
const lienSur = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
function reseauxHtml() {
  const R = acc().reseaux || {}, T = [['Facebook', lienSur(R.facebook), 'r-fb', 'f'], ['WhatsApp', lienWa(R.whatsapp), 'r-wa', '✆'], ['TikTok', lienSur(R.tiktok), 'r-tt', '♪'], ['Instagram', lienSur(R.instagram), 'r-ig', '◎'], ['YouTube', lienSur(R.youtube), 'r-yt', '▶']], L = T.filter(x => x[1]);
  if (!L.length) return estAdmin() ? '<p class="res-vide"><a href="#/messages">Ajoutez vos liens Facebook, TikTok et WhatsApp</a> : ils apparaîtront ici.</p>' : '';
  return '<section class="res"><span>Suivez DG Imprimerie</span>' + L.map(([n, u, c, g]) => '<a class="' + c + '" href="' + esc(u) + '" target="_blank" rel="noopener"><i aria-hidden="true">' + g + '</i>' + n + '</a>').join('') +
    (estAdmin() ? T.filter(x => !x[1]).map(x => '<a class="r-0" href="#/messages" title="Ajouter le lien ' + x[0] + '"><i aria-hidden="true">+</i>' + x[0] + '</a>').join('') : '') + '</section>';
}
function alerteMessages() {
  let vus = []; try { vus = JSON.parse(localStorage.getItem('dg-msg-vus') || '[]'); } catch (e) { /* rien */ }
  const m = messagesPourMoi().find(x => x.important && vus.indexOf(x.id) < 0 && x.parUid !== (S.user || {}).uid); if (!m || $('.modal')) return;
  try { localStorage.setItem('dg-msg-vus', JSON.stringify(vus.concat([m.id]).slice(-60))); } catch (e) { /* rien */ }
  modal({ titre: 'Message de la direction', corps: '<p style="font-size:18px;line-height:1.5;font-weight:600;margin:0 0 10px">' + esc(m.t) + '</p><p class="muet" style="margin:0">' + esc(m.par || '') + ' · pour ' + esc((CIBLES_MSG[m.cible] || CIBLES_MSG.tous).toLowerCase()) + '</p>', pied: '<button class="btn btn-orange" data-ferme>J\'ai lu</button>' });
}
const sauverAccueil = (d, msg) => { S.accueil = Object.assign({}, S.accueil, d); return ecrire(db.collection('parametres').doc('accueil').set(d, { merge: true }), msg); };
PAGES.messages = function () {
  const A = acc(), auj = jourISO(), dans7 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), R = A.reseaux || {};
  const M = (A.messages || []).slice().sort((a, b) => String(b.le || '').localeCompare(String(a.le || '')));
  const P0 = S.data.produits.filter(p => p.actif !== false).sort((a, b) => a.nom.localeCompare(b.nom)), T = A.touches || [];
  return entete('Messages et accueil', 'Le bandeau défilant, les messages au personnel, les touches rapides et vos réseaux') +
    '<div class="grille g2"><div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>Nouveau message au personnel</h2><form id="f-msg">' +
    champ('Votre message', '<textarea name="t" maxlength="240" placeholder="Ex. : Réunion d\'équipe lundi à 8 h" required></textarea>') +
    '<div class="ligne-champs">' + champ('Pour qui ?', select('cible', Object.keys(CIBLES_MSG).map(k => ({ v: k, l: CIBLES_MSG[k] })), 'tous')) + champ('Défile jusqu\'au', input('fin', dans7, 'type="date" min="' + auj + '"')) + '</div>' +
    '<label class="check"><input type="checkbox" name="important"> Message important : l\'afficher aussi en fenêtre à l\'ouverture</label>' +
    '<div class="actions" style="margin-top:12px"><button type="submit" class="btn btn-orange">' + I('ok') + 'Publier dans le bandeau</button></div></form></div>' +
    '<div class="carte carte-pad"><h2>Messages publiés</h2>' + (M.length ? M.map(m => '<div class="ligne-liste" style="cursor:default"><div><div class="fort">' + esc(m.t) + '</div><div class="muet">' + esc(CIBLES_MSG[m.cible] || CIBLES_MSG.tous) + ' · ' + (m.fin && m.fin < auj ? 'terminé le ' : 'jusqu\'au ') + esc((m.fin || '').split('-').reverse().join('/')) + (m.important ? ' · important' : '') + '</div>' + lecteursHtml(m) + '</div><div style="display:flex;gap:6px;align-items:center">' + (m.fin && m.fin < auj ? badge('Terminé', 'b-gris') : badge('En cours', 'b-vert')) + '<button class="btn-icone" data-act="msg-suppr" data-id="' + esc(m.id) + '" aria-label="Retirer ce message">' + I('x') + '</button></div></div>').join('') : '<p class="muet" style="margin:0">Aucun message pour l\'instant. Le bandeau affiche vos messages d\'accueil.</p>') + '</div></div>' +
    '<div class="carte carte-pad"><h2>Réglages de l\'accueil</h2><form id="f-acc">' +
    '<p class="lbl">Éléments affichés</p><label class="check"><input type="checkbox" name="fil"' + (A.fil ? ' checked' : '') + '> Le bandeau défilant (le fil DG)</label><label class="check"><input type="checkbox" name="touchesOn"' + (A.touchesOn ? ' checked' : '') + '> Les touches rapides du comptoir</label><label class="check"><input type="checkbox" name="chiffres"' + (A.chiffres ? ' checked' : '') + '> La situation de la caisse (quatre chiffres)</label><label class="check"><input type="checkbox" name="mur"' + (A.mur !== false ? ' checked' : '') + '> Le mur des travaux (images qui défilent)</label>' +
    '<div class="ligne-champs">' + champ('Modèle de l\'accueil', select('modele', MODELES_ACC.map(m => ({ v: m[0], l: m[1] })), A.modele || 'b')) + champ('Présentation des dates', select('entete', ENTETES_ACC.map(m => ({ v: m[0], l: m[1] })), A.entete || 'e')) + '</div>' +
    '<div class="ligne-champs">' + champ('Décor animé derrière l\'en-tête', select('fond', FONDS_ACC.map(m => ({ v: m[0], l: m[1] })), A.fond || 'ondes')) + champ('Apparition des images du bandeau', select('trans', TRANS_ACC.map(m => ({ v: m[0], l: m[1] })), A.trans || 'gauche')) + '</div>' +
    '<div class="ligne-champs">' + champ('Situation de la caisse', select('bilan', [{ v: 'a', l: 'Quatre cartes (comme DG SCHOOLS)' }, { v: 'b', l: 'Grand chiffre noir et or' }], A.bilan || 'a')) + '</div>' +
    champ('Vitesse du bandeau', select('vitesse', [{ v: 'lente', l: 'Lente' }, { v: 'normale', l: 'Normale' }, { v: 'rapide', l: 'Rapide' }], A.vitesse)) +
    champ('Messages d\'accueil (un par ligne)', '<textarea name="slogans" style="min-height:150px">' + esc((A.slogans || []).join('\n')) + '</textarea>') +
    champ('Offres du moment (une par ligne)', '<textarea name="offres" placeholder="Ex. : Cartes de visite : 100 offertes pour 500 commandées">' + esc((A.offres || []).join('\n')) + '</textarea>') +
    '<p class="lbl">Vos réseaux (affichés en bas de l\'accueil)</p>' + champ('Page Facebook (adresse complète)', input('facebook', R.facebook, 'placeholder="https://www.facebook.com/…" inputmode="url"')) + champ('Compte TikTok (adresse complète)', input('tiktok', R.tiktok, 'placeholder="https://www.tiktok.com/@…" inputmode="url"')) + champ('Numéro WhatsApp de l\'imprimerie', input('whatsapp', R.whatsapp, 'placeholder="07 00 00 00 00" inputmode="tel"')) +
    '<div class="ligne-champs">' + champ('Compte Instagram (adresse complète)', input('instagram', R.instagram, 'placeholder="https://www.instagram.com/…" inputmode="url"')) + champ('Chaîne YouTube (adresse complète)', input('youtube', R.youtube, 'placeholder="https://www.youtube.com/@…" inputmode="url"')) + '</div>' +
    '<p class="lbl">Images du bandeau d\'accueil (8 au maximum)</p><p class="muet" style="margin:0 0 8px">Elles défilent en haut de l\'accueil, derrière le « Bonjour ». Format conseillé : image large (3 fois plus large que haute), sujet à droite, partie gauche claire et vide. Sans image, l\'application montre ses propres dessins.</p>' +
    '<div class="bd-l">' + (A.bandeau || []).map((id, i) => '<div class="bd-i"><img alt="Image ' + (i + 1) + ' du bandeau" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w400"><button type="button" class="btn-icone" data-act="bandeau-retirer" data-i="' + i + '" aria-label="Retirer cette image">' + I('x') + '</button></div>').join('') + ((A.bandeau || []).length < 8 ? '<label class="bd-a">' + I('plus') + '<span>Ajouter une image</span><input type="file" accept="image/*" id="bd-fichier" hidden></label>' : '') + '</div>' +
    champ('Adresse du relais d\'images Google Drive', input('relaisUrl', A.relaisUrl, 'placeholder="https://script.google.com/macros/s/…/exec" inputmode="url"')) +
    '<details class="recette"><summary>Choisir les touches rapides (12 au maximum)</summary><p class="muet" style="margin:6px 0">Sans choix, l\'application affiche vos services les plus vendus.</p><div class="tk-choix">' + P0.map(p => '<label class="check"><input type="checkbox" data-tk value="' + p.id + '"' + (T.indexOf(p.id) >= 0 ? ' checked' : '') + '> ' + esc(p.nom) + '</label>').join('') + '</div></details>' +
    '<div class="actions" style="margin-top:14px"><button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer les réglages</button></div></form></div></div>';
};
POST.messages = c => {
  const f = $('#f-msg', c), g = $('#f-acc', c), bf = $('#bd-fichier', c);
  if (bf) bf.onchange = async () => { const file = bf.files[0]; if (!file) return; if (!/^image\//.test(file.type)) return toast('Ce fichier n\'est pas une image.', true);
    const z = bf.closest('.bd-a'); z.classList.add('occupe'); z.querySelector('span').textContent = 'Envoi en cours…';
    try { const id = await envoyerImageDrive(file, 'Bandeau accueil'); await sauverAccueil({ bandeau: (acc().bandeau || []).concat([id]).slice(0, 8) }, 'Image ajoutée au bandeau'); journaliser('accueil', 'Image ajoutée au bandeau d\'accueil'); }
    catch (e) { toast(e.message || 'Envoi impossible.', true); } page(); };
  f.onsubmit = e => { e.preventDefault(); const t = v(f, 't').replace(/\s+/g, ' '); if (t.length < 3) return toast('Écrivez votre message.', true);
    const m = { id: Date.now().toString(36), t, cible: v(f, 'cible') || 'tous', fin: v(f, 'fin') || jourISO(), important: f.querySelector('[name=important]').checked, par: S.profil.nom, parUid: S.user.uid, le: new Date().toISOString() };
    sauverAccueil({ messages: (acc().messages || []).filter(x => !x.fin || x.fin >= new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)).concat([m]).slice(-40) }, 'Message publié dans le bandeau'); journaliser('message', 'Message au personnel : ' + t.slice(0, 80)); page(); };
  g.onsubmit = e => { e.preventDefault(); const lignes = n => v(g, n).split('\n').map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 20), ck = n => g.querySelector('[name=' + n + ']').checked;
    const fb = v(g, 'facebook'), tt = v(g, 'tiktok'), ig = v(g, 'instagram'), yt = v(g, 'youtube'); if ([fb, tt, ig, yt].some(u => u && !lienSur(u))) return toast('Les adresses Facebook, TikTok, Instagram et YouTube doivent commencer par https://', true);
    const touches = $$('[data-tk]', g).filter(x => x.checked).map(x => x.value); if (touches.length > 12) return toast('12 touches rapides au maximum (' + touches.length + ' cochées).', true);
    const rel = v(g, 'relaisUrl'); if (rel && !/^https:\/\/script\.google\.com\/macros\/s\/[-\w]+\/exec$/.test(rel)) return toast('L\'adresse du relais doit ressembler à https://script.google.com/macros/s/…/exec', true);
    sauverAccueil({ modele: v(g, 'modele') || 'b', entete: v(g, 'entete') || 'e', fond: v(g, 'fond') || 'ondes', trans: v(g, 'trans') || 'gauche', bilan: v(g, 'bilan') || 'a', relaisUrl: rel, mur: ck('mur'), fil: ck('fil'), touchesOn: ck('touchesOn'), chiffres: ck('chiffres'), vitesse: v(g, 'vitesse'), slogans: lignes('slogans'), offres: lignes('offres'), touches, reseaux: { facebook: fb, tiktok: tt, whatsapp: v(g, 'whatsapp'), instagram: ig, youtube: yt } }, 'Réglages de l\'accueil enregistrés'); page(); };
};

/* ============ Bibliothèque des réalisations (images sur le Google Drive de l'entreprise) et mur des travaux ============ */
const FAMILLES_REAL = ['Documents scolaires', 'Cartes et badges', 'Livres et mémoires', 'Affiches et flyers', 'Carnets et factures', 'Autres travaux'];
const reals = () => ((S.realisations || {}).items || []).filter(x => x && (x.drive || x.url));
const idDrive = u => { const m = /(?:\/d\/|[?&]id=)([-\w]{20,})/.exec(String(u || '')); return m ? m[1] : ''; };
const srcReal = (x, w) => x.drive ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(x.drive) + '&sz=w' + (w || 600) : lienSur(x.url);
const lienReal = x => x.drive ? 'https://drive.google.com/file/d/' + encodeURIComponent(x.drive) + '/view' : lienSur(x.url);
const imgReal = (x, w) => '<img loading="lazy" decoding="async" alt="' + esc(x.titre || 'Réalisation') + '" src="' + esc(srcReal(x, w)) + '" referrerpolicy="no-referrer" onerror="this.onerror=null;this.closest(\'figure,div\').classList.add(\'img-ko\')">';
const tuileReal = (x, w) => '<figure class="rl-t">' + imgReal(x, w) + '<figcaption><b>' + esc(x.titre || '') + '</b>' + (x.client && x.clientOk ? '<span>' + esc(x.client) + '</span>' : '<span>' + esc(x.famille || '') + '</span>') + '</figcaption></figure>';
function murHtml() {
  const L = reals().filter(x => x.mur !== false).slice(0, 30); if (!L.length || acc().mur === false) return '';
  const pc = pcLarge(), nc = pc ? Math.min(2, L.length) : 3, cols = Array.from({ length: nc }, () => []); L.forEach((x, i) => cols[i % nc].push(x));
  return '<section class="mur' + (pc ? ' mur-pc mur-n' + nc : '') + '" aria-label="Nos derniers travaux"><div class="mur-t"><span>Nos derniers travaux</span><a href="#/realisations">Voir tout</a></div><div class="mur-c">' +
    cols.map((c, j) => { if (!c.length) return '<div></div>'; let p = c.slice(); while (p.length < 4) p = p.concat(c); const h = p.map(x => tuileReal(x, 400)).join('');
      return '<div class="mur-p" style="animation-duration:' + (p.length * (7 + j * 1.5)) + 's">' + h + '<span aria-hidden="true" style="display:contents">' + h + '</span></div>'; }).join('') + (pc ? '<aside class="mur-d" id="mur-d">' + murDescHtml(L[0]) + '</aside>' : '') + '</div><div class="mur-f"></div></section>';
}
const railHtml = () => { const L = reals().filter(x => x.mur !== false).slice(0, 12); return L.length && acc().mur !== false ? '<section class="rail-z"><div class="rail-h"><h2 class="tk-h" style="margin:0">Nos derniers travaux</h2><a href="#/realisations">Voir tout</a></div><div class="rail">' + L.map(x => tuileReal(x, 300)).join('') + '</div></section>' : ''; };
function compresserImage(file) {
  return new Promise((ok, ko) => { const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82)); };
    im.onerror = () => { URL.revokeObjectURL(u); ko(new Error('Image illisible')); }; im.src = u; });
}
async function envoyerImageDrive(file, nom, action) {
  const url = lienSur(acc().relaisUrl); if (!url) throw new Error('La banque d\'images Google Drive n\'est pas encore reliée.');
  const data = await compresserImage(file), jeton = S.user.getIdToken ? await S.user.getIdToken() : '';
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action || 'image', jeton, nom: String(nom || 'realisation').slice(0, 80), data }) });
  const j = await r.json(); if (!j || !j.ok || !j.id) throw new Error((j && j.erreur) || 'Envoi refusé'); return j.id;
}
const sauverReals = (items, msg) => { S.realisations = { items }; return ecrire(db.collection('parametres').doc('realisations').set({ items }, { merge: false }), msg); };
function formReal(x) {
  const nv = !x; x = x || { mur: true, famille: FAMILLES_REAL[0] }; const relie = !!lienSur(acc().relaisUrl);
  modal({
    titre: nv ? 'Ajouter un travail à la bibliothèque' : 'Modifier le travail',
    corps: '<form id="f-real">' + (nv ? '<div class="champ"><label>Photo du travail</label><input type="file" name="photo" accept="image/*"><span class="muet" style="font-size:12.5px">' + (relie ? 'La photo est réduite puis rangée dans le Google Drive de l\'entreprise.' : 'La banque Google Drive n\'est pas encore reliée : collez le lien d\'une image déjà dans votre Drive.') + '</span></div>' +
      champ('ou lien d\'une image de votre Google Drive', input('lien', '', 'placeholder="https://drive.google.com/file/d/…" inputmode="url"')) : '<div class="rl-apercu">' + imgReal(x, 400) + '</div>') +
      champ('Titre', input('titre', x.titre, 'required maxlength="60" placeholder="Ex. : Bulletins scolaires A5"')) +
      '<div class="ligne-champs">' + champ('Famille', select('famille', FAMILLES_REAL, x.famille)) + champ('Client (facultatif)', input('client', x.client, 'maxlength="60"')) + '</div>' +
      '<label class="check"><input type="checkbox" name="clientOk"' + (x.clientOk ? ' checked' : '') + '> Le client est d\'accord pour que son nom soit affiché</label>' +
      '<label class="check"><input type="checkbox" name="mur"' + (x.mur !== false ? ' checked' : '') + '> Montrer sur le mur de l\'accueil</label>' +
      '<details class="recette"' + (x.desc || SPEC_REAL.some(k => x[k[0]]) ? ' open' : '') + '><summary>Descriptif du travail (affiché à l\'accueil sur ordinateur)</summary>' +
      '<div class="champ"><label>Présentation en une ou deux phrases</label><textarea name="desc" rows="3" maxlength="400" placeholder="Ex. : manuel scolaire de 96 pages, mis en page par notre cellule PAO, couverture souple pelliculée.">' + esc(x.desc || '') + '</textarea></div>' +
      '<div class="ligne-champs">' + champ('Format', input('format', x.format, 'maxlength="60" placeholder="17 × 24 cm"')) + champ('Intérieur', input('interieur', x.interieur, 'maxlength="80" placeholder="96 pages couleur, papier 80 g"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Couverture', input('couverture', x.couverture, 'maxlength="80" placeholder="Carte 250 g, pelliculage brillant"')) + champ('Reliure et finition', input('reliure', x.reliure, 'maxlength="80" placeholder="Dos carré collé"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Mise en page', input('pao', x.pao, 'maxlength="80" placeholder="DG Éditions (PAO)"')) + champ('Délai moyen', input('delai', x.delai, 'maxlength="60" placeholder="5 jours pour 200 exemplaires"')) + '</div></details></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-real">' + I('ok') + (nv ? 'Ajouter' : 'Enregistrer') + '</button>',
    ouvert: (el, fermer) => { const f = $('#f-real', el), b = $('#b-real', el);
      b.onclick = async () => { const titre = v(f, 'titre'); if (!titre) return toast('Donnez un titre au travail.', true);
        const d = { titre, famille: v(f, 'famille'), client: v(f, 'client'), clientOk: f.querySelector('[name=clientOk]').checked, mur: f.querySelector('[name=mur]').checked, desc: v(f, 'desc') };
        SPEC_REAL.forEach(k => { d[k[0]] = v(f, k[0]); });
        if (!nv) { sauverReals(((S.realisations || {}).items || []).map(y => y.id === x.id ? Object.assign({}, y, d) : y), 'Travail modifié'); fermer(); page(); return; }
        const file = f.querySelector('[name=photo]').files[0], lien = v(f, 'lien');
        if (!file && !lien) return toast('Choisissez une photo ou collez un lien.', true);
        if (file && !/^image\//.test(file.type)) return toast('Ce fichier n\'est pas une image.', true);
        b.disabled = true; b.textContent = 'Envoi en cours…';
        try {
          if (file && lienSur(acc().relaisUrl)) d.drive = await envoyerImageDrive(file, titre);
          else if (file) throw new Error('La banque Google Drive n\'est pas encore reliée : collez plutôt le lien d\'une image.');
          else if (idDrive(lien)) d.drive = idDrive(lien); else if (lienSur(lien)) d.url = lienSur(lien); else throw new Error('Ce lien n\'est pas valable (il doit commencer par https://).');
          Object.assign(d, { id: Date.now().toString(36), le: new Date().toISOString(), par: S.profil.nom });
          sauverReals([d].concat((S.realisations || {}).items || []).slice(0, 300), 'Travail ajouté à la bibliothèque'); journaliser('realisation', 'Réalisation ajoutée : ' + titre); fermer(); page();
        } catch (e) { b.disabled = false; b.textContent = 'Ajouter'; toast(e.message || 'Envoi impossible.', true); }
      }; }
  });
}
PAGES.realisations = function () {
  const L = reals(), f = S.f.realF || '', fams = FAMILLES_REAL.filter(x => L.some(y => y.famille === x)), V = L.filter(x => !f || x.famille === f), a = estAdmin(), aj = a || role() === 'caissier' || role() === 'pao';
  return entete('Réalisations', L.length + ' travail(aux) dans la bibliothèque · images rangées dans le Google Drive de l\'entreprise', aj ? btn('Ajouter un travail', 'real-nouveau', 'btn-orange', 'plus') : '') +
    (a && !lienSur(acc().relaisUrl) ? '<div class="info">La banque d\'images Google Drive n\'est pas encore reliée. En attendant, vous pouvez ajouter un travail en collant le lien d\'une image de votre Drive (partagée « toute personne disposant du lien »).</div>' : '') +
    (fams.length > 1 ? '<div class="puces" style="margin-bottom:14px">' + [''].concat(fams).map(x => '<button class="puce' + (f === x ? ' actif' : '') + '" data-act="real-f" data-k="' + esc(x) + '">' + esc(x || 'Tous') + '</button>').join('') + '</div>' : '') +
    (V.length ? '<div class="rl-g">' + V.map(x => '<div class="rl-c">' + tuileReal(x, 600) + '<div class="rl-a"><button class="btn btn-clair btn-petit" data-act="real-copier" data-id="' + esc(x.id) + '">Copier le lien</button><a class="btn btn-vert btn-petit" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent((x.titre || 'Notre travail') + ' · DG Imprimerie\n' + lienPublic(x)) + '">WhatsApp</a>' +
      (aj ? '<button class="btn-icone" data-act="real-modifier" data-id="' + esc(x.id) + '" aria-label="Modifier">' + I('crayon') + '</button>' : '') + (a ? '<button class="btn-icone" data-act="real-suppr" data-id="' + esc(x.id) + '" aria-label="Retirer">' + I('x') + '</button>' : '') + '</div>' + (x.mur === false ? '<span class="rl-off">hors du mur</span>' : '') + '</div>').join('') + '</div>'
      : '<div class="carte">' + vide('catalogue', 'Aucune réalisation pour l\'instant', 'À chaque travail terminé, ajoutez-en une photo : elle défilera sur le mur de l\'accueil et vous pourrez envoyer son lien à vos clients.', aj ? btn('Ajouter un travail', 'real-nouveau', 'btn-orange', 'plus') : '') + '</div>');
};

/* ============ Vitrine en ligne : page publique (vitrine.html) alimentée par le document vitrine/public ============ */
const VIT_PRIX_RE = /photocopie|impression|reliure|plastification/i;
const vit = () => Object.assign({ on: true, livres: true, accroche: 'La qualité, au prix le plus bas.', sous: 'Choisissez, commandez sur WhatsApp, on s\'occupe du reste.', horaires: '', choix: {} }, S.vitrine || {});
const vitUrl = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'v'; /* adresse courte : v.html est la copie de vitrine.html */
const vitActive = () => vit().on !== false && !!S.vitPub && S.vitPub.ok === true;
/* Le prix le plus bas d'un service (prix de base ou meilleur palier) : c'est le « à partir de » affiché au public */
const prixMini = p => { const L = [num(p.prix)].concat((p.paliers || []).map(x => num(x.prix))).filter(x => x > 0); return L.length ? Math.min.apply(null, L) : 0; };
const vitChoix = p => { const c = (vit().choix || {})[p.id]; return c === 'prix' || c === 'devis' || c === 'non' ? (c === 'prix' && !prixMini(p) ? 'devis' : c) : (prixMini(p) && VIT_PRIX_RE.test(p.nom) ? 'prix' : 'devis'); };
const lienPublic = x => vitActive() ? vitUrl() + '#t=' + encodeURIComponent(x.id) : lienReal(x);
/* Ce que le public voit, et rien d'autre : ni coûts, ni marges, ni noms de clients sans leur accord */
function vitrineContenu() {
  const V = vit(), e = ent(), A = acc(), R = A.reseaux || {};
  if (V.on === false) return { v: 1, off: true, nom: e.nom };
  const court = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  return {
    v: 1, nom: court(e.nom, 60), adresse: court(e.adresse, 120), tel: court(R.whatsapp || e.tel, 30),
    wa: lienWa(R.whatsapp || e.tel).replace('https://wa.me/', ''), fb: lienSur(R.facebook), tt: lienSur(R.tiktok),
    accroche: court(V.accroche, 80), sous: court(V.sous, 160), horaires: court(V.horaires, 120), offres: (A.offres || []).map(x => court(x, 140)).filter(Boolean).slice(0, 8),
    travaux: reals().slice(0, 200).map(x => { const o = { id: String(x.id), t: court(x.titre, 60), f: court(x.famille, 40) }; if (x.drive) o.d = String(x.drive); else o.u = lienSur(x.url); if (x.client && x.clientOk) o.c = court(x.client, 60); return o; }),
    prix: S.data.produits.filter(p => p.actif !== false && vitChoix(p) !== 'non').sort((a, b) => String(a.categorie || '').localeCompare(String(b.categorie || '')) || a.nom.localeCompare(b.nom))
      .map(p => { const o = { n: court(p.nom, 70), g: court(p.categorie || 'Autres services', 40) }; if (vitChoix(p) === 'prix') { o.p = prixMini(p); o.u = court(p.unite || 'unité', 20); } return o; }),
    livres: V.livres === false ? [] : S.data.titres.filter(t => t.etape === 'diffusion').sort((a, b) => String(a.titre).localeCompare(String(b.titre))).slice(0, 60).map(t => { const o = { t: court(t.titre, 80), a: court(t.auteurNom, 60) }; if (num(t.prixPublic) > 0) o.p = num(t.prixPublic); return o; })
  };
}
/* v53 : compléments de l'espace visiteur (photos des services, descriptifs, Instagram, YouTube), rangés dans un champ à part « x ».
   Le champ « j » garde exactement son ancien format : une session restée sur une ancienne version ne voit donc aucune différence et ne réécrit pas le document. */
function vitrineExtras() {
  const V = vit(), R = acc().reseaux || {};
  if (V.on === false) return '';
  const court = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n), i = {}, ds = {};
  S.data.produits.filter(p => p.actif !== false && vitChoix(p) !== 'non' && p.photo && /^[-\w]{20,}$/.test(String(p.photo))).forEach(p => { i[court(p.nom, 70)] = String(p.photo); });
  reals().slice(0, 200).forEach(x => { if (x.desc) ds[String(x.id)] = court(x.desc, 220); });
  return JSON.stringify({ v: 1, ig: lienSur(R.instagram), yt: lienSur(R.youtube), i, ds });
}
/* v56 : simulateur de prix et suivi de commande, dans un troisième champ « y ». Les champs « j » et « x » restent figés, pour la même raison que plus haut.
   Suivi : on ne publie que l'étape de la commande, sous une clé calculée à partir du numéro et des 4 derniers chiffres du téléphone du client. Ni nom, ni montant. */
function cleSuivi(numero, fin4) {
  const t = String(numero || '').toUpperCase().replace(/[^A-Z0-9]/g, '') + '|' + String(fin4 || '') + '|dg';
  let h1 = 0xdeadbeef ^ 53, h2 = 0x41c6ce57 ^ 53;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function vitrineY() {
  if (vit().on === false) return '';
  const court = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n), t = {}, sv = {};
  const pal = L => (L || []).filter(x => num(x.min) > 0 && num(x.prix) > 0).sort((a, b) => num(a.min) - num(b.min)).map(x => [num(x.min), num(x.prix)]);
  S.data.produits.filter(p => p.actif !== false && vitChoix(p) === 'prix').sort((a, b) => String(a.nom).localeCompare(String(b.nom))).forEach(p => {
    const o = { p: num(p.prix), pl: pal(p.paliers) }; if (num(p.prixCouleur) > 0 || pal(p.paliersCouleur).length) { o.c = num(p.prixCouleur); o.cl = pal(p.paliersCouleur); }
    if (o.p > 0 || o.pl.length) t[court(p.nom, 70)] = o;
  });
  (S.data.commandes || []).filter(c => c.type === 'commande' && c.numero && c.statut !== 'annulée' && ETAPES.indexOf(c.statut) >= 0).slice().sort((a, b) => String(b.numero).localeCompare(String(a.numero))).slice(0, 300)
    .sort((a, b) => String(a.numero).localeCompare(String(b.numero))).forEach(c => { const tel = String(c.clientTel || '').replace(/\D/g, ''); if (tel.length >= 4) sv[cleSuivi(c.numero, tel.slice(-4))] = ETAPES.indexOf(c.statut); });
  return JSON.stringify({ v: 1, t, s: sv });
}
/* v59 : boutique Chariow (DG Academy) montrée dans l'espace visiteur (champ « w »). L'achat se fait sur Chariow : ici, on choisit seulement ce qui est montré. */
const BOUT_BASE = 'https://dgacademyci.mychariow.com', BOUT_IMG = 'https://assets.chariowcdn.com/assets/store_a5u0iid1l0l0/';
const BOUT_RAYONS = ['Manuels', 'Kits', 'Évaluations', 'Révisions', 'Éducation islamique', 'Services'];
const BOUT_DEF = [["2itc5aon","Mon livre de lecture CP1 (PDF)",3500,"ms8fUisGiveRMzR3PV6f72RIIMr7mFP99D6PO8Hb.jpg",0,1],["b7f9hnyd","Mon livret d'écriture CP1 (PDF)",3500,"CRFnd0edKS0F3YygiDiBb2nCxGxX3SoJM4rkiufQ.jpg",0,0],["v2zdfdii","Mon livret de graphisme CP1 (PDF)",3500,"TDpZsJ8g3nInPYyZPAYFGFWMEKmUy9EMjI57BtI5.jpg",0,0],["ufk6y33h","Mon livre de mathématiques CP1 (PDF)",3500,"eUF0vS1LdLcxfJaF8Qjg6XxIOJDbVDJTUkS9HmaU.jpg",0,0],["8y5sxxr0","Mon livre de lecture CP2 (PDF)",3500,"XATYplQdkqzyfH9TQWTI3UydAm1kVV2JfJauLgJu.jpg",0,0],["4jnlvpay","Mon livret d'écriture CP2 (PDF)",3500,"KQ5o8isNygTLyWpY4OqO5CkodITckQvKv84hS8uR.jpg",0,0],["ix0drg5k","Mon livret de graphisme et de dessin CP2 (PDF)",3500,"GhZY5Hay0amWzeUrd2oYvx39HnY6hJdLm5s9VVtc.jpg",0,0],["x97uzwv7","J'apprends à lire l'arabe – Niveau 1 (PDF)",3500,"v7IdEZKZLRj7hqZ6tGcXJnWJjJfh7d3QSWl9SiAM.jpg",0,0],["9o4gyms5","Kit CP1 complet : lecture, écriture, graphisme, maths (PDF)",12000,"x3Trphn7oglUC13snFefLvSpOiqLwPqgN6bgjwFV.jpg",1,1],["3clwss8r","Kit CP2 complet : lecture, écriture, graphisme et dessin (PDF)",9000,"T8KHHpd0OlgvHyTrNY6CwP9yvq0DEIh1UZeFOvnU.jpg",1,1],["klq4fjho","Évaluations CP1 – 1er trimestre : sujets + corrigés (PDF)",1500,"2fRQDQVJ7D7WMeY3NaqA76Nlx7uazEMd2Vtsw0Tv.jpg",2,0],["orfku3m3","Évaluations CP1 – 2e trimestre : sujets + corrigés (PDF)",1500,"VUl95xJ6PWgKH6HPwYn9oROpKAu9OiKziTvjwrCI.jpg",2,0],["ku5w5gn4","Évaluations CP1 – 3e trimestre : sujets + corrigés (PDF)",1500,"kQz1MkAvs6MoppGuIi9flPmiYmLRMGgif3GZeotW.jpg",2,0],["mljyknd0","Évaluations CP2 – 1er trimestre : sujets + corrigés (PDF)",1500,"gBJa880cC4uEjJTLyLDi41ztFe71PPFxPa5bww5n.jpg",2,0],["h0wmdlva","Évaluations CP2 – 2e trimestre : sujets + corrigés (PDF)",1500,"0bnf5WWlX4ZjrcnYrqShJC3xpCkNyPe5suuIHDph.jpg",2,0],["ajj2l3ov","Évaluations CP2 – 3e trimestre : sujets + corrigés (PDF)",1500,"RDejZdvo800DLZHie1YRdLiZbt886BMfF8sIRhgY.jpg",2,0],["qouy1imj","Pack Évaluations CP1 + CP2 – 1er trimestre (PDF)",2500,"tWmfWcL8D8TXJty5cdPLmjOZ1GVFqEU3aL48ZqUa.jpg",2,0],["ud2hlkp7","Pack Évaluations CP1 + CP2 – 2e trimestre (PDF)",2500,"5OBT1ZM408E1nevVMPpzNW29uG8oR56O833w921k.jpg",2,0],["ylkmeybl","Pack Évaluations CP1 + CP2 – 3e trimestre (PDF)",2500,"gfK9WtoMZe4lSOTX6N3vnzDFVw1gbqm3kT1UMz99.jpg",2,0],["rp4zjfnk","30 dictées préparées CM1-CM2 : règles + questions + corrigés (PDF)",2000,"EnodZ7hQchdSakigGjdcEIpRnRhn9qD4qOYULnbD.jpg",3,0],["cves9p6z","Fiches de révision CEPE (CM2) : fiches + exercices + sujet type corrigé",2000,"nTryqfbRpJkA78MvcwnvNcg7umjnCe7oAvz046rn.jpg",3,1],["m919xfhv","Réussir son rapport de stage : guide + modèle Word",2000,"7Bddj83mrfE9lqdRYLhenmjb7gtvls1LNo0hxT7s.jpg",3,0],["fo9fqwfc","Mes invocations du quotidien : 20 douas pour enfants (PDF)",1500,"gtH0ttSbuMv87wKlNp1QGgesMCLzdf6JkbvDULPS.jpg",4,0],["ai31xovi","Mon cahier de Ramadan : 30 jours pour les enfants (PDF)",1500,"oBvqNNdKd3QNiwgJ5MQ8EXr3yk3HBLIcWUmBMC4o.jpg",4,1],["3k5nlw5q","Abonnement mensuel DG Academy Schools",25000,"qoZcZ1Zxi0uidRxGfwtOjlMBF4VXbKitHDvQwFnH.jpg",5,0],["oy4ny874","Installation de DG Academy Schools (gestion d'école)",150000,"qoZcZ1Zxi0uidRxGfwtOjlMBF4VXbKitHDvQwFnH.jpg",5,0],["hfma9uco","Cartes scolaires et couvertures de cahiers",4500,"548cwuJfKmyYPZn748OWJDW3IaiQVX9HqLG3hafl.jpg",5,0],["5qdue8v4","Conception de bulletin scolaire personnalisé",3000,"9TO9uLORsb9lFv1I9bSmRPRIm61z5hmxnxiXXuYM.jpg",5,0],["vwd2vigt","Conception de document sur mesure",2500,"wgfSOknLsAykFzmoew1DAm7bQ6ZlYaFNRUroaqUC.jpg",5,0],["i8mfcvid","Impression de bulletins et livrets de notes",25000,"dKb86M6LE6B7cIruJUREaK6NoR16UhcSfxmYh0Xy.jpg",5,0],["f2l1yd93","Mise en forme de mémoire ou de document",25000,"64NnLIU1EAit9SNFjV1g5Sc9VSgTUDC3xt2NVAiM.jpg",5,0]];
const boutDefaut = () => BOUT_DEF.map(x => ({ id: x[0], t: x[1], p: x[2], u: BOUT_BASE + '/prd_' + x[0], i: BOUT_IMG + x[3], c: BOUT_RAYONS[x[4]], on: x[4] !== 5, av: !!x[5] }));
const bout = () => { const b = vit().boutique || {}; return { on: b.on !== false, nom: b.nom || 'DG Academy', url: b.url || BOUT_BASE, produits: Array.isArray(b.produits) ? b.produits : boutDefaut() }; };
const lienHttps = u => typeof u === 'string' && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s"'<>]*)?$/i.test(u) && u.length < 300;
function vitrineW() {
  if (vit().on === false) return '';
  const B = bout(), court = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n);
  if (!B.on) return JSON.stringify({ v: 1, off: 1 });
  return JSON.stringify({ v: 1, n: court(B.nom, 40), u: lienHttps(B.url) ? B.url : BOUT_BASE, p: B.produits.filter(x => x.on !== false && lienHttps(x.u)).slice(0, 60).map(x => [court(x.t, 90), Math.max(0, Math.round(num(x.p))), x.u, lienHttps(x.i) ? x.i : '', court(x.c, 30), x.av ? 1 : 0]) });
}
const sauverBoutique = async (d, texte) => { const B = bout(); await sauverVitrine({ boutique: Object.assign({ on: B.on, nom: B.nom, url: B.url, produits: B.produits }, d) }); if (texte) journaliser('vitrine', texte); };
const boutImg = (u, l) => /^https:\/\/assets\.chariowcdn\.com\//.test(u) ? 'https://images.chariowcdn.com/cdn-cgi/image/format=auto,onerror=redirect,quality=medium-high,width=' + l + '/' + u : u;
function boutiqueCarte() {
  const B = bout(), P = B.produits, n = P.filter(x => x.on !== false).length;
  return '<div class="carte carte-pad" id="bout"><div class="bout-t"><div><h2>Boutique en ligne · ' + esc(B.nom) + '</h2><p class="muet" style="margin:2px 0 0">Les produits de votre boutique Chariow montrés dans l\'espace visiteur. Le client paie et reçoit son fichier sur Chariow.</p></div>' +
    '<div class="actions" style="flex-wrap:wrap"><a class="btn btn-clair" target="_blank" rel="noopener" href="' + esc(lienHttps(B.url) ? B.url : BOUT_BASE) + '">Voir la boutique</a>' + btn('Ajouter un produit', 'bout-form', 'btn-orange', 'plus') + '</div></div>' +
    '<div class="bout-g"><button class="bout-s' + (B.on ? ' on' : '') + '" role="switch" aria-checked="' + B.on + '" data-act="bout-on" id="bout-on" aria-label="Montrer la boutique dans l\'espace visiteur"></button><b>Montrer la boutique dans l\'espace visiteur</b></div>' +
    '<p class="muet" style="margin:0 0 10px"><b>' + n + '</b> produit' + (n > 1 ? 's' : '') + ' montré' + (n > 1 ? 's' : '') + ' sur ' + P.length + '. Interrupteur éteint : le produit est caché de l\'espace visiteur, il reste en vente sur Chariow. L\'étoile le met en avant sur l\'accueil.</p>' +
    '<div class="vit-svc bout-l">' + P.map((x, k) => '<div class="vit-l bout-p' + (x.on === false ? ' cache' : '') + '">' + (lienHttps(x.i) ? '<img loading="lazy" alt="" src="' + esc(boutImg(x.i, 120)) + '" onerror="this.style.visibility=\'hidden\'">' : '<span class="bout-v"></span>') +
      '<div class="bout-n"><div class="fort">' + esc(x.t) + '</div><div class="muet">' + esc(x.c || 'Autres') + ' · ' + fcfa(num(x.p)) + '</div></div>' +
      '<button class="bout-e' + (x.av ? ' on' : '') + '" data-act="bout-av" data-k="' + k + '" aria-pressed="' + !!x.av + '" aria-label="Mettre en avant ' + esc(x.t) + '" title="Mettre en avant sur l\'accueil">★</button>' +
      '<button class="bout-m" data-act="bout-form" data-k="' + k + '" aria-label="Modifier ' + esc(x.t) + '" title="Modifier">' + I('modifier') + '</button>' +
      '<button class="bout-s' + (x.on !== false ? ' on' : '') + '" role="switch" aria-checked="' + (x.on !== false) + '" data-act="bout-voir" data-k="' + k + '" aria-label="Montrer ' + esc(x.t) + '"></button></div>').join('') + '</div></div>';
}
/* v57 : images du bandeau d'accueil et messages de bienvenue, repris sur l'accueil de l'espace visiteur (champ « z ») */
function vitrineZ() {
  if (vit().on === false) return '';
  const A = acc(), court = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  return JSON.stringify({ v: 1, b: (A.bandeau || []).filter(x => /^[-\w]{20,}$/.test(String(x))).slice(0, 8).map(String), s: (A.slogans || []).map(x => court(x, 90)).filter(Boolean).slice(0, 8) });
}
const vitAJour = () => !!S.vitPub && S.vitPub.ok === true && S.vitPub.j === JSON.stringify(vitrineContenu()) && (S.vitPub.x || '') === vitrineExtras() && (S.vitPub.y || '') === vitrineY() && (S.vitPub.z || '') === vitrineZ() && (S.vitPub.w || '') === vitrineW();
/* Publie la vitrine si elle a changé. manuel = true : on prévient l'utilisateur du résultat. */
async function publierVitrine(manuel) {
  if (!estAdmin() || !S.vitPub) return false;
  const j = JSON.stringify(vitrineContenu()), x = vitrineExtras(), y = vitrineY(), z = vitrineZ(), w = vitrineW();
  if (S.vitPub.ok === true && S.vitPub.j === j && (S.vitPub.x || '') === x && (S.vitPub.y || '') === y && (S.vitPub.z || '') === z && (S.vitPub.w || '') === w) { if (manuel) toast('La vitrine est déjà à jour'); return true; }
  /* merge : on ne touche qu'aux champs connus de cette version ; un champ ajouté par une version plus récente est conservé */
  try { await db.collection('vitrine').doc('public').set({ j, x, y, z, w, maj: new Date().toISOString() }, { merge: true }); S.vitPub = { ok: true, j, x, y, z, w }; if (manuel) toast('Vitrine mise à jour'); return true; }
  catch (e) { S.vitPub = { ok: false, j: '' }; if (manuel) toast('La vitrine n\'est pas encore ouverte au public (autorisation à activer).', true); return false; }
}
let vitMinuterie = 0;
/* Après une modification faite par un responsable, la vitrine se met à jour toute seule (jamais pendant le chargement des données) */
function vitrineSuivre() {
  if (!estAdmin() || !S.vitPub || S.vitPub.ok !== true || !S.vitPret) return;
  clearTimeout(vitMinuterie); vitMinuterie = setTimeout(() => {
    if (!S.data.produits.length || vitAJour()) return;
    /* Garde-fou : si deux versions de l'application se réécrivent l'une l'autre, on s'arrête après 5 publications en 2 minutes */
    const t = Date.now(); S.vitEcr = (S.vitEcr || []).filter(x => t - x < 120000);
    if (S.vitEcr.length >= 5) { console.warn('vitrine : publications automatiques suspendues (trop rapprochées)'); return; }
    S.vitEcr.push(t); publierVitrine(false);
  }, 2500);
}
function dessinerQR(cv, texte, o2) {
  o2 = o2 || {};
  const dessiner = () => { const q = window.qrcode(0, 'M'); q.addData(texte); q.make(); const n = q.getModuleCount(), m = o2.marge == null ? 4 : o2.marge, k = Math.floor(cv.width / (n + m * 2)), o = Math.floor((cv.width - k * n) / 2), g = cv.getContext('2d');
    if (o2.transparent) g.clearRect(0, 0, cv.width, cv.height); else { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); } g.fillStyle = '#111';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(o + c * k, o + r * k, k, k); };
  if (window.qrcode) return dessiner();
  const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = dessiner; document.head.appendChild(s);
}
const sauverVitrine = d => { S.vitrine = Object.assign({}, S.vitrine, d); return ecrire(db.collection('parametres').doc('vitrine').set(d, { merge: true })); };
PAGES.vitrine = function () {
  const V = vit(), u = vitUrl(), P = S.data.produits.filter(p => p.actif !== false).sort((a, b) => String(a.categorie || '').localeCompare(String(b.categorie || '')) || a.nom.localeCompare(b.nom));
  const ok = S.vitPub && S.vitPub.ok === true, wa = lienWa((acc().reseaux || {}).whatsapp || ent().tel), n = reals().length;
  const etat = !S.vitPub ? badge('Vérification…', 'b-gris') : !ok ? badge('Pas encore ouverte au public', 'b-rouge') : V.on === false ? badge('Fermée', 'b-gris') : vitAJour() ? badge('En ligne et à jour', 'b-vert') : badge('En ligne · mise à jour en attente', 'b-orange');
  return entete('Espace visiteur', 'La page publique que vous envoyez à vos clients : vos travaux, vos prix, le bouton « Commander »', (voitWeb() ? btn('Commandes reçues' + (S.data.web.length ? ' (' + S.data.web.filter(x => x.statut !== 'traitee').length + ')' : ''), 'web-liste', 'btn-clair', 'comptoir') : '') + (ok ? btn('Mettre à jour la vitrine', 'vit-publier', 'btn-orange', 'ok') : '')) +
    (S.vitPub && !ok ? '<div class="info">La vitrine est prête, mais son accès au public n\'est pas encore activé dans la sécurité de l\'application. Tant que ce n\'est pas fait, les clients ne voient rien.</div>' : '') +
    (ok && !wa ? '<div class="info">Aucun numéro WhatsApp n\'est enregistré : le bouton « Commander » ne peut pas fonctionner. <a href="#/messages">Ajoutez le numéro de l\'imprimerie</a>.</div>' : '') +
    (ok && !n ? '<div class="info">Votre bibliothèque est vide : <a href="#/realisations">ajoutez des photos de vos travaux</a> pour remplir la vitrine.</div>' : '') +
    '<div class="grille g2"><div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>Le lien de votre vitrine</h2><p style="margin:0 0 10px">' + etat + '</p>' +
    '<input readonly class="vit-lien" value="' + esc(u) + '" onfocus="this.select()" aria-label="Lien de la vitrine">' +
    '<div class="actions" style="margin:10px 0 14px;flex-wrap:wrap"><button class="btn btn-clair" data-act="vit-copier">Copier le lien</button><a class="btn btn-vert" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Découvrez nos travaux et nos prix · ' + ent().nom + '\n' + u) + '">Envoyer par WhatsApp</a><a class="btn btn-clair" target="_blank" rel="noopener" href="' + esc(u) + '">Voir la vitrine</a></div>' +
    '<div class="vit-qr"><canvas id="vit-qr" width="440" height="440" aria-label="QR code de la vitrine"></canvas><div><p class="fort" style="margin:0 0 4px">QR code de la vitrine</p><p class="muet" style="margin:0 0 10px">À imprimer sur vos affiches, vos reçus, vos cartes ou la vitre du magasin : le client le scanne avec son téléphone et arrive sur la vitrine.</p><button class="btn btn-clair btn-petit" data-act="vit-qr">Télécharger l\'image</button></div></div></div>' +
    '<div class="carte carte-pad"><h2>Textes de la vitrine</h2><form id="f-vit">' +
    '<label class="check"><input type="checkbox" name="on"' + (V.on !== false ? ' checked' : '') + '> Vitrine ouverte au public</label><label class="check"><input type="checkbox" name="livres"' + (V.livres !== false ? ' checked' : '') + '> Montrer les livres de DG Éditions en diffusion</label>' +
    champ('Phrase d\'accroche', input('accroche', V.accroche, 'maxlength="80" required')) + champ('Phrase d\'explication', input('sous', V.sous, 'maxlength="160"')) +
    champ('Horaires d\'ouverture', input('horaires', V.horaires, 'maxlength="120" placeholder="Ex. : tous les jours de 8 h à 3 h du matin, le vendredi dès 13 h 30"')) +
    '<p class="muet" style="margin:0 0 12px">Le numéro WhatsApp, Facebook, TikTok et les offres du moment se règlent dans <a href="#/messages">Messages et accueil</a>. L\'adresse vient des informations de l\'entreprise.</p>' +
    '<div class="actions"><button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer</button></div></form></div></div>' +
    '<div class="carte carte-pad"><h2>Services et prix montrés au public</h2><p class="muet" style="margin:0 0 10px">« Prix affiché » montre le prix le plus bas, sous la forme « à partir de ». « Sur devis » montre le service sans son prix. Vos coûts et vos marges ne sont jamais publiés.</p>' +
    '<div class="vit-svc">' + P.map(p => { const c = vitChoix(p), m = prixMini(p); return '<div class="vit-l"><div><div class="fort">' + esc(p.nom) + '</div><div class="muet">' + esc(p.categorie || 'Autres services') + (m ? ' · à partir de ' + fcfa(m) + ' / ' + esc(p.unite || 'unité') : ' · prix calculé') + '</div></div><select data-vit="' + esc(p.id) + '" aria-label="Affichage de ' + esc(p.nom) + '">' + (m ? '<option value="prix"' + (c === 'prix' ? ' selected' : '') + '>Prix affiché</option>' : '') + '<option value="devis"' + (c === 'devis' ? ' selected' : '') + '>Sur devis</option><option value="non"' + (c === 'non' ? ' selected' : '') + '>Masqué</option></select></div>'; }).join('') + '</div>' +
    '<div class="actions" style="margin-top:14px"><button class="btn btn-orange" data-act="vit-choix">' + I('ok') + 'Enregistrer les choix</button></div></div></div>' + boutiqueCarte();
};
POST.vitrine = c => {
  const f = $('#f-vit', c), cv = $('#vit-qr', c); if (cv) dessinerQR(cv, vitUrl());
  f.onsubmit = async e => { e.preventDefault(); const ck = n => f.querySelector('[name=' + n + ']').checked;
    await sauverVitrine({ on: ck('on'), livres: ck('livres'), accroche: v(f, 'accroche'), sous: v(f, 'sous'), horaires: v(f, 'horaires') }); journaliser('vitrine', ck('on') ? 'Textes de la vitrine modifiés' : 'Vitrine fermée au public');
    if (!await publierVitrine(false)) toast('Réglages enregistrés'); else toast('Vitrine mise à jour'); page(); };
};

/* ============ Pointage du personnel et cartes professionnelles ============ */
/* La journée de travail se termine à 5 h du matin : un départ à 3 h compte pour la veille */
const jourTravail = d => isoJour(new Date((d || new Date()).getTime() - 5 * 36e5));
const ptg = () => Object.assign({ libre: false, debut: '08:00', tolerance: 10, fiches: {} }, S.pointage || {});
const ficheDe = uid => Object.assign({ mat: '', poste: '', tel: '', photo: '', debut: '', appel: '', civ: '' }, (ptg().fiches || {})[uid] || {});
const personnel = () => (estAdmin() ? S.data.users.filter(u => u.actif) : [Object.assign({ id: S.user.uid }, S.profil)]).slice().sort((a, b) => String(a.nom).localeCompare(String(b.nom)));
const hm = d => d ? String(d.getHours()).padStart(2, '0') + ' h ' + String(d.getMinutes()).padStart(2, '0') : '—';
const minutesHM = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : 480; };
const prevuDe = uid => minutesHM(ficheDe(uid).debut || ptg().debut);
/* Minutes écoulées depuis le début (minuit) de la journée de travail */
const minutesDepuis = (jour, d) => Math.round((d.getTime() - new Date(jour + 'T00:00').getTime()) / 60000);
const retardDe = p => { const a = toDate(p.arrivee); if (!a) return 0; const r = minutesDepuis(p.jour, a) - prevuDe(p.uid) - num(ptg().tolerance); return r > 0 ? r + num(ptg().tolerance) : 0; };
const heuresDe = p => { const a = toDate(p.arrivee), d = toDate(p.depart); return a && d && d > a ? (d - a) / 36e5 : 0; };
const hfmtD = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); };
const retTxt = r => r >= 60 ? hfmtD(r / 60) : r + ' min';
const pointageDe = (uid, jour) => S.data.pointages.find(p => p.id === uid + '_' + jour);
const sauverPointage = d => { S.pointage = Object.assign({}, S.pointage, d); return ecrire(db.collection('parametres').doc('pointage').set(d, { merge: true })); };
const validiteCarte = () => 'déc. ' + (new Date().getFullYear() + 1);
const qrCarte = mat => 'DGI|' + mat;
function etatJour(u, p, jour) {
  if (p) { const r = retardDe(p); if (toDate(p.depart)) return badge(r ? 'Parti · ret. ' + retTxt(r) : 'Parti', r ? 'b-orange' : 'b-gris'); return badge(r ? 'Retard ' + retTxt(r) : 'Présent', r ? 'b-orange' : 'b-vert'); }
  if (jour !== jourTravail()) return badge('Absent', 'b-rouge');
  return minutesDepuis(jour, new Date()) > prevuDe(u.id) + num(ptg().tolerance) ? badge('Absent', 'b-rouge') : badge('Attendu', 'b-gris');
}
/* Enregistre une arrivée, puis un départ. L'heure est celle du serveur : elle ne dépend pas de l'horloge du téléphone. */
async function pointer(uid, nom, mode) {
  const j = jourTravail(), id = uid + '_' + j, ex = pointageDe(uid, j), ref = db.collection('pointages').doc(id);
  if (!ex) { await ref.set({ uid, nom, jour: j, arrivee: now(), depart: null, mode, par: S.profil.nom, createdAt: now() }); return 'arrivee'; }
  if (!toDate(ex.depart)) { if (Date.now() - toDate(ex.arrivee).getTime() < 30 * 60000) return 'deja'; await ref.update({ depart: now(), modeDepart: mode, parDepart: S.profil.nom }); return 'depart'; }
  return 'complet';
}
const texteResultat = (r, nom) => r === 'arrivee' ? 'Arrivée enregistrée : ' + nom : r === 'depart' ? 'Départ enregistré : ' + nom : r === 'deja' ? nom + ' a déjà pointé son arrivée il y a moins de 30 minutes' : nom + ' a déjà pointé son arrivée et son départ aujourd\'hui';
function chargerScript(src, cle) { return window[cle] ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Chargement impossible')); document.head.appendChild(s); }); }
async function qrImage(texte, taille, o2) { await chargerScript('qrcode.js', 'qrcode'); const cv = document.createElement('canvas'); cv.width = cv.height = taille || 300; dessinerQR(cv, texte, o2); return cv.toDataURL('image/png'); }
function carteHtml(u, qr) {
  const f = ficheDe(u.id), ph = f.photo ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(f.photo) + '&sz=w300' : '', fond = graph().fondCarte;
  if (fond) return '<div class="cpv" style="background-image:url(https://drive.google.com/thumbnail?id=' + encodeURIComponent(fond) + '&sz=w900)"><div class="cpv-l">' + marqueLarge() + '</div><div class="cpv-ph">' + (ph ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(ph) + '">' : '<span>' + esc(initiales(u.nom)) + '</span>') + '</div>' +
    '<div class="cpv-i"><b>' + esc((civDe(u.id) ? civDe(u.id) + ' ' : '') + u.nom) + '</b><span>' + esc(f.poste || ROLES[u.role] || '') + '</span><em>Matricule ' + esc(f.mat || '—') + '</em></div>' +
    '<div class="cpv-q">' + (qr ? '<img alt="QR code de la carte" src="' + qr + '">' : '') + '</div><div class="cpv-v">Valable jusqu\'en ' + validiteCarte() + '</div></div>';
  return '<div class="cpro"><div class="cpro-t"><b><i>DG</i> IMPRIMERIE</b><span>ABIDJAN</span></div><div class="cpro-c"><div class="cpro-ph">' + (ph ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(ph) + '">' : '<span>' + esc(initiales(u.nom)) + '</span>') + '</div>' +
    '<div class="cpro-i"><b>' + esc(u.nom) + '</b><span>' + esc(f.poste || ROLES[u.role] || '') + '</span><span>Matricule ' + esc(f.mat || '—') + '</span>' + (f.tel ? '<span>' + esc(f.tel) + '</span>' : '') + '</div></div>' +
    '<div class="cpro-b">' + (qr ? '<img class="cpro-qr" alt="QR code de la carte" src="' + qr + '">' : '<div class="cpro-qr"></div>') + '<div><b>Carte professionnelle</b><span>Valable jusqu\'en ' + validiteCarte() + '</span><span>' + esc(ent().nom) + '</span></div></div></div>';
}
/* Donne un matricule (DG-001, DG-002…) à chaque employé qui n'en a pas encore */
function donnerMatricules() {
  if (!estAdmin() || !S.pointageCharge) return;
  const F = Object.assign({}, ptg().fiches), sans = S.data.users.filter(u => u.actif && !(F[u.id] || {}).mat); if (!sans.length) return;
  let n = Object.keys(F).reduce((m, k) => Math.max(m, parseInt(String((F[k] || {}).mat).replace(/\D/g, ''), 10) || 0), 0);
  sans.sort((a, b) => String(a.nom).localeCompare(String(b.nom))).forEach(u => { n++; F[u.id] = Object.assign({}, F[u.id], { mat: 'DG-' + String(n).padStart(3, '0') }); });
  sauverPointage({ fiches: F });
}
PAGES.pointage = function () {
  const j = jourTravail(), auj = new Date(), P = personnel(), moisC = j.slice(0, 7), dPrec = new Date(auj.getFullYear(), auj.getMonth() - 1, 15), moisP = isoJour(dPrec).slice(0, 7), mois = S.f.ptgMois === moisP ? moisP : moisC;
  const nomMois = m => new Date(m + '-15T00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const duMois = S.data.pointages.filter(p => String(p.jour).slice(0, 7) === mois);
  if (!estAdmin()) {
    const u = P[0], p = pointageDe(u.id, j), miens = duMois.filter(x => x.uid === u.id).sort((a, b) => String(b.jour).localeCompare(String(a.jour))), libre = ptg().libre === true;
    return entete('Ma carte et mon pointage', new Date(j + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) +
      '<div class="grille g2"><div><div id="ma-carte" data-uid="' + esc(u.id) + '">' + carteHtml(u, '') + '</div>' +
      (libre ? (p && toDate(p.depart) ? '<div class="info" style="margin-top:12px">Journée terminée : arrivée et départ sont enregistrés.</div>' : '<button class="btn btn-orange ptg-gros" data-act="ptg-moi">' + I('horloge') + (p ? 'Pointer mon départ' : 'Pointer mon arrivée') + '</button>')
        : '<div class="info" style="margin-top:12px">Pour pointer, présentez votre carte au responsable : il scanne le QR code à votre arrivée et à votre départ.</div>') +
      '<div class="grille g3" style="margin-top:12px">' + stat('Arrivée', p ? hm(toDate(p.arrivee)) : '—', p && retardDe(p) ? 'retard de ' + retTxt(retardDe(p)) : '', 'horloge', ['#E5F5EC', '#1E8E4E']) + stat('Départ', p && toDate(p.depart) ? hm(toDate(p.depart)) : '—', '', 'horloge', ['#E8F0FC', '#164f96']) + stat('Ce mois', hfmtD(miens.reduce((s, x) => s + heuresDe(x), 0)), miens.length + ' jour(s)', 'rapports', ['#FFF4E0', '#8a4f00']) + '</div></div>' +
      '<div class="carte carte-pad"><h2>Mes présences · ' + esc(nomMois(mois)) + '</h2>' + (miens.length ? miens.map(x => '<div class="ligne-liste" style="cursor:default"><div><div class="fort">' + new Date(x.jour + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '</div><div class="muet">' + hm(toDate(x.arrivee)) + ' → ' + (toDate(x.depart) ? hm(toDate(x.depart)) + ' · ' + hfmtD(heuresDe(x)) : 'départ non pointé') + '</div></div>' + (retardDe(x) ? badge('Retard ' + retTxt(retardDe(x)), 'b-orange') : badge('À l\'heure', 'b-vert')) + '</div>').join('') : '<p class="muet" style="margin:0">Aucune présence enregistrée ce mois-ci.</p>') + '</div></div>';
  }
  const Q = P.filter(u => u.role !== 'pdg'), duJour = Q.map(u => ({ u, p: pointageDe(u.id, j) })), presents = duJour.filter(x => x.p).length, retards = duJour.filter(x => x.p && retardDe(x.p)).length;
  const absents = duJour.filter(x => !x.p && minutesDepuis(j, auj) > prevuDe(x.u.id) + num(ptg().tolerance)).length, G = ptg();
  return entete('Pointage et cartes professionnelles', new Date(j + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), btn('Imprimer les cartes', 'ptg-cartes', 'btn-clair', 'imprimer') + btn('Scanner une carte', 'ptg-scan', 'btn-orange', 'qr')) +
    '<div class="grille g4" style="margin-bottom:16px">' + stat('Présents', presents + ' sur ' + Q.length, 'aujourd\'hui', 'equipe', ['#E5F5EC', '#1E8E4E']) + stat('En retard', retards, 'tolérance de ' + num(G.tolerance) + ' min', 'horloge', ['#FFF4E0', '#8a4f00']) + stat('Absents', absents, 'heure prévue dépassée', 'alerte', ['#FDECEC', '#a11f1f']) + stat('Heures du mois', hfmtD(duMois.reduce((s, x) => s + heuresDe(x), 0)), nomMois(mois), 'rapports', ['#E8F0FC', '#164f96']) + '</div>' +
    '<div class="grille g2"><div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>Présences du jour</h2><div class="tableau-wrap"><table class="tab ptg-tab"><thead><tr><th>Employé</th><th>Arrivée</th><th>Départ</th><th>Heures</th><th>État</th></tr></thead><tbody>' +
    duJour.map(({ u, p }) => '<tr class="clic" data-act="ptg-manuel" data-id="' + esc(u.id) + '"><td><div class="fort">' + esc(u.nom) + '</div><div class="muet">' + esc(ficheDe(u.id).poste || ROLES[u.role] || '') + ' · ' + esc(ficheDe(u.id).mat || '') + '</div></td><td>' + (p ? hm(toDate(p.arrivee)) : '—') + '</td><td>' + (p && toDate(p.depart) ? hm(toDate(p.depart)) : '—') + '</td><td>' + (p && heuresDe(p) ? hfmtD(heuresDe(p)) : '—') + '</td><td>' + etatJour(u, p, j) + '</td></tr>').join('') +
    (Q.length ? '' : '<tr><td colspan="5" class="muet" style="white-space:normal;padding:18px 8px">Aucun employé pour l\'instant. Créez les comptes de votre équipe dans <a href="#/equipe">Équipe</a> : ils apparaîtront ici avec leur carte.</td></tr>') +
    '</tbody></table></div><p class="muet" style="margin:10px 0 0">Appuyez sur une ligne pour corriger ou saisir un pointage à la main (oubli, panne). Le PDG ne pointe pas.</p></div>' +
    '<div class="carte carte-pad"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><h2 style="margin:0">Récapitulatif du mois</h2><select data-ptg-mois aria-label="Mois">' + [moisC, moisP].map(m => '<option value="' + m + '"' + (m === mois ? ' selected' : '') + '>' + esc(nomMois(m)) + '</option>').join('') + '</select></div>' +
    '<div class="tableau-wrap"><table class="tab"><thead><tr><th>Employé</th><th>Jours</th><th>Retards</th><th>Heures</th><th>Départs oubliés</th></tr></thead><tbody>' + Q.map(u => { const L = duMois.filter(x => x.uid === u.id); return '<tr><td class="fort">' + esc(u.nom) + '</td><td>' + L.length + '</td><td>' + L.filter(x => retardDe(x)).length + '</td><td>' + hfmtD(L.reduce((s, x) => s + heuresDe(x), 0)) + '</td><td>' + L.filter(x => !toDate(x.depart) && x.jour !== j).length + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>' +
    '<div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>Cartes professionnelles</h2><p class="muet" style="margin:0 0 10px">Appuyez sur un employé pour compléter sa carte (poste, téléphone, photo, heure d\'arrivée prévue).</p>' +
    P.map(u => { const f = ficheDe(u.id); return '<div class="ligne-liste" data-act="ptg-fiche" data-id="' + esc(u.id) + '"><div style="display:flex;gap:10px;align-items:center"><div class="avatar">' + esc(initiales(u.nom)) + '</div><div><div class="fort">' + esc(u.nom) + '</div><div class="muet">' + esc(f.mat || 'matricule en cours') + ' · arrivée prévue ' + esc((f.debut || G.debut).replace(':', ' h ')) + '</div></div></div>' + (f.photo ? badge('Photo', 'b-vert') : badge('Sans photo', 'b-gris')) + '</div>'; }).join('') + '</div>' +
    '<div class="carte carte-pad"><h2>Règles du pointage</h2><form id="f-ptg"><div class="ligne-champs">' + champ('Heure d\'arrivée habituelle', input('debut', G.debut, 'type="time" required')) + champ('Tolérance de retard (minutes)', input('tolerance', G.tolerance, 'type="number" min="0" max="120" inputmode="numeric" required')) + '</div>' +
    '<label class="check"><input type="checkbox" name="libre"' + (G.libre === true ? ' checked' : '') + '> Les employés peuvent pointer eux-mêmes depuis leur téléphone</label><p class="muet" style="margin:0 0 12px">Décoché (conseillé) : seul un responsable pointe, en scannant la carte dans l\'imprimerie. Coché : chacun pointe depuis son application, même hors de l\'imprimerie.</p>' +
    '<div class="actions"><button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer</button></div></form></div></div></div>';
};
POST.pointage = c => {
  const mc = $('#ma-carte', c);
  if (mc) { const u = personnel()[0], f = ficheDe(u.id); if (f.mat) qrImage(qrCarte(f.mat), 300).then(q => { if (mc.isConnected) mc.innerHTML = carteHtml(u, q); }).catch(() => {}); return; }
  donnerMatricules();
  const f = $('#f-ptg', c), s = $('[data-ptg-mois]', c);
  if (s) s.onchange = () => { S.f.ptgMois = s.value; page(); };
  if (f) f.onsubmit = async e => { e.preventDefault(); await sauverPointage({ debut: v(f, 'debut') || '08:00', tolerance: Math.max(0, Math.min(120, Math.round(num(v(f, 'tolerance'))))), libre: f.querySelector('[name=libre]').checked }); journaliser('pointage', 'Règles du pointage modifiées'); toast('Règles enregistrées'); page(); };
};
function formFichePro(u) {
  const f = ficheDe(u.id), relie = !!lienSur(acc().relaisUrl);
  modal({
    titre: 'Carte de ' + u.nom,
    corps: '<div id="apercu-carte">' + carteHtml(u, '') + '</div><form id="f-fiche" style="margin-top:14px"><div class="ligne-champs">' + champ('Poste affiché sur la carte', input('poste', f.poste, 'maxlength="40" placeholder="' + esc(ROLES[u.role] || '') + '"')) + champ('Téléphone', input('tel', f.tel, 'maxlength="20" inputmode="tel" placeholder="07 00 00 00 00"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Matricule', input('mat', f.mat, 'maxlength="12" required')) + champ('Heure d\'arrivée prévue', input('debut', f.debut, 'type="time"')) + '</div>' +
      '<div class="ligne-champs">' + champ('Civilité', select('civ', [{ v: '', l: '—' }, { v: 'M.', l: 'Monsieur (M.)' }, { v: 'Mme', l: 'Madame (Mme)' }, { v: 'Mlle', l: 'Mademoiselle (Mlle)' }], f.civ || '')) + champ('Nom affiché à l\'accueil', input('appel', f.appel, 'maxlength="40" placeholder="Vide : nom du compte"')) + '</div>' + '<div class="champ"><label>Photo d\'identité</label><input type="file" name="photo" accept="image/*"><span class="muet" style="font-size:12.5px">' + (relie ? 'Photo de face, fond clair. Elle est rangée dans le Google Drive de l\'entreprise, dossier du personnel.' : 'La banque d\'images Google Drive n\'est pas reliée : la carte portera les initiales.') + '</span></div></form>',
    pied: '<button class="btn btn-clair" data-act="ptg-carte-une" data-id="' + esc(u.id) + '">' + I('imprimer') + 'Imprimer cette carte</button><button class="btn btn-orange" id="b-fiche">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      if (f.mat) qrImage(qrCarte(f.mat), 300).then(q => { const a = $('#apercu-carte', el); if (a) a.innerHTML = carteHtml(u, q); }).catch(() => {});
      const fm = $('#f-fiche', el), b = $('#b-fiche', el);
      b.onclick = async () => {
        const mat = v(fm, 'mat').toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (!mat) return toast('Le matricule est obligatoire.', true);
        if (Object.keys(ptg().fiches || {}).some(k => k !== u.id && (ptg().fiches[k] || {}).mat === mat)) return toast('Ce matricule est déjà celui d\'un autre employé.', true);
        const d = { mat, poste: v(fm, 'poste'), tel: v(fm, 'tel'), debut: v(fm, 'debut'), appel: v(fm, 'appel'), civ: v(fm, 'civ'), photo: f.photo || '' }, file = fm.querySelector('[name=photo]').files[0];
        b.disabled = true;
        try { if (file) { if (!/^image\//.test(file.type)) throw new Error('Ce fichier n\'est pas une image.'); b.textContent = 'Envoi de la photo…'; d.photo = await envoyerImageDrive(file, 'Photo ' + u.nom, 'photo'); }
          await sauverPointage({ fiches: Object.assign({}, ptg().fiches, { [u.id]: d }) }); journaliser('pointage', 'Carte professionnelle de ' + u.nom + ' modifiée'); toast('Carte enregistrée'); fermer(); page();
        } catch (e) { b.disabled = false; b.textContent = 'Enregistrer'; toast(e.message || 'Enregistrement impossible.', true); }
      };
    }
  });
}
async function imprimerCartes(liste) {
  const L = liste.filter(u => ficheDe(u.id).mat); if (!L.length) return toast('Aucune carte à imprimer.', true);
  const qrs = await Promise.all(L.map(u => qrImage(qrCarte(ficheDe(u.id).mat), 360)));
  $('#print-root').innerHTML = '<div class="cpro-planche' + (graph().fondCarte ? ' v' : '') + '">' + L.map((u, i) => carteHtml(u, qrs[i])).join('') + '</div>';
  setTimeout(() => window.print(), 400);
}
function formPointageManuel(u) {
  const j0 = jourTravail(), t = d => d ? String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '';
  modal({
    titre: 'Pointage de ' + u.nom,
    corps: '<form id="f-pm">' + champ('Jour de travail', input('jour', j0, 'type="date" max="' + j0 + '" required')) + '<div class="ligne-champs">' + champ('Heure d\'arrivée', input('arr', '', 'type="time" required')) + champ('Heure de départ', input('dep', '', 'type="time"')) + '</div>' +
      champ('Motif de la saisie à la main', input('note', '', 'maxlength="100" placeholder="Ex. : carte oubliée"')) + '<p class="muet" style="margin:0">Un départ plus tôt que l\'arrivée est compté sur le lendemain (travail de nuit).</p></form>',
    pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-pm">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => {
      const f = $('#f-pm', el), remplir = () => { const p = pointageDe(u.id, v(f, 'jour')); f.querySelector('[name=arr]').value = p ? t(toDate(p.arrivee)) : ''; f.querySelector('[name=dep]').value = p ? t(toDate(p.depart)) : ''; f.querySelector('[name=note]').value = (p && p.note) || ''; };
      remplir(); f.querySelector('[name=jour]').onchange = remplir;
      $('#b-pm', el).onclick = async () => {
        const jour = v(f, 'jour'), arr = v(f, 'arr'), dep = v(f, 'dep'); if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || jour > j0) return toast('Choisissez un jour valable.', true); if (!arr) return toast('Indiquez l\'heure d\'arrivée.', true);
        const a = new Date(jour + 'T' + arr + ':00'); if (a.getHours() < 5) a.setDate(a.getDate() + 1);
        let d = null; if (dep) { d = new Date(jour + 'T' + dep + ':00'); while (d <= a) d.setDate(d.getDate() + 1); }
        const ex = pointageDe(u.id, jour), donnees = { uid: u.id, nom: u.nom, jour, arrivee: TS.fromDate(a), depart: d ? TS.fromDate(d) : null, mode: 'manuel', par: S.profil.nom, note: v(f, 'note') };
        if (!ex) donnees.createdAt = now();
        await ecrire(db.collection('pointages').doc(u.id + '_' + jour).set(donnees, { merge: true }), 'Pointage enregistré'); journaliser('pointage', 'Pointage saisi à la main : ' + u.nom + ' (' + jour + ')'); fermer();
      };
    }
  });
}
/* Lecture du QR code par la caméra : lecteur du navigateur s'il existe, sinon lecteur embarqué */
function ouvrirScan(gen) {
  let flux = null, arret = false, lecteur = null; const vue = {};
  /* camera = true : la carte est lue par la caméra. Une carte qui reste devant l'objectif n'est comptée qu'une fois :
     elle doit avoir quitté l'image pendant 3 secondes avant d'être relue. */
  const traiterGen = (texte, el, camera) => {
    const t = String(texte || '').trim(), z = $('#scan-res', el); if (!t || !z) return;
    if (camera) { const k = vue[t] || 0; vue[t] = Date.now(); if (Date.now() - k < 3000) return; }
    if (/^https:\/\/[^/]*wave\.com\//i.test(t)) { z.className = 'scan-res info'; z.innerHTML = '<b>QR de paiement Wave</b>Ce code sert au client pour payer.'; return; }
    const m = t.replace(/^DGI\|/, '').toUpperCase(), uid = Object.keys(ptg().fiches || {}).find(k => (ptg().fiches[k] || {}).mat === m), u = uid && S.data.users.find(x => x.id === uid);
    if (u) { const f = ficheDe(uid), p = pointageDe(uid, jourTravail()); z.className = 'scan-res ' + (u.actif !== false ? 'ok' : 'ko'); z.innerHTML = '<b>' + esc(u.nom) + '</b>' + esc((f.poste || ROLES[u.role] || '') + ' · ' + m + ' · ' + (u.actif === false ? 'compte désactivé' : p && p.arrivee ? 'présent depuis ' + hm(toDate(p.arrivee)) : 'pas encore pointé aujourd\'hui')) + (peut('pointage') && estAdmin() ? '<button class="btn btn-clair btn-petit" data-act="ptg-scan" style="margin-top:8px">' + I('horloge') + 'Pointer cette carte</button>' : ''); return; }
    const n = norm(t.replace(/^DGC\|/, '')), c = S.data.commandes.find(x => norm(x.numero) === n || x.id === t.replace(/^DGC\|/, ''));
    if (c && peut('commandes')) { arret = true; fermerTout(); detailCommande(c.id); return; }
    z.className = 'scan-res ko'; z.textContent = 'Code inconnu : ' + t.slice(0, 60);
  };
  const traiter = async (texte, el, camera) => {
    if (gen) return traiterGen(texte, el, camera);
    const mat = String(texte || '').replace(/^DGI\|/, '').trim().toUpperCase(), z = $('#scan-res', el); if (!mat || !z) return;
    if (camera) { const t = vue[mat] || 0; vue[mat] = Date.now(); if (Date.now() - t < 3000) return; }
    const uid = Object.keys(ptg().fiches || {}).find(k => (ptg().fiches[k] || {}).mat === mat), u = uid && S.data.users.find(x => x.id === uid && x.actif);
    if (!u) { z.className = 'scan-res ko'; z.textContent = 'Carte inconnue : ' + mat; return; }
    try { const r = await pointer(u.id, u.nom, 'scan'); z.className = 'scan-res ' + (r === 'arrivee' || r === 'depart' ? 'ok' : 'info'); z.innerHTML = '<b>' + esc(u.nom) + '</b>' + esc(r === 'arrivee' ? 'Arrivée enregistrée à ' + hm(new Date()) : r === 'depart' ? 'Départ enregistré à ' + hm(new Date()) : texteResultat(r, u.nom)); }
    catch (e) { z.className = 'scan-res ko'; z.textContent = 'Enregistrement impossible. Vérifiez la connexion.'; }
  };
  modal({
    titre: gen ? 'Scanner un QR code' : 'Scanner une carte',
    corps: '<div class="scan-z"><video id="scan-v" playsinline muted></video><div class="scan-cadre"></div></div><div id="scan-res" class="scan-res info" role="status">' + (gen ? 'Carte professionnelle, bon de commande ou facture : présentez le QR code devant la caméra.' : 'Présentez le QR code de la carte devant la caméra.') + '</div>' +
      '<form id="f-scan" class="scan-f"><input name="mat" placeholder="' + (gen ? 'ou tapez un n° de commande ou un matricule' : 'ou tapez le matricule (DG-001)') + '" autocomplete="off" aria-label="' + (gen ? 'Numéro ou matricule' : 'Matricule') + '"><button class="btn btn-clair" type="submit">' + (gen ? 'Chercher' : 'Pointer') + '</button></form>',
    pied: '<button class="btn btn-orange" data-ferme>Terminer</button>',
    ouvert: async el => {
      const vid = $('#scan-v', el), fs = $('#f-scan', el), z = $('#scan-res', el);
      fs.onsubmit = e => { e.preventDefault(); const m = v(fs, 'mat'); if (m) { traiter(m, el, false); fs.querySelector('[name=mat]').value = ''; } };
      const obs = new MutationObserver(() => { if (!el.isConnected) { arret = true; obs.disconnect(); if (flux) flux.getTracks().forEach(t => t.stop()); } }); obs.observe($('#modal-root'), { childList: true });
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('sans caméra');
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
        if (arret) { flux.getTracks().forEach(t => t.stop()); return; }
        vid.srcObject = flux; await vid.play();
        if ('BarcodeDetector' in window) { try { lecteur = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { lecteur = null; } }
        if (!lecteur) await chargerScript('jsqr.js', 'jsQR');
        const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
        const tour = async () => {
          if (arret) return;
          if (vid.readyState >= 2 && vid.videoWidth) {
            try {
              if (lecteur) { const r = await lecteur.detect(vid); if (r && r[0]) traiter(r[0].rawValue, el, true); }
              else { const k = Math.min(1, 640 / vid.videoWidth); cv.width = Math.round(vid.videoWidth * k); cv.height = Math.round(vid.videoHeight * k); g.drawImage(vid, 0, 0, cv.width, cv.height); const d = g.getImageData(0, 0, cv.width, cv.height), r = window.jsQR(d.data, cv.width, cv.height); if (r && r.data) traiter(r.data, el, true); }
            } catch (e) { /* image illisible : on réessaie */ }
          }
          setTimeout(tour, 220);
        };
        tour();
      } catch (e) { $('.scan-z', el).style.display = 'none'; z.textContent = gen ? 'Caméra indisponible ou refusée. Tapez le n° de la commande ou le matricule de la carte.' : 'Caméra indisponible ou refusée. Tapez le matricule inscrit sur la carte.'; }
    }
  });
}
/* ============ Accusés de lecture des messages au personnel ============ */
function marquerLus() {
  if (!S.user || estAssocie()) return;
  let lus = []; try { lus = JSON.parse(localStorage.getItem('dg-msg-lus-' + S.user.uid) || '[]'); } catch (e) { lus = []; }
  const nv = messagesPourMoi().filter(m => m.id && lus.indexOf(m.id) < 0); if (!nv.length) return;
  try { localStorage.setItem('dg-msg-lus-' + S.user.uid, JSON.stringify(lus.concat(nv.map(m => m.id)).slice(-80))); } catch (e) { /* rien */ }
  const vus = {}; nv.forEach(m => { vus[m.id] = new Date().toISOString(); });
  db.collection('lectures').doc(S.user.uid).set({ uid: S.user.uid, nom: S.profil.nom, role: role(), vus }, { merge: true }).catch(() => {});
}
function lecteursDe(m) {
  const vise = u => m.cible === 'tous' || !m.cible || u.role === 'admin' || u.role === 'pdg' || (m.cible === 'atelier' && (u.role === 'operateur' || u.role === 'pao')) || (m.cible === 'caisse' && u.role === 'caissier');
  const cibles = S.data.users.filter(u => u.actif && u.id !== m.parUid && vise(u)), lus = cibles.filter(u => { const l = S.data.lectures.find(x => x.id === u.id); return l && l.vus && l.vus[m.id]; });
  return { n: cibles.length, lus, pas: cibles.filter(u => lus.indexOf(u) < 0) };
}
const lecteursHtml = m => { if (!estAdmin()) return ''; const r = lecteursDe(m); if (!r.n) return ''; return '<div class="lu-par"><b>Lu par ' + r.lus.length + ' sur ' + r.n + '</b>' + (r.lus.length ? ' : ' + esc(r.lus.map(u => u.nom).join(', ')) : '') + (r.pas.length && r.lus.length ? ' · pas encore : ' + esc(r.pas.map(u => u.nom).join(', ')) : '') + '</div>'; };

/* ============ Paiement Wave Business : le QR code du marchand, à faire scanner par le client ============ */
const lienWave = () => { const u = String((S.params || {}).waveLien || '').trim(); try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)wave\.com$/i.test(x.hostname) ? x.href : ''; } catch (e) { return ''; } };
function majWaveQr() { const l = lienWave(); if (!l) { S.waveQrImg = ''; S.waveQrLien = ''; return; } if (S.waveQrLien === l && S.waveQrImg) return; S.waveQrLien = l; qrImage(l, 520).then(q => { if (S.waveQrLien === l) { S.waveQrImg = q; $$('img.wave-qr').forEach(i => { i.src = q; }); } }).catch(() => {}); qrImage(l, 360, { marge: 1, transparent: true }).then(q => { if (S.waveQrLien === l) { S.waveQrMini = q; $$('img.wave-qr-mini').forEach(i => { i.src = q; }); } }).catch(() => {}); }
function ouvrirWave(montant, objet) {
  if (!lienWave()) return toast(estAdmin() ? 'Enregistrez d\'abord votre QR code Wave Business dans Paramètres.' : 'Le QR code Wave Business n\'est pas encore enregistré.', true);
  majWaveQr();
  modal({ titre: 'Payer par Wave',
    corps: '<div class="wave-z"><div class="wave-t"><b>' + esc(ent().nom) + '</b><span>Wave Business</span></div><img class="wave-qr" alt="QR code Wave Business" src="' + (S.waveQrImg || '') + '">' +
      (num(montant) > 0 ? '<p class="wave-m">Montant à payer<b>' + fcfa(montant) + '</b>' + (objet ? '<span>' + esc(objet) + '</span>' : '') + '</p>' : '') +
      '<p class="wave-c">Le client ouvre son application Wave, appuie sur « Scanner », vise ce code, puis saisit le montant.</p></div>',
    pied: '<button class="btn btn-orange" data-ferme>Fermer</button>' });
}
const bandeWaveHtml = () => lienWave() && peut('comptoir') ? '<button class="wave-bande" data-act="wave-qr">' + I('qr') + '<span><b>Paiement Wave Business</b><small>Afficher le QR code à faire scanner par le client</small></span>' + I('chevron') + '</button>' : (estAdmin() && !lienWave() ? '<a class="wave-bande vide" href="#/parametres">' + I('qr') + '<span><b>Paiement Wave Business</b><small>Ajoutez votre QR code Wave dans Paramètres pour le faire scanner aux clients</small></span>' + I('chevron') + '</a>' : '');
function carteWaveParam() {
  const l = String((S.params || {}).waveLien || '');
  return '<div class="carte carte-pad" style="margin-bottom:16px"><h2>Paiement Wave Business</h2><p class="muet" style="margin-top:-6px">Votre QR code Wave s\'affiche à l\'accueil et à l\'encaissement, et s\'imprime sur les devis et les factures.</p>' +
    '<form id="f-wave"><div class="champ"><label>Photo ou capture d\'écran de votre QR code Wave Business</label><input type="file" id="wave-fichier" accept="image/*"><span class="muet" style="font-size:12.5px">L\'application lit le code et remplit le lien toute seule.</span></div>' +
    champ('Lien de paiement Wave', input('waveLien', l, 'placeholder="https://pay.wave.com/m/…" inputmode="url"')) +
    '<div class="actions">' + (lienWave() ? '<button type="button" class="btn btn-clair" data-act="wave-qr">' + I('qr') + 'Voir le QR code</button>' : '') + '<button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer</button></div></form></div>';
}
/* Lit un QR code dans une image choisie par l'utilisateur */
async function lireQrImage(file) {
  await chargerScript('jsqr.js', 'jsQR');
  const u = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, ko) => { const x = new Image(); x.onload = () => ok(x); x.onerror = () => ko(new Error('Image illisible')); x.src = u; });
    for (const cote of [1200, 800, 500, 1800]) {
      const k = Math.min(1, cote / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      const r = window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r && r.data) return r.data;
    }
    return '';
  } finally { URL.revokeObjectURL(u); }
}

/* ============ En-tête de l'accueil : salutation, espace personnel, QR Wave, dates, images, fil DG ============ */
const ENTETES_ACC = [['e', 'Éphémérides posées sur les images (conseillé)'], ['r', 'Ruban de dates sous le nom'], ['h', 'Fine bande de dates tout en haut']];
const enteteAcc = () => { const e = S.f.accEnt || acc().entete; return ENTETES_ACC.some(x => x[0] === e) ? e : 'e'; };
const civDe = uid => { const c = String(ficheDe(uid).civ || ''); return ['M.', 'Mme', 'Mlle'].indexOf(c) >= 0 ? c : ''; };
function salutLigne() {
  const h = new Date().getHours(), b = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir', c = S.user ? civDe(S.user.uid) : '', t = { 'M.': 'Monsieur', Mme: 'Madame', Mlle: 'Mademoiselle' }[c];
  if (role() === 'pdg' && t) return b + ' ' + t + (c === 'M.' ? ' le' : ' la') + ' PDG,';
  return b + (t ? ' ' + t : '') + ',';
}
const nomComplet = () => { const c = S.user ? civDe(S.user.uid) : ''; return (c ? c + ' ' : '') + salutNom(); };
/* Les deux calendriers : grégorien en français, hégirien (Oumm al-Qura) en français et en arabe */
function datesDuJour() {
  const MOIS_HIJ = ['Mouharram', 'Safar', 'Rabi‘ al-awwal', 'Rabi‘ ath-thani', 'Joumada al-oula', 'Joumada ath-thania', 'Rajab', 'Cha‘bane', 'Ramadan', 'Chawwal', 'Dhou al-qi‘da', 'Dhou al-hijja'];
  const d = new Date(), o = { jour: d.toLocaleDateString('fr-FR', { weekday: 'long' }), jc: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''), j: d.getDate(), mois: d.toLocaleDateString('fr-FR', { month: 'long' }), mc: d.toLocaleDateString('fr-FR', { month: 'short' }), an: d.getFullYear(), hj: '', hm: '', hy: '', ar: '' };
  /* Noms des mois hégiriens fixés ici : certains téléphones Android affichent à tort les mois grégoriens (« Juillet » pour Rajab) */
  try { new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).forEach(p => { if (p.type === 'day') o.hj = p.value; if (p.type === 'month') o.hm = MOIS_HIJ[parseInt(p.value, 10) - 1] || ''; if (p.type === 'year') o.hy = p.value.replace(/\D/g, ''); }); } catch (e) { /* calendrier indisponible */ }
  if (!o.hm) o.hy = '';
  try { o.ar = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { o.ar = ''; }
  if (!/^\d{4}$/.test(o.hy)) { o.hj = o.hm = o.hy = o.ar = ''; }
  return o;
}
const capit = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
function dateHtml(v) {
  const D = datesDuJour(), hij = D.hy ? D.hj + ' ' + D.hm + ' ' + D.hy + ' H' : '', ar = D.ar ? '<span class="ar" lang="ar" dir="rtl">' + esc(D.ar) + '</span>' : '';
  if (v === 'e') return '<div class="hx-tuiles"><div class="hx-tu"><b>' + D.j + '</b><span><em>' + esc(capit(D.jour)) + '</em>' + esc(D.mois + ' ' + D.an) + '</span></div>' +
    (hij ? '<div class="hx-tu h"><b>' + esc(D.hj) + '</b><span><em>' + esc(capit(D.hm) + ' ' + D.hy) + '</em>' + ar + '</span></div>' : '') + '</div>';
  if (v === 'h') return '<div class="hx-haut"><span>' + I('cal') + esc(capit(D.jour) + ' ' + D.j + ' ' + D.mois + ' ' + D.an) + '</span>' + (hij ? '<span class="d-h">' + ar + '<i>' + esc(hij) + '</i></span>' : '') + '</div>';
  return '<div class="hx-ruban"><span>' + I('cal') + '<b>' + esc(capit(D.jc) + '. ' + D.j + ' ' + D.mc + ' ' + D.an) + '</b></span>' + (hij ? '<i class="sep" aria-hidden="true"></i><span>' + I('lune') + esc(hij) + '</span>' + (ar ? '<i class="sep" aria-hidden="true"></i>' + ar : '') : '') + '</div>';
}
/* Flux de couleurs en arrière-plan : de fins rubans d'encre qui ondulent sans fin */
const FLUX_ACC = (() => {
  const C = ['#1EA0E6', '#E5007E', '#FFC400', '#F5A623', '#8E24AA', '#00A86B', '#1565E0'];
  const vague = (y, a, c, w, op) => '<path d="M0 ' + y + ' Q150 ' + (y - a) + ' 300 ' + y + ' T600 ' + y + ' T900 ' + y + ' T1200 ' + y + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '"/>';
  let g1 = '', g2 = '';
  for (let i = 0; i < 7; i++) { g1 += vague(18 + i * 21, 14 + (i % 3) * 9, C[i], 1.300 + (i % 2) * .900, .55); g2 += vague(28 + i * 19, 22 - (i % 3) * 6, C[(i + 3) % 7], 1 + (i % 3) * .600, .4); }
  return '<svg class="hx-flux" viewBox="0 0 600 170" preserveAspectRatio="none" aria-hidden="true"><g class="f1">' + g1 + '</g><g class="f2">' + g2 + '</g></svg>';
})();
/* Le QR de paiement n'apparaît qu'à ceux qui encaissent (direction, gérant, caisse) */
function qrHeroHtml() {
  if (!peut('comptoir')) return '';
  if (lienWave()) { majWaveQr(); return '<button class="hx-qr" data-act="wave-qr" aria-label="Payer par Wave : afficher le QR code en grand"><img class="wave-qr-mini" alt="QR code Wave Business" src="' + (S.waveQrMini || '') + '"><span>Payer par Wave</span></button>'; }
  return estAdmin() ? '<a class="hx-qr vide" href="#/parametres" aria-label="Ajouter le QR code Wave Business">' + I('qr') + '<span>Ajouter QR Wave</span></a>' : '';
}
/* Dix décors animés derrière l'en-tête, au choix dans Messages et accueil */
const FONDS_ACC = [['ondes', 'Ondes de couleurs'], ['aurore', 'Aurore lumineuse'], ['bulles', 'Bulles d\'encre'], ['trame', 'Trame d\'impression'], ['rayons', 'Rayons DG'], ['confettis', 'Confettis CMJN'], ['vagues', 'Vagues douces'], ['rubans', 'Rubans de papier'], ['reperes', 'Repères d\'imprimeur'], ['etoiles', 'Étincelles dorées'], ['aucun', 'Sans décor (fond uni)']];
const TRANS_ACC = [['gauche', 'Glisse vers la gauche'], ['droite', 'Glisse vers la droite'], ['fondu', 'Fondu enchaîné'], ['flou', 'Apparition floutée'], ['zoomav', 'Zoom avant lent'], ['zoomar', 'Zoom arrière'], ['loin', 'Arrive de loin'], ['rideau', 'Rideau qui s\'ouvre'], ['retour', 'Retournement 3D'], ['hasard', 'Au hasard, une différente à chaque image']];
const fondAcc = () => { const m = S.f.fondVar || acc().fond; return FONDS_ACC.some(x => x[0] === m) ? m : 'ondes'; };
const transAcc = () => { const m = S.f.transVar || acc().trans; return TRANS_ACC.some(x => x[0] === m) ? m : 'gauche'; };
const CMJN = ['#1EA0E6', '#E5007E', '#FFC400', '#F5A623', '#8E24AA', '#00A86B'];
function fondHtml(k) {
  const sp = (n, f) => Array.from({ length: n }, (x, i) => f(i)).join('');
  const corps = {
    ondes: () => FLUX_ACC,
    aurore: () => '<i class="a1"></i><i class="a2"></i><i class="a3"></i>',
    bulles: () => sp(14, i => '<i style="--x:' + ((i * 37) % 100) + '%;--s:' + (8 + (i * 7) % 22) + 'px;--d:' + (i * 0.9).toFixed(1) + 's;--t:' + (7 + i % 5) + 's;--c:' + CMJN[i % 6] + '"></i>'),
    trame: () => '<i></i>',
    rayons: () => '<i></i>',
    confettis: () => sp(22, i => '<i style="--x:' + ((i * 29) % 100) + '%;--d:' + (i * 0.45).toFixed(2) + 's;--t:' + (5 + i % 4) + 's;--c:' + CMJN[i % 6] + ';--r:' + (i * 47 % 360) + 'deg"></i>'),
    vagues: () => '<svg viewBox="0 0 1200 170" preserveAspectRatio="none">' + [['#1EA0E6', 112, .16], ['#E5007E', 126, .14], ['#FFC400', 140, .2]].map((w, i) => '<path class="w' + i + '" fill="' + w[0] + '" opacity="' + w[2] + '" d="M0 ' + w[1] + ' Q150 ' + (w[1] - 24) + ' 300 ' + w[1] + ' T600 ' + w[1] + ' T900 ' + w[1] + ' T1200 ' + w[1] + ' V170 H0z"/>').join('') + '</svg>',
    rubans: () => '<i></i>',
    reperes: () => '<svg viewBox="0 0 400 170" preserveAspectRatio="none"><g stroke="#2F3A4A" stroke-width="1.2" fill="none" opacity=".32"><path d="M8 26h14M26 8v14M392 26h-14M374 8v14M8 144h14M26 162v-14M392 144h-14M374 162v-14"/></g>' + [[60, 40, '#1EA0E6'], [200, 120, '#E5007E'], [330, 60, '#FFC400']].map(r => '<g class="rg" transform="translate(' + r[0] + ' ' + r[1] + ')"><circle r="11" stroke="' + r[2] + '" fill="none" stroke-width="1.5"/><circle r="5" stroke="' + r[2] + '" fill="none" stroke-width="1.5"/><path d="M-16 0h32M0 -16v32" stroke="' + r[2] + '" stroke-width="1.2"/></g>').join('') + '</svg>',
    etoiles: () => sp(16, i => '<i style="--x:' + ((i * 41) % 96 + 2) + '%;--y:' + ((i * 23) % 84 + 6) + '%;--d:' + (i * 0.37).toFixed(2) + 's;--s:' + (6 + i % 4 * 3) + 'px"></i>'),
    aucun: () => ''
  };
  return '<div class="hx-fond fd-' + k + '" aria-hidden="true">' + (corps[k] || corps.ondes)() + '</div>';
}
function enteteHtml() {
  const v = enteteAcc(), ph = S.user ? ficheDe(S.user.uid).photo : '';
  return '<div class="acc-tete"><div class="hx hx-' + v + '">' + fondHtml(fondAcc()) + (v === 'h' ? dateHtml('h') : '') +
    '<div class="hx-id">' + (ph ? '<img class="hx-ph" alt="" referrerpolicy="no-referrer" src="https://drive.google.com/thumbnail?id=' + encodeURIComponent(ph) + '&sz=w400">' : '<span class="hx-ph">' + esc(initiales(S.profil.nom)) + '</span>') +
    '<div class="hx-nom"><p class="hx-bj">' + esc(salutLigne()) + '</p><h1>' + esc(nomComplet()) + '</h1><a class="hx-esp" href="#/moi">' + I(role() === 'pdg' ? 'bouclier' : 'equipe') + '<span>' + (role() === 'pdg' ? 'Espace PDG' : 'Mon espace') + '</span>' + I('chevron') + '</a></div>' +
    qrHeroHtml() + '<button class="btn-icone hx-cloche" data-act="notifs" aria-label="Notifications">' + I('cloche') + '<em class="tb-nb" hidden></em></button></div>' +
    (v === 'r' ? dateHtml('r') : '') + '<div class="hx-dia">' + diapoHtml() + (v === 'e' ? dateHtml('e') : '') + '</div></div>' + filBandeHtml() + '</div>';
}
/* ============ Mon espace : le profil complet de la personne connectée ============ */
PAGES.moi = function () {
  const p = S.profil || {}, uid = S.user.uid, r = role(), assoc = estAssocie(), f = ficheDe(uid), c = civDe(uid);
  const ligneI = (l, val) => val ? '<div class="mi-l"><span>' + esc(l) + '</span><b>' + val + '</b></div>' : '';
  const finA = assoc && p.fin ? toDate(p.fin) : null;
  const acces = assoc ? MODULES_ASSOC.filter(m => droitA(m.k)).map(m => '<div class="mi-a"><b>' + esc(m.lib) + '</b>' + badge(droitA(m.k) === 'ecrire' ? 'Lecture et écriture' : 'Lecture seule', droitA(m.k) === 'ecrire' ? 'b-vert' : 'b-bleu') + '</div>').join('')
    : NAV.filter(n => peut(n.id)).map(n => '<a class="mi-p" href="#/' + n.id + '" style="--c:' + (COUL_NAV[n.id] || '#F5A623') + '">' + I(n.ic) + '<span>' + esc(n.lib) + '</span></a>').join('');
  const mois = jourTravail().slice(0, 7), P = assoc ? [] : S.data.pointages.filter(x => x.uid === uid && String(x.jour).slice(0, 7) === mois);
  return entete(r === 'pdg' ? 'Espace PDG' : 'Mon espace', esc(nomComplet()) + ' · ' + esc(ROLES[r] || r), (r === 'pdg' ? btn('Sécurité, associés et journal', 'aller', 'btn-noir', 'bouclier', ' data-r="pdg"') : '') + btn('Paramètres du compte', 'aller', 'btn-clair', 'reglages', ' data-r="parametres"')) +
    (assoc ? compteAssocieHtml() : '') + '<div class="grille g2"><div style="display:flex;flex-direction:column;gap:16px">' +
    (assoc ? '' : '<div class="carte carte-pad"><h2>Ma carte professionnelle</h2><div id="mi-carte">' + carteHtml(Object.assign({ id: uid }, p), '') + '</div>' + (f.mat ? '<div class="actions" style="margin-top:12px">' + btn('Imprimer ma carte', 'ptg-carte-une', 'btn-clair', 'imprimer', ' data-id="' + esc(uid) + '"') + '</div>' : '') + '</div>') +
    '<div class="carte carte-pad"><h2>Mes informations</h2>' + ligneI('Nom complet', esc(p.nom || '')) + ligneI('Civilité', esc({ 'M.': 'Monsieur', Mme: 'Madame', Mlle: 'Mademoiselle' }[c] || '')) + ligneI('Rôle', esc(ROLES[r] || r)) + ligneI('Poste', esc(f.poste || '')) + ligneI('Matricule', esc(f.mat || '')) +
    ligneI('Téléphone', esc(f.tel || p.tel || '')) + ligneI(sansMail((S.user && S.user.email) || p.email) ? 'Identifiant' : 'E-mail', esc(identDe((S.user && S.user.email) || p.email || ''))) + ligneI('Statut', assoc ? badge(finA ? 'Associé jusqu\'au ' + dfmt(finA) : 'Associé', 'b-violet') : (p.actif !== false ? badge('Actif', 'b-vert') : badge('Désactivé', 'b-rouge'))) +
    (assoc ? '' : ligneI('Arrivée prévue', esc(String(f.debut || ptg().debut).replace(':', ' h ')))) +
    (estAdmin() && !assoc ? '<p class="muet" style="margin:10px 0 0">Poste, téléphone, photo et civilité se modifient dans <a href="#/pointage">Pointage et cartes</a>.</p>' : '') + '</div></div>' +
    '<div style="display:flex;flex-direction:column;gap:16px"><div class="carte carte-pad"><h2>' + (assoc ? 'Mes accès d\'associé' : 'Mes accès dans l\'application') + '</h2><div class="' + (assoc ? 'mi-al' : 'mi-pl') + '">' + (acces || '<p class="muet" style="margin:0">Aucun accès.</p>') + '</div></div>' +
    (assoc ? '' : '<div class="carte carte-pad"><h2>Mes présences ce mois</h2><div class="grille g3">' + stat('Jours', P.length, 'pointés', 'horloge', ['#E5F5EC', '#1E8E4E']) + stat('Retards', P.filter(x => retardDe(x)).length, '', 'alerte', ['#FFF4E0', '#8a4f00']) + stat('Heures', hfmtD(P.reduce((s, x) => s + heuresDe(x), 0)), '', 'rapports', ['#E8F0FC', '#164f96']) + '</div><div class="actions" style="margin-top:12px"><a class="btn btn-clair" href="#/pointage">' + I('horloge') + 'Voir le détail</a></div></div>') +
    (r === 'pdg' ? '<div class="carte carte-pad mi-dir"><h2>Direction</h2><a href="#/pdg">' + I('bouclier') + '<span><b>Sécurité et associés</b><small>Code PIN, appareils, associés, journal, corbeille</small></span>' + I('chevron') + '</a><a href="#/equipe">' + I('equipe') + '<span><b>Équipe</b><small>Comptes et rôles des employés</small></span>' + I('chevron') + '</a><a href="#/finances">' + I('banque') + '<span><b>Finances du groupe</b><small>Trésorerie, créances, budget</small></span>' + I('chevron') + '</a></div>' : '') + '</div></div>';
};
POST.moi = c => { const m = $('#mi-carte', c); if (!m) return; const u = Object.assign({ id: S.user.uid }, S.profil), f = ficheDe(S.user.uid); if (f.mat) qrImage(qrCarte(f.mat), 300).then(q => { if (m.isConnected) m.innerHTML = carteHtml(u, q); }).catch(() => {}); };

/* ============ Effet au clic : onde et éclat ============ */
const SEL_ONDE = '.btn, .tk-b, .puce, .svc, .nav a, .bottomnav a, .bottomnav button, .menu-plus a, .aff-c, .coul-c, .etape, .kb-c, .btn-icone, .fil-ed, .res a';
/* Sur l'événement « click » (jamais avant) : ajouter un élément pendant l'appui peut faire perdre le clic sur téléphone */
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest(SEL_ONDE); if (!el || el.disabled || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  if (!document.body.contains(el)) return;
  const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, o = document.createElement('span');
  if (getComputedStyle(el).position === 'static') el.classList.add('onde-rel'); el.classList.add('onde-clip');
  o.className = 'onde'; o.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + ((e.clientX ? e.clientX - r.left : r.width / 2) - d / 2) + 'px;top:' + ((e.clientY ? e.clientY - r.top : r.height / 2) - d / 2) + 'px';
  el.appendChild(o); setTimeout(() => o.remove(), 650);
  if (el.matches('.tk-b, .btn-orange, .btn-noir, .nav a, .aff-c, .coul-c')) { const c = document.createElement('span'); c.className = 'eclat'; el.appendChild(c); setTimeout(() => c.remove(), 700); }
}, true);
/* ============ Documents imprimables ============ */
function imprimer(type, c, p) {
  const e = ent();
  if (type === 'atelier') return imprimerAtelier(c);
  if (type === 'cloture') return imprimerCloture(c);
  if (type === 'livraison') return imprimerLivraison(c);
  if (type === 'avoir') return imprimerAvoir(c);
  const titre = type === 'devis' ? 'DEVIS' : type === 'recu' ? 'REÇU DE PAIEMENT' : 'FACTURE';
  const tete = '<div class="doc-tete">' + logoSVG(false) + '<div class="doc-ent"><b style="font-size:13pt">' + esc(e.nom) + '</b><br>' + esc(e.adresse) + (e.tel ? '<br>Tél. : ' + esc(e.tel) : '') + (e.email ? '<br>' + esc(e.email) : '') + (e.rccm ? '<br>RCCM ' + esc(e.rccm) : '') + (e.ncc ? ' · NCC ' + esc(e.ncc) : '') + (e.regime ? '<br>' + esc(e.regime) : '') + '</div></div>';
  const ref = type === 'recu' ? 'Reçu n° R-' + String(p.id || '').slice(0, 6).toUpperCase() : 'N° ' + esc(c.numero);
  const date = type === 'recu' ? dhfmt(toDate(p.date)) : dfmt(toDate(c.createdAt) || new Date());
  let corps = '<div class="doc-titre"><div><h1>' + titre + '</h1><div>' + ref + '</div><div>Date : ' + date + '</div>' + (type === 'recu' ? '<div>Commande : ' + esc(c.numero) + '</div>' : '') + (c.refCommande ? '<div>Commande : ' + esc(c.refCommande) + '</div>' : '') + '</div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">CLIENT</div><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<br>' + esc(c.clientTel) : '') + '</div></div>';
  if (type === 'recu') {
    corps += '<table><tbody><tr><td>Montant reçu</td><td class="num" style="font-size:16pt;font-weight:800">' + fcfa(p.montant) + '</td></tr><tr><td>Mode de paiement</td><td class="num">' + esc(p.mode) + '</td></tr>' + (p.reference ? '<tr><td>Référence de la transaction</td><td class="num">' + esc(p.reference) + '</td></tr>' : '') + (p.note ? '<tr><td>Objet</td><td class="num">' + esc(p.note) + '</td></tr>' : '') + '<tr><td>Total de la commande</td><td class="num">' + fcfa(c.total) + '</td></tr><tr><td>Total payé à ce jour</td><td class="num">' + fcfa(c.paye) + '</td></tr><tr><td><b>Reste à payer</b></td><td class="num"><b>' + fcfa(reste(c)) + '</b></td></tr></tbody></table>' +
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
  const legal = type === 'facture' || type === 'devis' ? [e.mentionFiscale, e.banque ? 'Banque : ' + e.banque : ''].filter(Boolean).map(esc).join(' · ') : '';
  const wave = (type === 'facture' || type === 'devis') && lienWave() && S.waveQrImg ? '<div class="doc-wave"><img alt="QR code Wave Business" src="' + S.waveQrImg + '"><div><b>Payez par Wave</b><br>Ouvrez Wave, appuyez sur « Scanner » et visez ce code.<br>' + esc(e.nom) + ' · Wave Business</div></div>' : '';
  $('#print-root').innerHTML = '<div class="doc">' + tete + corps + wave + (legal ? '<p class="doc-legal">' + legal + '</p>' : '') + '<div class="doc-pied">' + esc(e.pied) + '</div></div>';
  setTimeout(() => window.print(), 150);
}
function imprimerLivraison(c, ev) {
  const lv = ev || (c.livraisons && c.livraisons.length ? c.livraisons[c.livraisons.length - 1] : null) || c.livraison || {};
  const lignes = lv.lignes && lv.lignes.length ? lv.lignes.map(x => { const l = (c.lignes || [])[x.i] || {}; return { designation: x.designation || l.designation, qte: x.qte, commande: num(l.qte), reste: Math.max(0, num(l.qte) - num(l.livre)) }; }) : (c.lignes || []).filter(l => !LIGNE_HORS(l)).map(l => ({ designation: l.designation, qte: num(l.qte), commande: num(l.qte), reste: 0 }));
  const partiel = lignes.some(x => x.reste > 0);
  $('#print-root').innerHTML = '<div class="doc">' + enteteDoc() + '<div class="doc-titre"><div><h1>BON DE LIVRAISON' + (partiel ? ' (PARTIEL)' : '') + '</h1>' + (lv.bl ? '<div>N° ' + esc(lv.bl) + '</div>' : '') + '<div>Commande ' + esc(c.numero) + '</div><div>Remis le ' + dhfmt(toDate(lv.le) || new Date()) + '</div></div>' +
    '<div style="text-align:right;border:1px solid #ddd;border-radius:8px;padding:10px 14px;min-width:220px"><div style="font-size:9pt;color:#666">CLIENT</div><b>' + esc(c.clientNom) + '</b>' + (c.clientTel ? '<br>' + esc(c.clientTel) : '') + (lv.adresse ? '<br>' + esc(lv.adresse) : '') + '</div></div>' +
    '<table><thead><tr><th>Désignation</th><th class="num">Commandé</th><th class="num">Remis ce jour</th>' + (partiel ? '<th class="num">Reste à remettre</th>' : '') + '</tr></thead><tbody>' + lignes.map(x => '<tr><td>' + esc(x.designation) + '</td><td class="num">' + fq(x.commande) + '</td><td class="num"><b>' + fq(x.qte) + '</b></td>' + (partiel ? '<td class="num">' + fq(x.reste) + '</td>' : '') + '</tr>').join('') + '</tbody></table>' +
    (lv.commentaire ? '<p>' + esc(lv.commentaire) + '</p>' : '') +
    '<p>Reste à payer à la remise : <b>' + fcfa(reste(c)) + '</b></p><div class="doc-sign"><div>Reçu par : ' + esc(lv.recuPar || '') + (lv.qualite && lv.qualite !== 'Le client' ? ' (' + esc(lv.qualite) + ')' : '') + '<br>' + (lv.signature ? '<img src="' + lv.signature + '" alt="Signature" style="height:60px">' : '<br>Signature') + '</div><div>Remis par : ' + esc(lv.par || S.profil.nom) + '</div></div></div>';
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
const enteteDoc = () => { const e = ent(); return '<div class="doc-tete">' + logoSVG(false) + '<div class="doc-ent"><b style="font-size:13pt">' + esc(e.nom) + '</b><br>' + esc(e.adresse) + (e.tel ? '<br>Tél. : ' + esc(e.tel) : '') + (e.email ? '<br>' + esc(e.email) : '') + (e.rccm ? '<br>RCCM ' + esc(e.rccm) : '') + (e.ncc ? ' · NCC ' + esc(e.ncc) : '') + '</div></div>'; };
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
  if (c.type === 'devis' && (c.statut || 'en attente') === 'en attente' && c.id && !estTerrain()) ecrire(db.collection('commandes').doc(c.id).update({ statut: 'envoyé', envoyeLe: new Date().toISOString(), updatedAt: now() }));
}

/* ============ Actions (boutons) ============ */
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-aide-bascule]')) { basculerAide(e.target.checked); toast(e.target.checked ? 'Points d\'aide affichés' : 'Points d\'aide masqués'); } });
const ACT = {
  deconnexion: async () => { if (await confirmer('Se déconnecter de l\'application ?', 'Se déconnecter')) { fermerTout(); auth.signOut(); } },
  'nouvelle-commande': () => formCommande(null, 'commande'),
  aller: d => { location.hash = '#/' + d.r; },
  'bandeau-retirer': async d => { if (!await confirmer('Retirer cette image du bandeau ? Elle reste dans votre Google Drive.', 'Retirer', true)) return; await sauverAccueil({ bandeau: (acc().bandeau || []).filter((x, i) => i !== +d.i) }, 'Image retirée du bandeau'); page(); },
  'wave-qr': () => ouvrirWave(0),
  'acc-filtre': d => { S.f.cmdFiltre = d.k; S.f.cmdQ = ''; },
  notifs: () => { const L = notifications(); modal({ titre: 'Notifications', corps: L.length ? '<div class="acc-al nt">' + L.map(x => '<a class="al-' + x.c + '" href="' + x.h + '" data-ferme>' + I(x.ic) + '<span><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span>' + I('chevron') + '</a>').join('') + '</div>' : '<p class="muet" style="margin:0">Aucune notification pour l\'instant.</p>', pied: '<button class="btn btn-orange" data-ferme>Fermer</button>' }); },
  'acc-action': d => { const a = ACTIONS_ACC.find(x => x.k === d.k); if (!a || !peut(a.page)) return; if (a.vise) S.cptVise = a.vise; if (a.filtre) { S.f.cmdFiltre = a.filtre; S.f.cmdQ = ''; } location.hash = '#/' + a.page; },
  'pdg-t': d => { S.f.pdgT = d.k; page(); },
  'fin-t': d => { S.f.finT = d.k; if (S.route !== 'finances') location.hash = '#/finances'; else page(); },
  'fin-m': d => { S.f.finM = decalerMois(S.f.finM || moisCle(new Date()), +d.k); page(); },
  'tr-transfert': () => formTresorerie('transfert'),
  'tr-apport': () => formTresorerie('apport'),
  'tr-retrait': () => formTresorerie('retrait'),
  'tr-init': () => formTresorerie('init'),
  'dette-regler': d => formRegler(d.k),
  'bud-edit': d => formBudget(d.k),
  'mentions': () => formMentions(),
  'xl-mois': () => { const k = S.f.finM || moisCle(new Date()), [a, m] = k.split('-').map(Number); dossierComptable(new Date(a, m - 1, 1), new Date(a, m, 1), k); },
  'xl-an': () => { const a = +(S.f.finM || moisCle(new Date())).split('-')[0]; dossierComptable(new Date(a, 0, 1), new Date(a + 1, 0, 1), String(a)); },
  'ecole-nouvelle': () => formEcole(),
  'cs-nouveau': () => formProjet(),
  'cs-voir': d => ficheProjet(d.id),
  'cs-f': d => { S.f.csF = d.k; page(); },
  'edu-t': d => { S.f.eduT = d.k; page(); },
  'edu-stg': () => formStagiaire(),
  'edu-stg-voir': d => ficheStagiaire(d.id),
  'edu-form': () => formFormation(),
  'edu-form-voir': d => ficheFormation(d.id),
  'edu-mis': () => formMission(),
  'edu-par': d => formPartenaire(d.id ? S.data.partenaires.find(x => x.id === d.id) : null),
  'mis-facturer': async d => { const m = S.data.missions.find(x => x.id === d.id); if (!m || !await confirmer('Émettre la facture des honoraires de ' + fcfa(m.honoraires) + ' pour ' + m.clientNom + ' ?', 'Facturer')) return;
    const c = await facturerService({ clientId: m.clientId, clientNom: m.clientNom, designation: 'Mission de conseil · ' + m.objet, montant: m.honoraires, origine: 'conseil', pole: POLE_EDU, extra: (b, id) => b.update(db.collection('missions').doc(m.id), { commandeId: id, updatedAt: now() }) });
    toast('Facture ' + c.factureNumero + ' émise'); },
  'mis-fin': async d => { if (await confirmer('Marquer la mission comme terminée ?', 'Terminer')) ecrire(db.collection('missions').doc(d.id).update({ statut: 'terminée', updatedAt: now() }), 'Mission terminée'); },
  'par-recu': async d => { const p = S.data.partenaires.find(x => x.id === d.id), j = +d.k, e = p && p.echeances[j]; if (!e) return; const mode = await choisirMode('Encaisser ' + fcfa(e.montant) + ' de ' + p.nom + ' ?'); if (!mode) return;
    await facturerService({ clientNom: p.nom, designation: (p.type === 'Sponsor' ? 'Sponsoring' : 'Partenariat') + ' · ' + p.nom + (e.date ? ' · échéance du ' + dfmt(new Date(e.date + 'T00:00')) : ''), montant: e.montant, origine: 'sponsoring', pole: POLE_EDU, encaisse: true, mode,
      extra: b => b.update(db.collection('partenaires').doc(p.id), { echeances: p.echeances.map((x, k) => k === j ? Object.assign({}, x, { recu: true, recuLe: new Date().toISOString() }) : x), updatedAt: now() }) });
    toast('Versement encaissé'); },
  'ch-config': () => formChantierConfig(),
  'ch-dep': () => formChantierDep(),
  'ch-etape': async d => { const k = S.data.chantier.find(x => x.id === 'principal'); if (!k) return toast('Enregistrez d\'abord les postes du projet.', true); const j = +d.k, cyc = { 'à venir': 'en cours', 'en cours': 'terminée', 'terminée': 'à venir' };
    const et = k.etapes.map((e, i) => i === j ? Object.assign({}, e, { statut: cyc[e.statut] || 'en cours', date: cyc[e.statut] === 'terminée' ? isoJour(new Date()) : e.date }) : e); ecrire(db.collection('chantier').doc('principal').update({ etapes: et, updatedAt: now() })); },
  'ed-t': d => { S.f.edT = d.k; page(); },
  'ed-e': d => { S.f.edE = d.k; page(); },
  'ed-voir': d => ficheTitre(d.id),
  'ed-titre': () => formTitre(),
  'ed-auteur': d => formAuteur(d.id ? auteur(d.id) : null),
  'ed-promo': d => formPromo(d.id ? S.data.promotions.find(x => x.id === d.id) : null),
  'ed-vente': () => formVente(),
  'ed-depot': () => formDepot(false),
  'ed-retour': () => formDepot(true),
  'dr-p': d => { S.f.drP = d.k; page(); },
  'dr-releve': d => { const t = titre(d.id), p = periodeDroits(S.f.drP || 'trimp'); if (t) releveDroits(droitsTitre(t, p), p); },
  'dr-payer': d => { const t = titre(d.id), p = periodeDroits(S.f.drP || 'trimp'); if (t) formPayerDroits(droitsTitre(t, p), p); },
  'com-payer': async d => {
    const l = S.data.ventesLivres.filter(x => x.type === 'vente' && x.apporteurNom === d.k && num(x.commissionApporteur) && !x.apporteurPaye), m = l.reduce((s, x) => s + num(x.commissionApporteur), 0);
    if (!m || !await confirmer('Payer ' + fcfa(m) + ' de commission à ' + d.k + ' (' + l.length + ' vente(s)) ?', 'Payer')) return;
    const b = db.batch(); l.forEach(x => b.update(db.collection('ventesLivres').doc(x.id), { apporteurPaye: true, apporteurPayeLe: new Date().toISOString() }));
    b.set(db.collection('depenses').doc(), { libelle: 'Commission apporteur d\'affaires · ' + d.k, montant: m, categorie: 'Autre', mode: 'Espèces', pole: 'DG Éditions', date: TS.now(), par: S.profil.nom, createdAt: now() });
    await ecrire(b.commit(), 'Commission payée'); journaliser('prix', 'Commission payée à ' + d.k + ' : ' + fcfa(m));
  },
  'ecole-voir': d => ficheEcole(d.id),
  'ec-f': d => { S.f.ecF = d.k; page(); },
  'ab-tout': async (d, el) => { const l = echeancesAEmettre(); if (!l.length) return; if (!await confirmer('Émettre ' + l.length + ' facture(s) d\'abonnement pour ' + fcfa(l.reduce((s, e) => s + e.montant, 0)) + ' ? Chaque facture reçoit son numéro définitif.', 'Tout émettre')) return; if (el) el.disabled = true; await emettreEcheances(l); },
  'pdg-lock': () => pdgVerrouiller('Espace privé verrouillé'),
  'pdg-fermer': () => { pdgVerrouiller(); location.hash = '#/tableau'; toast('Espace privé fermé · votre session reste ouverte'); },
  'pdg-alerte-ok': async () => { S.pdgAlerte = null; await db.collection('secrets').doc(S.user.uid).set({ echecs: 0 }, { merge: true }).catch(() => {}); page(); },
  'pdg-verrou': async d => { const m = num(d.k); if (VERROUS.indexOf(m) < 0) return; S.secret = Object.assign({}, S.secret, { verrouMin: m }); S.pdgActif = Date.now(); await ecrire(db.collection('secrets').doc(S.user.uid).set({ verrouMin: m }, { merge: true }), 'Verrouillage de l\'espace après ' + m + ' min'); journaliser('securite', 'Délai de verrouillage de l\'Espace PDG : ' + m + ' min'); page(); },
  'pdg-session': async d => { const m = num(d.k); if (SESSIONS.indexOf(m) < 0) return; S.secu = Object.assign({}, S.secu, { sessionMin: m }); await ecrire(db.collection('parametres').doc('securite').set({ sessionMin: m, updatedAt: now() }, { merge: true }), m ? 'Session générale fermée après ' + (m >= 60 ? (m / 60) + ' h' : m + ' min') + ' sans activité' : 'Session générale : pas de fermeture automatique'); journaliser('securite', 'Délai de la session générale : ' + (m ? m + ' min' : 'jamais')); page(); },
  'pdg-app-type': async d => { const ap = ((S.secret || {}).appareils || []).map(a => a.id === d.id ? Object.assign({}, a, { perso: !a.perso }) : a); await ecrire(db.collection('secrets').doc(S.user.uid).set({ appareils: ap }, { merge: true })); },
  'pdg-app-retirer': async d => { if (!await confirmer('Retirer cet appareil de la liste ? S\'il se reconnecte, il réapparaîtra comme nouvel appareil.', 'Retirer')) return; const ap = ((S.secret || {}).appareils || []).filter(a => a.id !== d.id); await ecrire(db.collection('secrets').doc(S.user.uid).set({ appareils: ap }, { merge: true }), 'Appareil retiré'); },
  'changer-util': async () => { if (!await confirmer('Fermer votre session pour laisser la place à un autre utilisateur ?', 'Changer d\'utilisateur')) return; S.pdgOk = false; fermerTout(); const c = $('#contenu'); if (c) c.innerHTML = ''; auth.signOut(); },
  'assoc-nouveau': () => formAssocie(),
  'assoc-voir': d => formAssocie((S.data.associes || []).find(x => x.id === d.id)),
  'dem-oui': d => { const x = (S.data.demandes || []).find(y => y.id === d.id); if (x) deciderDemande(x, true); },
  'dem-non': d => { const x = (S.data.demandes || []).find(y => y.id === d.id); if (x) deciderDemande(x, false); },
  'j-t': d => { S.f.jT = d.k; page(); },
  'corb-restaurer': d => { const k = (S.data.corbeille || []).find(x => x.id === d.id); if (k) restaurer(k); },
  'pdg-gmail2': async () => { await ecrire(db.collection('secrets').doc(S.user.uid).set({ gmail2: true }, { merge: true })); journaliser('securite', 'Validation en deux étapes Google déclarée activée'); },
  'pdg-app-ok': async d => { const ap = ((S.secret || {}).appareils || []).map(a => a.id === d.id ? Object.assign({}, a, { nouveau: false }) : a); await ecrire(db.collection('secrets').doc(S.user.uid).set({ appareils: ap }, { merge: true })); },
  'pdg-revoquer': async () => {
    if (!await confirmer('Déconnecter tous les appareils connectés à votre compte, y compris celui-ci ? Vous devrez vous reconnecter.', 'Tout déconnecter', true)) return;
    await journaliser('securite', 'Déconnexion de tous les appareils du PDG');
    await ecrire(db.collection('users').doc(S.user.uid).update({ revoque: tSec(), updatedAt: now() }));
    fermerTout(); auth.signOut();
  },
  'devenir-pdg': () => devenirPDG(),
  tarif: () => formTarif(),
  'real-nouveau': () => { if (estAdmin() || role() === 'caissier' || role() === 'pao') formReal(); },
  'real-modifier': d => (estAdmin() || role() === 'caissier' || role() === 'pao') && formReal(((S.realisations || {}).items || []).find(x => x.id === d.id)),
  'real-f': d => { S.f.realF = d.k; page(); },
  'real-copier': async d => { const x = reals().find(y => y.id === d.id); if (!x) return; try { await navigator.clipboard.writeText(lienPublic(x)); toast('Lien copié : collez-le dans votre message au client'); } catch (e) { modal({ titre: 'Lien du travail', corps: '<p class="muet">Copiez ce lien :</p><input readonly value="' + esc(lienPublic(x)) + '" style="width:100%;min-height:44px;padding:8px" onfocus="this.select()">', pied: '<button class="btn btn-orange" data-ferme>Fermer</button>' }); } },
  'real-suppr': async d => { if (!estAdmin()) return; if (!await confirmer('Retirer ce travail de la bibliothèque ? L\'image reste dans votre Google Drive.', 'Retirer', true)) return; sauverReals(((S.realisations || {}).items || []).filter(x => x.id !== d.id), 'Travail retiré'); page(); },
  'ptg-moi': async () => { if (ptg().libre !== true) return toast('Présentez votre carte au responsable pour pointer.', true); try { const r = await pointer(S.user.uid, S.profil.nom, 'soi'); toast(r === 'arrivee' ? 'Votre arrivée est enregistrée' : r === 'depart' ? 'Votre départ est enregistré' : r === 'deja' ? 'Vous avez pointé votre arrivée il y a moins de 30 minutes' : 'Votre journée est déjà pointée', r === 'deja'); } catch (e) { toast('Pointage impossible. Vérifiez la connexion.', true); } },
  'ptg-scan': () => { fermerTout(); ouvrirScan(); },
  'scan-gen': () => ouvrirScan(true),
  'deco-reglage': () => modal({ titre: 'Décor et images de l\'accueil', corps: '<p class="muet" style="margin-top:0">Le changement s\'applique tout de suite, pour toute l\'équipe.</p>' +
      champ('Décor animé derrière l\'en-tête', select('fond', FONDS_ACC.map(m => ({ v: m[0], l: m[1] })), fondAcc())) + champ('Apparition des images du bandeau', select('trans', TRANS_ACC.map(m => ({ v: m[0], l: m[1] })), transAcc())),
    pied: '<button class="btn btn-orange" data-ferme>Terminer</button>',
    ouvert: el => { $$('select', el).forEach(x => { x.onchange = async () => { await sauverAccueil({ [x.name]: x.value }, 'Réglage enregistré'); journaliser('accueil', 'Accueil : ' + (x.name === 'fond' ? 'décor' : 'apparition des images') + ' changé'); page(); lancerDiapo(); }; }); } }),
  'pin-oubli': () => modal({ titre: 'Refaire le mot de passe de l\'espace', corps: '<p class="muet" style="margin-top:0">Saisissez le mot de passe de connexion de votre compte. L\'ancien mot de passe de l\'espace sera effacé et vous en choisirez un nouveau (6 à 32 caractères).</p><form id="f-pin-oubli">' + champ('Mot de passe du compte', '<input name="mdp" type="password" autocomplete="current-password" required>') + '</form>', pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" data-ok>Continuer</button>',
    ouvert: el => { const f = $('#f-pin-oubli', el), go = async e => { if (e) e.preventDefault(); const m = v(f, 'mdp'); if (!m) return;
      try { await auth.currentUser.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(S.user.email, m)); await db.collection('secrets').doc(S.user.uid).set({ pinHash: null, pinSel: null, blocFin: 0 }, { merge: true }); S.secret = Object.assign({}, S.secret, { pinHash: null, pinSel: null, blocFin: 0 }); S.pinBloque = 0; pdgEssais(0); try { localStorage.removeItem('dg-pdg-bloc'); } catch (e2) {} journaliser('securite', 'Mot de passe de l\'Espace PDG effacé avec le mot de passe du compte (oubli)'); fermerTout(); page(); toast('Choisissez le nouveau mot de passe de l\'espace'); }
      catch (err) { toast((err.code || '').match(/wrong-password|invalid-credential/) ? 'Mot de passe incorrect.' : 'Erreur : ' + (err.message || err.code), true); } };
      f.onsubmit = go; $('[data-ok]', el).onclick = go; } }),
  'ptg-cartes': () => imprimerCartes(personnel()),
  'ptg-carte-une': d => imprimerCartes(personnel().filter(u => u.id === d.id)),
  'ptg-manuel': d => { const u = personnel().find(x => x.id === d.id); if (u && estAdmin()) formPointageManuel(u); },
  'ptg-fiche': d => { const u = personnel().find(x => x.id === d.id); if (u && estAdmin()) formFichePro(u); },
  'vit-publier': async () => { await publierVitrine(true); page(); },
  'vit-copier': async () => { try { await navigator.clipboard.writeText(vitUrl()); toast('Lien de la vitrine copié'); } catch (e) { const x = $('.vit-lien'); if (x) { x.focus(); x.select(); } toast('Sélectionnez le lien puis copiez-le.'); } },
  'vit-qr': () => { const cv = $('#vit-qr'); if (!cv) return; const a = document.createElement('a'); a.download = 'QR-code-vitrine-DG-Imprimerie.png'; a.href = cv.toDataURL('image/png'); a.click(); },
  'vit-choix': async () => { const choix = {}; $$('[data-vit]').forEach(x => { choix[x.dataset.vit] = x.value; }); await sauverVitrine({ choix }); journaliser('vitrine', 'Services et prix de la vitrine modifiés'); if (!await publierVitrine(false)) toast('Choix enregistrés'); else toast('Vitrine mise à jour'); page(); },
  'menu-bascule': () => appliquerMenu(!menuReduit()),
  'grp-bascule': (d, el) => { const g = el.closest('.ngrp'); if (!g) return; const ouvert = g.classList.toggle('ferme') === false; el.setAttribute('aria-expanded', String(ouvert)); const E = grpEtat(); E[d.g] = ouvert; try { localStorage.setItem('dg-grp', JSON.stringify(E)); } catch (e) { /* rien */ } },
  'tb-action': d => { const m = $('.tb-nv-m'); if (m) m.hidden = true; ACT['acc-action'](d); },
  'tb-client': () => { const m = $('.tb-nv-m'); if (m) m.hidden = true; formClient(); },
  'rap-nouveau': () => formRappel(),
  'rap-fermer': (d, el) => { const c = el.closest('.rap-al'); if (c) c.remove(); },
  'rap-voir': (d, el) => { const c = el.closest('.rap-al'); if (c) c.remove(); location.hash = d.l; },
  'rap-report': (d, el) => { rapNoter(d.id, { report: Date.now() + 15 * 60000 }); const c = el.closest('.rap-al'); if (c) c.remove(); toast('Rappel dans 15 minutes'); },
  'rap-fait': (d, el) => { rapNoter(d.id, { fait: Date.now() }); rapRetirer(d.id); const c = el.closest('.rap-al'); if (c) c.remove(); toast('C\'est noté'); if (S.route === 'tableau') page(); },
  'rap-reglages': () => { const C = rapCfg(); modal({ titre: 'Rappels automatiques', corps: '<p class="muet" style="margin-top:0">Ce que l\'application surveille toute seule. Réglage propre à cet appareil.</p><form id="f-rapc" class="rap-rg">' + RAP_TYPES.map(t => '<label><i style="background:' + t[4] + '">' + I(t[3]) + '</i><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span><input type="checkbox" name="t-' + t[0] + '"' + (C.off[t[0]] ? '' : ' checked') + '></label>').join('') +
      '<label><i style="background:#FFE9BD">' + I('mega') + '</i><span><b>Alerte sonore</b><small>Un son court à chaque rappel, quand l\'application est ouverte</small></span><input type="checkbox" name="son"' + (C.son ? ' checked' : '') + '></label></form>', pied: '<button class="btn btn-clair" id="b-rap-son">' + I('mega') + 'Essayer le son</button><button class="btn btn-orange" id="b-rapc">' + I('ok') + 'Enregistrer</button>',
    ouvert: (el, fermer) => { $('#b-rap-son', el).onclick = rapSon; $('#b-rapc', el).onclick = () => { const f = $('#f-rapc', el), off = {}; RAP_TYPES.forEach(t => { if (!f.querySelector('[name="t-' + t[0] + '"]').checked) off[t[0]] = 1; }); try { localStorage.setItem('dg-rap-cfg', JSON.stringify({ son: f.querySelector('[name=son]').checked, off })); } catch (e) { /* rien */ } fermer(); toast('Rappels réglés'); page(); }; } }); },
  'aff-pc': d => { if (!AFF_PC.some(x => x[0] === d.k)) return; try { localStorage.setItem('dg-pc', d.k); } catch (e) { /* rien */ } S.ndG = ''; const r = S.route; coque(); allerA(r); toast('Affichage « ' + AFF_PC.find(x => x[0] === d.k)[1] + ' » appliqué sur cet ordinateur'); },
  'nd-groupe': d => { S.ndG = d.g; const n = $('.nav'); if (n) { n.innerHTML = navHtml(); $$('.nav [data-nav]').forEach(a => a.classList.toggle('actif', a.dataset.nav === S.route)); majBadges(); } },
  'cpa-demander': () => { const solde = soldeAssoc(S.profil || {}); modal({ titre: 'Demander un retrait', corps: '<form id="f-dr"><p class="muet" style="margin-top:0">Solde disponible : <b>' + fcfa(solde) + '</b>. Le PDG reçoit votre demande et effectue le versement.</p>' + champ('Montant à retirer (F)', input('montant', solde, 'inputmode="numeric" required')) + champ('À verser sur', input('vers', '', 'required maxlength="80" placeholder="Ex. : Wave 07 00 00 00 00, ou banque et numéro de compte"')) + '</form>', pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-dr">' + I('ok') + 'Envoyer la demande</button>',
    ouvert: (el, fermer) => { $('#b-dr', el).onclick = async () => { const f = $('#f-dr', el), m = num(v(f, 'montant')), vers = v(f, 'vers');
      if (m <= 0 || m > solde) return toast('Le montant doit être compris entre 1 F et ' + fcfa(solde) + '.', true); if (!vers) return toast('Indiquez le compte où verser l\'argent.', true);
      const rid = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); $('#b-dr', el).disabled = true;
      try { await db.collection('journal').add({ type: 'retrait', texte: 'Demande de retrait de ' + fcfa(m) + ' vers ' + vers, uid: S.user.uid, par: S.profil.nom || '', role: role(), appareil: appareilId(), createdAt: now(), montant: m, vers, rid }); }
      catch (e) { $('#b-dr', el).disabled = false; return toast('Demande non envoyée : vérifiez la connexion.', true); }
      try { localStorage.setItem('dg-retrait-' + S.user.uid, JSON.stringify({ rid, montant: m, vers, le: new Date().toISOString() })); } catch (e) { /* rien */ }
      fermer(); toast('Demande envoyée au PDG'); page(); }; } }); },
  'cpa-payer': d => { const a = (S.data.associes || []).find(x => x.id === d.id); if (!a) return toast('Associé introuvable.', true); formRetraitPdg(a, d.rid ? (S.data.retraits || []).find(r => r.rid === d.rid) : null); },
  'cpa-refuser': async d => { if (!await confirmer('Refuser cette demande de retrait ? Elle disparaîtra de la liste ; prévenez l\'associé.', 'Refuser')) return; await ecrire(db.collection('secrets').doc(S.user.uid).set({ parts: { refus: FV.arrayUnion(d.rid) } }, { merge: true }), 'Demande refusée'); page(); },
  'cpa-releve': d => { const a = (S.data.associes || []).find(x => x.id === d.id); if (a) modal({ titre: 'Relevé · ' + a.nom, large: true, corps: '<p style="margin-top:0">Part : <b>' + fq(a.partPct) + ' %</b> · solde : <b>' + fcfa(soldeAssoc(a)) + '</b></p>' + compteLignesHtml(a), pied: '<button class="btn btn-clair" data-ferme>Fermer</button>' }); },
  'cpa-cloturer': async d => { const T = trimSuivant(); if (T.id !== d.k || !T.fini) return toast('Ce trimestre ne peut pas encore être clôturé.', true); const r = resultatTrim(T.id);
    if (!await confirmer('Clôturer le ' + trimLib(T.id) + ' ? ' + (r.dist > 0 ? fcfa(r.parts.reduce((t, x) => t + x.montant, 0)) + ' seront crédités sur les comptes des associés.' : 'Aucun bénéfice à répartir : rien ne sera crédité.') + ' Une clôture validée ne se modifie plus.', 'Valider la clôture')) return;
    const bt = db.batch(), le = new Date().toISOString();
    if (r.dist > 0) r.parts.forEach(x => { if (x.montant > 0) bt.update(db.collection('associes').doc(x.id), { compte: FV.arrayUnion({ id: 'p-' + T.id, type: 'part', periode: T.id, date: le, montant: x.montant, pct: x.pct, base: r.dist }), role: 'associe', updatedAt: now() }); });
    bt.set(db.collection('secrets').doc(S.user.uid), { parts: { clotures: FV.arrayUnion({ id: T.id, le, enc: r.enc, dep: r.dep, net: r.net, report: r.report, reserve: r.reserve, dist: r.dist, parts: r.dist > 0 ? r.parts : [], reportSuivant: r.reportSuivant }) } }, { merge: true });
    await ecrire(bt.commit(), 'Trimestre clôturé'); journaliser('paiement', 'Clôture des parts · ' + trimLib(T.id) + ' · bénéfice net ' + fcfa(r.net) + ' · réparti ' + fcfa(r.dist > 0 ? r.parts.reduce((t, x) => t + x.montant, 0) : 0)); page(); },
  'tb-nouveau': () => { const m = $('.tb-nv-m'); if (m) m.hidden = !m.hidden; },
  'fav-editer': () => { const f = favoris(), L = NAV.filter(n => peut(n.id));
    modal({ titre: 'Mes favoris dans le menu', corps: '<p class="muet" style="margin-top:0">Cochez jusqu\'à 6 pages : elles s\'affichent en haut du menu, toujours visibles.</p><div class="fav-l">' + L.map(n => '<label class="fav-c"><input type="checkbox" value="' + n.id + '"' + (f.indexOf(n.id) >= 0 ? ' checked' : '') + '><i class="ni" style="--c:' + (COUL_NAV[n.id] || '#F5A623') + '">' + I(n.ic) + '</i><span>' + esc(n.lib) + '</span></label>').join('') + '</div>', pied: '<button class="btn btn-clair" data-fav-def>Par défaut</button><button class="btn btn-orange" data-fav-ok>Enregistrer</button>', ouvert: box => {
    const cks = () => Array.from(box.querySelectorAll('.fav-c input'));
    box.addEventListener('change', () => { const n = cks().filter(c => c.checked).length; cks().forEach(c => { c.disabled = !c.checked && n >= 6; }); });
    box.dispatchEvent(new Event('change'));
    const fin = l => { try { localStorage.setItem('dg-fav', JSON.stringify(l)); } catch (e) { /* rien */ } fermerTout(); const nav = $('.nav'); if (nav) { nav.innerHTML = navHtml(); marquerNav(S.route); majBadges(); } toast('Favoris enregistrés'); };
    box.querySelector('[data-fav-ok]').addEventListener('click', () => fin(cks().filter(c => c.checked).map(c => c.value)));
    box.querySelector('[data-fav-def]').addEventListener('click', () => fin(FAV_DEF.slice())); } });
  },
  touche: d => { const p = S.data.produits.find(x => x.id === d.id); if (!p) return; cptInit(); S.cpt.serviceId = p.id; S.cpt.cfg = cfgDefaut(p); S.cpt.q = ''; S.cpt.fam = ''; location.hash = '#/comptoir'; setTimeout(() => { const z = $('#cpt-config'); if (z && window.innerWidth < 1100) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); const q = $('#cpt-qte'); if (q && window.innerWidth >= 900) { q.focus(); q.select(); } }, 250); },
  'msg-suppr': async d => { if (!await confirmer('Retirer ce message du bandeau ?', 'Retirer', true)) return; sauverAccueil({ messages: (acc().messages || []).filter(m => m.id !== d.id) }, 'Message retiré'); page(); },
  coul: d => { appliquerModele(''); appliquerCoul(d.k); page(); toast('Couleurs « ' + (COULEURS.find(x => x[0] === d.k) || [])[1] + ' » appliquées sur cet appareil'); },
  'ap-t': d => { S.f.apT = d.k; page(); },
  'st-v': d => { S.f.stockV = d.k; page(); },
  'st-photo': d => { const a = S.data.stock.find(x => x.id === d.id); if (a) formPhotoArticle(a); },
  'gr-t': d => { S.f.grT = d.k; S.f.grC = 'tout'; page(); },
  'gr-c': d => { S.f.grC = d.k; page(); },
  'gr-ajout': d => formGraph(d.k || ''),
  'gr-voir': d => voirGraph(d.id),
  'gr-copier': async d => { const q = PROMPTS.find(x => x[0] === d.k); if (!q) return; try { await navigator.clipboard.writeText(q[2]); toast('Prompt ' + q[0] + ' copié : collez-le dans le générateur'); } catch (e) { modal({ titre: 'Prompt ' + q[0], corps: '<textarea class="gr-ta" readonly>' + esc(q[2]) + '</textarea><p class="muet">Appuyez longuement pour tout sélectionner, puis copiez.</p>' }); } },
  'gr-fond': async d => { const x = (graph().items || []).find(y => y.id === d.id); if (!x) return; await sauverGraph({ fondCarte: x.drive }, 'Fond des cartes : ' + x.code); journaliser('graphique', 'Fond des cartes professionnelles : ' + x.code); fermerTout(); page(); },
  'gr-suppr': async d => { if (!(await confirmer('Retirer cette image de la banque ? Elle reste dans le Google Drive de l\'entreprise.', 'Retirer', true))) return; const G = graph(), x = (G.items || []).find(y => y.id === d.id); await sauverGraph(Object.assign({ items: (G.items || []).filter(y => y.id !== d.id) }, x && G.fondCarte === x.drive ? { fondCarte: null } : {}), 'Image retirée'); fermerTout(); page(); },
  'tb-langue': () => modal({ titre: 'Langue de l\'application', corps: '<div class="ap-lg">' + LANGUES.map(([k, l, d]) => '<button class="ap-l no-tr' + (k === langue() ? ' actif' : '') + '" data-act="ap-langue" data-k="' + k + '"><b' + (k === 'ar' ? ' class="ar"' : '') + '>' + l + '</b><small>' + esc(d) + '</small>' + (k === langue() ? '<em>' + I('ok') + '</em>' : '') + '</button>').join('') + '</div>', pied: '<button class="btn btn-clair" data-ferme>Fermer</button>' }),
  'tb-lum': () => {
    let prev = null; try { prev = JSON.parse(localStorage.getItem('dg-lum-prev') || 'null'); } catch (e) { prev = null; }
    if (affActuel() === 'nuit' && prev) { try { localStorage.removeItem('dg-lum-prev'); } catch (e) { /* rien */ } appliquerAff(prev.aff || 'classique'); appliquerCoul(coulActuelle()); appliquerModele(prev.modele || ''); toast('Affichage clair'); }
    else { try { localStorage.setItem('dg-lum-prev', JSON.stringify({ aff: affActuel(), modele: modeleActuel() })); } catch (e) { /* rien */ } appliquerModele(''); appliquerAff('nuit'); appliquerCoul(coulActuelle()); toast('Affichage sombre'); }
    page();
  },
  'ap-mod': d => { const m = MODELES.find(x => x[0] === d.k); if (!m) return; appliquerAff(m[14] ? 'verre' : m[13] ? 'nuit' : 'classique'); appliquerCoul('dg'); appliquerModele(d.k); page(); toast('Modèle « ' + m[1] + ' » appliqué sur cet appareil'); },
  'ap-langue': d => { if (d.k === langue()) return; try { localStorage.setItem('dg-langue', d.k); } catch (e) { /* rien */ } location.reload(); },
  'guide': () => modal({ titre: 'Aide et guide d\'utilisation', large: true, corps: '<p class="muet" style="margin-top:0">Chaque page a aussi ses ronds orange « ? » : touchez-les pour une aide sur place.</p>' + Object.keys(AIDE_PAGES).filter(k => !NAV.find(n => n.id === k) || peut(k)).map(k => '<details class="guide-d"><summary>' + esc(AIDE_PAGES[k][0]) + '</summary><div class="modal-aide">' + AIDE_PAGES[k][1] + '</div></details>').join('') }),
  aff: d => { appliquerModele(''); appliquerAff(d.k); appliquerCoul(coulActuelle()); page(); toast('Style « ' + (AFFICHAGES.find(x => x[0] === d.k) || [])[1] + ' » appliqué sur cet appareil'); },
  'remises-zones': () => formRemisesZones(),
  'installer-depart': () => installerDepart(),
  achat: d => formAchat(d.id ? article(d.id) : null),
  'cpt-fam': d => { S.cpt.fam = d.k; cptRendreServices(); },
  'cpt-svc': d => { const p = S.data.produits.find(x => x.id === d.id); if (!p) return; S.cpt.serviceId = p.id; S.cpt.cfg = cfgDefaut(p); cptRendreServices(); cptRendreConfig(); if (window.innerWidth < 1100) { const z = $('#cpt-config'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  'cpt-set': d => { S.cpt.cfg[d.k] = d.v === 'true'; cptRendreConfig(); },
  'cpt-opt': d => { const o = S.cpt.cfg.options || (S.cpt.cfg.options = []), i = o.indexOf(d.k); if (i >= 0) o.splice(i, 1); else o.push(d.k); cptRendreConfig(); },
  'cpt-ajouter': () => { const p = S.data.produits.find(x => x.id === S.cpt.serviceId); if (!p) return; const l = cptLigneDe(p, S.cpt.cfg); if (!l.montant) l.prixManuel = true; S.cpt.lignes.push(l); S.cpt.serviceId = ''; S.cpt.cfg = null; cptRendreServices(); cptRendreConfig(); cptRendrePanier(); toast('Ajouté au panier'); if (window.innerWidth < 1100) { const z = $('#cpt-panier'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  'cpt-suppr': d => { S.cpt.lignes.splice(+d.i, 1); cptRendreServices(); cptRendrePanier(); },
  'cpt-vider': async () => { if (!S.cpt || (!S.cpt.lignes.length && !S.cpt.clientNom) || await confirmer('Effacer le client et le panier en cours ?', 'Tout effacer', true)) { S.cpt = null; cptOublier(); page(); } },
  'cpt-coche': d => {
    const p = S.data.produits.find(x => x.id === d.id); if (!p) return;
    const k = S.cpt, deja = k.lignes.some(l => l.produitId === p.id);
    if (deja) { k.lignes = k.lignes.filter(l => l.produitId !== p.id); toast(p.nom + ' retiré'); }
    else { const l = cptLigneDe(p, cfgDefaut(p)); if (!l.montant) l.prixManuel = true; k.lignes.push(l); toast(p.nom + ' coché' + (l.montant ? '' : ' : indiquez le prix')); }
    cptRendreServices(); cptRendrePanier();
  },
  'cpt-photo': () => cptJoindre(true),
  'cpt-joindre': () => cptJoindre(false),
  'cpt-reprendre': () => cptReprendre(),
  'cpt-dicter': () => cptDicter(),
  'cpt-pj-suppr': d => { S.cpt.fichiers.splice(+d.i, 1); cptRendrePanier(); },
  'cpt-voir': () => { const z = $('#cpt-panier'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'enc-onglet': d => { S.f.encOng = d.k; page(); },
  'enc-nouveau': () => choisirCommandePaiement(null, 0),
  'enc-payer': d => { const c = S.data.commandes.find(x => x.id === d.id); if (c) formPaiement(c); },
  'enc-relance': d => { const c = S.data.commandes.find(x => x.id === d.id); if (!c) return; const tel = telWa(c.clientTel); if (!tel) return toast('Pas de numéro pour ce client.', true); window.open('https://wa.me/' + tel + '?text=' + encodeURIComponent('Bonjour ' + c.clientNom + ', il reste ' + fcfa(reste(c)) + ' à régler sur votre commande ' + c.numero + ' chez ' + ent().nom + '. Paiement possible en espèces ou par Wave. Merci !'), '_blank', 'noopener'); },
  'enc-confirmer': d => { const c = S.data.commandes.find(x => x.id === d.id), w = c && (c.preuvesAttente || []).find(x => x.id === d.w); if (w) confirmerAttente(c, w); },
  'enc-rejeter': d => { const c = S.data.commandes.find(x => x.id === d.id), w = c && (c.preuvesAttente || []).find(x => x.id === d.w); if (w) rejeterAttente(c, w); },
  'cmd-neuve': () => { S.cptVise = 'commande'; location.hash = '#/comptoir'; },
  'devis-neuf': () => { S.cptVise = 'devis'; location.hash = '#/comptoir'; },
  'devis-onglet': d => { S.f.dvOng = d.k; page(); },
  'devis-brouillon': () => { const b = brouillonCpt(); if (b) S.cptVise = b.vise || 'devis'; location.hash = '#/comptoir'; },
  'cpt-libre': () => cptLigneLibre(),
  'cpt-devis': () => cptEnregistrer('devis'),
  'cpt-commande': () => cptEnregistrer('commande'),
  'calc-q': d => { S.f.calcQ = +d.k; page(); },
  'calc-appliquer': async d => { const p = S.data.produits.find(x => x.id === d.id); if (p && await confirmer('Fixer le prix public de « ' + p.nom + ' » à ' + fcfa(+d.pu) + ' par ' + (p.unite || 'unité') + ' ?', 'Appliquer')) { ecrire(db.collection('produits').doc(p.id).update({ prix: +d.pu, paliers: [], updatedAt: now() }), 'Prix mis à jour'); journaliser('prix', '« ' + p.nom + ' » : ' + fcfa(p.prix) + ' → ' + fcfa(+d.pu) + ' (calculateur)'); } },
  'prod-moi': d => { S.f.prodMoi = d.k; page(); },
  'kb-move': d => { const c = S.data.commandes.find(x => x.id === d.id); if (!c) return;
    if (c.accordPlancher === 'attente' || c.accordPlancher === 'refuse') return toast(c.accordPlancher === 'attente' ? 'En attente de l\'accord du PDG ou de l\'administrateur (prix sous le plancher).' : 'Prix refusé : l\'administrateur doit corriger la commande.', true); if (d.s === 'livrée' && peut('livraisons')) formLivraison(c); else passerEtape(c, d.s); },
  'hx-module': d => historiqueModule(d.m),
  retour: () => { if (S.navs > 0) { S.navs = Math.max(0, S.navs - 2); history.back(); } else location.hash = '#/tableau'; },
  'liv-onglet': d => { S.f.livOng = d.k; page(); },
  'liv-bon': d => { const c = S.data.commandes.find(x => x.id === d.id); if (!c) return; const ev = (c.livraisons || []).find(x => x.bl === d.bl); imprimerLivraison(c, ev); },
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
  'suppr-depense': d => { const x = S.data.depenses.find(y => y.id === d.id); if (x) supprimer({ libelle: 'la dépense « ' + x.libelle + ' » (' + fcfa(x.montant) + ')', items: [{ col: 'depenses', id: x.id }] }); },
  'caisse-p': d => { S.f.caisseP = d.k; page(); },
  'caisse-t': d => { S.f.caisseT = d.k; page(); },
  'export-menu': () => menuExport(),
  'nouvel-employe': () => formEmploye(),
  'modifier-employe': d => formEmploye(S.data.users.find(u => u.id === d.id)),
  'reset-mdp': async () => {
    if (sansMail(S.user.email)) return modal({ titre: 'Changer mon mot de passe', corps: '<form id="f-mdp">' + champ('Mot de passe actuel', input('a', '', 'type="password" required autocomplete="current-password"')) + champ('Nouveau mot de passe (8 caractères minimum)', input('n', '', 'type="password" required minlength="8" autocomplete="new-password"')) + champ('Confirmer le nouveau mot de passe', input('n2', '', 'type="password" required autocomplete="new-password"')) + '</form>', pied: '<button class="btn btn-clair" data-ferme>Annuler</button><button class="btn btn-orange" id="b-mdp">' + I('ok') + 'Changer</button>',
      ouvert: (el, fermer) => { $('#b-mdp', el).onclick = async () => { const f = $('#f-mdp', el), b = $('#b-mdp', el);
        if (v(f, 'n').length < 8) return toast('Nouveau mot de passe : 8 caractères minimum.', true);
        if (v(f, 'n') !== v(f, 'n2')) return toast('Les deux nouveaux mots de passe ne sont pas identiques.', true);
        b.disabled = true;
        try { await S.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(S.user.email, v(f, 'a'))); await S.user.updatePassword(v(f, 'n')); fermer(); toast('Mot de passe changé'); }
        catch (e) { b.disabled = false; toast(/wrong-password|invalid-credential/.test(e.code || '') ? 'Mot de passe actuel incorrect.' : 'Changement impossible : ' + (e.message || e.code), true); } }; } });
    try { await auth.sendPasswordResetEmail(S.user.email); toast('E-mail envoyé à ' + S.user.email + ' pour changer le mot de passe.'); } catch (e) { toast('Impossible d\'envoyer l\'e-mail.', true); } },
  installer: async () => { if (!S.installPrompt) return; S.installPrompt.prompt(); await S.installPrompt.userChoice; S.installPrompt = null; page(); },
  actualiser: async () => {
    toast('Actualisation en cours…'); const b = $('.tb-actu'); if (b) b.classList.add('tourne');
    /* On cherche la dernière version (3 secondes au plus), puis on recharge dans tous les cas, même hors ligne */
    const maj = (async () => { try { if ('serviceWorker' in navigator) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.update().catch(() => {}))); } } catch (e) { /* rien */ } })();
    await Promise.race([maj, new Promise(r => setTimeout(r, 3000))]);
    setTimeout(() => location.reload(), 500);
  },
  'guide-t': d => { S.f.guideT = d.k; page(); window.scrollTo(0, 0); },
  'guide-m': d => { S.f.guideM = d.k; S.f.guideL = ''; page(); },
  'guide-l': d => { S.f.guideL = S.f.guideL === d.k ? '' : d.k; page(); const e = document.getElementById('gd-' + d.k); if (e && S.f.guideL) e.scrollIntoView({ block: 'start' }); },
  'guide-affiche': d => imprimerAffiche(d.k),
  'bout-on': async () => { const on = !bout().on; await sauverBoutique({ on }, on ? 'Boutique montrée dans l\'espace visiteur' : 'Boutique retirée de l\'espace visiteur'); await publierVitrine(false); toast(on ? 'Boutique montrée dans l\'espace visiteur' : 'Boutique cachée de l\'espace visiteur'); page(); },
  'bout-voir': async d => { const P = bout().produits.map(x => Object.assign({}, x)), x = P[+d.k]; if (!x) return; x.on = x.on === false; if (!x.on) x.av = false; await sauverBoutique({ produits: P }); await publierVitrine(false); page(); },
  'bout-av': async d => { const P = bout().produits.map(x => Object.assign({}, x)), x = P[+d.k]; if (!x) return; x.av = !x.av; if (x.av) x.on = true; await sauverBoutique({ produits: P }); await publierVitrine(false); page(); },
  'bout-form': d => {
    const P = bout().produits, k = d.k == null || d.k === '' ? -1 : +d.k, x = P[k] || { t: '', p: '', u: '', i: '', c: 'Manuels', on: true, av: false };
    const rayons = BOUT_RAYONS.concat(P.map(y => y.c).filter(c => c && BOUT_RAYONS.indexOf(c) < 0)).filter((c, i, a) => a.indexOf(c) === i);
    modal({ titre: k >= 0 ? 'Modifier le produit' : 'Ajouter un produit de la boutique', corps: '<form id="f-bout">' +
      champ('Nom du produit', input('t', x.t, 'maxlength="90" required')) +
      '<div class="grille g2">' + champ('Prix (F CFA)', input('p', x.p, 'inputmode="numeric" maxlength="8" required')) + champ('Rayon', select('c', rayons, x.c)) + '</div>' +
      champ('Lien du produit sur Chariow', input('u', x.u, 'type="url" maxlength="280" required placeholder="https://dgacademyci.mychariow.com/prd_…"')) +
      champ('Lien de l\'image de couverture (facultatif)', input('i', x.i, 'type="url" maxlength="280" placeholder="https://…"')) +
      '<p class="muet" style="margin:0 0 12px">Sur Chariow, ouvrez le produit et copiez son adresse. Sans image, le nom du produit s\'affiche sur un fond bleu.</p>' +
      '<div class="actions">' + (k >= 0 ? '<button type="button" class="btn btn-clair" id="bout-suppr">' + I('supprimer') + 'Retirer de la liste</button>' : '') + '<button type="submit" class="btn btn-orange">' + I('ok') + 'Enregistrer</button></div></form>',
      ouvert: (el, fermer) => {
        const f = $('#f-bout', el);
        f.onsubmit = async e => { e.preventDefault(); const u = v(f, 'u'), i = v(f, 'i');
          if (!lienHttps(u)) return toast('Le lien du produit doit commencer par https://', true);
          if (i && !lienHttps(i)) return toast('Le lien de l\'image doit commencer par https://', true);
          const L = P.map(y => Object.assign({}, y)), n = Object.assign({}, x, { t: v(f, 't'), p: Math.max(0, Math.round(num(v(f, 'p')))), u, i, c: v(f, 'c') });
          if (k >= 0) L[k] = n; else { n.id = 'm' + Date.now().toString(36); L.unshift(n); }
          await sauverBoutique({ produits: L }, (k >= 0 ? 'Produit de la boutique modifié : ' : 'Produit ajouté à la boutique : ') + n.t); await publierVitrine(false); fermer(); toast('Produit enregistré'); page(); };
        const sp = $('#bout-suppr', el); if (sp) sp.onclick = async () => { if (!await confirmer('Retirer « ' + x.t + ' » de la liste ? Il reste en vente sur Chariow.', 'Retirer', true)) return; await sauverBoutique({ produits: P.filter((y, j) => j !== k) }, 'Produit retiré de la boutique : ' + x.t); await publierVitrine(false); fermerTout(); toast('Produit retiré'); page(); };
      } });
  },
  'web-liste': () => { modal({ titre: 'Commandes reçues en ligne', large: true, corps: '<div id="web-liste">' + webListeHtml() + '</div>' }); },
  'web-traitee': async d => { await ecrire(db.collection('commandesWeb').doc(d.id).update({ statut: 'traitee', traitePar: S.profil.nom, traiteLe: new Date().toISOString() }), 'Commande marquée comme traitée'); },
  'web-suppr': async d => { if (!await confirmer('Supprimer cette demande reçue en ligne ? Elle disparaîtra de la liste.', 'Supprimer', true)) return; await ecrire(db.collection('commandesWeb').doc(d.id).delete(), 'Demande supprimée'); },
  'web-commande': async d => {
    const x = S.data.web.find(y => y.id === d.id); if (!x) return;
    const q = Math.max(1, num(x.quantite)), tel = String(x.tel || '').replace(/\D/g, '').slice(-8), cli = tel.length === 8 ? S.data.clients.find(c => String(c.tel || '').replace(/\D/g, '').slice(-8) === tel) : null;
    const notes = ['Commande en ligne ' + webRef(x), x.details, x.mode + (x.lieu ? ' : ' + x.lieu : ''), x.fichier ? 'Fichier envoyé par WhatsApp' : ''].filter(Boolean).join(' · ');
    if (x.statut === 'nouvelle') ecrire(db.collection('commandesWeb').doc(x.id).update({ statut: 'encours', traitePar: S.profil.nom, traiteLe: new Date().toISOString() }));
    fermerTout();
    formCommande(null, 'commande', cli || null, { clientNom: String(x.nom || ''), clientTel: String(x.tel || ''), lignes: [{ designation: String(x.produit || ''), qte: q, pu: num(x.estimation) ? Math.round(num(x.estimation) / q) : 0 }], dateLivraison: /^\d{4}-\d{2}-\d{2}$/.test(String(x.date || '')) ? x.date : '', notes });
  },
  'inst-tard': () => { try { localStorage.setItem('dg-inst', String(Date.now())); } catch (e) {} const b = $('.inst'); if (b) b.remove(); },
  sauvegarde: () => { const d = { exporteLe: new Date().toISOString(), entreprise: S.params }; COLL.forEach(c => { d[c] = S.data[c]; }); telecharger('sauvegarde-dg-imprimerie-' + isoJour(new Date()) + '.json', JSON.stringify(d, null, 1), 'application/json'); toast('Sauvegarde téléchargée'); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, el, e);
});

/* ============ Application installable ============ */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installPrompt = e; if (S.route === 'parametres' || S.route === 'tableau') page(); });
window.addEventListener('appinstalled', () => { S.installPrompt = null; const b = $('.inst'); if (b) b.remove(); });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();

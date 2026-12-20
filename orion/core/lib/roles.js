// Calcul du rôle d'un personnage à partir de son métier / grade (ESX) et de la config.
// Recalculé à CHAQUE appel : un joueur qui perd son métier perd ses droits immédiatement
// (en jeu) ou au plus tard à la synchro suivante (site web).
import { fold } from './util.js';

/** Toutes les permissions du M.C.C.A (le Gouverneur les a toutes). */
export const MCCA_PERMS = [
  'view', 'freeze', 'logs', 'tax', 'taxAdmin', 'taxWaive', 'docs', 'assoc', 'redress', 'comms',
  'cases', 'subsidies', 'analyzer', 'bank', 'investigations', 'reports', 'controls', 'budget', 'agenda', 'notes', 'manage',
];

/**
 * @param {object} ch   personnage { identifier, firstname, lastname, job, grade, grade_name, grade_label, group_name }
 * @param {object} cfg  config (Config Lua)
 * @param {(job:string)=>object|null} jobOf  métier { name, label, grades:[{grade,name,label}] }
 */
export function computeRole(ch, cfg, jobOf) {
  if (!ch) return null;
  const job = ch.job || '';
  const gradeName = ch.grade_name || '';
  const gradeLabel = ch.grade_label || '';
  const role = {
    identifier: ch.identifier,
    name: `${ch.firstname || ''} ${ch.lastname || ''}`.trim() || ch.identifier,
    job, grade: Number(ch.grade) || 0, gradeName, gradeLabel,
    citizen: true, boss: null, service: null, mcca: false, governor: false, judge: false, admin: false, perms: {},
  };

  const gov = cfg.Gov || {};
  // Service gouvernemental (M.C.C.A ou service simplifié) : métier du gouvernement + grade listé dans un service.
  if (job === (gov.job || 'gouvernement')) {
    for (const [sid, svc] of Object.entries(cfg.Services || {})) {
      const g = svc.grades && svc.grades[gradeName];
      if (g) {
        const perms = expandPerms(g.perms || {}, !!svc.mcca);
        role.service = { id: sid, label: svc.label || sid, mcca: !!svc.mcca, gradeLabel: g.label || gradeLabel, perms };
        if (svc.mcca) { role.mcca = true; role.perms = perms; }
        break;
      }
    }
  }

  // Gouverneur / vice-gouverneur : grade listé, ou grade dont le nom / libellé contient le mot clé.
  const gv = cfg.Governor || {};
  if (job === (gv.job || 'gouvernement')) {
    const names = (gv.grades || []).map(fold);
    const key = fold(gv.matchLabel || 'gouverneur');
    if (names.includes(fold(gradeName)) || (key && (fold(gradeName).includes(key) || fold(gradeLabel).includes(key)))) {
      role.governor = true;
      role.perms = Object.fromEntries(MCCA_PERMS.map((p) => [p, true]));
    }
  }

  for (const j of cfg.Judges || []) {
    if (job === j.job && (!j.grades || j.grades.includes(gradeName))) role.judge = true;
  }

  const adminGroups = (cfg.Admins && cfg.Admins.groups) || { admin: true, superadmin: true };
  if (ch.group_name && adminGroups[ch.group_name]) role.admin = true;

  // Patron / co-patron : N grades les plus hauts du métier, + noms ou libellés listés.
  const biz = cfg.Business || {};
  if (job && !(biz.ignored || {})[job] && !(biz.exempt || {})[job]) {
    const j = jobOf(job);
    if (j && isBossGrade(j, role.grade, gradeName, gradeLabel, biz)) role.boss = { job, label: j.label || job };
  }
  return role;
}

function expandPerms(perms, isMcca) {
  if (perms.all) return Object.fromEntries((isMcca ? MCCA_PERMS : Object.keys(perms)).map((p) => [p, true]));
  return { ...perms };
}

export function isBossGrade(job, grade, gradeName, gradeLabel, biz) {
  const grades = (job.grades || []).map((g) => Number(g.grade)).filter(Number.isFinite);
  const uniq = [...new Set(grades)].sort((a, b) => b - a);
  const top = uniq.slice(0, Math.max(1, Number(biz.bossGrades) || 2));
  if (top.includes(Number(grade))) return true;
  const extra = [...(biz.bossGradeNames || []), ...(biz.coBossGrades || [])].map(fold);
  return extra.includes(fold(gradeName)) || extra.includes(fold(gradeLabel));
}

/**
 * Le rôle satisfait-il le besoin ?
 *   null | 'any' | 'citizen'   tout personnage
 *   'boss'                     patron / co-patron
 *   'gov'                      agent d'un service du gouvernement (M.C.C.A compris) ou gouverneur
 *   'mcca'                     agent M.C.C.A ou gouverneur
 *   'mcca.<perm>'              agent M.C.C.A ayant la permission (le gouverneur les a toutes)
 *   'service.<perm>'           agent de n'importe quel service ayant la permission
 *   'governor' | 'judge' | 'admin'
 *   'staff'                    M.C.C.A, juge ou gouverneur
 *   tableau                    l'un des besoins suffit
 */
export function has(role, need) {
  if (!role) return false;
  if (!need || need === 'any' || need === 'citizen') return true;
  if (Array.isArray(need)) return need.some((n) => has(role, n));
  if (need === 'boss') return !!role.boss;
  if (need === 'gov') return !!role.service || role.governor;
  if (need === 'mcca') return role.mcca || role.governor;
  if (need.startsWith('mcca.')) return role.governor || (role.mcca && !!role.perms[need.slice(5)]);
  if (need.startsWith('service.')) {
    const p = need.slice(8);
    return role.governor || (!!role.service && !!role.service.perms[p]);
  }
  if (need === 'governor') return role.governor;
  if (need === 'judge') return role.judge;
  if (need === 'admin') return role.admin;
  if (need === 'staff') return role.mcca || role.judge || role.governor;
  return false;
}

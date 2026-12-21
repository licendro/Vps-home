// Déclaration des tables. Chaque domaine déclare ses tables dans core/db/schema/<domaine>.js
// avec l'aide `table()`, puis elles sont créées automatiquement (CREATE TABLE IF NOT EXISTS)
// des deux côtés (MySQL FiveM et MariaDB VPS) avec EXACTEMENT le même schéma.
//
// Conventions OBLIGATOIRES pour une table répliquée (replicate: true, par défaut) :
//   id VARCHAR(26) PK (newId()), created_at / updated_at BIGINT (ms), deleted TINYINT (suppression douce),
//   origin VARCHAR(8) ('fivem' | 'vps'). Ces colonnes sont ajoutées automatiquement par table().
//   Toute écriture passe par core.store (insert / update / remove) pour être répliquée.
// Les colonnes JSON sont déclarées dans `json` : le store les encode / décode tout seul.

export const REGISTRY = new Map();

/**
 * @param {string} name     nom de la table (préfixe orion_ obligatoire)
 * @param {string} columns  colonnes SQL propres à la table (sans les colonnes standard)
 * @param {object} opts     { replicate=true, json=[], indexes=[] , bool=[] }
 */
export function table(name, columns, opts = {}) {
  if (!name.startsWith('orion_')) throw new Error(`table ${name} : préfixe orion_ obligatoire`);
  const replicate = opts.replicate !== false;
  const indexes = (opts.indexes || []).map((i) => `,\n  ${i}`).join('');
  const std = replicate
    ? `\`id\` VARCHAR(26) NOT NULL,\n  \`created_at\` BIGINT NOT NULL,\n  \`updated_at\` BIGINT NOT NULL,\n  \`deleted\` TINYINT(1) NOT NULL DEFAULT 0,\n  \`origin\` VARCHAR(8) NOT NULL DEFAULT '',\n  `
    : '';
  const pk = replicate ? ',\n  PRIMARY KEY (`id`),\n  KEY `upd` (`updated_at`)' : '';
  const ddl = `CREATE TABLE IF NOT EXISTS \`${name}\` (\n  ${std}${columns.trim().replace(/,\s*$/, '')}${pk}${indexes}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;
  const def = { name, replicate, json: opts.json || [], bool: opts.bool || [], ddl, columns: parseColumns(columns, replicate) };
  REGISTRY.set(name, def);
  return def;
}

function parseColumns(columns, replicate) {
  const out = replicate ? ['id', 'created_at', 'updated_at', 'deleted', 'origin'] : [];
  for (const m of columns.matchAll(/^\s*`([a-z0-9_]+)`/gim)) out.push(m[1]);
  return out;
}

// ---------------------------------------------------------------------------
// Tables techniques (locales, jamais répliquées)
// ---------------------------------------------------------------------------
table('orion_changes', `
  \`seq\` BIGINT NOT NULL AUTO_INCREMENT,
  \`tbl\` VARCHAR(64) NOT NULL,
  \`pk\` VARCHAR(26) NOT NULL,
  \`data\` LONGTEXT NOT NULL,
  \`origin\` VARCHAR(8) NOT NULL,
  \`at\` BIGINT NOT NULL,
  PRIMARY KEY (\`seq\`)`, { replicate: false, indexes: ['KEY `tbl_pk` (`tbl`, `pk`)'] });

table('orion_kv', `
  \`k\` VARCHAR(100) NOT NULL,
  \`v\` LONGTEXT NULL,
  PRIMARY KEY (\`k\`)`, { replicate: false });

table('orion_counters', `
  \`prefix\` VARCHAR(40) NOT NULL,
  \`value\` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (\`prefix\`)`, { replicate: false });

// ---------------------------------------------------------------------------
// Tables communes du socle (répliquées)
// ---------------------------------------------------------------------------

// Réglages partagés : la config Lua (FiveM) est poussée ici sous la clé 'config' pour le VPS.
table('orion_settings', `
  \`k\` VARCHAR(100) NOT NULL,
  \`v\` LONGTEXT NULL`, { json: ['v'], indexes: ['UNIQUE KEY `k` (`k`)'] });

// Compte = 1 par personnage (identifier ESX). handle = identifiant de connexion au site.
table('orion_accounts', `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`handle\` VARCHAR(40) NOT NULL,
  \`name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`web_hash\` VARCHAR(200) NULL,
  \`token_version\` INT NOT NULL DEFAULT 0,
  \`last_seen\` BIGINT NOT NULL DEFAULT 0,
  \`prefs\` LONGTEXT NULL`, { json: ['prefs'], indexes: ['UNIQUE KEY `identifier` (`identifier`)', 'UNIQUE KEY `handle` (`handle`)'] });

// Journal d'audit unique (toutes les actions sensibles, consultations d'enquêtes, accès bancaires...).
table('orion_audit_log', `
  \`actor_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`actor_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`actor_grade\` VARCHAR(80) NOT NULL DEFAULT '',
  \`device\` VARCHAR(10) NOT NULL DEFAULT '',
  \`action\` VARCHAR(60) NOT NULL,
  \`target\` VARCHAR(200) NOT NULL DEFAULT '',
  \`details\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(26) NULL`, { indexes: ['KEY `action` (`action`)', 'KEY `actor` (`actor_identifier`)', 'KEY `ref` (`ref_type`, `ref_id`)', 'KEY `created` (`created_at`)'] });

// File d'actions à exécuter EN JEU (argent, notifications lb-phone...). Créées partout, exécutées par FiveM.
table('orion_fivem_actions', `
  \`kind\` VARCHAR(40) NOT NULL,
  \`payload\` LONGTEXT NOT NULL,
  \`dedupe\` VARCHAR(120) NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`attempts\` INT NOT NULL DEFAULT 0,
  \`result\` LONGTEXT NULL,
  \`error\` VARCHAR(500) NULL,
  \`done_at\` BIGINT NULL,
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(26) NULL`, { json: ['payload', 'result'], indexes: ['KEY `status` (`status`)', 'UNIQUE KEY `dedupe` (`dedupe`)'] });

// Notifications internes (cloche dans l'interface) ; doublées d'un SMS lb-phone via la file d'actions si voulu.
table('orion_notifications', `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`title\` VARCHAR(150) NOT NULL,
  \`body\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`link\` VARCHAR(200) NULL,
  \`read_at\` BIGINT NULL`, { indexes: ['KEY `who` (`identifier`, `read_at`)'] });

// ---------------------------------------------------------------------------
// Instantanés du jeu (écrits par FiveM, lus partout ; le VPS s'en sert quand FiveM est éteint)
// ---------------------------------------------------------------------------
table('orion_game_characters', `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`firstname\` VARCHAR(80) NOT NULL DEFAULT '',
  \`lastname\` VARCHAR(80) NOT NULL DEFAULT '',
  \`dob\` VARCHAR(20) NOT NULL DEFAULT '',
  \`sex\` VARCHAR(5) NOT NULL DEFAULT '',
  \`phone\` VARCHAR(30) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NOT NULL DEFAULT '',
  \`grade\` INT NOT NULL DEFAULT 0,
  \`grade_name\` VARCHAR(60) NOT NULL DEFAULT '',
  \`grade_label\` VARCHAR(80) NOT NULL DEFAULT '',
  \`group_name\` VARCHAR(40) NOT NULL DEFAULT '',
  \`bank\` BIGINT NOT NULL DEFAULT 0,
  \`cash\` BIGINT NOT NULL DEFAULT 0,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ['UNIQUE KEY `identifier` (`identifier`)', 'KEY `job` (`job`)'] });

table('orion_game_jobs', `
  \`name\` VARCHAR(60) NOT NULL,
  \`label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`grades\` LONGTEXT NOT NULL,
  \`society_balance\` BIGINT NULL,
  \`employees\` INT NOT NULL DEFAULT 0,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { json: ['grades'], indexes: ['UNIQUE KEY `name` (`name`)'] });

// Mouvements bancaires copiés pour l'analyseur (orn_bank s'il tourne, sinon variations de solde ESX relevées par Orion) ; owner_type 'person' | 'business'.
table('orion_game_bank_tx', `
  \`src_key\` VARCHAR(60) NOT NULL,
  \`owner_type\` VARCHAR(10) NOT NULL,
  \`owner_id\` VARCHAR(100) NOT NULL,
  \`kind\` VARCHAR(20) NOT NULL DEFAULT '',
  \`label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL,
  \`counterparty\` VARCHAR(100) NULL,
  \`at\` BIGINT NOT NULL`, { indexes: ['UNIQUE KEY `src_key` (`src_key`)', 'KEY `owner` (`owner_type`, `owner_id`, `at`)'] });

// ---------------------------------------------------------------------------
// Registre des entreprises (partagé par tous les domaines ; écrit par le domaine « justice / registre »).
// Une fiche par métier ESX (job). Créée automatiquement pour chaque métier non exempté.
// ---------------------------------------------------------------------------
table('orion_companies', `
  \`job\` VARCHAR(60) NOT NULL,
  \`label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`statut\` VARCHAR(40) NOT NULL DEFAULT '',
  \`sector\` VARCHAR(40) NOT NULL DEFAULT '',
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'active',
  \`lawyer\` VARCHAR(150) NOT NULL DEFAULT '',
  \`address\` VARCHAR(200) NOT NULL DEFAULT '',
  \`phone\` VARCHAR(30) NOT NULL DEFAULT '',
  \`boss_phone\` VARCHAR(30) NOT NULL DEFAULT '',
  \`registered_at\` BIGINT NULL,
  \`book_url\` VARCHAR(300) NULL,
  \`book_login\` VARCHAR(100) NULL,
  \`book_password\` VARCHAR(200) NULL,
  \`public_note\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`meta\` LONGTEXT NULL`, { json: ['meta'], indexes: ['UNIQUE KEY `job` (`job`)', 'KEY `sector` (`sector`)'] });

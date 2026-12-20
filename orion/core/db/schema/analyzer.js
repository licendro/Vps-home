// Tables du domaine « analyzer » (Financial Analyzer, statistiques, autorisations d'accès bancaire).
// Colonnes figées par le contrat (ARCHITECTURE.md §11) : orion_bank_access_grants, orion_risk_scores.
import { table } from '../schema.js';

// Score de risque fiscal 0-100 par entreprise et par semaine (module A). factors = [{ code, label, level, points }]
table('orion_risk_scores', `
  \`job\` VARCHAR(60) NOT NULL,
  \`week\` VARCHAR(10) NOT NULL,
  \`score\` INT NOT NULL DEFAULT 0,
  \`factors\` LONGTEXT NULL,
  \`level\` VARCHAR(10) NOT NULL DEFAULT 'low',
  \`anomalies\` INT NOT NULL DEFAULT 0,
  \`computed_at\` BIGINT NOT NULL DEFAULT 0`, { json: ['factors'], indexes: ['KEY `job_week` (`job`, `week`)', 'KEY `week_score` (`week`, `score`)'] });

// Anomalies détectées sur les déclarations (module A). Une ligne par (job, week, akey).
// level : critical | high | medium | low ; status : new | reviewed | dismissed | transmitted
table('orion_financial_anomalies', `
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`week\` VARCHAR(10) NOT NULL,
  \`rule\` VARCHAR(30) NOT NULL,
  \`akey\` VARCHAR(60) NOT NULL,
  \`level\` VARCHAR(10) NOT NULL DEFAULT 'medium',
  \`title\` VARCHAR(200) NOT NULL DEFAULT '',
  \`details\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`metrics\` LONGTEXT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'new',
  \`agent_identifier\` VARCHAR(100) NULL,
  \`agent_name\` VARCHAR(150) NULL,
  \`comment\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`reviewed_at\` BIGINT NULL`, { json: ['metrics'], indexes: ['KEY `job_week` (`job`, `week`)', 'KEY `status` (`status`, `week`)'] });

// Historique hebdomadaire par entreprise (solde du compte société, effectif) : relevé par FiveM.
// Sert aux règles « bénéfice négatif avec trésorerie croissante » et « CA sans masse salariale ».
table('orion_analyzer_company_weeks', `
  \`job\` VARCHAR(60) NOT NULL,
  \`week\` VARCHAR(10) NOT NULL,
  \`balance\` BIGINT NULL,
  \`employees\` INT NULL,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ['KEY `job_week` (`job`, `week`)'] });

// Autorisations d'accès bancaire délivrées par un juge (module B), pour une cible et un dossier d'enquête.
table('orion_bank_access_grants', `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`judge_identifier\` VARCHAR(100) NOT NULL,
  \`judge_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`expires_at\` BIGINT NOT NULL,
  \`revoked\` TINYINT(1) NOT NULL DEFAULT 0,
  \`reason\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`investigation_number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`request_id\` VARCHAR(26) NULL,
  \`warrant_id\` VARCHAR(26) NULL,
  \`revoked_at\` BIGINT NULL,
  \`revoked_by\` VARCHAR(150) NULL`, { bool: ['revoked'], indexes: ['KEY `target` (`target_type`, `target_id`)', 'KEY `inv` (`investigation_id`)'] });

// Demandes d'autorisation faites par les agents M.C.C.A (statut : pending | granted | refused | cancelled).
table('orion_bank_access_requests', `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`investigation_number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`requester_identifier\` VARCHAR(100) NOT NULL,
  \`requester_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`reason\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`hours\` INT NOT NULL DEFAULT 72,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'pending',
  \`judge_identifier\` VARCHAR(100) NULL,
  \`judge_name\` VARCHAR(150) NULL,
  \`decision_note\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`decided_at\` BIGINT NULL,
  \`grant_id\` VARCHAR(26) NULL`, { indexes: ['KEY `status` (`status`)', 'KEY `inv` (`investigation_id`)'] });

// Preuves chiffrées figées et jointes à un dossier d'enquête (« Joindre au dossier d'enquête »).
table('orion_analyzer_snapshots', `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`grant_id\` VARCHAR(26) NULL,
  \`kind\` VARCHAR(20) NOT NULL DEFAULT 'bank',
  \`target_type\` VARCHAR(10) NOT NULL DEFAULT '',
  \`target_id\` VARCHAR(100) NOT NULL DEFAULT '',
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`title\` VARCHAR(200) NOT NULL DEFAULT '',
  \`data\` LONGTEXT NULL,
  \`hash\` VARCHAR(64) NOT NULL DEFAULT '',
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { json: ['data'], indexes: ['KEY `inv` (`investigation_id`)'] });

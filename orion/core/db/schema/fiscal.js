// Tables du domaine « fiscal » (déclarées avec table() de ../schema.js).
// Contrat (ARCHITECTURE.md §11) : les colonnes de orion_tax_declarations et orion_subsidies listées dans le
// contrat sont FIGÉES (lues par d'autres domaines) ; les colonnes suivantes sont propres au domaine fiscal.
// Montants en $ entiers (BIGINT), dates en ms (BIGINT), semaines fiscales 'AAAA-MM-JJ' (lundi).
import { table } from '../schema.js';

// ---------------------------------------------------------------------------
// Déclarations d'impôt hebdomadaires (une ligne par entreprise et par semaine ; contrôle applicatif)
// ---------------------------------------------------------------------------
table('orion_tax_declarations', `
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`week\` CHAR(10) NOT NULL,
  \`revenue\` BIGINT NOT NULL DEFAULT 0,
  \`charges\` BIGINT NOT NULL DEFAULT 0,
  \`nondeductible\` BIGINT NOT NULL DEFAULT 0,
  \`deductible\` BIGINT NOT NULL DEFAULT 0,
  \`before_donation\` BIGINT NOT NULL DEFAULT 0,
  \`donation\` BIGINT NOT NULL DEFAULT 0,
  \`donation_kept\` BIGINT NOT NULL DEFAULT 0,
  \`assoc_id\` VARCHAR(26) NULL,
  \`taxable\` BIGINT NOT NULL DEFAULT 0,
  \`tax\` BIGINT NOT NULL DEFAULT 0,
  \`mode\` VARCHAR(12) NOT NULL DEFAULT 'flat',
  \`rate\` DOUBLE NOT NULL DEFAULT 0,
  \`surcharge\` BIGINT NOT NULL DEFAULT 0,
  \`surcharge_frozen\` TINYINT(1) NOT NULL DEFAULT 0,
  \`missing\` TINYINT(1) NOT NULL DEFAULT 0,
  \`reopened\` TINYINT(1) NOT NULL DEFAULT 0,
  \`procedure_flag\` TINYINT(1) NOT NULL DEFAULT 0,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'declared',
  \`declared_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`declared_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`declared_at\` BIGINT NOT NULL DEFAULT 0,
  \`paid_at\` BIGINT NULL,
  \`sheet_url\` VARCHAR(300) NULL,
  \`assoc_name\` VARCHAR(100) NULL,
  \`assoc_linked\` TINYINT(1) NOT NULL DEFAULT 0,
  \`brackets\` LONGTEXT NULL,
  \`late\` TINYINT(1) NOT NULL DEFAULT 0,
  \`last_surcharge_at\` BIGINT NULL,
  \`surcharge_waived\` BIGINT NOT NULL DEFAULT 0,
  \`waived_by\` VARCHAR(100) NULL,
  \`waived_name\` VARCHAR(150) NULL,
  \`waived_at\` BIGINT NULL,
  \`waive_reason\` VARCHAR(500) NULL,
  \`redress_due\` BIGINT NOT NULL DEFAULT 0,
  \`redress_paid\` BIGINT NOT NULL DEFAULT 0,
  \`base_paid\` TINYINT(1) NOT NULL DEFAULT 0,
  \`plan_paid\` BIGINT NOT NULL DEFAULT 0,
  \`paid_by\` VARCHAR(100) NULL,
  \`paid_name\` VARCHAR(150) NULL,
  \`paid_total\` BIGINT NOT NULL DEFAULT 0,
  \`pay_amount\` BIGINT NOT NULL DEFAULT 0,
  \`pay_redress\` BIGINT NOT NULL DEFAULT 0,
  \`pay_base\` TINYINT(1) NOT NULL DEFAULT 0,
  \`pay_attempts\` INT NOT NULL DEFAULT 0,
  \`pay_action_id\` VARCHAR(26) NULL,
  \`pay_error\` VARCHAR(300) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, {
  json: ['brackets'],
  bool: ['surcharge_frozen', 'missing', 'reopened', 'procedure_flag', 'assoc_linked', 'late', 'base_paid', 'pay_base'],
  indexes: ['KEY `job_week` (`job`, `week`)', 'KEY `week` (`week`)', 'KEY `status` (`status`)', 'KEY `legacy` (`legacy_id`)'],
});

// Réglages fiscaux en vigueur (clé/valeur) : 'scale' (jour, mode, taux, tranches, majorations, amendes),
// 'missing_since' (début des amendes de non-déclaration). Initialisés depuis Config.Tax.
table('orion_tax_settings', `
  \`k\` VARCHAR(60) NOT NULL,
  \`v\` LONGTEXT NULL`, { json: ['v'], indexes: ['UNIQUE KEY `k` (`k`)'] });

// Propositions de barème (M.C.C.A, permission taxAdmin) -> validation / refus par le Gouverneur.
table('orion_tax_setting_requests', `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`day\` TINYINT NOT NULL DEFAULT 1,
  \`mode\` VARCHAR(12) NOT NULL DEFAULT 'flat',
  \`rate\` DOUBLE NOT NULL DEFAULT 0,
  \`brackets\` LONGTEXT NULL,
  \`late_fee\` LONGTEXT NULL,
  \`missing_fine\` LONGTEXT NULL,
  \`previous\` LONGTEXT NULL,
  \`reason\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`requested_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`requested_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`decided_by\` VARCHAR(100) NULL,
  \`decided_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(1000) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, {
  json: ['brackets', 'late_fee', 'missing_fine', 'previous'],
  indexes: ['KEY `status` (`status`)', 'KEY `legacy` (`legacy_id`)'],
});

// Associations (dons déductibles) et leurs dirigeants [{ identifier, name, role }].
table('orion_associations', `
  \`name\` VARCHAR(100) NOT NULL,
  \`description\` VARCHAR(500) NOT NULL DEFAULT '',
  \`leaders\` LONGTEXT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`updated_name\` VARCHAR(150) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, { json: ['leaders'], bool: ['active'], indexes: ['KEY `legacy` (`legacy_id`)'] });

// Redressements fiscaux (impôt éludé + amende, récidive, interdiction de dons).
table('orion_tax_settlements', `
  \`tax_id\` VARCHAR(26) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`week\` CHAR(10) NOT NULL,
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`original\` LONGTEXT NULL,
  \`corrected\` LONGTEXT NULL,
  \`original_tax\` BIGINT NOT NULL DEFAULT 0,
  \`corrected_tax\` BIGINT NOT NULL DEFAULT 0,
  \`evaded\` BIGINT NOT NULL DEFAULT 0,
  \`level\` TINYINT NOT NULL DEFAULT 1,
  \`applied_level\` TINYINT NOT NULL DEFAULT 1,
  \`penalty_rate\` DOUBLE NOT NULL DEFAULT 0,
  \`penalty\` BIGINT NOT NULL DEFAULT 0,
  \`doubled\` TINYINT(1) NOT NULL DEFAULT 0,
  \`grace\` TINYINT(1) NOT NULL DEFAULT 0,
  \`ban_until\` BIGINT NULL,
  \`reason\` VARCHAR(500) NOT NULL DEFAULT '',
  \`legacy_id\` VARCHAR(20) NULL`, {
  json: ['original', 'corrected'], bool: ['doubled', 'grace'],
  indexes: ['KEY `job` (`job`, `created_at`)', 'KEY `tax` (`tax_id`)', 'KEY `legacy` (`legacy_id`)'],
});

// Livre comptable déposé par l'entreprise : Google Sheets, ou site https + identifiants.
table('orion_tax_books', `
  \`job\` VARCHAR(60) NOT NULL,
  \`url\` VARCHAR(300) NOT NULL,
  \`login\` VARCHAR(100) NULL,
  \`password\` VARCHAR(100) NULL,
  \`set_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`set_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`set_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ['KEY `job` (`job`)'] });

// Règles en vigueur publiées par le M.C.C.A (versionnées ; une seule active).
table('orion_tax_rules', `
  \`version\` INT NOT NULL DEFAULT 1,
  \`title\` VARCHAR(150) NOT NULL DEFAULT '',
  \`url\` VARCHAR(500) NULL,
  \`body\` MEDIUMTEXT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`published_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`published_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`withdrawn_at\` BIGINT NULL,
  \`withdrawn_name\` VARCHAR(150) NULL`, { bool: ['active'], indexes: ['KEY `active` (`active`)'] });

// Documents envoyés aux entreprises (courriers, rappels, mises en demeure, mandats...) : core.bizdocs.send().
table('orion_biz_documents', `
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`kind\` VARCHAR(20) NOT NULL DEFAULT 'other',
  \`title\` VARCHAR(150) NOT NULL,
  \`body\` MEDIUMTEXT NULL,
  \`url\` VARCHAR(500) NULL,
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`sent_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`sent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`sent_service\` VARCHAR(100) NOT NULL DEFAULT '',
  \`read_at\` BIGINT NULL,
  \`read_by\` VARCHAR(100) NULL,
  \`read_name\` VARCHAR(150) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, {
  indexes: ['KEY `job` (`job`, `created_at`)', 'KEY `ref` (`ref_type`, `ref_id`)', 'KEY `legacy` (`legacy_id`)'],
});

// ---------------------------------------------------------------------------
// Subventions : moteur de versement (après validation du Gouverneur, événement subsidy.approved)
// ---------------------------------------------------------------------------
table('orion_subsidies', `
  \`request_id\` VARCHAR(26) NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL DEFAULT 0,
  \`weeks\` INT NOT NULL DEFAULT 1,
  \`paid_weeks\` INT NOT NULL DEFAULT 0,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'active',
  \`next_week\` CHAR(10) NULL,
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`reason\` VARCHAR(500) NOT NULL DEFAULT '',
  \`total_paid\` BIGINT NOT NULL DEFAULT 0,
  \`last_week\` CHAR(10) NULL,
  \`last_error\` VARCHAR(300) NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`ended_at\` BIGINT NULL,
  \`stopped_by\` VARCHAR(100) NULL,
  \`stopped_name\` VARCHAR(150) NULL,
  \`stop_reason\` VARCHAR(500) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, {
  indexes: ['KEY `status` (`status`)', 'KEY `request` (`request_id`)', 'KEY `job` (`job`)', 'KEY `legacy` (`legacy_id`)'],
});

// Versements de subvention (un par semaine et par subvention ; action en jeu dédupliquée subsidy:<id>:<semaine>).
table('orion_subsidy_payments', `
  \`subsidy_id\` VARCHAR(26) NOT NULL,
  \`request_id\` VARCHAR(26) NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL DEFAULT 0,
  \`week\` CHAR(10) NOT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`action_id\` VARCHAR(26) NULL,
  \`attempt\` INT NOT NULL DEFAULT 0,
  \`paid_at\` BIGINT NULL,
  \`error\` VARCHAR(300) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, {
  indexes: ['KEY `subsidy` (`subsidy_id`, `week`)', 'KEY `week` (`week`)', 'KEY `legacy` (`legacy_id`)'],
});

// Mouvements du compte de la trésorerie qui ne viennent pas d'Orion (taxes de la ville, autres ressources) :
// écart entre deux relevés du solde, une fois retirés les mouvements connus de la file d'actions.
table('orion_treasury_income', `
  \`week\` CHAR(10) NOT NULL,
  \`amount\` BIGINT NOT NULL,
  \`at\` BIGINT NOT NULL,
  \`balance\` BIGINT NULL,
  \`legacy_id\` VARCHAR(20) NULL`, { indexes: ['KEY `week` (`week`)', 'KEY `at` (`at`)', 'KEY `legacy` (`legacy_id`)'] });

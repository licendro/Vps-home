// orion_irs — cœur serveur (généré par scripts/build.mjs, ne pas modifier : sources dans orion/core).
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// adapters/fivem/entry.js
var import_node_http = __toESM(require("node:http"), 1);
var import_node_https = __toESM(require("node:https"), 1);
var import_node_crypto5 = __toESM(require("node:crypto"), 1);

// core/db/schema.js
var REGISTRY = /* @__PURE__ */ new Map();
function table(name, columns, opts = {}) {
  if (!name.startsWith("orion_")) throw new Error(`table ${name} : préfixe orion_ obligatoire`);
  const replicate = opts.replicate !== false;
  const indexes = (opts.indexes || []).map((i) => `,
  ${i}`).join("");
  const std = replicate ? `\`id\` VARCHAR(26) NOT NULL,
  \`created_at\` BIGINT NOT NULL,
  \`updated_at\` BIGINT NOT NULL,
  \`deleted\` TINYINT(1) NOT NULL DEFAULT 0,
  \`origin\` VARCHAR(8) NOT NULL DEFAULT '',
  ` : "";
  const pk = replicate ? ",\n  PRIMARY KEY (`id`),\n  KEY `upd` (`updated_at`)" : "";
  const ddl = `CREATE TABLE IF NOT EXISTS \`${name}\` (
  ${std}${columns.trim().replace(/,\s*$/, "")}${pk}${indexes}
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;
  const def = { name, replicate, json: opts.json || [], bool: opts.bool || [], ddl, columns: parseColumns(columns, replicate) };
  REGISTRY.set(name, def);
  return def;
}
function parseColumns(columns, replicate) {
  const out = replicate ? ["id", "created_at", "updated_at", "deleted", "origin"] : [];
  for (const m of columns.matchAll(/^\s*`([a-z0-9_]+)`/gim)) out.push(m[1]);
  return out;
}
table("orion_changes", `
  \`seq\` BIGINT NOT NULL AUTO_INCREMENT,
  \`tbl\` VARCHAR(64) NOT NULL,
  \`pk\` VARCHAR(26) NOT NULL,
  \`data\` LONGTEXT NOT NULL,
  \`origin\` VARCHAR(8) NOT NULL,
  \`at\` BIGINT NOT NULL,
  PRIMARY KEY (\`seq\`)`, { replicate: false, indexes: ["KEY `tbl_pk` (`tbl`, `pk`)"] });
table("orion_kv", `
  \`k\` VARCHAR(100) NOT NULL,
  \`v\` LONGTEXT NULL,
  PRIMARY KEY (\`k\`)`, { replicate: false });
table("orion_counters", `
  \`prefix\` VARCHAR(40) NOT NULL,
  \`value\` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (\`prefix\`)`, { replicate: false });
table("orion_settings", `
  \`k\` VARCHAR(100) NOT NULL,
  \`v\` LONGTEXT NULL`, { json: ["v"], indexes: ["UNIQUE KEY `k` (`k`)"] });
table("orion_accounts", `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`handle\` VARCHAR(40) NOT NULL,
  \`name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`web_hash\` VARCHAR(200) NULL,
  \`token_version\` INT NOT NULL DEFAULT 0,
  \`last_seen\` BIGINT NOT NULL DEFAULT 0,
  \`prefs\` LONGTEXT NULL`, { json: ["prefs"], indexes: ["UNIQUE KEY `identifier` (`identifier`)", "UNIQUE KEY `handle` (`handle`)"] });
table("orion_audit_log", `
  \`actor_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`actor_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`actor_grade\` VARCHAR(80) NOT NULL DEFAULT '',
  \`device\` VARCHAR(10) NOT NULL DEFAULT '',
  \`action\` VARCHAR(60) NOT NULL,
  \`target\` VARCHAR(200) NOT NULL DEFAULT '',
  \`details\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(26) NULL`, { indexes: ["KEY `action` (`action`)", "KEY `actor` (`actor_identifier`)", "KEY `ref` (`ref_type`, `ref_id`)", "KEY `created` (`created_at`)"] });
table("orion_fivem_actions", `
  \`kind\` VARCHAR(40) NOT NULL,
  \`payload\` LONGTEXT NOT NULL,
  \`dedupe\` VARCHAR(120) NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`attempts\` INT NOT NULL DEFAULT 0,
  \`result\` LONGTEXT NULL,
  \`error\` VARCHAR(500) NULL,
  \`done_at\` BIGINT NULL,
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(26) NULL`, { json: ["payload", "result"], indexes: ["KEY `status` (`status`)", "UNIQUE KEY `dedupe` (`dedupe`)"] });
table("orion_notifications", `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`title\` VARCHAR(150) NOT NULL,
  \`body\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`link\` VARCHAR(200) NULL,
  \`read_at\` BIGINT NULL`, { indexes: ["KEY `who` (`identifier`, `read_at`)"] });
table("orion_game_characters", `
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
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ["UNIQUE KEY `identifier` (`identifier`)", "KEY `job` (`job`)"] });
table("orion_game_jobs", `
  \`name\` VARCHAR(60) NOT NULL,
  \`label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`grades\` LONGTEXT NOT NULL,
  \`society_balance\` BIGINT NULL,
  \`employees\` INT NOT NULL DEFAULT 0,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { json: ["grades"], indexes: ["UNIQUE KEY `name` (`name`)"] });
table("orion_game_bank_tx", `
  \`src_key\` VARCHAR(60) NOT NULL,
  \`owner_type\` VARCHAR(10) NOT NULL,
  \`owner_id\` VARCHAR(100) NOT NULL,
  \`kind\` VARCHAR(20) NOT NULL DEFAULT '',
  \`label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL,
  \`counterparty\` VARCHAR(100) NULL,
  \`at\` BIGINT NOT NULL`, { indexes: ["UNIQUE KEY `src_key` (`src_key`)", "KEY `owner` (`owner_type`, `owner_id`, `at`)"] });
table("orion_companies", `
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
  \`meta\` LONGTEXT NULL`, { json: ["meta"], indexes: ["UNIQUE KEY `job` (`job`)", "KEY `sector` (`sector`)"] });

// core/db/schema/fiscal.js
table("orion_tax_declarations", `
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
  json: ["brackets"],
  bool: ["surcharge_frozen", "missing", "reopened", "procedure_flag", "assoc_linked", "late", "base_paid", "pay_base"],
  indexes: ["KEY `job_week` (`job`, `week`)", "KEY `week` (`week`)", "KEY `status` (`status`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_tax_settings", `
  \`k\` VARCHAR(60) NOT NULL,
  \`v\` LONGTEXT NULL`, { json: ["v"], indexes: ["UNIQUE KEY `k` (`k`)"] });
table("orion_tax_setting_requests", `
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
  json: ["brackets", "late_fee", "missing_fine", "previous"],
  indexes: ["KEY `status` (`status`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_associations", `
  \`name\` VARCHAR(100) NOT NULL,
  \`description\` VARCHAR(500) NOT NULL DEFAULT '',
  \`leaders\` LONGTEXT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`updated_name\` VARCHAR(150) NULL,
  \`legacy_id\` VARCHAR(20) NULL`, { json: ["leaders"], bool: ["active"], indexes: ["KEY `legacy` (`legacy_id`)"] });
table("orion_tax_settlements", `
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
  json: ["original", "corrected"],
  bool: ["doubled", "grace"],
  indexes: ["KEY `job` (`job`, `created_at`)", "KEY `tax` (`tax_id`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_tax_books", `
  \`job\` VARCHAR(60) NOT NULL,
  \`url\` VARCHAR(300) NOT NULL,
  \`login\` VARCHAR(100) NULL,
  \`password\` VARCHAR(100) NULL,
  \`set_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`set_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`set_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ["KEY `job` (`job`)"] });
table("orion_tax_rules", `
  \`version\` INT NOT NULL DEFAULT 1,
  \`title\` VARCHAR(150) NOT NULL DEFAULT '',
  \`url\` VARCHAR(500) NULL,
  \`body\` MEDIUMTEXT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`published_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`published_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`withdrawn_at\` BIGINT NULL,
  \`withdrawn_name\` VARCHAR(150) NULL`, { bool: ["active"], indexes: ["KEY `active` (`active`)"] });
table("orion_biz_documents", `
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
  indexes: ["KEY `job` (`job`, `created_at`)", "KEY `ref` (`ref_type`, `ref_id`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_subsidies", `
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
  indexes: ["KEY `status` (`status`)", "KEY `request` (`request_id`)", "KEY `job` (`job`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_subsidy_payments", `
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
  indexes: ["KEY `subsidy` (`subsidy_id`, `week`)", "KEY `week` (`week`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_treasury_income", `
  \`week\` CHAR(10) NOT NULL,
  \`amount\` BIGINT NOT NULL,
  \`at\` BIGINT NOT NULL,
  \`balance\` BIGINT NULL,
  \`legacy_id\` VARCHAR(20) NULL`, { indexes: ["KEY `week` (`week`)", "KEY `at` (`at`)", "KEY `legacy` (`legacy_id`)"] });

// core/db/schema/justice.js
table("orion_warrants", `
  \`number\` VARCHAR(30) NOT NULL,
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`can_transactions\` TINYINT(1) NOT NULL DEFAULT 0,
  \`can_freeze\` TINYINT(1) NOT NULL DEFAULT 0,
  \`reason\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`reference\` VARCHAR(60) NOT NULL DEFAULT '',
  \`judge_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`judge_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`expires_at\` BIGINT NOT NULL,
  \`revoked\` TINYINT(1) NOT NULL DEFAULT 0,
  \`investigation_id\` VARCHAR(26) NULL,
  \`hours\` INT NOT NULL DEFAULT 0,
  \`request_id\` VARCHAR(26) NULL,
  \`revoked_at\` BIGINT NULL,
  \`revoked_name\` VARCHAR(150) NULL,
  \`revoke_reason\` VARCHAR(500) NULL,
  \`expired_notified\` TINYINT(1) NOT NULL DEFAULT 0,
  \`transmitted_at\` BIGINT NULL,
  \`doc_mode\` VARCHAR(8) NOT NULL DEFAULT 'none',
  \`doc_url\` VARCHAR(500) NULL,
  \`doc_body\` MEDIUMTEXT NULL,
  \`legacy_id\` INT NULL`, {
  bool: ["can_transactions", "can_freeze", "revoked", "expired_notified"],
  indexes: ["KEY `target` (`target_type`, `target_id`)", "KEY `expires` (`expires_at`)", "KEY `investigation` (`investigation_id`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_warrant_requests", `
  \`number\` VARCHAR(30) NOT NULL,
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`want_transactions\` TINYINT(1) NOT NULL DEFAULT 0,
  \`want_freeze\` TINYINT(1) NOT NULL DEFAULT 0,
  \`hours\` INT NOT NULL DEFAULT 0,
  \`reason\` TEXT NOT NULL,
  \`reference\` VARCHAR(60) NOT NULL DEFAULT '',
  \`investigation_id\` VARCHAR(26) NULL,
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'pending',
  \`judge_identifier\` VARCHAR(100) NULL,
  \`judge_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(1000) NULL,
  \`warrant_id\` VARCHAR(26) NULL,
  \`doc_mode\` VARCHAR(8) NOT NULL DEFAULT 'none',
  \`doc_url\` VARCHAR(500) NULL,
  \`doc_body\` MEDIUMTEXT NULL,
  \`legacy_id\` INT NULL`, {
  bool: ["want_transactions", "want_freeze"],
  indexes: ["KEY `status` (`status`)", "KEY `agent` (`agent_identifier`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_seizures", `
  \`target_type\` VARCHAR(10) NOT NULL,
  \`target_id\` VARCHAR(100) NOT NULL,
  \`target_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`warrant_id\` VARCHAR(26) NOT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`total\` BIGINT NOT NULL DEFAULT 0,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'collecting',
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`last_sweep_at\` BIGINT NULL,
  \`release_reason\` VARCHAR(500) NULL,
  \`released_by\` VARCHAR(150) NULL,
  \`released_at\` BIGINT NULL,
  \`returned\` BIGINT NULL,
  \`legacy_id\` INT NULL`, {
  bool: ["active"],
  indexes: ["KEY `target` (`target_type`, `target_id`, `active`)", "KEY `warrant` (`warrant_id`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_seized_funds", `
  \`seizure_id\` VARCHAR(26) NOT NULL,
  \`source\` VARCHAR(20) NOT NULL,
  \`ref\` VARCHAR(100) NOT NULL DEFAULT '',
  \`label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL DEFAULT 0,
  \`action_id\` VARCHAR(26) NULL,
  \`legacy_id\` INT NULL`, { indexes: ["KEY `seizure` (`seizure_id`)", "KEY `action` (`action_id`)", "KEY `legacy` (`legacy_id`)"] });
table("orion_company_proposals", `
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`proposer_identifier\` VARCHAR(100) NOT NULL,
  \`proposer_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`changes\` LONGTEXT NOT NULL,
  \`previous\` LONGTEXT NULL,
  \`message\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'pending',
  \`decided_by\` VARCHAR(100) NULL,
  \`decided_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(1000) NULL`, { json: ["changes", "previous"], indexes: ["KEY `job` (`job`, `status`)", "KEY `status` (`status`)"] });
table("orion_announcements", `
  \`message\` VARCHAR(1200) NOT NULL,
  \`target\` VARCHAR(200) NOT NULL DEFAULT '',
  \`jobs\` LONGTEXT NULL,
  \`companies\` INT NOT NULL DEFAULT 0,
  \`numbers\` INT NOT NULL DEFAULT 0,
  \`sent\` INT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`action_id\` VARCHAR(26) NULL,
  \`sent_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`sent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`legacy_id\` INT NULL`, { json: ["jobs"], indexes: ["KEY `legacy` (`legacy_id`)", "KEY `action` (`action_id`)"] });

// core/db/schema/citizen.js
table("orion_cases", `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`type\` VARCHAR(40) NOT NULL,
  \`type_label\` VARCHAR(120) NOT NULL DEFAULT '',
  \`service_id\` VARCHAR(40) NOT NULL DEFAULT '',
  \`applicant_identifier\` VARCHAR(100) NOT NULL,
  \`applicant_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`business_job\` VARCHAR(60) NULL,
  \`title\` VARCHAR(200) NOT NULL DEFAULT '',
  \`fields\` LONGTEXT NULL,
  \`links\` LONGTEXT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'draft',
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`priority\` TINYINT NOT NULL DEFAULT 0,
  \`submitted_at\` BIGINT NULL,
  \`decided_at\` BIGINT NULL,
  \`decision\` VARCHAR(12) NULL,
  \`decision_reason\` TEXT NULL,
  \`decision_letter\` LONGTEXT NULL,
  \`decided_by_name\` VARCHAR(150) NULL,
  \`due_at\` BIGINT NULL,
  \`missing_at\` BIGINT NULL,
  \`missing_items\` LONGTEXT NULL,
  \`checklist\` LONGTEXT NULL,
  \`last_activity_at\` BIGINT NOT NULL DEFAULT 0,
  \`citizen_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`agent_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`closed_at\` BIGINT NULL`, {
  json: ["fields", "links", "missing_items", "checklist"],
  bool: ["citizen_unread", "agent_unread"],
  indexes: ["KEY `applicant` (`applicant_identifier`, `status`)", "KEY `queue` (`service_id`, `status`)", "KEY `number` (`number`)", "KEY `assignee` (`assignee_identifier`)"]
});
table("orion_subsidy_requests", `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`requester_identifier\` VARCHAR(100) NOT NULL,
  \`requester_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`created_by_mcca\` TINYINT(1) NOT NULL DEFAULT 0,
  \`amount_requested\` BIGINT NOT NULL DEFAULT 0,
  \`amount_proposed\` BIGINT NULL,
  \`weeks\` INT NOT NULL DEFAULT 1,
  \`weeks_requested\` INT NOT NULL DEFAULT 1,
  \`reason\` TEXT NULL,
  \`usage_plan\` TEXT NULL,
  \`links\` LONGTEXT NULL,
  \`status\` VARCHAR(14) NOT NULL DEFAULT 'submitted',
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`opinion\` TEXT NULL,
  \`proposed_by_name\` VARCHAR(150) NULL,
  \`proposed_at\` BIGINT NULL,
  \`missing_note\` TEXT NULL,
  \`gov_identifier\` VARCHAR(100) NULL,
  \`gov_name\` VARCHAR(150) NULL,
  \`gov_reason\` TEXT NULL,
  \`decided_at\` BIGINT NULL,
  \`withdrawn\` TINYINT(1) NOT NULL DEFAULT 0,
  \`subsidy_id\` VARCHAR(26) NULL,
  \`paid_weeks\` INT NOT NULL DEFAULT 0,
  \`paid_total\` BIGINT NOT NULL DEFAULT 0,
  \`paid_log\` LONGTEXT NULL,
  \`last_activity_at\` BIGINT NOT NULL DEFAULT 0,
  \`boss_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`agent_unread\` TINYINT(1) NOT NULL DEFAULT 0`, {
  json: ["links", "paid_log"],
  bool: ["created_by_mcca", "withdrawn", "boss_unread", "agent_unread"],
  indexes: ["KEY `job` (`job`, `status`)", "KEY `status` (`status`)", "KEY `number` (`number`)"]
});
table("orion_tickets", `
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`subject\` VARCHAR(30) NOT NULL,
  \`title\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`opened_by_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`opened_by_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`last_message_at\` BIGINT NOT NULL DEFAULT 0,
  \`boss_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`agent_unread\` TINYINT(1) NOT NULL DEFAULT 0,
  \`closed_at\` BIGINT NULL`, {
  bool: ["boss_unread", "agent_unread"],
  indexes: ["KEY `job` (`job`, `status`)", "KEY `status` (`status`, `last_message_at`)"]
});
table("orion_citizen_messages", `
  \`ref_type\` VARCHAR(12) NOT NULL,
  \`ref_id\` VARCHAR(26) NOT NULL,
  \`side\` VARCHAR(10) NOT NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`body\` TEXT NOT NULL,
  \`links\` LONGTEXT NULL`, { json: ["links"], indexes: ["KEY `ref` (`ref_type`, `ref_id`, `created_at`)"] });
table("orion_citizen_events", `
  \`ref_type\` VARCHAR(12) NOT NULL,
  \`ref_id\` VARCHAR(26) NOT NULL,
  \`kind\` VARCHAR(30) NOT NULL,
  \`label\` VARCHAR(300) NOT NULL DEFAULT '',
  \`actor_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`public\` TINYINT(1) NOT NULL DEFAULT 1`, { bool: ["public"], indexes: ["KEY `ref` (`ref_type`, `ref_id`, `created_at`)"] });
table("orion_citizen_notes", `
  \`ref_type\` VARCHAR(12) NOT NULL,
  \`ref_id\` VARCHAR(26) NOT NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`body\` TEXT NOT NULL`, { indexes: ["KEY `ref` (`ref_type`, `ref_id`, `created_at`)"] });
table("orion_slots", `
  \`service_id\` VARCHAR(40) NOT NULL DEFAULT '',
  \`agent_identifier\` VARCHAR(100) NOT NULL,
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`starts_at\` BIGINT NOT NULL,
  \`ends_at\` BIGINT NOT NULL,
  \`location\` VARCHAR(150) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`job\` VARCHAR(60) NULL,
  \`job_label\` VARCHAR(100) NULL,
  \`booked_by_identifier\` VARCHAR(100) NULL,
  \`booked_by_name\` VARCHAR(150) NULL,
  \`booked_at\` BIGINT NULL,
  \`subject\` VARCHAR(300) NULL,
  \`ticket_id\` VARCHAR(26) NULL,
  \`cancel_reason\` VARCHAR(300) NULL`, { indexes: ["KEY `when` (`status`, `starts_at`)", "KEY `agent` (`agent_identifier`, `starts_at`)", "KEY `job` (`job`)"] });
table("orion_publications", `
  \`group_id\` VARCHAR(26) NOT NULL,
  \`version\` INT NOT NULL DEFAULT 1,
  \`number\` VARCHAR(30) NOT NULL DEFAULT '',
  \`kind\` VARCHAR(20) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`summary\` VARCHAR(500) NOT NULL DEFAULT '',
  \`body\` LONGTEXT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'draft',
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`published_at\` BIGINT NULL,
  \`sms\` TINYINT(1) NOT NULL DEFAULT 0`, { bool: ["sms"], indexes: ["KEY `grp` (`group_id`, `version`)", "KEY `pub` (`status`, `published_at`)"] });

// core/db/schema/analyzer.js
table("orion_risk_scores", `
  \`job\` VARCHAR(60) NOT NULL,
  \`week\` VARCHAR(10) NOT NULL,
  \`score\` INT NOT NULL DEFAULT 0,
  \`factors\` LONGTEXT NULL,
  \`level\` VARCHAR(10) NOT NULL DEFAULT 'low',
  \`anomalies\` INT NOT NULL DEFAULT 0,
  \`computed_at\` BIGINT NOT NULL DEFAULT 0`, { json: ["factors"], indexes: ["KEY `job_week` (`job`, `week`)", "KEY `week_score` (`week`, `score`)"] });
table("orion_financial_anomalies", `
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
  \`reviewed_at\` BIGINT NULL`, { json: ["metrics"], indexes: ["KEY `job_week` (`job`, `week`)", "KEY `status` (`status`, `week`)"] });
table("orion_analyzer_company_weeks", `
  \`job\` VARCHAR(60) NOT NULL,
  \`week\` VARCHAR(10) NOT NULL,
  \`balance\` BIGINT NULL,
  \`employees\` INT NULL,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ["KEY `job_week` (`job`, `week`)"] });
table("orion_bank_access_grants", `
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
  \`revoked_by\` VARCHAR(150) NULL`, { bool: ["revoked"], indexes: ["KEY `target` (`target_type`, `target_id`)", "KEY `inv` (`investigation_id`)"] });
table("orion_bank_access_requests", `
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
  \`grant_id\` VARCHAR(26) NULL`, { indexes: ["KEY `status` (`status`)", "KEY `inv` (`investigation_id`)"] });
table("orion_analyzer_snapshots", `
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
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { json: ["data"], indexes: ["KEY `inv` (`investigation_id`)"] });

// core/db/schema/mcca.js
table("orion_controls", `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`kind\` VARCHAR(5) NOT NULL DEFAULT 'fin',
  \`ctrl_type\` VARCHAR(80) NOT NULL DEFAULT '',
  \`result\` VARCHAR(20) NOT NULL,
  \`transmitted\` TINYINT(1) NOT NULL DEFAULT 0,
  \`at\` BIGINT NOT NULL,
  \`agent_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`agent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL DEFAULT 0,
  \`data\` LONGTEXT NULL,
  \`next_at\` BIGINT NULL,
  \`investigation_id\` VARCHAR(26) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  json: ["data"],
  bool: ["transmitted"],
  indexes: ["KEY `job` (`job`, `at`)", "KEY `at` (`at`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_notices", `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`control_id\` VARCHAR(26) NULL,
  \`motif\` VARCHAR(600) NOT NULL DEFAULT '',
  \`state\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`due_at\` BIGINT NOT NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`closed_by\` VARCHAR(100) NULL,
  \`closed_name\` VARCHAR(150) NULL,
  \`closed_at\` BIGINT NULL,
  \`close_note\` VARCHAR(600) NULL,
  \`sanction_id\` VARCHAR(26) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  indexes: ["KEY `job` (`job`)", "KEY `state` (`state`, `due_at`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_sanctions", `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`control_id\` VARCHAR(26) NULL,
  \`notice_id\` VARCHAR(26) NULL,
  \`motif\` VARCHAR(600) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'proposed',
  \`due_at\` BIGINT NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`decided_by\` VARCHAR(100) NULL,
  \`decided_name\` VARCHAR(150) NULL,
  \`decided_at\` BIGINT NULL,
  \`note\` VARCHAR(600) NULL,
  \`paid_name\` VARCHAR(150) NULL,
  \`paid_at\` BIGINT NULL,
  \`paid_how\` VARCHAR(20) NULL,
  \`pay_attempts\` INT NOT NULL DEFAULT 0,
  \`action_id\` VARCHAR(26) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  indexes: ["KEY `job` (`job`, `status`)", "KEY `status` (`status`, `due_at`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_licences", `
  \`number\` VARCHAR(30) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`job_label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`holder\` VARCHAR(150) NOT NULL DEFAULT '',
  \`event\` VARCHAR(200) NOT NULL DEFAULT '',
  \`state\` VARCHAR(10) NOT NULL DEFAULT 'active',
  \`issued_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`issued_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`issued_at\` BIGINT NOT NULL,
  \`starts_at\` BIGINT NOT NULL,
  \`ends_at\` BIGINT NOT NULL,
  \`suspended_until\` BIGINT NULL,
  \`withdrawn_at\` BIGINT NULL,
  \`reason\` VARCHAR(600) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  indexes: ["KEY `job` (`job`)", "KEY `state` (`state`, `ends_at`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_competition_sheets", `
  \`licence_id\` VARCHAR(26) NOT NULL,
  \`job\` VARCHAR(60) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`event_at\` BIGINT NOT NULL,
  \`received_at\` BIGINT NOT NULL,
  \`late\` TINYINT(1) NOT NULL DEFAULT 0,
  \`details\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`sent_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`sent_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`legacy_id\` VARCHAR(40) NULL`, {
  bool: ["late"],
  indexes: ["KEY `licence` (`licence_id`)", "KEY `job` (`job`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_documents", `
  \`number\` VARCHAR(30) NOT NULL,
  \`template\` VARCHAR(40) NOT NULL DEFAULT 'libre',
  \`category\` VARCHAR(20) NOT NULL DEFAULT 'courrier',
  \`title\` VARCHAR(200) NOT NULL,
  \`html\` LONGTEXT NOT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'draft',
  \`version\` INT NOT NULL DEFAULT 1,
  \`public\` TINYINT(1) NOT NULL DEFAULT 0,
  \`locked\` TINYINT(1) NOT NULL DEFAULT 0,
  \`job\` VARCHAR(60) NULL,
  \`job_label\` VARCHAR(150) NULL,
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`ref_label\` VARCHAR(200) NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`reviewer_identifier\` VARCHAR(100) NULL,
  \`reviewer_name\` VARCHAR(150) NULL,
  \`review_requested_at\` BIGINT NULL,
  \`reviewed_at\` BIGINT NULL,
  \`review_note\` VARCHAR(1000) NULL,
  \`signed_by\` VARCHAR(100) NULL,
  \`signed_name\` VARCHAR(150) NULL,
  \`signed_grade\` VARCHAR(100) NULL,
  \`signed_at\` BIGINT NULL,
  \`sent_job\` VARCHAR(60) NULL,
  \`sent_at\` BIGINT NULL,
  \`sent_by\` VARCHAR(150) NULL,
  \`legacy_id\` VARCHAR(40) NULL`, {
  bool: ["public", "locked"],
  indexes: ["KEY `status` (`status`)", "KEY `author` (`author_identifier`)", "KEY `ref` (`ref_type`, `ref_id`)", "KEY `job` (`job`)", "KEY `sent` (`sent_job`)", "KEY `legacy` (`legacy_id`)"]
});
table("orion_document_versions", `
  \`document_id\` VARCHAR(26) NOT NULL,
  \`version\` INT NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`html\` LONGTEXT NOT NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`note\` VARCHAR(300) NOT NULL DEFAULT ''`, { indexes: ["KEY `doc` (`document_id`, `version`)"] });
table("orion_document_templates", `
  \`tkey\` VARCHAR(40) NOT NULL,
  \`label\` VARCHAR(120) NOT NULL,
  \`category\` VARCHAR(20) NOT NULL DEFAULT 'courrier',
  \`title\` VARCHAR(200) NOT NULL DEFAULT '',
  \`body\` LONGTEXT NOT NULL,
  \`active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`updated_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { bool: ["active"], indexes: ["KEY `tkey` (`tkey`)"] });
table("orion_investigations", `
  \`number\` VARCHAR(30) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`summary\` TEXT NULL,
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'open',
  \`target_type\` VARCHAR(10) NULL,
  \`target_id\` VARCHAR(100) NULL,
  \`target_label\` VARCHAR(200) NULL,
  \`lead_identifier\` VARCHAR(100) NOT NULL,
  \`lead_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`confidential\` TINYINT(1) NOT NULL DEFAULT 0,
  \`priority\` VARCHAR(10) NOT NULL DEFAULT 'normal',
  \`outcome\` VARCHAR(1000) NULL,
  \`closed_at\` BIGINT NULL`, {
  bool: ["confidential"],
  indexes: ["KEY `status` (`status`)", "KEY `target` (`target_type`, `target_id`)", "KEY `lead` (`lead_identifier`)"]
});
table("orion_investigation_members", `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`identifier\` VARCHAR(100) NOT NULL,
  \`name\` VARCHAR(150) NOT NULL DEFAULT ''`, { indexes: ["KEY `inv` (`investigation_id`)", "KEY `who` (`identifier`)"] });
table("orion_investigation_items", `
  \`investigation_id\` VARCHAR(26) NOT NULL,
  \`kind\` VARCHAR(10) NOT NULL,
  \`title\` VARCHAR(250) NOT NULL,
  \`body\` TEXT NULL,
  \`url\` VARCHAR(500) NULL,
  \`at\` BIGINT NULL,
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(100) NULL,
  \`author_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { indexes: ["KEY `inv` (`investigation_id`, `kind`)"] });
table("orion_notes", `
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(100) NULL,
  \`ref_label\` VARCHAR(200) NULL,
  \`body\` TEXT NOT NULL,
  \`visibility\` VARCHAR(10) NOT NULL DEFAULT 'service',
  \`pinned\` TINYINT(1) NOT NULL DEFAULT 0,
  \`field\` TINYINT(1) NOT NULL DEFAULT 0,
  \`author_identifier\` VARCHAR(100) NOT NULL,
  \`author_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`mentions\` LONGTEXT NULL`, {
  json: ["mentions"],
  bool: ["pinned", "field"],
  indexes: ["KEY `ref` (`ref_type`, `ref_id`)", "KEY `author` (`author_identifier`)", "KEY `created` (`created_at`)"]
});
table("orion_calendar_events", `
  \`title\` VARCHAR(200) NOT NULL,
  \`kind\` VARCHAR(12) NOT NULL DEFAULT 'other',
  \`starts_at\` BIGINT NOT NULL,
  \`ends_at\` BIGINT NULL,
  \`location\` VARCHAR(200) NOT NULL DEFAULT '',
  \`details\` VARCHAR(2000) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NULL,
  \`job_label\` VARCHAR(150) NULL,
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`visibility\` VARCHAR(10) NOT NULL DEFAULT 'service',
  \`owner_identifier\` VARCHAR(100) NOT NULL,
  \`owner_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`attendees\` LONGTEXT NULL`, { json: ["attendees"], indexes: ["KEY `starts` (`starts_at`)", "KEY `owner` (`owner_identifier`)"] });
table("orion_tasks", `
  \`title\` VARCHAR(200) NOT NULL,
  \`details\` VARCHAR(2000) NOT NULL DEFAULT '',
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'todo',
  \`priority\` VARCHAR(10) NOT NULL DEFAULT 'normal',
  \`due_at\` BIGINT NULL,
  \`assignee_identifier\` VARCHAR(100) NULL,
  \`assignee_name\` VARCHAR(150) NULL,
  \`created_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`created_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`ref_type\` VARCHAR(20) NULL,
  \`ref_id\` VARCHAR(40) NULL,
  \`ref_label\` VARCHAR(200) NULL,
  \`done_at\` BIGINT NULL`, { indexes: ["KEY `assignee` (`assignee_identifier`, `status`)", "KEY `ref` (`ref_type`, `ref_id`)", "KEY `due` (`due_at`)"] });
table("orion_budgets", `
  \`label\` VARCHAR(120) NOT NULL,
  \`start_date\` CHAR(10) NOT NULL,
  \`end_date\` CHAR(10) NOT NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'open',
  \`opening\` BIGINT NOT NULL DEFAULT 0,
  \`items\` LONGTEXT NULL,
  \`misc\` LONGTEXT NULL,
  \`updated_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`legacy_id\` VARCHAR(40) NULL`, { json: ["items", "misc"], indexes: ["KEY `start` (`start_date`)", "KEY `legacy` (`legacy_id`)"] });

// core/db/schema/devices.js
table("orion_pc_posts", `
  \`slot\` INT NOT NULL DEFAULT 1,
  \`label\` VARCHAR(80) NOT NULL DEFAULT '',
  \`model\` VARCHAR(80) NOT NULL DEFAULT '',
  \`x\` DOUBLE NOT NULL,
  \`y\` DOUBLE NOT NULL,
  \`z\` DOUBLE NOT NULL,
  \`rx\` DOUBLE NOT NULL DEFAULT 0,
  \`ry\` DOUBLE NOT NULL DEFAULT 0,
  \`rz\` DOUBLE NOT NULL DEFAULT 0,
  \`placed_by\` VARCHAR(100) NOT NULL DEFAULT '',
  \`placed_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { indexes: ["KEY `slot` (`slot`)"] });
table("orion_pc_secondary_screens", `
  \`pc_id\` VARCHAR(26) NOT NULL,
  \`model\` VARCHAR(80) NOT NULL DEFAULT '',
  \`x\` DOUBLE NOT NULL,
  \`y\` DOUBLE NOT NULL,
  \`z\` DOUBLE NOT NULL,
  \`rx\` DOUBLE NOT NULL DEFAULT 0,
  \`ry\` DOUBLE NOT NULL DEFAULT 0,
  \`rz\` DOUBLE NOT NULL DEFAULT 0,
  \`hidden\` TINYINT(1) NOT NULL DEFAULT 0,
  \`content_kind\` VARCHAR(40) NULL,
  \`content_ref\` VARCHAR(64) NULL,
  \`content\` LONGTEXT NULL,
  \`projected_by\` VARCHAR(100) NULL,
  \`projected_name\` VARCHAR(150) NULL,
  \`projected_at\` BIGINT NULL,
  \`placed_by\` VARCHAR(100) NOT NULL DEFAULT ''`, { json: ["content"], bool: ["hidden"], indexes: ["KEY `pc` (`pc_id`)"] });

// core/lib/util.js
var B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function newId(now = Date.now()) {
  let t = now, time = "";
  for (let i = 0; i < 10; i++) {
    time = B32[t % 32] + time;
    t = Math.floor(t / 32);
  }
  let rnd = "";
  for (let i = 0; i < 16; i++) rnd += B32[Math.floor(Math.random() * 32)];
  return time + rnd;
}
var OrionError = class extends Error {
  constructor(message, code = "invalid") {
    super(message);
    this.code = code;
    this.expose = true;
  }
};
var fail = (message, code) => {
  throw new OrionError(message, code);
};
var locks = /* @__PURE__ */ new Map();
async function withLock(key, fn) {
  const prev = locks.get(key) || Promise.resolve();
  let release;
  const mine = new Promise((r) => {
    release = r;
  });
  const chained = prev.then(() => mine);
  locks.set(key, chained);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(key) === chained) locks.delete(key);
  }
}
var DAY = 864e5;
var WEEK = 7 * DAY;
function weekOf(t = Date.now()) {
  const d = new Date(t);
  const iso = (d.getDay() + 6) % 7;
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - iso, 12);
  return ymd(m.getTime());
}
function ymd(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseYmd(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], 12).getTime();
}
function addDays(ymdStr, n3) {
  return ymd(parseYmd(ymdStr) + n3 * DAY);
}
var fold = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
var sum = (arr2, f = (x) => x) => arr2.reduce((a, x) => a + (Number(f(x)) || 0), 0);
function median(values) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
function quantile(values, q2) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const pos = (v.length - 1) * q2, lo = Math.floor(pos), hi = Math.ceil(pos);
  return v[lo] + (v[hi] - v[lo]) * (pos - lo);
}
function mean(values) {
  const v = values.filter(Number.isFinite);
  return v.length ? sum(v) / v.length : null;
}
function stdev(values) {
  const v = values.filter(Number.isFinite);
  if (v.length < 2) return null;
  const m = mean(v);
  return Math.sqrt(sum(v, (x) => (x - m) ** 2) / (v.length - 1));
}

// core/lib/store.js
var IDENT = /^[a-z0-9_]+$/;
var q = (name) => {
  if (!IDENT.test(name)) throw new Error(`identifiant SQL invalide : ${name}`);
  return "`" + name + "`";
};
var Store = class {
  /**
   * @param {{query:Function, execute:Function}} db  adaptateur SQL (oxmysql côté FiveM, mysql2 côté VPS)
   * @param {'fivem'|'vps'|'test'} origin
   */
  constructor(db, origin, now = () => Date.now()) {
    this.db = db;
    this.origin = origin;
    this.now = now;
    this.listeners = [];
  }
  def(tableName) {
    const d = REGISTRY.get(tableName);
    if (!d) throw new Error(`table inconnue : ${tableName}`);
    return d;
  }
  // ---- lectures --------------------------------------------------------------------------
  async query(sql, params = []) {
    return await this.db.query(sql, params) || [];
  }
  async one(sql, params = []) {
    return (await this.query(sql, params))[0] || null;
  }
  async scalar(sql, params = []) {
    const r = await this.one(sql, params);
    return r ? Object.values(r)[0] : null;
  }
  /** Décode les colonnes JSON / booléennes d'une ligne lue en SQL brut. */
  decode(tableName, row) {
    if (!row) return row;
    const d = this.def(tableName);
    for (const c of d.json) {
      if (typeof row[c] === "string") {
        try {
          row[c] = JSON.parse(row[c]);
        } catch {
          row[c] = null;
        }
      }
    }
    for (const c of d.bool) row[c] = row[c] === 1 || row[c] === true || row[c] === "1";
    if ("deleted" in row) row.deleted = row.deleted === 1 || row.deleted === true;
    for (const k of ["created_at", "updated_at"]) if (row[k] !== void 0 && row[k] !== null) row[k] = Number(row[k]);
    return row;
  }
  decodeAll(tableName, rows) {
    return rows.map((r) => this.decode(tableName, r));
  }
  async get(tableName, id2) {
    if (!id2) return null;
    const r = await this.one(`SELECT * FROM ${q(tableName)} WHERE id = ? AND deleted = 0`, [id2]);
    return this.decode(tableName, r);
  }
  /**
   * Recherche simple : where = { col: valeur | [valeurs] | null }.
   * opts = { order: 'created_at DESC', limit: 100, offset: 0, withDeleted: false }
   */
  async find(tableName, where = {}, opts = {}) {
    const d = this.def(tableName);
    const cond = [];
    const params = [];
    if (d.replicate && !opts.withDeleted) cond.push("deleted = 0");
    for (const [k, v] of Object.entries(where)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${tableName}.${k}`);
      if (v === null) cond.push(`${q(k)} IS NULL`);
      else if (Array.isArray(v)) {
        if (!v.length) return [];
        cond.push(`${q(k)} IN (${v.map(() => "?").join(",")})`);
        params.push(...v);
      } else {
        cond.push(`${q(k)} = ?`);
        params.push(v);
      }
    }
    let sql = `SELECT * FROM ${q(tableName)}${cond.length ? " WHERE " + cond.join(" AND ") : ""}`;
    if (opts.order) {
      const parts = String(opts.order).split(",").map((p) => {
        const [col, dir] = p.trim().split(/\s+/);
        if (!d.columns.includes(col)) throw new Error(`tri inconnu ${col}`);
        return `${q(col)} ${String(dir || "ASC").toUpperCase() === "DESC" ? "DESC" : "ASC"}`;
      });
      sql += " ORDER BY " + parts.join(", ");
    }
    if (opts.limit) sql += ` LIMIT ${Math.max(1, Math.min(5e3, opts.limit | 0))}`;
    if (opts.offset) sql += ` OFFSET ${Math.max(0, opts.offset | 0)}`;
    return this.decodeAll(tableName, await this.query(sql, params));
  }
  async findOne(tableName, where, opts = {}) {
    return (await this.find(tableName, where, { ...opts, limit: 1 }))[0] || null;
  }
  // ---- écritures -------------------------------------------------------------------------
  encodeRow(d, row) {
    const out = {};
    for (const [k, v] of Object.entries(row)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${d.name}.${k}`);
      if (d.json.includes(k)) out[k] = v === null || v === void 0 ? null : JSON.stringify(v);
      else if (typeof v === "boolean") out[k] = v ? 1 : 0;
      else if (v !== null && typeof v === "object") throw new Error(`${d.name}.${k} : objet non déclaré en json`);
      else out[k] = v === void 0 ? null : v;
    }
    return out;
  }
  async rawInsert(d, row) {
    const enc = this.encodeRow(d, row);
    const cols = Object.keys(enc);
    await this.db.execute(`INSERT INTO ${q(d.name)} (${cols.map(q).join(",")}) VALUES (${cols.map(() => "?").join(",")})`, cols.map((c) => enc[c]));
  }
  /** Insère et renvoie la ligne complète (id généré). */
  async insert(tableName, row) {
    const d = this.def(tableName);
    if (!d.replicate) {
      await this.rawInsert(d, row);
      return row;
    }
    const t = this.now();
    const full = { ...row, id: row.id || newId(t), created_at: row.created_at || t, updated_at: t, deleted: 0, origin: this.origin };
    await this.rawInsert(d, full);
    await this.logChange(d, full.id);
    return this.decode(tableName, { ...full });
  }
  /**
   * Met à jour. `guard` (optionnel) = conditions supplémentaires { col: valeur } qui doivent être vraies
   * (mise à jour conditionnelle atomique : statut attendu...). Renvoie la ligne à jour, ou null si rien n'a changé.
   */
  async update(tableName, id2, patch, guard = null) {
    const d = this.def(tableName);
    const t = this.now();
    const enc = this.encodeRow(d, { ...patch, updated_at: t });
    delete enc.id;
    delete enc.created_at;
    delete enc.origin;
    const sets = Object.keys(enc).map((c) => `${q(c)} = ?`);
    const params = Object.values(enc);
    const cond = ["id = ?", "deleted = 0"];
    params.push(id2);
    if (guard) for (const [k, v] of Object.entries(guard)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${tableName}.${k}`);
      if (v === null) cond.push(`${q(k)} IS NULL`);
      else {
        cond.push(`${q(k)} = ?`);
        params.push(typeof v === "boolean" ? v ? 1 : 0 : v);
      }
    }
    const res = await this.db.execute(`UPDATE ${q(tableName)} SET ${sets.join(", ")} WHERE ${cond.join(" AND ")}`, params);
    if (!res || !res.affectedRows) return null;
    if (d.replicate) await this.logChange(d, id2);
    return this.get(tableName, id2);
  }
  /** Suppression douce (répliquée). */
  async remove(tableName, id2) {
    const d = this.def(tableName);
    const res = await this.db.execute(`UPDATE ${q(tableName)} SET deleted = 1, updated_at = ? WHERE id = ? AND deleted = 0`, [this.now(), id2]);
    if (res && res.affectedRows && d.replicate) await this.logChange(d, id2);
    return !!(res && res.affectedRows);
  }
  /** Insère ou met à jour selon une clé unique métier (ex. { identifier }). */
  async upsertBy(tableName, key, row) {
    const cur = await this.findOne(tableName, key, { withDeleted: true });
    if (!cur) return this.insert(tableName, { ...key, ...row });
    if (cur.deleted) await this.db.execute(`UPDATE ${q(tableName)} SET deleted = 0 WHERE id = ?`, [cur.id]);
    return this.update(tableName, cur.id, row);
  }
  // ---- journal de réplication ------------------------------------------------------------
  async logChange(d, id2, origin = this.origin) {
    const row = await this.one(`SELECT * FROM ${q(d.name)} WHERE id = ?`, [id2]);
    if (!row) return;
    for (const k of Object.keys(row)) if (typeof row[k] === "bigint") row[k] = Number(row[k]);
    await this.db.execute(
      "INSERT INTO orion_changes (tbl, pk, data, origin, at) VALUES (?, ?, ?, ?, ?)",
      [d.name, id2, JSON.stringify(row), origin, this.now()]
    );
    for (const fn of this.listeners) {
      try {
        fn(d.name, row);
      } catch {
      }
    }
  }
  onChange(fn) {
    this.listeners.push(fn);
  }
  /** Changements locaux postérieurs à seq, hors ceux reçus de `excludeOrigin`. */
  async changesSince(seq, excludeOrigin, limit = 500) {
    const rows = await this.query(
      "SELECT seq, tbl, pk, data, origin FROM orion_changes WHERE seq > ? AND origin <> ? ORDER BY seq LIMIT ?",
      [Number(seq) || 0, excludeOrigin, limit]
    );
    return rows.map((r) => ({ seq: Number(r.seq), tbl: r.tbl, pk: r.pk, data: JSON.parse(r.data) }));
  }
  /** Applique un changement reçu de l'autre côté : le plus récent (updated_at) gagne. */
  async applyRemote(change, remoteOrigin) {
    const d = REGISTRY.get(change.tbl);
    if (!d || !d.replicate || !change.data || change.data.id !== change.pk) return false;
    const row = {};
    for (const c of d.columns) if (c in change.data) row[c] = change.data[c];
    const cur = await this.one(`SELECT updated_at FROM ${q(d.name)} WHERE id = ?`, [change.pk]);
    if (cur && Number(cur.updated_at) > Number(row.updated_at)) return false;
    const cols = Object.keys(row);
    const sets = cols.filter((c) => c !== "id").map((c) => `${q(c)} = VALUES(${q(c)})`);
    try {
      await this.db.execute(
        `INSERT INTO ${q(d.name)} (${cols.map(q).join(",")}) VALUES (${cols.map(() => "?").join(",")}) ON DUPLICATE KEY UPDATE ${sets.join(", ")}`,
        cols.map((c) => row[c])
      );
    } catch (e) {
      if (String(e && e.code || e).includes("DUP")) return false;
      throw e;
    }
    await this.logChange(d, change.pk, remoteOrigin);
    return true;
  }
  // ---- numérotation lisible (DOS-2026-0042) ------------------------------------------------
  /** FiveM produit des numéros impairs, le VPS des pairs : jamais de doublon, même hors ligne. */
  async nextNumber(prefix, year2 = new Date(this.now()).getFullYear()) {
    const key = `${prefix}-${year2}`;
    const v = await withLock("counter:" + key, async () => {
      await this.db.execute("INSERT INTO orion_counters (prefix, value) VALUES (?, 1) ON DUPLICATE KEY UPDATE value = value + 1", [key]);
      return Number(await this.scalar("SELECT value FROM orion_counters WHERE prefix = ?", [key])) || 1;
    });
    const n3 = this.origin === "vps" ? v * 2 : v * 2 - 1;
    return `${prefix}-${year2}-${String(n3).padStart(4, "0")}`;
  }
  // ---- petit stockage clé/valeur local -------------------------------------------------------
  async kvGet(k) {
    const v = await this.scalar("SELECT v FROM orion_kv WHERE k = ?", [k]);
    try {
      return v === null ? null : JSON.parse(v);
    } catch {
      return null;
    }
  }
  async kvSet(k, v) {
    await this.db.execute("INSERT INTO orion_kv (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [k, JSON.stringify(v)]);
  }
};

// core/lib/roles.js
var MCCA_PERMS = [
  "view",
  "freeze",
  "logs",
  "tax",
  "taxAdmin",
  "taxWaive",
  "docs",
  "assoc",
  "redress",
  "comms",
  "cases",
  "subsidies",
  "analyzer",
  "bank",
  "investigations",
  "reports",
  "controls",
  "budget",
  "agenda",
  "notes",
  "manage"
];
function computeRole(ch, cfg, jobOf) {
  if (!ch) return null;
  const job = ch.job || "";
  const gradeName = ch.grade_name || "";
  const gradeLabel = ch.grade_label || "";
  const role = {
    identifier: ch.identifier,
    name: `${ch.firstname || ""} ${ch.lastname || ""}`.trim() || ch.identifier,
    job,
    grade: Number(ch.grade) || 0,
    gradeName,
    gradeLabel,
    citizen: true,
    boss: null,
    service: null,
    mcca: false,
    governor: false,
    judge: false,
    admin: false,
    perms: {}
  };
  const gov = cfg.Gov || {};
  if (job === (gov.job || "gouvernement")) {
    for (const [sid, svc] of Object.entries(cfg.Services || {})) {
      const g = svc.grades && svc.grades[gradeName];
      if (g) {
        const perms = expandPerms(g.perms || {}, !!svc.mcca);
        role.service = { id: sid, label: svc.label || sid, mcca: !!svc.mcca, gradeLabel: g.label || gradeLabel, perms };
        if (svc.mcca) {
          role.mcca = true;
          role.perms = perms;
        }
        break;
      }
    }
  }
  const gv = cfg.Governor || {};
  if (job === (gv.job || "gouvernement")) {
    const names = (gv.grades || []).map(fold);
    const key = fold(gv.matchLabel || "gouverneur");
    if (names.includes(fold(gradeName)) || key && (fold(gradeName).includes(key) || fold(gradeLabel).includes(key))) {
      role.governor = true;
      role.perms = Object.fromEntries(MCCA_PERMS.map((p) => [p, true]));
    }
  }
  for (const j of cfg.Judges || []) {
    if (job === j.job && (!j.grades || j.grades.includes(gradeName))) role.judge = true;
  }
  const adminGroups = cfg.Admins && cfg.Admins.groups || { admin: true, superadmin: true };
  if (ch.group_name && adminGroups[ch.group_name]) role.admin = true;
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
function isBossGrade(job, grade, gradeName, gradeLabel, biz) {
  const grades = (job.grades || []).map((g) => Number(g.grade)).filter(Number.isFinite);
  const uniq = [...new Set(grades)].sort((a, b) => b - a);
  const top = uniq.slice(0, Math.max(1, Number(biz.bossGrades) || 2));
  if (top.includes(Number(grade))) return true;
  const extra = [...biz.bossGradeNames || [], ...biz.coBossGrades || []].map(fold);
  return extra.includes(fold(gradeName)) || extra.includes(fold(gradeLabel));
}
function has(role, need) {
  if (!role) return false;
  if (!need || need === "any" || need === "citizen") return true;
  if (Array.isArray(need)) return need.some((n3) => has(role, n3));
  if (need === "boss") return !!role.boss;
  if (need === "gov") return !!role.service || role.governor;
  if (need === "mcca") return role.mcca || role.governor;
  if (need.startsWith("mcca.")) return role.governor || role.mcca && !!role.perms[need.slice(5)];
  if (need.startsWith("service.")) {
    const p = need.slice(8);
    return role.governor || !!role.service && !!role.service.perms[p];
  }
  if (need === "governor") return role.governor;
  if (need === "judge") return role.judge;
  if (need === "admin") return role.admin;
  if (need === "staff") return role.mcca || role.judge || role.governor;
  return false;
}

// core/lib/actions.js
var MAX_ATTEMPTS = 5;
function createActions(core2) {
  const { store } = core2;
  const doneHandlers = /* @__PURE__ */ new Map();
  const inflight = /* @__PURE__ */ new Set();
  const api = {
    /**
     * @param {string} kind     'money.debit' | 'money.credit' | 'money.transfer' | 'seizure.collect' | 'seizure.release' | 'notify' | 'phone.broadcast'
     * @param {object} payload  données de l'action (voir contrat)
     * @param {object} opts     { dedupe, refType, refId }
     */
    async enqueue(kind, payload, { dedupe = null, refType = null, refId = null } = {}) {
      if (dedupe) {
        const ex = await store.findOne("orion_fivem_actions", { dedupe }, { withDeleted: true });
        if (ex) return ex;
      }
      const row = await store.insert("orion_fivem_actions", { kind, payload, dedupe, status: "pending", ref_type: refType, ref_id: refId });
      if (core2.game.canExecute && core2.cfg("Actions.immediate", true) !== false) setTimeout(() => api.run().catch(() => {
      }), 0);
      return row;
    },
    /** Réagir quand une action d'un type est terminée (côté FiveM) : fn(action, result). */
    onDone(kind, fn) {
      doneHandlers.set(kind, [...doneHandlers.get(kind) || [], fn]);
    },
    onFailed(kind, fn) {
      doneHandlers.set("!" + kind, [...doneHandlers.get("!" + kind) || [], fn]);
    },
    /** Lance un passage ; les passages en cours sont suivis pour idle(). */
    run() {
      const p = runOnce().finally(() => inflight.delete(p));
      inflight.add(p);
      return p;
    },
    /** Attend la fin de tous les passages en cours (tests, arrêt propre). */
    async idle() {
      while (inflight.size) await Promise.allSettled([...inflight]);
    }
  };
  async function runOnce() {
    if (!core2.game.canExecute) return;
    const rows = await store.find("orion_fivem_actions", { status: "pending" }, { order: "created_at ASC", limit: 50 });
    for (const a of rows) {
      const claimed = await store.update("orion_fivem_actions", a.id, { status: "running", attempts: (a.attempts || 0) + 1 }, { status: "pending" });
      if (!claimed) continue;
      let res;
      try {
        res = await core2.game.executeAction({ id: a.id, kind: a.kind, payload: a.payload });
      } catch (e) {
        res = { ok: false, error: String(e && e.message || e), retry: true };
      }
      if (res && res.ok) {
        await store.update("orion_fivem_actions", a.id, { status: "done", result: res.result ?? null, error: null, done_at: core2.now() });
        for (const fn of doneHandlers.get(a.kind) || []) {
          try {
            await fn(a, res.result ?? null);
          } catch (e) {
            core2.log.error(`[orion] action ${a.kind} terminée, suite : ${e && e.stack || e}`);
          }
        }
      } else {
        const retry = res && res.retry && claimed.attempts < MAX_ATTEMPTS;
        await store.update("orion_fivem_actions", a.id, { status: retry ? "pending" : "failed", error: String(res && res.error || "échec").slice(0, 500) });
        if (!retry) for (const fn of doneHandlers.get("!" + a.kind) || []) {
          try {
            await fn(a, res && res.error);
          } catch (e) {
            core2.log.error(`[orion] action ${a.kind} échouée, suite : ${e && e.stack || e}`);
          }
        }
      }
    }
  }
  core2.every("actions", 5e3, () => api.run(), "fivem");
  core2.every("actions-recover", 6e4, async () => {
    const stale = await store.query("SELECT id FROM orion_fivem_actions WHERE status = 'running' AND updated_at < ? AND deleted = 0", [core2.now() - 12e4]);
    for (const r of stale) await store.update("orion_fivem_actions", r.id, { status: "pending" }, { status: "running" });
  }, "fivem");
  return api;
}

// core/lib/sync.js
var BATCH = 500;
function createSync(core2) {
  const { store } = core2;
  const state = { online: false, lastOk: 0, lastError: "", enabled: false };
  return {
    state,
    /** Côté FiveM : un cycle de synchro. transport(body) => Promise<réponse JSON> (signée HMAC par l'hôte). */
    async push(transport) {
      state.enabled = true;
      let sentSeq = Number(await store.kvGet("sync.sent")) || 0;
      let recvCursor = Number(await store.kvGet("sync.recv")) || 0;
      for (let round2 = 0; round2 < 20; round2++) {
        const changes = await store.changesSince(sentSeq, "vps", BATCH);
        let res;
        try {
          res = await transport({ cursor: recvCursor, changes: changes.map(({ tbl, pk, data }) => ({ tbl, pk, data })) });
        } catch (e) {
          state.online = false;
          state.lastError = String(e && e.message || e);
          return false;
        }
        if (!res || res.error) {
          state.online = false;
          state.lastError = res ? res.error : "réponse vide";
          return false;
        }
        if (changes.length) {
          sentSeq = changes[changes.length - 1].seq;
          await store.kvSet("sync.sent", sentSeq);
        }
        for (const c of res.changes || []) await store.applyRemote(c, "vps");
        if (res.cursor !== void 0) {
          recvCursor = Number(res.cursor) || recvCursor;
          await store.kvSet("sync.recv", recvCursor);
        }
        state.online = true;
        state.lastOk = core2.now();
        state.lastError = "";
        if (changes.length < BATCH && !res.more) break;
      }
      await core2.emit("synced", {});
      return true;
    },
    /** Côté VPS : traite un lot reçu de FiveM. */
    async handle(body) {
      const incoming = Array.isArray(body && body.changes) ? body.changes.slice(0, BATCH) : [];
      for (const c of incoming) await store.applyRemote(c, "fivem");
      const out = await store.changesSince(Number(body && body.cursor) || 0, "fivem", BATCH);
      state.online = true;
      state.lastOk = core2.now();
      if (incoming.length) await core2.emit("synced", {});
      return {
        changes: out.map(({ tbl, pk, data }) => ({ tbl, pk, data })),
        cursor: out.length ? out[out.length - 1].seq : Number(body && body.cursor) || 0,
        more: out.length === BATCH
      };
    },
    /** Purge du journal déjà synchronisé (garde 14 jours). */
    async prune() {
      await store.db.execute("DELETE FROM orion_changes WHERE at < ?", [core2.now() - 14 * 864e5]);
    }
  };
}

// core/lib/snapshot-game.js
function snapshotGame(store) {
  const char = (r) => r && { ...r, grade: Number(r.grade) || 0, bank: Number(r.bank) || 0, cash: Number(r.cash) || 0, online: false };
  return {
    canExecute: false,
    async getCharacter(identifier) {
      return char(await store.findOne("orion_game_characters", { identifier }));
    },
    async searchCharacters(text, limit = 25) {
      const t = `%${String(text || "").replace(/[%_]/g, "")}%`;
      const rows = await store.query(
        `SELECT * FROM orion_game_characters WHERE deleted = 0 AND (CONCAT(firstname, ' ', lastname) LIKE ? OR identifier LIKE ? OR phone LIKE ?) ORDER BY lastname LIMIT ?`,
        [t, t, t, Math.min(100, limit)]
      );
      return rows.map(char);
    },
    async listJobs() {
      return (await store.find("orion_game_jobs", {}, { order: "label" })).map((j) => ({ ...j, society_balance: j.society_balance === null ? null : Number(j.society_balance) }));
    },
    async listEmployees(job) {
      return (await store.find("orion_game_characters", { job }, { order: "grade DESC" })).map(char);
    },
    async bankTx(ownerType, ownerId, since = 0) {
      return (await store.query(
        "SELECT at, amount, label, kind, counterparty FROM orion_game_bank_tx WHERE deleted = 0 AND owner_type = ? AND owner_id = ? AND at >= ? ORDER BY at",
        [ownerType, ownerId, since]
      )).map((r) => ({ ...r, at: Number(r.at), amount: Number(r.amount) }));
    },
    async isOnline() {
      return false;
    },
    async executeAction() {
      return { ok: false, error: "Serveur de jeu hors ligne", retry: true };
    },
    fold
  };
}
function startSnapshots(core2, live) {
  const { store } = core2;
  const same = (a, b, keys) => keys.every((k) => String(a[k] ?? "") === String(b[k] ?? ""));
  async function snapJobs() {
    const jobs = await live.listJobs();
    const cur = new Map((await store.find("orion_game_jobs", {})).map((j) => [j.name, j]));
    for (const j of jobs) {
      const row = { name: j.name, label: j.label || j.name, grades: j.grades || [], society_balance: j.society_balance ?? null, employees: j.employees || 0 };
      const c = cur.get(j.name);
      if (c && same(c, row, ["label", "society_balance", "employees"]) && JSON.stringify(c.grades) === JSON.stringify(row.grades)) continue;
      await store.upsertBy("orion_game_jobs", { name: j.name }, { ...row, snap_at: core2.now() });
    }
  }
  const KEYS = ["firstname", "lastname", "dob", "sex", "phone", "job", "grade", "grade_name", "grade_label", "group_name", "bank", "cash"];
  async function snapCharacters() {
    const list3 = await live.listCharacters();
    const cur = new Map((await store.find("orion_game_characters", {})).map((c) => [c.identifier, c]));
    for (const ch of list3) {
      const c = cur.get(ch.identifier);
      const row = Object.fromEntries(KEYS.map((k) => [k, ch[k] ?? (k === "grade" || k === "bank" || k === "cash" ? 0 : "")]));
      if (c && same(c, row, KEYS)) continue;
      await store.upsertBy("orion_game_characters", { identifier: ch.identifier }, { ...row, snap_at: core2.now() });
    }
  }
  async function snapBank() {
    const since = Number(await store.kvGet("snap.bank")) || core2.now() - 30 * 864e5;
    const rows = await live.bankTxSince(since);
    let max = since;
    for (const r of rows) {
      const exists = await store.findOne("orion_game_bank_tx", { src_key: r.src_key });
      if (!exists) await store.insert("orion_game_bank_tx", r);
      if (r.at > max) max = r.at;
    }
    await store.kvSet("snap.bank", max);
  }
  core2.refreshCharacter = async (identifier) => {
    const ch = await live.getCharacter(identifier);
    if (!ch) return;
    const row = Object.fromEntries(KEYS.map((k) => [k, ch[k] ?? (k === "grade" || k === "bank" || k === "cash" ? 0 : "")]));
    const c = await store.findOne("orion_game_characters", { identifier });
    if (!c || !same(c, row, KEYS)) await store.upsertBy("orion_game_characters", { identifier }, { ...row, snap_at: core2.now() });
  };
  const intervalMs = (Number(core2.cfg("WebBridge.SnapshotIntervalSec", 300)) || 300) * 1e3;
  core2.every("snap-jobs", intervalMs, snapJobs, "fivem");
  core2.every("snap-characters", intervalMs, snapCharacters, "fivem");
  core2.every("snap-bank", intervalMs, snapBank, "fivem");
  return { snapJobs, snapCharacters, snapBank };
}

// core/modules/base/index.js
var import_node_crypto = __toESM(require("node:crypto"), 1);

// core/lib/validate.js
var CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
function str(v, max = 200, { required = false, label = "Champ", multiline = false } = {}) {
  if (v === void 0 || v === null) v = "";
  if (typeof v === "number") v = String(v);
  if (typeof v !== "string") fail(`${label} invalide.`);
  let s = v.replace(CTRL, "");
  if (!multiline) s = s.replace(/[\r\n\t]+/g, " ");
  s = s.trim().slice(0, max);
  if (required && !s) fail(`${label} obligatoire.`);
  return s;
}
function int(v, { min = 0, max = 1e12, label = "Nombre", required = true } = {}) {
  if ((v === "" || v === void 0 || v === null) && !required) return null;
  const n3 = typeof v === "string" ? Number(v.replace(/\s/g, "")) : Number(v);
  if (!Number.isInteger(n3) || n3 < min || n3 > max) fail(`${label} invalide (entier entre ${min} et ${max}).`);
  return n3;
}
var money = (v, opts = {}) => int(v, { min: 0, max: 1e10, label: "Montant", ...opts });
var bool = (v) => v === true || v === 1 || v === "1" || v === "true";
function oneOf(v, list3, label = "Valeur") {
  if (!list3.includes(v)) fail(`${label} invalide.`);
  return v;
}
function id(v, label = "Identifiant") {
  if (typeof v !== "string" || !/^[0-9A-Za-z_:.-]{1,64}$/.test(v)) fail(`${label} invalide.`);
  return v;
}
function url(v, { allowedHosts = null, required = false, label = "Lien" } = {}) {
  const s = str(v, 500, { label });
  if (!s) {
    if (required) fail(`${label} obligatoire.`);
    return "";
  }
  let u;
  try {
    u = new URL(s);
  } catch {
    fail(`${label} invalide.`);
  }
  if (u.protocol !== "https:") fail(`${label} : https uniquement.`);
  if (u.username || u.password) fail(`${label} invalide.`);
  if (Array.isArray(allowedHosts) && allowedHosts.length) {
    const host = u.hostname.toLowerCase();
    if (!allowedHosts.some((h) => host === h || host.endsWith("." + h))) fail(`${label} : hébergeur non autorisé.`);
  }
  return u.toString();
}
function date(v, { required = false, label = "Date" } = {}) {
  const s = str(v, 10, { label });
  if (!s) {
    if (required) fail(`${label} obligatoire.`);
    return "";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) fail(`${label} invalide.`);
  return s;
}
function obj(v, label = "Données") {
  if (!v || typeof v !== "object" || Array.isArray(v)) fail(`${label} invalides.`);
  return v;
}
function arr(v, max = 100, label = "Liste") {
  if (v === void 0 || v === null) return [];
  if (!Array.isArray(v)) fail(`${label} invalide.`);
  if (v.length > max) fail(`${label} : ${max} éléments maximum.`);
  return v;
}
var ALLOWED_TAGS = /* @__PURE__ */ new Set([
  "p",
  "br",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "blockquote",
  "hr",
  "span",
  "div",
  "small",
  "sup",
  "sub"
]);
function richText(v, max = 2e5) {
  let s = typeof v === "string" ? v.slice(0, max) : "";
  s = s.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)[\s\S]*?<\/\1\s*>/gi, "").replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)[^>]*>/gi, "");
  return s.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (m, tag, attrs) => {
    const t = tag.toLowerCase();
    if (!ALLOWED_TAGS.has(t)) return "";
    if (m.startsWith("</")) return `</${t}>`;
    const kept = [];
    const span = /\b(colspan|rowspan)\s*=\s*["']?(\d{1,2})["']?/gi;
    let a;
    while (a = span.exec(attrs)) kept.push(`${a[1].toLowerCase()}="${a[2]}"`);
    const align = /text-align\s*:\s*(left|right|center|justify)/i.exec(attrs);
    if (align) kept.push(`style="text-align:${align[1].toLowerCase()}"`);
    return `<${t}${kept.length ? " " + kept.join(" ") : ""}>`;
  });
}
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// core/modules/base/index.js
function hashPassword(password) {
  const salt = import_node_crypto.default.randomBytes(16).toString("hex");
  const hash = import_node_crypto.default.scryptSync(password, salt, 32).toString("hex");
  return `scrypt$${salt}$${hash}`;
}
function checkPassword(password, stored) {
  const [algo, salt, hash] = String(stored || "").split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const h = import_node_crypto.default.scryptSync(String(password), salt, 32);
  const ref = Buffer.from(hash, "hex");
  return ref.length === h.length && import_node_crypto.default.timingSafeEqual(ref, h);
}
function publicRole(role) {
  return {
    identifier: role.identifier,
    name: role.name,
    job: role.job,
    gradeLabel: role.gradeLabel,
    citizen: true,
    boss: role.boss,
    governor: role.governor,
    judge: role.judge,
    admin: role.admin,
    mcca: role.mcca,
    service: role.service ? { id: role.service.id, label: role.service.label, mcca: role.service.mcca, gradeLabel: role.service.gradeLabel, perms: role.service.perms } : null,
    perms: role.perms
  };
}
async function register(core2) {
  const { store } = core2;
  core2.ensureAccount = async (role) => {
    let acc = await store.findOne("orion_accounts", { identifier: role.identifier });
    if (acc) {
      if (acc.name !== role.name || core2.now() - (acc.last_seen || 0) > 36e5) {
        acc = await store.update("orion_accounts", acc.id, { name: role.name, last_seen: core2.now() }) || acc;
      }
      return acc;
    }
    const base = fold(role.name).replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 30) || "citoyen";
    let handle = base;
    for (let i = 2; await store.findOne("orion_accounts", { handle }, { withDeleted: true }); i++) handle = `${base}${i}`;
    acc = await store.insert("orion_accounts", { identifier: role.identifier, handle, name: role.name, last_seen: core2.now(), prefs: {} });
    await core2.audit({ identifier: role.identifier, device: "system", role }, "account_create", { target: role.name, details: `Compte ${handle} créé automatiquement` });
    return acc;
  };
  core2.rpc("session.open", { need: "any" }, async (ctx) => {
    const acc = await core2.ensureAccount(ctx.role);
    const unread = Number(await store.scalar("SELECT COUNT(*) FROM orion_notifications WHERE identifier = ? AND read_at IS NULL AND deleted = 0", [ctx.identifier])) || 0;
    return {
      account: { handle: acc.handle, name: acc.name, webAccess: !!acc.web_hash, prefs: acc.prefs || {} },
      role: publicRole(ctx.role),
      device: ctx.device,
      post: ctx.postLabel || null,
      network: core2.networkStatus ? core2.networkStatus() : { mode: core2.origin === "vps" ? "web" : "local" },
      unread,
      branding: core2.cfg("Branding", {})
    };
  });
  core2.rpc("search.global", { need: "mcca", devices: ["pc", "web"] }, async (ctx, p) => {
    const q2 = str(p.q, 60).trim();
    if (q2.length < 2) return [];
    const like = `%${q2}%`;
    const out = [];
    const safe = async (fn) => {
      try {
        await fn();
      } catch {
      }
    };
    await safe(async () => {
      for (const r of await store.query("SELECT job, label FROM orion_companies WHERE deleted = 0 AND (label LIKE ? OR job LIKE ?) ORDER BY label LIMIT 8", [like, like]))
        out.push({ kind: "company", label: r.label || r.job, sub: r.job, app: "mcca.registry", params: { tab: "companies", job: r.job } });
    });
    await safe(async () => {
      for (const c of await core2.game.searchCharacters(q2, 8))
        out.push({ kind: "person", label: `${c.firstname || ""} ${c.lastname || ""}`.trim() || c.identifier, sub: c.dob || c.phone || "", app: "mcca.registry", params: { tab: "people", identifier: c.identifier } });
    });
    await safe(async () => {
      for (const r of await store.query("SELECT id, number, title FROM orion_investigations WHERE deleted = 0 AND (number LIKE ? OR title LIKE ? OR target_label LIKE ?) ORDER BY created_at DESC LIMIT 6", [like, like, like]))
        out.push({ kind: "investigation", label: r.title, sub: r.number, app: "mcca.investigations", params: { id: r.id } });
    });
    await safe(async () => {
      for (const r of await store.query("SELECT id, number, target_label FROM orion_warrants WHERE deleted = 0 AND (number LIKE ? OR target_label LIKE ? OR reference LIKE ?) ORDER BY created_at DESC LIMIT 6", [like, like, like]))
        out.push({ kind: "warrant", label: `Mandat ${r.number}`, sub: r.target_label, app: "justice.warrants", params: { id: r.id } });
    });
    return out;
  });
  core2.rpc("notifications.list", { need: "any" }, async (ctx) => store.find("orion_notifications", { identifier: ctx.identifier }, { order: "created_at DESC", limit: 50 }));
  core2.rpc("notifications.read", { need: "any" }, async (ctx, p) => {
    if (p.all) {
      const rows = await store.find("orion_notifications", { identifier: ctx.identifier, read_at: null });
      for (const r of rows) await store.update("orion_notifications", r.id, { read_at: core2.now() });
      return { ok: true };
    }
    const n3 = await store.get("orion_notifications", id(p.id));
    if (!n3 || n3.identifier !== ctx.identifier) core2.fail("Notification introuvable.");
    await store.update("orion_notifications", n3.id, { read_at: core2.now() });
    return { ok: true };
  });
  core2.rpc("account.prefs", { need: "any" }, async (ctx, p) => {
    const acc = await core2.ensureAccount(ctx.role);
    const prefs = { ...acc.prefs || {} };
    for (const k of ["theme", "wallpaper", "compact", "sound"]) if (k in (p || {})) prefs[k] = str(String(p[k]), 40);
    await store.update("orion_accounts", acc.id, { prefs });
    return prefs;
  });
  core2.rpc("account.setWebPassword", { need: "any", devices: ["pc", "tablet"] }, async (ctx, p) => {
    const pw = typeof p.password === "string" ? p.password : "";
    if (pw.length < 8 || pw.length > 100) core2.fail("Mot de passe : 8 à 100 caractères.");
    const acc = await core2.ensureAccount(ctx.role);
    await store.update("orion_accounts", acc.id, { web_hash: hashPassword(pw), token_version: (acc.token_version || 0) + 1 });
    await core2.audit(ctx, "account_web_password", { target: acc.handle });
    return { handle: acc.handle };
  });
  core2.rpc("account.revokeWeb", { need: "any" }, async (ctx) => {
    const acc = await core2.ensureAccount(ctx.role);
    await store.update("orion_accounts", acc.id, { web_hash: null, token_version: (acc.token_version || 0) + 1 });
    await core2.audit(ctx, "account_web_revoke", { target: acc.handle });
    return { ok: true };
  });
  core2.webLogin = async (handle, password) => {
    const acc = await store.findOne("orion_accounts", { handle: str(handle, 40).toLowerCase() });
    if (!acc || !acc.web_hash || !checkPassword(password, acc.web_hash)) return null;
    return acc;
  };
  core2.rpc("audit.list", { need: "mcca.logs", devices: ["pc", "web"] }, async (ctx, p) => {
    const where = [];
    const params = [];
    if (p.action) {
      where.push("action = ?");
      params.push(str(p.action, 60));
    }
    if (p.actor) {
      where.push("actor_identifier = ?");
      params.push(str(p.actor, 100));
    }
    if (p.q) {
      const t = `%${str(p.q, 60)}%`;
      where.push("(target LIKE ? OR details LIKE ? OR actor_name LIKE ?)");
      params.push(t, t, t);
    }
    const rows = await store.query(`SELECT * FROM orion_audit_log WHERE deleted = 0${where.length ? " AND " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 300`, params);
    return store.decodeAll("orion_audit_log", rows);
  });
  core2.rpc("people.search", { need: "gov" }, async (ctx, p) => {
    const q2 = str(p.q, 60);
    if (q2.length < 2) return [];
    const rows = await core2.game.searchCharacters(q2, 25);
    return rows.map((c) => ({ identifier: c.identifier, name: `${c.firstname} ${c.lastname}`.trim(), job: c.job, dob: c.dob }));
  });
  core2.rpc("jobs.list", { need: "any" }, async () => {
    const jobs = await core2.jobs();
    return [...jobs.values()].map((j) => ({ name: j.name, label: j.label }));
  });
  core2.every("notif-prune", 36e5, async () => {
    await store.db.execute("DELETE FROM orion_notifications WHERE created_at < ? AND read_at IS NOT NULL", [core2.now() - 60 * core2.DAY]);
  });
  core2.every("changes-prune", 6 * 36e5, () => core2.sync.prune());
}

// core/modules/fiscal/assess.js
var DAY_MS = 864e5;
var DAYS = ["", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
var DEFAULT_SCALE = {
  day: 1,
  mode: "flat",
  rate: 0.5,
  brackets: [{ upto: 1e4, rate: 0 }, { upto: 5e4, rate: 10 }, { upto: 15e4, rate: 20 }, { upto: null, rate: 30 }],
  lateFee: { firstRate: 5, dailyRate: 7, maxRate: 30 },
  missingFine: { enabled: true, perDay: 5e3, maxDays: null, procedureAfter: 7 }
};
var num = (v, d = 0) => Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : d;
function computeProgressive(profit, brackets2) {
  profit = Math.max(0, Math.floor(num(profit)));
  let tax = 0, prev = 0;
  for (const b of brackets2 || []) {
    const upto = b && b.upto !== null && b.upto !== void 0 && b.upto !== "" ? Number(b.upto) : null;
    const top = upto === null ? profit : Math.min(profit, upto);
    if (top > prev) tax += (top - prev) * num(b && b.rate) / 100;
    if (upto === null || profit <= upto) break;
    prev = upto;
  }
  return Math.floor(tax + 0.5);
}
function assessTax(a, terms = {}, { donationCap = 0.6, linked = false } = {}) {
  const revenue = Math.floor(num(a.revenue)), charges = Math.floor(num(a.charges));
  const nondeductible = Math.floor(num(a.nondeductible)), donation = Math.floor(num(a.donation));
  const deductible = charges - nondeductible;
  const before = revenue - deductible;
  const cap = Math.floor(Math.max(0, before) * num(donationCap, 0.6));
  const kept = linked ? 0 : Math.max(0, Math.min(donation, cap));
  const taxable = Math.max(0, before - kept);
  const mode = terms.mode === "progressive" ? "progressive" : "flat";
  let tax, rate;
  if (mode === "progressive") {
    tax = computeProgressive(taxable, terms.brackets);
    rate = taxable > 0 ? tax / taxable : 0;
  } else {
    rate = num(terms.rate, 0.5);
    tax = Math.floor(taxable * rate + 0.5);
  }
  return { deductible, before, cap, kept, excess: donation - kept, taxable, tax, mode, rate: Math.round(rate * 1e6) / 1e6, linked: !!linked };
}
function noonOf(t) {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
}
function calendarDays(a, b) {
  return Math.round((noonOf(b) - noonOf(a)) / DAY_MS);
}
function isoDay(t) {
  return (new Date(t).getDay() + 6) % 7 + 1;
}
function lateFeeRate(daysLate, fee) {
  if (!fee || daysLate < 1) return 0;
  const first = num(fee.firstRate, 5), daily = num(fee.dailyRate, 7), max = num(fee.maxRate, 30);
  return Math.min(first + (daysLate - 1) * daily, max);
}
function lateSurcharge(tax, daysLate, fee) {
  return Math.floor(num(tax) * lateFeeRate(daysLate, fee) / 100);
}
function missingFineAmount(daysLate, cfg) {
  if (!cfg || cfg.enabled === false || daysLate < 1) return 0;
  const days = cfg.maxDays ? Math.min(daysLate, num(cfg.maxDays, daysLate)) : daysLate;
  return num(cfg.perDay, 5e3) * days;
}
function weekDeadline(week, day2) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(week || ""));
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3] + 6 + num(day2, 1), 12).getTime();
}
function amountDue(d) {
  if (!d) return 0;
  const base = d.base_paid ? 0 : Math.max(0, num(d.tax) + num(d.surcharge) - num(d.plan_paid));
  return Math.max(0, base + num(d.redress_due));
}
function levelValue(table2, level) {
  if (!table2) return void 0;
  if (Array.isArray(table2)) return table2[level - 1];
  return table2[level] ?? table2[String(level)];
}
function redressPenalty({ evaded, level, levels, grace = false, recidive = false }) {
  let rate = num(levelValue(levels, level));
  if (grace && level <= 2) rate = num(levelValue(levels, 1));
  const penalty = Math.floor(Math.max(0, evaded) * rate + 0.5) * (recidive ? 2 : 1);
  return { rate, penalty };
}
function weekLabel(week) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(week || ""));
  return m ? `semaine du ${m[3]}/${m[2]}/${m[1]}` : String(week || "—");
}

// core/modules/fiscal/helpers.js
var T = {
  decl: "orion_tax_declarations",
  settings: "orion_tax_settings",
  requests: "orion_tax_setting_requests",
  assoc: "orion_associations",
  settlements: "orion_tax_settlements",
  books: "orion_tax_books",
  rules: "orion_tax_rules",
  docs: "orion_biz_documents",
  subsidies: "orion_subsidies",
  payments: "orion_subsidy_payments",
  income: "orion_treasury_income"
};
var n = (v) => v === null || v === void 0 || v === "" ? 0 : Number(v) || 0;
function makeHelpers(core2) {
  const { store } = core2;
  const F = {};
  F.treasury = () => String(core2.cfg("Tax.treasury", "gouvernement"));
  F.maxAmount = () => n(core2.cfg("Tax.maxAmount", 1e9)) || 1e9;
  F.donationCap = () => {
    const v = core2.cfg("Tax.donationCap", core2.cfg("DonationCap", 0.6));
    return Number.isFinite(Number(v)) ? Math.max(0, Math.min(1, Number(v))) : 0.6;
  };
  F.redressCfg = () => {
    const r = core2.cfg("Tax.redress", {}) || {};
    return {
      levels: r.levels ?? core2.cfg("PenaltyLevels", [0.1, 0.5, 1, 2]),
      recidivismLevel: n(r.recidivismLevel ?? core2.cfg("RecidivismLevel", 2)) || 2,
      recidivismWeeks: n(r.recidivismWeeks ?? core2.cfg("RecidivismWeeks", 6)) || 6,
      banWeeks: r.banWeeks ?? core2.cfg("BanWeeks", [0, 0, 3, 6]),
      gracePeriodUntil: r.gracePeriodUntil ?? core2.cfg("GracePeriodUntil", null)
    };
  };
  F.assocRoles = () => {
    const r = core2.cfg("Tax.associationRoles", core2.cfg("AssociationRoles", null));
    const list3 = Array.isArray(r) ? r : r && typeof r === "object" ? Object.values(r) : null;
    return list3 && list3.length ? list3.map(String) : ["Président", "Membre du bureau", "Trésorier", "Fondateur"];
  };
  F.docKinds = () => {
    const base = {
      reminder: "Rappel écrit",
      formal_notice: "Mise en demeure",
      notice: "Notification",
      letter: "Courrier",
      warrant: "Mandat",
      decision: "Décision",
      other: "Autre document"
    };
    const cfg = core2.cfg("Docs.kinds", {}) || {};
    for (const [k, v] of Object.entries(cfg)) if (k in base && typeof v === "string" && v) base[k] = v;
    return base;
  };
  F.allowedHosts = () => {
    const h = core2.cfg("Docs.allowedHosts", null);
    const list3 = Array.isArray(h) ? h : h && typeof h === "object" ? Object.values(h) : null;
    return list3 && list3.length ? list3.map((x) => String(x).toLowerCase()) : null;
  };
  F.defaultScale = () => {
    const c = core2.cfg("Tax", {}) || {};
    const brackets2 = Array.isArray(c.brackets) && c.brackets.length ? c.brackets.map((b) => ({ upto: b && b.upto !== void 0 && b.upto !== null ? Number(b.upto) : null, rate: n(b && b.rate) })) : DEFAULT_SCALE.brackets;
    const lf = c.lateFee || {};
    const mf = c.missingFine || {};
    return {
      day: Math.min(7, Math.max(1, n(c.day) || DEFAULT_SCALE.day)),
      mode: c.mode === "progressive" ? "progressive" : "flat",
      rate: c.rate !== void 0 && c.rate !== null ? Number(c.rate) : DEFAULT_SCALE.rate,
      brackets: brackets2,
      lateFee: c.lateFee === false ? null : {
        firstRate: n(lf.firstRate ?? DEFAULT_SCALE.lateFee.firstRate),
        dailyRate: n(lf.dailyRate ?? DEFAULT_SCALE.lateFee.dailyRate),
        maxRate: n(lf.maxRate ?? DEFAULT_SCALE.lateFee.maxRate)
      },
      missingFine: {
        enabled: mf.enabled !== false,
        perDay: n(mf.perDay ?? DEFAULT_SCALE.missingFine.perDay),
        maxDays: mf.maxDays ? n(mf.maxDays) : null,
        procedureAfter: n(mf.procedureAfter ?? 7) || 7
      }
    };
  };
  F.settings = async () => {
    const row = await store.findOne(T.settings, { k: "scale" });
    const s = { ...F.defaultScale(), ...row && row.v || {} };
    s.donationCap = F.donationCap();
    return s;
  };
  F.saveSetting = async (k, v) => store.upsertBy(T.settings, { k }, { v });
  F.getSetting = async (k) => {
    const r = await store.findOne(T.settings, { k });
    return r ? r.v : null;
  };
  const flag2 = (m, k) => !!(m && (Array.isArray(m) ? m.includes(k) : m[k]));
  F.isTaxable = (job) => {
    if (!job) return false;
    if (job === core2.cfg("Gov.job", "gouvernement") || job === F.treasury()) return false;
    for (const p of ["Business.exempt", "Business.ignored", "Tax.exempt", "IgnoredJobs"]) if (flag2(core2.cfg(p, null), job)) return false;
    return true;
  };
  F.companies = async () => {
    const jobs = await core2.jobs();
    const closed = /* @__PURE__ */ new Set();
    try {
      const rows = await store.query("SELECT job FROM orion_companies WHERE deleted = 0 AND status NOT IN ('active', '')");
      for (const r of rows) closed.add(r.job);
    } catch {
    }
    return [...jobs.values()].filter((j) => F.isTaxable(j.name) && !closed.has(j.name)).map((j) => ({ job: j.name, label: j.label || j.name })).sort((a, b) => a.label.localeCompare(b.label, "fr"));
  };
  F.jobLabel = async (job) => {
    const j = (await core2.jobs()).get(job);
    return j ? j.label || j.name : job;
  };
  F.peopleOf = async (job, test) => {
    const jobs = await core2.jobs();
    const out = [];
    for (const ch of await core2.game.listEmployees(job)) {
      const role = computeRole(ch, core2.config, (name) => jobs.get(name) || null);
      if (role && test(role)) out.push(role.identifier);
    }
    return out;
  };
  F.bossesOf = (job) => F.peopleOf(job, (r) => r.boss && r.boss.job === job);
  F.governors = () => F.peopleOf(core2.cfg("Governor.job", core2.cfg("Gov.job", "gouvernement")), (r) => r.governor);
  F.mccaWith = (perm) => F.peopleOf(core2.cfg("Gov.job", "gouvernement"), (r) => !r.governor && r.mcca && r.perms[perm]);
  F.notifyMany = async (ids, title, body, opts) => {
    for (const id2 of new Set(ids)) await core2.notify(id2, title, body, opts);
  };
  F.notifyBosses = async (job, title, body, opts = {}) => F.notifyMany(await F.bossesOf(job), title, body, opts);
  F.week = (t = core2.now()) => weekOf(t);
  F.weeks = (count, t = core2.now()) => Array.from({ length: count }, (_, i) => weekOf(t - i * 7 * DAY));
  return F;
}

// core/modules/fiscal/tax.js
var PC_WEB = ["pc", "web"];
var SHEET = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;
var fmt = (v) => `${new Intl.NumberFormat("fr-FR").format(Math.round(n(v)))} $`;
var pct = (r) => `${Math.round(n(r) * 1e4) / 100} %`;
var day = (t) => new Date(t).toLocaleDateString("fr-FR");
function registerTax(core2, F) {
  const { store } = core2;
  const api = {};
  const getDecl = (id2) => store.get(T.decl, id2);
  const findDecl = (job, week) => store.findOne(T.decl, { job, week }, { order: "created_at ASC" });
  const decorate = (d) => d ? { ...d, due: amountDue(d), label: weekLabel(d.week) } : d;
  api.decorate = decorate;
  api.info = async () => {
    const s = await F.settings();
    const now = core2.now();
    const today = isoDay(now);
    return {
      day: s.day,
      dayLabel: DAYS[s.day],
      mode: s.mode,
      rate: s.rate,
      brackets: s.brackets,
      lateFee: s.lateFee,
      missingFine: s.missingFine,
      donationCap: s.donationCap,
      week: F.week(now - 7 * DAY),
      currentWeek: F.week(now),
      today,
      open: today === s.day
    };
  };
  api.bookOf = async (job) => store.findOne(T.books, { job }, { order: "updated_at DESC" });
  api.donationBan = async (job) => {
    const t = n(await store.scalar(`SELECT MAX(ban_until) FROM ${T.settlements} WHERE job = ? AND deleted = 0`, [job]));
    return t > core2.now() ? t : null;
  };
  const recidivism = async (job) => {
    const c = F.redressCfg();
    const since = core2.now() - c.recidivismWeeks * 7 * DAY;
    return n(await store.scalar(
      `SELECT COUNT(*) FROM ${T.settlements} WHERE job = ? AND applied_level >= ? AND created_at >= ? AND deleted = 0`,
      [job, c.recidivismLevel, since]
    )) > 0;
  };
  const graceUntil = () => {
    const g = F.redressCfg().gracePeriodUntil;
    const t = g ? parseYmd(String(g)) : null;
    return t ? t - 12 * 36e5 : null;
  };
  const settlementsOf = (taxId) => store.find(T.settlements, { tax_id: taxId }, { order: "created_at DESC" });
  api.assocLinked = (assoc, identifiers) => {
    const set = new Set(identifiers);
    return (assoc.leaders || []).some((l) => l && set.has(l.identifier));
  };
  function readDeclaration(p) {
    const max = F.maxAmount();
    const a = {
      revenue: money(p.revenue, { max, label: "Chiffre d'affaires" }),
      charges: money(p.charges, { max, label: "Total des charges" }),
      nondeductible: money(p.nondeductible === "" || p.nondeductible === void 0 || p.nondeductible === null ? 0 : p.nondeductible, { max, label: "Charges non déductibles" })
    };
    if (a.nondeductible > a.charges) core2.fail("Les charges non déductibles ne peuvent pas dépasser le total des charges.");
    let donation = p.donation === "" || p.donation === void 0 || p.donation === null ? 0 : money(p.donation, { max, label: "Montant du don" });
    let assoc = p.assoc ? id(String(p.assoc), "Association") : null;
    if (donation > 0 && !assoc) core2.fail("Choisissez l'association bénéficiaire du don.");
    if (!assoc || donation === 0) {
      assoc = null;
      donation = 0;
    }
    return { ...a, donation, assoc };
  }
  core2.rpc("tax.boss.overview", { need: "boss" }, async (ctx) => {
    const { job, label } = ctx.role.boss;
    const info = await api.info();
    const history = (await store.find(T.decl, { job }, { order: "week DESC", limit: 40 })).map(decorate);
    const current = history.find((h) => h.week === info.week) || null;
    const lateWeeks = history.filter((h) => h.missing && (h.status === "declared" || h.status === "paid")).map((h) => ({ id: h.id, week: h.week, fine: n(h.surcharge), paid: h.status === "paid" })).reverse();
    const unpaid = history.filter((h) => h.status === "declared" && h.due > 0);
    const direction = [...await F.bossesOf(job), ctx.identifier];
    const ban = await api.donationBan(job);
    const associations = ban ? [] : (await store.find(T.assoc, { active: true }, { order: "name ASC" })).map((a) => ({ id: a.id, name: a.name, linked: api.assocLinked(a, direction) }));
    const book = await api.bookOf(job);
    const subsidies = await store.find(T.subsidies, { job }, { order: "created_at DESC", limit: 10 });
    return {
      company: label,
      job,
      taxable: F.isTaxable(job),
      ...info,
      current,
      history,
      lateWeeks,
      unpaid,
      dueTotal: unpaid.reduce((s, h) => s + h.due, 0),
      paying: history.filter((h) => h.status === "paying").length,
      book: book ? { url: book.url, login: book.login, password: book.password, set_name: book.set_name, set_at: book.set_at } : null,
      associations,
      donationBan: ban,
      subsidies: subsidies.map((s) => ({ id: s.id, number: s.number, amount: s.amount, weeks: s.weeks, paid_weeks: s.paid_weeks, status: s.status, total_paid: s.total_paid, next_week: s.next_week }))
    };
  });
  core2.rpc("tax.boss.declare", { need: "boss" }, async (ctx, p) => {
    const { job, label } = ctx.role.boss;
    if (!F.isTaxable(job)) core2.fail("Votre entreprise n'est pas soumise à l'impôt.");
    const a = readDeclaration(p);
    const info = await api.info();
    const week = p.week ? date(p.week, { label: "Semaine" }) : info.week;
    return withLock(`tax:${job}:${week}`, async () => {
      const row = await findDecl(job, week);
      let late = false;
      const reopened = !!(row && row.reopened && row.missing && (row.status === "declared" || row.status === "paid"));
      if (row && row.missing && (row.status === "declared" || row.status === "paid")) late = !reopened;
      else if (row && !reopened) core2.fail("Déclaration déjà envoyée pour cette semaine.");
      else if (week !== info.week || !info.open) core2.fail(`Les déclarations sont ouvertes uniquement le ${info.dayLabel}, pour la semaine écoulée.`);
      let assoc = null, linked = false;
      if (a.assoc) {
        assoc = await store.get(T.assoc, a.assoc);
        if (!assoc || !assoc.active) core2.fail("Association introuvable ou inactive.");
        const ban = await api.donationBan(job);
        if (ban) core2.fail(`Dons bloqués pour votre entreprise jusqu'au ${day(ban)} (sanction fiscale).`);
        linked = api.assocLinked(assoc, [...await F.bossesOf(job), ctx.identifier]);
      }
      const r = assessTax(a, info, { donationCap: info.donationCap, linked });
      const book = await api.bookOf(job);
      const now = core2.now();
      const fields = {
        job_label: label,
        revenue: a.revenue,
        charges: a.charges,
        nondeductible: a.nondeductible,
        deductible: r.deductible,
        before_donation: r.before,
        donation: a.donation,
        donation_kept: r.kept,
        assoc_id: assoc ? assoc.id : null,
        assoc_name: assoc ? assoc.name : null,
        assoc_linked: linked,
        taxable: r.taxable,
        tax: r.tax,
        mode: r.mode,
        rate: r.rate,
        brackets: info.brackets,
        declared_by: ctx.identifier,
        declared_name: ctx.role.name,
        declared_at: now,
        sheet_url: book ? book.url : null
      };
      let decl;
      if (reopened) {
        decl = await store.update(T.decl, row.id, {
          ...fields,
          late: false,
          missing: false,
          reopened: false,
          base_paid: false,
          surcharge: 0,
          surcharge_frozen: true,
          status: "declared",
          paid_at: null
        }, { status: row.status, missing: true });
        if (!decl) core2.fail("Déclaration déjà envoyée pour cette semaine.");
      } else if (late) {
        const finePaid = row.status === "paid";
        decl = await store.update(T.decl, row.id, {
          ...fields,
          late: true,
          missing: false,
          base_paid: false,
          surcharge_frozen: true,
          status: "declared",
          paid_at: null,
          redress_paid: finePaid ? n(row.redress_paid) + n(row.surcharge) : n(row.redress_paid),
          surcharge: finePaid ? 0 : n(row.surcharge)
        }, { status: row.status, missing: true });
        if (!decl) core2.fail("Déclaration déjà envoyée pour cette semaine.");
      } else {
        decl = await store.insert(T.decl, { job, week, ...fields, status: "declared" });
      }
      if (linked) {
        await core2.audit(ctx, "tax_donation_refused", {
          target: label,
          refType: "tax_declaration",
          refId: decl.id,
          details: `${weekLabel(week)} : don de ${fmt(a.donation)} à « ${assoc.name} » non déductible (association liée à la direction)`
        });
      }
      await core2.audit(ctx, "tax_declare", {
        target: label,
        refType: "tax_declaration",
        refId: decl.id,
        details: `${late ? "Déclaration TARDIVE — " : ""}${weekLabel(week)} : CA ${fmt(a.revenue)}, charges ${fmt(a.charges)} (dont ${fmt(a.nondeductible)} non déductibles), bénéfice avant don ${fmt(r.before)}, don retenu ${fmt(r.kept)}${assoc ? ` à ${assoc.name}` : ""}, bénéfice imposable ${fmt(r.taxable)}, impôt ${fmt(r.tax)} (${r.mode === "flat" ? "taux unique" : "taux effectif"} ${pct(r.rate)})`
      });
      await core2.emit("tax.declared", { declaration: decl });
      return decorate(decl);
    });
  });
  api.requestPayment = async (ctx, id2, { job = null } = {}) => withLock(`taxpay:${id2}`, async () => {
    const d = await getDecl(id2);
    if (!d || job && d.job !== job) core2.fail("Cette déclaration ne concerne pas votre entreprise.");
    if (d.status === "paying") core2.fail("Paiement déjà en cours : il sera exécuté en jeu dans quelques instants.");
    if (d.status !== "declared") core2.fail(d.status === "paid" ? "Impôt déjà payé." : "Rien à payer sur cette semaine.");
    const amount = amountDue(d);
    const payBase = !d.base_paid;
    const now = core2.now();
    if (amount <= 0) {
      const done = await store.update(T.decl, d.id, { status: "paid", paid_at: now, paid_by: ctx.identifier, paid_name: ctx.role.name, pay_error: null }, { status: "declared" });
      if (!done) core2.fail("Paiement déjà en cours.");
      await core2.audit(ctx, "tax_pay", { target: d.job_label, refType: "tax_declaration", refId: d.id, details: `${weekLabel(d.week)} : rien à payer, semaine soldée` });
      await core2.emit("tax.paid", { declaration: done });
      return { status: "paid", amount: 0 };
    }
    const attempt = n(d.pay_attempts) + 1;
    const claimed = await store.update(T.decl, d.id, {
      status: "paying",
      pay_amount: amount,
      pay_redress: n(d.redress_due),
      pay_base: payBase,
      pay_attempts: attempt,
      pay_error: null,
      paid_by: ctx.identifier,
      paid_name: ctx.role.name
    }, { status: "declared" });
    if (!claimed) core2.fail("Paiement déjà en cours.");
    const parts = [
      payBase ? `impôt ${fmt(n(d.tax))}` : null,
      payBase && n(d.surcharge) ? `majoration ${fmt(d.surcharge)}` : null,
      n(d.redress_due) ? `redressement ${fmt(d.redress_due)}` : null
    ].filter(Boolean).join(", ");
    const action = await core2.actions.enqueue("money.transfer", {
      from: { type: "business", id: d.job },
      to: { type: "business", id: F.treasury() },
      amount,
      reason: `Impôt ${weekLabel(d.week)} — ${d.job_label}`
    }, { dedupe: `tax:${d.id}:${attempt}`, refType: "tax_declaration", refId: d.id });
    await store.update(T.decl, d.id, { pay_action_id: action.id });
    await core2.audit(ctx, "tax_pay_request", {
      target: d.job_label,
      refType: "tax_declaration",
      refId: d.id,
      details: `${weekLabel(d.week)} : paiement de ${fmt(amount)} demandé (${parts})`
    });
    return { status: "paying", amount };
  });
  core2.rpc("tax.boss.pay", { need: "boss" }, async (ctx, p) => api.requestPayment(ctx, id(p.id, "Déclaration"), { job: ctx.role.boss.job }));
  core2.actions.onDone("money.transfer", async (a) => {
    if (a.ref_type !== "tax_declaration") return;
    await withLock(`taxpay:${a.ref_id}`, async () => {
      const d = await getDecl(a.ref_id);
      if (!d) return;
      if (d.status !== "paying" || a.dedupe !== `tax:${d.id}:${d.pay_attempts}`) {
        await core2.audit(core2.SYSTEM, "tax_pay_orphan", {
          target: d.job_label,
          refType: "tax_declaration",
          refId: d.id,
          details: `Virement de ${fmt(a.payload && a.payload.amount)} exécuté alors que la déclaration n'attendait plus ce paiement (statut ${d.status}) : à régulariser.`
        });
        return;
      }
      const done = await store.update(T.decl, d.id, {
        status: "paid",
        paid_at: core2.now(),
        paid_total: n(d.paid_total) + n(d.pay_amount),
        pay_error: null,
        redress_paid: n(d.redress_paid) + n(d.pay_redress),
        redress_due: Math.max(0, n(d.redress_due) - n(d.pay_redress)),
        plan_paid: d.pay_base ? 0 : n(d.plan_paid)
      }, { status: "paying" });
      if (!done) return;
      await core2.audit(core2.SYSTEM, "tax_paid", {
        target: d.job_label,
        refType: "tax_declaration",
        refId: d.id,
        details: `${weekLabel(d.week)} : ${fmt(d.pay_amount)} versés à la trésorerie (payé par ${d.paid_name || "—"})`
      });
      if (d.paid_by) await core2.notify(d.paid_by, "Impôt payé", `${d.job_label} — ${weekLabel(d.week)} : ${fmt(d.pay_amount)} versés à la trésorerie.`, { link: "app:business.tax" });
      await core2.emit("tax.paid", { declaration: done });
    });
  });
  core2.actions.onFailed("money.transfer", async (a, error) => {
    if (a.ref_type !== "tax_declaration") return;
    await withLock(`taxpay:${a.ref_id}`, async () => {
      const d = await getDecl(a.ref_id);
      if (!d || d.status !== "paying" || a.dedupe !== `tax:${d.id}:${d.pay_attempts}`) return;
      const msg = String(error || "paiement refusé").slice(0, 250);
      await store.update(T.decl, d.id, { status: "declared", pay_error: msg }, { status: "paying" });
      await core2.audit(core2.SYSTEM, "tax_pay_failed", { target: d.job_label, refType: "tax_declaration", refId: d.id, details: `${weekLabel(d.week)} : ${msg}` });
      if (d.paid_by) await core2.notify(d.paid_by, "Paiement de l'impôt refusé", `${d.job_label} — ${weekLabel(d.week)} : ${msg}. Approvisionnez le compte société puis réessayez.`, { link: "app:business.tax", sms: true });
    });
  });
  core2.rpc("tax.boss.setBook", { need: "boss" }, async (ctx, p) => {
    const { job, label } = ctx.role.boss;
    const raw = str(p.url, 300);
    if (!raw) {
      const cur = await api.bookOf(job);
      if (cur) await store.remove(T.books, cur.id);
      await core2.audit(ctx, "tax_book", { target: label, details: "Lien de comptabilité retiré" });
      return { ok: true, book: null };
    }
    const u = url(raw, { label: "Lien de comptabilité" });
    let login = str(p.login, 100), password = str(p.password, 100);
    if (SHEET.test(u)) {
      login = null;
      password = null;
    } else if (!login || !password) core2.fail("Pour un site de comptabilité, indiquez aussi l'identifiant et le mot de passe de connexion.");
    const book = await store.upsertBy(T.books, { job }, { url: u, login, password, set_by: ctx.identifier, set_name: ctx.role.name, set_at: core2.now() });
    await core2.audit(ctx, "tax_book", { target: label, details: u + (login ? " (identifiants fournis)" : "") });
    return { ok: true, book: { url: book.url, login: book.login, password: book.password, set_name: book.set_name, set_at: book.set_at } };
  });
  core2.rpc("tax.declaration", { need: ["boss", "mcca.tax", "mcca.view"] }, async (ctx, p) => {
    const d = await getDecl(id(p.id, "Déclaration"));
    const staff = core2.has(ctx.role, ["mcca.tax", "mcca.view"]);
    if (!d || !staff && d.job !== (ctx.role.boss && ctx.role.boss.job)) core2.fail("Déclaration introuvable.");
    const settlements = (await settlementsOf(d.id)).map((s) => staff ? s : {
      id: s.id,
      created_at: s.created_at,
      original_tax: s.original_tax,
      corrected_tax: s.corrected_tax,
      evaded: s.evaded,
      level: s.level,
      penalty: s.penalty,
      doubled: s.doubled,
      ban_until: s.ban_until,
      reason: s.reason
    });
    return { declaration: decorate(d), settlements };
  });
  core2.rpc("tax.admin.week", { need: "mcca.tax", devices: PC_WEB }, async (ctx, p) => {
    const info = await api.info();
    const weeks = F.weeks(12);
    const selected = p.week ? date(p.week, { label: "Semaine" }) : info.week;
    const rows = (await store.find(T.decl, { week: selected }, { order: "created_at ASC" })).map(decorate);
    const byJob = /* @__PURE__ */ new Map();
    for (const r of rows) if (!byJob.has(r.job)) byJob.set(r.job, r);
    const books = new Map((await store.find(T.books, {})).map((b) => [b.job, b]));
    const companies = await F.companies();
    const seen = new Set(companies.map((c) => c.job));
    for (const r of rows) if (!seen.has(r.job)) {
      companies.push({ job: r.job, label: r.job_label || r.job });
      seen.add(r.job);
    }
    const list3 = companies.map((c) => ({ job: c.job, label: c.label, decl: byJob.get(c.job) || null, book: books.has(c.job) }));
    const sumOf = (f) => list3.reduce((s, x) => s + (x.decl ? f(x.decl) : 0), 0);
    const real = list3.filter((x) => x.decl && !x.decl.missing && x.decl.status !== "reset");
    return {
      ...info,
      weeks,
      selected,
      deadline: weekDeadline(selected, info.day),
      list: list3,
      stats: {
        companies: list3.length,
        declared: real.length,
        missing: list3.filter((x) => !x.decl || x.decl.missing).length,
        paid: list3.filter((x) => x.decl && x.decl.status === "paid").length,
        revenue: sumOf((d) => d.missing ? 0 : n(d.revenue)),
        tax: sumOf((d) => n(d.tax)),
        surcharge: sumOf((d) => n(d.surcharge)),
        due: sumOf((d) => d.status === "declared" ? d.due : 0),
        collected: sumOf((d) => n(d.paid_total))
      },
      can: { admin: core2.has(ctx.role, "mcca.taxAdmin"), waive: core2.has(ctx.role, "mcca.taxWaive"), redress: core2.has(ctx.role, "mcca.redress") }
    };
  });
  core2.rpc("tax.admin.company", { need: ["mcca.tax", "mcca.view"], devices: PC_WEB }, async (ctx, p) => {
    const job = str(p.job, 60, { required: true, label: "Entreprise" });
    const history = (await store.find(T.decl, { job }, { order: "week DESC", limit: 52 })).map(decorate);
    const settlements = await store.find(T.settlements, { job }, { order: "created_at DESC", limit: 50 });
    const book = core2.has(ctx.role, "mcca.tax") ? await api.bookOf(job) : null;
    const subsidies = await store.find(T.subsidies, { job }, { order: "created_at DESC", limit: 20 });
    return {
      job,
      label: history[0] ? history[0].job_label : await F.jobLabel(job),
      history,
      settlements,
      book,
      subsidies,
      donationBan: await api.donationBan(job),
      recidive: await recidivism(job),
      totals: {
        tax: history.reduce((s, d) => s + n(d.tax), 0),
        paid: history.reduce((s, d) => s + n(d.paid_total), 0),
        due: history.reduce((s, d) => s + (d.status === "declared" ? d.due : 0), 0),
        missing: history.filter((d) => d.missing).length
      }
    };
  });
  core2.rpc("tax.admin.books", { need: "mcca.tax", devices: PC_WEB }, async () => {
    const books = new Map((await store.find(T.books, {})).map((b) => [b.job, b]));
    const list3 = (await F.companies()).map((c) => ({ ...c, book: books.get(c.job) || null }));
    return { list: list3, total: list3.length, deposited: list3.filter((x) => x.book).length };
  });
  core2.rpc("tax.admin.waive", { need: "mcca.taxWaive", devices: PC_WEB }, async (ctx, p) => {
    const id2 = id(p.id, "Déclaration");
    const reason = str(p.reason, 500, { label: "Justification", multiline: true });
    if (reason.length < 10) core2.fail("Justification obligatoire (10 caractères minimum).");
    return withLock(`taxpay:${id2}`, async () => {
      const d = await getDecl(id2);
      if (!d) core2.fail("Déclaration introuvable.");
      if (d.status !== "declared") core2.fail(d.status === "paid" ? "Impôt déjà payé." : d.status === "paying" ? "Paiement en cours, réessayez." : "Aucune majoration à retirer.");
      if (d.base_paid) core2.fail("Impôt déjà payé.");
      if (n(d.surcharge) <= 0) core2.fail("Aucune majoration à retirer.");
      const done = await store.update(T.decl, d.id, {
        surcharge_waived: n(d.surcharge_waived) + n(d.surcharge),
        surcharge: 0,
        procedure_flag: false,
        surcharge_frozen: true,
        waived_by: ctx.identifier,
        waived_name: ctx.role.name,
        waived_at: core2.now(),
        waive_reason: reason
      }, { status: "declared", surcharge: d.surcharge });
      if (!done) core2.fail("La majoration vient de changer, réessayez.");
      await core2.audit(ctx, "tax_waive", {
        target: d.job_label,
        refType: "tax_declaration",
        refId: d.id,
        details: `${weekLabel(d.week)} : ${d.missing ? "amende" : "majoration"} de ${fmt(d.surcharge)} retirée. Justification : ${reason}`
      });
      await F.notifyBosses(d.job, d.missing ? "Amende retirée" : "Majoration retirée", `${weekLabel(d.week)} : ${fmt(d.surcharge)} retirés par le M.C.C.A.`, { link: "app:business.tax" });
      return { ok: true, amount: n(d.surcharge), declaration: decorate(done) };
    });
  });
  core2.rpc("tax.admin.reset", { need: "mcca.taxWaive", devices: PC_WEB }, async (ctx, p) => {
    const job = str(p.job, 60, { required: true, label: "Entreprise" });
    const all = bool(p.all);
    const reason = str(p.reason, 500, { label: "Justification", multiline: true });
    if (reason.length < 10) core2.fail("Justification obligatoire (10 caractères minimum).");
    if (!F.isTaxable(job)) core2.fail("Entreprise introuvable.");
    const label = await F.jobLabel(job);
    const info = await api.info();
    const now = core2.now();
    let weeks;
    if (all) weeks = F.weeks(6).filter((w) => weekDeadline(w, info.day) < now);
    else {
      const w = date(p.week, { required: true, label: "Semaine" });
      if (w > F.week(now)) core2.fail("Semaine invalide.");
      weeks = [w];
    }
    const agent = { waived_by: ctx.identifier, waived_name: ctx.role.name, waived_at: now, waive_reason: reason };
    const zero = { revenue: 0, charges: 0, nondeductible: 0, deductible: 0, before_donation: 0, donation: 0, donation_kept: 0, taxable: 0, tax: 0 };
    let count = 0, paying = 0;
    for (const w of weeks) {
      await withLock(`tax:${job}:${w}`, async () => {
        const row = await findDecl(job, w);
        if (!row) {
          await store.insert(T.decl, {
            job,
            job_label: label,
            week: w,
            ...zero,
            status: "reset",
            surcharge_frozen: true,
            declared_by: ctx.identifier,
            declared_name: ctx.role.name,
            declared_at: now,
            paid_at: now,
            paid_by: ctx.identifier,
            paid_name: ctx.role.name,
            ...agent
          });
          count++;
          return;
        }
        if (row.status === "paying") {
          paying++;
          return;
        }
        const eligible = n(row.redress_due) === 0 && (row.missing || row.status === "declared") && (!all || row.missing);
        if (!eligible) return;
        await withLock(`taxpay:${row.id}`, async () => {
          const done = await store.update(T.decl, row.id, {
            ...zero,
            surcharge_waived: n(row.surcharge_waived) + n(row.surcharge),
            surcharge: 0,
            redress_due: 0,
            procedure_flag: false,
            surcharge_frozen: true,
            base_paid: false,
            missing: false,
            status: "reset",
            paid_at: now,
            paid_by: ctx.identifier,
            paid_name: ctx.role.name,
            ...agent
          }, { status: row.status });
          if (done) count++;
        });
      });
    }
    if (!count) core2.fail(paying ? "Un paiement est en cours sur cette semaine : attendez son exécution en jeu." : "Rien à remettre à zéro (impôt déjà payé, redressement en cours ou aucune semaine échue).");
    await core2.audit(ctx, "tax_reset", { target: label, details: `${count} semaine(s) remise(s) à zéro (${all ? "toutes les semaines échues" : weekLabel(weeks[0])}). Justification : ${reason}` });
    return { ok: true, count };
  });
  core2.rpc("tax.admin.fine", { need: "mcca.taxWaive", devices: PC_WEB }, async (ctx, p) => {
    const job = str(p.job, 60, { required: true, label: "Entreprise" });
    const week = date(p.week, { required: true, label: "Semaine" });
    const amount = int(p.amount, { min: 1, max: F.maxAmount(), label: "Montant" });
    const reason = str(p.reason, 500, { label: "Motif", multiline: true });
    if (reason.length < 10) core2.fail("Motif obligatoire (10 caractères minimum).");
    if (!F.isTaxable(job)) core2.fail("Entreprise introuvable.");
    const label = await F.jobLabel(job);
    const now = core2.now();
    const decl = await withLock(`tax:${job}:${week}`, async () => {
      const row = await findDecl(job, week);
      if (!row) {
        return store.insert(T.decl, {
          job,
          job_label: label,
          week,
          status: "declared",
          missing: true,
          surcharge: amount,
          surcharge_frozen: true,
          declared_by: "system",
          declared_name: "Amende M.C.C.A",
          declared_at: now,
          last_surcharge_at: now
        });
      }
      return withLock(`taxpay:${row.id}`, async () => {
        const d = await getDecl(row.id);
        if (d.status === "paying") core2.fail("Paiement en cours sur cette semaine : réessayez dans un instant.");
        let upd;
        if (d.status === "declared" && !d.base_paid) upd = { surcharge: n(d.surcharge) + amount, surcharge_frozen: true, last_surcharge_at: now };
        else upd = { redress_due: n(d.redress_due) + amount, status: "declared", base_paid: d.status === "declared" ? d.base_paid : true, surcharge_frozen: true };
        const done = await store.update(T.decl, d.id, upd, { status: d.status });
        if (!done) core2.fail("La déclaration vient de changer, réessayez.");
        return done;
      });
    });
    await core2.audit(ctx, "tax_fine", { target: label, refType: "tax_declaration", refId: decl.id, details: `${weekLabel(week)} : amende de ${fmt(amount)}. Motif : ${reason}` });
    await F.notifyBosses(job, "Amende fiscale", `${weekLabel(week)} : amende de ${fmt(amount)} infligée par le M.C.C.A. Motif : ${reason}. Réglez-la depuis l'espace Impôts.`, { link: "app:business.tax", sms: true });
    return { ok: true, declaration: decorate(decl) };
  });
  core2.rpc("tax.admin.reopen", { need: "mcca.taxWaive", devices: PC_WEB }, async (ctx, p) => {
    const id2 = id(p.id, "Déclaration");
    const refund = p.refund === void 0 ? true : bool(p.refund);
    const reason = str(p.reason, 500, { label: "Justification", multiline: true });
    if (reason.length < 10) core2.fail("Justification obligatoire (10 caractères minimum).");
    const first = await getDecl(id2);
    if (!first) core2.fail("Déclaration introuvable.");
    return withLock(`tax:${first.job}:${first.week}`, () => withLock(`taxpay:${id2}`, async () => {
      const d = await getDecl(id2);
      if (d.status === "paying") core2.fail("Paiement en cours : attendez son exécution en jeu.");
      if (d.reopened) core2.fail("Cette semaine est déjà rouverte : en attente de la nouvelle déclaration.");
      const paid = refund ? n(d.paid_total) : 0;
      const zero = { revenue: 0, charges: 0, nondeductible: 0, deductible: 0, before_donation: 0, donation: 0, donation_kept: 0, taxable: 0, tax: 0 };
      const done = await store.update(T.decl, d.id, {
        ...zero,
        surcharge: 0,
        redress_due: 0,
        redress_paid: 0,
        plan_paid: 0,
        paid_total: refund ? 0 : n(d.paid_total),
        base_paid: false,
        procedure_flag: false,
        surcharge_frozen: true,
        missing: true,
        reopened: true,
        late: false,
        status: "declared",
        paid_at: null,
        pay_error: null,
        declared_by: "system",
        declared_name: "Rouverte par le M.C.C.A",
        assoc_id: null,
        assoc_name: null,
        assoc_linked: false,
        waived_by: ctx.identifier,
        waived_name: ctx.role.name,
        waived_at: core2.now(),
        waive_reason: reason
      }, { status: d.status });
      if (!done) core2.fail("La déclaration vient de changer, réessayez.");
      if (paid > 0) {
        await core2.actions.enqueue("money.transfer", {
          from: { type: "business", id: F.treasury() },
          to: { type: "business", id: d.job },
          amount: paid,
          reason: `Remboursement impôt ${weekLabel(d.week)} — ${d.job_label}`
        }, { dedupe: `taxrefund:${d.id}:${core2.now()}`, refType: "tax_refund", refId: d.id });
      }
      await core2.audit(ctx, "tax_reopen", {
        target: d.job_label,
        refType: "tax_declaration",
        refId: d.id,
        details: `${weekLabel(d.week)} annulée (impôt ${fmt(d.tax)}, majoration/amende ${fmt(d.surcharge)}, redressement ${fmt(d.redress_due)})${paid ? `, ${fmt(paid)} remboursés` : ""} ; nouvelle déclaration possible. Justification : ${reason}`
      });
      await F.notifyBosses(d.job, "Déclaration annulée", `${weekLabel(d.week)} : votre déclaration a été annulée par le M.C.C.A${paid ? ` et ${fmt(paid)} vous sont remboursés` : ""}. Vous pouvez la refaire depuis l'espace Impôts.`, { link: "app:business.tax", sms: true });
      return { ok: true, refunded: paid, declaration: decorate(done) };
    }));
  });
  core2.actions.onFailed("money.transfer", async (a, error) => {
    if (a.ref_type !== "tax_refund") return;
    const d = await getDecl(a.ref_id);
    await core2.audit(core2.SYSTEM, "tax_refund_failed", {
      target: d ? d.job_label : a.ref_id,
      refType: "tax_declaration",
      refId: a.ref_id,
      details: `Remboursement de ${fmt(a.payload && a.payload.amount)} refusé : ${String(error || "").slice(0, 200)} (trésorerie insuffisante ?) — à régulariser.`
    });
  });
  const declarationTerms = async (d) => {
    const brackets2 = Array.isArray(d.brackets) && d.brackets.length ? d.brackets : (await F.settings()).brackets;
    return d.mode === "flat" ? { mode: "flat", rate: n(d.rate), brackets: brackets2 } : { mode: "progressive", brackets: brackets2 };
  };
  const levelsMap = () => {
    const c = F.redressCfg();
    const out = {};
    for (let l = 1; l <= 4; l++) out[l] = { rate: n(levelValue(c.levels, l)), banWeeks: n(levelValue(c.banWeeks, l)) };
    return out;
  };
  core2.rpc("tax.admin.redressInfo", { need: "mcca.redress", devices: PC_WEB }, async (ctx, p) => {
    const d = await getDecl(id(p.id, "Déclaration"));
    if (!d) core2.fail("Déclaration introuvable.");
    const settlements = await settlementsOf(d.id);
    const grace = graceUntil();
    return {
      declaration: decorate(d),
      settlements,
      terms: await declarationTerms(d),
      levels: levelsMap(),
      associations: await (async () => {
        const direction = [d.declared_by, ...await F.bossesOf(d.job)];
        return (await store.find(T.assoc, {}, { order: "name ASC" })).map((a) => ({ id: a.id, name: a.name, active: a.active, linked: api.assocLinked(a, direction) }));
      })(),
      grace: grace !== null && n(d.declared_at) < grace,
      recidive: await recidivism(d.job),
      baseTax: settlements.length ? n(settlements[0].corrected_tax) : n(d.tax),
      donationCap: F.donationCap()
    };
  });
  core2.rpc("tax.admin.redress", { need: "mcca.redress", devices: PC_WEB }, async (ctx, p) => {
    const id2 = id(p.id, "Déclaration");
    const a = readDeclaration(p);
    const level = int(p.level, { min: 1, max: 4, label: "Niveau de sanction" });
    const reason = str(p.reason, 500, { label: "Motif", multiline: true });
    if (reason.length < 10) core2.fail("Motif obligatoire (10 caractères minimum).");
    const levels = F.redressCfg().levels;
    if (!Number.isFinite(Number(levelValue(levels, level)))) core2.fail("Niveau de sanction invalide.");
    return withLock(`taxpay:${id2}`, async () => {
      const d = await getDecl(id2);
      if (!d) core2.fail("Déclaration introuvable.");
      if (d.status === "paying") core2.fail("Paiement en cours, réessayez.");
      if (d.missing) core2.fail("Semaine non déclarée : le redressement porte sur une déclaration envoyée.");
      if (d.status !== "declared" && d.status !== "paid") core2.fail("Cette ligne ne peut pas être redressée.");
      let assoc = null;
      if (a.assoc) {
        assoc = await store.get(T.assoc, a.assoc);
        if (!assoc) core2.fail("Association introuvable.");
      }
      const linked = assoc ? api.assocLinked(assoc, [d.declared_by, ...await F.bossesOf(d.job)]) : false;
      const r = assessTax(a, await declarationTerms(d), { donationCap: F.donationCap(), linked });
      const settlements = await settlementsOf(d.id);
      const base = settlements.length ? n(settlements[0].corrected_tax) : n(d.tax);
      const evaded = r.tax - base;
      if (evaded <= 0) core2.fail(`Aucun impôt éludé : impôt recalculé ${fmt(r.tax)} pour ${fmt(base)} déjà établi.`);
      const grace = graceUntil();
      const inGrace = grace !== null && n(d.declared_at) < grace;
      const doubled = await recidivism(d.job);
      const { rate, penalty } = redressPenalty({ evaded, level, levels, grace: inGrace, recidive: doubled });
      const banWeeks = n(levelValue(F.redressCfg().banWeeks, level));
      const banUntil = banWeeks > 0 ? core2.now() + banWeeks * 7 * DAY : null;
      const total = evaded + penalty;
      const wasPaid = d.status === "paid";
      const done = await store.update(T.decl, d.id, {
        redress_due: n(d.redress_due) + total,
        status: "declared",
        base_paid: wasPaid ? true : d.base_paid,
        surcharge_frozen: wasPaid ? true : d.surcharge_frozen
      }, { status: d.status });
      if (!done) core2.fail("Cette ligne ne peut pas être redressée.");
      const s = await store.insert(T.settlements, {
        tax_id: d.id,
        job: d.job,
        job_label: d.job_label,
        week: d.week,
        agent_identifier: ctx.identifier,
        agent_name: ctx.role.name,
        original: { revenue: d.revenue, charges: d.charges, nondeductible: d.nondeductible, donation: d.donation, assoc: d.assoc_name, tax: base },
        corrected: {
          revenue: a.revenue,
          charges: a.charges,
          nondeductible: a.nondeductible,
          donation: a.donation,
          assoc: assoc ? assoc.name : null,
          deductible: r.deductible,
          before: r.before,
          kept: r.kept,
          taxable: r.taxable,
          tax: r.tax,
          mode: r.mode,
          rate: r.rate
        },
        original_tax: base,
        corrected_tax: r.tax,
        evaded,
        level,
        applied_level: level,
        penalty_rate: rate,
        penalty,
        doubled,
        grace: inGrace,
        ban_until: banUntil,
        reason
      });
      await core2.audit(ctx, "tax_redress", {
        target: d.job_label,
        refType: "tax_declaration",
        refId: d.id,
        details: `${weekLabel(d.week)} : impôt ${fmt(base)} -> ${fmt(r.tax)}, éludé ${fmt(evaded)}, niveau ${level} (${pct(rate)})${doubled ? ", récidive (amende doublée)" : ""}, amende ${fmt(penalty)}, total à payer ${fmt(total)}${banUntil ? `, dons bloqués jusqu'au ${day(banUntil)}` : ""}. Motif : ${reason}`
      });
      if (core2.bizdocs) {
        await core2.bizdocs.send({
          job: d.job,
          kind: "decision",
          title: `Avis de redressement fiscal — ${weekLabel(d.week)}`,
          refType: "tax_settlement",
          refId: s.id,
          body: [
            `Après contrôle de votre déclaration (${weekLabel(d.week)}), l'impôt est rectifié de ${fmt(base)} à ${fmt(r.tax)}.`,
            `Impôt éludé : ${fmt(evaded)}. Amende (niveau ${level}, ${pct(rate)}${doubled ? ", doublée pour récidive" : ""}) : ${fmt(penalty)}.`,
            `Total à payer depuis l'espace Impôts : ${fmt(total)}.`,
            banUntil ? `Dons aux associations bloqués jusqu'au ${day(banUntil)}.` : "",
            `Motif : ${reason}`
          ].filter(Boolean).join("\n")
        }, ctx);
      }
      return { ok: true, id: s.id, evaded, penalty, total, doubled, banUntil, declaration: decorate(done) };
    });
  });
  const autoFines = () => core2.cfg("Tax.autoFines", false) === true;
  api.sweepLateFees = async () => {
    if (!autoFines()) return 0;
    const s = await F.settings();
    const fee = s.lateFee;
    if (!fee) return 0;
    const now = core2.now();
    const rows = await store.find(T.decl, { status: "declared", surcharge_frozen: false, missing: false });
    let changed = 0;
    for (const d of rows) {
      const daysLate = calendarDays(n(d.declared_at) || now, now);
      if (daysLate < 1) continue;
      const rate = lateFeeRate(daysLate, fee);
      const surcharge = lateSurcharge(d.tax, daysLate, fee);
      let cur = d;
      if (surcharge !== n(d.surcharge)) {
        cur = await store.update(T.decl, d.id, { surcharge, last_surcharge_at: now }, { status: "declared", surcharge_frozen: false });
        if (!cur) continue;
        changed++;
      }
      if (rate >= n(fee.maxRate) && !d.procedure_flag) {
        const up = await store.update(T.decl, d.id, { procedure_flag: true }, { procedure_flag: false });
        if (up) {
          await core2.audit(core2.SYSTEM, "tax_procedure", {
            target: d.job_label,
            refType: "tax_declaration",
            refId: d.id,
            details: `${weekLabel(d.week)} : majoration plafonnée à ${rate} % (${fmt(surcharge)}), impôt de ${fmt(d.tax)} toujours impayé`
          });
          await F.notifyBosses(d.job, "Impôt impayé : procédure engagée", `${weekLabel(d.week)} : majoration plafonnée (${fmt(surcharge)}). Réglez sans délai depuis l'espace Impôts.`, { link: "app:business.tax", sms: true });
          await core2.emit("tax.procedure", { declaration: up, kind: "late" });
        }
      }
    }
    return changed;
  };
  const lastDeadline = (now, d) => {
    for (let i = 0; i < 3; i++) {
      const dl = weekDeadline(F.week(now - i * 7 * DAY), d);
      if (dl <= now) return dl - 1;
    }
    return now;
  };
  api.sweepMissing = async () => {
    if (!autoFines()) return 0;
    const s = await F.settings();
    const cfg = s.missingFine;
    if (!cfg || cfg.enabled === false) return 0;
    const now = core2.now();
    let since = n(await F.getSetting("missing_since"));
    if (!since) {
      const any = n(await store.scalar(`SELECT COUNT(*) FROM ${T.decl} WHERE missing = 0 AND deleted = 0`));
      since = any > 0 ? lastDeadline(now, s.day) : now;
      await F.saveSetting("missing_since", since);
    }
    const companies = await F.companies();
    let created = 0;
    for (let i = 0; i < 6; i++) {
      const week = F.week(now - i * 7 * DAY);
      const deadline = weekDeadline(week, s.day);
      const daysLate = calendarDays(deadline, now);
      if (daysLate < 1 || deadline <= since) continue;
      const fine = missingFineAmount(daysLate, cfg);
      const byJob = /* @__PURE__ */ new Map();
      for (const r of await store.find(T.decl, { week }, { order: "created_at ASC" })) if (!byJob.has(r.job)) byJob.set(r.job, r);
      for (const c of companies) {
        const row = byJob.get(c.job);
        if (!row) {
          const ins = await withLock(`tax:${c.job}:${week}`, async () => {
            if (await findDecl(c.job, week)) return null;
            return store.insert(T.decl, {
              job: c.job,
              job_label: c.label,
              week,
              status: "declared",
              missing: true,
              surcharge: fine,
              declared_by: "system",
              declared_name: "Défaut de déclaration",
              declared_at: deadline,
              last_surcharge_at: now
            });
          });
          if (ins) {
            created++;
            await core2.audit(core2.SYSTEM, "tax_missing", {
              target: c.label,
              refType: "tax_declaration",
              refId: ins.id,
              details: `${weekLabel(week)} : aucune déclaration, amende de ${fmt(fine)} (${fmt(cfg.perDay)} par jour de retard)`
            });
            await F.notifyBosses(c.job, "Impôts non déclarés", `${weekLabel(week)} : une amende de ${fmt(cfg.perDay)} court chaque jour de retard. Déclarez depuis l'espace Impôts.`, { link: "app:business.tax", sms: true });
          }
        } else if (row.missing && row.status === "declared" && !row.surcharge_frozen) {
          if (fine !== n(row.surcharge)) await store.update(T.decl, row.id, { surcharge: fine, last_surcharge_at: now }, { status: "declared", surcharge_frozen: false });
          if (daysLate >= (n(cfg.procedureAfter) || 7) && !row.procedure_flag) {
            const up = await store.update(T.decl, row.id, { procedure_flag: true }, { procedure_flag: false });
            if (up) {
              await core2.audit(core2.SYSTEM, "tax_procedure", {
                target: row.job_label,
                refType: "tax_declaration",
                refId: row.id,
                details: `${weekLabel(week)} : non déclaré depuis ${daysLate} jours, amende de ${fmt(fine)}, procédure engagée`
              });
              await core2.emit("tax.procedure", { declaration: up, kind: "missing" });
            }
          }
        }
      }
    }
    return created;
  };
  core2.every("tax-late-fees", 6e4, api.sweepLateFees, "fivem");
  core2.every("tax-missing", 6e4, api.sweepMissing, "fivem");
  core2.mirror.register("tax_summary", async (refId) => {
    const d = await getDecl(String(refId || ""));
    if (!d) return null;
    return {
      title: "Résumé de déclaration fiscale",
      company: d.job_label,
      week: d.week,
      weekLabel: weekLabel(d.week),
      missing: !!d.missing,
      revenue: n(d.revenue),
      charges: n(d.charges),
      deductible: n(d.deductible),
      before: n(d.before_donation),
      donation: n(d.donation_kept),
      taxable: n(d.taxable),
      tax: n(d.tax),
      mode: d.mode,
      rate: n(d.rate),
      surcharge: n(d.surcharge),
      redress: n(d.redress_due),
      due: d.status === "declared" ? amountDue(d) : 0,
      paid: n(d.paid_total),
      status: d.status,
      declaredAt: d.missing ? null : n(d.declared_at),
      paidAt: d.paid_at || null
    };
  });
  return api;
}

// core/modules/fiscal/scale.js
var PC_WEB2 = ["pc", "web"];
var SCALE_KEYS = ["day", "mode", "rate", "brackets", "lateFee", "missingFine"];
var num2 = (v, { min, max, label, dec = 2 }) => {
  const x = typeof v === "string" ? Number(v.replace(",", ".").replace(/\s/g, "")) : Number(v);
  if (v === "" || v === null || v === void 0 || !Number.isFinite(x) || x < min || x > max) fail(`${label} invalide (${min} à ${max}).`);
  return Math.round(x * 10 ** dec) / 10 ** dec;
};
function scaleText(s) {
  const br = (s.brackets || []).map((b) => `${b.upto === null || b.upto === void 0 ? "+" : b.upto}:${b.rate}%`).join(" ");
  return `déclaration le ${DAYS[s.day] || "?"}, ${s.mode === "progressive" ? `barème progressif (${br})` : `taux unique ${Math.round(n(s.rate) * 1e4) / 100} %`}` + (s.lateFee ? `, majorations ${s.lateFee.firstRate} % puis +${s.lateFee.dailyRate} %/jour (plafond ${s.lateFee.maxRate} %)` : "") + (s.missingFine ? `, amende de non-déclaration ${s.missingFine.enabled === false ? "désactivée" : `${s.missingFine.perDay} $/jour, procédure après ${s.missingFine.procedureAfter} j`}` : "");
}
function registerScale(core2, F) {
  const { store } = core2;
  function readScale(p, current) {
    const day2 = int(p.day, { min: 1, max: 7, label: "Jour de déclaration" });
    const mode = p.mode === "progressive" ? "progressive" : "flat";
    const raw = arr(p.brackets, 10, "Tranches");
    if (!raw.length) core2.fail("Entre 1 et 10 tranches.");
    const brackets2 = [];
    let prev = 0;
    raw.forEach((b, i) => {
      const last = i === raw.length - 1;
      const rate2 = num2(b && b.rate, { min: 0, max: 100, label: `Taux (tranche ${i + 1})` });
      let upto = null;
      if (!last) {
        upto = int(b && b.upto, { min: 1, max: F.maxAmount(), label: `Plafond (tranche ${i + 1})` });
        if (upto <= prev) core2.fail(`Plafond invalide (tranche ${i + 1}) : il doit dépasser la tranche précédente.`);
        prev = upto;
      }
      brackets2.push({ upto, rate: rate2 });
    });
    let rate = current.rate;
    if (mode === "flat" || p.rate !== void 0 && p.rate !== "" && p.rate !== null) rate = num2(p.rate, { min: 0, max: 100, label: "Taux unique" }) / 100;
    rate = Math.round(rate * 1e6) / 1e6;
    let lateFee = current.lateFee;
    if (p.lateFee) {
      const l = obj(p.lateFee, "Majorations");
      const first = num2(l.firstRate ?? l.first, { min: 0, max: 100, label: "Majoration initiale" });
      const daily = num2(l.dailyRate ?? l.daily, { min: 0, max: 100, label: "Majoration quotidienne" });
      const max = num2(l.maxRate ?? l.max, { min: 0, max: 1e3, label: "Plafond de majoration" });
      if (max < first) core2.fail("Plafond de majoration invalide : il doit être au moins égal à la majoration initiale.");
      lateFee = { firstRate: first, dailyRate: daily, maxRate: max };
    }
    let missingFine = current.missingFine;
    if (p.missingFine) {
      const m = obj(p.missingFine, "Amende de non-déclaration");
      missingFine = {
        enabled: m.enabled === void 0 ? true : bool(m.enabled),
        perDay: int(m.perDay, { min: 0, max: F.maxAmount(), label: "Amende par jour" }),
        maxDays: m.maxDays === "" || m.maxDays === null || m.maxDays === void 0 ? null : int(m.maxDays, { min: 1, max: 365, label: "Plafond en jours" }),
        procedureAfter: int(m.procedureAfter, { min: 1, max: 365, label: "Délai de procédure" })
      };
    }
    return { day: day2, mode, rate, brackets: brackets2, lateFee, missingFine };
  }
  const pick2 = (s) => Object.fromEntries(SCALE_KEYS.map((k) => [k, s[k] ?? null]));
  core2.rpc("tax.scale.list", { need: ["governor", "mcca.taxAdmin", "mcca.tax"] }, async (ctx) => {
    if (ctx.device === "tablet" && !ctx.role.governor) core2.fail("Disponible uniquement sur un poste Orion OS.", "device");
    const current = await F.settings();
    const requests = await store.find(T.requests, {}, { order: "created_at DESC", limit: 100 });
    requests.sort((a, b) => (a.status === "pending" ? 0 : 1) - (b.status === "pending" ? 0 : 1));
    return {
      current: pick2(current),
      donationCap: current.donationCap,
      requests,
      pending: requests.filter((r) => r.status === "pending").length,
      can: { propose: core2.has(ctx.role, "mcca.taxAdmin"), decide: !!ctx.role.governor }
    };
  });
  core2.rpc("tax.scale.propose", { need: "mcca.taxAdmin", devices: PC_WEB2 }, async (ctx, p) => {
    const reason = str(p.reason, 1e3, { label: "Motif", multiline: true });
    if (reason.length < 10) core2.fail("Motif de la proposition obligatoire (10 caractères minimum).");
    const current = await F.settings();
    const s = readScale(p, current);
    if (await store.findOne(T.requests, { status: "pending" })) core2.fail("Une proposition est déjà en attente de validation du Gouverneur : annulez-la ou attendez la décision.");
    const row = await store.insert(T.requests, {
      number: await store.nextNumber("BAR"),
      day: s.day,
      mode: s.mode,
      rate: s.rate,
      brackets: s.brackets,
      late_fee: s.lateFee,
      missing_fine: s.missingFine,
      previous: pick2(current),
      reason,
      requested_by: ctx.identifier,
      requested_name: ctx.role.name,
      status: "pending"
    });
    await core2.audit(ctx, "tax_settings_request", { target: row.number, refType: "tax_setting_request", refId: row.id, details: `${scaleText(s)}. Motif : ${reason}` });
    await F.notifyMany(await F.governors(), "Barème fiscal à valider", `${row.number} proposé par ${ctx.role.name} : ${scaleText(s)}`, { link: "app:gov.taxsettings", sms: true });
    return row;
  });
  core2.rpc("tax.scale.cancel", { need: "mcca.taxAdmin", devices: PC_WEB2 }, async (ctx, p) => {
    const r = await store.get(T.requests, id(p.id, "Proposition"));
    if (!r) core2.fail("Proposition introuvable.");
    const done = await store.update(T.requests, r.id, { status: "cancelled", decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core2.now(), decision: "Proposition retirée" }, { status: "pending" });
    if (!done) core2.fail("Proposition déjà traitée.");
    await core2.audit(ctx, "tax_settings_cancel", { target: r.number, refType: "tax_setting_request", refId: r.id });
    return done;
  });
  core2.rpc("tax.scale.decide", { need: "governor" }, async (ctx, p) => {
    const r = await store.get(T.requests, id(p.id, "Proposition"));
    if (!r) core2.fail("Proposition introuvable.");
    if (r.status !== "pending") core2.fail("Proposition déjà traitée.");
    const accept = bool(p.accept);
    const decision = str(p.decision, 1e3, { multiline: true });
    if (!accept && decision.length < 5) core2.fail("Motif du refus obligatoire.");
    const done = await store.update(T.requests, r.id, {
      status: accept ? "accepted" : "refused",
      decided_by: ctx.identifier,
      decided_name: ctx.role.name,
      decided_at: core2.now(),
      decision: decision || null
    }, { status: "pending" });
    if (!done) core2.fail("Proposition déjà traitée.");
    const s = { day: r.day, mode: r.mode, rate: r.rate, brackets: r.brackets, lateFee: r.late_fee, missingFine: r.missing_fine };
    if (accept) await F.saveSetting("scale", s);
    await core2.audit(ctx, accept ? "tax_settings_accept" : "tax_settings_refuse", {
      target: r.number,
      refType: "tax_setting_request",
      refId: r.id,
      details: accept ? `Barème en vigueur : ${scaleText(s)}${decision ? `. ${decision}` : ""}` : `Refus : ${decision}`
    });
    await core2.notify(
      r.requested_by,
      accept ? "Barème fiscal validé" : "Barème fiscal refusé",
      `${r.number} ${accept ? "validé" : "refusé"} par ${ctx.role.name}${decision ? ` : ${decision}` : ""}.`,
      { link: "app:mcca.taxation?tab=scale" }
    );
    return done;
  });
}

// core/modules/fiscal/assoc.js
var PC_WEB3 = ["pc", "web"];
function registerAssoc(core2, F) {
  const { store } = core2;
  core2.rpc("fiscal.assoc.list", { need: ["mcca.assoc", "mcca.tax", "mcca.redress"], devices: PC_WEB3 }, async (ctx) => {
    const list3 = await store.find(T.assoc, {}, { order: "name ASC" });
    const stats = /* @__PURE__ */ new Map();
    for (const r of await store.query(`SELECT assoc_id, COUNT(*) AS c, COALESCE(SUM(donation), 0) AS total, COALESCE(SUM(donation_kept), 0) AS kept,
        COUNT(DISTINCT job) AS donors, MAX(week) AS last FROM ${T.decl} WHERE deleted = 0 AND assoc_id IS NOT NULL AND donation > 0 GROUP BY assoc_id`)) {
      stats.set(r.assoc_id, { count: n(r.c), total: n(r.total), kept: n(r.kept), donors: n(r.donors), last: r.last });
    }
    return {
      list: list3.map((a) => ({ ...a, stats: stats.get(a.id) || { count: 0, total: 0, kept: 0, donors: 0, last: null } })),
      roles: F.assocRoles(),
      canEdit: core2.has(ctx.role, "mcca.assoc")
    };
  });
  core2.rpc("fiscal.assoc.donations", { need: ["mcca.assoc", "mcca.tax"], devices: PC_WEB3 }, async (ctx, p) => {
    const a = await store.get(T.assoc, id(p.id, "Association"));
    if (!a) core2.fail("Association introuvable.");
    const rows = await store.find(T.decl, { assoc_id: a.id }, { order: "week DESC", limit: 200 });
    return rows.filter((d) => n(d.donation) > 0).map((d) => ({ id: d.id, job: d.job, job_label: d.job_label, week: d.week, donation: d.donation, kept: d.donation_kept, linked: d.assoc_linked }));
  });
  core2.rpc("fiscal.assoc.save", { need: "mcca.assoc", devices: PC_WEB3 }, async (ctx, p) => {
    const name = str(p.name, 100, { label: "Nom de l'association" });
    if (name.length < 2) core2.fail("Nom de l'association obligatoire.");
    const description = str(p.description, 500, { multiline: true });
    const roles = new Set(F.assocRoles());
    const leaders = [];
    const seen = /* @__PURE__ */ new Set();
    const input = arr(p.leaders, 20, "Dirigeants");
    for (let i = 0; i < input.length; i++) {
      const l = input[i] || {};
      const ident = str(l.identifier, 100);
      const role = str(l.role, 60);
      if (!roles.has(role)) core2.fail(`Rôle invalide (dirigeant ${i + 1}).`);
      const ch = ident ? await core2.game.getCharacter(ident) : null;
      if (!ch) core2.fail(`Citoyen introuvable (dirigeant ${i + 1}).`);
      if (seen.has(ident)) core2.fail("Un citoyen ne peut figurer qu'une fois parmi les dirigeants.");
      seen.add(ident);
      leaders.push({ identifier: ident, role, name: `${ch.firstname || ""} ${ch.lastname || ""}`.trim() || ident });
    }
    const detail = `Dirigeants : ${leaders.length ? leaders.map((l) => `${l.name} (${l.role})`).join(", ") : "aucun"}`;
    if (p.id) {
      const cur = await store.get(T.assoc, id(p.id, "Association"));
      if (!cur) core2.fail("Association introuvable.");
      const row2 = await store.update(T.assoc, cur.id, { name, description, leaders, updated_name: ctx.role.name });
      await core2.audit(ctx, "assoc_update", { target: name, refType: "association", refId: cur.id, details: detail });
      return row2;
    }
    const dup = await store.findOne(T.assoc, { name });
    if (dup) core2.fail("Une association porte déjà ce nom.");
    const row = await store.insert(T.assoc, { name, description, leaders, active: true, created_by: ctx.identifier, created_name: ctx.role.name });
    await core2.audit(ctx, "assoc_create", { target: name, refType: "association", refId: row.id, details: detail });
    return row;
  });
  core2.rpc("fiscal.assoc.setActive", { need: "mcca.assoc", devices: PC_WEB3 }, async (ctx, p) => {
    const a = await store.get(T.assoc, id(p.id, "Association"));
    if (!a) core2.fail("Association introuvable.");
    const active = bool(p.active);
    const row = await store.update(T.assoc, a.id, { active, updated_name: ctx.role.name });
    await core2.audit(ctx, active ? "assoc_enable" : "assoc_disable", { target: a.name, refType: "association", refId: a.id });
    return row;
  });
  core2.rpc("fiscal.assoc.remove", { need: "mcca.assoc", devices: PC_WEB3 }, async (ctx, p) => {
    const a = await store.get(T.assoc, id(p.id, "Association"));
    if (!a) core2.fail("Association introuvable.");
    await store.remove(T.assoc, a.id);
    await core2.audit(ctx, "assoc_delete", { target: a.name, refType: "association", refId: a.id });
    return { ok: true };
  });
}

// core/modules/fiscal/docs.js
var PC_WEB4 = ["pc", "web"];
function docBody(v) {
  const s = typeof v === "string" ? v.slice(0, 1e5) : "";
  if (!s.trim()) return "";
  if (/<[a-z][\s\S]*>/i.test(s)) return richText(s, 1e5);
  return s.split(/\n{2,}|\r?\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");
}
function registerDocs(core2, F) {
  const { store } = core2;
  const cleanUrl = (u, label = "Lien") => url(u, { allowedHosts: F.allowedHosts(), label });
  const serviceOf = (ctx) => {
    const r = ctx && ctx.role;
    if (!r) return "Gouvernement";
    if (ctx.identifier === "system") return "M.C.C.A — Pôle finance";
    if (r.service) return r.service.label;
    if (r.governor) return "Gouverneur";
    if (r.judge) return "Department of Justice";
    return "";
  };
  async function send(doc, ctx = core2.SYSTEM) {
    const kinds = F.docKinds();
    const kind = oneOf(String(doc.kind || "other"), Object.keys(kinds), "Type de document");
    const title = str(doc.title, 150, { required: true, label: "Titre" });
    const job = str(doc.job, 60, { required: true, label: "Entreprise" });
    const body = docBody(doc.body);
    const u = doc.url ? cleanUrl(doc.url, "Lien du document") : "";
    if (!body && !u) core2.fail("Ajoutez un lien PDF ou un message.");
    const jobs = await core2.jobs();
    if (!jobs.has(job)) core2.fail("Entreprise introuvable.");
    const label = jobs.get(job).label || job;
    const row = await store.insert(T.docs, {
      job,
      job_label: label,
      kind,
      title,
      body: body || null,
      url: u || null,
      ref_type: doc.refType ? String(doc.refType).slice(0, 40) : null,
      ref_id: doc.refId ? String(doc.refId).slice(0, 40) : null,
      sent_by: ctx && ctx.identifier || "system",
      sent_name: ctx && ctx.role && ctx.role.name || "Système",
      sent_service: serviceOf(ctx)
    });
    await core2.audit(ctx, "doc_send", { target: label, refType: "biz_document", refId: row.id, details: `${kinds[kind]} : ${title}` });
    await F.notifyBosses(job, `Nouveau courrier : ${kinds[kind]}`, title, { link: `app:business.docs?id=${row.id}`, sms: true });
    return row;
  }
  core2.bizdocs = { send, kinds: () => F.docKinds() };
  core2.rpc("fiscal.docs.inbox", { need: "boss" }, async (ctx) => {
    const list3 = await store.find(T.docs, { job: ctx.role.boss.job }, { order: "created_at DESC", limit: 200 });
    return { list: list3, unread: list3.filter((d) => !d.read_at).length, kinds: F.docKinds() };
  });
  core2.rpc("fiscal.docs.read", { need: "boss" }, async (ctx, p) => {
    const d = await store.get(T.docs, id(p.id, "Document"));
    if (!d || d.job !== ctx.role.boss.job) core2.fail("Document introuvable.");
    if (d.read_at) return d;
    return await store.update(T.docs, d.id, { read_at: core2.now(), read_by: ctx.identifier, read_name: ctx.role.name }, { read_at: null }) || d;
  });
  core2.rpc("fiscal.docs.send", { need: "mcca.docs", devices: PC_WEB4 }, async (ctx, p) => {
    const doc = { kind: p.kind, title: p.title, body: str(p.body, 2e4, { multiline: true }), url: p.url };
    if (p.job === "__all__") {
      let sent = 0;
      for (const c of await F.companies()) {
        await send({ ...doc, job: c.job }, ctx);
        sent++;
      }
      if (!sent) core2.fail("Aucune entreprise destinataire.");
      return { ok: true, sent };
    }
    const job = str(p.job, 60, { required: true, label: "Entreprise" });
    const row = await send({ ...doc, job }, ctx);
    return { ok: true, sent: 1, id: row.id };
  });
  core2.rpc("fiscal.docs.sent", { need: ["mcca.docs", "mcca.view"], devices: PC_WEB4 }, async (ctx, p) => {
    const where = {};
    if (p.job) where.job = str(p.job, 60);
    if (p.kind) where.kind = str(p.kind, 20);
    const list3 = await store.find(T.docs, where, { order: "created_at DESC", limit: 300 });
    return { list: list3, kinds: F.docKinds(), companies: await F.companies(), allowedHosts: F.allowedHosts() };
  });
  core2.rpc("tax.rules", { need: "any" }, async (ctx) => {
    const s = await F.settings();
    const doc = await store.findOne(T.rules, { active: true }, { order: "version DESC" });
    const canEdit = core2.has(ctx.role, "mcca.docs");
    const levels = F.redressCfg();
    return {
      day: s.day,
      mode: s.mode,
      rate: s.rate,
      brackets: s.brackets,
      lateFee: s.lateFee,
      missingFine: s.missingFine,
      donationCap: s.donationCap,
      doc: doc ? { id: doc.id, version: doc.version, title: doc.title, url: doc.url, body: doc.body, published_name: doc.published_name, at: doc.created_at } : null,
      versions: canEdit ? (await store.find(T.rules, {}, { order: "version DESC", limit: 50 })).map((r) => ({
        id: r.id,
        version: r.version,
        title: r.title,
        url: r.url,
        active: r.active,
        published_name: r.published_name,
        at: r.created_at,
        withdrawn_at: r.withdrawn_at
      })) : [],
      recidivismWeeks: levels.recidivismWeeks,
      canEdit,
      allowedHosts: canEdit ? F.allowedHosts() : null
    };
  });
  core2.rpc("tax.rules.version", { need: "mcca.docs", devices: PC_WEB4 }, async (ctx, p) => {
    const r = await store.get(T.rules, id(p.id, "Version"));
    if (!r) core2.fail("Version introuvable.");
    return r;
  });
  core2.rpc("tax.rules.publish", { need: "mcca.docs", devices: PC_WEB4 }, async (ctx, p) => {
    const title = str(p.title, 150, { label: "Titre" });
    if (title.length < 3) core2.fail("Titre obligatoire.");
    const u = p.url ? cleanUrl(p.url, "Lien PDF") : "";
    const body = docBody(str(p.body, 5e4, { multiline: true }));
    if (!u && !body) core2.fail("Ajoutez un lien PDF ou le texte des règles.");
    const version = n(await store.scalar(`SELECT MAX(version) FROM ${T.rules} WHERE deleted = 0`)) + 1;
    for (const r of await store.find(T.rules, { active: true })) await store.update(T.rules, r.id, { active: false });
    const row = await store.insert(T.rules, { version, title, url: u || null, body: body || null, active: true, published_by: ctx.identifier, published_name: ctx.role.name });
    await core2.audit(ctx, "rules_update", { target: "Règles en vigueur", refType: "tax_rules", refId: row.id, details: `Version ${version} : ${title}${u ? ` — ${u}` : ""}` });
    let notified = 0;
    if (bool(p.notify)) {
      for (const c of await F.companies()) {
        await send({
          job: c.job,
          kind: "notice",
          title: `Mise à jour des règles en vigueur (version ${version})`,
          url: u || null,
          refType: "tax_rules",
          refId: row.id,
          body: `<p>Les règles fiscales en vigueur ont été mises à jour : « ${esc(title)} ».</p><p>Consultez-les dans l'application « Règles en vigueur » de votre espace entreprise.</p>`
        }, ctx);
        notified++;
      }
    }
    return { ok: true, id: row.id, version, notified };
  });
  core2.rpc("tax.rules.withdraw", { need: "mcca.docs", devices: PC_WEB4 }, async (ctx) => {
    const cur = await store.find(T.rules, { active: true });
    if (!cur.length) core2.fail("Aucune règle publiée.");
    for (const r of cur) await store.update(T.rules, r.id, { active: false, withdrawn_at: core2.now(), withdrawn_name: ctx.role.name });
    await core2.audit(ctx, "rules_update", { target: "Règles en vigueur", details: "Document retiré" });
    return { ok: true };
  });
  return { send };
}

// core/modules/fiscal/treasury.js
var PC_WEB5 = ["pc", "web"];
var MONEY_KINDS = ["money.transfer", "money.credit", "money.debit"];
var fmt2 = (v) => `${new Intl.NumberFormat("fr-FR").format(Math.round(n(v)))} $`;
function registerTreasury(core2, F) {
  const { store } = core2;
  const api = {};
  const effect = (a, treasury) => {
    const p = a.payload || {};
    const amount = n((a.result && (a.result.amount ?? a.result.given ?? a.result.taken)) ?? p.amount);
    if (a.kind === "money.transfer") {
      const inT = p.to && p.to.type === "business" && p.to.id === treasury;
      const outT = p.from && p.from.type === "business" && p.from.id === treasury;
      return inT === outT ? 0 : inT ? amount : -amount;
    }
    if (p.targetType !== "business" || p.targetId !== treasury) return 0;
    return a.kind === "money.credit" ? amount : a.kind === "money.debit" ? -amount : 0;
  };
  const doneActions = async (from, to) => store.decodeAll("orion_fivem_actions", await store.query(
    `SELECT * FROM orion_fivem_actions WHERE deleted = 0 AND status = 'done' AND kind IN (?, ?, ?) AND done_at > ? AND done_at <= ? ORDER BY done_at DESC LIMIT 5000`,
    [...MONEY_KINDS, from, to]
  ));
  const category = (a, sign) => {
    const rt = String(a.ref_type || "");
    if (rt === "tax_declaration") return "tax";
    if (rt === "subsidy_payment") return "subsidy";
    if (/sanction|fine|amende/i.test(rt)) return "fine";
    if (/seiz|sequest/i.test(rt)) return sign > 0 ? "seizure" : "release";
    return sign > 0 ? "other_in" : "other_out";
  };
  const CATEGORY_LABEL = {
    tax: "Impôt",
    subsidy: "Subvention",
    fine: "Amende",
    seizure: "Séquestre",
    release: "Restitution",
    other_in: "Encaissement",
    other_out: "Décaissement",
    external_in: "Recette de la ville",
    external_out: "Sortie hors Orion"
  };
  api.sync = async () => {
    const treasury = F.treasury();
    const at = core2.now();
    const j = (await core2.jobs(true)).get(treasury);
    if (!j || j.society_balance === null || j.society_balance === void 0) return null;
    const balance = n(j.society_balance);
    const st = await store.kvGet("fiscal.treasury");
    if (st && Number.isFinite(st.balance)) {
      const own = (await doneActions(n(st.at), at)).reduce((s, a) => s + effect(a, treasury), 0);
      const external = balance - st.balance - own;
      if (external !== 0) await store.insert(T.income, { week: F.week(at), amount: external, at, balance });
    }
    await store.kvSet("fiscal.treasury", { balance, at });
    return balance;
  };
  core2.every("treasury-sync", 3e5, api.sync, "fivem");
  api.ledger = async (since) => {
    const treasury = F.treasury();
    const jobs = await core2.jobs();
    const out = [];
    for (const a of await doneActions(since, core2.now() + 1)) {
      const amount = effect(a, treasury);
      if (!amount) continue;
      const p = a.payload || {};
      const other = a.kind === "money.transfer" ? amount > 0 ? p.from : p.to : null;
      const cat = category(a, amount);
      const who = other ? other.type === "business" ? (jobs.get(other.id) || {}).label || other.id : "Particulier" : "";
      out.push({ id: a.id, at: n(a.done_at), week: F.week(n(a.done_at)), amount, kind: cat, kindLabel: CATEGORY_LABEL[cat], label: who || CATEGORY_LABEL[cat], detail: p.reason || "", refType: a.ref_type, refId: a.ref_id });
    }
    for (const r of await store.query(`SELECT * FROM ${T.income} WHERE deleted = 0 AND at >= ? ORDER BY at DESC LIMIT 1000`, [since])) {
      const amount = n(r.amount);
      const kind = amount > 0 ? "external_in" : "external_out";
      out.push({
        id: r.id,
        at: n(r.at),
        week: r.week,
        amount,
        kind,
        kindLabel: CATEGORY_LABEL[kind],
        label: CATEGORY_LABEL[kind],
        detail: amount > 0 ? "Entrée sur le compte du gouvernement venant d'une autre ressource (taxes de la ville, amendes...)" : "Retrait ou paiement fait depuis le compte du gouvernement par une autre ressource"
      });
    }
    out.sort((a, b) => b.at - a.at);
    return out.slice(0, 1500);
  };
  const balanceNow = async () => {
    const j = (await core2.jobs()).get(F.treasury());
    return j && j.society_balance !== null && j.society_balance !== void 0 ? n(j.society_balance) : null;
  };
  core2.rpc("fiscal.treasury.overview", { need: "mcca.tax", devices: PC_WEB5 }, async () => {
    if (core2.origin === "fivem") await api.sync().catch(() => null);
    const weeks = F.weeks(8);
    const oldest = weeks[weeks.length - 1];
    const byWeek = new Map(weeks.map((w) => [w, { week: w, declared: 0, paid: 0, missing: 0, taxDue: 0, open: 0, taxIn: 0, fines: 0, subsidies: 0, otherIn: 0, otherOut: 0, externalIn: 0, externalOut: 0 }]));
    for (const d of await store.query(`SELECT * FROM ${T.decl} WHERE deleted = 0 AND week >= ?`, [oldest])) {
      const w = byWeek.get(d.week);
      if (!w) continue;
      const row = store.decode(T.decl, d);
      if (row.missing) w.missing++;
      else if (row.status !== "reset") w.declared++;
      if (row.status === "paid") w.paid++;
      w.taxDue += n(row.tax);
      if (row.status === "declared") w.open += amountDue(row);
    }
    const since = Math.min(core2.now() - 60 * DAY, (/* @__PURE__ */ new Date(`${oldest}T00:00:00`)).getTime());
    const ledger = await api.ledger(since);
    const totals = { taxIn: 0, fines: 0, subsidies: 0, otherIn: 0, otherOut: 0, externalIn: 0, externalOut: 0 };
    const key = { tax: "taxIn", fine: "fines", subsidy: "subsidies", seizure: "otherIn", other_in: "otherIn", release: "otherOut", other_out: "otherOut", external_in: "externalIn", external_out: "externalOut" };
    for (const m of ledger) {
      const k = key[m.kind];
      const v = Math.abs(m.amount);
      if (m.at >= core2.now() - 60 * DAY) totals[k] += v;
      const w = byWeek.get(m.week);
      if (w) w[k] += v;
    }
    const openRows = (await store.find(T.decl, { status: "declared" })).map((d) => ({ ...d, due: amountDue(d) })).filter((d) => d.due > 0);
    const late = openRows.filter((d) => n(d.surcharge) > 0 || d.missing || d.procedure_flag || n(d.redress_due) > 0).sort((a, b) => b.due - a.due);
    const subs = await store.find(T.subsidies, { status: "active" });
    return {
      balance: await balanceNow(),
      treasury: F.treasury(),
      weeks: weeks.slice().reverse().map((w) => byWeek.get(w)),
      totals,
      open: { count: openRows.length, due: openRows.reduce((s, d) => s + d.due, 0) },
      late: late.slice(0, 10).map((d) => ({ id: d.id, job: d.job, job_label: d.job_label, week: d.week, due: d.due, surcharge: d.surcharge, missing: d.missing, procedure: d.procedure_flag, redress: d.redress_due })),
      lateCount: late.length,
      subsidies: {
        active: subs.length,
        weekly: subs.reduce((s, x) => s + n(x.amount), 0),
        remaining: subs.reduce((s, x) => s + (n(x.weeks) > 0 ? n(x.amount) * Math.max(0, n(x.weeks) - n(x.paid_weeks)) : 0), 0),
        paid: n(await store.scalar(`SELECT COALESCE(SUM(total_paid), 0) FROM ${T.subsidies} WHERE deleted = 0`))
      }
    };
  });
  core2.rpc("fiscal.treasury.ledger", { need: "mcca.tax", devices: PC_WEB5 }, async (ctx, p) => {
    const days = Math.min(180, Math.max(7, Number(p.days) || 60));
    const list3 = await api.ledger(core2.now() - days * DAY);
    return { list: list3, days, balance: await balanceNow() };
  });
  api.createFromRequest = async (request) => {
    if (!request || !request.id || !request.job) return null;
    return withLock(`subsidy-request:${request.id}`, async () => {
      const exists = await store.findOne(T.subsidies, { request_id: request.id }, { withDeleted: true });
      if (exists) return exists;
      const amount = Math.floor(n(request.amount_proposed) || n(request.amount_requested));
      const weeks = Math.min(520, Math.max(1, Math.floor(n(request.weeks)) || 1));
      if (amount <= 0) {
        await core2.audit(core2.SYSTEM, "subsidy_invalid", { target: request.job_label || request.job, refType: "subsidy_request", refId: request.id, details: "Montant nul : aucune subvention créée." });
        return null;
      }
      const label = request.job_label || await F.jobLabel(request.job);
      const sub = await store.insert(T.subsidies, {
        request_id: request.id,
        job: request.job,
        job_label: label,
        amount,
        weeks,
        paid_weeks: 0,
        status: "active",
        next_week: F.week(),
        number: request.number || await store.nextNumber("SUB"),
        reason: str(request.reason, 500, { multiline: true }),
        created_by: "system",
        created_name: "Validation du Gouverneur"
      });
      await core2.audit(core2.SYSTEM, "subsidy_create", {
        target: label,
        refType: "subsidy",
        refId: sub.id,
        details: `${sub.number} : ${fmt2(amount)} par semaine pendant ${weeks} semaine(s), prélevés sur la trésorerie`
      });
      await core2.emit("subsidy.created", { requestId: request.id, subsidyId: sub.id });
      await F.notifyBosses(request.job, "Subvention accordée", `${fmt2(amount)} par semaine pendant ${weeks} semaine(s). Premier versement dans les prochaines minutes.`, { link: "app:business.tax" });
      if (core2.origin === "fivem") await api.sweepSubsidies().catch((e) => core2.log.error(`[orion] subventions : ${e && e.stack || e}`));
      return sub;
    });
  };
  core2.on("subsidy.approved", async ({ request } = {}) => {
    await api.createFromRequest(request);
  });
  const enqueuePayment = async (sub, week, attempt = 0) => {
    const pay = await store.insert(T.payments, { subsidy_id: sub.id, request_id: sub.request_id, job: sub.job, job_label: sub.job_label, amount: sub.amount, week, status: "pending", attempt });
    const action = await core2.actions.enqueue("money.transfer", {
      from: { type: "business", id: F.treasury() },
      to: { type: "business", id: sub.job },
      amount: n(sub.amount),
      reason: `Subvention ${sub.number || ""} — ${weekLabel(week)}`.trim()
    }, { dedupe: attempt ? `subsidy:${sub.id}:${week}:r${attempt}` : `subsidy:${sub.id}:${week}`, refType: "subsidy_payment", refId: pay.id });
    await store.update(T.payments, pay.id, { action_id: action.id });
    return pay;
  };
  api.sweepSubsidies = async () => {
    const week = F.week();
    let queued = 0;
    for (const s of await store.find(T.subsidies, { status: "active" })) {
      await withLock(`subsidy:${s.id}`, async () => {
        const sub = await store.get(T.subsidies, s.id);
        if (!sub || sub.status !== "active" || sub.next_week && sub.next_week > week) return;
        if (n(sub.weeks) > 0 && n(sub.paid_weeks) >= n(sub.weeks)) {
          await store.update(T.subsidies, sub.id, { status: "done", ended_at: core2.now() }, { status: "active" });
          return;
        }
        if (await store.findOne(T.payments, { subsidy_id: sub.id, week })) return;
        await enqueuePayment(sub, week);
        queued++;
      });
    }
    return queued;
  };
  core2.every("subsidies", 6e4, api.sweepSubsidies, "fivem");
  core2.actions.onDone("money.transfer", async (a) => {
    if (a.ref_type !== "subsidy_payment") return;
    const pay = await store.get(T.payments, a.ref_id);
    if (!pay || pay.status === "paid") return;
    await withLock(`subsidy:${pay.subsidy_id}`, async () => {
      await store.update(T.payments, pay.id, { status: "paid", paid_at: core2.now(), error: null });
      const sub = await store.get(T.subsidies, pay.subsidy_id);
      if (!sub) return;
      const paidWeeks = n(sub.paid_weeks) + 1;
      const finished = n(sub.weeks) > 0 && paidWeeks >= n(sub.weeks);
      await store.update(T.subsidies, sub.id, {
        paid_weeks: paidWeeks,
        total_paid: n(sub.total_paid) + n(pay.amount),
        last_week: pay.week,
        last_error: null,
        next_week: addDays(pay.week, 7),
        ...sub.status === "active" && finished ? { status: "done", ended_at: core2.now() } : {}
      });
      await core2.audit(core2.SYSTEM, "subsidy_pay", {
        target: sub.job_label,
        refType: "subsidy",
        refId: sub.id,
        details: `${sub.number} : ${fmt2(pay.amount)} versés (${weekLabel(pay.week)}, versement ${paidWeeks}${n(sub.weeks) ? `/${sub.weeks}` : ""})`
      });
      await F.notifyBosses(sub.job, "Subvention versée", `${fmt2(pay.amount)} versés sur le compte de l'entreprise (${weekLabel(pay.week)}).`, { link: "app:business.tax" });
      await core2.emit("subsidy.paid", { requestId: sub.request_id, subsidyId: sub.id, amount: n(pay.amount), week: pay.week });
    });
  });
  core2.actions.onFailed("money.transfer", async (a, error) => {
    if (a.ref_type !== "subsidy_payment") return;
    const pay = await store.get(T.payments, a.ref_id);
    if (!pay || pay.status !== "pending") return;
    const msg = String(error || "versement refusé").slice(0, 250);
    await store.update(T.payments, pay.id, { status: "failed", error: msg });
    const sub = await store.get(T.subsidies, pay.subsidy_id);
    if (sub) await store.update(T.subsidies, sub.id, { last_error: msg });
    await core2.audit(core2.SYSTEM, "subsidy_failed", { target: pay.job_label, refType: "subsidy", refId: pay.subsidy_id, details: `${weekLabel(pay.week)} : versement de ${fmt2(pay.amount)} non effectué (${msg})` });
    await F.notifyMany(await F.mccaWith("taxAdmin"), "Subvention non versée", `${pay.job_label} — ${weekLabel(pay.week)} : ${msg}`, { link: "app:mcca.treasury?tab=subsidies" });
  });
  core2.rpc("fiscal.subsidies.list", { need: ["mcca.tax", "mcca.subsidies", "mcca.taxAdmin"], devices: PC_WEB5 }, async (ctx) => {
    const list3 = await store.find(T.subsidies, {}, { order: "created_at DESC", limit: 300 });
    list3.sort((a, b) => (a.status === "active" ? 0 : 1) - (b.status === "active" ? 0 : 1));
    const payments = await store.find(T.payments, {}, { order: "created_at DESC", limit: 100 });
    return { list: list3, payments, balance: await balanceNow(), week: F.week(), canAdmin: core2.has(ctx.role, "mcca.taxAdmin") };
  });
  core2.rpc("fiscal.subsidies.stop", { need: "mcca.taxAdmin", devices: PC_WEB5 }, async (ctx, p) => {
    const id2 = id(p.id, "Subvention");
    const reason = str(p.reason, 500, { label: "Motif", multiline: true });
    if (reason.length < 5) core2.fail("Motif de l'arrêt obligatoire.");
    return withLock(`subsidy:${id2}`, async () => {
      const sub = await store.get(T.subsidies, id2);
      if (!sub) core2.fail("Subvention introuvable.");
      const done = await store.update(T.subsidies, id2, { status: "stopped", ended_at: core2.now(), stopped_by: ctx.identifier, stopped_name: ctx.role.name, stop_reason: reason }, { status: "active" });
      if (!done) core2.fail("Subvention déjà terminée ou arrêtée.");
      await core2.audit(ctx, "subsidy_stop", { target: sub.job_label, refType: "subsidy", refId: id2, details: `${sub.number} arrêtée après ${sub.paid_weeks} versement(s). Motif : ${reason}` });
      await F.notifyBosses(sub.job, "Subvention arrêtée", `${sub.number} : les versements sont interrompus. Motif : ${reason}`, { link: "app:business.tax" });
      return done;
    });
  });
  core2.rpc("fiscal.subsidies.retry", { need: "mcca.taxAdmin", devices: PC_WEB5 }, async (ctx, p) => {
    const id2 = id(p.id, "Subvention");
    return withLock(`subsidy:${id2}`, async () => {
      const sub = await store.get(T.subsidies, id2);
      if (!sub || sub.status !== "active") core2.fail("Subvention introuvable ou terminée.");
      const week = F.week();
      const pays = await store.find(T.payments, { subsidy_id: id2, week }, { order: "created_at DESC" });
      if (!pays.length) core2.fail("Aucun versement n'a encore été tenté cette semaine : il partira automatiquement.");
      if (pays.some((x) => x.status !== "failed")) core2.fail("Le versement de la semaine est déjà effectué ou en cours.");
      const pay = await enqueuePayment(sub, week, pays.length);
      await core2.audit(ctx, "subsidy_retry", { target: sub.job_label, refType: "subsidy", refId: id2, details: `${sub.number} : nouvelle tentative de versement (${weekLabel(week)})` });
      return pay;
    });
  });
  return api;
}

// core/modules/fiscal/migrate.js
var ms = (s) => s === null || s === void 0 || s === "" ? null : n(s) * 1e3;
var flag = (v) => v === true || v === 1 || v === "1";
var json = (v, d = null) => {
  if (v === null || v === void 0 || v === "") return d;
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    return d;
  }
};
var brackets = (v) => Array.isArray(json(v)) ? json(v).map((b) => ({ upto: b && b.upto !== void 0 && b.upto !== null ? n(b.upto) : null, rate: n(b && b.rate) })) : null;
function registerMigration(core2, F) {
  const { store } = core2;
  async function copy(tables, legacy, target, map) {
    if (!tables.has(legacy)) return 0;
    const done = new Set((await store.query(`SELECT legacy_id FROM ${target} WHERE legacy_id IS NOT NULL`)).map((r) => String(r.legacy_id)));
    let count = 0;
    for (const r of await store.query(`SELECT * FROM \`${legacy}\``)) {
      const key = String(r.id ?? r.job ?? "");
      if (!key || done.has(key)) continue;
      const row = await map(r);
      if (!row) continue;
      await store.insert(target, { ...row, legacy_id: key });
      count++;
    }
    if (count) core2.log.info(`[orion] reprise ${legacy} -> ${target} : ${count} ligne(s)`);
    return count;
  }
  const idMap = async (target) => new Map((await store.query(`SELECT id, legacy_id FROM ${target} WHERE legacy_id IS NOT NULL`)).map((r) => [String(r.legacy_id), r.id]));
  core2.on("migrate.jdev", async ({ tables = [] } = {}) => {
    const has2 = new Set(tables);
    if (has2.has("jdev_irs_tax_settings") && !await F.getSetting("scale")) {
      const kv = Object.fromEntries((await store.query("SELECT k, v FROM jdev_irs_tax_settings")).map((r) => [r.k, json(r.v)]));
      const base = F.defaultScale();
      const scale = { ...base };
      if (kv.day) scale.day = Math.min(7, Math.max(1, n(kv.day)));
      if (kv.mode === "flat" || kv.mode === "progressive") scale.mode = kv.mode;
      if (kv.rate !== void 0 && kv.rate !== null) scale.rate = n(kv.rate);
      if (brackets(kv.brackets)) scale.brackets = brackets(kv.brackets);
      if (kv.lateFee && typeof kv.lateFee === "object") scale.lateFee = { firstRate: n(kv.lateFee.firstRate), dailyRate: n(kv.lateFee.dailyRate), maxRate: n(kv.lateFee.maxRate) };
      if (kv.missingFine && typeof kv.missingFine === "object") scale.missingFine = { enabled: kv.missingFine.enabled !== false, perDay: n(kv.missingFine.perDay), maxDays: kv.missingFine.maxDays ? n(kv.missingFine.maxDays) : null, procedureAfter: n(kv.missingFine.procedureAfter) || 7 };
      await F.saveSetting("scale", scale);
      if (kv.missing_since) await F.saveSetting("missing_since", ms(kv.missing_since));
      if (kv.rules_doc && kv.rules_doc.url && !await store.findOne(T.rules, {})) {
        await store.insert(T.rules, {
          version: 1,
          title: String(kv.rules_doc.title || "Règles en vigueur").slice(0, 150),
          url: String(kv.rules_doc.url).slice(0, 500),
          active: true,
          published_by: "legacy",
          published_name: String(kv.rules_doc.name || "Pôle finance").slice(0, 150),
          created_at: ms(kv.rules_doc.at) || core2.now()
        });
      }
    }
    await copy(has2, "jdev_irs_tax_associations", T.assoc, (r) => ({
      name: String(r.name || "").slice(0, 100),
      leaders: json(r.leaders, []),
      active: flag(r.active),
      created_by: r.created_by || "",
      created_name: r.created_name || "",
      updated_name: r.updated_name || null,
      created_at: ms(r.created_at) || core2.now()
    }));
    const assocIds = await idMap(T.assoc);
    await copy(has2, "jdev_irs_tax", T.decl, (r) => {
      const deductible = r.deductible !== null && r.deductible !== void 0 ? n(r.deductible) : n(r.charges) - n(r.nondeductible);
      return {
        job: r.job,
        job_label: r.job_label || r.job,
        week: String(r.week),
        revenue: n(r.revenue),
        charges: n(r.charges),
        nondeductible: n(r.nondeductible),
        deductible,
        before_donation: r.profit_before !== null && r.profit_before !== void 0 ? n(r.profit_before) : n(r.revenue) - deductible,
        donation: n(r.donation),
        donation_kept: n(r.donation_kept),
        assoc_id: r.donation_assoc ? assocIds.get(String(r.donation_assoc)) || null : null,
        assoc_name: r.donation_assoc_name || null,
        taxable: r.taxable !== null && r.taxable !== void 0 ? n(r.taxable) : n(r.profit),
        tax: n(r.tax),
        mode: r.tax_mode === "progressive" || !r.tax_mode && json(r.brackets, []).length ? "progressive" : "flat",
        rate: n(r.tax_rate),
        brackets: brackets(r.brackets),
        surcharge: n(r.surcharge),
        surcharge_frozen: flag(r.surcharge_frozen),
        missing: flag(r.missing),
        procedure_flag: flag(r.procedure_flag),
        status: r.status === "paid" ? "paid" : "declared",
        declared_by: r.declared_by || "",
        declared_name: r.declared_name || "",
        declared_at: ms(r.declared_at) || 0,
        paid_at: ms(r.paid_at),
        paid_by: r.paid_by || null,
        paid_name: r.paid_name || null,
        sheet_url: r.sheet || null,
        last_surcharge_at: ms(r.last_surcharge_at),
        surcharge_waived: n(r.surcharge_waived),
        waived_by: r.waived_by || null,
        waived_name: r.waived_name || null,
        waived_at: ms(r.waived_at),
        waive_reason: r.waive_reason || null,
        redress_due: n(r.redress_due),
        redress_paid: n(r.redress_paid),
        base_paid: flag(r.base_paid),
        plan_paid: n(r.plan_paid),
        paid_total: r.status === "paid" ? n(r.tax) + (flag(r.base_paid) ? 0 : n(r.surcharge)) + n(r.redress_paid) : n(r.redress_paid),
        created_at: ms(r.declared_at) || core2.now()
      };
    });
    const declIds = await idMap(T.decl);
    await copy(has2, "jdev_irs_tax_settlements", T.settlements, (r) => {
      const taxId = declIds.get(String(r.tax_id));
      if (!taxId) return null;
      return {
        tax_id: taxId,
        job: r.job,
        job_label: r.job_label || r.job,
        week: String(r.week),
        agent_identifier: r.agent_identifier || "",
        agent_name: r.agent_name || "",
        original: json(r.original),
        corrected: json(r.corrected),
        original_tax: n(r.original_tax),
        corrected_tax: n(r.corrected_tax),
        evaded: n(r.evaded),
        level: n(r.level) || 1,
        applied_level: n(r.applied_level) || n(r.level) || 1,
        penalty_rate: n(r.penalty_rate),
        penalty: n(r.penalty),
        doubled: flag(r.doubled),
        ban_until: ms(r.ban_until),
        reason: String(r.reason || "").slice(0, 500),
        created_at: ms(r.created_at) || core2.now()
      };
    });
    await copy(has2, "jdev_irs_tax_books", T.books, async (r) => await store.findOne(T.books, { job: r.job }) ? null : {
      job: r.job,
      url: String(r.url || "").slice(0, 300),
      login: r.login || null,
      password: r.password || null,
      set_by: r.set_by || "",
      set_name: r.set_name || "",
      set_at: ms(r.set_at) || 0
    });
    await copy(has2, "jdev_irs_documents", T.docs, (r) => ({
      job: r.business,
      job_label: r.business_label || r.business,
      kind: F.docKinds()[r.kind] ? r.kind : "other",
      title: String(r.title || "Document").slice(0, 150),
      body: docBody(r.body || r.note || "") || null,
      url: r.url || null,
      ref_type: r.warrant_id ? "legacy_warrant" : null,
      ref_id: r.warrant_id ? String(r.warrant_id) : null,
      sent_by: r.sent_by || "",
      sent_name: r.sent_name || "",
      sent_service: "M.C.C.A — Pôle finance",
      read_at: ms(r.read_at),
      read_name: r.read_name || null,
      created_at: ms(r.sent_at) || core2.now()
    }));
    await copy(has2, "jdev_irs_tax_setting_requests", T.requests, (r) => ({
      number: `BAR-ANCIEN-${r.id}`,
      day: n(r.day) || 1,
      mode: r.mode === "progressive" ? "progressive" : "flat",
      rate: n(r.rate),
      brackets: brackets(r.brackets),
      reason: "Reprise jdev_irs",
      requested_by: r.requested_by || "",
      requested_name: r.requested_name || "",
      status: r.status === "accepted" || r.status === "refused" ? r.status : "cancelled",
      decided_by: r.decided_by || null,
      decided_name: r.decided_name || null,
      decided_at: ms(r.decided_at),
      decision: r.decision || null,
      created_at: ms(r.requested_at) || core2.now()
    }));
    await copy(has2, "jdev_irs_subsidies", T.subsidies, (r) => {
      const once = r.kind === "once";
      const weeks = once ? 1 : r.weeks_left === null || r.weeks_left === void 0 ? 0 : n(r.weeks_left) + n(r.paid_count);
      const active = flag(r.active) && !(once && n(r.paid_count) > 0);
      return {
        request_id: null,
        job: r.job,
        job_label: r.job_label || r.job,
        amount: n(r.amount),
        weeks,
        paid_weeks: n(r.paid_count),
        status: active ? "active" : weeks && n(r.paid_count) >= weeks ? "done" : "stopped",
        next_week: r.last_week ? addDays(String(r.last_week), 7) : F.week(),
        number: `SUB-ANCIEN-${r.id}`,
        reason: String(r.reason || "").slice(0, 500),
        total_paid: n(r.total_paid),
        last_week: r.last_week || null,
        last_error: r.last_error || null,
        created_by: r.created_by || "",
        created_name: r.created_name || "",
        ended_at: ms(r.ended_at),
        created_at: ms(r.created_at) || core2.now()
      };
    });
    const subIds = await idMap(T.subsidies);
    await copy(has2, "jdev_irs_subsidy_payments", T.payments, (r) => subIds.get(String(r.subsidy_id)) ? {
      subsidy_id: subIds.get(String(r.subsidy_id)),
      job: r.job,
      job_label: r.job_label || r.job,
      amount: n(r.amount),
      week: String(r.week),
      status: "paid",
      paid_at: ms(r.at),
      created_at: ms(r.at) || core2.now()
    } : null);
    await copy(has2, "jdev_irs_treasury_income", T.income, (r) => ({ week: String(r.week), amount: n(r.amount), at: ms(r.at) || 0 }));
  });
}

// core/modules/fiscal/index.js
async function register2(core2) {
  const F = makeHelpers(core2);
  const docs = registerDocs(core2, F);
  const tax = registerTax(core2, F);
  registerScale(core2, F);
  registerAssoc(core2, F);
  const treasury = registerTreasury(core2, F);
  registerMigration(core2, F);
  core2.on("ready", async () => {
    if (core2.origin === "fivem" && !await core2.store.findOne(T.settings, { k: "scale" })) {
      const { donationCap, ...scale } = await F.settings();
      await F.saveSetting("scale", scale);
    }
  });
  core2.fiscal = {
    settings: F.settings,
    info: tax.info,
    requestPayment: tax.requestPayment,
    sweepLateFees: tax.sweepLateFees,
    sweepMissing: tax.sweepMissing,
    sweepSubsidies: treasury.sweepSubsidies,
    treasurySync: treasury.sync,
    ledger: treasury.ledger,
    createSubsidyFromRequest: treasury.createFromRequest,
    sendDocument: docs.send
  };
}

// core/modules/justice/shared.js
var import_node_crypto2 = __toESM(require("node:crypto"), 1);
var PC_WEB6 = ["pc", "web"];
var ALL = ["pc", "tablet", "web"];
var DEFAULT_STATUTS = ["Auto-entrepreneur", "Micro-entreprise", "Entreprise", "Association"];
var DEFAULT_SECTORS = [
  { id: "restauration", label: "Restauration" },
  { id: "garage", label: "Garage / mécanique" },
  { id: "immobilier", label: "Immobilier" },
  { id: "divertissement", label: "Divertissement" },
  { id: "commerce", label: "Commerce" },
  { id: "transport", label: "Transport" },
  { id: "securite", label: "Sécurité" },
  { id: "services", label: "Services" },
  { id: "autre", label: "Autre" }
];
var DEFAULT_FIELDS = {
  person: {
    identity: { state: "show" },
    vehicles: { state: "hidden" },
    balance: { state: "warrant", right: "any" },
    transactions: { state: "warrant", right: "transactions" }
  },
  business: {
    employees: { state: "show" },
    vehicles: { state: "warrant", right: "any" },
    balance: { state: "show" },
    transactions: { state: "warrant", right: "transactions" }
  }
};
var DEFAULT_DURATIONS = [24, 48, 72, 168, 336];
var COMPANY_STATUS = { active: "En activité", suspended: "Suspendue", closed: "Fermée" };
var list = (v) => Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [];
function registryCfg(core2) {
  const r = core2.cfg("Registry", {}) || {};
  const statuts2 = list(r.statuts).map(String).filter(Boolean);
  const sectors2 = list(r.sectors).map((s) => typeof s === "string" ? { id: fold(s).replace(/[^a-z0-9]+/g, "_"), label: s } : { id: String(s.id || ""), label: String(s.label || s.id || "") }).filter((s) => s.id);
  const st = statuts2.length ? statuts2 : DEFAULT_STATUTS;
  const se = sectors2.length ? sectors2 : DEFAULT_SECTORS;
  return {
    statuts: st,
    sectors: se,
    defaultStatut: st.includes(r.defaultStatut) ? r.defaultStatut : st.includes("Entreprise") ? "Entreprise" : st[0],
    defaultSector: se.some((s) => s.id === r.defaultSector) ? r.defaultSector : se.some((s) => s.id === "autre") ? "autre" : se[se.length - 1].id,
    syncMinutes: Math.max(1, Number(r.syncMinutes) || 5)
  };
}
var sectorLabel = (core2, id2) => (registryCfg(core2).sectors.find((s) => s.id === id2) || {}).label || (id2 ? id2 : "—");
function durations(core2) {
  const d = list(core2.cfg("WarrantDurations", null)).map(Number).filter((n3) => Number.isInteger(n3) && n3 > 0);
  return d.length ? d : DEFAULT_DURATIONS;
}
function fieldState(core2, kind, field) {
  const cfg = core2.cfg("Fields", null);
  const own = cfg && cfg[kind] ? cfg[kind] : null;
  let f = own ? own[field] : void 0;
  if (!f && own && (field === "balance" || field === "transactions")) f = own.accounts;
  if (!f && !own) f = DEFAULT_FIELDS[kind] && DEFAULT_FIELDS[kind][field];
  const state = f && ["show", "warrant", "hidden"].includes(f.state) ? f.state : "hidden";
  const right = f && ["any", "transactions", "freeze"].includes(f.right) ? f.right : "any";
  return { state, right };
}
function fieldAllowed(core2, kind, field, txWarrant, freezeWarrant) {
  const { state, right } = fieldState(core2, kind, field);
  if (state === "show") return true;
  if (state === "hidden") return false;
  if (right === "transactions") return !!txWarrant;
  if (right === "freeze") return !!freezeWarrant;
  return !!(txWarrant || freezeWarrant);
}
var fieldLocked = (core2, kind, field, tx, fr) => fieldState(core2, kind, field).state === "warrant" && !fieldAllowed(core2, kind, field, tx, fr);
var companyId = (job) => "CO" + import_node_crypto2.default.createHash("sha256").update(String(job)).digest("hex").slice(0, 24);
var JOB_RE = /^[A-Za-z0-9_.-]{1,60}$/;
function jobName(v, label = "Entreprise") {
  const s = str(v, 60, { required: true, label });
  if (!JOB_RE.test(s)) fail(`${label} invalide.`);
  return s;
}
var targetType = (v) => oneOf(v, ["person", "business"], "Type de cible");
function isRegistryJob(core2, name) {
  if (!name) return false;
  const biz = core2.cfg("Business", {}) || {};
  if ((biz.exempt || {})[name] || (biz.ignored || {})[name]) return false;
  if (name === core2.cfg("Gov.job", "gouvernement")) return false;
  return true;
}
function cleanPhone(v, label = "Numéro") {
  const s = str(v, 30, { label }).replace(/[\s.\-()/]/g, "");
  if (!s) return "";
  if (!/^\+?\d{3,15}$/.test(s)) fail(`${label} invalide (chiffres uniquement).`);
  return s;
}
function warrantState(w, t) {
  if (!w) return "none";
  if (w.revoked) return "revoked";
  return Number(w.expires_at) > t ? "active" : "expired";
}
function decorateWarrant(w, t) {
  return w && { ...w, state: warrantState(w, t), remaining_ms: Math.max(0, Number(w.expires_at) - t) };
}
async function activeWarrants(core2, type, id2) {
  const rows = await core2.store.query(
    "SELECT * FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND target_type = ? AND target_id = ? AND expires_at > ? ORDER BY expires_at DESC",
    [type, id2, core2.now()]
  );
  return core2.store.decodeAll("orion_warrants", rows);
}
var pick = (ws, right) => ws.find((w) => right === "transactions" ? w.can_transactions : w.can_freeze) || null;
var hasTable = (name) => REGISTRY.has(name);
async function bossesOf(core2, job) {
  const jobs = await core2.jobs();
  const j = jobs.get(job);
  if (!j) return [];
  const emps = await core2.game.listEmployees(job);
  const biz = core2.cfg("Business", {}) || {};
  return emps.filter((c) => isBossGrade(j, c.grade, c.grade_name, c.grade_label, biz));
}
var fullName = (c) => c ? `${c.firstname || ""} ${c.lastname || ""}`.trim() || c.identifier : "";
function gradeLabelOf(jobs, job, grade, fallback = "") {
  const j = jobs.get(job);
  const g = j && (j.grades || []).find((x) => Number(x.grade) === Number(grade));
  return g && g.label || fallback || String(grade ?? "");
}

// core/modules/justice/registry.js
var PROPOSABLE = ["statut", "sector", "lawyer", "address", "phone", "boss_phone", "public_note"];
var FIELD_LABELS = {
  statut: "Statut juridique",
  sector: "Secteur d'activité",
  lawyer: "Avocat désigné",
  address: "Adresse",
  phone: "Téléphone de l'entreprise",
  boss_phone: "Téléphone du patron",
  public_note: "Compte rendu public",
  status: "Situation",
  registered_at: "Date d'enregistrement"
};
function registry(core2) {
  const { store } = core2;
  const getCompany = (job) => store.findOne("orion_companies", { job });
  function cleanField(k, v) {
    const cfg = registryCfg(core2);
    switch (k) {
      case "statut": {
        const s = str(v, 40);
        if (s && !cfg.statuts.includes(s)) core2.fail("Statut juridique invalide.");
        return s;
      }
      case "sector": {
        const s = str(v, 40);
        if (!cfg.sectors.some((x) => x.id === s)) core2.fail("Secteur d'activité invalide.");
        return s;
      }
      case "lawyer":
        return str(v, 150);
      case "address":
        return str(v, 200);
      case "phone":
        return cleanPhone(v, "Téléphone de l'entreprise");
      case "boss_phone":
        return cleanPhone(v, "Téléphone du patron");
      case "public_note":
        return str(v, 1e3, { multiline: true });
      case "status":
        return oneOf(v, Object.keys(COMPANY_STATUS), "Situation");
      case "registered_at": {
        const d = date(v);
        return d ? parseYmd(d) : null;
      }
      default:
        return core2.fail("Champ inconnu.");
    }
  }
  function publicCompany(c) {
    if (!c) return null;
    return {
      job: c.job,
      label: c.label || c.job,
      statut: c.statut || "",
      sector: c.sector || "",
      sectorLabel: sectorLabel(core2, c.sector),
      status: c.status,
      statusLabel: COMPANY_STATUS[c.status] || c.status,
      address: c.address || "",
      phone: c.phone || "",
      lawyer: c.lawyer || "",
      registered_at: c.registered_at || null,
      public_note: c.public_note || ""
    };
  }
  async function emitUpdated(c) {
    if (c) await core2.emit("company.updated", { company: c });
  }
  async function ensureCompany(job, label, extra = {}) {
    const cur = await store.findOne("orion_companies", { job }, { withDeleted: true });
    if (cur && !cur.deleted) return { company: cur, created: false };
    if (cur) {
      await store.db.execute("UPDATE orion_companies SET deleted = 0 WHERE id = ?", [cur.id]);
      return { company: await store.update("orion_companies", cur.id, { label: label || cur.label, ...extra }), created: false };
    }
    const cfg = registryCfg(core2);
    const row = {
      id: companyId(job),
      job,
      label: label || job,
      statut: cfg.defaultStatut,
      sector: cfg.defaultSector,
      status: "active",
      registered_at: core2.now(),
      meta: { auto: true },
      ...extra
    };
    try {
      return { company: await store.insert("orion_companies", row), created: true };
    } catch (e) {
      const again = await getCompany(job);
      if (again) return { company: again, created: false };
      throw e;
    }
  }
  async function syncRegistry() {
    const jobs = await core2.jobs(true);
    const existing = new Map((await store.find("orion_companies", {})).map((c) => [c.job, c]));
    let created = 0, updated = 0;
    for (const j of jobs.values()) {
      if (!isRegistryJob(core2, j.name)) continue;
      const cur = existing.get(j.name);
      if (!cur) {
        const r = await ensureCompany(j.name, j.label || j.name);
        if (r.created) {
          created++;
          await emitUpdated(r.company);
        }
      } else if (j.label && cur.label !== j.label) {
        const c = await store.update("orion_companies", cur.id, { label: j.label });
        updated++;
        await emitUpdated(c);
      }
    }
    if (created) core2.log.info && core2.log.info(`[orion] registre : ${created} fiche(s) créée(s)`);
    return { created, updated };
  }
  async function notifyBosses2(job, title, body, link = "app:business.registry") {
    for (const b of await bossesOf(core2, job)) await core2.notify(b.identifier, title, body, { link });
  }
  core2.rpc("registry.config", { need: "any" }, async () => {
    const cfg = registryCfg(core2);
    return {
      statuts: cfg.statuts,
      sectors: cfg.sectors,
      statusLabels: COMPANY_STATUS,
      durations: durations(core2),
      fields: Object.fromEntries(["person", "business"].map((k) => [k, Object.fromEntries(["identity", "employees", "vehicles", "balance", "transactions"].map((f) => [f, fieldState(core2, k, f)]))])),
      proposable: PROPOSABLE,
      fieldLabels: FIELD_LABELS
    };
  });
  core2.rpc("registry.directory", { need: "any" }, async (ctx, p) => {
    const q2 = str(p.q, 60).toLowerCase();
    const sector = str(p.sector, 40);
    const rows = await store.find("orion_companies", { status: ["active", "suspended"] }, { order: "label" });
    return rows.filter((c) => (!sector || c.sector === sector) && (!q2 || `${c.label} ${c.job}`.toLowerCase().includes(q2))).map(publicCompany);
  });
  core2.rpc("registry.public", { need: "any" }, async (ctx, p) => {
    const c = await getCompany(jobName(p.job));
    if (!c) core2.fail("Entreprise introuvable.");
    return publicCompany(c);
  });
  core2.mirror.register("company_public", async (refId) => {
    const ref = String(refId || "");
    const c = await store.get("orion_companies", ref) || await getCompany(ref);
    if (!c) return null;
    const pub = publicCompany(c);
    const jobs = await core2.jobs();
    const j = jobs.get(c.job);
    return { ...pub, employees: j ? Number(j.employees) || 0 : null };
  });
  core2.rpc("registry.companies", { need: "mcca.view", devices: ALL }, async (ctx, p) => {
    const q2 = str(p.q, 60).toLowerCase();
    const statut = str(p.statut, 40), sector = str(p.sector, 40), status = str(p.status, 12);
    const rows = (await store.find("orion_companies", {}, { order: "label" })).filter((c) => (!statut || c.statut === statut) && (!sector || c.sector === sector) && (!status || c.status === status) && (!q2 || `${c.label} ${c.job} ${c.lawyer} ${c.phone}`.toLowerCase().includes(q2)));
    const t = core2.now();
    const w = await store.query("SELECT target_id, MAX(can_transactions) AS tx, MAX(can_freeze) AS fr FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND target_type = 'business' AND expires_at > ? GROUP BY target_id", [t]);
    const wm = new Map(w.map((r) => [r.target_id, r]));
    const s = await store.query("SELECT target_id FROM orion_seizures WHERE deleted = 0 AND active = 1 AND target_type = 'business'");
    const sm = new Set(s.map((r) => r.target_id));
    const pr = await store.query("SELECT job, COUNT(*) AS n FROM orion_company_proposals WHERE deleted = 0 AND status = 'pending' GROUP BY job");
    const pm = new Map(pr.map((r) => [r.job, Number(r.n)]));
    const jobs = await core2.jobs();
    return rows.map((c) => ({
      ...publicCompany(c),
      boss_phone: c.boss_phone || "",
      employees: jobs.get(c.job) ? Number(jobs.get(c.job).employees) || 0 : null,
      warrant: wm.has(c.job) ? { transactions: !!Number(wm.get(c.job).tx), freeze: !!Number(wm.get(c.job).fr) } : null,
      seized: sm.has(c.job),
      proposals: pm.get(c.job) || 0
    }));
  });
  core2.rpc("registry.lookup", { need: "mcca.view", devices: ALL }, async (ctx, p) => {
    const c = await getCompany(jobName(p.job));
    if (!c) core2.fail("Entreprise introuvable.");
    const jobs = await core2.jobs();
    const ws = await activeWarrants(core2, "business", c.job);
    const seized = await store.findOne("orion_seizures", { target_type: "business", target_id: c.job, active: 1 });
    const bosses = (await bossesOf(core2, c.job)).map((b) => ({ name: fullName(b), grade: b.grade_label || "", phone: b.phone || "" }));
    await core2.audit(ctx, "lookup_business", { target: c.label, details: "Recherche entreprise (tablette)", refType: "company", refId: c.id });
    return {
      ...publicCompany(c),
      boss_phone: c.boss_phone || "",
      bosses,
      employees: jobs.get(c.job) ? Number(jobs.get(c.job).employees) || 0 : null,
      warrant: ws.length ? { transactions: !!pick(ws, "transactions"), freeze: !!pick(ws, "freeze"), expires_at: ws[0].expires_at } : null,
      seized: !!seized
    };
  });
  core2.rpc("registry.company", { need: "mcca.view", devices: PC_WEB6 }, async (ctx, p) => {
    const job = jobName(p.job);
    const c = await getCompany(job);
    if (!c) core2.fail("Entreprise introuvable.");
    const t = core2.now();
    const jobs = await core2.jobs(true);
    const j = jobs.get(job) || null;
    const ws = await activeWarrants(core2, "business", job);
    const tx = pick(ws, "transactions"), fr = pick(ws, "freeze");
    const res = {
      company: { ...c, book_password: core2.has(ctx.role, "mcca.tax") ? c.book_password : c.book_password ? "••••••" : null },
      public: publicCompany(c),
      esx: j ? { label: j.label, employees: Number(j.employees) || 0, grades: j.grades || [] } : null,
      warrant: tx || fr ? { transactions: !!tx, freeze: !!fr, ids: ws.map((w) => w.id) } : null,
      locks: {},
      canEdit: core2.has(ctx.role, "mcca.tax"),
      canFreeze: core2.has(ctx.role, "mcca.freeze")
    };
    if (fieldAllowed(core2, "business", "employees", tx, fr)) {
      const bossIds = new Set((await bossesOf(core2, job)).map((b) => b.identifier));
      res.employees = (await core2.game.listEmployees(job)).map((e) => ({
        identifier: e.identifier,
        name: fullName(e),
        grade: Number(e.grade) || 0,
        gradeLabel: e.grade_label || gradeLabelOf(jobs, job, e.grade),
        phone: e.phone || "",
        boss: bossIds.has(e.identifier)
      })).sort((a, b) => b.grade - a.grade || a.name.localeCompare(b.name));
    } else res.locks.employees = fieldLocked(core2, "business", "employees", tx, fr);
    if (fieldAllowed(core2, "business", "balance", tx, fr)) res.society = j && j.society_balance !== null && j.society_balance !== void 0 ? Number(j.society_balance) : null;
    else res.locks.balance = fieldLocked(core2, "business", "balance", tx, fr);
    res.locks.vehicles = fieldLocked(core2, "business", "vehicles", tx, fr);
    let txCount = null;
    if (fieldAllowed(core2, "business", "transactions", tx, fr)) {
      const rows = await core2.game.bankTx("business", job, t - 30 * core2.DAY);
      res.transactions = rows.sort((a, b) => b.at - a.at).slice(0, 300);
      txCount = rows.length;
    } else res.locks.transactions = fieldLocked(core2, "business", "transactions", tx, fr);
    res.declarations = [];
    if (hasTable("orion_tax_declarations")) {
      try {
        res.declarations = (await store.query(
          "SELECT id, week, revenue, charges, taxable, tax, surcharge, status, missing, declared_name, declared_at, paid_at FROM orion_tax_declarations WHERE deleted = 0 AND job = ? ORDER BY week DESC LIMIT 12",
          [job]
        )).map((r) => ({ ...r, revenue: Number(r.revenue) || 0, charges: Number(r.charges) || 0, taxable: Number(r.taxable) || 0, tax: Number(r.tax) || 0, surcharge: Number(r.surcharge) || 0, missing: !!Number(r.missing), declared_at: Number(r.declared_at) || null, paid_at: r.paid_at ? Number(r.paid_at) : null }));
      } catch {
        res.declarations = [];
      }
    }
    res.warrants = (await store.find("orion_warrants", { target_type: "business", target_id: job }, { order: "created_at DESC", limit: 30 })).map((w) => decorateWarrant(w, t));
    const s = await store.findOne("orion_seizures", { target_type: "business", target_id: job, active: 1 });
    res.seizure = s ? { ...s, funds: await store.find("orion_seized_funds", { seizure_id: s.id }, { order: "created_at ASC" }) } : null;
    res.proposals = await store.find("orion_company_proposals", { job }, { order: "created_at DESC", limit: 10 });
    await core2.audit(ctx, txCount !== null ? "view_business_transactions" : "view_business", {
      target: c.label,
      details: txCount !== null ? `${txCount} mouvement(s) consulté(s) sous mandat` : fr ? "Fiche consultée (mandat de gel actif)" : "Fiche consultée",
      refType: tx ? "warrant" : "company",
      refId: tx ? tx.id : c.id
    });
    return res;
  });
  core2.rpc("registry.update", { need: "mcca.tax", devices: PC_WEB6 }, async (ctx, p) => {
    const job = jobName(p.job);
    const c = await getCompany(job);
    if (!c) core2.fail("Entreprise introuvable.");
    const patch = {};
    for (const k of [...PROPOSABLE, "status", "registered_at"]) if (k in p) patch[k] = cleanField(k, p[k]);
    if (patch.registered_at === null) delete patch.registered_at;
    const changed = Object.keys(patch).filter((k) => String(patch[k] ?? "") !== String(c[k] ?? ""));
    if (!changed.length) return c;
    const reason = str(p.reason, 500);
    if (changed.includes("status") && patch.status !== "active" && reason.length < 5) core2.fail("Motif obligatoire pour suspendre ou fermer une entreprise.");
    const meta = { ...c.meta || {} };
    if (changed.includes("status")) {
      meta.statusHistory = [...meta.statusHistory || [], { at: core2.now(), from: c.status, to: patch.status, by: ctx.role.name, reason }].slice(-20);
    }
    const upd = await store.update("orion_companies", c.id, { ...Object.fromEntries(changed.map((k) => [k, patch[k]])), meta });
    await core2.audit(ctx, "company_update", {
      target: c.label,
      refType: "company",
      refId: c.id,
      details: changed.map((k) => `${FIELD_LABELS[k] || k} : ${k === "registered_at" ? new Date(patch[k]).toLocaleDateString("fr-FR") : (k === "status" ? COMPANY_STATUS[patch[k]] : patch[k]) || "—"}`).join(" · ") + (reason ? ` — ${reason}` : "")
    });
    if (changed.includes("status")) {
      await notifyBosses2(job, `Registre : ${upd.label} — ${COMPANY_STATUS[upd.status]}`, reason || "La situation de votre entreprise au registre a été mise à jour par le M.C.C.A.");
    }
    await emitUpdated(upd);
    return upd;
  });
  core2.rpc("business.registry.mine", { need: "boss", devices: ALL }, async (ctx) => {
    const job = ctx.role.boss.job;
    let c = await getCompany(job);
    if (!c && core2.origin === "fivem" && isRegistryJob(core2, job)) c = (await ensureCompany(job, ctx.role.boss.label)).company;
    const proposals = await store.find("orion_company_proposals", { job }, { order: "created_at DESC", limit: 15 });
    return {
      company: c ? { ...publicCompany(c), boss_phone: c.boss_phone || "", book_url: c.book_url || "", book_login: c.book_login || "", hasBookPassword: !!c.book_password } : null,
      proposals,
      pending: proposals.find((x) => x.status === "pending") || null
    };
  });
  core2.rpc("business.registry.propose", { need: "boss", devices: ALL }, async (ctx, p) => {
    const job = ctx.role.boss.job;
    const c = await getCompany(job);
    if (!c) core2.fail("La fiche de votre entreprise n'est pas encore créée au registre.");
    if (c.status === "closed") core2.fail("Entreprise fermée au registre : contactez le M.C.C.A.");
    const input = p.changes && typeof p.changes === "object" && !Array.isArray(p.changes) ? p.changes : {};
    const changes = {}, previous = {};
    for (const k of PROPOSABLE) {
      if (!(k in input)) continue;
      const v = cleanField(k, input[k]);
      if (String(v ?? "") !== String(c[k] ?? "")) {
        changes[k] = v;
        previous[k] = c[k] ?? "";
      }
    }
    if (!Object.keys(changes).length) core2.fail("Aucune modification par rapport à la fiche actuelle.");
    const message = str(p.message, 1e3, { multiline: true });
    const pending = await store.findOne("orion_company_proposals", { job, status: "pending" });
    let row;
    if (pending) {
      row = await store.update("orion_company_proposals", pending.id, { changes, previous, message, proposer_identifier: ctx.identifier, proposer_name: ctx.role.name }, { status: "pending" });
      if (!row) core2.fail("La proposition précédente vient d'être traitée : réessayez.");
    } else {
      row = await store.insert("orion_company_proposals", { job, job_label: c.label, proposer_identifier: ctx.identifier, proposer_name: ctx.role.name, changes, previous, message, status: "pending" });
    }
    await core2.audit(ctx, "company_propose", { target: c.label, details: Object.keys(changes).map((k) => FIELD_LABELS[k]).join(", "), refType: "company", refId: c.id });
    return row;
  });
  core2.rpc("business.registry.cancel", { need: "boss", devices: ALL }, async (ctx, p) => {
    const pr = await store.get("orion_company_proposals", id(p.id));
    if (!pr || pr.job !== ctx.role.boss.job) core2.fail("Proposition introuvable.");
    const r = await store.update("orion_company_proposals", pr.id, { status: "cancelled", decided_at: core2.now(), decided_name: ctx.role.name }, { status: "pending" });
    if (!r) core2.fail("Proposition déjà traitée.");
    return r;
  });
  core2.rpc("business.registry.setBook", { need: "boss", devices: ALL }, async (ctx, p) => {
    const job = ctx.role.boss.job;
    const c = await getCompany(job);
    if (!c) core2.fail("La fiche de votre entreprise n'est pas encore créée au registre.");
    const hosts = core2.cfg("Registry.bookHosts", null) || ["docs.google.com"];
    const u = url(p.url, { allowedHosts: Array.isArray(hosts) ? hosts : Object.values(hosts), label: "Lien du livre de comptes" });
    const patch = { book_url: u || null, book_login: str(p.login, 100) || null };
    if (typeof p.password === "string" && p.password !== "") patch.book_password = str(p.password, 200);
    if (!u) {
      patch.book_login = null;
      patch.book_password = null;
    }
    const upd = await store.update("orion_companies", c.id, patch);
    await core2.audit(ctx, "company_book", { target: c.label, details: u ? "Livre de comptes renseigné" : "Livre de comptes retiré", refType: "company", refId: c.id });
    await emitUpdated(upd);
    return { ok: true };
  });
  core2.rpc("registry.proposals", { need: "mcca.view", devices: PC_WEB6 }, async (ctx, p) => {
    const status = str(p.status, 12) || "pending";
    return store.find("orion_company_proposals", status === "all" ? {} : { status }, { order: "created_at DESC", limit: 200 });
  });
  core2.rpc("registry.proposals.decide", { need: "mcca.tax", devices: PC_WEB6 }, async (ctx, p) => {
    const pr = await store.get("orion_company_proposals", id(p.id));
    if (!pr) core2.fail("Proposition introuvable.");
    const accept = bool(p.accept);
    const decision = str(p.decision, 1e3, { multiline: true });
    if (!accept && decision.length < 5) core2.fail("Motif du refus obligatoire.");
    const c = await getCompany(pr.job);
    if (!c) core2.fail("Entreprise introuvable.");
    let patch = {};
    if (accept) {
      const keep = Array.isArray(p.fields) ? p.fields.map(String) : Object.keys(pr.changes || {});
      for (const k of Object.keys(pr.changes || {})) if (PROPOSABLE.includes(k) && keep.includes(k)) patch[k] = cleanField(k, pr.changes[k]);
      if (!Object.keys(patch).length) core2.fail("Aucun champ retenu.");
    }
    const r = await store.update("orion_company_proposals", pr.id, {
      status: accept ? "accepted" : "refused",
      decided_by: ctx.identifier,
      decided_name: ctx.role.name,
      decided_at: core2.now(),
      decision
    }, { status: "pending" });
    if (!r) core2.fail("Proposition déjà traitée.");
    let upd = c;
    if (accept) upd = await store.update("orion_companies", c.id, patch);
    await core2.audit(ctx, accept ? "company_propose_accept" : "company_propose_refuse", {
      target: c.label,
      details: accept ? Object.keys(patch).map((k) => `${FIELD_LABELS[k]} : ${patch[k] || "—"}`).join(" · ") : decision,
      refType: "company",
      refId: c.id
    });
    await core2.notify(
      pr.proposer_identifier,
      accept ? "Correction de fiche acceptée" : "Correction de fiche refusée",
      accept ? `Votre fiche ${c.label} a été mise à jour par le M.C.C.A.${decision ? " " + decision : ""}` : decision,
      { link: "app:business.registry" }
    );
    if (accept) await emitUpdated(upd);
    return r;
  });
  async function applyCase(cs, caseType2) {
    if (!cs || cs.status !== "accepted") return null;
    const kind = caseType2 && caseType2.registry || { company_create: "create", company_takeover: "takeover" }[cs.type] || null;
    if (!["create", "takeover", "association"].includes(kind)) return null;
    const isTakeover = kind === "takeover";
    const f = cs.fields && typeof cs.fields === "object" ? cs.fields : {};
    const job = String(f.job || cs.business_job || "").trim();
    if (!job || !/^[A-Za-z0-9_.-]{1,60}$/.test(job)) {
      core2.log.warn && core2.log.warn(`[orion] dossier ${cs.number} : métier absent ou invalide, registre non mis à jour`);
      return null;
    }
    const cfg = registryCfg(core2);
    const jobs = await core2.jobs();
    const statut = cfg.statuts.includes(f.statut) ? f.statut : null;
    const sector = cfg.sectors.find((s) => s.id === f.sector || s.label === f.sector);
    const label = str(f.label || f.name || "", 100) || jobs.get(job) && jobs.get(job).label || null;
    const owner = { identifier: str(f.owner || cs.applicant_identifier || "", 100), name: str(f.owner_name || f.ownerName || cs.applicant_name || "", 150) };
    const { company: cur } = await ensureCompany(job, label || job, {
      ...statut ? { statut } : {},
      ...sector ? { sector: sector.id } : {},
      meta: { auto: false }
    });
    const meta = { ...cur.meta || {} };
    meta.auto = false;
    meta.cases = [...(meta.cases || []).filter((x) => x.number !== cs.number), { number: cs.number, type: cs.type, at: cs.decided_at || core2.now() }].slice(-20);
    if (isTakeover) meta.takeovers = [...meta.takeovers || [], { at: cs.decided_at || core2.now(), from: meta.owner || null, to: owner, case: cs.number }].slice(-20);
    if (owner.identifier || owner.name) meta.owner = owner;
    const patch = { meta, status: "active" };
    if (statut) patch.statut = statut;
    if (sector) patch.sector = sector.id;
    if (label && label !== cur.label && !jobs.get(job)) patch.label = label;
    for (const k of ["address", "lawyer"]) if (f[k]) patch[k] = str(f[k], k === "address" ? 200 : 150);
    for (const k of ["phone", "boss_phone"]) if (f[k]) {
      try {
        patch[k] = cleanPhone(f[k]);
      } catch {
      }
    }
    if (!isTakeover && !(cur.meta && cur.meta.cases && cur.meta.cases.length)) patch.registered_at = cs.decided_at || core2.now();
    const upd = await store.update("orion_companies", cur.id, patch);
    await core2.audit(core2.SYSTEM, isTakeover ? "company_takeover_case" : "company_create_case", {
      target: upd.label,
      details: `Dossier ${cs.number} accepté${owner.name ? ` — ${owner.name}` : ""}`,
      refType: "company",
      refId: upd.id
    });
    await emitUpdated(upd);
    return upd;
  }
  core2.on("case.decided", async ({ case: cs, caseType: caseType2 } = {}) => {
    await applyCase(cs, caseType2);
  });
  async function setBook(job, { url: url2 = null, login = null, password } = {}, ctx = core2.SYSTEM) {
    const c = await getCompany(job);
    if (!c) return null;
    const patch = { book_url: url2 || null, book_login: login || null };
    if (password !== void 0) patch.book_password = password || null;
    const upd = await store.update("orion_companies", c.id, patch);
    await core2.audit(ctx, "company_book", { target: c.label, details: url2 ? "Livre de comptes renseigné" : "Livre de comptes retiré", refType: "company", refId: c.id });
    await emitUpdated(upd);
    return upd;
  }
  core2.every("registry-sync", registryCfg(core2).syncMinutes * 6e4, syncRegistry, "fivem");
  core2.on("ready", async () => {
    if (core2.origin === "fivem") await syncRegistry();
  });
  return { getCompany, ensureCompany, syncRegistry, publicCompany, applyCase, setBook, notifyBosses: notifyBosses2, cleanField, int };
}

// core/modules/justice/people.js
function people(core2) {
  const { store } = core2;
  core2.rpc("registry.people", { need: "mcca.view", devices: PC_WEB6 }, async (ctx, p) => {
    const q2 = str(p.q, 60);
    if (q2.length < 2) return [];
    const jobs = await core2.jobs();
    const rows = await core2.game.searchCharacters(q2, 30);
    await core2.audit(ctx, "search_person", { target: q2, details: `${rows.length} résultat(s)` });
    return rows.slice(0, 30).map((c) => ({
      identifier: c.identifier,
      name: fullName(c),
      dob: c.dob || "",
      job: c.job,
      jobLabel: (jobs.get(c.job) || {}).label || c.job
    }));
  });
  core2.rpc("registry.person", { need: "mcca.view", devices: PC_WEB6 }, async (ctx, p) => {
    const identifier = str(p.identifier, 100, { required: true, label: "Personne" });
    const c = await core2.game.getCharacter(identifier);
    if (!c) core2.fail("Personne introuvable.");
    const t = core2.now();
    const jobs = await core2.jobs();
    const ws = await activeWarrants(core2, "person", identifier);
    const tx = pick(ws, "transactions"), fr = pick(ws, "freeze");
    const name = fullName(c);
    const res = {
      identifier,
      name,
      locks: {},
      warrant: tx || fr ? { transactions: !!tx, freeze: !!fr } : null,
      canFreeze: core2.has(ctx.role, "mcca.freeze")
    };
    if (fieldAllowed(core2, "person", "identity", tx, fr)) {
      res.identity = {
        firstname: c.firstname || "",
        lastname: c.lastname || "",
        dob: c.dob || "",
        sex: c.sex || "",
        phone: c.phone || "",
        job: c.job || "",
        jobLabel: (jobs.get(c.job) || {}).label || c.job || "",
        grade: gradeLabelOf(jobs, c.job, c.grade, c.grade_label)
      };
    } else res.locks.identity = fieldLocked(core2, "person", "identity", tx, fr);
    if (fieldAllowed(core2, "person", "balance", tx, fr)) res.bank = Number(c.bank) || 0;
    else res.locks.balance = fieldLocked(core2, "person", "balance", tx, fr);
    res.locks.vehicles = fieldLocked(core2, "person", "vehicles", tx, fr);
    let txCount = null;
    if (fieldAllowed(core2, "person", "transactions", tx, fr)) {
      const rows = await core2.game.bankTx("person", identifier, t - 30 * core2.DAY);
      res.transactions = rows.sort((a, b) => b.at - a.at).slice(0, 300);
      txCount = rows.length;
    } else res.locks.transactions = fieldLocked(core2, "person", "transactions", tx, fr);
    res.warrants = (await store.find("orion_warrants", { target_type: "person", target_id: identifier }, { order: "created_at DESC", limit: 30 })).map((w2) => decorateWarrant(w2, t));
    const s = await store.findOne("orion_seizures", { target_type: "person", target_id: identifier, active: 1 });
    res.seizure = s ? { ...s, funds: await store.find("orion_seized_funds", { seizure_id: s.id }, { order: "created_at ASC" }) } : null;
    const w = tx || fr;
    await core2.audit(ctx, txCount !== null ? "view_person_accounts" : "view_person", {
      target: `${name} — ${identifier}`,
      details: txCount !== null ? `${txCount} mouvement(s) consulté(s) sous mandat` : res.bank !== void 0 ? w ? "Solde consulté sous mandat" : "Identité et solde consultés" : "Sans mandat : identité uniquement",
      refType: w ? "warrant" : null,
      refId: w ? w.id : null
    });
    return res;
  });
}

// core/modules/justice/warrants.js
var HOUR = 36e5;
function warrants(core2, reg) {
  const { store } = core2;
  async function targetLabel(type, id2) {
    if (type === "person") {
      const c2 = await core2.game.getCharacter(id2);
      return c2 ? fullName(c2) : null;
    }
    const c = await reg.getCompany(id2);
    if (c) return c.label || c.job;
    const j = (await core2.jobs()).get(id2);
    return j ? j.label || j.name : null;
  }
  function hoursOf(v) {
    const h = int(v, { min: 1, max: 1e5, label: "Durée" });
    if (!durations(core2).includes(h)) core2.fail("Durée invalide.");
    return h;
  }
  async function investigationOf(v) {
    if (v === void 0 || v === null || v === "") return null;
    const iid = id(v, "Enquête");
    if (hasTable("orion_investigations")) {
      const inv = await store.get("orion_investigations", iid).catch(() => null);
      if (!inv) core2.fail("Enquête introuvable.");
    }
    return iid;
  }
  async function judges() {
    const out = /* @__PURE__ */ new Map();
    for (const j of core2.cfg("Judges", []) || []) {
      if (!j || !j.job) continue;
      for (const c of await core2.game.listEmployees(j.job)) {
        if (!j.grades || (Array.isArray(j.grades) ? j.grades : Object.values(j.grades)).includes(c.grade_name)) out.set(c.identifier, c);
      }
    }
    return [...out.values()];
  }
  function readDoc(p) {
    const mode = ["url", "text"].includes(p.docMode) ? p.docMode : "none";
    if (mode === "url") {
      const url2 = str(p.docUrl, 500, { required: true, label: "Lien du document" });
      if (!/^https:\/\/(docs|drive)\.google\.com\/[^\s"'<>]+$/i.test(url2)) core2.fail("Le lien doit être un lien Google Docs / Drive (https://docs.google.com/…).");
      return { doc_mode: "url", doc_url: url2, doc_body: null };
    }
    if (mode === "text") {
      const body = str(p.docBody, 2e4, { multiline: true, label: "Texte du mandat" });
      if (body.trim().length < 10) core2.fail("Texte du mandat trop court.");
      return { doc_mode: "text", doc_url: null, doc_body: body };
    }
    return { doc_mode: "none", doc_url: null, doc_body: null };
  }
  const rightsText = (tx, fr) => [tx && "transactions", fr && "gel des avoirs"].filter(Boolean).join(" + ");
  async function issue(ctx, { type, targetId, label, tx, fr, hours, reason, reference, investigationId, requestId = null, doc = {} }) {
    const number = await store.nextNumber("MAN");
    const w = await store.insert("orion_warrants", {
      number,
      target_type: type,
      target_id: targetId,
      target_label: label,
      can_transactions: tx,
      can_freeze: fr,
      reason,
      reference,
      judge_identifier: ctx.identifier,
      judge_name: ctx.role.name,
      expires_at: core2.now() + hours * HOUR,
      revoked: false,
      investigation_id: investigationId,
      hours,
      request_id: requestId,
      expired_notified: false,
      ...doc
    });
    await core2.audit(ctx, "warrant_create", { target: label, details: `${number} : ${rightsText(tx, fr)} pendant ${hours} h — ${reason}`, refType: "warrant", refId: w.id });
    await core2.emit("warrant.created", { warrant: w });
    return w;
  }
  core2.rpc("warrants.list", { need: "staff", devices: ALL }, async (ctx, p) => {
    const t = core2.now();
    const filter = str(p.filter, 10) || "active";
    const cond = ["deleted = 0"];
    const params = [];
    if (filter === "active") {
      cond.push("revoked = 0 AND expires_at > ?");
      params.push(t);
    } else if (filter === "expired") {
      cond.push("revoked = 0 AND expires_at <= ?");
      params.push(t);
    } else if (filter === "revoked") cond.push("revoked = 1");
    if (p.targetType) {
      cond.push("target_type = ?");
      params.push(targetType(p.targetType));
    }
    if (p.targetId) {
      cond.push("target_id = ?");
      params.push(str(p.targetId, 100));
    }
    if (p.q) {
      const q2 = `%${str(p.q, 60)}%`;
      cond.push("(target_label LIKE ? OR number LIKE ? OR reference LIKE ? OR judge_name LIKE ?)");
      params.push(q2, q2, q2, q2);
    }
    const rows = await store.query(`SELECT * FROM orion_warrants WHERE ${cond.join(" AND ")} ORDER BY created_at DESC LIMIT 300`, params);
    return store.decodeAll("orion_warrants", rows).map((w) => decorateWarrant(w, t));
  });
  core2.rpc("warrants.get", { need: "staff", devices: ALL }, async (ctx, p) => {
    const w = await store.get("orion_warrants", id(p.id));
    if (!w) core2.fail("Mandat introuvable.");
    const t = core2.now();
    const request = w.request_id ? await store.get("orion_warrant_requests", w.request_id) : null;
    const seizures2 = await store.find("orion_seizures", { warrant_id: w.id }, { order: "created_at DESC" });
    let investigation = null;
    if (w.investigation_id && hasTable("orion_investigations") && core2.has(ctx.role, "mcca")) {
      const inv = await store.get("orion_investigations", w.investigation_id).catch(() => null);
      if (inv) investigation = { id: inv.id, number: inv.number, title: inv.title };
    }
    return {
      warrant: decorateWarrant(w, t),
      request,
      seizures: seizures2,
      investigation,
      canRevoke: ctx.role.judge && warrantState(w, t) === "active",
      canTransmit: w.target_type === "business" && warrantState(w, t) === "active" && !w.transmitted_at && !!core2.bizdocs && core2.has(ctx.role, ["mcca.docs", "judge"])
    };
  });
  core2.rpc("warrants.targets", { need: "staff", devices: ALL }, async (ctx, p) => {
    const type = targetType(p.type);
    const q2 = str(p.q, 60).toLowerCase();
    if (type === "business") {
      const rows = await store.find("orion_companies", {}, { order: "label" });
      return rows.filter((c) => !q2 || `${c.label} ${c.job}`.toLowerCase().includes(q2)).slice(0, 50).map((c) => ({ id: c.job, label: c.label || c.job, sub: c.job }));
    }
    if (q2.length < 2) return [];
    return (await core2.game.searchCharacters(q2, 25)).map((c) => ({ id: c.identifier, label: fullName(c), sub: c.dob || c.identifier }));
  });
  core2.rpc("warrants.create", { need: "judge", devices: ALL }, async (ctx, p) => {
    const type = targetType(p.targetType);
    const targetId = str(p.targetId, 100, { required: true, label: "Cible" });
    const hours = hoursOf(p.hours);
    const reason = str(p.reason, 1e3, { multiline: true });
    if (reason.length < 5) core2.fail("Motif obligatoire.");
    const tx = bool(p.transactions), fr = bool(p.freeze);
    if (!tx && !fr) core2.fail("Choisissez au moins un droit.");
    const label = await targetLabel(type, targetId);
    if (!label) core2.fail("Cible introuvable.");
    return issue(ctx, { type, targetId, label, tx, fr, hours, reason, reference: str(p.reference, 60), investigationId: await investigationOf(p.investigationId), doc: readDoc(p) });
  });
  core2.rpc("warrants.revoke", { need: "judge", devices: ALL }, async (ctx, p) => {
    const w = await store.get("orion_warrants", id(p.id));
    if (!w) core2.fail("Mandat introuvable.");
    if (w.revoked) core2.fail("Mandat déjà révoqué.");
    const reason = str(p.reason, 500);
    const upd = await store.update("orion_warrants", w.id, { revoked: true, revoked_at: core2.now(), revoked_name: ctx.role.name, revoke_reason: reason }, { revoked: false });
    if (!upd) core2.fail("Mandat déjà révoqué.");
    await core2.audit(ctx, "warrant_revoke", { target: w.target_label, details: `${w.number}${reason ? " — " + reason : ""}`, refType: "warrant", refId: w.id });
    await core2.emit("warrant.revoked", { warrant: upd });
    const req = w.request_id ? await store.get("orion_warrant_requests", w.request_id) : null;
    if (req) await core2.notify(req.agent_identifier, `Mandat ${w.number} révoqué`, `${w.target_label}${reason ? " — " + reason : ""}`, { link: `app:justice.warrants?id=${w.id}` });
    return decorateWarrant(upd, core2.now());
  });
  core2.rpc("warrants.requests", { need: "staff", devices: ALL }, async (ctx, p) => {
    const status = str(p.status, 12) || "pending";
    const where = status === "all" ? {} : { status };
    if (p.mine) where.agent_identifier = ctx.identifier;
    return store.find("orion_warrant_requests", where, { order: "created_at DESC", limit: 300 });
  });
  core2.rpc("warrants.request", { need: "mcca", devices: ALL }, async (ctx, p) => {
    const type = targetType(p.targetType);
    const targetId = str(p.targetId, 100, { required: true, label: "Cible" });
    const hours = hoursOf(p.hours);
    const reason = str(p.reason, 4e3, { multiline: true });
    if (reason.length < 20) core2.fail("Exposé des motifs trop court (20 caractères minimum).");
    const tx = bool(p.transactions), fr = bool(p.freeze);
    if (!tx && !fr) core2.fail("Choisissez au moins un droit.");
    const label = await targetLabel(type, targetId);
    if (!label) core2.fail("Cible introuvable.");
    const r = await store.insert("orion_warrant_requests", {
      number: await store.nextNumber("DMA"),
      target_type: type,
      target_id: targetId,
      target_label: label,
      want_transactions: tx,
      want_freeze: fr,
      hours,
      reason,
      reference: str(p.reference, 60),
      investigation_id: await investigationOf(p.investigationId),
      agent_identifier: ctx.identifier,
      agent_name: ctx.role.name,
      status: "pending",
      ...readDoc(p)
    });
    await core2.audit(ctx, "request_create", { target: label, details: `${r.number} : ${rightsText(tx, fr)} pendant ${hours} h`, refType: "warrant_request", refId: r.id });
    for (const j of await judges()) {
      await core2.notify(j.identifier, "Nouvelle demande de mandat", `${r.number} — ${label} (${rightsText(tx, fr)}, ${hours} h) par ${ctx.role.name}`, { link: `app:justice.warrants?tab=requests&id=${r.id}` });
    }
    return r;
  });
  core2.rpc("warrants.cancelRequest", { need: "mcca", devices: ALL }, async (ctx, p) => {
    const r = await store.get("orion_warrant_requests", id(p.id));
    if (!r) core2.fail("Demande introuvable.");
    if (r.agent_identifier !== ctx.identifier && !core2.has(ctx.role, "mcca.manage")) core2.fail("Seul le rédacteur peut retirer sa demande.");
    const upd = await store.update("orion_warrant_requests", r.id, { status: "cancelled", decided_at: core2.now(), decision: "Retirée par " + ctx.role.name }, { status: "pending" });
    if (!upd) core2.fail("Demande déjà traitée.");
    await core2.audit(ctx, "request_cancel", { target: r.target_label, details: r.number, refType: "warrant_request", refId: r.id });
    return upd;
  });
  core2.rpc("warrants.decide", { need: "judge", devices: ALL }, async (ctx, p) => {
    const r = await store.get("orion_warrant_requests", id(p.id));
    if (!r) core2.fail("Demande introuvable.");
    if (r.status !== "pending") core2.fail("Demande déjà traitée.");
    const accept = bool(p.accept);
    const decision = str(p.decision, 1e3, { multiline: true });
    if (!accept) {
      if (decision.length < 5) core2.fail("Motif du refus obligatoire.");
      const upd2 = await store.update("orion_warrant_requests", r.id, { status: "refused", judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core2.now(), decision }, { status: "pending" });
      if (!upd2) core2.fail("Demande déjà traitée.");
      await core2.audit(ctx, "request_refuse", { target: r.target_label, details: `${r.number} : ${decision}`, refType: "warrant_request", refId: r.id });
      await core2.notify(r.agent_identifier, `Demande ${r.number} refusée`, decision, { link: `app:justice.warrants?tab=requests&id=${r.id}` });
      return { request: upd2 };
    }
    const hours = p.hours !== void 0 && p.hours !== null && p.hours !== "" ? hoursOf(p.hours) : r.hours;
    const tx = p.transactions !== void 0 ? bool(p.transactions) && r.want_transactions : r.want_transactions;
    const fr = p.freeze !== void 0 ? bool(p.freeze) && r.want_freeze : r.want_freeze;
    if (!tx && !fr) core2.fail("Choisissez au moins un droit.");
    const claimed = await store.update("orion_warrant_requests", r.id, { status: "accepted", judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core2.now(), decision }, { status: "pending" });
    if (!claimed) core2.fail("Demande déjà traitée.");
    const w = await issue(ctx, {
      type: r.target_type,
      targetId: r.target_id,
      label: r.target_label,
      tx,
      fr,
      hours,
      reason: String(r.reason).slice(0, 1e3),
      reference: r.reference || r.number,
      investigationId: r.investigation_id,
      requestId: r.id,
      doc: p.docMode ? readDoc(p) : { doc_mode: r.doc_mode || "none", doc_url: r.doc_url || null, doc_body: r.doc_body || null }
    });
    const upd = await store.update("orion_warrant_requests", r.id, { warrant_id: w.id });
    await core2.audit(ctx, "request_accept", { target: r.target_label, details: `${r.number} acceptée -> ${w.number}${decision ? " : " + decision : ""}`, refType: "warrant", refId: w.id });
    await core2.notify(r.agent_identifier, `Mandat ${w.number} délivré`, `${r.target_label} — ${rightsText(tx, fr)} pendant ${hours} h`, { link: `app:justice.warrants?id=${w.id}` });
    return { request: upd, warrant: decorateWarrant(w, core2.now()) };
  });
  function warrantSheet(w) {
    const exp = new Date(Number(w.expires_at)).toLocaleString("fr-FR");
    return `<h2>Mandat ${esc(w.number)}</h2>
<p><b>Entreprise visée :</b> ${esc(w.target_label)}</p>
<p><b>Délivré par :</b> ${esc(w.judge_name)}, magistrat — <b>le</b> ${esc(new Date(Number(w.created_at)).toLocaleString("fr-FR"))}</p>
<p><b>Valable jusqu'au :</b> ${esc(exp)}</p>
<p><b>Droits accordés au M.C.C.A :</b></p>
<ul>${w.can_transactions ? "<li>Consultation des mouvements bancaires de l'entreprise</li>" : ""}${w.can_freeze ? "<li>Gel et mise sous séquestre des avoirs de l'entreprise</li>" : ""}</ul>
${w.reference ? `<p><b>Référence :</b> ${esc(w.reference)}</p>` : ""}
${w.doc_mode === "text" && w.doc_body ? `<hr><div>${esc(w.doc_body).replace(/\n/g, "<br>")}</div>` : ""}
${w.doc_mode === "url" && w.doc_url ? `<p><b>Document :</b> <a href="${esc(w.doc_url)}" target="_blank" rel="noopener">${esc(w.doc_url)}</a></p>` : ""}
<p><small>Ce mandat vous est notifié par le M.C.C.A — Pôle finance. Pour toute contestation, adressez-vous au Department of Justice.</small></p>`;
  }
  core2.rpc("warrants.transmit", { need: ["mcca.docs", "judge"], devices: ALL }, async (ctx, p) => {
    const w = await store.get("orion_warrants", id(p.id));
    if (!w) core2.fail("Mandat introuvable.");
    if (w.target_type !== "business") core2.fail("Seul un mandat visant une entreprise peut lui être transmis.");
    if (warrantState(w, core2.now()) !== "active") core2.fail("Mandat expiré ou révoqué.");
    if (w.transmitted_at) core2.fail("Ce mandat a déjà été transmis à l'entreprise.");
    if (!core2.bizdocs || typeof core2.bizdocs.send !== "function") core2.fail("L'envoi de documents aux entreprises n'est pas disponible.");
    const claimed = await store.update("orion_warrants", w.id, { transmitted_at: core2.now() }, { transmitted_at: null });
    if (!claimed) core2.fail("Ce mandat a déjà été transmis à l'entreprise.");
    try {
      await core2.bizdocs.send({ job: w.target_id, kind: "warrant", title: `Mandat ${w.number}`, body: warrantSheet(w), url: w.doc_mode === "url" ? w.doc_url : null, refType: "warrant", refId: w.id }, ctx);
    } catch (e) {
      await store.update("orion_warrants", w.id, { transmitted_at: null });
      throw e;
    }
    await core2.audit(ctx, "warrant_send", { target: w.target_label, details: `${w.number} transmis à l'entreprise`, refType: "warrant", refId: w.id });
    return { ok: true };
  });
  async function checkExpirations() {
    const rows = store.decodeAll("orion_warrants", await store.query(
      "SELECT * FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND expired_notified = 0 AND expires_at <= ? LIMIT 200",
      [core2.now()]
    ));
    for (const w of rows) {
      const upd = await store.update("orion_warrants", w.id, { expired_notified: true }, { expired_notified: false });
      if (!upd) continue;
      await core2.audit(core2.SYSTEM, "warrant_expire", { target: w.target_label, details: w.number, refType: "warrant", refId: w.id });
      const req = w.request_id ? await store.get("orion_warrant_requests", w.request_id) : null;
      const who = new Set([w.judge_identifier, req && req.agent_identifier].filter(Boolean));
      for (const id2 of who) await core2.notify(id2, `Mandat ${w.number} expiré`, w.target_label, { link: `app:justice.warrants?id=${w.id}` });
      await core2.emit("warrant.expired", { warrant: upd });
    }
    return rows.length;
  }
  core2.every("warrant-expiry", 6e4, checkExpirations, "fivem");
  return { targetLabel, checkExpirations, issue };
}

// core/modules/justice/seizures.js
var PC = ["pc"];
var FORCE_SWEEP_MS = 10 * 6e4;
function seizures(core2, reg) {
  const { store } = core2;
  const emit2 = async (s) => {
    if (s) await core2.emit("seizure.changed", { seizure: s });
  };
  async function pendingActions(seizureId, kind) {
    return Number(await store.scalar(
      "SELECT COUNT(*) FROM orion_fivem_actions WHERE deleted = 0 AND ref_type = 'seizure' AND ref_id = ? AND kind = ? AND status IN ('pending', 'running')",
      [seizureId, kind]
    )) || 0;
  }
  async function fundsOf(seizureId) {
    const rows = await store.query(
      "SELECT source, ref, label, SUM(amount) AS amount FROM orion_seized_funds WHERE deleted = 0 AND seizure_id = ? GROUP BY source, ref, label",
      [seizureId]
    );
    return rows.map((r) => ({ source: r.source, ref: r.ref, label: r.label, amount: Number(r.amount) || 0 })).filter((f) => f.amount > 0);
  }
  async function enqueueCollect(s, tag) {
    return core2.actions.enqueue(
      "seizure.collect",
      { seizureId: s.id, targetType: s.target_type, targetId: s.target_id, label: s.target_label },
      { dedupe: `seizure:${s.id}:collect:${tag}`, refType: "seizure", refId: s.id }
    );
  }
  async function requestRelease(s, by, reason) {
    let cur = s;
    if (cur.status === "collecting" || cur.status === "active") {
      cur = await store.update("orion_seizures", s.id, { status: "releasing", release_reason: reason, released_by: by }, { status: s.status });
      if (!cur) cur = await store.get("orion_seizures", s.id);
      await emit2(cur);
    }
    if (cur && cur.status === "releasing") await tryRelease(cur);
    return cur;
  }
  async function tryRelease(s) {
    if (await pendingActions(s.id, "seizure.collect")) return false;
    if (await pendingActions(s.id, "seizure.release")) return false;
    const failed = Number(await store.scalar(
      "SELECT COUNT(*) FROM orion_fivem_actions WHERE deleted = 0 AND ref_type = 'seizure' AND ref_id = ? AND kind = 'seizure.release' AND status = 'failed'",
      [s.id]
    )) || 0;
    const done = Number(await store.scalar(
      "SELECT COUNT(*) FROM orion_fivem_actions WHERE deleted = 0 AND ref_type = 'seizure' AND ref_id = ? AND kind = 'seizure.release' AND status = 'done'",
      [s.id]
    )) || 0;
    if (done) return false;
    await core2.actions.enqueue(
      "seizure.release",
      { seizureId: s.id, targetType: s.target_type, targetId: s.target_id, funds: await fundsOf(s.id) },
      { dedupe: `seizure:${s.id}:release:${failed}`, refType: "seizure", refId: s.id }
    );
    return true;
  }
  core2.actions.onDone("seizure.collect", async (a, result) => {
    const sid = a.ref_id || a.payload && a.payload.seizureId;
    const s = await store.get("orion_seizures", sid);
    if (!s) return;
    let sum2 = 0;
    if (!await store.findOne("orion_seized_funds", { action_id: a.id })) {
      for (const f of result && Array.isArray(result.funds) ? result.funds : []) {
        const amount = Math.floor(Number(f && f.amount) || 0);
        if (amount <= 0) continue;
        await store.insert("orion_seized_funds", {
          seizure_id: s.id,
          source: String(f.source || "bank").slice(0, 20),
          ref: String(f.ref ?? "").slice(0, 100),
          label: String(f.label || "").slice(0, 150),
          amount,
          action_id: a.id
        });
        sum2 += amount;
      }
    }
    const total = Number(await store.scalar("SELECT COALESCE(SUM(amount), 0) FROM orion_seized_funds WHERE deleted = 0 AND seizure_id = ?", [s.id])) || 0;
    const patch = { total, last_sweep_at: core2.now() };
    if (s.status === "collecting") patch.status = "active";
    let upd = await store.update("orion_seizures", s.id, patch);
    if (sum2 > 0) {
      await core2.audit(core2.SYSTEM, "seizure_collect", { target: s.target_label, details: `${sum2} $ placés sous séquestre (total ${total} $)`, refType: "seizure", refId: s.id });
      if (s.status === "collecting") await core2.notify(s.agent_identifier, "Séquestre posé", `${s.target_label} : ${sum2} $ placés sous séquestre.`, { link: `app:mcca.seizures?id=${s.id}` });
    }
    if (upd && upd.status === "released" && sum2 > 0) {
      await core2.actions.enqueue(
        "seizure.release",
        { seizureId: s.id, targetType: s.target_type, targetId: s.target_id, funds: (result.funds || []).filter((f) => Number(f.amount) > 0) },
        { dedupe: `seizure:${s.id}:late:${a.id}`, refType: "seizure_late", refId: s.id }
      );
    } else if (upd && upd.status === "releasing") await tryRelease(upd);
    upd = upd || s;
    if (sum2 > 0 || patch.status) await emit2(upd);
  });
  core2.actions.onFailed("seizure.collect", async (a, error) => {
    const s = await store.get("orion_seizures", a.ref_id);
    if (!s) return;
    if (s.status === "collecting") {
      const upd = await store.update("orion_seizures", s.id, { status: "active", last_sweep_at: core2.now() }, { status: "collecting" });
      await core2.notify(s.agent_identifier, "Séquestre : prélèvement en échec", `${s.target_label} : ${error || "erreur en jeu"}. Nouvel essai au prochain balayage.`, { link: `app:mcca.seizures?id=${s.id}` });
      await emit2(upd);
    } else if (s.status === "releasing") await tryRelease(s);
  });
  core2.actions.onDone("seizure.release", async (a, result) => {
    const s = await store.get("orion_seizures", a.ref_id);
    if (!s || a.ref_type !== "seizure") return;
    const returned = Math.floor(Number(result && result.returned) || 0);
    const upd = await store.update("orion_seizures", s.id, { active: false, status: "released", released_at: core2.now(), returned });
    await core2.audit(core2.SYSTEM, "seizure_release", { target: s.target_label, details: `${returned} $ restitués${s.release_reason ? " — " + s.release_reason : ""}`, refType: "seizure", refId: s.id });
    await core2.notify(s.agent_identifier, "Séquestre levé", `${s.target_label} : ${returned} $ restitués.`, { link: `app:mcca.seizures?id=${s.id}` });
    await emit2(upd);
  });
  core2.actions.onFailed("seizure.release", async (a, error) => {
    const s = await store.get("orion_seizures", a.ref_id);
    if (!s || a.ref_type !== "seizure") return;
    await core2.notify(s.agent_identifier, "Séquestre : levée en échec", `${s.target_label} : ${error || "erreur en jeu"}. Nouvel essai au prochain balayage.`, { link: `app:mcca.seizures?id=${s.id}` });
  });
  async function sweepSeizures() {
    const t = core2.now();
    const list3 = await store.find("orion_seizures", { active: 1 }, { order: "created_at ASC", limit: 500 });
    let jobs = null;
    for (const s of list3) {
      const w = await store.get("orion_warrants", s.warrant_id);
      const valid = w && w.can_freeze && warrantState(w, t) === "active";
      if (!valid && (s.status === "active" || s.status === "collecting")) {
        const why = !w ? "Mandat introuvable" : w.revoked ? `Mandat ${w.number} révoqué` : `Mandat ${w.number} expiré`;
        await requestRelease(s, "Système", why);
        continue;
      }
      if (s.status === "releasing") {
        await tryRelease(s);
        continue;
      }
      if (s.status !== "active" || await pendingActions(s.id, "seizure.collect")) continue;
      let balance = 0;
      if (s.target_type === "person") {
        const c = await core2.game.getCharacter(s.target_id);
        balance = c ? Number(c.bank) || 0 : 0;
      } else {
        jobs = jobs || await core2.jobs(true);
        const j = jobs.get(s.target_id);
        balance = j ? Number(j.society_balance) || 0 : 0;
      }
      if (balance > 0 || !s.last_sweep_at || t - Number(s.last_sweep_at) >= FORCE_SWEEP_MS) {
        await store.update("orion_seizures", s.id, { last_sweep_at: t });
        await enqueueCollect(s, `sweep:${t}`);
      }
    }
  }
  const sweepMs = Math.max(15, Number(core2.cfg("SeizureSweep", 60)) || 60) * 1e3;
  core2.every("seizure-sweep", sweepMs, sweepSeizures, "fivem");
  core2.on("warrant.revoked", async ({ warrant } = {}) => {
    if (!warrant || core2.origin !== "fivem") return;
    for (const s of await store.find("orion_seizures", { warrant_id: warrant.id, active: 1 })) await requestRelease(s, warrant.revoked_name || "Système", `Mandat ${warrant.number} révoqué`);
  });
  core2.rpc("seizures.list", { need: "mcca.freeze", devices: PC }, async (ctx, p) => {
    const filter = str(p.filter, 10) || "active";
    const where = filter === "active" ? { active: 1 } : filter === "released" ? { active: 0 } : {};
    return store.find("orion_seizures", where, { order: "created_at DESC", limit: 300 });
  });
  core2.rpc("seizures.get", { need: "mcca.freeze", devices: PC }, async (ctx, p) => {
    const s = await store.get("orion_seizures", id(p.id));
    if (!s) core2.fail("Séquestre introuvable.");
    const w = await store.get("orion_warrants", s.warrant_id);
    const actions = await store.query(
      "SELECT id, kind, status, error, created_at, done_at FROM orion_fivem_actions WHERE deleted = 0 AND ref_type IN ('seizure', 'seizure_late') AND ref_id = ? ORDER BY created_at DESC LIMIT 30",
      [s.id]
    );
    return {
      seizure: s,
      warrant: w ? { ...w, state: warrantState(w, core2.now()) } : null,
      funds: await store.find("orion_seized_funds", { seizure_id: s.id }, { order: "created_at ASC" }),
      actions: actions.map((x) => ({ ...x, created_at: Number(x.created_at), done_at: x.done_at ? Number(x.done_at) : null }))
    };
  });
  core2.rpc("seizures.candidates", { need: "mcca.freeze", devices: PC }, async () => {
    const t = core2.now();
    const rows = store.decodeAll("orion_warrants", await store.query(
      "SELECT * FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND can_freeze = 1 AND expires_at > ? ORDER BY expires_at ASC",
      [t]
    ));
    const busy = new Set((await store.find("orion_seizures", { active: 1 })).map((s) => `${s.target_type}:${s.target_id}`));
    return rows.filter((w) => !busy.has(`${w.target_type}:${w.target_id}`)).map((w) => ({ ...w, state: "active" }));
  });
  core2.rpc("seizures.start", { need: "mcca.freeze", devices: PC }, async (ctx, p) => {
    let type, targetId;
    if (p.warrantId) {
      const w2 = await store.get("orion_warrants", id(p.warrantId));
      if (!w2) core2.fail("Mandat introuvable.");
      type = w2.target_type;
      targetId = w2.target_id;
    } else {
      type = targetType(p.targetType);
      targetId = str(p.targetId, 100, { required: true, label: "Cible" });
    }
    const label = await reg.targetLabel(type, targetId);
    if (!label) core2.fail("Cible introuvable.");
    const w = pick(await activeWarrants(core2, type, targetId), "freeze");
    if (!w) {
      await core2.audit(ctx, "denied", { target: label, details: "Séquestre sans mandat de gel valide" });
      core2.fail("Aucun mandat de gel valide pour cette cible.");
    }
    return core2.withLock(`seizure:${type}:${targetId}`, async () => {
      if (await store.findOne("orion_seizures", { target_type: type, target_id: targetId, active: 1 })) core2.fail("Un séquestre est déjà en cours sur cette cible.");
      const s = await store.insert("orion_seizures", {
        target_type: type,
        target_id: targetId,
        target_label: label,
        warrant_id: w.id,
        active: true,
        total: 0,
        status: "collecting",
        agent_identifier: ctx.identifier,
        agent_name: ctx.role.name,
        last_sweep_at: core2.now()
      });
      await enqueueCollect(s, "initial");
      await core2.audit(ctx, "seizure_start", { target: label, details: `Gel des avoirs sur mandat ${w.number}`, refType: "seizure", refId: s.id });
      await emit2(s);
      return s;
    });
  });
  core2.rpc("seizures.release", { need: "mcca.freeze", devices: PC }, async (ctx, p) => {
    const s = await store.get("orion_seizures", id(p.id));
    if (!s || !s.active) core2.fail("Séquestre introuvable ou déjà levé.");
    const reason = str(p.reason, 500);
    if (reason.length < 5) core2.fail("Motif de la levée obligatoire.");
    if (s.status === "releasing") core2.fail("Levée déjà en cours.");
    const upd = await requestRelease(s, ctx.role.name, reason);
    await core2.audit(ctx, "seizure_release_request", { target: s.target_label, details: reason, refType: "seizure", refId: s.id });
    return upd;
  });
  return { sweepSeizures, requestRelease, tryRelease };
}

// core/modules/justice/comms.js
function comms(core2, reg) {
  const { store } = core2;
  const cfg = () => ({
    from: String(core2.cfg("Comms.from", "999-9999")),
    label: String(core2.cfg("Comms.label", "Pôle finance")),
    disclaimer: String(core2.cfg("Comms.disclaimer", "Message envoyé automatiquement, merci de ne pas répondre et de contacter le gouvernement si vous n'êtes pas un patron d'entreprise.")),
    maxLength: Math.min(1e3, Math.max(100, Number(core2.cfg("Comms.maxLength", 1e3)) || 1e3))
  });
  core2.rpc("comms.directory", { need: "mcca.comms", devices: PC_WEB6 }, async () => {
    const rows = await store.find("orion_companies", { status: ["active", "suspended"] }, { order: "label" });
    const out = [];
    for (const c of rows) {
      const bosses = await bossesOf(core2, c.job);
      out.push({
        job: c.job,
        label: c.label,
        status: c.status,
        statut: c.statut,
        sector: c.sector,
        sectorLabel: sectorLabel(core2, c.sector),
        phone: c.phone || "",
        boss_phone: c.boss_phone || "",
        suggestions: bosses.filter((b) => b.phone).map((b) => ({ name: fullName(b), grade: b.grade_label || "", phone: String(b.phone).replace(/[\s.\-()/]/g, "") }))
      });
    }
    return { companies: out, sender: { from: cfg().from, label: cfg().label }, sectors: registryCfg(core2).sectors };
  });
  core2.rpc("comms.setPhones", { need: "mcca.comms", devices: PC_WEB6 }, async (ctx, p) => {
    const c = await reg.getCompany(jobName(p.job));
    if (!c) core2.fail("Entreprise introuvable.");
    const phone = cleanPhone(p.phone, "Téléphone de l'entreprise");
    let boss = cleanPhone(p.boss_phone, "Téléphone du patron");
    if (boss && boss === phone) boss = "";
    const upd = await store.update("orion_companies", c.id, { phone, boss_phone: boss });
    await core2.audit(ctx, "phone_set", { target: c.label, details: `Entreprise : ${phone || "—"} · patron : ${boss || "—"}`, refType: "company", refId: c.id });
    await core2.emit("company.updated", { company: upd });
    return upd;
  });
  core2.rpc("comms.history", { need: "mcca.comms", devices: PC_WEB6 }, async () => store.find("orion_announcements", {}, { order: "created_at DESC", limit: 100 }));
  core2.rpc("comms.send", { need: "mcca.comms", devices: PC_WEB6 }, async (ctx, p) => {
    const c = cfg();
    const text = str(p.message, 1e3, { multiline: true });
    if (text.length < 5) core2.fail("Message trop court (5 caractères minimum).");
    const scope = ["all", "sector", "select"].includes(p.scope) ? p.scope : "all";
    const sectors2 = arr(p.sectors, 50, "Secteurs").map((s) => str(s, 40));
    const jobs = arr(p.jobs, 500, "Entreprises").map((j) => str(j, 60));
    let rows = await store.find("orion_companies", { status: ["active", "suspended"] }, { order: "label" });
    if (scope === "sector") {
      if (!sectors2.length) core2.fail("Choisissez au moins un secteur.");
      rows = rows.filter((r) => sectors2.includes(r.sector));
    }
    if (scope === "select") {
      if (!jobs.length) core2.fail("Choisissez au moins une entreprise.");
      rows = rows.filter((r) => jobs.includes(r.job));
    }
    const numbers = /* @__PURE__ */ new Set();
    let companies = 0;
    for (const r of rows) {
      const n3 = [r.phone, r.boss_phone].filter(Boolean);
      if (n3.length) companies++;
      n3.forEach((x) => numbers.add(x));
    }
    if (!numbers.size) core2.fail("Aucun numéro enregistré pour ces entreprises : renseignez-les dans l'annuaire.");
    const suffix = c.disclaimer ? `

${c.disclaimer}` : "";
    const message = text.slice(0, Math.max(5, c.maxLength - suffix.length)) + suffix;
    const target = scope === "all" ? "Toutes les entreprises" : scope === "sector" ? `Secteurs : ${sectors2.map((s) => sectorLabel(core2, s)).join(", ")}` : `${rows.length} entreprise(s) sélectionnée(s)`;
    const ann = await store.insert("orion_announcements", {
      message,
      target: target.slice(0, 200),
      jobs: rows.map((r) => r.job),
      companies,
      numbers: numbers.size,
      status: "pending",
      sent_by: ctx.identifier,
      sent_name: ctx.role.name
    });
    const action = await core2.actions.enqueue(
      "phone.broadcast",
      { numbers: [...numbers], message, from: c.label || c.from },
      { dedupe: `announce:${ann.id}`, refType: "announcement", refId: ann.id }
    );
    const upd = await store.update("orion_announcements", ann.id, { action_id: action.id });
    await core2.audit(ctx, "announcement", { target, details: `${companies} entreprise(s), ${numbers.size} numéro(s) : ${text.slice(0, 300)}`, refType: "announcement", refId: ann.id });
    return upd || ann;
  });
  core2.actions.onDone("phone.broadcast", async (a, result) => {
    if (a.ref_type !== "announcement") return;
    await store.update("orion_announcements", a.ref_id, { status: "done", sent: Math.floor(Number(result && result.sent) || 0) });
  });
  core2.actions.onFailed("phone.broadcast", async (a) => {
    if (a.ref_type !== "announcement") return;
    await store.update("orion_announcements", a.ref_id, { status: "failed" });
  });
}

// core/modules/justice/migrate.js
var IDENT2 = /^jdev_irs_[a-z_]+$/;
function migrate(core2, reg) {
  const { store } = core2;
  const sec = (v) => v === null || v === void 0 || v === "" ? null : Number(v) * 1e3;
  const s = (v, max) => String(v ?? "").slice(0, max);
  const digits = (v) => {
    const d = String(v ?? "").replace(/[^\d+]/g, "");
    return /^\+?\d{3,15}$/.test(d) ? d : "";
  };
  async function rows(have, table2, sql) {
    if (!have.has(table2) || !IDENT2.test(table2)) return [];
    try {
      return await store.query(sql.replace("$T", "`" + table2 + "`"));
    } catch (e) {
      core2.log.warn && core2.log.warn(`[orion] reprise ${table2} : ${e.message}`);
      return [];
    }
  }
  async function columns(table2) {
    try {
      return new Set((await store.query(`SHOW COLUMNS FROM \`${table2}\``)).map((c) => c.Field));
    } catch {
      return /* @__PURE__ */ new Set();
    }
  }
  const byLegacy = async (tbl, legacyId) => store.findOne(tbl, { legacy_id: Number(legacyId) }, { withDeleted: true });
  function sectorOf(text) {
    const f = fold(text);
    if (!f) return null;
    const list3 = registryCfg(core2).sectors;
    const hit = list3.find((x) => fold(x.id) === f || fold(x.label) === f) || list3.find((x) => f.includes(fold(x.id)) || fold(x.label).split(/[^a-z]+/).filter((w) => w.length > 3).some((w) => f.includes(w)));
    return hit ? hit.id : null;
  }
  async function run(tables) {
    const have = new Set(tables || []);
    const stats = {};
    try {
      await reg.syncRegistry();
    } catch (e) {
      core2.log.warn && core2.log.warn(`[orion] reprise : registre non synchronisé (${e.message})`);
    }
    const cfg = registryCfg(core2);
    const jobs = await core2.jobs();
    stats.companies = 0;
    for (const r of await rows(have, "jdev_irs_companies", "SELECT * FROM $T")) {
      if (!r.job || !/^[A-Za-z0-9_.-]{1,60}$/.test(r.job)) continue;
      if (!jobs.has(r.job) && !isRegistryJob(core2, r.job)) continue;
      const { company: c } = await reg.ensureCompany(r.job, (jobs.get(r.job) || {}).label || r.job);
      const meta = { ...c.meta || {} };
      if (meta.legacy) continue;
      const patch = {};
      const auto = !!meta.auto;
      if (r.statut && cfg.statuts.includes(r.statut) && (auto || !c.statut)) patch.statut = r.statut;
      const sector = sectorOf(r.secteur);
      if (sector && (auto || !c.sector || c.sector === cfg.defaultSector)) patch.sector = sector;
      if (r.adresse && !c.address) patch.address = s(r.adresse, 200);
      if (r.avocat && !c.lawyer) patch.lawyer = s(r.avocat, 150);
      meta.legacy = { at: core2.now(), secteur: r.secteur || null, contact: r.contact || null, updated_name: r.updated_name || null, updated_at: sec(r.updated_at) };
      if (r.notes) meta.legacy_notes = s(r.notes, 4e3);
      meta.auto = false;
      await store.update("orion_companies", c.id, { ...patch, meta });
      stats.companies++;
    }
    stats.phones = 0;
    for (const r of await rows(have, "jdev_irs_business_phones", "SELECT * FROM $T")) {
      const c = await reg.getCompany(r.job);
      if (!c) continue;
      const patch = {};
      if (!c.phone && digits(r.phone)) patch.phone = digits(r.phone);
      if (!c.boss_phone && digits(r.boss_phone) && digits(r.boss_phone) !== (patch.phone || c.phone)) patch.boss_phone = digits(r.boss_phone);
      if (Object.keys(patch).length) {
        await store.update("orion_companies", c.id, patch);
        stats.phones++;
      }
    }
    stats.announcements = 0;
    for (const r of await rows(have, "jdev_irs_announcements", "SELECT * FROM $T ORDER BY id")) {
      if (await byLegacy("orion_announcements", r.id)) continue;
      await store.insert("orion_announcements", {
        message: s(r.message, 1200),
        target: "Toutes les entreprises (jdev_irs)",
        jobs: null,
        companies: Number(r.recipients) || 0,
        numbers: Number(r.recipients) || 0,
        sent: Number(r.recipients) || 0,
        status: "done",
        sent_by: s(r.sent_by, 100),
        sent_name: s(r.sent_name, 150),
        legacy_id: Number(r.id),
        created_at: sec(r.sent_at) || core2.now()
      });
      stats.announcements++;
    }
    const warrantMap = /* @__PURE__ */ new Map();
    stats.warrants = 0;
    for (const r of await rows(have, "jdev_irs_warrants", "SELECT *, UNIX_TIMESTAMP(expires_at) AS expires_ts, UNIX_TIMESTAMP(created_at) AS created_ts FROM $T ORDER BY id")) {
      let w = await byLegacy("orion_warrants", r.id);
      if (!w) {
        const created = sec(r.created_ts) || core2.now();
        const expires = sec(r.expires_ts) || created;
        w = await store.insert("orion_warrants", {
          number: `MAN-J${String(r.id).padStart(4, "0")}`,
          target_type: r.target_type === "business" ? "business" : "person",
          target_id: s(r.target_id, 100),
          target_label: s(r.target_label, 150),
          can_transactions: !!Number(r.can_transactions),
          can_freeze: !!Number(r.can_freeze),
          reason: s(r.reason, 1e3),
          reference: s(r.reference, 60),
          judge_identifier: s(r.judge_identifier, 100),
          judge_name: s(r.judge_name, 150),
          expires_at: expires,
          revoked: !!Number(r.revoked),
          investigation_id: null,
          hours: Math.max(0, Math.round((expires - created) / 36e5)),
          expired_notified: expires <= core2.now(),
          legacy_id: Number(r.id),
          created_at: created
        });
        stats.warrants++;
      }
      warrantMap.set(Number(r.id), w.id);
    }
    const mapWarrant = async (legacyId) => {
      if (legacyId === null || legacyId === void 0) return null;
      if (warrantMap.has(Number(legacyId))) return warrantMap.get(Number(legacyId));
      const w = await byLegacy("orion_warrants", legacyId);
      return w ? w.id : null;
    };
    stats.requests = 0;
    for (const table2 of ["jdev_irs_warrant_requests", "jdev_irs_requests"]) {
      const cols = have.has(table2) ? await columns(table2) : /* @__PURE__ */ new Set();
      if (!cols.has("target_id")) continue;
      for (const r of await rows(have, table2, "SELECT * FROM $T ORDER BY id")) {
        if (await byLegacy("orion_warrant_requests", r.id)) continue;
        const status = ["pending", "accepted", "refused"].includes(r.status) ? r.status : "refused";
        const wid = await mapWarrant(r.warrant_id);
        const req = await store.insert("orion_warrant_requests", {
          number: `DMA-J${String(r.id).padStart(4, "0")}`,
          target_type: r.target_type === "business" ? "business" : "person",
          target_id: s(r.target_id, 100),
          target_label: s(r.target_label, 150),
          want_transactions: !!Number(r.want_transactions),
          want_freeze: !!Number(r.want_freeze),
          hours: Number(r.hours) || 0,
          reason: s(r.reason, 4e3),
          reference: s(r.reference, 60),
          agent_identifier: s(r.agent_id ?? r.agent_identifier, 100),
          agent_name: s(r.agent_name, 150),
          status,
          judge_identifier: r.judge_id ?? r.judge_identifier ?? null,
          judge_name: r.judge_name ?? null,
          decided_at: sec(r.decided_at),
          decision: r.decision ? s(r.decision, 1e3) : null,
          warrant_id: wid,
          legacy_id: Number(r.id),
          created_at: sec(r.created) || core2.now()
        });
        if (wid) {
          const w = await store.get("orion_warrants", wid);
          if (w && !w.request_id) await store.update("orion_warrants", wid, { request_id: req.id });
        }
        stats.requests++;
      }
    }
    stats.seizures = 0;
    const funds = await rows(have, "jdev_irs_seized_funds", "SELECT *, UNIX_TIMESTAMP(created_at) AS created_ts FROM $T ORDER BY id");
    for (const r of await rows(have, "jdev_irs_seizures", "SELECT *, UNIX_TIMESTAMP(created_at) AS created_ts, UNIX_TIMESTAMP(released_at) AS released_ts FROM $T ORDER BY id")) {
      let sz = await byLegacy("orion_seizures", r.id);
      const mine = funds.filter((f) => Number(f.seizure_id) === Number(r.id));
      const total = mine.reduce((a, f) => a + (Number(f.amount) || 0), 0);
      if (!sz) {
        const active = !!Number(r.active);
        sz = await store.insert("orion_seizures", {
          target_type: r.target_type === "business" ? "business" : "person",
          target_id: s(r.target_id, 100),
          target_label: s(r.target_label, 150),
          warrant_id: await mapWarrant(r.warrant_id) || "",
          active,
          total,
          status: active ? "active" : "released",
          agent_identifier: s(r.agent_identifier, 100),
          agent_name: s(r.agent_name, 150),
          last_sweep_at: core2.now(),
          released_by: r.released_by ? s(r.released_by, 150) : null,
          released_at: sec(r.released_ts),
          returned: active ? null : total,
          legacy_id: Number(r.id),
          created_at: sec(r.created_ts) || core2.now()
        });
        stats.seizures++;
      }
      for (const f of mine) {
        if (await byLegacy("orion_seized_funds", f.id)) continue;
        await store.insert("orion_seized_funds", {
          seizure_id: sz.id,
          source: s(f.source, 20),
          ref: s(f.ref, 100),
          label: s(f.label, 150),
          amount: Number(f.amount) || 0,
          legacy_id: Number(f.id),
          created_at: sec(f.created_ts) || core2.now()
        });
      }
    }
    stats.logs = 0;
    if (have.has("jdev_irs_logs")) {
      let last = Number(await store.kvGet("jdev.justice.logs")) || 0;
      for (; ; ) {
        const batch = await store.query("SELECT *, UNIX_TIMESTAMP(created_at) AS created_ts FROM `jdev_irs_logs` WHERE id > ? ORDER BY id LIMIT 500", [last]).catch(() => []);
        if (!batch.length) break;
        for (const r of batch) {
          const wid = await mapWarrant(r.warrant_id);
          await store.insert("orion_audit_log", {
            actor_identifier: s(r.agent_identifier, 100),
            actor_name: s(r.agent_name, 150),
            actor_grade: s(r.agent_grade, 80),
            device: "jdev",
            action: s(r.action, 60),
            target: s(r.target, 200),
            details: s(r.details, 1e3),
            ref_type: wid ? "warrant" : null,
            ref_id: wid,
            created_at: sec(r.created_ts) || core2.now()
          });
          last = Number(r.id);
          stats.logs++;
        }
        await store.kvSet("jdev.justice.logs", last);
      }
    }
    core2.log.info && core2.log.info(`[orion] reprise jdev_irs (justice) : ${JSON.stringify(stats)}`);
    return stats;
  }
  core2.on("migrate.jdev", async ({ tables } = {}) => {
    await run(tables);
  });
  return { run };
}

// core/modules/justice/index.js
async function register3(core2) {
  const reg = registry(core2);
  people(core2);
  const war = warrants(core2, reg);
  const sez = seizures(core2, { ...reg, targetLabel: war.targetLabel });
  comms(core2, reg);
  const mig = migrate(core2, reg);
  core2.registry = {
    get: reg.getCompany,
    publicView: reg.publicCompany,
    setBook: reg.setBook,
    sync: reg.syncRegistry
  };
  core2.justice = {
    syncRegistry: reg.syncRegistry,
    applyCase: reg.applyCase,
    checkExpirations: war.checkExpirations,
    sweepSeizures: sez.sweepSeizures,
    migrate: mig.run
  };
}

// core/modules/citizen/defaults.js
var DEFAULT_CITIZEN = {
  allowedHosts: [
    "docs.google.com",
    "drive.google.com",
    "sheets.google.com",
    "forms.gle",
    "imgur.com",
    "i.imgur.com",
    "cdn.discordapp.com",
    "media.discordapp.net",
    "onedrive.live.com",
    "1drv.ms",
    "dropbox.com"
  ],
  maxDrafts: 10,
  maxOpenCases: 8,
  maxLinks: 6,
  replyTemplates: [
    { id: "ack", label: "Accusé de réception", text: "Bonjour {nom},\nVotre dossier {numero} a bien été reçu et est en cours d'instruction. Nous revenons vers vous dans les meilleurs délais." },
    { id: "missing", label: "Pièces manquantes", text: "Bonjour {nom},\nAprès examen, votre dossier {numero} est incomplet. Merci d'ajouter les pièces listées ci-dessous depuis votre espace citoyen." },
    { id: "rdv", label: "Convocation", text: "Bonjour {nom},\nMerci de vous présenter au bureau du service avec les originaux des pièces de votre dossier {numero}." },
    { id: "thanks", label: "Complément reçu", text: "Bonjour {nom},\nNous avons bien reçu vos compléments pour le dossier {numero}. L'instruction reprend." }
  ],
  ticketSubjects: [
    { id: "tax", label: "Question fiscale" },
    { id: "dispute", label: "Contestation" },
    { id: "appointment", label: "Demande de rendez-vous" },
    { id: "report", label: "Signalement" },
    { id: "other", label: "Autre" }
  ],
  subsidies: { minAmount: 1e3, maxAmount: 1e6, maxWeeks: 12, maxOpenPerJob: 2, requireLinks: 1 },
  appointments: { minDuration: 10, maxDuration: 180, maxPerBatch: 16, maxFutureBookingsPerJob: 3, minNoticeMinutes: 30, horizonDays: 60 },
  publications: {
    kinds: [
      { id: "decree", label: "Décret" },
      { id: "rule", label: "Règle en vigueur" },
      { id: "announce", label: "Annonce publique" }
    ],
    smsBroadcast: true,
    smsFrom: "Gouvernement"
  },
  directory: [
    { service: "mcca", phone: "999-9999", location: "Hôtel de ville — aile finance", hours: "Du lundi au vendredi, 14 h – 22 h" }
  ]
};
var DEFAULT_CASE_TYPES = [
  {
    id: "micro_create",
    label: "Création de micro-entreprise",
    icon: "briefcase",
    service: "mcca",
    delay: 3,
    registry: "create",
    description: "Immatriculer une petite activité indépendante (régime simplifié).",
    fields: [
      { key: "label", label: "Nom commercial", type: "text", required: true },
      { key: "activity", label: "Activité exercée", type: "textarea", required: true },
      { key: "sector", label: "Secteur", type: "sector", required: true },
      { key: "address", label: "Adresse d'exploitation", type: "text" },
      { key: "expected_revenue", label: "Chiffre d'affaires hebdomadaire prévu", type: "money" },
      { key: "job", label: "Métier existant en jeu (si déjà créé)", type: "job" }
    ],
    links: [{ key: "presentation", label: "Présentation de l'activité", required: true }],
    checklist: ["Présentation de l'activité", "Adresse d'exploitation", "Identité du dirigeant vérifiée"]
  },
  {
    id: "company_create",
    label: "Création d'entreprise",
    icon: "building",
    service: "mcca",
    delay: 7,
    registry: "create",
    description: "Immatriculer une société au registre du M.C.C.A.",
    fields: [
      { key: "label", label: "Raison sociale", type: "text", required: true },
      { key: "statut", label: "Statut juridique", type: "statut", required: true },
      { key: "sector", label: "Secteur", type: "sector", required: true },
      { key: "activity", label: "Objet social / activité", type: "textarea", required: true },
      { key: "capital", label: "Capital social", type: "money", required: true },
      { key: "address", label: "Siège social", type: "text", required: true },
      { key: "associates", label: "Associés et répartition des parts", type: "textarea" },
      { key: "job", label: "Métier existant en jeu (si déjà créé)", type: "job" }
    ],
    links: [
      { key: "statuts", label: "Statuts signés", required: true },
      { key: "business_plan", label: "Business plan", required: true },
      { key: "previsionnel", label: "Prévisionnel / livre comptable" }
    ],
    checklist: ["Statuts signés", "Business plan", "Capital social justifié", "Siège social déclaré"]
  },
  {
    id: "company_takeover",
    label: "Reprise d'entreprise",
    icon: "briefcase",
    service: "mcca",
    delay: 7,
    registry: "takeover",
    description: "Déclarer la reprise d'une entreprise existante (changement de dirigeant).",
    fields: [
      { key: "job", label: "Entreprise reprise", type: "job", required: true },
      { key: "previous_owner", label: "Cédant (ancien dirigeant)", type: "text", required: true },
      { key: "statut", label: "Statut juridique après reprise", type: "statut", required: true },
      { key: "sector", label: "Secteur", type: "sector" },
      { key: "price", label: "Prix de cession", type: "money" },
      { key: "takeover_date", label: "Date de reprise souhaitée", type: "date" },
      { key: "reason", label: "Projet du repreneur", type: "textarea", required: true }
    ],
    links: [
      { key: "acte", label: "Acte de cession", required: true },
      { key: "accord", label: "Accord écrit du cédant", required: true },
      { key: "bilan", label: "Dernier bilan / livre comptable" }
    ],
    checklist: ["Acte de cession", "Accord du cédant", "Situation fiscale à jour", "Absence de séquestre en cours"]
  },
  {
    id: "social_aid",
    label: "Demande d'aide sociale ou financière",
    icon: "hand",
    service: "secretariat",
    delay: 5,
    description: "Solliciter une aide ponctuelle (logement, situation difficile, projet).",
    fields: [
      { key: "aid_kind", label: "Nature de l'aide", type: "choice", options: ["Aide sociale", "Aide au logement", "Aide financière ponctuelle", "Autre"], required: true },
      { key: "amount", label: "Montant demandé", type: "money", required: true },
      { key: "situation", label: "Situation actuelle", type: "textarea", required: true },
      { key: "usage", label: "Utilisation prévue de l'aide", type: "textarea", required: true }
    ],
    links: [{ key: "justificatifs", label: "Justificatifs" }],
    checklist: ["Situation justifiée", "Montant cohérent", "Pas d'aide en cours"]
  },
  {
    id: "lottery",
    label: "Déclaration de loterie ou de jeu d'argent",
    icon: "star",
    service: "mcca",
    delay: 5,
    description: "Déclarer une loterie, une tombola ou un jeu d'argent (art. 434).",
    fields: [
      { key: "event_name", label: "Nom de l'événement", type: "text", required: true },
      { key: "organizer", label: "Organisateur", type: "text", required: true },
      { key: "job", label: "Entreprise organisatrice (le cas échéant)", type: "job" },
      { key: "event_date", label: "Date du tirage", type: "date", required: true },
      { key: "location", label: "Lieu", type: "text" },
      { key: "ticket_price", label: "Prix du ticket", type: "money" },
      { key: "prizes", label: "Lots et valeur estimée", type: "textarea", required: true }
    ],
    links: [{ key: "reglement", label: "Règlement du jeu", required: true }],
    checklist: ["Règlement du jeu", "Valeur des lots déclarée", "Prélèvement fiscal prévu"]
  },
  {
    id: "competition_licence",
    label: "Demande de licence de compétition",
    icon: "flag",
    service: "mcca",
    delay: 7,
    description: "Obtenir une licence pour organiser une compétition (art. 435).",
    fields: [
      { key: "discipline", label: "Discipline", type: "choice", options: ["Course automobile", "Combat", "Tir sportif", "Course à pied", "Autre"], required: true },
      { key: "event_name", label: "Nom de la compétition", type: "text", required: true },
      { key: "job", label: "Entreprise organisatrice", type: "job" },
      { key: "start_date", label: "Date de début", type: "date", required: true },
      { key: "end_date", label: "Date de fin", type: "date" },
      { key: "participants", label: "Participants attendus", type: "number" },
      { key: "location", label: "Lieu", type: "text", required: true },
      { key: "cashprize", label: "Dotation totale", type: "money" }
    ],
    links: [
      { key: "reglement", label: "Règlement de la compétition", required: true },
      { key: "securite", label: "Plan de sécurité" }
    ],
    checklist: ["Règlement", "Plan de sécurité", "Assurance", "Feuille de compétition prévue"]
  },
  {
    id: "association_create",
    label: "Création d'association",
    icon: "users",
    service: "mcca",
    delay: 7,
    registry: "association",
    description: "Déclarer une association (peut recevoir des dons déductibles).",
    fields: [
      { key: "name", label: "Nom de l'association", type: "text", required: true },
      { key: "purpose", label: "Objet", type: "textarea", required: true },
      { key: "president", label: "Président(e)", type: "text", required: true },
      { key: "address", label: "Siège", type: "text" },
      { key: "members", label: "Nombre de membres", type: "number" }
    ],
    links: [
      { key: "statuts", label: "Statuts", required: true },
      { key: "pv", label: "Procès-verbal de l'assemblée constitutive" }
    ],
    checklist: ["Statuts", "PV d'assemblée constitutive", "Bureau déclaré"]
  },
  {
    id: "fine_contest",
    label: "Contestation d'une amende",
    icon: "scale",
    service: "mcca",
    delay: 5,
    description: "Contester une amende ou une majoration reçue.",
    fields: [
      { key: "fine_ref", label: "Référence de l'amende", type: "text", required: true },
      { key: "amount", label: "Montant", type: "money" },
      { key: "fine_date", label: "Date de l'amende", type: "date" },
      { key: "reason", label: "Motif de la contestation", type: "textarea", required: true }
    ],
    links: [{ key: "preuves", label: "Preuves" }],
    checklist: ["Amende identifiée", "Motif recevable", "Preuves examinées"]
  },
  {
    id: "official_document",
    label: "Demande de document officiel",
    icon: "doc",
    service: "secretariat",
    delay: 3,
    description: "Obtenir une attestation, un extrait ou un certificat.",
    fields: [
      { key: "doc_kind", label: "Document souhaité", type: "choice", options: ["Attestation de résidence", "Extrait du registre des entreprises", "Attestation de situation fiscale", "Certificat de conformité", "Autre"], required: true },
      { key: "job", label: "Entreprise concernée (le cas échéant)", type: "job" },
      { key: "purpose", label: "Motif de la demande", type: "textarea", required: true }
    ],
    links: [],
    checklist: ["Identité vérifiée", "Document établi"]
  },
  {
    id: "other",
    label: "Autre demande",
    icon: "folder",
    service: "secretariat",
    delay: 7,
    description: "Toute autre démarche auprès du gouvernement.",
    fields: [
      { key: "subject", label: "Objet", type: "text", required: true },
      { key: "details", label: "Détail de la demande", type: "textarea", required: true }
    ],
    links: [{ key: "pieces", label: "Pièces jointes" }],
    checklist: []
  }
];

// core/modules/citizen/shared.js
function toArr(v) {
  if (Array.isArray(v)) return v;
  if (v && typeof v === "object") {
    return Object.keys(v).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).map((k) => v[k]);
  }
  return [];
}
var n2 = (v, d = 0) => v === null || v === void 0 || v === "" ? d : Number(v);
function settings(core2) {
  const c = core2.cfg("Citizen", {}) || {};
  const pick2 = (k) => c[k] === void 0 || c[k] === null ? DEFAULT_CITIZEN[k] : c[k];
  const hosts = toArr(c.allowedHosts).length ? toArr(c.allowedHosts) : toArr(core2.cfg("Docs.allowedHosts", null)).length ? toArr(core2.cfg("Docs.allowedHosts", null)) : DEFAULT_CITIZEN.allowedHosts;
  return {
    allowedHosts: hosts.map((h) => String(h).toLowerCase()),
    maxDrafts: n2(pick2("maxDrafts"), 10),
    maxOpenCases: n2(pick2("maxOpenCases"), 8),
    maxLinks: Math.min(12, n2(pick2("maxLinks"), 6)),
    replyTemplates: toArr(pick2("replyTemplates")).map((t) => ({ id: String(t.id), label: String(t.label || t.id), text: String(t.text || "") })),
    ticketSubjects: toArr(pick2("ticketSubjects")).map((t) => ({ id: String(t.id), label: String(t.label || t.id) })),
    subsidies: { ...DEFAULT_CITIZEN.subsidies, ...c.subsidies || {} },
    appointments: { ...DEFAULT_CITIZEN.appointments, ...c.appointments || {} },
    publications: {
      ...DEFAULT_CITIZEN.publications,
      ...c.publications || {},
      kinds: toArr(c.publications && c.publications.kinds || DEFAULT_CITIZEN.publications.kinds).map((k) => ({ id: String(k.id), label: String(k.label || k.id) }))
    },
    directory: toArr(pick2("directory"))
  };
}
function services(core2) {
  return Object.entries(core2.cfg("Services", {}) || {}).map(([id2, s]) => ({
    id: id2,
    label: s && s.label || id2,
    mcca: !!(s && s.mcca),
    staffed: !!(s && s.grades && Object.keys(s.grades).length)
  }));
}
function mccaServiceIds(core2) {
  const ids = services(core2).filter((s) => s.mcca).map((s) => s.id);
  return ids.length ? ids : ["mcca"];
}
function serviceLabel(core2, sid) {
  const s = services(core2).find((x) => x.id === sid);
  return s ? s.label : sid;
}
function resolveService(core2, sid) {
  const s = services(core2).find((x) => x.id === sid);
  if (s && (s.staffed || s.mcca)) return s.id;
  return mccaServiceIds(core2)[0];
}
function sectors(core2) {
  const raw = core2.cfg("Registry.sectors", null);
  let list3 = [];
  if (Array.isArray(raw) || raw && typeof raw === "object" && Object.keys(raw).every((k) => /^\d+$/.test(k))) {
    list3 = toArr(raw).map((s) => typeof s === "object" ? { id: String(s.id || s.name || s.label), label: String(s.label || s.id || s.name) } : { id: String(s), label: String(s) });
  } else if (raw && typeof raw === "object") {
    list3 = Object.entries(raw).map(([id2, v]) => ({ id: id2, label: typeof v === "object" ? String(v.label || id2) : String(v) }));
  }
  if (!list3.length) {
    list3 = ["Restauration", "Commerce", "Automobile", "Services", "Loisirs", "Industrie", "Immobilier", "Santé", "Transport", "Autre"].map((l) => ({ id: fold(l), label: l }));
  }
  return list3;
}
var FIELD_TYPES = ["text", "textarea", "money", "number", "date", "choice", "job", "sector", "statut", "check"];
var DEFAULT_STATUTS2 = ["Auto-entrepreneur", "Micro-entreprise", "Entreprise", "Association"];
function statuts(core2) {
  const l = toArr(core2.cfg("Registry.statuts", null)).map(String);
  return l.length ? l : DEFAULT_STATUTS2;
}
function caseTypes(core2) {
  const raw = toArr(core2.cfg("CaseTypes", null));
  const src = raw.length ? raw : DEFAULT_CASE_TYPES;
  const out = [];
  for (const t of src) {
    if (!t || !t.id) continue;
    out.push({
      id: String(t.id),
      label: String(t.label || t.id),
      description: String(t.description || ""),
      icon: String(t.icon || "folder"),
      service: resolveService(core2, String(t.service || "mcca")),
      delay: Math.max(1, n2(t.delay, 7)),
      registry: t.registry ? String(t.registry) : null,
      fields: toArr(t.fields).filter((f) => f && f.key).map((f) => ({
        key: String(f.key),
        label: String(f.label || f.key),
        type: FIELD_TYPES.includes(f.type) ? f.type : "text",
        required: !!f.required,
        options: f.type === "statut" ? statuts(core2) : toArr(f.options).map(String),
        hint: f.hint ? String(f.hint) : ""
      })),
      links: toArr(t.links).filter((l) => l && l.key).map((l) => ({ key: String(l.key), label: String(l.label || l.key), required: !!l.required })),
      checklist: toArr(t.checklist).map(String)
    });
  }
  return out;
}
function caseType(core2, typeId) {
  return caseTypes(core2).find((t) => t.id === typeId) || null;
}
function cleanLinks(core2, list3, defs = [], { max } = {}) {
  const s = settings(core2);
  const items = arr(list3, max || s.maxLinks + defs.length, "Liens");
  const out = [];
  for (const it of items) {
    if (!it || typeof it !== "object") continue;
    const u = url(it.url, { allowedHosts: s.allowedHosts, label: `Lien « ${str(it.label || it.key || "pièce", 80)} »` });
    if (!u) continue;
    const key = it.key ? str(it.key, 40) : "";
    const def = defs.find((d) => d.key === key);
    out.push({ key: def ? def.key : "", label: def ? def.label : str(it.label, 80) || "Pièce jointe", url: u });
  }
  return out;
}
async function addEvent(core2, refType, refId, kind, label, ctx, { isPublic = true } = {}) {
  return core2.store.insert("orion_citizen_events", {
    ref_type: refType,
    ref_id: refId,
    kind,
    label: String(label).slice(0, 300),
    actor_name: ctx && ctx.role ? ctx.role.name : "Système",
    public: isPublic
  });
}
async function listEvents(core2, refType, refId, { all = false } = {}) {
  const where = { ref_type: refType, ref_id: refId };
  if (!all) where.public = 1;
  return core2.store.find("orion_citizen_events", where, { order: "created_at ASC", limit: 500 });
}
async function addMessage(core2, refType, refId, side, ctx, body, links = []) {
  return core2.store.insert("orion_citizen_messages", {
    ref_type: refType,
    ref_id: refId,
    side,
    author_identifier: ctx && ctx.identifier !== "system" ? ctx.identifier : "",
    author_name: ctx && ctx.role ? ctx.role.name : "Système",
    body,
    links: links.length ? links : null
  });
}
async function listMessages(core2, refType, refId) {
  return core2.store.find("orion_citizen_messages", { ref_type: refType, ref_id: refId }, { order: "created_at ASC", limit: 500 });
}
async function addNote(core2, refType, refId, ctx, body) {
  return core2.store.insert("orion_citizen_notes", {
    ref_type: refType,
    ref_id: refId,
    author_identifier: ctx.identifier,
    author_name: ctx.role.name,
    body
  });
}
async function listNotes(core2, refType, refId) {
  return core2.store.find("orion_citizen_notes", { ref_type: refType, ref_id: refId }, { order: "created_at DESC", limit: 300 });
}
var msgBody = (v, label = "Message") => str(v, 4e3, { required: true, label, multiline: true });
async function bossesOf2(core2, job) {
  const out = [];
  let list3 = [];
  try {
    list3 = await core2.game.listEmployees(job);
  } catch {
    list3 = [];
  }
  for (const ch of list3.slice(0, 80)) {
    const r = await core2.roleOf(ch.identifier);
    if (r && r.boss && r.boss.job === job) out.push(r.identifier);
  }
  return out;
}
async function notifyBosses(core2, job, title, body, link, { sms = true, also = [] } = {}) {
  const ids = /* @__PURE__ */ new Set([...await bossesOf2(core2, job), ...also.filter(Boolean)]);
  for (const idf of ids) await core2.notify(idf, title, body, { link, sms });
}
async function agentsOf(core2, serviceIds, perm) {
  const gov = core2.cfg("Gov.job", "gouvernement");
  let list3 = [];
  try {
    list3 = await core2.game.listEmployees(gov);
  } catch {
    list3 = [];
  }
  const out = [];
  for (const ch of list3.slice(0, 150)) {
    const r = await core2.roleOf(ch.identifier);
    if (!r) continue;
    const inService = r.service && serviceIds.includes(r.service.id) && (!perm || r.service.perms[perm]);
    if (inService || r.governor) out.push({ identifier: r.identifier, name: r.name, grade: r.governor ? "Gouverneur" : r.service && r.service.gradeLabel || r.gradeLabel, service: r.service ? r.service.id : null });
  }
  return out;
}
function jobLabel(jobs, job) {
  const j = jobs.get(job);
  return j ? j.label || job : job;
}

// core/modules/citizen/letter.js
var fmtDate = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
var nl2br = (s) => esc(s).replace(/\n/g, "<br>");
function decisionLetter(o) {
  const b = o.branding || {};
  const rows = (o.extra || []).filter(([, v]) => v !== void 0 && v !== null && v !== "").map(([k, v]) => `<tr><th style="text-align:left;width:38%">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
  return `<div class="letterhead"><div><div class="t1">${esc(b.gov || "GOUVERNEMENT DE SAN ANDREAS")}</div>
<div class="t2">${esc(o.serviceLabel || "")}</div></div></div>
<p style="text-align:right">${esc(b.city || "Los Santos")}, le ${esc(fmtDate(o.at))}</p>
<p><b>Destinataire :</b> ${esc(o.applicant)}<br><b>Référence :</b> ${esc(o.number)}<br><b>Objet :</b> ${esc(o.typeLabel)} — ${esc(o.title)}</p>
<h2 style="text-align:center">DÉCISION ${o.accepted ? "D'ACCEPTATION" : "DE REFUS"}</h2>
<p>Madame, Monsieur,</p>
<p>Après instruction de votre dossier n° <b>${esc(o.number)}</b>, l'administration a pris la décision suivante :
<b>${o.accepted ? "votre demande est acceptée" : "votre demande est refusée"}</b>.</p>
${rows ? `<table>${rows}</table>` : ""}
<h3>Motifs</h3>
<p>${nl2br(o.reason)}</p>
${o.accepted ? "" : "<p><small>Cette décision peut faire l'objet d'un nouveau dépôt accompagné d'éléments nouveaux, ou d'une contestation auprès du service.</small></p>"}
<p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>
<p style="text-align:right"><b>${esc(o.agentName)}</b><br>${esc(o.agentGrade || "")}<br>${esc(o.serviceLabel || "")}</p>`;
}

// core/modules/citizen/cases.js
var PC_WEB7 = ["pc", "web"];
var DESK = ["tablet", "web"];
var ACTIVE = ["submitted", "review", "missing"];
var CASE_STATUS = {
  draft: "Brouillon",
  submitted: "Déposé",
  review: "En instruction",
  missing: "Pièces manquantes",
  accepted: "Accepté",
  refused: "Refusé",
  closed: "Clos"
};
function publicCase(c) {
  if (!c) return null;
  return {
    id: c.id,
    number: c.number,
    type: c.type,
    type_label: c.type_label,
    service_id: c.service_id,
    title: c.title,
    fields: c.fields || {},
    links: c.links || [],
    status: c.status,
    assignee_name: c.assignee_name || null,
    submitted_at: c.submitted_at ? Number(c.submitted_at) : null,
    decided_at: c.decided_at ? Number(c.decided_at) : null,
    decision: c.decision,
    decision_reason: c.decision_reason,
    decided_by_name: c.decided_by_name,
    due_at: c.due_at ? Number(c.due_at) : null,
    missing_items: c.missing_items || [],
    last_activity_at: Number(c.last_activity_at) || c.updated_at,
    citizen_unread: !!c.citizen_unread,
    created_at: c.created_at,
    updated_at: c.updated_at,
    closed_at: c.closed_at ? Number(c.closed_at) : null,
    business_job: c.business_job || null
  };
}
function agentRow(c, now) {
  const { decision_letter, ...rest } = c;
  for (const k of ["submitted_at", "decided_at", "due_at", "missing_at", "last_activity_at", "closed_at"]) if (rest[k] !== null && rest[k] !== void 0) rest[k] = Number(rest[k]);
  rest.priority = Number(rest.priority) || 0;
  rest.overdue = ACTIVE.includes(c.status) && c.status !== "missing" && !!rest.due_at && rest.due_at < now;
  rest.has_letter = !!decision_letter;
  return rest;
}
function registerCases(core2) {
  const { store } = core2;
  const DAY2 = core2.DAY;
  async function cleanFields(type, raw, strict) {
    const src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    const out = {};
    const jobs = await core2.jobs();
    const secs = sectors(core2);
    for (const f of type.fields) {
      let v = src[f.key];
      const label = f.label;
      if (f.type === "check") {
        out[f.key] = bool(v);
        continue;
      }
      if (v === void 0 || v === null || typeof v === "string" && !v.trim()) {
        if (strict && f.required) core2.fail(`${label} : champ obligatoire.`);
        continue;
      }
      switch (f.type) {
        case "textarea":
          v = str(v, 3e3, { label, multiline: true });
          break;
        case "money":
          v = money(v, { label });
          break;
        case "number":
          v = int(v, { label, min: 0, max: 1e9 });
          break;
        case "date":
          v = date(v, { label });
          break;
        case "statut":
        case "choice":
          v = str(v, 120, { label });
          if (f.options.length && !f.options.includes(v)) core2.fail(`${label} : valeur invalide.`);
          break;
        case "job":
          v = str(v, 60, { label });
          if (!jobs.has(v)) core2.fail(`${label} : métier inconnu.`);
          break;
        case "sector": {
          v = str(v, 60, { label });
          const s = secs.find((x) => x.id === v || x.label === v);
          if (!s) core2.fail(`${label} : secteur inconnu.`);
          v = s.id;
          break;
        }
        default:
          v = str(v, 200, { label });
      }
      if (v !== "" && v !== null) out[f.key] = v;
      else if (strict && f.required) core2.fail(`${label} : champ obligatoire.`);
    }
    return out;
  }
  function checkRequiredLinks(type, links) {
    for (const l of type.links) if (l.required && !links.some((x) => x.key === l.key)) core2.fail(`Lien obligatoire manquant : ${l.label}.`);
  }
  function autoTitle(type, fields, given) {
    const t = str(given, 150);
    if (t) return t;
    const x = fields.label || fields.name || fields.event_name || fields.subject || fields.doc_kind || fields.aid_kind || "";
    return `${type.label}${x ? " — " + x : ""}`.slice(0, 200);
  }
  const citizenLink = (c) => `app:citizen.cases?id=${c.id}`;
  async function agentLink(identifier, c) {
    const r = await core2.roleOf(identifier);
    return r && (r.mcca || r.governor) ? `app:mcca.instruction?id=${c.id}` : `app:service.desk?id=${c.id}`;
  }
  async function notifyCitizen(c, title, body, sms = true) {
    await core2.notify(c.applicant_identifier, title, body, { link: citizenLink(c), sms });
  }
  async function notifyAssignee(c, title, body) {
    if (c.assignee_identifier) await core2.notify(c.assignee_identifier, title, body, { link: await agentLink(c.assignee_identifier, c) });
  }
  async function ownCase(ctx, idv) {
    const c = await store.get("orion_cases", id(idv, "Dossier"));
    if (!c || c.applicant_identifier !== ctx.identifier) core2.fail("Dossier introuvable.");
    return c;
  }
  core2.rpc("cases.types", { need: "any" }, async () => {
    const s = settings(core2);
    const svc = services(core2);
    return {
      types: caseTypes(core2).map((t) => ({ ...t, serviceLabel: (svc.find((x) => x.id === t.service) || {}).label || t.service })),
      sectors: sectors(core2),
      allowedHosts: s.allowedHosts,
      maxLinks: s.maxLinks
    };
  });
  core2.rpc("cases.mine", { need: "any" }, async (ctx) => {
    const rows = await store.find("orion_cases", { applicant_identifier: ctx.identifier }, { order: "updated_at DESC", limit: 200 });
    return rows.map(publicCase);
  });
  core2.rpc("cases.get", { need: "any" }, async (ctx, p) => {
    let c = await ownCase(ctx, p.id);
    if (c.citizen_unread) c = await store.update("orion_cases", c.id, { citizen_unread: false }) || c;
    return {
      case: publicCase(c),
      type: caseType(core2, c.type),
      events: c.status === "draft" ? [] : (await listEvents(core2, "case", c.id)).map((e) => ({ id: e.id, kind: e.kind, label: e.label, actor_name: e.actor_name, created_at: e.created_at })),
      messages: (await listMessages(core2, "case", c.id)).map((m) => ({ id: m.id, side: m.side, author_name: m.author_name, body: m.body, links: m.links || [], created_at: m.created_at, mine: m.author_identifier === ctx.identifier }))
    };
  });
  async function saveDraft(ctx, p) {
    const type = caseType(core2, str(p.type, 40));
    if (!type) core2.fail("Type de dossier inconnu.");
    const fields = await cleanFields(type, p.fields, false);
    const links = cleanLinks(core2, p.links, type.links);
    const row = {
      type: type.id,
      type_label: type.label,
      service_id: type.service,
      title: autoTitle(type, fields, p.title),
      fields,
      links,
      business_job: fields.job || null,
      last_activity_at: core2.now()
    };
    if (p.id) {
      const c = await ownCase(ctx, p.id);
      if (c.status !== "draft") core2.fail("Ce dossier a déjà été envoyé.");
      return store.update("orion_cases", c.id, row, { status: "draft" }).then((r) => r || core2.fail("Ce dossier a déjà été envoyé."));
    }
    const drafts = Number(await store.scalar("SELECT COUNT(*) FROM orion_cases WHERE deleted = 0 AND applicant_identifier = ? AND status = 'draft'", [ctx.identifier])) || 0;
    if (drafts >= settings(core2).maxDrafts) core2.fail("Trop de brouillons : envoyez ou supprimez-en un.");
    const ins = await store.insert("orion_cases", { ...row, number: "", applicant_identifier: ctx.identifier, applicant_name: ctx.role.name, status: "draft", priority: 0 });
    return store.get("orion_cases", ins.id);
  }
  core2.rpc("cases.saveDraft", { need: "any" }, async (ctx, p) => publicCase(await saveDraft(ctx, p)));
  core2.rpc("cases.submit", { need: "any" }, async (ctx, p) => {
    let c = p.type ? await saveDraft(ctx, p) : await ownCase(ctx, p.id);
    if (c.status !== "draft") core2.fail("Ce dossier a déjà été envoyé.");
    const type = caseType(core2, c.type);
    if (!type) core2.fail("Ce type de dossier n'est plus proposé.");
    const fields = await cleanFields(type, c.fields, true);
    const links = c.links || [];
    checkRequiredLinks(type, links);
    const open = Number(await store.scalar("SELECT COUNT(*) FROM orion_cases WHERE deleted = 0 AND applicant_identifier = ? AND status IN (?, ?, ?)", [ctx.identifier, ...ACTIVE])) || 0;
    if (open >= settings(core2).maxOpenCases) core2.fail("Vous avez trop de dossiers en cours. Attendez une décision avant d'en déposer un nouveau.");
    const now = core2.now();
    const number = await store.nextNumber("DOS");
    c = await store.update("orion_cases", c.id, {
      number,
      status: "submitted",
      fields,
      submitted_at: now,
      due_at: now + type.delay * DAY2,
      last_activity_at: now,
      service_id: type.service,
      applicant_name: ctx.role.name,
      agent_unread: true
    }, { status: "draft" });
    if (!c) core2.fail("Ce dossier a déjà été envoyé.");
    await addEvent(core2, "case", c.id, "submitted", `Dossier déposé auprès du service ${serviceLabel(core2, c.service_id)}`, ctx);
    await notifyCitizen(c, `Dossier ${number} déposé`, `Votre dossier « ${c.title} » a bien été reçu. Délai d'instruction indicatif : ${type.delay} jour(s).`);
    await core2.audit(ctx, "case_submit", { target: number, details: c.type, refType: "case", refId: c.id });
    return publicCase(c);
  });
  core2.rpc("cases.complete", { need: "any" }, async (ctx, p) => {
    const c = await ownCase(ctx, p.id);
    if (c.status !== "missing") core2.fail("Ce dossier n'attend pas de complément.");
    const type = caseType(core2, c.type);
    if (!type) core2.fail("Type de dossier inconnu.");
    const merged = { ...c.fields || {}, ...p.fields && typeof p.fields === "object" ? p.fields : {} };
    const fields = await cleanFields(type, merged, true);
    const links = p.links !== void 0 ? cleanLinks(core2, p.links, type.links) : c.links || [];
    checkRequiredLinks(type, links);
    const body = str(p.message, 4e3, { multiline: true });
    const now = core2.now();
    const paused = c.missing_at ? Math.max(0, now - Number(c.missing_at)) : 0;
    const u = await store.update("orion_cases", c.id, {
      fields,
      links,
      business_job: fields.job || c.business_job || null,
      status: "review",
      missing_at: null,
      due_at: c.due_at ? Number(c.due_at) + paused : now + type.delay * DAY2,
      agent_unread: true,
      last_activity_at: now
    }, { status: "missing" });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    await addEvent(core2, "case", c.id, "completed", "Compléments fournis par le demandeur", ctx);
    if (body) await addMessage(core2, "case", c.id, "citizen", ctx, body);
    await notifyAssignee(u, `Compléments reçus — ${u.number}`, `${ctx.role.name} a complété son dossier.`);
    await core2.audit(ctx, "case_complete", { target: u.number, refType: "case", refId: u.id });
    return publicCase(u);
  });
  core2.rpc("cases.message", { need: "any" }, async (ctx, p) => {
    const c = await ownCase(ctx, p.id);
    if (c.status === "draft" || c.status === "closed") core2.fail("La messagerie de ce dossier est fermée.");
    const type = caseType(core2, c.type);
    const body = msgBody(p.body);
    const links = cleanLinks(core2, p.links, type ? type.links : []);
    const m = await addMessage(core2, "case", c.id, "citizen", ctx, body, links);
    await store.update("orion_cases", c.id, { agent_unread: true, last_activity_at: core2.now() });
    await notifyAssignee(c, `Nouveau message — ${c.number}`, body.slice(0, 160));
    return { id: m.id };
  });
  core2.rpc("cases.withdraw", { need: "any" }, async (ctx, p) => {
    const c = await ownCase(ctx, p.id);
    if (c.status === "draft") {
      await store.remove("orion_cases", c.id);
      return { removed: true };
    }
    if (!ACTIVE.includes(c.status)) core2.fail("Ce dossier ne peut plus être retiré.");
    const u = await store.update("orion_cases", c.id, { status: "closed", closed_at: core2.now(), last_activity_at: core2.now() }, { status: c.status });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    await addEvent(core2, "case", c.id, "withdrawn", "Dossier retiré par le demandeur", ctx);
    await notifyAssignee(u, `Dossier retiré — ${u.number}`, `${ctx.role.name} a retiré son dossier.`);
    await core2.audit(ctx, "case_withdraw", { target: u.number, refType: "case", refId: u.id });
    return publicCase(u);
  });
  core2.rpc("cases.decisions", { need: "any" }, async (ctx) => {
    const rows = await store.query("SELECT * FROM orion_cases WHERE deleted = 0 AND applicant_identifier = ? AND decision IS NOT NULL ORDER BY decided_at DESC LIMIT 200", [ctx.identifier]);
    return store.decodeAll("orion_cases", rows).map((c) => ({ ...publicCase(c), decision_letter: c.decision_letter }));
  });
  core2.rpc("cases.letterPdf", { need: "any" }, async (ctx, p) => {
    const c = await store.get("orion_cases", id(p.id, "Dossier"));
    if (!c || !c.decision_letter) core2.fail("Courrier introuvable.");
    if (c.applicant_identifier !== ctx.identifier) {
      const sc = scopeOf(ctx, ctx.role.mcca || ctx.role.governor ? "instruction" : "desk");
      if (!core2.has(ctx.role, ["mcca.cases", "service.cases"]) || sc && !sc.includes(c.service_id)) core2.fail("Courrier introuvable.");
    }
    if (!core2.pdf) core2.fail("PDF disponible sur le site uniquement : utilisez l'aperçu imprimable.");
    const buf = await core2.pdf.render(`<div class="paper">${c.decision_letter}</div>`, { title: `Décision ${c.number}` });
    return { filename: `decision-${c.number}.pdf`, base64: Buffer.from(buf).toString("base64") };
  });
  function scopeOf(ctx, mode) {
    if (ctx.role.governor) return null;
    if (mode === "instruction") return mccaServiceIds(core2);
    return ctx.role.service ? [ctx.role.service.id] : [];
  }
  async function agentCase(ctx, mode, idv) {
    const c = await store.get("orion_cases", id(idv, "Dossier"));
    const sc = scopeOf(ctx, mode);
    if (!c || c.status === "draft" || sc && !sc.includes(c.service_id)) core2.fail("Dossier introuvable.");
    return c;
  }
  function assertOpen(c) {
    if (!ACTIVE.includes(c.status)) core2.fail("Ce dossier est déjà tranché.");
  }
  async function list3(ctx, mode, p) {
    const sc = scopeOf(ctx, mode);
    const where = ["deleted = 0", "status <> 'draft'"];
    const params = [];
    if (sc) {
      if (!sc.length) return { rows: [], counts: {}, services: [] };
      where.push(`service_id IN (${sc.map(() => "?").join(",")})`);
      params.push(...sc);
    }
    const status = str(p.status, 12) || "active";
    if (status === "active") {
      where.push("status IN (?, ?, ?)");
      params.push(...ACTIVE);
    } else if (status !== "all") {
      oneOf(status, Object.keys(CASE_STATUS), "Statut");
      where.push("status = ?");
      params.push(status);
    }
    if (p.type) {
      where.push("type = ?");
      params.push(str(p.type, 40));
    }
    if (p.service) {
      where.push("service_id = ?");
      params.push(str(p.service, 40));
    }
    if (p.assignee === "me") {
      where.push("assignee_identifier = ?");
      params.push(ctx.identifier);
    } else if (p.assignee === "none") where.push("assignee_identifier IS NULL");
    if (p.overdue) {
      where.push("status IN ('submitted','review') AND due_at < ?");
      params.push(core2.now());
    }
    if (p.q) {
      const t = `%${str(p.q, 60).replace(/[%_]/g, "")}%`;
      where.push("(number LIKE ? OR title LIKE ? OR applicant_name LIKE ?)");
      params.push(t, t, t);
    }
    const rows = await store.query(`SELECT * FROM orion_cases WHERE ${where.join(" AND ")} ORDER BY FIELD(status, 'missing', 'review', 'submitted') DESC, priority DESC, due_at ASC, updated_at DESC LIMIT 300`, params);
    const cw = ["deleted = 0", "status <> 'draft'"];
    const cp = [];
    if (sc) {
      cw.push(`service_id IN (${sc.map(() => "?").join(",")})`);
      cp.push(...sc);
    }
    const counts = {};
    for (const r of await store.query(`SELECT status, COUNT(*) AS n FROM orion_cases WHERE ${cw.join(" AND ")} GROUP BY status`, cp)) counts[r.status] = Number(r.n);
    counts.overdue = Number(await store.scalar(`SELECT COUNT(*) FROM orion_cases WHERE ${cw.join(" AND ")} AND status IN ('submitted','review') AND due_at < ?`, [...cp, core2.now()])) || 0;
    counts.mine = Number(await store.scalar(`SELECT COUNT(*) FROM orion_cases WHERE ${cw.join(" AND ")} AND status IN ('submitted','review','missing') AND assignee_identifier = ?`, [...cp, ctx.identifier])) || 0;
    const now = core2.now();
    const svc = services(core2).filter((s) => !sc || sc.includes(s.id)).map((s) => ({ id: s.id, label: s.label }));
    return { rows: store.decodeAll("orion_cases", rows).map((c) => agentRow(c, now)), counts, services: svc };
  }
  async function detail(ctx, mode, p) {
    let c = await agentCase(ctx, mode, p.id);
    if (c.agent_unread && (c.assignee_identifier === ctx.identifier || !c.assignee_identifier)) c = await store.update("orion_cases", c.id, { agent_unread: false }) || c;
    const type = caseType(core2, c.type);
    const now = core2.now();
    return {
      case: { ...agentRow(c, now), decision_letter: c.decision_letter },
      type,
      statusLabel: CASE_STATUS[c.status],
      events: await listEvents(core2, "case", c.id, { all: true }),
      messages: await listMessages(core2, "case", c.id),
      notes: await listNotes(core2, "case", c.id),
      templates: settings(core2).replyTemplates,
      serviceLabel: serviceLabel(core2, c.service_id)
    };
  }
  async function take(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    assertOpen(c);
    const patch = { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name, last_activity_at: core2.now() };
    if (c.status === "submitted") patch.status = "review";
    const u = await store.update("orion_cases", c.id, patch, { status: c.status });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    await addEvent(core2, "case", c.id, "assigned", `Pris en charge par ${ctx.role.name}`, ctx, { isPublic: false });
    if (patch.status === "review") {
      await addEvent(core2, "case", c.id, "review", "Dossier en cours d'instruction", ctx);
      await store.update("orion_cases", c.id, { citizen_unread: true });
      await notifyCitizen(u, `Dossier ${u.number} en instruction`, "Un agent a pris en charge votre dossier.");
    }
    await core2.audit(ctx, "case_take", { target: u.number, refType: "case", refId: u.id });
    return agentRow(u, core2.now());
  }
  async function message(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    if (c.status === "closed") core2.fail("Ce dossier est clos.");
    const body = msgBody(p.body);
    const links = cleanLinks(core2, p.links, []);
    await addMessage(core2, "case", c.id, "agent", ctx, body, links);
    const patch = { citizen_unread: true, last_activity_at: core2.now() };
    if (!c.assignee_identifier) Object.assign(patch, { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name });
    if (c.status === "submitted") patch.status = "review";
    await store.update("orion_cases", c.id, patch);
    if (patch.status) await addEvent(core2, "case", c.id, "review", "Dossier en cours d'instruction", ctx);
    await notifyCitizen(c, `Message de l'administration — ${c.number}`, body.slice(0, 160));
    return { ok: true };
  }
  async function requestMissing(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    if (!["submitted", "review"].includes(c.status)) core2.fail("Pièces demandables uniquement pendant l'instruction.");
    const items = arr(p.items, 15, "Pièces").map((x) => str(x, 200)).filter(Boolean);
    const body = str(p.body, 4e3, { multiline: true });
    if (!items.length && !body) core2.fail("Indiquez les pièces manquantes.");
    const now = core2.now();
    const u = await store.update("orion_cases", c.id, {
      status: "missing",
      missing_at: now,
      missing_items: items,
      citizen_unread: true,
      last_activity_at: now,
      assignee_identifier: c.assignee_identifier || ctx.identifier,
      assignee_name: c.assignee_name || ctx.role.name
    }, { status: c.status });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    const text = [body, items.length ? "Pièces à fournir :\n" + items.map((i) => `• ${i}`).join("\n") : ""].filter(Boolean).join("\n\n");
    await addMessage(core2, "case", c.id, "agent", ctx, text);
    await addEvent(core2, "case", c.id, "missing", `Pièces manquantes demandées${items.length ? ` (${items.length})` : ""}`, ctx);
    await notifyCitizen(u, `Pièces manquantes — ${u.number}`, "Votre dossier est incomplet : complétez-le depuis votre espace citoyen.");
    await core2.audit(ctx, "case_missing", { target: u.number, details: items.join(" ; ").slice(0, 900), refType: "case", refId: u.id });
    return agentRow(u, now);
  }
  async function decide(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    assertOpen(c);
    const decision = oneOf(p.decision, ["accepted", "refused"], "Décision");
    const reason = str(p.reason, 3e3, { required: true, label: "Motivation", multiline: true });
    const type = caseType(core2, c.type) || { id: c.type, label: c.type_label, registry: null, fields: [] };
    let job = c.business_job || null;
    if (p.job) job = str(p.job, 60);
    if (decision === "accepted" && (type.registry === "create" || type.registry === "takeover")) {
      if (!job) core2.fail("Indiquez le métier en jeu correspondant à l'entreprise (registre).");
    }
    if (job && !(await core2.jobs()).has(job)) core2.fail("Métier inconnu.");
    const now = core2.now();
    const branding = core2.cfg("Branding", {});
    const fieldsRows = type.fields.filter((f) => c.fields && c.fields[f.key] !== void 0 && f.type !== "textarea").slice(0, 8).map((f) => [f.label, f.type === "check" ? c.fields[f.key] ? "Oui" : "Non" : f.type === "money" ? `${Number(c.fields[f.key]).toLocaleString("fr-FR")} $` : String(c.fields[f.key])]);
    const letter = decisionLetter({
      branding,
      serviceLabel: serviceLabel(core2, c.service_id),
      number: c.number,
      typeLabel: c.type_label,
      applicant: c.applicant_name,
      title: c.title,
      accepted: decision === "accepted",
      reason,
      agentName: ctx.role.name,
      agentGrade: ctx.role.governor ? "Gouverneur" : ctx.role.service && ctx.role.service.gradeLabel || ctx.role.gradeLabel,
      at: now,
      extra: [["Date de dépôt", c.submitted_at ? new Date(Number(c.submitted_at)).toLocaleDateString("fr-FR") : ""], ...fieldsRows]
    });
    const u = await store.update("orion_cases", c.id, {
      status: decision,
      decision,
      decision_reason: reason,
      decision_letter: letter,
      decided_at: now,
      decided_by_name: ctx.role.name,
      business_job: job,
      citizen_unread: true,
      last_activity_at: now,
      missing_at: null,
      assignee_identifier: c.assignee_identifier || ctx.identifier,
      assignee_name: c.assignee_name || ctx.role.name
    }, { status: c.status });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    await addEvent(core2, "case", c.id, "decided", decision === "accepted" ? "Décision : demande acceptée" : "Décision : demande refusée", ctx);
    await notifyCitizen(u, `Décision sur votre dossier ${u.number}`, decision === "accepted" ? "Votre demande est acceptée. Le courrier de décision est disponible." : "Votre demande est refusée. Le courrier motivé est disponible.");
    await core2.audit(ctx, "case_decide", { target: u.number, details: `${decision} — ${reason.slice(0, 500)}`, refType: "case", refId: u.id });
    await core2.emit("case.decided", { case: u, caseType: type });
    return agentRow(u, now);
  }
  async function close(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    if (!["accepted", "refused"].includes(c.status)) core2.fail("Seul un dossier tranché peut être clos.");
    const u = await store.update("orion_cases", c.id, { status: "closed", closed_at: core2.now(), last_activity_at: core2.now() }, { status: c.status });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    await addEvent(core2, "case", c.id, "closed", "Dossier clos", ctx);
    await core2.audit(ctx, "case_close", { target: u.number, refType: "case", refId: u.id });
    return agentRow(u, core2.now());
  }
  async function note(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    const body = msgBody(p.body, "Note");
    const nrow = await addNote(core2, "case", c.id, ctx, body);
    await core2.audit(ctx, "case_note", { target: c.number, refType: "case", refId: c.id });
    return nrow;
  }
  const handlers = { list: list3, get: detail, take, message, requestMissing, decide, close, note };
  for (const [k, fn] of Object.entries(handlers)) {
    core2.rpc(`instruction.${k}`, { need: "mcca.cases", devices: PC_WEB7 }, (ctx, p) => fn(ctx, "instruction", p));
    core2.rpc(`desk.${k}`, { need: "service.cases", devices: DESK }, (ctx, p) => fn(ctx, "desk", p));
  }
  core2.rpc("instruction.colleagues", { need: "mcca.cases", devices: PC_WEB7 }, async () => agentsOf(core2, mccaServiceIds(core2), "cases"));
  core2.rpc("instruction.assign", { need: "mcca.cases", devices: PC_WEB7 }, async (ctx, p) => {
    const c = await agentCase(ctx, "instruction", p.id);
    assertOpen(c);
    const target = p.identifier ? str(p.identifier, 100) : ctx.identifier;
    const r = await core2.roleOf(target);
    const ok = r && (r.governor || r.service && r.service.perms.cases && (r.service.id === c.service_id || r.mcca && mccaServiceIds(core2).includes(c.service_id)));
    if (!ok) core2.fail("Cet agent ne peut pas instruire ce dossier.");
    const patch = { assignee_identifier: r.identifier, assignee_name: r.name, last_activity_at: core2.now() };
    if (c.status === "submitted") patch.status = "review";
    const u = await store.update("orion_cases", c.id, patch, { status: c.status });
    if (!u) core2.fail("Ce dossier a changé entre-temps. Rechargez.");
    await addEvent(core2, "case", c.id, "assigned", r.identifier === ctx.identifier ? `Pris en charge par ${r.name}` : `Assigné à ${r.name} par ${ctx.role.name}`, ctx, { isPublic: false });
    if (patch.status) {
      await addEvent(core2, "case", c.id, "review", "Dossier en cours d'instruction", ctx);
      await notifyCitizen(u, `Dossier ${u.number} en instruction`, "Un agent a pris en charge votre dossier.");
    }
    if (r.identifier !== ctx.identifier) await core2.notify(r.identifier, `Dossier assigné — ${u.number}`, `${ctx.role.name} vous a confié « ${u.title} ».`, { link: await agentLink(r.identifier, u) });
    await core2.audit(ctx, "case_assign", { target: u.number, details: r.name, refType: "case", refId: u.id });
    return agentRow(u, core2.now());
  });
  core2.rpc("instruction.priority", { need: "mcca.cases", devices: PC_WEB7 }, async (ctx, p) => {
    const c = await agentCase(ctx, "instruction", p.id);
    const priority = int(p.priority, { min: 0, max: 2, label: "Priorité" });
    const u = await store.update("orion_cases", c.id, { priority });
    await addEvent(core2, "case", c.id, "priority", `Priorité : ${["normale", "haute", "urgente"][priority]}`, ctx, { isPublic: false });
    return agentRow(u, core2.now());
  });
  core2.rpc("instruction.checklist", { need: "mcca.cases", devices: PC_WEB7 }, async (ctx, p) => {
    const c = await agentCase(ctx, "instruction", p.id);
    const type = caseType(core2, c.type);
    const len = type ? type.checklist.length : 0;
    const checked = toArr(p.checked).slice(0, len).map((x) => bool(x));
    while (checked.length < len) checked.push(false);
    const u = await store.update("orion_cases", c.id, { checklist: checked });
    return agentRow(u, core2.now());
  });
  core2.rpc("instruction.templates", { need: ["mcca.cases", "service.cases"] }, async () => settings(core2).replyTemplates);
  return { publicCase };
}

// core/modules/citizen/subsidies.js
var PC_WEB8 = ["pc", "web"];
var OPEN = ["submitted", "review", "missing"];
var SUBSIDY_STATUS = {
  submitted: "Déposée",
  review: "En instruction",
  missing: "Pièces manquantes",
  awaiting_gov: "En attente de validation financière",
  approved: "Approuvée",
  refused: "Refusée",
  active: "Versements en cours",
  done: "Versée"
};
var num3 = (v) => v === null || v === void 0 ? null : Number(v);
function norm(r) {
  if (!r) return r;
  for (const k of ["amount_requested", "amount_proposed", "weeks", "weeks_requested", "proposed_at", "decided_at", "paid_weeks", "paid_total", "last_activity_at"]) r[k] = num3(r[k]);
  return r;
}
function bossView(r) {
  if (!r) return null;
  norm(r);
  return {
    id: r.id,
    number: r.number,
    job: r.job,
    job_label: r.job_label,
    requester_name: r.requester_name,
    created_by_mcca: r.created_by_mcca,
    amount_requested: r.amount_requested,
    amount_proposed: r.amount_proposed,
    weeks: r.weeks,
    weeks_requested: r.weeks_requested,
    reason: r.reason,
    usage_plan: r.usage_plan,
    links: r.links || [],
    status: r.status,
    statusLabel: SUBSIDY_STATUS[r.status] || r.status,
    missing_note: r.status === "missing" ? r.missing_note : null,
    gov_reason: r.status === "refused" ? r.gov_reason : null,
    decided_at: r.decided_at,
    withdrawn: r.withdrawn,
    paid_weeks: r.paid_weeks,
    paid_total: r.paid_total,
    boss_unread: r.boss_unread,
    created_at: r.created_at,
    updated_at: r.updated_at,
    assignee_name: r.assignee_name
  };
}
function registerSubsidies(core2) {
  const { store } = core2;
  const T2 = "orion_subsidy_requests";
  const bossLink = (r) => `app:business.subsidies?id=${r.id}`;
  const agentLink = (r) => `app:mcca.subsidies?id=${r.id}`;
  function bounds() {
    return settings(core2).subsidies;
  }
  function cleanAmounts(p) {
    const b = bounds();
    const amount = money(p.amount, { label: "Montant par versement" });
    if (amount < Number(b.minAmount || 1) || amount > Number(b.maxAmount)) core2.fail(`Montant par versement : entre ${b.minAmount} $ et ${b.maxAmount} $.`);
    const weeks = int(p.weeks ?? 1, { min: 1, max: Number(b.maxWeeks) || 12, label: "Nombre de versements" });
    return { amount, weeks };
  }
  async function notifyAgents(r, title, body) {
    if (r.assignee_identifier) {
      await core2.notify(r.assignee_identifier, title, body, { link: agentLink(r) });
      return;
    }
  }
  async function bossNotify(r, title, body) {
    await notifyBosses(core2, r.job, title, body, bossLink(r), { also: r.created_by_mcca ? [] : [r.requester_identifier] });
  }
  async function create(ctx, job, p, byMcca) {
    const jobs = await core2.jobs();
    if (!jobs.has(job)) core2.fail("Entreprise inconnue.");
    if ((core2.cfg("Business.exempt", {}) || {})[job]) core2.fail("Cette entité n'est pas une entreprise éligible.");
    const { amount, weeks } = cleanAmounts(p);
    const reason = str(p.reason, 1500, { required: true, label: "Motif", multiline: true });
    const usage = str(p.usage, 3e3, { required: true, label: "Usage prévu", multiline: true });
    const links = cleanLinks(core2, p.links, []);
    const need2 = Number(bounds().requireLinks) || 0;
    if (!byMcca && links.length < need2) core2.fail(`Ajoutez au moins ${need2} justificatif(s) (lien).`);
    const open = Number(await store.scalar(`SELECT COUNT(*) FROM ${T2} WHERE deleted = 0 AND job = ? AND status IN ('submitted','review','missing','awaiting_gov')`, [job])) || 0;
    if (open >= Number(bounds().maxOpenPerJob || 2)) core2.fail("Cette entreprise a déjà des demandes en cours d'examen.");
    const now = core2.now();
    const r = await store.insert(T2, {
      number: await store.nextNumber("SUB"),
      job,
      job_label: jobLabel(jobs, job),
      requester_identifier: ctx.identifier,
      requester_name: ctx.role.name,
      created_by_mcca: !!byMcca,
      amount_requested: amount,
      weeks,
      weeks_requested: weeks,
      reason,
      usage_plan: usage,
      links,
      status: byMcca ? "review" : "submitted",
      last_activity_at: now,
      agent_unread: !byMcca,
      assignee_identifier: byMcca ? ctx.identifier : null,
      assignee_name: byMcca ? ctx.role.name : null
    });
    await addEvent(core2, "subsidy", r.id, "submitted", byMcca ? `Demande créée par le M.C.C.A pour ${r.job_label}` : "Demande déposée par l'entreprise", ctx);
    if (byMcca) await bossNotify(r, `Demande de subvention ${r.number}`, `Le M.C.C.A a ouvert une demande de subvention au nom de votre entreprise (${amount} $ × ${weeks}).`);
    else await bossNotify(r, `Demande de subvention ${r.number} déposée`, "Votre demande a été transmise au M.C.C.A pour instruction.");
    await core2.audit(ctx, "subsidy_request", { target: `${r.number} — ${r.job_label}`, details: `${amount} $ × ${weeks}`, refType: "subsidy", refId: r.id });
    return r;
  }
  async function bossReq(ctx, idv) {
    const r = await store.get(T2, id(idv, "Demande"));
    if (!r || r.job !== ctx.role.boss.job) core2.fail("Demande introuvable.");
    return r;
  }
  core2.rpc("subsidies.settings", { need: ["boss", "mcca.subsidies", "governor"] }, async () => ({ ...bounds(), allowedHosts: settings(core2).allowedHosts }));
  core2.rpc("subsidies.mine", { need: "boss" }, async (ctx) => (await store.find(T2, { job: ctx.role.boss.job }, { order: "created_at DESC", limit: 100 })).map(bossView));
  core2.rpc("subsidies.get", { need: "boss" }, async (ctx, p) => {
    let r = await bossReq(ctx, p.id);
    if (r.boss_unread) r = await store.update(T2, r.id, { boss_unread: false }) || r;
    return {
      request: bossView(r),
      events: (await listEvents(core2, "subsidy", r.id)).map((e) => ({ id: e.id, kind: e.kind, label: e.label, actor_name: e.actor_name, created_at: e.created_at })),
      messages: (await listMessages(core2, "subsidy", r.id)).map((m) => ({ id: m.id, side: m.side, author_name: m.author_name, body: m.body, links: m.links || [], created_at: m.created_at, mine: m.author_identifier === ctx.identifier }))
    };
  });
  core2.rpc("subsidies.create", { need: "boss" }, async (ctx, p) => bossView(await create(ctx, ctx.role.boss.job, p, false)));
  core2.rpc("subsidies.complete", { need: "boss" }, async (ctx, p) => {
    const r = await bossReq(ctx, p.id);
    if (r.status !== "missing") core2.fail("Cette demande n'attend pas de complément.");
    const links = [...r.links || [], ...cleanLinks(core2, p.links, [])].slice(0, settings(core2).maxLinks + 4);
    const body = str(p.message, 4e3, { multiline: true });
    const u = await store.update(T2, r.id, { links, status: "review", agent_unread: true, last_activity_at: core2.now() }, { status: "missing" });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    if (body) await addMessage(core2, "subsidy", r.id, "citizen", ctx, body);
    await addEvent(core2, "subsidy", r.id, "completed", "Compléments fournis par l'entreprise", ctx);
    await notifyAgents(u, `Compléments reçus — ${u.number}`, `${u.job_label} a complété sa demande de subvention.`);
    return bossView(u);
  });
  core2.rpc("subsidies.message", { need: "boss" }, async (ctx, p) => {
    const r = await bossReq(ctx, p.id);
    if (["done", "refused"].includes(r.status)) core2.fail("La messagerie de cette demande est fermée.");
    const body = msgBody(p.body);
    await addMessage(core2, "subsidy", r.id, "citizen", ctx, body, cleanLinks(core2, p.links, []));
    await store.update(T2, r.id, { agent_unread: true, last_activity_at: core2.now() });
    await notifyAgents(r, `Message — ${r.number}`, body.slice(0, 160));
    return { ok: true };
  });
  core2.rpc("subsidies.withdraw", { need: "boss" }, async (ctx, p) => {
    const r = await bossReq(ctx, p.id);
    if (!OPEN.includes(r.status)) core2.fail("Cette demande ne peut plus être retirée.");
    const u = await store.update(T2, r.id, { status: "refused", withdrawn: true, gov_reason: "Demande retirée par l'entreprise.", decided_at: core2.now(), last_activity_at: core2.now() }, { status: r.status });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    await addEvent(core2, "subsidy", r.id, "withdrawn", "Demande retirée par l'entreprise", ctx);
    await core2.audit(ctx, "subsidy_withdraw", { target: u.number, refType: "subsidy", refId: u.id });
    return bossView(u);
  });
  const need = { need: "mcca.subsidies", devices: PC_WEB8 };
  async function mReq(idv) {
    const r = await store.get(T2, id(idv, "Demande"));
    if (!r) core2.fail("Demande introuvable.");
    return norm(r);
  }
  function assertOpen(r) {
    if (!OPEN.includes(r.status)) core2.fail("Cette demande n'est plus en instruction.");
  }
  core2.rpc("subsidies.queue", need, async (ctx, p) => {
    const where = ["deleted = 0"];
    const params = [];
    const status = str(p.status, 14) || "open";
    if (status === "open") where.push("status IN ('submitted','review','missing')");
    else if (status !== "all") {
      oneOf(status, Object.keys(SUBSIDY_STATUS), "Statut");
      where.push("status = ?");
      params.push(status);
    }
    if (p.assignee === "me") {
      where.push("assignee_identifier = ?");
      params.push(ctx.identifier);
    } else if (p.assignee === "none") where.push("assignee_identifier IS NULL");
    if (p.q) {
      const t = `%${str(p.q, 60).replace(/[%_]/g, "")}%`;
      where.push("(number LIKE ? OR job LIKE ? OR job_label LIKE ?)");
      params.push(t, t, t);
    }
    const rows = store.decodeAll(T2, await store.query(`SELECT * FROM ${T2} WHERE ${where.join(" AND ")} ORDER BY FIELD(status, 'missing', 'review', 'submitted') DESC, created_at ASC LIMIT 300`, params)).map(norm);
    const counts = {};
    for (const r of await store.query(`SELECT status, COUNT(*) AS n FROM ${T2} WHERE deleted = 0 GROUP BY status`)) counts[r.status] = Number(r.n);
    return { rows, counts };
  });
  core2.rpc("subsidies.detail", need, async (ctx, p) => {
    let r = await mReq(p.id);
    if (r.agent_unread && (!r.assignee_identifier || r.assignee_identifier === ctx.identifier)) r = norm(await store.update(T2, r.id, { agent_unread: false })) || r;
    const history = (await store.find(T2, { job: r.job }, { order: "created_at DESC", limit: 10 })).filter((x) => x.id !== r.id).map(norm).map((x) => ({ id: x.id, number: x.number, status: x.status, amount: x.amount_proposed ?? x.amount_requested, weeks: x.weeks, created_at: x.created_at }));
    let payments = [];
    try {
      payments = await store.query("SELECT * FROM orion_subsidies WHERE deleted = 0 AND request_id = ? LIMIT 5", [r.id]);
    } catch {
      payments = [];
    }
    return {
      request: r,
      statusLabel: SUBSIDY_STATUS[r.status],
      events: await listEvents(core2, "subsidy", r.id, { all: true }),
      messages: await listMessages(core2, "subsidy", r.id),
      notes: await listNotes(core2, "subsidy", r.id),
      history,
      engine: payments
    };
  });
  core2.rpc("subsidies.colleagues", need, async () => agentsOf(core2, mccaServiceIds(core2), "subsidies"));
  core2.rpc("subsidies.assign", need, async (ctx, p) => {
    const r = await mReq(p.id);
    assertOpen(r);
    const target = p.identifier ? str(p.identifier, 100) : ctx.identifier;
    const tr = await core2.roleOf(target);
    if (!tr || !core2.has(tr, "mcca.subsidies")) core2.fail("Cet agent ne peut pas instruire les subventions.");
    const patch = { assignee_identifier: tr.identifier, assignee_name: tr.name, last_activity_at: core2.now() };
    if (r.status === "submitted") patch.status = "review";
    const u = await store.update(T2, r.id, patch, { status: r.status });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    await addEvent(core2, "subsidy", r.id, "assigned", `Instruction confiée à ${tr.name}`, ctx, { isPublic: false });
    if (patch.status) {
      await addEvent(core2, "subsidy", r.id, "review", "Demande en cours d'instruction par le M.C.C.A", ctx);
      await store.update(T2, r.id, { boss_unread: true });
      await bossNotify(u, `Subvention ${u.number} en instruction`, "Le M.C.C.A examine votre demande.");
    }
    if (tr.identifier !== ctx.identifier) await core2.notify(tr.identifier, `Subvention assignée — ${u.number}`, `${ctx.role.name} vous confie la demande de ${u.job_label}.`, { link: agentLink(u) });
    await core2.audit(ctx, "subsidy_assign", { target: u.number, details: tr.name, refType: "subsidy", refId: u.id });
    return norm(u);
  });
  core2.rpc("subsidies.reply", need, async (ctx, p) => {
    const r = await mReq(p.id);
    const body = msgBody(p.body);
    await addMessage(core2, "subsidy", r.id, "agent", ctx, body, cleanLinks(core2, p.links, []));
    const patch = { boss_unread: true, last_activity_at: core2.now() };
    if (!r.assignee_identifier && OPEN.includes(r.status)) Object.assign(patch, { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name });
    if (r.status === "submitted") patch.status = "review";
    await store.update(T2, r.id, patch);
    await bossNotify(r, `Message du M.C.C.A — ${r.number}`, body.slice(0, 160));
    return { ok: true };
  });
  core2.rpc("subsidies.requestMissing", need, async (ctx, p) => {
    const r = await mReq(p.id);
    if (!["submitted", "review"].includes(r.status)) core2.fail("Pièces demandables uniquement pendant l'instruction.");
    const note = str(p.body, 3e3, { required: true, label: "Pièces demandées", multiline: true });
    const u = await store.update(T2, r.id, {
      status: "missing",
      missing_note: note,
      boss_unread: true,
      last_activity_at: core2.now(),
      assignee_identifier: r.assignee_identifier || ctx.identifier,
      assignee_name: r.assignee_name || ctx.role.name
    }, { status: r.status });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    await addMessage(core2, "subsidy", r.id, "agent", ctx, `Pièces complémentaires demandées :
${note}`);
    await addEvent(core2, "subsidy", r.id, "missing", "Pièces complémentaires demandées", ctx);
    await bossNotify(u, `Subvention ${u.number} : pièces manquantes`, "Le M.C.C.A attend des justificatifs complémentaires.");
    await core2.audit(ctx, "subsidy_missing", { target: u.number, refType: "subsidy", refId: u.id });
    return norm(u);
  });
  core2.rpc("subsidies.propose", need, async (ctx, p) => {
    const r = await mReq(p.id);
    if (!["submitted", "review"].includes(r.status)) core2.fail("La demande doit être en instruction (pièces complètes).");
    const { amount, weeks } = cleanAmounts({ amount: p.amount ?? r.amount_requested, weeks: p.weeks ?? r.weeks_requested });
    const opinion = str(p.opinion, 3e3, { required: true, label: "Avis du M.C.C.A", multiline: true });
    const now = core2.now();
    const u = await store.update(T2, r.id, {
      status: "awaiting_gov",
      amount_proposed: amount,
      weeks,
      opinion,
      proposed_by_name: ctx.role.name,
      proposed_at: now,
      assignee_identifier: r.assignee_identifier || ctx.identifier,
      assignee_name: r.assignee_name || ctx.role.name,
      boss_unread: true,
      last_activity_at: now
    }, { status: r.status });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    const adj = amount !== r.amount_requested || weeks !== r.weeks_requested;
    await addEvent(core2, "subsidy", r.id, "awaiting_gov", `Avis favorable du M.C.C.A${adj ? ` (montant ajusté : ${amount} $ × ${weeks})` : ""} — en attente de validation financière`, ctx);
    await bossNotify(u, `Subvention ${u.number} : avis favorable`, `Votre demande est transmise au Gouverneur pour validation financière (${amount} $ × ${weeks}).`);
    for (const g of await governors()) await core2.notify(g, `Validation financière — ${u.number}`, `${u.job_label} : ${amount} $ × ${weeks} versement(s).`, { link: `app:gov.validations?id=${u.id}` });
    await core2.audit(ctx, "subsidy_propose", { target: u.number, details: `${amount} $ × ${weeks}`, refType: "subsidy", refId: u.id });
    return norm(u);
  });
  core2.rpc("subsidies.recall", need, async (ctx, p) => {
    const r = await mReq(p.id);
    if (r.status !== "awaiting_gov") core2.fail("Seule une demande en attente de validation peut être rappelée.");
    const u = await store.update(T2, r.id, { status: "review", last_activity_at: core2.now() }, { status: "awaiting_gov" });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    await addEvent(core2, "subsidy", r.id, "review", "Demande rappelée en instruction par le M.C.C.A", ctx);
    await core2.audit(ctx, "subsidy_recall", { target: u.number, refType: "subsidy", refId: u.id });
    return norm(u);
  });
  core2.rpc("subsidies.reject", need, async (ctx, p) => {
    const r = await mReq(p.id);
    assertOpen(r);
    const reason = str(p.reason, 3e3, { required: true, label: "Motif du refus", multiline: true });
    const u = await store.update(T2, r.id, { status: "refused", opinion: reason, gov_reason: reason, decided_at: core2.now(), boss_unread: true, last_activity_at: core2.now() }, { status: r.status });
    if (!u) core2.fail("Cette demande a changé entre-temps. Rechargez.");
    await addEvent(core2, "subsidy", r.id, "refused", "Demande refusée par le M.C.C.A", ctx);
    await bossNotify(u, `Subvention ${u.number} refusée`, reason.slice(0, 200));
    await sendBizdoc(u, false, reason, ctx);
    await core2.audit(ctx, "subsidy_reject", { target: u.number, details: reason.slice(0, 500), refType: "subsidy", refId: u.id });
    return norm(u);
  });
  core2.rpc("subsidies.note", need, async (ctx, p) => {
    const r = await mReq(p.id);
    return addNote(core2, "subsidy", r.id, ctx, msgBody(p.body, "Note"));
  });
  core2.rpc("subsidies.createFor", need, async (ctx, p) => norm(await create(ctx, str(p.job, 60, { required: true, label: "Entreprise" }), p, true)));
  async function governors() {
    let list3 = [];
    try {
      list3 = await core2.game.listEmployees(core2.cfg("Governor.job", core2.cfg("Gov.job", "gouvernement")));
    } catch {
      list3 = [];
    }
    const out = [];
    for (const ch of list3.slice(0, 150)) {
      const r = await core2.roleOf(ch.identifier);
      if (r && r.governor) out.push(r.identifier);
    }
    return out;
  }
  function govView(r) {
    norm(r);
    return {
      id: r.id,
      number: r.number,
      job: r.job,
      job_label: r.job_label,
      status: r.status,
      statusLabel: SUBSIDY_STATUS[r.status],
      amount_requested: r.amount_requested,
      amount_proposed: r.amount_proposed,
      weeks: r.weeks,
      weeks_requested: r.weeks_requested,
      total: (r.amount_proposed ?? r.amount_requested) * r.weeks,
      reason: r.reason,
      usage_plan: r.usage_plan,
      opinion: r.opinion,
      proposed_by_name: r.proposed_by_name,
      proposed_at: r.proposed_at,
      gov_name: r.gov_name,
      gov_reason: r.gov_reason,
      decided_at: r.decided_at,
      paid_weeks: r.paid_weeks,
      paid_total: r.paid_total,
      links: r.links || [],
      created_at: r.created_at
    };
  }
  core2.rpc("gov.validations.list", { need: "governor" }, async () => {
    const pending = (await store.find(T2, { status: "awaiting_gov" }, { order: "proposed_at ASC", limit: 200 })).map(govView);
    const hist = store.decodeAll(T2, await store.query(`SELECT * FROM ${T2} WHERE deleted = 0 AND gov_identifier IS NOT NULL ORDER BY decided_at DESC LIMIT 100`)).map(govView);
    const stats = {
      pending: pending.length,
      pendingTotal: pending.reduce((s, r) => s + r.total, 0),
      active: Number(await store.scalar(`SELECT COUNT(*) FROM ${T2} WHERE deleted = 0 AND status IN ('approved','active')`)) || 0,
      paidTotal: Number(await store.scalar(`SELECT COALESCE(SUM(paid_total), 0) FROM ${T2} WHERE deleted = 0`)) || 0
    };
    return { pending, history: hist, stats };
  });
  core2.rpc("gov.validations.decide", { need: "governor" }, async (ctx, p) => {
    const r = await mReq(p.id);
    if (r.status !== "awaiting_gov") core2.fail("Cette demande n'attend pas de validation.");
    const approve = p.approve === true;
    const reason = str(p.reason, 2e3, { required: !approve, label: "Motif du refus", multiline: true });
    const now = core2.now();
    const u = norm(await store.update(T2, r.id, {
      status: approve ? "approved" : "refused",
      gov_identifier: ctx.identifier,
      gov_name: ctx.role.name,
      gov_reason: reason || null,
      decided_at: now,
      boss_unread: true,
      last_activity_at: now
    }, { status: "awaiting_gov" }));
    if (!u) core2.fail("Cette demande a déjà été traitée.");
    await addEvent(core2, "subsidy", r.id, approve ? "approved" : "refused", approve ? "Transaction approuvée par le Gouverneur" : "Transaction refusée par le Gouverneur", ctx);
    await bossNotify(
      u,
      approve ? `Subvention ${u.number} approuvée` : `Subvention ${u.number} refusée`,
      approve ? `${u.amount_proposed} $ × ${u.weeks} versement(s) hebdomadaire(s).` : reason.slice(0, 200)
    );
    if (u.assignee_identifier) await core2.notify(u.assignee_identifier, `Validation financière — ${u.number}`, approve ? "Approuvée par le Gouverneur." : `Refusée : ${reason.slice(0, 150)}`, { link: agentLink(u) });
    await sendBizdoc(u, approve, approve ? u.opinion || "" : reason, ctx);
    await core2.audit(ctx, approve ? "subsidy_approve" : "subsidy_refuse", { target: `${u.number} — ${u.job_label}`, details: approve ? `${u.amount_proposed} $ × ${u.weeks}` : reason, refType: "subsidy", refId: u.id });
    if (approve) await core2.emit("subsidy.approved", { request: u });
    return govView(u);
  });
  async function sendBizdoc(r, approved, text, ctx) {
    if (!core2.bizdocs || typeof core2.bizdocs.send !== "function") return;
    try {
      await core2.bizdocs.send({
        job: r.job,
        kind: "decision",
        title: `Subvention ${r.number} — ${approved ? "approuvée" : "refusée"}`,
        body: approved ? `Votre demande de subvention est approuvée : ${r.amount_proposed} $ par semaine pendant ${r.weeks} semaine(s).` : `Votre demande de subvention est refusée.
Motif : ${text}`,
        url: null,
        refType: "subsidy",
        refId: r.id
      }, ctx);
    } catch (e) {
      core2.log.warn && core2.log.warn(`[orion] bizdocs subvention : ${e && e.message}`);
    }
  }
  core2.on("subsidy.created", async ({ requestId, subsidyId } = {}) => {
    const r = requestId && await store.get(T2, requestId);
    if (!r || !["approved", "active"].includes(r.status)) return;
    const u = norm(await store.update(T2, r.id, { status: "active", subsidy_id: subsidyId || r.subsidy_id, boss_unread: true }));
    if (r.status === "approved") {
      await addEvent(core2, "subsidy", r.id, "active", "Versements programmés", core2.SYSTEM);
      await bossNotify(u, `Subvention ${u.number} : versements programmés`, `${u.weeks} versement(s) de ${u.amount_proposed} $.`);
    }
  });
  core2.on("subsidy.paid", async ({ requestId, amount, week } = {}) => {
    const r = requestId && await store.get(T2, requestId);
    if (!r || !["approved", "active"].includes(r.status)) return;
    const log = Array.isArray(r.paid_log) ? r.paid_log : [];
    const key = String(week || core2.now());
    if (log.some((x) => x.week === key)) return;
    const paid = Number(amount) || 0;
    const paidWeeks = (Number(r.paid_weeks) || 0) + 1;
    const done = paidWeeks >= Number(r.weeks);
    const u = norm(await store.update(T2, r.id, {
      paid_log: [...log, { week: key, amount: paid, at: core2.now() }].slice(-60),
      paid_weeks: paidWeeks,
      paid_total: (Number(r.paid_total) || 0) + paid,
      status: done ? "done" : "active",
      boss_unread: true
    }));
    await addEvent(core2, "subsidy", r.id, done ? "done" : "paid", `Versement ${paidWeeks}/${r.weeks} : ${paid} $${done ? " — subvention entièrement versée" : ""}`, core2.SYSTEM);
    await bossNotify(u, `Subvention ${u.number} : versement reçu`, `${paid} $ (${paidWeeks}/${u.weeks}).`);
  });
  core2.mirror.register("subsidy_notice", async (refId) => {
    const r = refId && await store.get(T2, String(refId));
    if (!r) return null;
    norm(r);
    return {
      number: r.number,
      company: r.job_label,
      status: r.status,
      statusLabel: SUBSIDY_STATUS[r.status] || r.status,
      amount: r.amount_proposed ?? r.amount_requested,
      weeks: r.weeks,
      total: (r.amount_proposed ?? r.amount_requested) * r.weeks,
      paidWeeks: r.paid_weeks,
      paidTotal: r.paid_total,
      decidedAt: r.decided_at,
      depositedAt: r.created_at
    };
  });
}

// core/modules/citizen/contact.js
var MIN = 6e4;
var TICKET_STATUS = { open: "En attente du M.C.C.A", pending: "Réponse reçue", closed: "Clos" };
function registerContact(core2) {
  const { store } = core2;
  const T2 = "orion_tickets";
  const S = "orion_slots";
  const bossLink = (t) => `app:business.contact?ticket=${t.id}`;
  const agentLink = (t) => `app:mcca.inbox?ticket=${t.id}`;
  const subjects = () => settings(core2).ticketSubjects;
  const subjectLabel = (id2) => (subjects().find((s) => s.id === id2) || {}).label || id2;
  const tview = (t) => t && { ...t, last_message_at: Number(t.last_message_at) || 0, closed_at: t.closed_at ? Number(t.closed_at) : null, subjectLabel: subjectLabel(t.subject), statusLabel: TICKET_STATUS[t.status] };
  const sview = (s) => s && { ...s, starts_at: Number(s.starts_at), ends_at: Number(s.ends_at), booked_at: s.booked_at ? Number(s.booked_at) : null };
  async function bossTicket(ctx, idv) {
    const t = await store.get(T2, id(idv, "Message"));
    if (!t || t.job !== ctx.role.boss.job) core2.fail("Conversation introuvable.");
    return t;
  }
  const publicMsgs = async (ctx, t) => (await listMessages(core2, "ticket", t.id)).map((m) => ({ id: m.id, side: m.side, author_name: m.author_name, body: m.body, links: m.links || [], created_at: m.created_at, mine: m.author_identifier === ctx.identifier }));
  core2.rpc("tickets.subjects", { need: ["boss", "mcca"] }, async () => subjects());
  core2.rpc("tickets.mine", { need: "boss" }, async (ctx) => (await store.find(T2, { job: ctx.role.boss.job }, { order: "last_message_at DESC", limit: 100 })).map(tview).map(({ agent_unread, ...x }) => x));
  core2.rpc("tickets.get", { need: "boss" }, async (ctx, p) => {
    let t = await bossTicket(ctx, p.id);
    if (t.boss_unread) t = await store.update(T2, t.id, { boss_unread: false }) || t;
    const { agent_unread, ...pub } = tview(t);
    return { ticket: pub, messages: await publicMsgs(ctx, t) };
  });
  core2.rpc("tickets.open", { need: "boss" }, async (ctx, p) => {
    const subject = oneOf(str(p.subject, 30), subjects().map((s) => s.id), "Sujet");
    const title = str(p.title, 150, { required: true, label: "Objet" });
    const body = msgBody(p.body);
    const links = cleanLinks(core2, p.links, []);
    const job = ctx.role.boss.job;
    const open = Number(await store.scalar(`SELECT COUNT(*) FROM ${T2} WHERE deleted = 0 AND job = ? AND status <> 'closed'`, [job])) || 0;
    if (open >= 10) core2.fail("Trop de conversations ouvertes : clôturez-en avant d'en ouvrir une nouvelle.");
    const now = core2.now();
    const t = await store.insert(T2, {
      number: await store.nextNumber("MSG"),
      job,
      job_label: jobLabel(await core2.jobs(), job),
      subject,
      title,
      status: "open",
      opened_by_identifier: ctx.identifier,
      opened_by_name: ctx.role.name,
      last_message_at: now,
      agent_unread: true,
      boss_unread: false
    });
    await addMessage(core2, "ticket", t.id, "citizen", ctx, body, links);
    await addEvent(core2, "ticket", t.id, "open", `Conversation ouverte : ${subjectLabel(subject)}`, ctx);
    await core2.audit(ctx, "ticket_open", { target: `${t.number} — ${t.job_label}`, details: title, refType: "ticket", refId: t.id });
    return tview(t);
  });
  core2.rpc("tickets.reply", { need: "boss" }, async (ctx, p) => {
    const t = await bossTicket(ctx, p.id);
    if (t.status === "closed") core2.fail("Conversation close : ouvrez-en une nouvelle.");
    const body = msgBody(p.body);
    await addMessage(core2, "ticket", t.id, "citizen", ctx, body, cleanLinks(core2, p.links, []));
    await store.update(T2, t.id, { status: "open", agent_unread: true, last_message_at: core2.now() });
    if (t.assignee_identifier) await core2.notify(t.assignee_identifier, `Réponse de ${t.job_label} — ${t.number}`, body.slice(0, 160), { link: agentLink(t) });
    return { ok: true };
  });
  core2.rpc("tickets.close", { need: "boss" }, async (ctx, p) => {
    const t = await bossTicket(ctx, p.id);
    if (t.status === "closed") return tview(t);
    const u = await store.update(T2, t.id, { status: "closed", closed_at: core2.now() });
    await addEvent(core2, "ticket", t.id, "closed", "Conversation close par l'entreprise", ctx);
    return tview(u);
  });
  async function agentTicket(idv) {
    const t = await store.get(T2, id(idv, "Message"));
    if (!t) core2.fail("Conversation introuvable.");
    return t;
  }
  core2.rpc("inbox.list", { need: "mcca" }, async (ctx, p) => {
    const where = ["deleted = 0"];
    const params = [];
    const status = str(p.status, 10) || "active";
    if (status === "active") where.push("status <> 'closed'");
    else if (status !== "all") {
      oneOf(status, Object.keys(TICKET_STATUS), "Statut");
      where.push("status = ?");
      params.push(status);
    }
    if (p.assignee === "me") {
      where.push("assignee_identifier = ?");
      params.push(ctx.identifier);
    } else if (p.assignee === "none") where.push("assignee_identifier IS NULL");
    if (p.subject) {
      where.push("subject = ?");
      params.push(str(p.subject, 30));
    }
    if (p.q) {
      const q2 = `%${str(p.q, 60).replace(/[%_]/g, "")}%`;
      where.push("(number LIKE ? OR title LIKE ? OR job_label LIKE ?)");
      params.push(q2, q2, q2);
    }
    const rows = store.decodeAll(T2, await store.query(`SELECT * FROM ${T2} WHERE ${where.join(" AND ")} ORDER BY FIELD(status, 'pending', 'open') DESC, last_message_at DESC LIMIT 200`, params)).map(tview);
    const counts = {};
    for (const r of await store.query(`SELECT status, COUNT(*) AS n FROM ${T2} WHERE deleted = 0 GROUP BY status`)) counts[r.status] = Number(r.n);
    counts.unread = Number(await store.scalar(`SELECT COUNT(*) FROM ${T2} WHERE deleted = 0 AND agent_unread = 1 AND status <> 'closed'`)) || 0;
    return { rows, counts, subjects: subjects() };
  });
  core2.rpc("inbox.get", { need: "mcca" }, async (ctx, p) => {
    let t = await agentTicket(p.id);
    if (t.agent_unread && (!t.assignee_identifier || t.assignee_identifier === ctx.identifier)) t = await store.update(T2, t.id, { agent_unread: false }) || t;
    const slots = (await store.find(S, { ticket_id: t.id }, { order: "starts_at DESC", limit: 10 })).map(sview);
    return {
      ticket: tview(t),
      messages: await listMessages(core2, "ticket", t.id),
      events: await listEvents(core2, "ticket", t.id, { all: true }),
      notes: await listNotes(core2, "ticket", t.id),
      appointments: slots,
      templates: settings(core2).replyTemplates
    };
  });
  core2.rpc("inbox.colleagues", { need: "mcca" }, async () => agentsOf(core2, mccaServiceIds(core2), null));
  core2.rpc("inbox.assign", { need: "mcca" }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    const target = p.identifier ? str(p.identifier, 100) : ctx.identifier;
    const r = await core2.roleOf(target);
    if (!r || !(r.mcca || r.governor)) core2.fail("Destinataire invalide.");
    const u = await store.update(T2, t.id, { assignee_identifier: r.identifier, assignee_name: r.name });
    await addEvent(core2, "ticket", t.id, "assigned", `Attribué à ${r.name}`, ctx, { isPublic: false });
    if (r.identifier !== ctx.identifier) await core2.notify(r.identifier, `Conversation attribuée — ${t.number}`, `${t.job_label} : ${t.title}`, { link: agentLink(t) });
    return tview(u);
  });
  core2.rpc("inbox.reply", { need: "mcca" }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    const body = msgBody(p.body);
    await addMessage(core2, "ticket", t.id, "agent", ctx, body, cleanLinks(core2, p.links, []));
    const patch = { status: p.close ? "closed" : "pending", boss_unread: true, agent_unread: false, last_message_at: core2.now() };
    if (p.close) patch.closed_at = core2.now();
    if (!t.assignee_identifier) Object.assign(patch, { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name });
    const u = await store.update(T2, t.id, patch);
    if (p.close) await addEvent(core2, "ticket", t.id, "closed", "Conversation close par le M.C.C.A", ctx);
    await notifyBosses(core2, t.job, `Réponse du M.C.C.A — ${t.number}`, body.slice(0, 160), bossLink(t), { also: [t.opened_by_identifier] });
    await core2.audit(ctx, "ticket_reply", { target: t.number, refType: "ticket", refId: t.id });
    return tview(u);
  });
  core2.rpc("inbox.setStatus", { need: "mcca" }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    const status = oneOf(p.status, ["open", "closed"], "Statut");
    const u = await store.update(T2, t.id, { status, closed_at: status === "closed" ? core2.now() : null });
    await addEvent(core2, "ticket", t.id, status, status === "closed" ? "Conversation close par le M.C.C.A" : "Conversation rouverte", ctx);
    if (status === "closed") await notifyBosses(core2, t.job, `Conversation ${t.number} close`, t.title, bossLink(t), { sms: false, also: [t.opened_by_identifier] });
    return tview(u);
  });
  core2.rpc("inbox.note", { need: "mcca" }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    return addNote(core2, "ticket", t.id, ctx, msgBody(p.body, "Note"));
  });
  const ap = () => settings(core2).appointments;
  core2.rpc("appointments.createSlots", { need: "mcca" }, async (ctx, p) => {
    const cfg = ap();
    const now = core2.now();
    const start = int(p.start, { min: now, max: now + Number(cfg.horizonDays) * core2.DAY, label: "Début" });
    const duration = int(p.duration ?? 30, { min: Number(cfg.minDuration), max: Number(cfg.maxDuration), label: "Durée (min)" });
    const count = int(p.count ?? 1, { min: 1, max: Number(cfg.maxPerBatch), label: "Nombre de créneaux" });
    const location = str(p.location, 150) || "Bureau du M.C.C.A";
    const end = start + count * duration * MIN;
    const overlap = Number(await store.scalar(`SELECT COUNT(*) FROM ${S} WHERE deleted = 0 AND agent_identifier = ? AND status IN ('open','booked') AND starts_at < ? AND ends_at > ?`, [ctx.identifier, end, start])) || 0;
    if (overlap) core2.fail("Ces créneaux chevauchent des créneaux existants.");
    const out = [];
    for (let i = 0; i < count; i++) {
      const s = start + i * duration * MIN;
      out.push(sview(await store.insert(S, {
        service_id: ctx.role.service && ctx.role.service.id || mccaServiceIds(core2)[0],
        agent_identifier: ctx.identifier,
        agent_name: ctx.role.name,
        starts_at: s,
        ends_at: s + duration * MIN,
        location,
        status: "open"
      })));
    }
    await core2.audit(ctx, "slots_create", { details: `${count} créneau(x) de ${duration} min — ${new Date(start).toISOString()}` });
    return out;
  });
  core2.rpc("appointments.agenda", { need: "mcca" }, async (ctx, p) => {
    const since = core2.now() - 7 * core2.DAY;
    const mine = p.scope !== "all";
    const rows = await store.query(
      `SELECT * FROM ${S} WHERE deleted = 0 AND starts_at >= ? AND status <> 'cancelled'${mine ? " AND agent_identifier = ?" : ""} ORDER BY starts_at ASC LIMIT 400`,
      mine ? [since, ctx.identifier] : [since]
    );
    return store.decodeAll(S, rows).map(sview);
  });
  async function agentSlot(ctx, idv) {
    const s = await store.get(S, id(idv, "Créneau"));
    if (!s) core2.fail("Créneau introuvable.");
    if (s.agent_identifier !== ctx.identifier && !core2.has(ctx.role, "mcca.agenda")) core2.fail("Ce créneau appartient à un autre agent.");
    return s;
  }
  core2.rpc("appointments.cancelSlot", { need: "mcca" }, async (ctx, p) => {
    const s = await agentSlot(ctx, p.id);
    if (!["open", "booked"].includes(s.status)) core2.fail("Créneau déjà clos.");
    const reason = str(p.reason, 300);
    const u = await store.update(S, s.id, { status: "cancelled", cancel_reason: reason || null }, { status: s.status });
    if (!u) core2.fail("Ce créneau a changé entre-temps. Rechargez.");
    if (s.status === "booked" && s.job) {
      await notifyBosses(core2, s.job, "Rendez-vous annulé par le M.C.C.A", `${new Date(Number(s.starts_at)).toLocaleString("fr-FR")}${reason ? " — " + reason : ""}`, "app:business.contact?tab=rdv", { also: [s.booked_by_identifier] });
    }
    await core2.audit(ctx, "slot_cancel", { target: s.job_label || "", details: reason });
    return sview(u);
  });
  core2.rpc("appointments.markDone", { need: "mcca" }, async (ctx, p) => {
    const s = await agentSlot(ctx, p.id);
    if (s.status !== "booked") core2.fail("Seul un rendez-vous réservé peut être marqué comme tenu.");
    return sview(await store.update(S, s.id, { status: "done" }, { status: "booked" }));
  });
  core2.rpc("appointments.available", { need: "boss" }, async () => {
    const from = core2.now() + Number(ap().minNoticeMinutes) * MIN;
    const rows = await store.query(`SELECT id, agent_name, starts_at, ends_at, location, service_id FROM ${S} WHERE deleted = 0 AND status = 'open' AND starts_at >= ? ORDER BY starts_at ASC LIMIT 300`, [from]);
    return rows.map((r) => ({ ...r, starts_at: Number(r.starts_at), ends_at: Number(r.ends_at) }));
  });
  core2.rpc("appointments.mine", { need: "boss" }, async (ctx) => {
    const rows = await store.query(`SELECT * FROM ${S} WHERE deleted = 0 AND job = ? AND status IN ('booked','done','cancelled') ORDER BY starts_at DESC LIMIT 100`, [ctx.role.boss.job]);
    return store.decodeAll(S, rows).map(sview).map((s) => ({ id: s.id, agent_name: s.agent_name, starts_at: s.starts_at, ends_at: s.ends_at, location: s.location, status: s.status, subject: s.subject, booked_by_name: s.booked_by_name, cancel_reason: s.cancel_reason, ticket_id: s.ticket_id }));
  });
  core2.rpc("appointments.book", { need: "boss" }, async (ctx, p) => {
    const s = await store.get(S, id(p.slotId, "Créneau"));
    const job = ctx.role.boss.job;
    if (!s || s.status !== "open") core2.fail("Ce créneau n'est plus disponible.");
    if (Number(s.starts_at) < core2.now() + Number(ap().minNoticeMinutes) * MIN) core2.fail("Ce créneau est trop proche pour être réservé.");
    const subject = str(p.subject, 300, { required: true, label: "Objet du rendez-vous" });
    let ticketId = null;
    if (p.ticketId) {
      const t = await bossTicket(ctx, p.ticketId);
      ticketId = t.id;
    }
    const future = Number(await store.scalar(`SELECT COUNT(*) FROM ${S} WHERE deleted = 0 AND job = ? AND status = 'booked' AND starts_at > ?`, [job, core2.now()])) || 0;
    if (future >= Number(ap().maxFutureBookingsPerJob)) core2.fail("Votre entreprise a déjà le nombre maximal de rendez-vous à venir.");
    const u = await store.update(S, s.id, {
      status: "booked",
      job,
      job_label: jobLabel(await core2.jobs(), job),
      booked_by_identifier: ctx.identifier,
      booked_by_name: ctx.role.name,
      booked_at: core2.now(),
      subject,
      ticket_id: ticketId
    }, { status: "open" });
    if (!u) core2.fail("Ce créneau vient d'être réservé par quelqu'un d'autre.");
    if (ticketId) await addEvent(core2, "ticket", ticketId, "appointment", `Rendez-vous réservé le ${new Date(Number(s.starts_at)).toLocaleString("fr-FR")}`, ctx);
    await core2.notify(s.agent_identifier, `Rendez-vous réservé — ${u.job_label}`, `${new Date(Number(s.starts_at)).toLocaleString("fr-FR")} : ${subject}`, { link: "app:mcca.inbox?tab=rdv", sms: true });
    await core2.audit(ctx, "appointment_book", { target: u.job_label, details: subject });
    return sview(u);
  });
  core2.rpc("appointments.cancel", { need: "boss" }, async (ctx, p) => {
    const s = await store.get(S, id(p.id, "Rendez-vous"));
    if (!s || s.job !== ctx.role.boss.job || s.status !== "booked") core2.fail("Rendez-vous introuvable.");
    if (Number(s.starts_at) <= core2.now()) core2.fail("Ce rendez-vous est déjà passé.");
    const u = await store.update(S, s.id, { status: "open", job: null, job_label: null, booked_by_identifier: null, booked_by_name: null, booked_at: null, subject: null, ticket_id: null }, { status: "booked" });
    if (!u) core2.fail("Ce rendez-vous a changé entre-temps. Rechargez.");
    await core2.notify(s.agent_identifier, `Rendez-vous annulé — ${s.job_label}`, `${new Date(Number(s.starts_at)).toLocaleString("fr-FR")}${p.reason ? " — " + str(p.reason, 200) : ""}`, { link: "app:mcca.inbox?tab=rdv" });
    await core2.audit(ctx, "appointment_cancel", { target: s.job_label, details: str(p.reason, 200) });
    return { ok: true };
  });
}

// core/modules/citizen/gov.js
var EDIT = { need: ["governor", "mcca.comms"] };
function registerGov(core2) {
  const { store } = core2;
  const P2 = "orion_publications";
  const kinds = () => settings(core2).publications.kinds;
  const kindLabel = (k) => (kinds().find((x) => x.id === k) || {}).label || k;
  const view = (r) => r && { ...r, published_at: r.published_at ? Number(r.published_at) : null, kindLabel: kindLabel(r.kind) };
  async function latest(where = "", params = []) {
    const rows = await store.query(`SELECT p.* FROM ${P2} p JOIN (SELECT group_id, MAX(version) AS v FROM ${P2} WHERE deleted = 0 GROUP BY group_id) l
      ON l.group_id = p.group_id AND l.v = p.version WHERE p.deleted = 0${where} ORDER BY COALESCE(p.published_at, p.updated_at) DESC LIMIT 300`, params);
    return store.decodeAll(P2, rows).map(view);
  }
  core2.rpc("info.publications", { need: "any" }, async (ctx, p) => {
    const params = [];
    let where = "";
    if (p.kind) {
      where += " AND p.kind = ?";
      params.push(str(p.kind, 20));
    }
    const rows = await store.query(`SELECT id, group_id, version, number, kind, title, summary, body, published_at FROM ${P2}
      WHERE deleted = 0 AND status = 'published'${where.replace(/p\./g, "")} ORDER BY published_at DESC LIMIT 100`, params);
    return { kinds: kinds(), rows: rows.map((r) => ({ ...r, published_at: Number(r.published_at), kindLabel: kindLabel(r.kind) })) };
  });
  core2.rpc("info.directory", { need: "any" }, async () => {
    const dir = settings(core2).directory;
    const types = caseTypes(core2);
    return services(core2).filter((s) => s.staffed || s.mcca).map((s) => {
      const d = dir.find((x) => x.service === s.id) || {};
      return {
        id: s.id,
        label: s.label,
        phone: d.phone || "",
        location: d.location || "",
        hours: d.hours || "",
        description: d.description || "",
        caseTypes: types.filter((t) => t.service === s.id).map((t) => ({ id: t.id, label: t.label }))
      };
    });
  });
  core2.rpc("gov.publications.list", EDIT, async () => ({ kinds: kinds(), rows: await latest() }));
  core2.rpc("gov.publications.history", EDIT, async (ctx, p) => (await store.find(P2, { group_id: id(p.groupId, "Publication") }, { order: "version DESC", limit: 100 })).map(view));
  core2.rpc("gov.publications.save", EDIT, async (ctx, p) => {
    const kind = oneOf(str(p.kind, 20), kinds().map((k) => k.id), "Type de publication");
    const title = str(p.title, 200, { required: true, label: "Titre" });
    const summary = str(p.summary, 500);
    const body = richText(p.body, 1e5);
    if (!body.replace(/<[^>]*>/g, "").trim()) core2.fail("Le texte est vide.");
    const publish = bool(p.publish);
    const sms = publish && bool(p.sms) && !!settings(core2).publications.smsBroadcast;
    const now = core2.now();
    let row;
    if (p.groupId) {
      const groupId = id(p.groupId, "Publication");
      const cur = (await store.find(P2, { group_id: groupId }, { order: "version DESC", limit: 1 }))[0];
      if (!cur) core2.fail("Publication introuvable.");
      if (cur.status === "draft") {
        row = await store.update(P2, cur.id, { kind, title, summary, body, status: publish ? "published" : "draft", published_at: publish ? now : null, sms, author_identifier: ctx.identifier, author_name: ctx.role.name });
      } else {
        row = await store.insert(P2, {
          group_id: groupId,
          version: Number(cur.version) + 1,
          number: cur.number,
          kind,
          title,
          summary,
          body,
          status: publish ? "published" : "draft",
          author_identifier: ctx.identifier,
          author_name: ctx.role.name,
          published_at: publish ? now : null,
          sms
        });
      }
      if (publish) {
        for (const old of await store.find(P2, { group_id: groupId, status: "published" })) if (old.id !== row.id) await store.update(P2, old.id, { status: "replaced" });
      }
    } else {
      const id2 = newId(now);
      row = await store.insert(P2, {
        id: id2,
        group_id: id2,
        version: 1,
        number: await store.nextNumber(kind === "decree" ? "DEC" : "PUB"),
        kind,
        title,
        summary,
        body,
        status: publish ? "published" : "draft",
        author_identifier: ctx.identifier,
        author_name: ctx.role.name,
        published_at: publish ? now : null,
        sms
      });
    }
    if (publish && sms) await broadcast(row);
    await core2.audit(ctx, publish ? "publication_publish" : "publication_draft", { target: `${row.number} — ${title}`, details: `v${row.version}`, refType: "publication", refId: row.id });
    return view(row);
  });
  core2.rpc("gov.publications.archive", EDIT, async (ctx, p) => {
    const groupId = id(p.groupId, "Publication");
    const rows = await store.find(P2, { group_id: groupId });
    if (!rows.length) core2.fail("Publication introuvable.");
    for (const r of rows) if (r.status === "published" || r.status === "draft") await store.update(P2, r.id, { status: "archived" });
    await core2.audit(ctx, "publication_archive", { target: rows[0].number, refType: "publication", refId: groupId });
    return { ok: true };
  });
  async function broadcast(row) {
    const pubCfg = settings(core2).publications;
    const phones = (await store.query("SELECT DISTINCT phone FROM orion_game_characters WHERE deleted = 0 AND phone <> '' LIMIT 2000")).map((r) => r.phone);
    if (!phones.length) return;
    const text = `${kindLabel(row.kind)} — ${row.title}${row.summary ? " : " + row.summary : ""}`.slice(0, 300);
    await core2.actions.enqueue("phone.broadcast", { numbers: phones, message: text, from: pubCfg.smsFrom || "Gouvernement" }, { dedupe: `pub:${row.id}`, refType: "publication", refId: row.id });
  }
}

// core/modules/citizen/index.js
async function register4(core2) {
  registerCases(core2);
  registerSubsidies(core2);
  registerContact(core2);
  registerGov(core2);
}

// core/modules/analyzer/index.js
var import_node_crypto3 = __toESM(require("node:crypto"), 1);

// core/modules/analyzer/lib.js
var DEFAULTS = {
  jump: { pct: 60, sigma: 2, minAbs: 5e3, minHistory: 3, minSigmaPoints: 5 },
  internal: { tolerance: 1, nondeductibleMaxRatio: 0.5, negativeWeeks: 3, negativeMin: 2, treasuryMinGain: 1e4 },
  sector: { minPeers: 3, iqrFactor: 1.5, minGap: 0.15 },
  charges: { ratio: 0.85, weeks: 3 },
  payroll: { growthPct: 80, minAbs: 1e4, revenuePerEmployeeMax: 15e4 },
  donation: { window: 12, repeatCount: 4, minAmount: 5e3, controlThreshold: 5e4, band: 0.1, nearCount: 2 },
  round: { unit: 1e3, window: 6, minCount: 4, minRevenue: 5e3 },
  statusLimits: { "Auto-entrepreneur": 1e4, "Micro-entreprise": 45e3 },
  score: { points: { critical: 35, high: 20, medium: 10, low: 5 }, missing: 10, recurrence: 3, review: 40 },
  bank: {
    defaultHours: 72,
    maxHours: 336,
    maxDays: 90,
    reportThreshold: 1e4,
    band: 0.25,
    structuringHours: 48,
    structuringCount: 3,
    roundTripHours: 72,
    roundTripRatio: 0.9,
    roundTripMin: 5e3,
    cashKinds: ["cash", "deposit", "withdraw", "depot", "retrait", "atm", "especes"],
    cashRatio: 0.5,
    cashMin: 1e4,
    nightStart: 0,
    nightEnd: 5,
    nightMin: 5e3,
    nightCount: 3
  },
  compliance: { weeks: 8, grades: { A: 90, B: 75, C: 55 } },
  cacheSec: 30
};
function merge(def, over) {
  if (over === void 0 || over === null) return def;
  if (Array.isArray(def)) return Array.isArray(over) ? over : over && typeof over === "object" ? Object.values(over) : def;
  if (def && typeof def === "object") {
    const out = { ...def };
    if (over && typeof over === "object") for (const k of Object.keys(over)) out[k] = k in def ? merge(def[k], over[k]) : over[k];
    return out;
  }
  const n3 = typeof def === "number" ? Number(over) : over;
  return typeof def === "number" && !Number.isFinite(n3) ? def : n3;
}
function settings2(core2) {
  const raw = core2.cfg("Analyzer", null);
  const s = merge(DEFAULTS, raw);
  if (raw && raw.statusLimits && typeof raw.statusLimits === "object") s.statusLimits = { ...raw.statusLimits };
  return s;
}
async function safeQuery(store, sql, params = [], log) {
  try {
    return await store.query(sql, params);
  } catch (e) {
    const code = String(e && (e.code || e.message) || e);
    if (!/NO_SUCH_TABLE|BAD_FIELD|doesn't exist|Unknown column/i.test(code) && log) log.warn(`[analyzer] ${code}`);
    return [];
  }
}
var N = (v) => v === null || v === void 0 || v === "" ? 0 : Number(v) || 0;
var B = (v) => v === 1 || v === true || v === "1";
function normDecl(r) {
  return {
    id: r.id,
    job: r.job,
    job_label: r.job_label || r.job,
    week: String(r.week),
    revenue: N(r.revenue),
    charges: N(r.charges),
    nondeductible: N(r.nondeductible),
    deductible: N(r.deductible),
    before: N(r.before_donation),
    donation: N(r.donation),
    kept: N(r.donation_kept),
    assoc: r.assoc_id || null,
    taxable: N(r.taxable),
    tax: N(r.tax),
    rate: N(r.rate),
    surcharge: N(r.surcharge),
    mode: r.mode || "",
    missing: B(r.missing),
    procedure: B(r.procedure_flag),
    status: r.status || "",
    declared_at: r.declared_at === null || r.declared_at === void 0 ? null : Number(r.declared_at),
    paid_at: r.paid_at === null || r.paid_at === void 0 ? null : Number(r.paid_at)
  };
}
var DECL_COLS = "id, job, job_label, week, revenue, charges, nondeductible, deductible, before_donation, donation, donation_kept, assoc_id, taxable, tax, mode, rate, surcharge, missing, procedure_flag, status, declared_at, paid_at, updated_at";
async function loadDeclarations(core2, sinceWeek, jobs = null) {
  const params = [sinceWeek];
  let filter = "";
  if (jobs && jobs.length) {
    filter = ` AND job IN (${jobs.map(() => "?").join(",")})`;
    params.push(...jobs);
  }
  const rows = await safeQuery(
    core2.store,
    `SELECT ${DECL_COLS} FROM orion_tax_declarations WHERE deleted = 0 AND week >= ? AND status <> 'reset'${filter} ORDER BY week, updated_at`,
    params,
    core2.log
  );
  const map = /* @__PURE__ */ new Map();
  for (const r of rows) map.set(`${r.job}|${r.week}`, normDecl(r));
  return [...map.values()];
}
function weekList(lastWeek, n3) {
  const out = [];
  for (let i = n3 - 1; i >= 0; i--) out.push(addDays(lastWeek, -7 * i));
  return out;
}
var prevWeek = (w, n3 = 1) => addDays(w, -7 * n3);
var lastClosedWeek = (core2) => addDays(weekOf(core2.now()), -7);
function declDeadline(core2, week) {
  const day2 = Math.min(7, Math.max(1, Number(core2.cfg("Tax.day", 1)) || 1));
  return parseYmd(addDays(week, 7 + day2 - 1)) + DAY / 2;
}
function makeCache() {
  const m = /* @__PURE__ */ new Map();
  return {
    async get(key, ttlMs, fn) {
      const c = m.get(key);
      const t = Date.now();
      if (c && t - c.at < ttlMs) return c.value;
      const value = await fn();
      m.set(key, { at: t, value });
      return value;
    },
    clear(prefix = "") {
      for (const k of [...m.keys()]) if (k.startsWith(prefix)) m.delete(k);
    }
  };
}
function toCsv(columns, rows) {
  const cell = (v) => {
    if (v === null || v === void 0) return "";
    let s = typeof v === "number" ? Number.isInteger(v) ? String(v) : String(Math.round(v * 1e4) / 1e4).replace(".", ",") : String(v);
    if (/^[=+\-@]/.test(s) && typeof v !== "number") s = "'" + s;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map((c) => cell(c.label)).join(";")];
  for (const r of rows) lines.push(columns.map((c) => cell(c.get ? c.get(r) : r[c.key])).join(";"));
  return "\uFEFF" + lines.join("\r\n");
}
var ratio = (a, b) => b ? a / b : null;
var round = (x, d = 4) => x === null || x === void 0 || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d;

// core/modules/analyzer/rules.js
var LEVELS = { critical: "Critique", high: "Élevé", medium: "Moyen", low: "Faible" };
var RULES = {
  jump: "Saut brutal",
  internal: "Incohérence interne",
  sector: "Marge hors secteur",
  charges: "Charges gonflées",
  payroll: "CA sans masse salariale",
  donation: "Dons répétés / sous seuil",
  round: "Chiffres ronds répétés",
  status: "Statut juridique dépassé"
};
var METRIC = { revenue: "chiffre d'affaires", charges: "charges", before: "bénéfice" };
var fmt3 = (n3) => `${new Intl.NumberFormat("fr-FR").format(Math.round(Number(n3) || 0))} $`;
var pct2 = (r) => `${(r * 100).toFixed(1).replace(".", ",")} %`;
var usable = (d) => d && !d.missing;
function marginOf(decls, week, n3 = 4) {
  const from = prevWeek(week, n3 - 1);
  let rev = 0, prof = 0;
  for (const d of decls) if (usable(d) && d.week >= from && d.week <= week && d.revenue > 0) {
    rev += d.revenue;
    prof += d.before;
  }
  return rev > 0 ? prof / rev : null;
}
function known(weeksData, week, field, maxBack = 2) {
  for (let i = 0; i <= maxBack; i++) {
    const w = weeksData.get(prevWeek(week, i));
    if (w && w[field] !== null && w[field] !== void 0) return Number(w[field]);
  }
  return null;
}
function analyzeCompanyWeek(a) {
  const { week, cfg } = a;
  const out = [];
  const add = (rule, sub, level, title, details, metrics = {}) => out.push({ rule, akey: sub ? `${rule}:${sub}` : rule, level, title, details, metrics });
  const all = a.decls.filter((d2) => d2.week <= week);
  const d = all.find((x) => x.week === week);
  if (!usable(d)) return out;
  const prior = all.filter((x) => x.week < week && usable(x));
  const J2 = cfg.jump;
  const last4 = prior.slice(-4), last12 = prior.slice(-12);
  if (last4.length >= J2.minHistory) {
    for (const m2 of ["revenue", "charges", "before"]) {
      const x = d[m2];
      const avg = mean(last4.map((p) => p[m2]));
      const dev = x - avg;
      if (Math.abs(dev) < J2.minAbs) continue;
      const rel = avg !== 0 ? Math.abs(dev) / Math.abs(avg) : Infinity;
      const sd = last12.length >= J2.minSigmaPoints ? stdev(last12.map((p) => p[m2])) : null;
      const z = sd ? Math.abs(x - mean(last12.map((p) => p[m2]))) / sd : 0;
      if (rel * 100 > J2.pct || z > J2.sigma) {
        const sign = dev > 0 ? "+" : "−";
        add(
          "jump",
          m2,
          "high",
          `Saut brutal du ${METRIC[m2]} (${sign}${Number.isFinite(rel) ? Math.round(rel * 100) + " %" : "n.c."})`,
          `${METRIC[m2][0].toUpperCase() + METRIC[m2].slice(1)} déclaré : ${fmt3(x)} contre une moyenne de ${fmt3(avg)} sur les 4 semaines précédentes` + (z > J2.sigma ? ` (${z.toFixed(1).replace(".", ",")} écarts-types).` : "."),
          { metric: m2, value: x, average: Math.round(avg), deviationPct: Number.isFinite(rel) ? Math.round(rel * 1e3) / 10 : null, sigma: sd ? Math.round(z * 10) / 10 : null }
        );
      }
    }
  }
  const I = cfg.internal, tol = I.tolerance;
  const expDed = d.charges - d.nondeductible;
  if (d.nondeductible > d.charges + tol) {
    add(
      "internal",
      "nondeductible",
      "critical",
      "Charges non déductibles supérieures au total des charges",
      `Non déductibles ${fmt3(d.nondeductible)} pour ${fmt3(d.charges)} de charges.`,
      { nondeductible: d.nondeductible, charges: d.charges }
    );
  } else if (d.charges > 0 && d.nondeductible / d.charges > I.nondeductibleMaxRatio) {
    add(
      "internal",
      "ndcap",
      "critical",
      "Charges non déductibles au-delà du plafond",
      `${pct2(d.nondeductible / d.charges)} des charges déclarées non déductibles (plafond ${pct2(I.nondeductibleMaxRatio)}).`,
      { nondeductible: d.nondeductible, charges: d.charges, cap: I.nondeductibleMaxRatio }
    );
  }
  if (Math.abs(d.deductible - expDed) > tol) {
    add(
      "internal",
      "deductible",
      "critical",
      "Charges déductibles incohérentes",
      `Charges déductibles ${fmt3(d.deductible)} ≠ charges ${fmt3(d.charges)} − non déductibles ${fmt3(d.nondeductible)} (${fmt3(expDed)}).`,
      { declared: d.deductible, expected: expDed }
    );
  }
  const expBefore = d.revenue - (d.charges - d.nondeductible);
  if (Math.abs(d.before - expBefore) > tol) {
    add(
      "internal",
      "profit",
      "critical",
      "CA − charges ≠ bénéfice déclaré",
      `Bénéfice déclaré ${fmt3(d.before)} au lieu de ${fmt3(expBefore)} (CA ${fmt3(d.revenue)} − charges déductibles ${fmt3(d.charges - d.nondeductible)}).`,
      { declared: d.before, expected: expBefore, gap: d.before - expBefore }
    );
  }
  const expTaxable = Math.max(0, d.before - d.kept);
  if (Math.abs(d.taxable - expTaxable) > tol) {
    add(
      "internal",
      "taxable",
      "critical",
      "Bénéfice imposable incohérent",
      `Imposable ${fmt3(d.taxable)} au lieu de ${fmt3(expTaxable)} (bénéfice ${fmt3(d.before)} − don retenu ${fmt3(d.kept)}).`,
      { declared: d.taxable, expected: expTaxable }
    );
  }
  if (d.kept > d.donation + tol) {
    add(
      "internal",
      "donation",
      "critical",
      "Don retenu supérieur au don déclaré",
      `Don retenu ${fmt3(d.kept)} pour un don de ${fmt3(d.donation)}.`,
      { kept: d.kept, donation: d.donation }
    );
  }
  const win = all.filter((x) => usable(x) && x.week > prevWeek(week, I.negativeWeeks)).slice(-I.negativeWeeks);
  const negatives = win.filter((x) => x.before < 0).length;
  if (d.before < 0 && negatives >= I.negativeMin) {
    const first = win[0].week;
    const b0 = known(a.weeksData, prevWeek(first, 1), "balance", 1) ?? known(a.weeksData, first, "balance", 0);
    const b1 = known(a.weeksData, week, "balance", 1);
    if (b0 !== null && b1 !== null && b1 - b0 >= I.treasuryMinGain) {
      add(
        "internal",
        "treasury",
        "critical",
        "Pertes déclarées répétées et trésorerie en hausse",
        `${negatives} bénéfices négatifs sur ${win.length} semaines (cumul ${fmt3(win.reduce((s, x) => s + Math.min(0, x.before), 0))}) alors que le compte société a gagné ${fmt3(b1 - b0)}.`,
        { negatives, balanceFrom: b0, balanceTo: b1, gain: b1 - b0 }
      );
    }
  }
  const S = cfg.sector;
  const peers = (a.peers || []).filter(Number.isFinite);
  const m = marginOf(all, week);
  if (m !== null && peers.length >= S.minPeers) {
    const q1 = quantile(peers, 0.25), q3 = quantile(peers, 0.75), med = median(peers), iqr = q3 - q1;
    const lo = q1 - S.iqrFactor * iqr, hi = q3 + S.iqrFactor * iqr;
    if ((m < lo || m > hi) && Math.abs(m - med) >= S.minGap) {
      add(
        "sector",
        m > hi ? "high" : "low",
        "medium",
        `Marge ${m > hi ? "anormalement haute" : "anormalement basse"} pour le secteur`,
        `Marge ${pct2(m)} sur 4 semaines ; secteur « ${a.company.sector} » : médiane ${pct2(med)}, quartiles ${pct2(q1)} – ${pct2(q3)} (${peers.length} entreprises).`,
        { margin: m, median: med, q1, q3, peers: peers.length }
      );
    }
  }
  const C = cfg.charges;
  const lastN = all.filter(usable).slice(-C.weeks);
  const consecutive = lastN.length === C.weeks && lastN[0].week === prevWeek(week, C.weeks - 1);
  if (consecutive && lastN.every((x) => x.revenue > 0 ? x.charges / x.revenue > C.ratio : x.charges > 0)) {
    const r = d.revenue > 0 ? d.charges / d.revenue : null;
    add(
      "charges",
      "",
      "high",
      `Charges supérieures à ${pct2(C.ratio)} du CA depuis ${C.weeks} semaines`,
      `Ratio charges / CA : ${lastN.map((x) => x.revenue > 0 ? pct2(x.charges / x.revenue) : "CA nul").join(" → ")}.`,
      { ratio: r, weeks: C.weeks, threshold: C.ratio }
    );
  }
  const P2 = cfg.payroll;
  const empNow = known(a.weeksData, week, "employees", 1);
  if (last4.length >= J2.minHistory && !a.newLicence) {
    const avg = mean(last4.map((p) => p.revenue));
    const growth = avg > 0 ? (d.revenue - avg) / avg : d.revenue > 0 ? Infinity : 0;
    const empThen = known(a.weeksData, prevWeek(week, 4), "employees", 2);
    if (growth * 100 > P2.growthPct && d.revenue - avg >= P2.minAbs && empNow !== null && empThen !== null && empNow <= empThen) {
      add(
        "payroll",
        "growth",
        "high",
        `CA en hausse de ${Number.isFinite(growth) ? Math.round(growth * 100) + " %" : "n.c."} sans nouvel employé`,
        `CA ${fmt3(d.revenue)} contre ${fmt3(avg)} en moyenne ; effectif ${empThen} → ${empNow}, aucune nouvelle licence.`,
        { revenue: d.revenue, average: Math.round(avg), employeesBefore: empThen, employeesNow: empNow }
      );
    }
  }
  if (empNow !== null && d.revenue >= P2.minAbs && (empNow === 0 || d.revenue / empNow > P2.revenuePerEmployeeMax)) {
    add(
      "payroll",
      "ratio",
      empNow === 0 ? "high" : "medium",
      empNow === 0 ? "Chiffre d'affaires sans aucun employé" : "CA par employé anormalement élevé",
      empNow === 0 ? `${fmt3(d.revenue)} de CA déclaré sans employé enregistré.` : `${fmt3(d.revenue / empNow)} de CA par employé (${empNow} employé(s), seuil ${fmt3(P2.revenuePerEmployeeMax)}).`,
      { revenue: d.revenue, employees: empNow, perEmployee: empNow ? Math.round(d.revenue / empNow) : null }
    );
  }
  const D = cfg.donation;
  if (d.donation > 0) {
    const winD = all.filter((x) => usable(x) && x.week > prevWeek(week, D.window));
    if (d.assoc && d.donation >= D.minAmount) {
      const same = winD.filter((x) => x.assoc === d.assoc && x.donation >= D.minAmount);
      if (same.length >= D.repeatCount) {
        add(
          "donation",
          "repeat",
          "medium",
          `${same.length} dons importants vers la même association`,
          `${same.length} dons de plus de ${fmt3(D.minAmount)} en ${D.window} semaines (total ${fmt3(same.reduce((s, x) => s + x.donation, 0))}).`,
          { assoc: d.assoc, count: same.length, total: same.reduce((s, x) => s + x.donation, 0) }
        );
      }
    }
    const lo = D.controlThreshold * (1 - D.band);
    const near = (x) => x.donation >= lo && x.donation < D.controlThreshold;
    if (D.controlThreshold > 0 && near(d)) {
      const n3 = winD.filter(near).length;
      if (n3 >= D.nearCount) {
        add(
          "donation",
          "threshold",
          "medium",
          "Dons répétés juste sous le seuil de contrôle",
          `${n3} dons entre ${fmt3(lo)} et ${fmt3(D.controlThreshold)} sur ${D.window} semaines.`,
          { count: n3, threshold: D.controlThreshold }
        );
      }
    }
  }
  const R = cfg.round;
  const isRound = (x) => x.revenue >= R.minRevenue && x.revenue % R.unit === 0 && x.charges % R.unit === 0;
  if (R.unit > 0 && isRound(d)) {
    const lastR = all.filter((x) => usable(x) && x.revenue > 0).slice(-R.window);
    const n3 = lastR.filter(isRound).length;
    if (n3 >= R.minCount) {
      add(
        "round",
        "",
        "medium",
        "Montants systématiquement ronds",
        `${n3} des ${lastR.length} dernières déclarations ont un CA et des charges multiples de ${fmt3(R.unit)}.`,
        { count: n3, window: lastR.length, unit: R.unit }
      );
    }
  }
  const statut = a.company && a.company.statut || "";
  const limit = Number((cfg.statusLimits || {})[statut]);
  if (statut && Number.isFinite(limit) && limit > 0 && d.revenue >= limit) {
    add(
      "status",
      "",
      "high",
      `${statut} au-delà du seuil de CA`,
      `${fmt3(d.revenue)} de CA hebdomadaire pour un statut « ${statut} » (seuil ${fmt3(limit)}).`,
      { revenue: d.revenue, limit, statut }
    );
  }
  return out;
}
function riskScore(anomalies, { missing = false, recentWeeks = 0, cfg }) {
  const P2 = cfg.score.points;
  const factors = [];
  const seen = /* @__PURE__ */ new Map();
  const sorted = [...anomalies].sort((x, y) => (P2[y.level] || 0) - (P2[x.level] || 0));
  for (const a of sorted) {
    const base = Number(P2[a.level]) || 0;
    const n3 = seen.get(a.rule) || 0;
    seen.set(a.rule, n3 + 1);
    const pts = Math.round(n3 ? base / 2 : base);
    if (pts > 0) factors.push({ code: a.akey, rule: a.rule, label: a.title, level: a.level, points: pts });
  }
  if (missing) factors.push({ code: "missing", rule: "missing", label: "Déclaration manquante ou hors délai", level: "medium", points: Number(cfg.score.missing) || 0 });
  if (recentWeeks > 0) factors.push({ code: "recurrence", rule: "recurrence", label: `Anomalies déjà relevées ${recentWeeks} semaine(s) sur les 4 précédentes`, level: "low", points: recentWeeks * (Number(cfg.score.recurrence) || 0) });
  const score = Math.max(0, Math.min(100, factors.reduce((s, f) => s + f.points, 0)));
  return { score, factors, level: riskLevel(score) };
}
var riskLevel = (s) => s >= 75 ? "critical" : s >= 50 ? "high" : s >= 25 ? "medium" : "low";

// core/modules/analyzer/bank.js
var abs = Math.abs;
var H = 36e5;
var slim = (t) => ({ at: t.at, amount: t.amount, label: t.label || "", kind: t.kind || "", counterparty: t.counterparty || "" });
function detectStructuring(tx, cfg) {
  const thr = cfg.reportThreshold, lo = thr * (1 - cfg.band), win = cfg.structuringHours * H;
  const out = [];
  for (const dir of [1, -1]) {
    const c = tx.filter((t) => Math.sign(t.amount) === dir && abs(t.amount) >= lo && abs(t.amount) < thr).sort((a, b) => a.at - b.at);
    let i = 0;
    while (i < c.length) {
      let j = i;
      while (j < c.length && c[j].at - c[i].at <= win) j++;
      if (j - i >= cfg.structuringCount) {
        const items = c.slice(i, j);
        out.push({
          direction: dir > 0 ? "in" : "out",
          from: items[0].at,
          to: items[items.length - 1].at,
          count: items.length,
          total: items.reduce((s, t) => s + abs(t.amount), 0),
          threshold: thr,
          items: items.map(slim)
        });
        i = j;
      } else i++;
    }
  }
  return out.sort((a, b) => a.from - b.from);
}
function detectRoundTrips(tx, cfg) {
  const win = cfg.roundTripHours * H;
  const list3 = tx.filter((t) => t.counterparty && abs(t.amount) >= cfg.roundTripMin).sort((a, b) => a.at - b.at);
  const used = /* @__PURE__ */ new Set();
  const out = [];
  for (let i = 0; i < list3.length; i++) {
    const o = list3[i];
    if (used.has(i)) continue;
    for (let j = i + 1; j < list3.length; j++) {
      const r = list3[j];
      if (r.at - o.at > win) break;
      if (used.has(j) || r.counterparty !== o.counterparty || Math.sign(r.amount) === Math.sign(o.amount)) continue;
      const back = abs(r.amount) / abs(o.amount);
      if (back >= cfg.roundTripRatio && back <= 2 - cfg.roundTripRatio) {
        used.add(i);
        used.add(j);
        out.push({
          counterparty: o.counterparty,
          first: slim(o),
          back: slim(r),
          hours: Math.round((r.at - o.at) / H * 10) / 10,
          amount: abs(o.amount),
          returned: abs(r.amount),
          ratio: Math.round(back * 1e3) / 1e3,
          direction: o.amount < 0 ? "out-in" : "in-out"
        });
        break;
      }
    }
  }
  return out;
}
var isCash = (t, kinds) => {
  const k = fold(t.kind);
  const l = fold(t.label);
  return kinds.some((x) => k === fold(x) || k.includes(fold(x)) || l.includes(fold(x)));
};
function detectCash(tx, declared, cfg) {
  const byWeek = /* @__PURE__ */ new Map();
  for (const t of tx) {
    if (!isCash(t, cfg.cashKinds || [])) continue;
    const w = weekOf(t.at);
    const e = byWeek.get(w) || { week: w, deposits: 0, withdrawals: 0, count: 0 };
    if (t.amount > 0) e.deposits += t.amount;
    else e.withdrawals += -t.amount;
    e.count++;
    byWeek.set(w, e);
  }
  const out = [];
  for (const e of byWeek.values()) {
    const vol = e.deposits + e.withdrawals;
    const dec = declared.has(e.week) ? declared.get(e.week) : null;
    if (vol >= cfg.cashMin && (dec === null || vol > cfg.cashRatio * dec)) {
      out.push({ ...e, volume: vol, declared: dec, ratio: dec ? Math.round(vol / dec * 1e3) / 1e3 : null });
    }
  }
  return out.sort((a, b) => a.week.localeCompare(b.week));
}
function detectNight(tx, cfg) {
  const inNight = (h) => cfg.nightStart <= cfg.nightEnd ? h >= cfg.nightStart && h < cfg.nightEnd : h >= cfg.nightStart || h < cfg.nightEnd;
  const byWeek = /* @__PURE__ */ new Map();
  for (const t of tx) {
    if (abs(t.amount) < cfg.nightMin || !inNight(new Date(t.at).getHours())) continue;
    const w = weekOf(t.at);
    const e = byWeek.get(w) || { week: w, count: 0, total: 0, items: [] };
    e.count++;
    e.total += abs(t.amount);
    e.items.push(slim(t));
    byWeek.set(w, e);
  }
  return [...byWeek.values()].filter((e) => e.count >= cfg.nightCount).sort((a, b) => a.week.localeCompare(b.week));
}
function realVsDeclared(tx, weeks, declared) {
  const real = new Map(weeks.map((w) => [w, { in: 0, out: 0 }]));
  for (const t of tx) {
    const e = real.get(weekOf(t.at));
    if (!e) continue;
    if (t.amount > 0) e.in += t.amount;
    else e.out += -t.amount;
  }
  return weeks.map((w) => {
    const r = real.get(w);
    const dec = declared && declared.has(w) ? declared.get(w) : null;
    const delta = dec === null ? null : r.in - dec;
    return { week: w, real: r.in, outflow: r.out, declared: dec, delta, deltaPct: dec ? Math.round(delta / dec * 1e3) / 10 : null };
  });
}
function buildGraph({ target, tx, resolve, people: people2 = [], links = [] }) {
  const nodes = /* @__PURE__ */ new Map();
  const node = (n3) => {
    if (!nodes.has(n3.id)) nodes.set(n3.id, { id: n3.id, label: n3.label, type: n3.type, volume: 0 });
    return nodes.get(n3.id);
  };
  const root = node({ id: target.id, label: target.label, type: "target" });
  for (const p of people2) node(p);
  const edges = /* @__PURE__ */ new Map();
  for (const t of tx) {
    if (!t.counterparty) continue;
    const cp = node(resolve(t.counterparty));
    if (cp.id === root.id) continue;
    const [from, to] = t.amount < 0 ? [root.id, cp.id] : [cp.id, root.id];
    const k = `${from}>${to}`;
    const e = edges.get(k) || { from, to, amount: 0, count: 0, kind: "flow" };
    e.amount += abs(t.amount);
    e.count++;
    edges.set(k, e);
    cp.volume += abs(t.amount);
    root.volume += abs(t.amount);
  }
  const list3 = [...edges.values()];
  for (const l of links) if (nodes.has(l.from) && nodes.has(l.to)) list3.push({ from: l.from, to: l.to, amount: 0, count: 0, kind: "role", label: l.label });
  return { nodes: [...nodes.values()], edges: list3 };
}

// core/modules/analyzer/compliance.js
var GRADE_LABELS = { A: "Exemplaire", B: "Fiable", C: "À surveiller", D: "Prioritaire" };
async function loadComplianceData(core2, jobs = null) {
  const { store, log } = core2;
  const now = core2.now();
  const since = now - 90 * DAY;
  const weeks = Number(core2.cfg("Analyzer.compliance.weeks", 8)) || 8;
  const oldest = addDays(weekOf(now), -7 * weeks);
  const f = jobs && jobs.length ? { sql: ` AND job IN (${jobs.map(() => "?").join(",")})`, p: jobs } : { sql: "", p: [] };
  const [decls, controls, notices, sanctions, licences, sheets, companies] = await Promise.all([
    loadDeclarations(core2, oldest, jobs),
    safeQuery(store, `SELECT number, job, kind, result, transmitted, at FROM orion_controls WHERE deleted = 0 AND at >= ?${f.sql} ORDER BY at DESC`, [since, ...f.p], log),
    safeQuery(store, `SELECT number, job, state, due_at FROM orion_notices WHERE deleted = 0 AND (state = 'open' OR created_at >= ?)${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT number, job, amount, status, due_at FROM orion_sanctions WHERE deleted = 0 AND (status IN ('validated', 'paying') OR created_at >= ?)${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT number, job, state, ends_at FROM orion_licences WHERE deleted = 0 AND (state <> 'expired' OR ends_at >= ?)${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT job, late FROM orion_competition_sheets WHERE deleted = 0 AND created_at >= ?${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT job, label, statut, sector, book_url FROM orion_companies WHERE deleted = 0${f.sql}`, [...f.p], log)
  ]);
  const by = (rows) => {
    const m = /* @__PURE__ */ new Map();
    for (const r of rows) {
      if (!m.has(r.job)) m.set(r.job, []);
      m.get(r.job).push(r);
    }
    return m;
  };
  return {
    now,
    decls: by(decls),
    controls: by(controls),
    notices: by(notices),
    sanctions: by(sanctions),
    licences: by(licences),
    sheets: by(sheets),
    companies: new Map(companies.map((c) => [c.job, c]))
  };
}
var overdue = (d, now) => d.status !== "paid" && d.tax + d.surcharge > 0 && now > parseYmd(d.week) + 14 * DAY;
var fmt4 = (n3) => `${new Intl.NumberFormat("fr-FR").format(Math.round(Number(n3) || 0))} $`;
function complianceFindings({ company, decls, now, statusLimits }) {
  const out = [];
  const add = (level, text, statut = false) => out.push({ level, text, statut });
  const list3 = [...decls].sort((a, b) => b.week.localeCompare(a.week));
  if (!company || !company.book_url) add("warn", "Aucune comptabilité transmise (lien du livre de comptes absent)");
  const last = list3[0], prev = list3[1];
  if (!last) add("warn", "Aucune déclaration enregistrée");
  else {
    const rev = last.revenue;
    if (last.missing && last.status !== "paid") add("bad", `Semaine du ${last.week} non déclarée`);
    if (rev === 0 && !last.missing) add("warn", "Aucune activité déclarée la dernière semaine");
    const statut = company && company.statut || "";
    const limit = Number((statusLimits || {})[statut]);
    if (statut && Number.isFinite(limit) && limit > 0 && rev >= limit) add("bad", `${statut} avec ${fmt4(rev)} de CA hebdomadaire (seuil ${fmt4(limit)})`, true);
    if (rev > 0 && last.charges === 0) add("warn", "Aucune charge déclarée malgré un chiffre d'affaires");
    if (prev) {
      if (last.before < 0 && prev.before < 0) add("warn", "Déficitaire deux semaines de suite");
      if (prev.revenue > 0 && rev < prev.revenue * 0.5) add("warn", `Chute du CA de ${Math.floor((1 - rev / prev.revenue) * 100)} % en une semaine`);
    }
  }
  const unpaid = list3.find((d) => !d.missing && overdue(d, now));
  if (unpaid) add("bad", `Impôt de la semaine du ${unpaid.week} impayé`);
  return out;
}
function complianceOf(job, data, cfg) {
  const now = data.now;
  const company = data.companies.get(job) || null;
  const decls = data.decls.get(job) || [];
  let s = 100;
  const why = [];
  const minus = (n3, text) => {
    if (n3 > 0) {
      s -= n3;
      why.push({ pts: -n3, text });
    }
  };
  const weight = (at) => {
    const age = (now - (Number(at) || now)) / DAY;
    return age <= 30 ? 1 : age <= 60 ? 0.5 : 0.25;
  };
  for (const c of data.controls.get(job) || []) {
    const w = weight(c.at);
    if (c.result === "Non conforme") minus(Math.round(15 * w), `Contrôle ${c.number} non conforme`);
    if (c.result === "Avertissement") minus(Math.round(7 * w), `Avertissement au contrôle ${c.number}`);
    if (B(c.transmitted)) minus(Math.round(10 * w), `Contrôle ${c.number} transmis au LSPD / DOJ`);
  }
  for (const n3 of data.notices.get(job) || []) {
    if (n3.state === "failed") minus(15, `Mise en demeure ${n3.number} non respectée`);
    else if (n3.state === "open" && Number(n3.due_at) && Number(n3.due_at) < now) minus(8, `Mise en demeure ${n3.number} échue`);
  }
  for (const a of data.sanctions.get(job) || []) {
    if (a.status === "validated" || a.status === "paying") {
      const late = Number(a.due_at) && Number(a.due_at) < now;
      minus(late ? 15 : 5, `Amende ${a.number} impayée${late ? " (en retard)" : ""}`);
    }
  }
  if (!company || !company.book_url) minus(10, "Comptabilité non transmise");
  let unpaid = false, proc = false, lateDecl = 0, latePay = 0;
  for (const d of decls) {
    if (!d.missing && overdue(d, now)) unpaid = true;
    if (d.procedure && d.status !== "paid") proc = true;
    if (d.missing) lateDecl++;
    if (d.surcharge > 0) latePay++;
  }
  if (unpaid) minus(15, "Impôt impayé après échéance");
  if (proc) minus(10, "Procédure de recouvrement engagée");
  minus(5 * Math.min(lateDecl, 2), "Déclaration(s) en retard");
  minus(3 * Math.min(latePay, 3), "Paiement(s) en retard");
  const findings = complianceFindings({ company, decls, now, statusLimits: cfg.statusLimits });
  for (const f of findings) {
    if (/^Aucune comptabilité|impayé$/.test(f.text)) continue;
    minus(f.statut ? 8 : 3, f.text);
  }
  for (const l of data.licences.get(job) || []) {
    if (l.state === "withdrawn") minus(10, `Licence ${l.number} retirée`);
    else if (l.state === "suspended") minus(8, `Licence ${l.number} suspendue`);
  }
  const lateSheets = (data.sheets.get(job) || []).filter((x) => B(x.late)).length;
  minus(3 * Math.min(lateSheets, 3), "Fiche(s) de compétition hors délai");
  s = Math.max(0, Math.min(100, s));
  const g = cfg.compliance && cfg.compliance.grades || { A: 90, B: 75, C: 55 };
  const grade = s >= g.A ? "A" : s >= g.B ? "B" : s >= g.C ? "C" : "D";
  const openNotices = (data.notices.get(job) || []).filter((n3) => n3.state === "open").length;
  const unpaidFines = (data.sanctions.get(job) || []).filter((a) => a.status === "validated" || a.status === "paying").reduce((t, a) => t + N(a.amount), 0);
  return { job, score: s, grade, label: GRADE_LABELS[grade], why, findings, openNotices, unpaidFines, book: !!(company && company.book_url) };
}

// core/modules/analyzer/stats.js
function declMetrics(d) {
  return {
    margin: round(ratio(d.before, d.revenue)),
    chargesRatio: round(ratio(d.charges, d.revenue)),
    effectiveRate: d.before > 0 ? round(d.tax / d.before) : null
  };
}
function punctuality(core2, d) {
  const dl = declDeadline(core2, d.week);
  const declaredOnTime = !d.missing && d.declared_at !== null && d.declared_at <= dl;
  const paidOnTime = d.status === "paid" && d.surcharge === 0 && (d.paid_at === null || d.paid_at <= dl + 7 * DAY);
  return { declaredOnTime, paidOnTime };
}
var pctChange = (a, b) => b ? round((a - b) / Math.abs(b)) : null;
function companyStats(core2, { job, label, weeks, all, companies, weeksData, jobInfo, compliance }) {
  const mine = new Map(all.filter((d) => d.job === job).map((d) => [d.week, d]));
  const wd = weeksData.get(job) || /* @__PURE__ */ new Map();
  const empNow = jobInfo && Number.isFinite(Number(jobInfo.employees)) ? Number(jobInfo.employees) : null;
  const series = weeks.map((w) => {
    const d = mine.get(w);
    const hist = wd.get(w) || {};
    const employees = hist.employees ?? (w === weeks[weeks.length - 1] ? empNow : null);
    if (!d) return { week: w, declared: false, employees, balance: hist.balance ?? null };
    const p = punctuality(core2, d);
    return {
      week: w,
      declared: true,
      missing: d.missing,
      status: d.status,
      revenue: d.revenue,
      charges: d.charges,
      nondeductible: d.nondeductible,
      before: d.before,
      donation: d.donation,
      kept: d.kept,
      taxable: d.taxable,
      tax: d.tax,
      surcharge: d.surcharge,
      ...declMetrics(d),
      employees,
      revenuePerEmployee: employees ? Math.round(d.revenue / employees) : null,
      balance: hist.balance ?? null,
      declaredOnTime: p.declaredOnTime,
      paidOnTime: p.paidOnTime,
      overdue: overdue(d, core2.now())
    };
  });
  const decl = series.filter((s) => s.declared && !s.missing);
  const tot = (k) => sum(decl, (s) => s[k]);
  const revenue = tot("revenue"), before = tot("before"), tax = tot("tax");
  const last = decl[decl.length - 1], prev = decl[decl.length - 2];
  const declaredRows = series.filter((s) => s.declared);
  const company = companies.get(job) || {};
  const sector = company.sector || "";
  const perJob = /* @__PURE__ */ new Map();
  for (const d of all) {
    if (d.missing) continue;
    const e = perJob.get(d.job) || { revenue: 0, before: 0, tax: 0 };
    e.revenue += d.revenue;
    e.before += d.before;
    e.tax += d.tax;
    perJob.set(d.job, e);
  }
  const peers = [...perJob.entries()].filter(([j]) => sector && (companies.get(j) || {}).sector === sector);
  const margins = peers.map(([, e]) => ratio(e.before, e.revenue)).filter((x) => x !== null);
  const revs = peers.map(([, e]) => e.revenue);
  const rankBy = (list3, val) => 1 + list3.filter((x) => x > val).length;
  const myMargin = ratio(before, revenue);
  return {
    job,
    label,
    statut: company.statut || "",
    sector,
    weeks: series,
    totals: {
      revenue,
      charges: tot("charges"),
      nondeductible: tot("nondeductible"),
      before,
      donation: tot("donation"),
      taxable: tot("taxable"),
      tax,
      surcharge: sum(declaredRows, (s) => s.surcharge),
      margin: round(myMargin),
      chargesRatio: round(ratio(tot("charges"), revenue)),
      effectiveRate: before > 0 ? round(tax / before) : null
    },
    averages: {
      revenue: round(mean(decl.map((s) => s.revenue)), 0),
      revenueSd: round(stdev(decl.map((s) => s.revenue)), 0),
      before: round(mean(decl.map((s) => s.before)), 0),
      beforeSd: round(stdev(decl.map((s) => s.before)), 0),
      tax: round(mean(decl.map((s) => s.tax)), 0)
    },
    evolution: last && prev ? { revenue: pctChange(last.revenue, prev.revenue), before: pctChange(last.before, prev.before), tax: pctChange(last.tax, prev.tax) } : null,
    employees: empNow,
    revenuePerEmployee: empNow && decl.length ? Math.round(revenue / decl.length / empNow) : null,
    balance: jobInfo ? jobInfo.society_balance ?? null : null,
    punctuality: {
      declared: declaredRows.length,
      expected: weeks.length,
      declaredOnTime: round(ratio(declaredRows.filter((s) => s.declaredOnTime).length, weeks.length)),
      paidOnTime: round(ratio(declaredRows.filter((s) => s.paidOnTime).length, declaredRows.filter((s) => s.tax > 0 || s.status === "paid").length || 0)),
      surcharges: declaredRows.filter((s) => s.surcharge > 0).length,
      overdue: declaredRows.filter((s) => s.overdue).length
    },
    sectorCompare: sector ? {
      sector,
      companies: peers.length,
      marginMedian: round(median(margins)),
      marginQ1: round(quantile(margins, 0.25)),
      marginQ3: round(quantile(margins, 0.75)),
      revenueMedian: round(median(revs), 0),
      revenueQ1: round(quantile(revs, 0.25), 0),
      revenueQ3: round(quantile(revs, 0.75), 0),
      rankRevenue: rankBy(revs, revenue),
      rankMargin: myMargin === null ? null : rankBy(margins, myMargin)
    } : null,
    rankRevenueGlobal: rankBy([...perJob.values()].map((e) => e.revenue), revenue),
    companiesGlobal: perJob.size,
    compliance: compliance || null
  };
}
function globalStats(core2, { weeks, all, companies, subsidies, treasury, treasuryHistory, compliance, labels }) {
  const now = core2.now();
  const inWeeks = new Set(weeks);
  const W = weeks.map((w) => ({ week: w, revenue: 0, before: 0, tax: 0, collected: 0, declarations: 0, onTime: 0 }));
  const idx = new Map(weeks.map((w, i) => [w, i]));
  const perJob = /* @__PURE__ */ new Map();
  const bySector = /* @__PURE__ */ new Map(), byStatut = /* @__PURE__ */ new Map();
  let unpaid = 0;
  const debtors = /* @__PURE__ */ new Map();
  for (const d of all) {
    if (d.status === "paid" && d.paid_at) {
      const pw = weekOf(d.paid_at);
      if (idx.has(pw)) W[idx.get(pw)].collected += d.tax + d.surcharge;
    }
    if (overdue(d, now)) {
      unpaid += d.tax + d.surcharge;
      debtors.set(d.job, (debtors.get(d.job) || 0) + d.tax + d.surcharge);
    }
    if (!inWeeks.has(d.week)) continue;
    const w = W[idx.get(d.week)];
    w.declarations++;
    if (punctuality(core2, d).declaredOnTime) w.onTime++;
    if (d.missing) continue;
    w.revenue += d.revenue;
    w.before += d.before;
    w.tax += d.tax;
    const e = perJob.get(d.job) || { job: d.job, label: labels.get(d.job) || d.job_label || d.job, revenue: 0, before: 0, tax: 0 };
    e.revenue += d.revenue;
    e.before += d.before;
    e.tax += d.tax;
    perJob.set(d.job, e);
  }
  for (const e of perJob.values()) {
    const c = companies.get(e.job) || {};
    for (const [map, key] of [[bySector, c.sector || "Non renseigné"], [byStatut, c.statut || "Non renseigné"]]) {
      const g = map.get(key) || { key, companies: 0, revenue: 0, before: 0, tax: 0 };
      g.companies++;
      g.revenue += e.revenue;
      g.before += e.before;
      g.tax += e.tax;
      map.set(key, g);
    }
  }
  const jobs = [...perJob.values()].map((e) => ({ ...e, margin: round(ratio(e.before, e.revenue)) }));
  const top = (arr2, k, n3 = 10) => [...arr2].filter((x) => x[k] !== null).sort((a, b) => b[k] - a[k]).slice(0, n3);
  const totalDecl = sum(W, (w) => w.declarations), totalOnTime = sum(W, (w) => w.onTime);
  const collected = sum(W, (w) => w.collected);
  const subsidiesPaid = sum(subsidies, (s) => s.amount * s.paid_weeks);
  const subsidiesWeekly = sum(subsidies.filter((s) => s.status === "active"), (s) => s.amount);
  const comp = compliance || [];
  return {
    weeks: W.map((w) => ({ ...w, onTimeRate: round(ratio(w.onTime, w.declarations)) })),
    totals: {
      revenue: sum(W, (w) => w.revenue),
      before: sum(W, (w) => w.before),
      tax: sum(W, (w) => w.tax),
      collected,
      companies: perJob.size,
      declarations: totalDecl,
      onTimeRate: round(ratio(totalOnTime, totalDecl)),
      margin: round(ratio(sum(W, (w) => w.before), sum(W, (w) => w.revenue)))
    },
    bySector: [...bySector.values()].sort((a, b) => b.revenue - a.revenue).map((g) => ({ ...g, margin: round(ratio(g.before, g.revenue)) })),
    byStatut: [...byStatut.values()].sort((a, b) => b.revenue - a.revenue).map((g) => ({ ...g, margin: round(ratio(g.before, g.revenue)) })),
    rankings: {
      revenue: top(jobs, "revenue"),
      margin: top(jobs.filter((j) => j.revenue > 0), "margin"),
      tax: top(jobs, "tax"),
      compliance: [...comp].sort((a, b) => a.score - b.score || a.job.localeCompare(b.job)).slice(0, 10).map((c) => ({ job: c.job, label: labels.get(c.job) || c.job, score: c.score, grade: c.grade, label2: c.label })),
      complianceBest: [...comp].sort((a, b) => b.score - a.score || a.job.localeCompare(b.job)).slice(0, 10).map((c) => ({ job: c.job, label: labels.get(c.job) || c.job, score: c.score, grade: c.grade }))
    },
    grades: ["A", "B", "C", "D"].map((g) => ({ grade: g, count: comp.filter((c) => c.grade === g).length })),
    complianceAverage: comp.length ? Math.round(mean(comp.map((c) => c.score))) : null,
    unpaid: { total: unpaid, debtors: [...debtors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([job, amount]) => ({ job, label: labels.get(job) || job, amount })) },
    subsidies: {
      paid: subsidiesPaid,
      weekly: subsidiesWeekly,
      active: subsidies.filter((s) => s.status === "active").length,
      taxesCollected: collected,
      coverage: round(ratio(collected, subsidiesPaid))
    },
    treasury: { job: treasury.job, balance: treasury.balance, history: treasuryHistory }
  };
}

// core/modules/analyzer/index.js
var PC_WEB9 = ["pc", "web"];
var ALL2 = ["pc", "tablet", "web"];
var ANALYZER = "mcca.analyzer";
var BANK = "mcca.bank";
var STATS = "mcca.view";
var WINDOWS = [4, 12, 26];
var STATUSES = ["new", "reviewed", "dismissed", "transmitted"];
var STATUS_LABELS = { new: "Nouvelle", reviewed: "Examinée", dismissed: "Écartée", transmitted: "Transmise" };
var H2 = 36e5;
async function register5(core2) {
  const { store, log } = core2;
  const cache = makeCache();
  const cfg = () => settings2(core2);
  const ttl = () => (Number(cfg().cacheSec) || 30) * 1e3;
  const fmt5 = (n3) => `${new Intl.NumberFormat("fr-FR").format(Math.round(Number(n3) || 0))} $`;
  const excluded = () => ({ ...core2.cfg("Business.exempt", {}), ...core2.cfg("Business.ignored", {}) });
  async function companiesMap() {
    const rows = await safeQuery(store, "SELECT job, label, statut, sector, status, book_url FROM orion_companies WHERE deleted = 0", [], log);
    return new Map(rows.map((r) => [r.job, r]));
  }
  async function businessJobs(companies) {
    const ex = excluded();
    const out = /* @__PURE__ */ new Map();
    for (const j of (await core2.jobs()).values()) if (!ex[j.name]) out.set(j.name, { job: j.name, label: j.label || j.name });
    for (const c of (companies || await companiesMap()).values()) {
      if (ex[c.job]) continue;
      if (!out.has(c.job)) out.set(c.job, { job: c.job, label: c.label || c.job });
      else if (c.label) out.get(c.job).label = c.label;
    }
    return out;
  }
  async function loadWeeksData(sinceWeek, jobs = null) {
    const params = [sinceWeek];
    let f = "";
    if (jobs && jobs.length) {
      f = ` AND job IN (${jobs.map(() => "?").join(",")})`;
      params.push(...jobs);
    }
    const rows = await store.query(`SELECT job, week, balance, employees FROM orion_analyzer_company_weeks WHERE deleted = 0 AND week >= ?${f} ORDER BY updated_at`, params);
    const m = /* @__PURE__ */ new Map();
    for (const r of rows) {
      if (!m.has(r.job)) m.set(r.job, /* @__PURE__ */ new Map());
      m.get(r.job).set(r.week, { balance: r.balance === null ? null : Number(r.balance), employees: r.employees === null ? null : Number(r.employees) });
    }
    return m;
  }
  async function recordCompanyWeeks() {
    const week = weekOf(core2.now());
    const jobs = await core2.jobs(true);
    const treasury = core2.cfg("Tax.treasury", "gouvernement");
    const ex = excluded();
    const cur = new Map((await store.find("orion_analyzer_company_weeks", { week })).map((r) => [r.job, r]));
    let n3 = 0;
    for (const j of jobs.values()) {
      if (ex[j.name] && j.name !== treasury) continue;
      let employees = Number(j.employees);
      if (!Number.isFinite(employees) || employees <= 0) {
        try {
          employees = (await core2.game.listEmployees(j.name)).length;
        } catch {
          employees = null;
        }
      }
      const balance = j.society_balance === null || j.society_balance === void 0 ? null : Number(j.society_balance);
      const c = cur.get(j.name);
      if (c && Number(c.balance) === balance && Number(c.employees) === employees) continue;
      if (c) await store.update("orion_analyzer_company_weeks", c.id, { balance, employees, snap_at: core2.now() });
      else await store.insert("orion_analyzer_company_weeks", { job: j.name, week, balance, employees, snap_at: core2.now() });
      n3++;
    }
    return n3;
  }
  async function analyze({ jobs = null, weeks }) {
    const c = cfg();
    weeks = [...new Set(weeks)].sort();
    if (!weeks.length) return { analyzed: 0, anomalies: 0, weeks: [] };
    const since = prevWeek(weeks[0], 26);
    const [decls, companies, licRows] = await Promise.all([
      loadDeclarations(core2, since),
      companiesMap(),
      safeQuery(store, "SELECT job, issued_at FROM orion_licences WHERE deleted = 0 AND issued_at >= ?", [core2.now() - 400 * DAY], log)
    ]);
    const weeksData = await loadWeeksData(prevWeek(since, 4));
    const byJob = /* @__PURE__ */ new Map();
    for (const d of decls) {
      if (!byJob.has(d.job)) byJob.set(d.job, []);
      byJob.get(d.job).push(d);
    }
    for (const l of byJob.values()) l.sort((a, b) => a.week.localeCompare(b.week));
    const ex = excluded();
    const targets = (jobs || [...byJob.keys()]).filter((j) => !ex[j] && byJob.has(j));
    if (!targets.length) return { analyzed: 0, anomalies: 0, weeks };
    const licences = /* @__PURE__ */ new Map();
    for (const l of licRows) {
      if (!licences.has(l.job)) licences.set(l.job, []);
      licences.get(l.job).push(Number(l.issued_at));
    }
    const from = prevWeek(weeks[0], 4);
    const ph = targets.map(() => "?").join(",");
    const existing = store.decodeAll("orion_financial_anomalies", await store.query(
      `SELECT * FROM orion_financial_anomalies WHERE deleted = 0 AND week >= ? AND week <= ? AND job IN (${ph}) ORDER BY created_at`,
      [from, weeks[weeks.length - 1], ...targets]
    ));
    const exMap = /* @__PURE__ */ new Map();
    const anomWeeks = /* @__PURE__ */ new Map();
    for (const r of existing) {
      const k = `${r.job}|${r.week}`;
      if (!exMap.has(k)) exMap.set(k, /* @__PURE__ */ new Map());
      const m = exMap.get(k);
      if (!m.has(r.akey)) m.set(r.akey, []);
      m.get(r.akey).push(r);
      if (r.status !== "dismissed") {
        if (!anomWeeks.has(r.job)) anomWeeks.set(r.job, /* @__PURE__ */ new Set());
        anomWeeks.get(r.job).add(r.week);
      }
    }
    const wph = weeks.map(() => "?").join(",");
    const scoreRows = await store.query(`SELECT id, job, week, score, factors, anomalies FROM orion_risk_scores WHERE deleted = 0 AND week IN (${wph}) AND job IN (${ph})`, [...weeks, ...targets]);
    const scores = /* @__PURE__ */ new Map();
    for (const r of scoreRows) {
      const k = `${r.job}|${r.week}`;
      if (scores.has(k)) await store.remove("orion_risk_scores", r.id);
      else scores.set(k, store.decode("orion_risk_scores", r));
    }
    const sectorOf = (j) => ((companies.get(j) || {}).sector || "").trim();
    const marginsByWeek = /* @__PURE__ */ new Map();
    for (const w of weeks) {
      const m = /* @__PURE__ */ new Map();
      for (const [j, l] of byJob) if (!ex[j] && sectorOf(j)) {
        const v = marginOf(l, w);
        if (v !== null) m.set(j, v);
      }
      marginsByWeek.set(w, m);
    }
    let analyzed = 0, found = 0;
    for (const job of targets) {
      const list3 = byJob.get(job);
      const company = companies.get(job) || { job, statut: "", sector: "" };
      const label = list3[list3.length - 1] && list3[list3.length - 1].job_label || company.label || job;
      for (const week of weeks) {
        const decl = list3.find((d) => d.week === week);
        if (!decl) continue;
        analyzed++;
        const sector = sectorOf(job);
        const peers = sector ? [...marginsByWeek.get(week)].filter(([j]) => j !== job && sectorOf(j) === sector).map(([, v]) => v) : [];
        const wStart = (/* @__PURE__ */ new Date(`${prevWeek(week, 4)}T00:00:00`)).getTime();
        const wEnd = (/* @__PURE__ */ new Date(`${addDays(week, 7)}T00:00:00`)).getTime();
        const newLicence = (licences.get(job) || []).some((t) => t >= wStart && t < wEnd);
        const anomalies = analyzeCompanyWeek({ job, label, week, decls: list3, company, weeksData: weeksData.get(job) || /* @__PURE__ */ new Map(), peers, newLicence, cfg: c });
        const exs = exMap.get(`${job}|${week}`) || /* @__PURE__ */ new Map();
        const kept = [];
        for (const a of anomalies) {
          const rows = exs.get(a.akey) || [];
          for (const dup of rows.slice(1)) await store.remove("orion_financial_anomalies", dup.id);
          const row2 = rows[0];
          const data = { job_label: label, rule: a.rule, level: a.level, title: a.title.slice(0, 200), details: a.details.slice(0, 1e3), metrics: a.metrics };
          if (!row2) await store.insert("orion_financial_anomalies", { job, week, akey: a.akey, status: "new", comment: "", ...data });
          else if (row2.level !== a.level || row2.title !== data.title || row2.details !== data.details) await store.update("orion_financial_anomalies", row2.id, data);
          if (!row2 || row2.status !== "dismissed") kept.push(a);
          exs.delete(a.akey);
        }
        for (const rows of exs.values()) for (const r2 of rows) if (r2.status === "new") await store.remove("orion_financial_anomalies", r2.id);
        found += anomalies.length;
        const aw = anomWeeks.get(job) || /* @__PURE__ */ new Set();
        let recent = 0;
        for (let i = 1; i <= 4; i++) if (aw.has(prevWeek(week, i))) recent++;
        if (kept.length) aw.add(week);
        else aw.delete(week);
        anomWeeks.set(job, aw);
        const r = riskScore(kept, { missing: decl.missing, recentWeeks: recent, cfg: c });
        const cur = scores.get(`${job}|${week}`);
        const row = { score: r.score, factors: r.factors, level: r.level, anomalies: kept.length, computed_at: core2.now() };
        if (!cur) await store.insert("orion_risk_scores", { job, week, ...row });
        else if (cur.score !== r.score || JSON.stringify(cur.factors) !== JSON.stringify(r.factors) || Number(cur.anomalies) !== kept.length) {
          await store.update("orion_risk_scores", cur.id, row);
        }
      }
    }
    cache.clear();
    await store.kvSet("analyzer.lastRun", { at: core2.now(), weeks, jobs: jobs ? jobs.length : targets.length });
    return { analyzed, anomalies: found, weeks };
  }
  core2.analyzer = { analyze, recordCompanyWeeks };
  core2.on("tax.declared", async ({ declaration } = {}) => {
    if (!declaration || !declaration.job || !declaration.week) return;
    await analyze({ jobs: [declaration.job], weeks: [String(declaration.week)] });
  });
  core2.on("tax.paid", async () => cache.clear());
  core2.every("analyzer-weekly", 3 * H2, async () => {
    await recordCompanyWeeks();
    const w = lastClosedWeek(core2);
    const done = await store.kvGet("analyzer.weekly");
    if (done === w) return;
    await analyze({ weeks: [prevWeek(w), w] });
    await store.kvSet("analyzer.weekly", w);
  }, "fivem");
  async function latestScoredWeek() {
    const w = await store.scalar("SELECT MAX(week) FROM orion_risk_scores WHERE deleted = 0 AND week <= ?", [weekOf(core2.now())]);
    return w || lastClosedWeek(core2);
  }
  const weekParam = (v) => {
    const s = str(v, 10);
    if (!s) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) core2.fail("Semaine invalide.");
    return weekOf((/* @__PURE__ */ new Date(`${s}T12:00:00`)).getTime());
  };
  const windowParam = (v, def = 12) => v === void 0 || v === null || v === "" ? def : oneOf(Number(v), WINDOWS, "Période");
  async function jobParam(v) {
    const job = str(v, 60, { required: true, label: "Entreprise" });
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    if (!jobs.has(job)) {
      const has2 = await safeQuery(store, "SELECT 1 FROM orion_tax_declarations WHERE deleted = 0 AND job = ? LIMIT 1", [job], log);
      if (!has2.length) core2.fail("Entreprise inconnue.");
    }
    return { job, label: (jobs.get(job) || {}).label || job, company: companies.get(job) || null };
  }
  core2.rpc("analyzer.overview", { need: ANALYZER, devices: PC_WEB9 }, async (ctx, p) => {
    const week = weekParam(p.week) || await latestScoredWeek();
    const review = Number(cfg().score.review) || 40;
    const scores = store.decodeAll("orion_risk_scores", await store.query(
      "SELECT * FROM orion_risk_scores WHERE deleted = 0 AND week = ? ORDER BY score DESC, job LIMIT 300",
      [week]
    ));
    const decls = new Map((await loadDeclarations(core2, week)).filter((d) => d.week === week).map((d) => [d.job, d]));
    const companies = await companiesMap();
    const prevScores = new Map((await store.query("SELECT job, score FROM orion_risk_scores WHERE deleted = 0 AND week = ?", [prevWeek(week)])).map((r) => [r.job, Number(r.score)]));
    const counts = await store.query("SELECT status, level, COUNT(*) AS n FROM orion_financial_anomalies WHERE deleted = 0 AND week >= ? GROUP BY status, level", [prevWeek(week, 3)]);
    const queue = scores.map((s) => {
      const d = decls.get(s.job);
      const c = companies.get(s.job) || {};
      return {
        job: s.job,
        label: d && d.job_label || c.label || s.job,
        sector: c.sector || "",
        statut: c.statut || "",
        score: s.score,
        level: s.level,
        previous: prevScores.has(s.job) ? prevScores.get(s.job) : null,
        anomalies: Number(s.anomalies) || 0,
        factors: (s.factors || []).slice(0, 4),
        toReview: s.score >= review,
        revenue: d ? d.revenue : null,
        charges: d ? d.charges : null,
        before: d ? d.before : null,
        tax: d ? d.tax : null,
        missing: d ? d.missing : null
      };
    });
    const lastRun = await store.kvGet("analyzer.lastRun");
    return {
      week,
      weeks: (await store.query("SELECT DISTINCT week FROM orion_risk_scores WHERE deleted = 0 ORDER BY week DESC LIMIT 26")).map((r) => r.week),
      review,
      queue,
      toReview: queue.filter((q2) => q2.toReview).length,
      average: queue.length ? Math.round(queue.reduce((s, q2) => s + q2.score, 0) / queue.length) : null,
      counts: counts.map((r) => ({ status: r.status, level: r.level, n: Number(r.n) })),
      lastRun
    };
  });
  core2.rpc("analyzer.anomalies.list", { need: ANALYZER, devices: PC_WEB9 }, async (ctx, p) => {
    const where = ["deleted = 0"];
    const params = [];
    if (p.status) {
      where.push("status = ?");
      params.push(oneOf(p.status, STATUSES, "Statut"));
    }
    if (p.level) {
      where.push("level = ?");
      params.push(oneOf(p.level, Object.keys(LEVELS), "Niveau"));
    }
    if (p.rule) {
      where.push("rule = ?");
      params.push(oneOf(p.rule, Object.keys(RULES), "Règle"));
    }
    if (p.job) {
      where.push("job = ?");
      params.push(str(p.job, 60));
    }
    if (p.week) {
      where.push("week = ?");
      params.push(weekParam(p.week));
    }
    if (p.q) {
      const t = `%${str(p.q, 60)}%`;
      where.push("(job_label LIKE ? OR title LIKE ? OR job LIKE ?)");
      params.push(t, t, t);
    }
    const rows = await store.query(`SELECT * FROM orion_financial_anomalies WHERE ${where.join(" AND ")}
      ORDER BY week DESC, FIELD(level, 'critical', 'high', 'medium', 'low'), created_at DESC LIMIT 400`, params);
    return store.decodeAll("orion_financial_anomalies", rows);
  });
  core2.rpc("analyzer.anomalies.review", { need: ANALYZER, devices: PC_WEB9 }, async (ctx, p) => {
    const a = await store.get("orion_financial_anomalies", id(p.id));
    if (!a) core2.fail("Anomalie introuvable.");
    const status = oneOf(p.status, STATUSES, "Statut");
    const comment = str(p.comment, 1e3, { multiline: true });
    if ((status === "dismissed" || status === "transmitted") && !comment) core2.fail("Un commentaire est obligatoire pour écarter ou transmettre une anomalie.");
    const up = await store.update("orion_financial_anomalies", a.id, {
      status,
      comment: comment || a.comment,
      agent_identifier: ctx.identifier,
      agent_name: ctx.role.name,
      reviewed_at: core2.now()
    });
    await core2.audit(ctx, "analyzer_anomaly_review", { target: `${a.job_label || a.job} · ${a.week}`, details: `${a.title} → ${STATUS_LABELS[status]}${comment ? ` : ${comment}` : ""}`, refType: "anomaly", refId: a.id });
    await analyze({ jobs: [a.job], weeks: [a.week] });
    return up;
  });
  core2.rpc("analyzer.run", { need: ANALYZER, devices: PC_WEB9, rate: 5 }, async (ctx, p) => {
    const n3 = windowParam(p.weeks, 4);
    const jobs = p.job ? [(await jobParam(p.job)).job] : null;
    const weeks = weekList(lastClosedWeek(core2), n3).concat([weekOf(core2.now())]);
    const r = await analyze({ jobs, weeks });
    await core2.audit(ctx, "analyzer_run", { target: jobs ? jobs[0] : "toutes les entreprises", details: `Analyse sur ${n3} semaines : ${r.analyzed} déclarations, ${r.anomalies} anomalies` });
    return r;
  });
  core2.rpc("analyzer.companies", { need: [ANALYZER, STATS], devices: PC_WEB9 }, async () => cache.get("companies", ttl(), async () => {
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    const last = new Map((await store.query(
      "SELECT s.job, s.score, s.week FROM orion_risk_scores s JOIN (SELECT job, MAX(week) AS w FROM orion_risk_scores WHERE deleted = 0 GROUP BY job) m ON m.job = s.job AND m.w = s.week WHERE s.deleted = 0"
    )).map((r) => [r.job, r]));
    return [...jobs.values()].map((j) => {
      const c = companies.get(j.job) || {};
      const s = last.get(j.job);
      return { job: j.job, label: j.label, sector: c.sector || "", statut: c.statut || "", score: s ? Number(s.score) : null, week: s ? s.week : null };
    }).sort((a, b) => a.label.localeCompare(b.label));
  }));
  core2.rpc("analyzer.company", { need: ANALYZER, devices: PC_WEB9 }, async (ctx, p) => {
    const { job, label, company } = await jobParam(p.job);
    const n3 = windowParam(p.weeks, 12);
    const weeks = weekList(lastClosedWeek(core2), n3);
    const all = await loadDeclarations(core2, prevWeek(weeks[0], 4));
    const companies = await companiesMap();
    const mine = all.filter((d) => d.job === job);
    const sector = company && company.sector || "";
    const byJob = /* @__PURE__ */ new Map();
    for (const d of all) if (sector && (companies.get(d.job) || {}).sector === sector) {
      if (!byJob.has(d.job)) byJob.set(d.job, []);
      byJob.get(d.job).push(d);
    }
    const series = weeks.map((w) => {
      const d = mine.find((x) => x.week === w);
      const peerMargins = [...byJob].filter(([j]) => j !== job).map(([, l]) => marginOf(l, w)).filter((x) => x !== null);
      return {
        week: w,
        declared: !!d,
        missing: d ? d.missing : null,
        revenue: d ? d.revenue : null,
        charges: d ? d.charges : null,
        before: d ? d.before : null,
        tax: d ? d.tax : null,
        donation: d ? d.donation : null,
        margin: d ? round(ratio(d.before, d.revenue)) : null,
        chargesRatio: d ? round(ratio(d.charges, d.revenue)) : null,
        nondeductibleRatio: d ? round(ratio(d.nondeductible, d.charges)) : null,
        sectorMargin: round(median(peerMargins))
      };
    });
    const scores = store.decodeAll("orion_risk_scores", await store.query(
      "SELECT * FROM orion_risk_scores WHERE deleted = 0 AND job = ? AND week >= ? ORDER BY week",
      [job, weeks[0]]
    ));
    const anomalies = store.decodeAll("orion_financial_anomalies", await store.query(
      "SELECT * FROM orion_financial_anomalies WHERE deleted = 0 AND job = ? AND week >= ? ORDER BY week DESC, FIELD(level, 'critical', 'high', 'medium', 'low')",
      [job, weeks[0]]
    ));
    const latest = scores[scores.length - 1] || null;
    const wd = (await loadWeeksData(weeks[0], [job])).get(job) || /* @__PURE__ */ new Map();
    return {
      job,
      label,
      sector,
      statut: company && company.statut || "",
      weeks: series,
      scores: scores.map((s) => ({ week: s.week, score: s.score, level: s.level })),
      latest: latest ? { week: latest.week, score: latest.score, level: latest.level, factors: latest.factors || [] } : null,
      anomalies,
      history: weeks.map((w) => ({ week: w, ...wd.get(w) || { balance: null, employees: null } }))
    };
  });
  async function getInvestigation(invId) {
    const rows = await safeQuery(store, "SELECT id, number, title, status, target_type, target_id, target_label, lead_identifier, confidential FROM orion_investigations WHERE deleted = 0 AND id = ?", [invId], log);
    const r = rows[0];
    if (!r) return null;
    return { ...r, confidential: r.confidential === 1 || r.confidential === true || r.confidential === "1" };
  }
  async function canSeeInvestigation(ctx, inv) {
    if (!inv.confidential || ctx.role.governor || ctx.role.judge || inv.lead_identifier === ctx.identifier || (ctx.role.perms || {}).manage) return true;
    const m = await safeQuery(store, "SELECT 1 FROM orion_investigation_members WHERE deleted = 0 AND investigation_id = ? AND identifier = ? LIMIT 1", [inv.id, ctx.identifier], log);
    return m.length > 0;
  }
  async function openInvestigation(ctx, invId) {
    const inv = await getInvestigation(id(invId, "Dossier d'enquête"));
    if (!inv) core2.fail("Dossier d'enquête introuvable.");
    if (inv.status === "closed") core2.fail("Le dossier d'enquête est clos : l'accès bancaire n'est plus possible.");
    if (!await canSeeInvestigation(ctx, inv)) core2.fail("Dossier d'enquête confidentiel : vous n'en êtes pas membre.");
    return inv;
  }
  async function resolveTarget(type, targetId) {
    const t = oneOf(type, ["person", "business"], "Type de cible");
    const tid = str(targetId, 100, { required: true, label: "Cible" });
    if (t === "business") {
      const j = (await core2.jobs()).get(tid);
      const c = (await companiesMap()).get(tid);
      if (!j && !c) core2.fail("Entreprise inconnue.");
      return { type: t, id: tid, label: c && c.label || j && j.label || tid };
    }
    const ch = await core2.game.getCharacter(tid);
    if (!ch) core2.fail("Personne introuvable.");
    return { type: t, id: tid, label: `${ch.firstname || ""} ${ch.lastname || ""}`.trim() || tid };
  }
  async function activeGrant(invId, type, targetId) {
    const r = await store.one(`SELECT * FROM orion_bank_access_grants WHERE deleted = 0 AND revoked = 0 AND expires_at > ?
      AND investigation_id = ? AND target_type = ? AND target_id = ? ORDER BY expires_at DESC LIMIT 1`, [core2.now(), invId, type, targetId]);
    return store.decode("orion_bank_access_grants", r);
  }
  async function bankLock(ctx, p) {
    if (!PC_WEB9.includes(ctx.device)) core2.fail("Disponible uniquement sur un poste Orion OS ou le site M.C.C.A.", "device");
    const inv = await openInvestigation(ctx, p.investigationId);
    const type = oneOf(p.targetType, ["person", "business"], "Type de cible");
    const tid = str(p.targetId, 100, { required: true, label: "Cible" });
    const grant = await activeGrant(inv.id, type, tid);
    if (!grant) core2.fail("Aucune autorisation d'accès bancaire active d'un juge pour cette cible dans ce dossier : transactions masquées.", "forbidden");
    return { inv, grant, target: { type, id: tid, label: grant.target_label || tid } };
  }
  async function bankAnalysis(target, days) {
    const c = cfg().bank;
    const since = core2.now() - days * DAY;
    const raw = await core2.game.bankTx(target.type, target.id, since);
    const tx = raw.map((t) => ({ at: Number(t.at), amount: Number(t.amount) || 0, label: t.label || "", kind: t.kind || "", counterparty: t.counterparty || "" })).filter((t) => Number.isFinite(t.at)).sort((a, b) => a.at - b.at);
    const weeks = weekList(weekOf(core2.now()), Math.ceil(days / 7) + 1);
    let declared = null;
    if (target.type === "business") {
      declared = new Map((await loadDeclarations(core2, weeks[0], [target.id])).filter((d) => !d.missing).map((d) => [d.week, d.revenue]));
    }
    const detections = {
      structuring: detectStructuring(tx, c),
      roundTrips: detectRoundTrips(tx, c),
      cash: detectCash(tx, declared || /* @__PURE__ */ new Map(), c),
      night: detectNight(tx, c)
    };
    const weekly = realVsDeclared(tx, weeks, declared);
    const totals = { in: tx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0), out: tx.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0), count: tx.length };
    const gaps = weekly.filter((w) => w.declared !== null && w.delta !== null);
    return {
      tx,
      weeks,
      weekly,
      detections,
      totals,
      since,
      flags: detections.structuring.length + detections.roundTrips.length + detections.cash.length + detections.night.length,
      gap: gaps.length ? { real: gaps.reduce((s, w) => s + w.real, 0), declared: gaps.reduce((s, w) => s + w.declared, 0) } : null
    };
  }
  const daysParam = (v) => int(v === void 0 || v === null || v === "" ? 30 : v, { min: 1, max: Number(cfg().bank.maxDays) || 90, label: "Période (jours)" });
  const grantView = (g) => ({ id: g.id, number: g.number, judge_name: g.judge_name, expires_at: Number(g.expires_at), reason: g.reason });
  core2.rpc("analyzer.bank.access", { need: BANK, devices: PC_WEB9 }, async (ctx, p) => {
    try {
      const { grant } = await bankLock(ctx, p);
      return { allowed: true, grant: grantView(grant) };
    } catch (e) {
      if (e && e.expose) return { allowed: false, reason: e.message };
      throw e;
    }
  });
  core2.rpc("analyzer.bank.targets", { need: BANK, devices: PC_WEB9 }, async (ctx, p) => {
    const inv = await openInvestigation(ctx, p.investigationId);
    const rows = await store.query("SELECT * FROM orion_bank_access_grants WHERE deleted = 0 AND revoked = 0 AND expires_at > ? AND investigation_id = ? ORDER BY expires_at DESC", [core2.now(), inv.id]);
    return { investigation: { id: inv.id, number: inv.number, title: inv.title, status: inv.status }, grants: store.decodeAll("orion_bank_access_grants", rows) };
  });
  core2.rpc("analyzer.bank.view", { need: BANK, devices: PC_WEB9 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    const q2 = str(p.q, 80).toLowerCase();
    const minAmount = p.minAmount === void 0 || p.minAmount === "" || p.minAmount === null ? 0 : int(p.minAmount, { max: 1e10, label: "Montant minimum" });
    const searching = !!(q2 || minAmount);
    let tx = r.tx;
    if (searching) tx = tx.filter((t) => Math.abs(t.amount) >= minAmount && (!q2 || `${t.label} ${t.kind} ${t.counterparty}`.toLowerCase().includes(q2)));
    await core2.audit(ctx, searching ? "bank_search" : "bank_open", {
      target: `${target.label} (${target.type === "business" ? "entreprise" : "personne"})`,
      details: `Dossier ${inv.number} · autorisation ${grant.number} · ${days} j${searching ? ` · recherche « ${q2} » ≥ ${minAmount} $` : ""}`,
      refType: "investigation",
      refId: inv.id
    });
    return {
      investigation: { id: inv.id, number: inv.number, title: inv.title },
      grant: grantView(grant),
      target,
      days,
      totals: r.totals,
      flags: r.flags,
      gap: r.gap,
      weekly: r.weekly,
      detections: r.detections,
      tx: tx.slice(-2e3).reverse(),
      truncated: tx.length > 2e3
    };
  });
  async function graphFor(target, days) {
    const r = await bankAnalysis(target, days);
    const jobs = await core2.jobs();
    const companies = await companiesMap();
    const nodeId = (type, x) => `${type === "business" ? "biz" : "per"}:${x}`;
    const people2 = [];
    const links = [];
    const rootId = nodeId(target.type, target.id);
    const bizCfg = core2.cfg("Business", {});
    const roleIn = (j, ch) => j && isBossGrade(j, ch.grade, ch.grade_name, ch.grade_label, bizCfg) ? "boss" : "employee";
    if (target.type === "business") {
      const j = jobs.get(target.id);
      for (const ch of (await core2.game.listEmployees(target.id)).slice(0, 60)) {
        const kind = roleIn(j, ch);
        people2.push({ id: nodeId("person", ch.identifier), label: `${ch.firstname} ${ch.lastname}`.trim(), type: kind });
        links.push({ from: nodeId("person", ch.identifier), to: rootId, label: kind === "boss" ? "dirige" : "employé" });
      }
    } else {
      const ch = await core2.game.getCharacter(target.id);
      const j = ch && jobs.get(ch.job);
      if (j && !excluded()[ch.job]) {
        people2.push({ id: nodeId("business", ch.job), label: (companies.get(ch.job) || {}).label || j.label || ch.job, type: "company" });
        links.push({ from: rootId, to: nodeId("business", ch.job), label: roleIn(j, ch) === "boss" ? "dirige" : "employé" });
      }
    }
    const assocs = new Map((await safeQuery(store, "SELECT id, name FROM orion_associations WHERE deleted = 0", [], log)).map((a) => [a.id, a.name]));
    const assocByName = new Map([...assocs].map(([k, v]) => [String(v).toLowerCase(), k]));
    const charCache = /* @__PURE__ */ new Map();
    const distinct = [...new Set(r.tx.map((t) => t.counterparty).filter(Boolean))].slice(0, 200);
    for (const cp of distinct) {
      if (jobs.has(cp) || companies.has(cp) || assocs.has(cp) || assocByName.has(String(cp).toLowerCase())) continue;
      try {
        charCache.set(cp, await core2.game.getCharacter(cp));
      } catch {
        charCache.set(cp, null);
      }
    }
    const resolve = (cp) => {
      if (jobs.has(cp) || companies.has(cp)) return { id: nodeId("business", cp), label: (companies.get(cp) || {}).label || (jobs.get(cp) || {}).label || cp, type: "company" };
      const aid = assocs.has(cp) ? cp : assocByName.get(String(cp).toLowerCase());
      if (aid) return { id: `asso:${aid}`, label: assocs.get(aid), type: "association" };
      const ch = charCache.get(cp);
      if (ch) return { id: nodeId("person", cp), label: `${ch.firstname || ""} ${ch.lastname || ""}`.trim() || cp, type: "person" };
      return { id: `ext:${cp}`, label: cp, type: "external" };
    };
    const g = buildGraph({ target: { id: rootId, label: target.label }, tx: r.tx.filter((t) => t.counterparty && distinct.includes(t.counterparty)), resolve, people: people2, links });
    if (target.type === "business") {
      const decl = await loadDeclarations(core2, r.weeks[0], [target.id]);
      const by = /* @__PURE__ */ new Map();
      for (const d of decl) if (d.assoc && d.donation > 0) by.set(d.assoc, (by.get(d.assoc) || 0) + d.donation);
      for (const [aid, amount] of by) {
        const nid = `asso:${aid}`;
        if (!g.nodes.find((n3) => n3.id === nid)) g.nodes.push({ id: nid, label: assocs.get(aid) || "Association", type: "association", volume: 0 });
        g.edges.push({ from: rootId, to: nid, amount, count: 0, kind: "donation", label: "dons déclarés" });
      }
    }
    return g;
  }
  core2.rpc("analyzer.bank.graph", { need: BANK, devices: PC_WEB9 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const g = await graphFor(target, days);
    await core2.audit(ctx, "bank_graph", { target: target.label, details: `Dossier ${inv.number} · autorisation ${grant.number} · graphe des liens (${days} j)`, refType: "investigation", refId: inv.id });
    return { target, ...g };
  });
  const TX_COLUMNS = [
    { key: "at", label: "Date", get: (t) => new Date(t.at).toLocaleString("fr-FR") },
    { key: "amount", label: "Montant ($)" },
    { key: "kind", label: "Type" },
    { key: "label", label: "Libellé" },
    { key: "counterparty", label: "Contrepartie" }
  ];
  core2.rpc("analyzer.bank.csv", { need: BANK, devices: PC_WEB9, rate: 10 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    const kind = p.kind === "weekly" ? "weekly" : "tx";
    const csv = kind === "weekly" ? toCsv([{ key: "week", label: "Semaine" }, { key: "real", label: "Entrées réelles ($)" }, { key: "declared", label: "CA déclaré ($)" }, { key: "delta", label: "Écart ($)" }, { key: "deltaPct", label: "Écart (%)" }, { key: "outflow", label: "Sorties ($)" }], r.weekly) : toCsv(TX_COLUMNS, r.tx);
    await core2.audit(ctx, "bank_export", { target: target.label, details: `Dossier ${inv.number} · autorisation ${grant.number} · export CSV ${kind === "weekly" ? "réel vs déclaré" : `${r.tx.length} mouvements`}`, refType: "investigation", refId: inv.id });
    return { filename: `${inv.number}_${target.id}_${kind}.csv`.replace(/[^\w.-]+/g, "_"), csv };
  });
  function evidenceHtml({ inv, grant, target, days, r }) {
    const row = (cells) => `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`;
    const head = (cells) => `<tr>${cells.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>`;
    const dt = (t) => new Date(t).toLocaleString("fr-FR");
    const d = r.detections;
    let h = `<h2>Rapport d'audit — mouvements bancaires</h2><p><b>Dossier d'enquête :</b> ${esc(inv.number)} — ${esc(inv.title)}<br><b>Cible :</b> ${esc(target.label)} (${target.type === "business" ? "entreprise" : "personne"})<br><b>Autorisation :</b> ${esc(grant.number)} délivrée par ${esc(grant.judge_name)}, valable jusqu'au ${esc(dt(Number(grant.expires_at)))}<br><b>Période analysée :</b> ${days} jours · ${r.totals.count} mouvements · entrées ${esc(fmt5(r.totals.in))} · sorties ${esc(fmt5(r.totals.out))}</p>`;
    h += `<h3>Écart réel / déclaré par semaine</h3><table><thead>${head(["Semaine", "Entrées réelles", "CA déclaré", "Écart", "Écart %"])}</thead><tbody>` + r.weekly.map((w) => row([w.week, fmt5(w.real), w.declared === null ? "—" : fmt5(w.declared), w.delta === null ? "—" : fmt5(w.delta), w.deltaPct === null ? "—" : `${w.deltaPct} %`])).join("") + "</tbody></table>";
    h += `<h3>Fractionnement (${d.structuring.length})</h3>` + (d.structuring.length ? `<table><thead>${head(["Du", "Au", "Sens", "Nombre", "Total"])}</thead><tbody>` + d.structuring.map((s) => row([dt(s.from), dt(s.to), s.direction === "in" ? "Entrées" : "Sorties", s.count, fmt5(s.total)])).join("") + "</tbody></table>" : "<p>Aucun.</p>");
    h += `<h3>Allers-retours (${d.roundTrips.length})</h3>` + (d.roundTrips.length ? `<table><thead>${head(["Contrepartie", "Départ", "Montant", "Retour", "Délai"])}</thead><tbody>` + d.roundTrips.map((x) => row([x.counterparty, dt(x.first.at), fmt5(x.amount), fmt5(x.returned), `${x.hours} h`])).join("") + "</tbody></table>" : "<p>Aucun.</p>");
    h += `<h3>Espèces vs CA déclaré (${d.cash.length})</h3>` + (d.cash.length ? `<table><thead>${head(["Semaine", "Dépôts", "Retraits", "CA déclaré"])}</thead><tbody>` + d.cash.map((x) => row([x.week, fmt5(x.deposits), fmt5(x.withdrawals), x.declared === null ? "—" : fmt5(x.declared)])).join("") + "</tbody></table>" : "<p>Aucun.</p>");
    h += `<h3>Opérations nocturnes répétées (${d.night.length})</h3>` + (d.night.length ? `<table><thead>${head(["Semaine", "Nombre", "Total"])}</thead><tbody>` + d.night.map((x) => row([x.week, x.count, fmt5(x.total)])).join("") + "</tbody></table>" : "<p>Aucune.</p>");
    return h;
  }
  core2.rpc("analyzer.bank.report", { need: BANK, devices: PC_WEB9, rate: 10 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    await core2.audit(ctx, "bank_report", { target: target.label, details: `Dossier ${inv.number} · autorisation ${grant.number} · rapport d'audit`, refType: "investigation", refId: inv.id });
    return { title: `Rapport d'audit — ${target.label} — ${inv.number}`.slice(0, 200), html: evidenceHtml({ inv, grant, target, days, r }), refType: "investigation", refId: inv.id };
  });
  core2.rpc("analyzer.snapshots.attach", { need: BANK, devices: PC_WEB9, rate: 10 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    const title = str(p.title, 200) || `Preuves bancaires — ${target.label} (${days} j)`;
    const data = {
      frozenAt: core2.now(),
      days,
      target,
      grant: grantView(grant),
      investigation: { id: inv.id, number: inv.number, title: inv.title },
      totals: r.totals,
      gap: r.gap,
      weekly: r.weekly,
      detections: r.detections,
      txCount: r.tx.length,
      tx: r.tx.slice(-500),
      html: evidenceHtml({ inv, grant, target, days, r }),
      note: str(p.note, 1e3, { multiline: true })
    };
    const hash = import_node_crypto3.default.createHash("sha256").update(JSON.stringify(data)).digest("hex");
    const snap = await store.insert("orion_analyzer_snapshots", {
      investigation_id: inv.id,
      grant_id: grant.id,
      kind: "bank",
      target_type: target.type,
      target_id: target.id,
      target_label: target.label,
      title,
      data,
      hash,
      author_identifier: ctx.identifier,
      author_name: ctx.role.name
    });
    await core2.audit(ctx, "bank_snapshot", { target: target.label, details: `Dossier ${inv.number} · instantané figé « ${title} » (empreinte ${hash.slice(0, 12)})`, refType: "investigation", refId: inv.id });
    return { id: snap.id, title, hash, created_at: snap.created_at };
  });
  core2.rpc("analyzer.snapshots.forInvestigation", { need: ["mcca.investigations", BANK], devices: PC_WEB9 }, async (ctx, p) => {
    const inv = await getInvestigation(id(p.investigationId, "Dossier d'enquête"));
    if (!inv) core2.fail("Dossier d'enquête introuvable.");
    if (!await canSeeInvestigation(ctx, inv)) core2.fail("Dossier d'enquête confidentiel : vous n'en êtes pas membre.");
    const rows = await store.find("orion_analyzer_snapshots", { investigation_id: inv.id }, { order: "created_at DESC", limit: 100 });
    return rows.map((s) => ({
      id: s.id,
      title: s.title,
      kind: s.kind,
      target_type: s.target_type,
      target_id: s.target_id,
      target_label: s.target_label,
      hash: s.hash,
      author_name: s.author_name,
      created_at: s.created_at,
      summary: s.data ? { days: s.data.days, totals: s.data.totals, gap: s.data.gap, flags: s.data.detections ? Object.fromEntries(Object.entries(s.data.detections).map(([k, v]) => [k, v.length])) : null } : null
    }));
  });
  core2.rpc("analyzer.snapshots.get", { need: ["mcca.investigations", BANK], devices: PC_WEB9 }, async (ctx, p) => {
    const s = await store.get("orion_analyzer_snapshots", id(p.id));
    if (!s) core2.fail("Instantané introuvable.");
    const inv = await getInvestigation(s.investigation_id);
    if (inv && !await canSeeInvestigation(ctx, inv)) core2.fail("Dossier d'enquête confidentiel : vous n'en êtes pas membre.");
    await core2.audit(ctx, "bank_snapshot_open", { target: s.target_label, details: `Instantané « ${s.title} »`, refType: "investigation", refId: s.investigation_id });
    return s;
  });
  const maxHours = () => Number(cfg().bank.maxHours) || 336;
  const hoursParam = (v) => int(v === void 0 || v === null || v === "" ? cfg().bank.defaultHours : v, { min: 1, max: maxHours(), label: "Durée (heures)" });
  async function judges() {
    const out = /* @__PURE__ */ new Map();
    for (const j of core2.cfg("Judges", []) || []) {
      try {
        for (const ch of await core2.game.listEmployees(j.job)) if (!j.grades || j.grades.includes(ch.grade_name)) out.set(ch.identifier, ch);
      } catch {
      }
    }
    return [...out.keys()];
  }
  core2.rpc("analyzer.grants.list", { need: ["judge", BANK], devices: ALL2 }, async (ctx) => {
    if (!ctx.role.judge && !PC_WEB9.includes(ctx.device)) core2.fail("Disponible uniquement sur un poste Orion OS ou le site M.C.C.A.", "device");
    const grants = store.decodeAll("orion_bank_access_grants", await store.query("SELECT * FROM orion_bank_access_grants WHERE deleted = 0 ORDER BY created_at DESC LIMIT 200"));
    const requests = await store.query("SELECT * FROM orion_bank_access_requests WHERE deleted = 0 ORDER BY status = 'pending' DESC, created_at DESC LIMIT 200");
    const now = core2.now();
    return {
      grants: grants.map((g) => ({ ...g, expires_at: Number(g.expires_at), state: g.revoked ? "revoked" : Number(g.expires_at) <= now ? "expired" : "active" })),
      requests: store.decodeAll("orion_bank_access_requests", requests),
      maxHours: maxHours(),
      defaultHours: cfg().bank.defaultHours
    };
  });
  core2.rpc("analyzer.grants.investigations", { need: ["judge", BANK], devices: ALL2 }, async (ctx, p) => {
    if (!ctx.role.judge && !PC_WEB9.includes(ctx.device)) core2.fail("Disponible uniquement sur un poste Orion OS ou le site M.C.C.A.", "device");
    const q2 = str(p.q, 60);
    const params = [];
    let f = "";
    if (q2) {
      f = " AND (number LIKE ? OR title LIKE ? OR target_label LIKE ?)";
      params.push(`%${q2}%`, `%${q2}%`, `%${q2}%`);
    }
    const rows = await safeQuery(store, `SELECT id, number, title, status, target_type, target_id, target_label, lead_identifier, confidential FROM orion_investigations
      WHERE deleted = 0 AND status <> 'closed'${f} ORDER BY created_at DESC LIMIT 100`, params, log);
    const out = [];
    for (const r of rows) {
      const inv = { ...r, confidential: r.confidential === 1 || r.confidential === true || r.confidential === "1" };
      const visible = await canSeeInvestigation(ctx, inv);
      if (!visible && !ctx.role.judge) continue;
      out.push({ id: inv.id, number: inv.number, status: inv.status, title: visible ? inv.title : "Dossier confidentiel", target_type: inv.target_type, target_id: inv.target_id, target_label: inv.target_label, confidential: inv.confidential });
    }
    return out;
  });
  core2.rpc("analyzer.grants.targets", { need: ["judge", BANK], devices: ALL2 }, async (ctx, p) => {
    const type = oneOf(p.type || "business", ["person", "business"], "Type de cible");
    const q2 = str(p.q, 60).toLowerCase();
    if (type === "business") {
      const jobs = await businessJobs();
      return [...jobs.values()].filter((j) => !q2 || j.label.toLowerCase().includes(q2) || j.job.includes(q2)).slice(0, 50).map((j) => ({ id: j.job, label: j.label }));
    }
    if (q2.length < 2) return [];
    return (await core2.game.searchCharacters(q2, 25)).map((c) => ({ id: c.identifier, label: `${c.firstname} ${c.lastname}`.trim(), job: c.job }));
  });
  core2.rpc("analyzer.grants.request", { need: BANK, devices: PC_WEB9, rate: 10 }, async (ctx, p) => {
    const inv = await openInvestigation(ctx, p.investigationId);
    const target = await resolveTarget(p.targetType, p.targetId);
    const reason = str(p.reason, 1e3, { required: true, label: "Motif", multiline: true });
    const hours = hoursParam(p.hours);
    const dup = await store.one("SELECT id FROM orion_bank_access_requests WHERE deleted = 0 AND status = 'pending' AND investigation_id = ? AND target_type = ? AND target_id = ?", [inv.id, target.type, target.id]);
    if (dup) core2.fail("Une demande est déjà en attente pour cette cible dans ce dossier.");
    const req = await store.insert("orion_bank_access_requests", {
      investigation_id: inv.id,
      investigation_number: inv.number,
      target_type: target.type,
      target_id: target.id,
      target_label: target.label,
      requester_identifier: ctx.identifier,
      requester_name: ctx.role.name,
      reason,
      hours,
      status: "pending",
      decision_note: ""
    });
    await core2.audit(ctx, "bank_grant_request", { target: target.label, details: `Dossier ${inv.number} · ${hours} h · ${reason}`, refType: "investigation", refId: inv.id });
    for (const j of await judges()) {
      await core2.notify(j, "Demande d'accès bancaire", `${ctx.role.name} (M.C.C.A) demande l'accès aux mouvements de ${target.label} — dossier ${inv.number}.`, { link: "app:justice.bankgrants", sms: true });
    }
    return req;
  });
  core2.rpc("analyzer.grants.cancel", { need: BANK, devices: PC_WEB9 }, async (ctx, p) => {
    const r = await store.get("orion_bank_access_requests", id(p.id));
    if (!r || r.status !== "pending") core2.fail("Demande introuvable ou déjà traitée.");
    if (r.requester_identifier !== ctx.identifier && !(ctx.role.perms || {}).manage && !ctx.role.governor) core2.fail("Seul le demandeur peut annuler sa demande.");
    const up = await store.update("orion_bank_access_requests", r.id, { status: "cancelled", decided_at: core2.now() }, { status: "pending" });
    if (!up) core2.fail("Demande déjà traitée.");
    await core2.audit(ctx, "bank_grant_request_cancel", { target: r.target_label, refType: "investigation", refId: r.investigation_id });
    return up;
  });
  core2.rpc("analyzer.grants.issue", { need: "judge", devices: ALL2, rate: 10 }, async (ctx, p) => {
    let req = null;
    if (p.requestId) {
      req = await store.get("orion_bank_access_requests", id(p.requestId));
      if (!req || req.status !== "pending") core2.fail("Demande introuvable ou déjà traitée.");
    }
    const inv = await getInvestigation(id(req ? req.investigation_id : p.investigationId, "Dossier d'enquête"));
    if (!inv) core2.fail("Dossier d'enquête introuvable.");
    if (inv.status === "closed") core2.fail("Le dossier d'enquête est clos.");
    const target = await resolveTarget(req ? req.target_type : p.targetType, req ? req.target_id : p.targetId);
    const hours = hoursParam(p.hours ?? (req && req.hours));
    const reason = str(p.reason, 1e3, { multiline: true }) || (req ? req.reason : "");
    if (!reason) core2.fail("Motif obligatoire.");
    const grant = await store.insert("orion_bank_access_grants", {
      investigation_id: inv.id,
      investigation_number: inv.number,
      target_type: target.type,
      target_id: target.id,
      target_label: target.label,
      judge_identifier: ctx.identifier,
      judge_name: ctx.role.name,
      expires_at: core2.now() + hours * H2,
      revoked: false,
      reason,
      number: await store.nextNumber("ACB"),
      request_id: req ? req.id : null
    });
    if (req) {
      await store.update("orion_bank_access_requests", req.id, { status: "granted", judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core2.now(), grant_id: grant.id, decision_note: str(p.note, 1e3, { multiline: true }) });
      await core2.notify(req.requester_identifier, "Accès bancaire autorisé", `${ctx.role.name} a autorisé l'accès aux mouvements de ${target.label} (dossier ${inv.number}) pour ${hours} h.`, { link: "app:mcca.analyzer?tab=bank" });
    }
    if (inv.lead_identifier && (!req || inv.lead_identifier !== req.requester_identifier)) {
      await core2.notify(inv.lead_identifier, "Accès bancaire autorisé", `Autorisation ${grant.number} : ${target.label} — dossier ${inv.number}, ${hours} h.`, { link: "app:mcca.analyzer?tab=bank" });
    }
    await core2.audit(ctx, "bank_grant_issue", { target: target.label, details: `${grant.number} · dossier ${inv.number} · ${hours} h · ${reason}`, refType: "investigation", refId: inv.id });
    return grant;
  });
  core2.rpc("analyzer.grants.refuse", { need: "judge", devices: ALL2 }, async (ctx, p) => {
    const r = await store.get("orion_bank_access_requests", id(p.id));
    if (!r || r.status !== "pending") core2.fail("Demande introuvable ou déjà traitée.");
    const note = str(p.note, 1e3, { required: true, label: "Motif du refus", multiline: true });
    const up = await store.update("orion_bank_access_requests", r.id, { status: "refused", judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core2.now(), decision_note: note }, { status: "pending" });
    if (!up) core2.fail("Demande déjà traitée.");
    await core2.notify(r.requester_identifier, "Accès bancaire refusé", `${ctx.role.name} a refusé l'accès aux mouvements de ${r.target_label} : ${note}`, { link: "app:justice.bankgrants" });
    await core2.audit(ctx, "bank_grant_refuse", { target: r.target_label, details: note, refType: "investigation", refId: r.investigation_id });
    return up;
  });
  core2.rpc("analyzer.grants.revoke", { need: "judge", devices: ALL2 }, async (ctx, p) => {
    const g = await store.get("orion_bank_access_grants", id(p.id));
    if (!g) core2.fail("Autorisation introuvable.");
    if (g.revoked) core2.fail("Autorisation déjà révoquée.");
    const reason = str(p.reason, 500, { multiline: true });
    const up = await store.update("orion_bank_access_grants", g.id, { revoked: true, revoked_at: core2.now(), revoked_by: ctx.role.name }, { revoked: false });
    if (!up) core2.fail("Autorisation déjà révoquée.");
    await core2.audit(ctx, "bank_grant_revoke", { target: g.target_label, details: `${g.number}${reason ? ` : ${reason}` : ""}`, refType: "investigation", refId: g.investigation_id });
    return up;
  });
  core2.on("warrant.created", async ({ warrant: w } = {}) => {
    if (!w || !(w.can_transactions === true || w.can_transactions === 1) || !w.investigation_id || w.revoked) return;
    if (await store.findOne("orion_bank_access_grants", { warrant_id: w.id })) return;
    const inv = await getInvestigation(w.investigation_id);
    if (!inv || inv.status === "closed") return;
    await store.insert("orion_bank_access_grants", {
      investigation_id: inv.id,
      investigation_number: inv.number,
      target_type: w.target_type,
      target_id: w.target_id,
      target_label: w.target_label || w.target_id,
      judge_identifier: w.judge_identifier || "",
      judge_name: w.judge_name || "",
      expires_at: Number(w.expires_at),
      revoked: false,
      reason: `Mandat ${w.number}${w.reason ? ` : ${w.reason}` : ""}`.slice(0, 1e3),
      number: w.number || await store.nextNumber("ACB"),
      warrant_id: w.id
    });
  });
  core2.on("warrant.revoked", async ({ warrant: w } = {}) => {
    if (!w) return;
    for (const g of await store.find("orion_bank_access_grants", { warrant_id: w.id, revoked: false })) {
      await store.update("orion_bank_access_grants", g.id, { revoked: true, revoked_at: core2.now(), revoked_by: w.judge_name || "Révocation du mandat" });
    }
  });
  async function complianceAll() {
    return cache.get("compliance:all", ttl(), async () => {
      const companies = await companiesMap();
      const jobs = await businessJobs(companies);
      const data = await loadComplianceData(core2);
      const c = cfg();
      return [...jobs.keys()].map((j) => complianceOf(j, data, c));
    });
  }
  async function complianceFor(job) {
    const data = await loadComplianceData(core2, [job]);
    return complianceOf(job, data, cfg());
  }
  core2.analyzer.compliance = complianceFor;
  core2.rpc("analyzer.compliance", { need: STATS, devices: ALL2 }, async (ctx, p) => {
    const { job, label } = await jobParam(p.job);
    const r = await complianceFor(job);
    return { job, company: label, score: r.score, grade: r.grade, label: r.label, why: r.why, findings: r.findings, openNotices: r.openNotices, unpaidFines: r.unpaidFines, book: r.book };
  });
  core2.rpc("analyzer.compliance.list", { need: STATS, devices: PC_WEB9 }, async () => {
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    return (await complianceAll()).map((c) => ({
      job: c.job,
      label: (jobs.get(c.job) || {}).label || c.job,
      score: c.score,
      grade: c.grade,
      gradeLabel: c.label,
      issues: c.why.length,
      openNotices: c.openNotices,
      unpaidFines: c.unpaidFines,
      book: c.book
    })).sort((a, b) => a.score - b.score || a.label.localeCompare(b.label));
  });
  async function statsCompany(job, n3, { withSector = true } = {}) {
    const weeks = weekList(lastClosedWeek(core2), n3);
    const [all, companies, jobs] = await Promise.all([loadDeclarations(core2, weeks[0]), companiesMap(), core2.jobs()]);
    const inWin = all.filter((d) => d.week <= weeks[weeks.length - 1]);
    const weeksData = await loadWeeksData(weeks[0], [job]);
    const labels = await businessJobs(companies);
    const compliance = await complianceFor(job);
    const s = companyStats(core2, {
      job,
      label: (labels.get(job) || {}).label || job,
      weeks,
      all: withSector ? inWin : inWin.filter((d) => d.job === job),
      companies,
      weeksData,
      jobInfo: jobs.get(job) || null,
      compliance: { score: compliance.score, grade: compliance.grade, label: compliance.label, why: compliance.why, findings: compliance.findings }
    });
    return s;
  }
  async function statsGlobal(n3) {
    return cache.get(`stats:global:${n3}`, ttl(), async () => {
      const weeks = weekList(lastClosedWeek(core2), n3);
      const [all, companies, jobs, subsidies] = await Promise.all([
        loadDeclarations(core2, prevWeek(weeks[0], 8)),
        companiesMap(),
        core2.jobs(),
        safeQuery(store, "SELECT job, amount, weeks, paid_weeks, status FROM orion_subsidies WHERE deleted = 0", [], log)
      ]);
      const labels = new Map([...(await businessJobs(companies)).values()].map((j) => [j.job, j.label]));
      const tJob = core2.cfg("Tax.treasury", "gouvernement");
      const tInfo = jobs.get(tJob);
      const hist = (await loadWeeksData(weeks[0], [tJob])).get(tJob) || /* @__PURE__ */ new Map();
      const ex = excluded();
      return globalStats(core2, {
        weeks,
        all: all.filter((d) => !ex[d.job]),
        companies,
        labels,
        subsidies: subsidies.map((s) => ({ ...s, amount: N(s.amount), paid_weeks: N(s.paid_weeks) })),
        treasury: { job: tJob, balance: tInfo ? tInfo.society_balance ?? null : null },
        treasuryHistory: weeks.map((w) => ({ week: w, balance: hist.has(w) ? hist.get(w).balance : null })),
        compliance: await complianceAll()
      });
    });
  }
  core2.rpc("analyzer.stats.company", { need: STATS, devices: PC_WEB9 }, async (ctx, p) => {
    const { job } = await jobParam(p.job);
    return statsCompany(job, windowParam(p.weeks, 12));
  });
  core2.rpc("analyzer.stats.global", { need: STATS, devices: PC_WEB9 }, async (ctx, p) => statsGlobal(windowParam(p.weeks, 12)));
  core2.rpc("analyzer.stats.csv", { need: STATS, devices: PC_WEB9, rate: 10 }, async (ctx, p) => {
    const n3 = windowParam(p.weeks, 12);
    if (p.scope === "company") {
      const { job, label } = await jobParam(p.job);
      const s = await statsCompany(job, n3);
      const csv2 = toCsv([
        { key: "week", label: "Semaine" },
        { key: "revenue", label: "CA" },
        { key: "charges", label: "Charges" },
        { key: "nondeductible", label: "Non déductibles" },
        { key: "before", label: "Bénéfice avant don" },
        { key: "donation", label: "Dons" },
        { key: "taxable", label: "Bénéfice imposable" },
        { key: "tax", label: "Impôt" },
        { key: "surcharge", label: "Majoration" },
        { key: "margin", label: "Marge" },
        { key: "chargesRatio", label: "Charges / CA" },
        { key: "effectiveRate", label: "Taux effectif" },
        { key: "employees", label: "Employés" },
        { key: "revenuePerEmployee", label: "CA / employé" },
        { key: "balance", label: "Solde société" },
        { key: "declaredOnTime", label: "Déclarée à temps", get: (r) => r.declared ? r.declaredOnTime ? "oui" : "non" : "non déclarée" },
        { key: "paidOnTime", label: "Payée à temps", get: (r) => r.declared ? r.paidOnTime ? "oui" : "non" : "" }
      ], s.weeks);
      await core2.audit(ctx, "stats_export", { target: label, details: `Statistiques ${n3} semaines (CSV)` });
      return { filename: `statistiques_${job}_${n3}sem.csv`, csv: csv2 };
    }
    const weeks = weekList(lastClosedWeek(core2), n3);
    const all = await loadDeclarations(core2, weeks[0]);
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    const comp = new Map((await complianceAll()).map((c) => [c.job, c]));
    const rows = [...jobs.values()].map((j) => {
      const l = all.filter((d) => d.job === j.job && !d.missing && d.week <= weeks[weeks.length - 1]);
      const t = (k) => l.reduce((s, d) => s + d[k], 0);
      const c = companies.get(j.job) || {};
      const cc = comp.get(j.job);
      return {
        job: j.job,
        label: j.label,
        sector: c.sector || "",
        statut: c.statut || "",
        declarations: l.length,
        revenue: t("revenue"),
        charges: t("charges"),
        before: t("before"),
        donation: t("donation"),
        tax: t("tax"),
        margin: round(ratio(t("before"), t("revenue"))),
        chargesRatio: round(ratio(t("charges"), t("revenue"))),
        effectiveRate: t("before") > 0 ? round(t("tax") / t("before")) : null,
        compliance: cc ? cc.score : null,
        grade: cc ? cc.grade : ""
      };
    });
    const csv = toCsv([
      { key: "job", label: "Métier" },
      { key: "label", label: "Entreprise" },
      { key: "sector", label: "Secteur" },
      { key: "statut", label: "Statut" },
      { key: "declarations", label: "Déclarations" },
      { key: "revenue", label: "CA" },
      { key: "charges", label: "Charges" },
      { key: "before", label: "Bénéfice avant don" },
      { key: "donation", label: "Dons" },
      { key: "tax", label: "Impôt" },
      { key: "margin", label: "Marge" },
      { key: "chargesRatio", label: "Charges / CA" },
      { key: "effectiveRate", label: "Taux effectif" },
      { key: "compliance", label: "Indice de conformité" },
      { key: "grade", label: "Note" }
    ], rows);
    await core2.audit(ctx, "stats_export", { target: "toutes les entreprises", details: `Statistiques globales ${n3} semaines (CSV)` });
    return { filename: `statistiques_globales_${n3}sem.csv`, csv };
  });
  core2.rpc("analyzer.business.dashboard", { need: "boss", devices: ALL2 }, async (ctx) => {
    const job = ctx.role.boss.job;
    const s = await statsCompany(job, 12, { withSector: false });
    return {
      job,
      label: s.label,
      statut: s.statut,
      sector: s.sector,
      weeks: s.weeks.map((w) => ({
        week: w.week,
        declared: w.declared,
        missing: w.missing || false,
        status: w.status || null,
        revenue: w.revenue ?? null,
        charges: w.charges ?? null,
        before: w.before ?? null,
        donation: w.donation ?? null,
        taxable: w.taxable ?? null,
        tax: w.tax ?? null,
        surcharge: w.surcharge ?? null,
        margin: w.margin ?? null,
        chargesRatio: w.chargesRatio ?? null,
        effectiveRate: w.effectiveRate ?? null,
        declaredOnTime: w.declaredOnTime ?? null,
        paidOnTime: w.paidOnTime ?? null
      })),
      totals: s.totals,
      averages: s.averages,
      evolution: s.evolution,
      punctuality: s.punctuality,
      employees: s.employees,
      revenuePerEmployee: s.revenuePerEmployee,
      balance: s.balance,
      compliance: s.compliance
    };
  });
  core2.rpc("analyzer.gov.dashboard", { need: "governor", devices: ALL2 }, async (ctx, p) => {
    const g = await statsGlobal(windowParam(p.weeks, 12));
    const summary = {
      totals: g.totals,
      treasury: g.treasury,
      unpaid: { total: g.unpaid.total },
      subsidies: g.subsidies,
      grades: g.grades,
      complianceAverage: g.complianceAverage,
      weeks: g.weeks.map((w) => ({ week: w.week, collected: w.collected, revenue: w.revenue }))
    };
    if (ctx.device === "tablet") return { summary: true, ...summary };
    return { summary: false, ...g };
  });
}

// core/modules/mcca/defaults.js
var VARIABLES = [
  ["gouvernement", "Nom du gouvernement (en-tête)"],
  ["service", "Service émetteur"],
  ["ville", "Ville"],
  ["date", "Date du jour"],
  ["heure", "Heure"],
  ["numero", "Numéro du document"],
  ["agent", "Nom de l'agent rédacteur"],
  ["grade", "Grade de l'agent"],
  ["entreprise", "Nom de l'entreprise"],
  ["dirigeant", "Dirigeant de l'entreprise"],
  ["statut", "Statut juridique"],
  ["adresse", "Adresse de l'entreprise"],
  ["avocat", "Avocat désigné"],
  ["secteur", "Secteur d'activité"],
  ["semaine", "Semaine fiscale (lundi)"],
  ["ca", "Chiffre d'affaires de la semaine"],
  ["charges", "Charges de la semaine"],
  ["benefice", "Bénéfice imposable"],
  ["impot", "Impôt de la semaine"],
  ["statut_impot", "État de l'impôt de la semaine"],
  ["personne", "Personne concernée"],
  ["motif", "Motif"],
  ["montant", "Montant"],
  ["echeance", "Échéance"],
  ["delai", "Délai (jours)"],
  ["reference", "Référence liée (PV, amende, dossier...)"],
  ["licence", "Numéro de licence"],
  ["enquete", "Numéro et titre de l'enquête"],
  ["dossier", "Numéro et titre du dossier citoyen"],
  ["resultat", "Résultat du contrôle"],
  ["constats", "Constats du contrôle"],
  ["date_reprise", "Date de nouvelle demande possible (licence)"],
  ["periode", "Période (rapport hebdomadaire)"],
  ["article:313.4", "Texte d'un article de la référence légale (remplacer 313.4)"]
];
var P = (s) => `<p>${s}</p>`;
var SALUT = P("Madame, Monsieur le dirigeant de <b>{{entreprise}}</b>,");
var FORMULE = P("Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.");
var IDENT3 = `<table><tbody><tr><th>Entreprise</th><td>{{entreprise}}</td><th>Dirigeant</th><td>{{dirigeant}}</td></tr>
<tr><th>Statut</th><td>{{statut}}</td><th>Avocat</th><td>{{avocat}}</td></tr></tbody></table>`;
var FIN = `<h3>Chiffres déclarés — semaine du {{semaine}}</h3>
<table><tbody><tr><th>Chiffre d'affaires</th><td>{{ca}}</td><th>Charges</th><td>{{charges}}</td></tr>
<tr><th>Bénéfice imposable</th><td>{{benefice}}</td><th>Impôt</th><td>{{impot}} ({{statut_impot}})</td></tr></tbody></table>`;
function controlReport(kind, extra = "") {
  return `<h2>Rapport de contrôle ${kind}</h2>
<p>Contrôle mené le {{date}} par {{agent}} ({{grade}}), Pôle Finance du M.C.C.A, au sein de l'entreprise <b>{{entreprise}}</b>.</p>
<h3>1. Identification</h3>${IDENT3}
${FIN}
<h3>2. Objet du contrôle</h3><p>[Objet, période contrôlée, documents demandés]</p>
${extra}
<h3>3. Constats</h3><ul><li>[Constat 1]</li><li>[Constat 2]</li></ul>
<h3>4. Conclusion</h3><p>Résultat : <b>{{resultat}}</b>. [Suites proposées : avertissement, mise en demeure, amende, transmission LSPD / DOJ]</p>`;
}
var TEMPLATES = {
  ctrl_compta: {
    label: "Rapport de contrôle comptable",
    category: "controle",
    prefix: "RAP",
    public: true,
    docKind: "notice",
    title: "Rapport de contrôle comptable — {{entreprise}}",
    body: controlReport("comptable", "<h3>Pièces examinées</h3><p>Livre de comptes, justificatifs de charges, relevés de la société.</p>")
  },
  ctrl_fiscal: {
    label: "Rapport de contrôle fiscal",
    category: "controle",
    prefix: "RAP",
    public: true,
    docKind: "notice",
    title: "Rapport de contrôle fiscal — {{entreprise}}",
    body: controlReport("fiscal", "<h3>Rapprochement</h3><p>Comparaison des déclarations hebdomadaires avec l'activité constatée.</p>")
  },
  ctrl_contrats: {
    label: "Rapport de contrôle des contrats de travail",
    category: "controle",
    prefix: "RAP",
    public: true,
    docKind: "notice",
    title: "Contrôle des contrats de travail — {{entreprise}}",
    body: controlReport("des contrats de travail", "<blockquote>{{article:313.1}}</blockquote><blockquote>{{article:313.4}}</blockquote>")
  },
  ctrl_hygiene: {
    label: "Rapport de contrôle d'hygiène et de sécurité",
    category: "controle",
    prefix: "RAP",
    public: true,
    docKind: "notice",
    title: "Contrôle d'hygiène et de sécurité — {{entreprise}}",
    body: `<h2>Rapport de contrôle d'hygiène et de sécurité</h2><p>En application du DÉCRET-2026-0003, contrôle réalisé le {{date}} par {{agent}} ({{grade}}).</p>
<h3>Établissement</h3>${IDENT3}<h3>Constats</h3><p>{{constats}}</p><h3>Suite donnée</h3><p>Résultat : <b>{{resultat}}</b>. [Correction demandée, délai, mesures d'urgence]</p>`
  },
  pv: {
    label: "Procès-verbal",
    category: "pv",
    prefix: "PVD",
    public: true,
    docKind: "notice",
    title: "Procès-verbal — {{entreprise}}",
    body: `<h2 style="text-align:center">Procès-verbal</h2><p>L'an deux mille vingt-six, le {{date}} à {{heure}}, nous, {{agent}}, {{grade}} au Pôle Finance du M.C.C.A, agissant dans le cadre de nos fonctions,</p>
<p>avons constaté ce qui suit au sein de l'entreprise <b>{{entreprise}}</b> (dirigeant : {{dirigeant}}) :</p><ul><li>[Fait constaté]</li></ul>
<p>Référence : {{reference}}. Les faits sont susceptibles de constituer un manquement / une infraction au titre de : [articles].</p>
<p>Dont acte, clos et signé le {{date}}.</p>`
  },
  enquete: {
    label: "Rapport d'enquête",
    category: "enquete",
    prefix: "RAP",
    public: false,
    docKind: "other",
    title: "Rapport d'enquête — {{enquete}}",
    body: `<h2>Rapport d'enquête</h2><p><b>Dossier :</b> {{enquete}}<br><b>Cible :</b> {{entreprise}}{{personne}}<br><b>Rédacteur :</b> {{agent}}, {{grade}}</p>
<h3>1. Origine de l'enquête</h3><p>[Signalement, anomalie de l'analyseur, contrôle...]</p>
<h3>2. Chronologie des faits</h3><ul><li>[Date — fait]</li></ul>
<h3>3. Éléments recueillis</h3><p>[Pièces, déclarations, mouvements bancaires consultés sous mandat]</p>
<h3>4. Analyse</h3><p>[Qualification des faits]</p><h3>5. Conclusions et suites proposées</h3><p>[Transmission au DOJ / redressement / classement]</p>`
  },
  audit: {
    label: "Rapport d'audit financier",
    category: "interne",
    prefix: "AUD",
    public: false,
    docKind: "other",
    title: "Audit financier — {{entreprise}}",
    body: `<h2>Rapport d'audit financier</h2><p>Entreprise : <b>{{entreprise}}</b> — période analysée jusqu'à la semaine du {{semaine}}.</p>${IDENT3}${FIN}
<h3>Indicateurs</h3><table><tbody><tr><th>Indicateur</th><th>Valeur</th><th>Commentaire</th></tr><tr><td>Marge (bénéfice ÷ CA)</td><td>[ ]</td><td>[ ]</td></tr>
<tr><td>Charges ÷ CA</td><td>[ ]</td><td>[ ]</td></tr><tr><td>Taux effectif d'imposition</td><td>[ ]</td><td>[ ]</td></tr></tbody></table>
<h3>Anomalies relevées</h3><ul><li>[Anomalie]</li></ul><h3>Recommandations</h3><p>[ ]</p>`
  },
  synthese: {
    label: "Note de synthèse",
    category: "interne",
    prefix: "NOT",
    public: false,
    docKind: "other",
    title: "Note de synthèse — [objet]",
    body: `<h2>Note de synthèse</h2><p><b>À l'attention de :</b> [destinataire]<br><b>Objet :</b> [objet]<br><b>Rédacteur :</b> {{agent}}, {{grade}} — {{date}}</p>
<h3>Contexte</h3><p>[ ]</p><h3>Points clés</h3><ul><li>[ ]</li></ul><h3>Proposition</h3><p>[ ]</p>`
  },
  reunion: {
    label: "Compte rendu de réunion",
    category: "interne",
    prefix: "CR",
    public: false,
    docKind: "other",
    title: "Compte rendu de réunion du {{date}}",
    body: `<h2>Compte rendu de réunion</h2><p><b>Date :</b> {{date}} à {{heure}}<br><b>Présents :</b> [ ]<br><b>Rédacteur :</b> {{agent}}</p>
<h3>Ordre du jour</h3><ol><li>[ ]</li></ol><h3>Décisions</h3><ul><li>[ ]</li></ul><h3>Actions</h3><table><tbody><tr><th>Action</th><th>Responsable</th><th>Échéance</th></tr><tr><td>[ ]</td><td>[ ]</td><td>[ ]</td></tr></tbody></table>`
  },
  avis_dossier: {
    label: "Avis sur dossier citoyen",
    category: "avis",
    prefix: "AV",
    public: true,
    docKind: "decision",
    title: "Avis — {{dossier}}",
    body: `<h2>Avis du Pôle Finance</h2><p><b>Dossier :</b> {{dossier}}<br><b>Demandeur :</b> {{personne}}</p>
<h3>Examen</h3><p>[Pièces examinées, conformité]</p><h3>Avis</h3><p><b>[Favorable / Défavorable / Réservé]</b> — [motivation]</p>`
  },
  subvention: {
    label: "Décision de subvention",
    category: "decision",
    prefix: "DEC",
    public: true,
    docKind: "decision",
    title: "Décision de subvention — {{entreprise}}",
    body: `${SALUT}<p>Après instruction de votre demande ({{reference}}), le Pôle Finance du M.C.C.A a rendu la décision suivante :</p>
<p><b>[Accord / Refus]</b> d'une subvention d'un montant de <b>{{montant}}</b> [versée en une fois / par semaine sur N semaines].</p>
<p>Motivation : {{motif}}</p><blockquote>{{article:151}}</blockquote>${FORMULE}`
  },
  mise_en_demeure: {
    label: "Mise en demeure",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "formal_notice",
    title: "Mise en demeure — {{entreprise}}",
    body: `${SALUT}<p>À la suite du contrôle mené par le Pôle Finance du M.C.C.A ({{reference}}), les manquements suivants ont été constatés : <b>{{motif}}</b>.</p>
<p>Vous êtes mis en demeure d'y remédier au plus tard le <b>{{echeance}}</b>. À défaut, une amende sera prononcée et le dossier pourra être transmis au DOJ.</p>${FORMULE}`
  },
  avertissement: {
    label: "Avertissement",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "notice",
    title: "Avertissement — {{entreprise}}",
    body: `${SALUT}<p>Lors de notre contrôle ({{reference}}), nous avons relevé : <b>{{motif}}</b>.</p><p>Le présent avertissement est inscrit à votre dossier. Toute récidive entraînera une sanction financière.</p>${FORMULE}`
  },
  amende: {
    label: "Notification d'amende",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "notice",
    title: "Notification d'amende — {{entreprise}}",
    body: `${SALUT}<p>Une amende de <b>{{montant}}</b> ({{reference}}) vous est notifiée pour le motif suivant : <b>{{motif}}</b>.</p>
<p>Elle est à régler avant le <b>{{echeance}}</b> depuis l'Espace entreprise (rubrique Conformité). Le montant est prélevé sur le compte de la société.</p>${FORMULE}`
  },
  rappel_impot: {
    label: "Rappel d'impôt",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "reminder",
    title: "Rappel d'impôt — {{entreprise}}",
    body: `${SALUT}<p>Sauf erreur de notre part, l'impôt de la semaine du <b>{{semaine}}</b> reste dû ({{impot}}, {{statut_impot}}).</p>
<p>Nous vous invitons à le régler sans délai depuis l'Espace entreprise. Une majoration de retard s'applique chaque jour.</p>${FORMULE}`
  },
  suspension_licence: {
    label: "Suspension de licence",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "decision",
    title: "Suspension de licence — {{entreprise}}",
    body: `${SALUT}<p>Votre licence de compétition <b>{{licence}}</b> est suspendue jusqu'au <b>{{echeance}}</b> pour le motif suivant : {{motif}}.</p>
<p>Aucune compétition ne peut être organisée pendant la suspension.</p><blockquote>{{article:435}}</blockquote>${FORMULE}`
  },
  retrait_licence: {
    label: "Retrait de licence",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "decision",
    title: "Retrait de licence — {{entreprise}}",
    body: `${SALUT}<p>Votre licence de compétition <b>{{licence}}</b> vous est retirée pour le motif suivant : {{motif}}.</p>
<p>Une nouvelle demande ne pourra être déposée qu'à compter du <b>{{date_reprise}}</b>.</p>${FORMULE}`
  },
  libre: {
    label: "Courrier libre",
    category: "courrier",
    prefix: "CRR",
    public: true,
    docKind: "letter",
    title: "Courrier — {{entreprise}}",
    body: `${SALUT}<p>[Votre texte]</p>${FORMULE}`
  },
  hebdo: {
    label: "Rapport hebdomadaire du pôle finance",
    category: "interne",
    prefix: "HEB",
    public: false,
    docKind: "other",
    title: "Rapport hebdomadaire — semaine du {{semaine}}",
    body: `<h2>Rapport hebdomadaire du Pôle Finance</h2><p>Période : {{periode}} — rédigé par {{agent}}, {{grade}}.</p>
<h3>Activité</h3><table><tbody><tr><th>Contrôles</th><th>Mises en demeure</th><th>Amendes validées</th><th>Amendes encaissées</th></tr><tr><td>[ ]</td><td>[ ]</td><td>[ ]</td><td>[ ]</td></tr></tbody></table>
<h3>Faits marquants</h3><ul><li>[ ]</li></ul><h3>Points d'attention</h3><ul><li>[ ]</li></ul><h3>Objectifs de la semaine suivante</h3><ul><li>[ ]</li></ul>`
  }
};
var CATEGORIES = {
  controle: "Rapports de contrôle",
  pv: "Procès-verbaux",
  enquete: "Enquêtes",
  interne: "Documents internes",
  avis: "Avis",
  decision: "Décisions",
  courrier: "Courriers officiels"
};
var DEFAULTS2 = {
  header: { gov: "GOUVERNEMENT DE SAN ANDREAS", service: "Pôle Finance · M.C.C.A.", city: "Los Santos", motto: "Department of the Treasury" },
  requireReview: true,
  // un 2ᵉ agent relit avant signature
  statuts: ["Auto-entrepreneur", "Micro-entreprise", "Entreprise", "Association"],
  statusLimits: { auto: 1e4, micro: 45e3 },
  ctrlTypes: ["Contrôle comptable", "Contrôle fiscal (impôts)", "Contrôle des contrats de travail", "Contrôle licence de compétition", "Contrôle général"],
  results: ["Conforme", "Avertissement", "Non conforme"],
  checks: [
    { id: "compta", label: "Comptabilité transmise et complète" },
    { id: "recettes", label: "Recettes cohérentes avec l'activité" },
    { id: "charges", label: "Charges justifiées" },
    { id: "impots", label: "Impôts de la période réglés" },
    { id: "statut", label: "Statut juridique conforme au CA (art. 131-133)" },
    { id: "contrats", label: "Contrats de travail signés et archivés (art. 313)" },
    { id: "avocat", label: "Avocat ou cabinet désigné (art. 216)" },
    { id: "licence", label: "Licence de compétition valide si compétitions (art. 435)" },
    { id: "jeux", label: "Loteries / jeux d'argent déclarés (art. 434)" }
  ],
  manquements: [
    { article: "313.4", label: "Contrats faux, hors délai (72 h) ou non archivés", sanction: "Avertissement + 35 000 $", amount: 35e3 },
    { article: "223", label: "Revente du fonds de commerce avant 3 semaines", sanction: "80 000 $", amount: 8e4 },
    { article: "113", label: "Entreprise non déclarée sous 48 h après reprise", sanction: "", amount: 0 },
    { article: "216", label: "Aucun avocat / cabinet désigné", sanction: "", amount: 0 },
    { article: "434", label: "Loterie / jeu d'argent non déclaré au M.C.C.A.", sanction: "", amount: 0 },
    { article: "435", label: "Compétition organisée sans licence", sanction: "", amount: 0 }
  ],
  offences: [
    { label: "Refus de transmission de comptabilité / liste employés au Bureau du Gouverneur", class: "Délit majeur", min: 1300, max: 5200, extra: "Excuses sur réseaux sociaux" },
    { label: "Employé non contractualisé", class: "Mineure", min: 625, max: 2500, extra: "Excuses sur réseaux sociaux" },
    { label: "Licenciement abusif", class: "Délit majeur", min: 1375, max: 5500, extra: "50 % de l'amende à la victime si présente" },
    { label: "Entrave au bon fonctionnement d'une entreprise", class: "Délit", min: 550, max: 2200, extra: "90 min tenue de la honte" },
    { label: "Arnaque d'une valeur de moins de 5 000 $", class: "Délit", min: 500, max: 2e3, extra: "Rembourse la victime" },
    { label: "Arnaque d'une valeur de plus de 5 000 $", class: "Délit majeur", min: 1e3, max: 4e3, extra: "Rembourse la victime, 2 TIG" },
    { label: "Blanchiment d'argent (moins de 20 000 $)", class: "Crime", min: 1750, max: 7e3, extra: "Saisie de la totalité de l'argent blanchi" },
    { label: "Blanchiment d'argent (20 000 à 40 000 $)", class: "Crime majeur", min: 2500, max: 1e4, extra: "Saisie de la totalité de l'argent blanchi" },
    { label: "Blanchiment d'argent (plus de 40 000 $)", class: "Crime majeur", min: 3750, max: 15e3, extra: "Saisie de la totalité de l'argent blanchi" },
    { label: "Émission de faux chèques / utilisation de fausse carte", class: "Délit", min: 200, max: 800, extra: "" },
    { label: "Possession de plus de 10 000 $ en liquide", class: "Délit", min: 1250, max: 5e3, extra: "Saisie du surplus" },
    { label: "Corruption", class: "Crime", min: 1200, max: 4800, extra: "Interrogatoire obligatoire" },
    { label: "Tentative de corruption", class: "Crime", min: 1e3, max: 4e3, extra: "Interrogatoire obligatoire" },
    { label: "Destruction / dissimulation de preuve", class: "Crime", min: 1050, max: 4200, extra: "Bracelet électronique" },
    { label: "Entrave ou obstruction à la justice", class: "Crime", min: 1100, max: 4400, extra: "Bracelet électronique" },
    { label: "Usurpation d'identité / de fonction", class: "Crime", min: 800, max: 3200, extra: "3 TIG" }
  ],
  // Redressement : % de l'impôt éludé ; récidive = taux doublé ; obstruction = + 100 % de l'impôt éludé
  fraud: [
    { label: "Erreur", rate: 10, description: "Erreur de bonne foi, corrigée dès la demande" },
    { label: "Abus", rate: 75, description: "Dépense non déductible déclarée comme déductible" },
    { label: "Fraude", rate: 150, description: "Dissimulation volontaire : faux justificatif, employé fictif, fausse déclaration" },
    { label: "Fraude grave", rate: 300, description: "Fraude organisée ou répétée, prête-nom, retour d'argent aux dirigeants" }
  ],
  hygiene: {
    decree: "DÉCRET-2026-0003",
    conflict: "J'atteste n'avoir, ni moi ni un proche, aucun intérêt personnel dans cet établissement.",
    activities: [
      "Restaurant ou cuisine (art. 3)",
      "Garage ou atelier (art. 4)",
      "Hôtel ou espace privatif (art. 5)",
      "Bar ou piscine (art. 6)",
      "Hôpital, SAMS (art. 7)",
      "Locaux du LSPD (art. 8)",
      "Entreprise immobilière (art. 9)",
      "Bureaux et espaces de travail (art. 10)"
    ],
    suites: [
      "Aucun manquement",
      "Avertissement",
      "Demande de correction immédiate",
      "Mise en demeure, correction sous sept jours",
      "Mesure d'urgence : retrait, mise hors service ou fermeture provisoire"
    ],
    noticeSuite: 4,
    // n° (1 = premier) de la suite qui ouvre automatiquement une mise en demeure
    sanctions: [
      { label: "Absence de consigne ou de protection", amount: 1e3 },
      { label: "Matériel dangereux maintenu en service", amount: 2e3 },
      { label: "Manquement à l'hygiène sans danger immédiat", amount: 1e3 },
      { label: "Entrave à un contrôle", amount: 2e3 },
      { label: "Espace contaminé ou danger sanitaire immédiat", amount: 2500 },
      { label: "Manquement grave à la sécurité d'un garage", amount: 2500 },
      { label: "Danger ou blessure par négligence de l'employeur", amount: 3500 },
      { label: "Mise en demeure non respectée", amount: 3e3 }
    ]
  },
  failedNoticeFine: 3e3,
  // amende proposée quand une mise en demeure n'est pas respectée
  noticeDays: 7,
  // délai par défaut d'une mise en demeure (jours)
  fineDays: 3,
  // délai de paiement d'une amende validée (jours)
  licence: { days: 21, suspendMax: 10, reapplyDays: 14, sheetHours: 24, warnDays: 3 },
  budget: {
    days: 14,
    lines: [
      { label: "Salaire du gouvernement", kind: "Dépense" },
      { label: "Subvention LSPD", kind: "Dépense" },
      { label: "Subvention DOJ", kind: "Dépense" },
      { label: "Subvention des entreprises", kind: "Dépense" },
      { label: "Frais repas", kind: "Dépense" },
      { label: "Frais véhicules", kind: "Dépense" },
      { label: "Frais d'équipement", kind: "Dépense" },
      { label: "Loyer du gouvernement", kind: "Dépense" },
      { label: "Impôts encaissés", kind: "Recette" }
    ],
    misc: ["Taxe Véhicule", "Taxe Immobilière", "Taxe vestimentaire", "Taxe sur le carburant"]
  },
  legal: [
    { article: "45", text: "Le Gouvernement peut imposer la gestion et l'accès aux données comptables de l'entreprise." },
    { article: "113", text: "Toute entreprise se déclare au Gouvernement dans les 48 h après sa reprise." },
    { article: "131", text: "Auto-entrepreneur : personne seule, CA hebdomadaire inférieur à 10 000 $." },
    { article: "132", text: "Micro-entreprise : CA hebdomadaire inférieur ou égal à 45 000 $. Pas de retour en micro une fois passée Entreprise (132.1)." },
    { article: "133", text: "Entreprise : au moins 2 salariés et/ou CA hebdomadaire supérieur à 45 000 $." },
    { article: "151", text: "Subvention d'État : sans remboursement, sur nécessité économique ou mission d'intérêt public." },
    { article: "152-153", text: "Prêt d'État : remboursé avec intérêts, encadré par un contrat négocié." },
    { article: "214", text: "Départ du patronat en cours de semaine fiscale : le Gouvernement peut contacter les salariés." },
    { article: "215", text: "PDG recherché ou ayant commis un crime : saisie possible de la société (Procureur général)." },
    { article: "216", text: "Toute entreprise privée doit être représentée par un avocat ou un cabinet." },
    { article: "222-223", text: "Vente du fonds : documents d'activité obligatoires ; conservation 3 semaines minimum, sinon 80 000 $." },
    { article: "313.1", text: "Contrat remis au salarié sous 72 h et signé par les deux parties." },
    { article: "313.4", text: "Contrat faux, hors délai ou non archivé : avertissement + 35 000 $ d'amende." },
    { article: "411", text: "Association à but non lucratif : aucune taxe prélevée." },
    { article: "431-433", text: "Loterie = tirage payant avec gain ; jeu d'argent = jeu de hasard avec gains/pertes ; compétition = organisation divertissante payante avec récompense." },
    { article: "434", text: "Toute loterie ou jeu d'argent est déclaré au Bureau du M.C.C.A." },
    { article: "435", text: "Toute compétition nécessite une licence délivrée par le M.C.C.A." },
    { article: "C.P.P. 105", text: "Récidive dans les 14 jours : amende au maximum." },
    { article: "C.P.P. 106-107", text: "Circonstances aggravantes : moitié haute de la fourchette ; atténuantes (aveu, coopération, casier vierge) : moitié basse." }
  ],
  templates: TEMPLATES
};
var isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
function merge2(base, over) {
  if (!isObj(over)) return over === void 0 || over === null ? base : over;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = isObj(base && base[k]) ? merge2(base[k], v) : v === void 0 || v === null ? base[k] : v;
  return out;
}

// core/modules/mcca/lib.js
var PC_WEB10 = ["pc", "web"];
var ALL3 = ["pc", "tablet", "web"];
function createLib(core2) {
  const { store } = core2;
  let cache = { src: null, cfg: DEFAULTS2 };
  const lib = {
    fold,
    /** Config.Mcca effective (valeurs par défaut + config Lua). */
    cfg() {
      const src = core2.cfg("Mcca", null);
      if (cache.src !== src) cache = { src, cfg: src ? merge2(DEFAULTS2, src) : DEFAULTS2 };
      return cache.cfg;
    },
    header() {
      const b = core2.cfg("Branding", {});
      const h = lib.cfg().header || {};
      return { gov: h.gov || b.gov || "GOUVERNEMENT", service: h.service || "Pôle Finance · M.C.C.A.", city: h.city || b.city || "Los Santos", motto: h.motto || b.department || "" };
    },
    grade(role) {
      if (!role) return "";
      if (role.governor) return /vice/i.test(role.gradeLabel || role.gradeName || "") ? "Vice-Gouverneur" : "Gouverneur";
      return role.service && role.service.gradeLabel || role.gradeLabel || "";
    },
    isManager(role) {
      return !!(role && (role.governor || role.mcca && role.perms && role.perms.manage));
    },
    /** SQL tolérant : renvoie [] si la table d'un autre domaine n'existe pas (encore). */
    async safeQuery(sql, params = []) {
      try {
        return await store.query(sql, params);
      } catch (e) {
        if (/ER_NO_SUCH_TABLE|doesn't exist|ER_BAD_FIELD_ERROR|Unknown column/i.test(String(e && (e.code || "") + " " + (e.message || e)))) return [];
        throw e;
      }
    },
    async safeOne(sql, params = []) {
      return (await lib.safeQuery(sql, params))[0] || null;
    },
    /** Fiche entreprise (métier ESX + registre si présent). null si le métier n'existe pas. */
    async company(job) {
      if (!job) return null;
      const jobs = await core2.jobs();
      const j = jobs.get(job);
      const reg = await lib.safeOne("SELECT * FROM orion_companies WHERE job = ? AND deleted = 0", [job]);
      if (!j && !reg) return null;
      return {
        job,
        label: reg && reg.label || j && j.label || job,
        statut: reg && reg.statut || "",
        sector: reg && reg.sector || "",
        lawyer: reg && reg.lawyer || "",
        address: reg && reg.address || "",
        status: reg && reg.status || "active",
        balance: j ? j.society_balance ?? null : null,
        employees: j ? j.employees || 0 : 0
      };
    },
    /** Valide un métier passé par le client et renvoie la fiche (refus lisible sinon). */
    async business(jobParam) {
      const job = str(jobParam, 60, { required: true, label: "Entreprise" });
      const c = await lib.company(job);
      if (!c) core2.fail("Entreprise introuvable.");
      return c;
    },
    /** Patrons / co-patrons d'un métier. */
    async bosses(job) {
      const out = [];
      for (const e of await core2.game.listEmployees(job)) {
        const r = await core2.roleOf(e.identifier);
        if (r && r.boss && r.boss.job === job) out.push({ identifier: e.identifier, name: r.name, grade: e.grade });
      }
      return out.sort((a, b) => b.grade - a.grade);
    },
    async leader(job) {
      const b = await lib.bosses(job);
      return b[0] ? b[0].name : "";
    },
    async notifyBosses(job, title, body, link = "app:business.compliance") {
      for (const b of await lib.bosses(job)) await core2.notify(b.identifier, title, body, { link, sms: true });
    },
    async personName(identifier) {
      if (!identifier) return "";
      const c = await core2.game.getCharacter(identifier);
      return c ? `${c.firstname || ""} ${c.lastname || ""}`.trim() || identifier : identifier;
    },
    /** Agents M.C.C.A connus (métier du gouvernement + rôle mcca) avec leur identifiant de connexion. */
    async agents() {
      const job = core2.cfg("Gov.job", "gouvernement");
      const out = [];
      for (const e of await core2.game.listEmployees(job)) {
        const r = await core2.roleOf(e.identifier);
        if (!r || !(r.mcca || r.governor)) continue;
        const acc = core2.ensureAccount ? await core2.ensureAccount(r) : await store.findOne("orion_accounts", { identifier: e.identifier });
        out.push({ identifier: r.identifier, name: r.name, grade: lib.grade(r), handle: acc ? acc.handle : null });
      }
      return out.sort((a, b) => a.name.localeCompare(b.name));
    },
    async isAgent(identifier) {
      const r = await core2.roleOf(identifier);
      return r && (r.mcca || r.governor) ? r : null;
    }
  };
  return lib;
}
function dayStart(t) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
var fmtD = (t) => t ? new Date(Number(t)).toLocaleDateString("fr-FR") : "—";
var fmtMoney = (n3) => `${new Intl.NumberFormat("fr-FR").format(Math.round(Number(n3) || 0))} $`;
function parseWhen(v) {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?$/.exec(String(v || "").trim());
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 12, m[5] ? +m[5] : 0).getTime();
}

// core/modules/mcca/enforcement.js
function registerEnforcement(core2, lib) {
  const { store } = core2;
  const DAY2 = core2.DAY;
  const M = () => lib.cfg();
  const who = (ctx) => ({ id: ctx.identifier, name: ctx.role.name });
  const noticeView = (n3, now = core2.now()) => n3 && { ...n3, overdue: n3.state === "open" && Number(n3.due_at) < now };
  const sanctionView = (s, now = core2.now()) => s && { ...s, amount: Number(s.amount), late: s.status === "validated" && !!s.due_at && Number(s.due_at) < now };
  function licenceView(l, now = core2.now()) {
    if (!l) return l;
    let state = l.state;
    if (state === "suspended" && l.suspended_until && Number(l.suspended_until) < now) state = "active";
    if (state === "active" && Number(l.ends_at) < now) state = "expired";
    const label = { active: "Valide", suspended: "Suspendue", withdrawn: "Retirée", expired: "Expirée" }[state] || state;
    return { ...l, state, label, expiresSoon: state === "active" && Number(l.ends_at) - now < (M().licence.warnDays || 3) * DAY2 };
  }
  lib.views = { noticeView, sanctionView, licenceView };
  async function newSanction(ctx, { job, label, motif, amount, controlId = null, noticeId = null }) {
    const s = await store.insert("orion_sanctions", {
      number: await store.nextNumber("AM"),
      job,
      job_label: label,
      motif: String(motif).slice(0, 600),
      amount,
      status: "proposed",
      control_id: controlId,
      notice_id: noticeId,
      created_by: ctx.identifier,
      created_name: ctx.role.name
    });
    await core2.audit(ctx, "mcca_sanction", { target: label, details: `Amende ${s.number} de ${fmtMoney(amount)} proposée : ${motif}`, refType: "sanction", refId: s.id });
    return s;
  }
  async function newNotice(ctx, { job, label, motif, days, controlId = null }) {
    const n3 = await store.insert("orion_notices", {
      number: await store.nextNumber("MED"),
      job,
      job_label: label,
      motif: String(motif).slice(0, 600),
      state: "open",
      due_at: core2.now() + days * DAY2,
      control_id: controlId,
      created_by: ctx.identifier,
      created_name: ctx.role.name
    });
    await core2.audit(ctx, "mcca_notice", { target: label, details: `${n3.number} : ${motif} (sous ${days} jours)`, refType: "notice", refId: n3.id });
    await lib.notifyBosses(job, "Mise en demeure du M.C.C.A", `${n3.number} : correction exigée avant le ${fmtD(n3.due_at)}. Motif : ${motif}`);
    return n3;
  }
  lib.newSanction = newSanction;
  core2.rpc("mcca.controls.ref", { need: "mcca", devices: PC_WEB10 }, async () => {
    const m = M();
    return {
      ctrlTypes: m.ctrlTypes,
      results: m.results,
      checks: m.checks,
      manquements: m.manquements,
      offences: m.offences,
      fraud: m.fraud,
      hygiene: m.hygiene,
      noticeDays: m.noticeDays,
      fineDays: m.fineDays,
      failedNoticeFine: m.failedNoticeFine,
      licence: m.licence
    };
  });
  core2.rpc("mcca.controls.list", { need: "mcca.view", devices: PC_WEB10 }, async (ctx, p) => {
    const where = {};
    if (p.kind) where.kind = oneOf(p.kind, ["fin", "hyg"], "Type");
    if (p.job) where.job = str(p.job, 60);
    if (p.investigationId) where.investigation_id = id(p.investigationId);
    const rows = await store.find("orion_controls", where, { order: "at DESC", limit: 300 });
    return rows.map(({ data, ...r }) => r);
  });
  core2.rpc("mcca.controls.get", { need: "mcca.view", devices: PC_WEB10 }, async (ctx, p) => {
    const c = await store.get("orion_controls", id(p.id));
    if (!c) core2.fail("Contrôle introuvable.");
    const now = core2.now();
    const notices = (await store.find("orion_notices", { control_id: c.id })).map((n3) => noticeView(n3, now));
    const sanctions = (await store.find("orion_sanctions", { control_id: c.id })).map((s) => sanctionView(s, now));
    await core2.audit(ctx, "mcca_control_view", { target: c.job_label, details: c.number, refType: "control", refId: c.id });
    return { ...c, notices, sanctions };
  });
  core2.rpc("mcca.controls.save", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const m = M();
    const b = await lib.business(p.job);
    const kind = p.kind === "hyg" ? "hyg" : "fin";
    const result = oneOf(str(p.result, 20), m.results, "Résultat du contrôle");
    const ctrlType = kind === "hyg" ? "Hygiène et sécurité" : oneOf(str(p.ctrlType, 80), m.ctrlTypes, "Type de contrôle");
    const data = { notes: str(p.notes, 3e3, { multiline: true }) };
    if (kind === "fin") {
      data.checks = {};
      const ch = p.checks && typeof p.checks === "object" ? p.checks : {};
      for (const c2 of m.checks) data.checks[c2.id] = ["ok", "ko", "na"].includes(ch[c2.id]) ? ch[c2.id] : "na";
      data.manquements = arr(p.manquements, 30).map((x) => String(x)).filter((a) => m.manquements.some((r) => r.article === a));
      const lvl = p.fraudLevel === "" || p.fraudLevel === void 0 || p.fraudLevel === null ? null : int(p.fraudLevel, { min: 0, max: m.fraud.length - 1, label: "Niveau de fraude" });
      if (lvl !== null) {
        const evaded = money(p.evaded ?? 0);
        const recid = bool(p.recid), obstruction = bool(p.obstruction);
        const rate = m.fraud[lvl].rate * (recid ? 2 : 1);
        data.fraud = { level: lvl, label: m.fraud[lvl].label, evaded, rate, recid, obstruction, fine: Math.floor(evaded * rate / 100) + (obstruction ? evaded : 0) };
      }
      data.offences = arr(p.offences, 30).map((x) => Number(x)).filter((i) => Number.isInteger(i) && m.offences[i]);
    } else {
      const h = m.hygiene;
      if (!bool(p.conflict)) core2.fail("Attestation d'absence de conflit d'intérêts obligatoire.");
      data.conflict = true;
      data.activite = p.activite ? oneOf(str(p.activite, 120), h.activities, "Activité") : "";
      data.lieu = str(p.lieu, 150);
      data.recuPar = str(p.recuPar, 120);
      data.constats = str(p.constats, 3e3, { multiline: true });
      data.preuves = str(p.preuves, 1e3, { multiline: true });
      data.observations = str(p.observations, 2e3, { multiline: true });
      data.danger = bool(p.danger);
      data.suite = int(p.suite ?? 1, { min: 1, max: h.suites.length, label: "Suite donnée" });
      data.urgence = str(p.urgence, 400);
      data.motif = str(p.motif, 600);
      data.hygSanctions = arr(p.hygSanctions, 20).map(Number).filter((i) => Number.isInteger(i) && h.sanctions[i]);
    }
    const nextDays = p.nextDays ? int(p.nextDays, { min: 0, max: 90, label: "Contre-visite" }) : 0;
    const fines = arr(p.fines, 12).map((f) => ({ amount: money(f && f.amount), motif: str(f && f.motif, 600) })).filter((f) => f.amount > 0 && f.motif.length >= 3);
    if (kind === "fin" && data.fraud && data.fraud.fine > 0 && bool(p.fraudFine)) fines.push({ amount: data.fraud.fine, motif: `Redressement — ${data.fraud.label} (${data.fraud.rate} % de ${fmtMoney(data.fraud.evaded)})` });
    const total = fines.reduce((a, f) => a + f.amount, 0);
    const invId = p.investigationId ? id(p.investigationId) : null;
    const c = await store.insert("orion_controls", {
      number: await store.nextNumber("PV"),
      job: b.job,
      job_label: b.label,
      kind,
      ctrl_type: ctrlType,
      result,
      transmitted: bool(p.transmitted),
      at: core2.now(),
      agent_identifier: ctx.identifier,
      agent_name: ctx.role.name,
      amount: total,
      data,
      next_at: nextDays ? core2.now() + nextDays * DAY2 : null,
      investigation_id: invId
    });
    await core2.audit(ctx, "mcca_control", { target: b.label, details: `${c.number} (${ctrlType}) : ${result}${total ? `, ${fmtMoney(total)} d'amendes proposées` : ""}${c.transmitted ? ", transmis LSPD / DOJ" : ""}`, refType: "control", refId: c.id });
    let notice = null;
    const wantsNotice = bool(p.notice) || kind === "hyg" && data.suite === M().hygiene.noticeSuite;
    if (wantsNotice) {
      let motif = str(p.noticeMotif, 600);
      if (motif.length < 3) motif = kind === "hyg" ? data.motif || "Manquements d'hygiène et de sécurité" : `Manquements relevés au contrôle ${c.number}`;
      const days = p.noticeDays ? int(p.noticeDays, { min: 1, max: 30, label: "Délai" }) : m.noticeDays;
      notice = await newNotice(ctx, { job: b.job, label: b.label, motif, days, controlId: c.id });
    }
    const sanctions = [];
    for (const f of fines) sanctions.push(await newSanction(ctx, { job: b.job, label: b.label, motif: f.motif, amount: f.amount, controlId: c.id }));
    if (c.next_at) {
      await store.insert("orion_calendar_events", {
        title: `Contre-visite ${b.label} (${c.number})`,
        kind: "control",
        starts_at: c.next_at,
        job: b.job,
        job_label: b.label,
        ref_type: "control",
        ref_id: c.id,
        visibility: "service",
        owner_identifier: ctx.identifier,
        owner_name: ctx.role.name,
        attendees: []
      });
    }
    if (invId) {
      await store.insert("orion_investigation_items", {
        investigation_id: invId,
        kind: "link",
        title: `Contrôle ${c.number} — ${result}`,
        ref_type: "control",
        ref_id: c.id,
        at: c.at,
        author_identifier: ctx.identifier,
        author_name: ctx.role.name
      });
    }
    return { ...c, notice, sanctions };
  });
  core2.rpc("mcca.controls.transmit", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const c = await store.get("orion_controls", id(p.id));
    if (!c) core2.fail("Contrôle introuvable.");
    const up = await store.update("orion_controls", c.id, { transmitted: true });
    await core2.audit(ctx, "mcca_control_transmit", { target: c.job_label, details: `${c.number} transmis au LSPD / DOJ${p.note ? " : " + str(p.note, 300) : ""}`, refType: "control", refId: c.id });
    return up;
  });
  core2.rpc("mcca.controls.delete", { need: "mcca.taxWaive", devices: PC_WEB10 }, async (ctx, p) => {
    const c = await store.get("orion_controls", id(p.id));
    if (!c) core2.fail("Contrôle introuvable.");
    const paid = await store.find("orion_sanctions", { control_id: c.id, status: ["paid", "paying"] });
    if (paid.length) core2.fail("Une amende de ce contrôle a déjà été payée : suppression impossible.");
    for (const s of await store.find("orion_sanctions", { control_id: c.id, status: ["proposed", "validated"] })) {
      await store.update("orion_sanctions", s.id, { status: "cancelled", decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core2.now(), note: "Contrôle supprimé" });
    }
    for (const n3 of await store.find("orion_notices", { control_id: c.id })) await store.remove("orion_notices", n3.id);
    await store.remove("orion_controls", c.id);
    await core2.audit(ctx, "mcca_control_delete", { target: c.job_label, details: `${c.number} supprimé`, refType: "control", refId: c.id });
    return { ok: true };
  });
  core2.rpc("mcca.notices.list", { need: "mcca.view", devices: PC_WEB10 }, async (ctx, p) => {
    const where = {};
    if (p.state) where.state = oneOf(p.state, ["open", "done", "failed"], "État");
    if (p.job) where.job = str(p.job, 60);
    const now = core2.now();
    return (await store.find("orion_notices", where, { order: p.state === "open" ? "due_at ASC" : "created_at DESC", limit: 300 })).map((n3) => noticeView(n3, now));
  });
  core2.rpc("mcca.notices.create", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const b = await lib.business(p.job);
    const motif = str(p.motif, 600, { required: true, label: "Motif" });
    if (motif.length < 5) core2.fail("Motif obligatoire (5 caractères minimum).");
    const days = p.days ? int(p.days, { min: 1, max: 30, label: "Délai" }) : M().noticeDays;
    return noticeView(await newNotice(ctx, { job: b.job, label: b.label, motif, days, controlId: p.controlId ? id(p.controlId) : null }));
  });
  core2.rpc("mcca.notices.close", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const n3 = await store.get("orion_notices", id(p.id));
    if (!n3 || n3.state !== "open") core2.fail("Mise en demeure introuvable ou déjà clôturée.");
    const state = oneOf(p.state, ["done", "failed"], "Issue");
    const note = str(p.note, 600);
    const up = await store.update("orion_notices", n3.id, { state, closed_by: ctx.identifier, closed_name: ctx.role.name, closed_at: core2.now(), close_note: note || null }, { state: "open" });
    if (!up) core2.fail("Mise en demeure déjà clôturée.");
    await core2.audit(ctx, "mcca_notice_close", { target: n3.job_label, details: `${n3.number} : ${state === "done" ? "corrections constatées" : "non respectée"}`, refType: "notice", refId: n3.id });
    let sanction = null;
    if (state === "failed") {
      const amount = p.amount === void 0 || p.amount === null || p.amount === "" ? Number(M().failedNoticeFine) || 0 : money(p.amount);
      if (amount > 0) {
        sanction = await newSanction(ctx, { job: n3.job, label: n3.job_label, motif: `Mise en demeure ${n3.number} non respectée`, amount, controlId: n3.control_id, noticeId: n3.id });
        await store.update("orion_notices", n3.id, { sanction_id: sanction.id });
      }
    } else {
      await lib.notifyBosses(n3.job, "Mise en demeure levée", `${n3.number} : les corrections ont été constatées par le M.C.C.A.`);
    }
    return { notice: noticeView(await store.get("orion_notices", n3.id)), sanction: sanction && sanctionView(sanction) };
  });
  core2.rpc("mcca.sanctions.list", { need: "mcca.view", devices: PC_WEB10 }, async (ctx, p) => {
    const where = {};
    if (p.status && p.status !== "all") where.status = oneOf(p.status, ["proposed", "validated", "paying", "paid", "cancelled"], "Statut");
    if (p.job) where.job = str(p.job, 60);
    const now = core2.now();
    let rows = (await store.find("orion_sanctions", where, { order: "created_at DESC", limit: 300 })).map((s) => sanctionView(s, now));
    if (p.late) rows = rows.filter((s) => s.late);
    return rows;
  });
  core2.rpc("mcca.sanctions.create", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const b = await lib.business(p.job);
    const amount = money(p.amount);
    if (amount <= 0) core2.fail("Montant invalide.");
    const motif = str(p.motif, 600, { required: true, label: "Motif" });
    if (motif.length < 5) core2.fail("Motif obligatoire (5 caractères minimum).");
    return sanctionView(await newSanction(ctx, { job: b.job, label: b.label, motif, amount, controlId: p.controlId ? id(p.controlId) : null }));
  });
  core2.rpc("mcca.sanctions.decide", { need: "mcca.taxWaive", devices: PC_WEB10 }, async (ctx, p) => {
    const s = await store.get("orion_sanctions", id(p.id));
    if (!s || !["proposed", "validated"].includes(s.status)) core2.fail("Amende introuvable ou déjà réglée.");
    const note = str(p.note, 600);
    const action = oneOf(p.action, ["validate", "cancel"], "Action");
    if (action === "cancel") {
      if (note.length < 5) core2.fail("Motif d'annulation obligatoire.");
      const up2 = await store.update("orion_sanctions", s.id, { status: "cancelled", decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core2.now(), note }, { status: s.status });
      if (!up2) core2.fail("Amende modifiée entre-temps, rechargez.");
      await core2.audit(ctx, "mcca_sanction_decide", { target: s.job_label, details: `${s.number} annulée : ${note}`, refType: "sanction", refId: s.id });
      return sanctionView(up2);
    }
    if (s.status !== "proposed") core2.fail("Amende déjà validée.");
    const amount = p.amount === void 0 || p.amount === null || p.amount === "" ? Number(s.amount) : money(p.amount);
    if (amount <= 0) core2.fail("Montant invalide.");
    const due = core2.now() + (Number(M().fineDays) || 3) * DAY2;
    const up = await store.update("orion_sanctions", s.id, { status: "validated", amount, due_at: due, decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core2.now(), note: note || null }, { status: "proposed" });
    if (!up) core2.fail("Amende modifiée entre-temps, rechargez.");
    await core2.audit(ctx, "mcca_sanction_decide", { target: s.job_label, details: `${s.number} validée : ${fmtMoney(amount)}${amount !== Number(s.amount) ? ` (au lieu de ${fmtMoney(s.amount)})` : ""}`, refType: "sanction", refId: s.id });
    await lib.notifyBosses(s.job, "Amende à régler", `${s.number} : ${fmtMoney(amount)} à régler avant le ${fmtD(due)} (Espace entreprise › Conformité).`);
    return sanctionView(up);
  });
  core2.rpc("mcca.sanctions.markPaid", { need: "mcca.taxWaive", devices: PC_WEB10 }, async (ctx, p) => {
    const s = await store.get("orion_sanctions", id(p.id));
    if (!s || s.status !== "validated") core2.fail("Amende introuvable ou non validée.");
    const up = await store.update("orion_sanctions", s.id, { status: "paid", paid_name: ctx.role.name, paid_at: core2.now(), paid_how: "guichet" }, { status: "validated" });
    if (!up) core2.fail("Amende modifiée entre-temps, rechargez.");
    await core2.audit(ctx, "mcca_sanction_paid", { target: s.job_label, details: `${s.number} : ${fmtMoney(s.amount)} réglés au guichet`, refType: "sanction", refId: s.id });
    return sanctionView(up);
  });
  async function paySanction(ctx, sanctionId, job) {
    const s = await store.get("orion_sanctions", sanctionId);
    if (!s || s.job !== job) core2.fail("Amende introuvable.");
    if (s.status === "paying") core2.fail("Paiement déjà en cours.");
    if (s.status !== "validated") core2.fail("Cette amende n'est pas à régler.");
    const attempt = (Number(s.pay_attempts) || 0) + 1;
    const claimed = await store.update("orion_sanctions", s.id, { status: "paying", pay_attempts: attempt, paid_name: ctx.role.name }, { status: "validated" });
    if (!claimed) core2.fail("Paiement déjà en cours.");
    const treasury = core2.cfg("Tax.treasury", core2.cfg("Gov.job", "gouvernement"));
    const action = await core2.actions.enqueue("money.transfer", {
      from: { type: "business", id: s.job },
      to: { type: "business", id: treasury },
      amount: Number(s.amount),
      reason: `Amende ${s.number} — M.C.C.A`,
      payer: ctx.identifier
    }, { dedupe: `sanction:${s.id}:${attempt}`, refType: "sanction", refId: s.id });
    await store.update("orion_sanctions", s.id, { action_id: action.id });
    await core2.audit(ctx, "mcca_sanction_pay", { target: s.job_label, details: `${s.number} : paiement de ${fmtMoney(s.amount)} demandé (compte société)`, refType: "sanction", refId: s.id });
    return sanctionView(await store.get("orion_sanctions", s.id));
  }
  async function settle(sanctionId, ok, error) {
    const s = await store.get("orion_sanctions", sanctionId);
    if (!s || s.status !== "paying") return;
    if (ok) {
      const up = await store.update("orion_sanctions", s.id, { status: "paid", paid_at: core2.now(), paid_how: "societe" }, { status: "paying" });
      if (!up) return;
      await core2.audit(core2.SYSTEM, "mcca_sanction_paid", { target: s.job_label, details: `${s.number} : ${fmtMoney(s.amount)} payés depuis le compte de la société`, refType: "sanction", refId: s.id });
      await lib.notifyBosses(s.job, "Amende réglée", `${s.number} : paiement de ${fmtMoney(s.amount)} reçu par le Trésor.`);
    } else {
      const up = await store.update("orion_sanctions", s.id, { status: "validated" }, { status: "paying" });
      if (!up) return;
      await core2.audit(core2.SYSTEM, "mcca_sanction_pay_failed", { target: s.job_label, details: `${s.number} : ${error || "paiement refusé"}`, refType: "sanction", refId: s.id });
      await lib.notifyBosses(s.job, "Paiement d'amende refusé", `${s.number} : ${error || "paiement refusé"}. Vérifiez le solde du compte société puis réessayez.`);
    }
  }
  core2.actions.onDone("money.transfer", async (a) => {
    if (a.ref_type === "sanction") await settle(a.ref_id, true);
  });
  core2.actions.onFailed("money.transfer", async (a, err) => {
    if (a.ref_type === "sanction") await settle(a.ref_id, false, err);
  });
  core2.every("mcca-sanctions-reconcile", 12e4, async () => {
    for (const s of await store.find("orion_sanctions", { status: "paying" })) {
      const a = s.action_id ? await store.get("orion_fivem_actions", s.action_id) : null;
      if (!a) {
        if (core2.now() - Number(s.updated_at) > 6e5) await settle(s.id, false, "Paiement interrompu");
        continue;
      }
      if (a.status === "done") await settle(s.id, true);
      else if (a.status === "failed") await settle(s.id, false, a.error);
    }
  }, "fivem");
  core2.rpc("mcca.licences.list", { need: "mcca.view", devices: PC_WEB10 }, async (ctx, p) => {
    const where = p.job ? { job: str(p.job, 60) } : {};
    const now = core2.now();
    const rows = (await store.find("orion_licences", where, { order: "issued_at DESC", limit: 300 })).map((l) => licenceView(l, now));
    const sheets = rows.length ? await store.find("orion_competition_sheets", { licence_id: rows.map((r) => r.id) }, { order: "event_at DESC" }) : [];
    return rows.map((l) => ({ ...l, sheets: sheets.filter((s) => s.licence_id === l.id) }));
  });
  core2.rpc("mcca.licences.create", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const L = M().licence;
    const b = await lib.business(p.job);
    const holder = str(p.holder, 150), event = str(p.event, 200);
    if (holder.length < 3 || event.length < 3) core2.fail("Titulaire et nature de la compétition obligatoires.");
    const now = core2.now();
    const all = (await store.find("orion_licences", { job: b.job })).map((l2) => licenceView(l2, now));
    const lastWithdraw = Math.max(0, ...all.filter((l2) => l2.state === "withdrawn").map((l2) => Number(l2.withdrawn_at) || 0));
    if (lastWithdraw && now < lastWithdraw + L.reapplyDays * DAY2) core2.fail(`Licence retirée récemment : nouvelle demande possible à partir du ${fmtD(lastWithdraw + L.reapplyDays * DAY2)}.`);
    const cur = all.find((l2) => l2.state === "active" || l2.state === "suspended");
    if (cur) core2.fail(`Cette entreprise a déjà une licence en cours (${cur.number}).`);
    const d = new Date(now + DAY2);
    d.setHours(0, 0, 0, 0);
    const starts = d.getTime(), ends = starts + L.days * DAY2 - 1;
    const l = await store.insert("orion_licences", {
      number: await store.nextNumber("LIC"),
      job: b.job,
      job_label: b.label,
      holder,
      event,
      state: "active",
      issued_by: ctx.identifier,
      issued_name: ctx.role.name,
      issued_at: now,
      starts_at: starts,
      ends_at: ends
    });
    await core2.audit(ctx, "mcca_licence", { target: b.label, details: `${l.number} délivrée à ${holder} (${event}), du ${fmtD(starts)} au ${fmtD(ends)}`, refType: "licence", refId: l.id });
    await lib.notifyBosses(b.job, "Licence de compétition délivrée", `${l.number} valable du ${fmtD(starts)} au ${fmtD(ends)}.`);
    return licenceView(l);
  });
  core2.rpc("mcca.licences.state", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const L = M().licence;
    const raw = await store.get("orion_licences", id(p.id));
    if (!raw) core2.fail("Licence introuvable.");
    const l = licenceView(raw);
    const action = oneOf(p.action, ["suspend", "withdraw", "restore"], "Action");
    const reason = str(p.reason, 600);
    const now = core2.now();
    if (action === "restore") {
      if (raw.state !== "suspended") core2.fail("Cette licence n'est pas suspendue.");
      await store.update("orion_licences", l.id, { state: "active", suspended_until: null });
      await core2.audit(ctx, "mcca_licence_state", { target: l.job_label, details: `${l.number} : suspension levée`, refType: "licence", refId: l.id });
      await lib.notifyBosses(l.job, "Suspension de licence levée", `${l.number} : la suspension est levée.`);
    } else {
      if (l.state === "withdrawn") core2.fail("Licence déjà retirée.");
      if (reason.length < 5) core2.fail("Motif obligatoire (5 caractères minimum).");
      if (action === "suspend") {
        const days = int(p.days, { min: 1, max: L.suspendMax, label: "Durée de suspension (jours)" });
        await store.update("orion_licences", l.id, { state: "suspended", suspended_until: now + days * DAY2, reason });
        await core2.audit(ctx, "mcca_licence_state", { target: l.job_label, details: `${l.number} suspendue ${days} jours : ${reason}`, refType: "licence", refId: l.id });
        await lib.notifyBosses(l.job, "Licence suspendue", `${l.number} suspendue ${days} jours : ${reason}`);
      } else {
        await store.update("orion_licences", l.id, { state: "withdrawn", withdrawn_at: now, reason });
        await core2.audit(ctx, "mcca_licence_state", { target: l.job_label, details: `${l.number} retirée : ${reason}`, refType: "licence", refId: l.id });
        await lib.notifyBosses(l.job, "Licence retirée", `${l.number} retirée. Nouvelle demande possible dans ${L.reapplyDays} jours.`);
      }
    }
    return licenceView(await store.get("orion_licences", l.id));
  });
  async function addSheet(ctx, job, p) {
    const L = M().licence;
    const raw = await store.get("orion_licences", id(p.licenceId, "Licence"));
    if (!raw || raw.job !== job) core2.fail("Licence introuvable pour cette entreprise.");
    const l = licenceView(raw);
    if (l.state !== "active") core2.fail("Licence non valide : aucune compétition autorisée.");
    const title = str(p.title, 200);
    if (title.length < 3) core2.fail("Nom de la compétition obligatoire.");
    const at = parseWhen(p.eventAt);
    if (!at) core2.fail("Date et heure de la compétition invalides.");
    if (at > Number(l.ends_at)) core2.fail("La compétition a lieu après la fin de validité de la licence.");
    const now = core2.now();
    const late = at - now < L.sheetHours * 36e5;
    const s = await store.insert("orion_competition_sheets", {
      licence_id: l.id,
      job,
      title,
      event_at: at,
      received_at: now,
      late,
      details: str(p.details, 1e3, { multiline: true }),
      sent_by: ctx.identifier,
      sent_name: ctx.role.name
    });
    await core2.audit(ctx, "mcca_sheet", { target: l.job_label, details: `Fiche « ${title} » (${fmtD(at)}) pour la licence ${l.number}${late ? ", HORS DÉLAI" : ""}`, refType: "licence", refId: l.id });
    return s;
  }
  core2.rpc("mcca.licences.sheet", { need: "mcca.controls", devices: PC_WEB10 }, async (ctx, p) => {
    const b = await lib.business(p.job);
    return addSheet(ctx, b.job, p);
  });
  core2.every("mcca-licences", 6e5, async () => {
    const now = core2.now();
    for (const l of await store.find("orion_licences", { state: ["active", "suspended"] })) {
      const v = licenceView(l, now);
      if (v.state !== l.state) await store.update("orion_licences", l.id, v.state === "active" ? { state: "active", suspended_until: null } : { state: v.state }, { state: l.state });
    }
  }, "fivem");
  async function treasuryBalance() {
    const t = core2.cfg("Tax.treasury", core2.cfg("Gov.job", "gouvernement"));
    const j = (await core2.jobs()).get(t);
    return j ? j.society_balance ?? null : null;
  }
  async function realised(start, end) {
    const from = (/* @__PURE__ */ new Date(`${start}T00:00:00`)).getTime(), to = (/* @__PURE__ */ new Date(`${end}T23:59:59`)).getTime();
    const tax = await lib.safeOne("SELECT COALESCE(SUM(tax + surcharge), 0) AS s FROM orion_tax_declarations WHERE deleted = 0 AND status = 'paid' AND paid_at BETWEEN ? AND ?", [from, to]);
    const fines = await store.one("SELECT COALESCE(SUM(amount), 0) AS s FROM orion_sanctions WHERE deleted = 0 AND status = 'paid' AND paid_at BETWEEN ? AND ?", [from, to]);
    return { taxes: Number(tax && tax.s) || 0, fines: Number(fines && fines.s) || 0 };
  }
  core2.rpc("mcca.budget.list", { need: "mcca.budget", devices: PC_WEB10 }, async () => {
    const rows = await store.find("orion_budgets", {}, { order: "start_date DESC", limit: 40 });
    const list3 = [];
    for (const b of rows) list3.push({ ...b, realised: await realised(b.start_date, b.end_date) });
    return { list: list3, treasury: await treasuryBalance(), template: M().budget };
  });
  core2.rpc("mcca.budget.save", { need: "mcca.budget", devices: PC_WEB10 }, async (ctx, p) => {
    const label = str(p.label, 120, { required: true, label: "Nom de la période" });
    const start = str(p.start, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) core2.fail("Date de début invalide.");
    const days = Number(M().budget.days) || 14;
    const end = p.end && /^\d{4}-\d{2}-\d{2}$/.test(String(p.end)) ? String(p.end) : new Date((/* @__PURE__ */ new Date(`${start}T12:00:00`)).getTime() + (days - 1) * DAY2).toISOString().slice(0, 10);
    const items = arr(p.items, 60, "Lignes").map((l) => ({
      label: str(l && l.label, 80),
      kind: l && l.kind === "Recette" ? "Recette" : "Dépense",
      planned: int(l && l.planned || 0, { min: -1e10, max: 1e10, label: "Montant prévu" }),
      actual: int(l && l.actual || 0, { min: -1e10, max: 1e10, label: "Montant réalisé" })
    })).filter((l) => l.label);
    const misc = arr(p.misc, 30, "Taxes diverses").map((l) => ({ label: str(l && l.label, 80), amount: int(l && l.amount || 0, { min: -1e10, max: 1e10, label: "Montant" }) })).filter((l) => l.label);
    const status = p.status === "closed" ? "closed" : "open";
    const opening = int(p.opening || 0, { min: -1e12, max: 1e12, label: "Solde d'ouverture" });
    const row = { label, start_date: start, end_date: end, status, opening, items, misc, updated_name: ctx.role.name };
    let b;
    if (p.id) {
      const cur = await store.get("orion_budgets", id(p.id));
      if (!cur) core2.fail("Budget introuvable.");
      if (cur.status === "closed" && !lib.isManager(ctx.role)) core2.fail("Période clôturée : seul un responsable peut la modifier.");
      b = await store.update("orion_budgets", cur.id, row);
    } else b = await store.insert("orion_budgets", row);
    await core2.audit(ctx, "mcca_budget", { target: label, details: status === "closed" ? "Période clôturée" : "Budget enregistré", refType: "budget", refId: b.id });
    return b;
  });
  core2.rpc("mcca.budget.delete", { need: ["mcca.manage", "governor"], devices: PC_WEB10 }, async (ctx, p) => {
    const b = await store.get("orion_budgets", id(p.id));
    if (!b) core2.fail("Budget introuvable.");
    await store.remove("orion_budgets", b.id);
    await core2.audit(ctx, "mcca_budget", { target: b.label, details: "Budget supprimé", refType: "budget", refId: b.id });
    return { ok: true };
  });
  const match = (q2) => {
    const t = lib.fold(q2);
    return (...fields) => !t || fields.some((f) => lib.fold(f).includes(t));
  };
  core2.rpc("mcca.legal", { need: "mcca", devices: ALL3 }, async (ctx, p) => {
    const m = M();
    const ok = match(str(p.q, 80));
    return {
      legal: m.legal.filter((l) => ok(l.article, l.text)),
      manquements: m.manquements.filter((l) => ok(l.article, l.label, l.sanction)),
      offences: m.offences.filter((l) => ok(l.label, l.class, l.extra)),
      fraud: m.fraud.filter((l) => ok(l.label, l.description)),
      hygiene: { decree: m.hygiene.decree, activities: m.hygiene.activities, sanctions: m.hygiene.sanctions.filter((l) => ok(l.label)), suites: m.hygiene.suites }
    };
  });
  core2.rpc("citizen.laws", { need: "any", devices: ALL3 }, async (ctx, p) => {
    const ok = match(str(p.q, 80));
    return { legal: M().legal.filter((l) => ok(l.article, l.text)), offences: M().offences.filter((l) => ok(l.label, l.class)).map(({ label, class: c, min, max }) => ({ label, class: c, min, max })) };
  });
  core2.rpc("business.compliance", { need: "boss", devices: ALL3 }, async (ctx) => {
    const job = ctx.role.boss.job;
    const now = core2.now();
    const c = await lib.company(job);
    const sanctions = (await store.find("orion_sanctions", { job, status: ["validated", "paying", "paid"] }, { order: "created_at DESC", limit: 50 })).map((s) => {
      const v = sanctionView(s, now);
      return { id: v.id, number: v.number, motif: v.motif, amount: v.amount, status: v.status, due_at: v.due_at, late: v.late, paid_at: v.paid_at, decided_at: v.decided_at };
    });
    const notices = (await store.find("orion_notices", { job }, { order: "created_at DESC", limit: 30 })).map((n3) => {
      const v = noticeView(n3, now);
      return { id: v.id, number: v.number, motif: v.motif, state: v.state, due_at: v.due_at, overdue: v.overdue, created_at: v.created_at, closed_at: v.closed_at };
    });
    const lic = (await store.find("orion_licences", { job }, { order: "issued_at DESC", limit: 20 })).map((l) => licenceView(l, now));
    const sheets = lic.length ? await store.find("orion_competition_sheets", { licence_id: lic.map((l) => l.id) }, { order: "event_at DESC", limit: 60 }) : [];
    const controls = (await store.find("orion_controls", { job }, { order: "at DESC", limit: 20 })).map((x) => ({ id: x.id, number: x.number, kind: x.kind, ctrl_type: x.ctrl_type, result: x.result, at: x.at }));
    const documents = (await store.find("orion_documents", { sent_job: job, status: "signed", public: true }, { order: "sent_at DESC", limit: 50 })).map((d) => ({ id: d.id, number: d.number, title: d.title, sent_at: d.sent_at, signed_name: d.signed_name }));
    return {
      job,
      label: c ? c.label : job,
      balance: c ? c.balance : null,
      sheetHours: M().licence.sheetHours,
      toPay: sanctions.filter((s) => s.status === "validated").reduce((a, s) => a + s.amount, 0),
      sanctions,
      notices,
      controls,
      documents,
      licences: lic.map((l) => ({
        id: l.id,
        number: l.number,
        holder: l.holder,
        event: l.event,
        state: l.state,
        label: l.label,
        starts_at: l.starts_at,
        ends_at: l.ends_at,
        suspended_until: l.suspended_until,
        reason: l.reason,
        sheets: sheets.filter((s) => s.licence_id === l.id).map((s) => ({ id: s.id, title: s.title, event_at: s.event_at, received_at: s.received_at, late: s.late }))
      }))
    };
  });
  core2.rpc("business.compliance.pay", { need: "boss", devices: ALL3, rate: 10 }, async (ctx, p) => {
    const r = await core2.withLock(`sanction-pay:${p.id}`, () => paySanction(ctx, id(p.id), ctx.role.boss.job));
    return { id: r.id, number: r.number, status: r.status, amount: r.amount };
  });
  core2.rpc("business.compliance.sheet", { need: "boss", devices: ALL3 }, async (ctx, p) => {
    const s = await addSheet(ctx, ctx.role.boss.job, obj(p));
    return { id: s.id, late: s.late };
  });
  core2.mirror.register("sanction", async (refId) => {
    const s = sanctionView(await store.get("orion_sanctions", String(refId || "")));
    if (!s || s.status === "proposed" || s.status === "cancelled") return null;
    return { number: s.number, company: s.job_label, motif: s.motif, amount: s.amount, status: s.status, due_at: s.due_at, late: s.late, decided_at: s.decided_at, paid_at: s.paid_at, header: lib.header() };
  });
  core2.mirror.register("notice", async (refId) => {
    const n3 = noticeView(await store.get("orion_notices", String(refId || "")));
    if (!n3) return null;
    return { number: n3.number, company: n3.job_label, motif: n3.motif, state: n3.state, due_at: n3.due_at, overdue: n3.overdue, created_at: n3.created_at, header: lib.header() };
  });
}

// core/modules/mcca/documents.js
var import_node_crypto4 = __toESM(require("node:crypto"), 1);
var KEY = /^[a-z0-9_]{2,40}$/;
var REF_TYPES = ["company", "person", "investigation", "case", "ticket", "sanction", "notice", "licence", "control", "subsidy"];
var SEAL = `<svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#0B1628" stroke="#D4AF37" stroke-width="2.5"/><circle cx="32" cy="32" r="23" fill="none" stroke="#D4AF37" stroke-width="1" stroke-dasharray="2 2"/><path d="M32 14l4.2 9.1 9.8 1-7.4 6.6 2.2 9.8L32 35.4l-8.8 5.1 2.2-9.8-7.4-6.6 9.8-1z" fill="#D4AF37"/><text x="32" y="52" font-size="6" text-anchor="middle" fill="#D4AF37" font-family="Georgia">M.C.C.A</text></svg>`;
var PAPER_CSS = `body{margin:0;background:#e7e9ee}.paper{background:#FBFAF6;color:#1B2432;font:14px/1.55 Georgia,"Times New Roman",serif;padding:42px 48px;max-width:820px;margin:20px auto;box-shadow:0 4px 18px rgba(0,0,0,.25);position:relative}
.paper h1,.paper h2,.paper h3{color:#0B1628}.paper table{border-collapse:collapse;width:100%;margin:6px 0}.paper td,.paper th{border:1px solid #9AA5B4;padding:5px 8px;text-align:left}
.paper blockquote{border-left:3px solid #C5A059;margin:8px 0;padding:4px 12px;color:#33465F;font-style:italic}
.letterhead{display:flex;align-items:center;gap:14px;border-bottom:2px solid #0B1628;padding-bottom:12px;margin-bottom:18px}.letterhead .t1{font-weight:700;letter-spacing:.08em;font-size:13px}.letterhead .t2{font-size:12px;color:#33465F}
.meta{display:flex;justify-content:space-between;font-size:12px;color:#33465F;margin-bottom:14px}.sign{margin-top:30px;border-top:1px solid #9AA5B4;padding-top:10px;font-size:12.5px}
.sign .who{font-weight:700}.sign .code{font-family:monospace;font-size:11px;color:#52647D}.wm{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:72px;color:rgba(239,68,68,.12);transform:rotate(-24deg);pointer-events:none;font-weight:700}
@media print{body{background:#fff}.paper{box-shadow:none;margin:0;max-width:none}}`;
function registerDocuments(core2, lib) {
  const { store } = core2;
  const M = () => lib.cfg();
  async function templates() {
    const out = {};
    for (const [k, t] of Object.entries(M().templates || {})) if (t && t.body) out[k] = { key: k, prefix: "DOC", public: false, category: "courrier", docKind: "other", ...t, custom: false };
    for (const r of await store.find("orion_document_templates", {}, { order: "updated_at ASC" })) {
      if (!r.active) {
        delete out[r.tkey];
        continue;
      }
      out[r.tkey] = {
        ...out[r.tkey] || { prefix: "DOC", public: r.category !== "interne" && r.category !== "enquete", docKind: "other" },
        key: r.tkey,
        label: r.label,
        category: r.category,
        title: r.title,
        body: r.body,
        custom: true
      };
    }
    return out;
  }
  async function template(key) {
    const t = (await templates())[key];
    if (!t) core2.fail("Modèle de document inconnu.");
    return t;
  }
  async function buildVars(ctx, { job = null, personId = null, refType = null, refId = null, extra = {}, number = "" }) {
    const h = lib.header();
    const now = core2.now();
    const v = {
      gouvernement: h.gov,
      service: h.service,
      ville: h.city,
      date: fmtD(now),
      heure: new Date(now).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      numero: number,
      agent: ctx.role.name,
      grade: lib.grade(ctx.role),
      semaine: weekOf(now)
    };
    let refLabel = null;
    const D = core2.DAY;
    if (refType && refId) {
      if (refType === "sanction") {
        const s = await store.get("orion_sanctions", refId);
        if (s) {
          job = job || s.job;
          Object.assign(v, { reference: s.number, motif: s.motif, montant: fmtMoney(s.amount), echeance: fmtD(s.due_at || now + (M().fineDays || 3) * D) });
          refLabel = `Amende ${s.number}`;
        }
      } else if (refType === "notice") {
        const n3 = await store.get("orion_notices", refId);
        if (n3) {
          job = job || n3.job;
          Object.assign(v, { reference: n3.number, motif: n3.motif, echeance: fmtD(n3.due_at), delai: String(Math.max(0, Math.round((Number(n3.due_at) - Number(n3.created_at)) / D))) });
          refLabel = `Mise en demeure ${n3.number}`;
        }
      } else if (refType === "licence") {
        const l = await store.get("orion_licences", refId);
        if (l) {
          job = job || l.job;
          Object.assign(v, {
            licence: l.number,
            reference: l.number,
            motif: l.reason || "",
            echeance: fmtD(l.suspended_until || l.ends_at),
            date_reprise: fmtD((l.withdrawn_at || now) + (M().licence.reapplyDays || 14) * D)
          });
          refLabel = `Licence ${l.number}`;
        }
      } else if (refType === "control") {
        const c = await store.get("orion_controls", refId);
        if (c) {
          job = job || c.job;
          const d = c.data || {};
          Object.assign(v, { reference: c.number, resultat: c.result, constats: d.constats || d.notes || "", motif: d.motif || c.ctrl_type });
          refLabel = `Contrôle ${c.number}`;
        }
      } else if (refType === "investigation") {
        const i = await store.get("orion_investigations", refId);
        if (i) {
          v.enquete = `${i.number} — ${i.title}`;
          v.reference = i.number;
          refLabel = `Enquête ${i.number}`;
          if (i.target_type === "business") job = job || i.target_id;
          if (i.target_type === "person") {
            personId = personId || i.target_id;
            v.personne = i.target_label || "";
          }
        }
      } else if (refType === "case") {
        const c = await lib.safeOne("SELECT * FROM orion_cases WHERE id = ? AND deleted = 0", [refId]);
        if (c) {
          v.dossier = `${c.number} — ${c.title}`;
          v.reference = c.number;
          v.personne = c.applicant_name || "";
          job = job || c.business_job || null;
          refLabel = `Dossier ${c.number}`;
        }
      } else if (refType === "subsidy") {
        const r = await lib.safeOne("SELECT * FROM orion_subsidy_requests WHERE id = ? AND deleted = 0", [refId]);
        if (r) {
          job = job || r.job;
          Object.assign(v, { reference: r.number, montant: fmtMoney(r.amount_proposed || r.amount_requested), motif: r.reason || "" });
          refLabel = `Demande ${r.number}`;
        }
      } else if (refType === "company") {
        job = job || refId;
      } else if (refType === "person") {
        personId = personId || refId;
      }
    }
    if (job) {
      const c = await lib.company(job);
      if (c) {
        Object.assign(v, { entreprise: c.label, statut: c.statut || "—", adresse: c.address || "—", avocat: c.lawyer || "—", secteur: c.sector || "—", dirigeant: await lib.leader(job) || "—" });
        refLabel = refLabel || c.label;
        const t = await lib.safeOne("SELECT * FROM orion_tax_declarations WHERE job = ? AND deleted = 0 ORDER BY week DESC LIMIT 1", [job]);
        if (t) {
          const st = { declared: "déclaré, à payer", paying: "paiement en cours", paid: "payé", reset: "annulé" }[t.status] || t.status;
          Object.assign(v, { semaine: t.week, ca: fmtMoney(t.revenue), charges: fmtMoney(t.charges), benefice: fmtMoney(t.taxable), impot: fmtMoney(Number(t.tax) + Number(t.surcharge || 0)), statut_impot: Number(t.missing) ? "non déclaré" : st });
        } else Object.assign(v, { ca: "—", charges: "—", benefice: "—", impot: "—", statut_impot: "aucune déclaration" });
      }
    }
    if (personId && !v.personne) v.personne = await lib.personName(personId);
    v.periode = `du ${fmtD((/* @__PURE__ */ new Date(`${v.semaine}T12:00:00`)).getTime())} au ${fmtD((/* @__PURE__ */ new Date(`${addDays(v.semaine, 6)}T12:00:00`)).getTime())}`;
    const x = extra && typeof extra === "object" ? extra : {};
    for (const k of ["motif", "personne", "reference", "periode", "delai", "licence", "resultat", "constats"]) if (x[k] !== void 0 && x[k] !== "") v[k] = str(x[k], 1e3);
    if (x.montant !== void 0 && x.montant !== "") v.montant = /^\d+$/.test(String(x.montant)) ? fmtMoney(x.montant) : str(x.montant, 60);
    if (x.echeance) v.echeance = /^\d{4}-\d{2}-\d{2}$/.test(String(x.echeance)) ? fmtD((/* @__PURE__ */ new Date(`${x.echeance}T12:00:00`)).getTime()) : str(x.echeance, 60);
    return { vars: v, job, refLabel };
  }
  function fill(text, vars) {
    const legal = M().legal || [];
    return String(text || "").replace(/\{\{\s*([a-z_]+)(?::([^}]{1,30}))?\s*\}\}/gi, (m, k, arg) => {
      const key = k.toLowerCase();
      if (key === "article") {
        const a = legal.find((l) => String(l.article) === String(arg).trim());
        return a ? `Art. ${esc(a.article)} — ${esc(a.text)}` : `[article ${esc(arg)}]`;
      }
      if (key === "personne" && vars.entreprise && !vars.personne) return "";
      const val = vars[key];
      return val === void 0 || val === null || val === "" ? `[${esc(key)}]` : esc(val);
    });
  }
  lib.fillTemplate = fill;
  async function canSee(role, doc) {
    if (!doc) return false;
    if (doc.ref_type === "investigation" && doc.ref_id && lib.canSeeInvestigation) return lib.canSeeInvestigation(role, doc.ref_id);
    return true;
  }
  async function getDoc(ctx, docId) {
    const d = await store.get("orion_documents", id(docId, "Document"));
    if (!d || !await canSee(ctx.role, d)) core2.fail("Document introuvable.");
    return d;
  }
  const isAuthor = (ctx, d) => d.author_identifier === ctx.identifier;
  function flags(ctx, d) {
    const mgr = lib.isManager(ctx.role);
    const draft = d.status === "draft" && !d.locked;
    return {
      canEdit: draft && (isAuthor(ctx, d) || mgr),
      canRequestReview: draft && (isAuthor(ctx, d) || mgr),
      canReview: d.status === "review" && !isAuthor(ctx, d) && (!d.reviewer_identifier || d.reviewer_identifier === ctx.identifier || mgr),
      canSign: !d.locked && (d.status === "approved" || d.status === "draft" && !M().requireReview) && (isAuthor(ctx, d) || d.reviewer_identifier === ctx.identifier || mgr),
      canSend: d.status === "signed" && !!d.public,
      canDelete: d.status !== "signed" && (isAuthor(ctx, d) || mgr)
    };
  }
  async function addVersion(ctx, d, note) {
    await store.insert("orion_document_versions", {
      document_id: d.id,
      version: d.version,
      title: d.title,
      html: d.html,
      author_identifier: ctx.identifier,
      author_name: ctx.role.name,
      note: String(note || "").slice(0, 300)
    });
  }
  function integrity(d) {
    return import_node_crypto4.default.createHash("sha256").update(`${d.id}|${d.number}|${d.title}|${d.html}|${d.signed_by}|${d.signed_at}`).digest("hex").slice(0, 16).toUpperCase();
  }
  function paper(d) {
    const h = lib.header();
    const sig = d.status === "signed" ? `<div class="sign"><div>Signé électroniquement par</div><div class="who">${esc(d.signed_name)}${d.signed_grade ? ", " + esc(d.signed_grade) : ""}</div>
<div>le ${esc(fmtD(d.signed_at))} à ${esc(new Date(Number(d.signed_at)).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }))}${d.reviewer_name ? ` — relu par ${esc(d.reviewer_name)}` : ""}</div>
<div class="code">Code d'intégrité : ${integrity(d)}</div></div>` : "";
    const wm = d.status === "signed" ? "" : `<div class="wm">${d.status === "draft" ? "BROUILLON" : "PROJET"}</div>`;
    return `<div class="paper">${wm}<div class="letterhead">${SEAL}<div><div class="t1">${esc(h.gov)}</div><div class="t2">${esc(h.service)}${h.motto ? " — " + esc(h.motto) : ""}</div></div></div>
<div class="meta"><span>N° ${esc(d.number)}</span><span>${esc(h.city)}, le ${esc(fmtD(d.signed_at || d.updated_at || d.created_at))}</span></div>
<h1 style="font-size:20px;margin:0 0 14px">${esc(d.title)}</h1><div class="body">${d.html}</div>${sig}</div>`;
  }
  const standalone = (d) => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(d.number)} — ${esc(d.title)}</title><style>${PAPER_CSS}</style></head><body>${paper(d)}</body></html>`;
  lib.paperHtml = paper;
  lib.standaloneHtml = standalone;
  core2.rpc("mcca.reports.templates", { need: "mcca.reports", devices: PC_WEB10 }, async () => ({
    templates: Object.values(await templates()).map((t) => ({ key: t.key, label: t.label, category: t.category, public: !!t.public, title: t.title, body: t.body, custom: !!t.custom })),
    variables: VARIABLES.map(([key, label]) => ({ key, label })),
    categories: CATEGORIES,
    requireReview: !!M().requireReview
  }));
  core2.rpc("mcca.reports.templates.save", { need: ["mcca.manage", "governor"], devices: PC_WEB10 }, async (ctx, p) => {
    const key = str(p.key, 40).toLowerCase();
    if (!KEY.test(key)) core2.fail("Clé du modèle invalide (lettres minuscules, chiffres, _).");
    const row = {
      label: str(p.label, 120, { required: true, label: "Nom du modèle" }),
      category: oneOf(p.category, Object.keys(CATEGORIES), "Catégorie"),
      title: str(p.title, 200),
      body: richText(p.body),
      active: p.active !== false,
      updated_name: ctx.role.name
    };
    if (!row.body.trim() && row.active) core2.fail("Contenu du modèle obligatoire.");
    const r = await store.upsertBy("orion_document_templates", { tkey: key }, row);
    await core2.audit(ctx, "mcca_template", { target: row.label, details: row.active ? "Modèle enregistré" : "Modèle désactivé" });
    return r;
  });
  core2.rpc("mcca.reports.templates.reset", { need: ["mcca.manage", "governor"], devices: PC_WEB10 }, async (ctx, p) => {
    const r = await store.findOne("orion_document_templates", { tkey: str(p.key, 40) });
    if (r) {
      await store.remove("orion_document_templates", r.id);
      await core2.audit(ctx, "mcca_template", { target: r.label, details: "Modèle remis par défaut" });
    }
    return { ok: true };
  });
  core2.rpc("mcca.reports.list", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const where = ["deleted = 0"];
    const params = [];
    if (p.status) {
      where.push("status = ?");
      params.push(oneOf(p.status, ["draft", "review", "approved", "signed"], "Statut"));
    }
    if (p.mine) {
      where.push("(author_identifier = ? OR reviewer_identifier = ?)");
      params.push(ctx.identifier, ctx.identifier);
    }
    if (p.toReview) {
      where.push("status = 'review' AND author_identifier <> ? AND (reviewer_identifier IS NULL OR reviewer_identifier = ?)");
      params.push(ctx.identifier, ctx.identifier);
    }
    if (p.refType) {
      where.push("ref_type = ?");
      params.push(oneOf(p.refType, REF_TYPES, "Rattachement"));
    }
    if (p.refId) {
      where.push("ref_id = ?");
      params.push(str(p.refId, 40));
    }
    if (p.job) {
      where.push("(job = ? OR sent_job = ?)");
      params.push(str(p.job, 60), str(p.job, 60));
    }
    if (p.q) {
      const t = `%${str(p.q, 80)}%`;
      where.push("(title LIKE ? OR number LIKE ? OR job_label LIKE ? OR html LIKE ?)");
      params.push(t, t, t, t);
    }
    const rows = store.decodeAll("orion_documents", await store.query(
      `SELECT id, number, template, category, title, status, version, public, locked, job, job_label, ref_type, ref_id, ref_label, author_identifier, author_name,
       reviewer_name, reviewer_identifier, signed_name, signed_at, sent_job, sent_at, created_at, updated_at, deleted FROM orion_documents WHERE ${where.join(" AND ")} ORDER BY updated_at DESC LIMIT 300`,
      params
    ));
    const out = [];
    for (const r of rows) if (await canSee(ctx.role, r)) out.push(r);
    return out;
  });
  core2.rpc("mcca.reports.get", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    const versions = await store.query("SELECT id, version, title, author_name, note, created_at FROM orion_document_versions WHERE document_id = ? AND deleted = 0 ORDER BY version DESC", [d.id]);
    return { ...d, versions: versions.map((v) => ({ ...v, created_at: Number(v.created_at) })), paper: paper(d), integrity: d.status === "signed" ? integrity(d) : null, ...flags(ctx, d) };
  });
  core2.rpc("mcca.reports.preview", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const t = await template(str(p.template, 40));
    const { vars } = await buildVars(ctx, {
      job: p.job ? str(p.job, 60) : null,
      personId: p.personId ? str(p.personId, 100) : null,
      refType: p.refType ? oneOf(p.refType, REF_TYPES, "Rattachement") : null,
      refId: p.refId ? str(p.refId, 40) : null,
      extra: p.extra,
      number: "[numéro]"
    });
    return { title: fill(t.title, vars).replace(/<[^>]*>/g, ""), html: richText(fill(t.body, vars)), vars };
  });
  core2.rpc("mcca.reports.create", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const t = await template(str(p.template || "libre", 40));
    const refType = p.refType ? oneOf(p.refType, REF_TYPES, "Rattachement") : null;
    const refId = refType && p.refId ? str(p.refId, 100, { required: true, label: "Référence" }) : null;
    if (refType === "investigation" && lib.canSeeInvestigation && !await lib.canSeeInvestigation(ctx.role, refId)) core2.fail("Enquête introuvable.");
    const number = await store.nextNumber(String(t.prefix || "DOC").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6) || "DOC");
    const { vars, job, refLabel } = await buildVars(ctx, { job: p.job ? str(p.job, 60) : null, personId: p.personId ? str(p.personId, 100) : null, refType, refId, extra: p.extra, number });
    const title = (p.title ? str(p.title, 200) : "") || fill(t.title, vars).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').slice(0, 200) || t.label;
    const html = richText(p.html ? fill(String(p.html), vars) : fill(t.body, vars));
    const company = job ? await lib.company(job) : null;
    const d = await store.insert("orion_documents", {
      number,
      template: t.key,
      category: t.category,
      title,
      html,
      status: "draft",
      version: 1,
      public: !!t.public,
      locked: false,
      job: company ? company.job : null,
      job_label: company ? company.label : null,
      ref_type: refType,
      ref_id: refId,
      ref_label: refLabel,
      author_identifier: ctx.identifier,
      author_name: ctx.role.name
    });
    await addVersion(ctx, d, "Création");
    if (refType === "investigation") {
      await store.insert("orion_investigation_items", {
        investigation_id: refId,
        kind: "link",
        title: `Document ${number} — ${title}`,
        ref_type: "document",
        ref_id: d.id,
        at: core2.now(),
        author_identifier: ctx.identifier,
        author_name: ctx.role.name
      });
    }
    await core2.audit(ctx, "mcca_doc_create", { target: title, details: `${number} (${t.label})`, refType: "document", refId: d.id });
    return { ...d, ...flags(ctx, d) };
  });
  core2.rpc("mcca.reports.save", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.locked || d.status === "signed") core2.fail("Document signé : modification impossible.");
    if (d.status !== "draft") core2.fail("Document en relecture : demandez son renvoi en brouillon pour le modifier.");
    if (!flags(ctx, d).canEdit) core2.fail("Seul le rédacteur (ou un responsable) peut modifier ce brouillon.");
    const title = p.title !== void 0 ? str(p.title, 200, { required: true, label: "Titre" }) : d.title;
    const html = p.html !== void 0 ? richText(p.html) : d.html;
    if (title === d.title && html === d.html) return { ...d, unchanged: true, ...flags(ctx, d) };
    const up = await store.update("orion_documents", d.id, { title, html, version: d.version + 1 }, { status: "draft", version: d.version });
    if (!up) core2.fail("Le document a été modifié entre-temps : rechargez-le.");
    await addVersion(ctx, up, str(p.note, 300) || "Modification");
    return { ...up, ...flags(ctx, up) };
  });
  core2.rpc("mcca.reports.restore", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.locked || d.status !== "draft" || !flags(ctx, d).canEdit) core2.fail("Restauration impossible : le document n'est pas un brouillon modifiable.");
    const v = await store.findOne("orion_document_versions", { document_id: d.id, version: Number(p.version) || 0 });
    if (!v) core2.fail("Version introuvable.");
    const up = await store.update("orion_documents", d.id, { title: v.title, html: v.html, version: d.version + 1 }, { version: d.version });
    if (!up) core2.fail("Le document a été modifié entre-temps : rechargez-le.");
    await addVersion(ctx, up, `Restauration de la version ${v.version}`);
    await core2.audit(ctx, "mcca_doc_restore", { target: d.title, details: `${d.number} : version ${v.version} restaurée`, refType: "document", refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });
  core2.rpc("mcca.reports.version", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    const v = await store.findOne("orion_document_versions", { document_id: d.id, version: Number(p.version) || 0 });
    if (!v) core2.fail("Version introuvable.");
    return v;
  });
  core2.rpc("mcca.reports.requestReview", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (!flags(ctx, d).canRequestReview) core2.fail("Seul un brouillon de votre main peut être soumis à relecture.");
    let reviewer = null;
    if (p.reviewer) {
      const rid = str(p.reviewer, 100);
      if (rid === d.author_identifier) core2.fail("Le relecteur doit être un autre agent que le rédacteur.");
      const r = await lib.isAgent(rid);
      if (!r || !(r.governor || r.perms.reports)) core2.fail("Relecteur invalide : agent M.C.C.A habilité à la rédaction requis.");
      reviewer = r;
    }
    const up = await store.update("orion_documents", d.id, {
      status: "review",
      review_requested_at: core2.now(),
      reviewer_identifier: reviewer ? reviewer.identifier : null,
      reviewer_name: reviewer ? reviewer.name : null,
      review_note: null
    }, { status: "draft" });
    if (!up) core2.fail("Document modifié entre-temps : rechargez-le.");
    if (reviewer) await core2.notify(reviewer.identifier, "Document à relire", `${d.number} — ${d.title} (de ${ctx.role.name})`, { link: `app:mcca.reports?id=${d.id}` });
    await core2.audit(ctx, "mcca_doc_review_request", { target: d.title, details: `${d.number}${reviewer ? " → " + reviewer.name : ""}`, refType: "document", refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });
  core2.rpc("mcca.reports.review", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.status !== "review") core2.fail("Ce document n'est pas en relecture.");
    if (isAuthor(ctx, d)) core2.fail("La relecture doit être faite par un autre agent que le rédacteur.");
    if (!flags(ctx, d).canReview) core2.fail("Ce document est assigné à un autre relecteur.");
    const decision = oneOf(p.decision, ["approve", "reject"], "Décision");
    const note = str(p.note, 1e3, { multiline: true });
    if (decision === "reject" && note.length < 3) core2.fail("Indiquez les corrections attendues.");
    const up = await store.update("orion_documents", d.id, {
      status: decision === "approve" ? "approved" : "draft",
      reviewer_identifier: ctx.identifier,
      reviewer_name: ctx.role.name,
      reviewed_at: core2.now(),
      review_note: note || null
    }, { status: "review" });
    if (!up) core2.fail("Document modifié entre-temps : rechargez-le.");
    await core2.notify(
      d.author_identifier,
      decision === "approve" ? "Document approuvé" : "Document renvoyé en brouillon",
      `${d.number} — ${d.title}${note ? " : " + note : ""} (${ctx.role.name})`,
      { link: `app:mcca.reports?id=${d.id}` }
    );
    await core2.audit(ctx, "mcca_doc_review", { target: d.title, details: `${d.number} : ${decision === "approve" ? "approuvé" : "renvoyé"}${note ? " — " + note : ""}`, refType: "document", refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });
  core2.rpc("mcca.reports.sign", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.locked || d.status === "signed") core2.fail("Document déjà signé.");
    if (d.status !== "approved" && !(d.status === "draft" && !M().requireReview)) core2.fail("Le document doit être relu et approuvé par un 2ᵉ agent avant signature.");
    if (!flags(ctx, d).canSign) core2.fail("Seuls le rédacteur, le relecteur ou un responsable peuvent signer.");
    const up = await store.update("orion_documents", d.id, {
      status: "signed",
      locked: true,
      signed_by: ctx.identifier,
      signed_name: ctx.role.name,
      signed_grade: lib.grade(ctx.role),
      signed_at: core2.now(),
      version: d.version + 1
    }, { status: d.status, version: d.version });
    if (!up) core2.fail("Document modifié entre-temps : rechargez-le.");
    await addVersion(ctx, up, "Signature");
    await core2.audit(ctx, "mcca_doc_sign", { target: d.title, details: `${d.number} signé (code ${integrity(up)})`, refType: "document", refId: d.id });
    return { ...up, integrity: integrity(up), ...flags(ctx, up) };
  });
  core2.rpc("mcca.reports.delete", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (!flags(ctx, d).canDelete) core2.fail(d.status === "signed" ? "Un document signé ne peut pas être supprimé." : "Suppression réservée au rédacteur ou à un responsable.");
    await store.remove("orion_documents", d.id);
    await core2.audit(ctx, "mcca_doc_delete", { target: d.title, details: d.number, refType: "document", refId: d.id });
    return { ok: true };
  });
  core2.rpc("mcca.reports.render", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    return { html: standalone(d), filename: `${d.number}.html` };
  });
  core2.rpc("mcca.reports.pdf", { need: "mcca.reports", devices: PC_WEB10, rate: 6 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    await core2.audit(ctx, "mcca_doc_export", { target: d.title, details: d.number, refType: "document", refId: d.id });
    if (core2.pdf && typeof core2.pdf.render === "function") {
      try {
        const buf = await core2.pdf.render(standalone(d), { title: `${d.number} — ${d.title}` });
        return { pdf: Buffer.from(buf).toString("base64"), filename: `${d.number}.pdf`, mime: "application/pdf" };
      } catch (e) {
        core2.log.warn && core2.log.warn(`[orion] PDF ${d.number} : ${e && e.message || e}`);
      }
    }
    return { html: standalone(d), filename: `${d.number}.html`, printable: true };
  });
  core2.rpc("mcca.reports.send", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.status !== "signed") core2.fail("Seul un document signé peut être envoyé.");
    if (!d.public || d.ref_type === "investigation") core2.fail("Document interne : il ne peut pas être transmis à une entreprise.");
    const c = await lib.business(p.job || d.job);
    const t = (await templates())[d.template];
    if (core2.bizdocs && typeof core2.bizdocs.send === "function") {
      const text = d.html.replace(/<\/(p|h\d|li|tr|div|blockquote)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
      await core2.bizdocs.send({
        job: c.job,
        kind: t && t.docKind || "letter",
        title: `${d.number} · ${d.title}`,
        body: `${text}

— Signé par ${d.signed_name}${d.signed_grade ? ", " + d.signed_grade : ""}, le ${fmtD(d.signed_at)} (code ${integrity(d)})`,
        url: null,
        refType: "document",
        refId: d.id
      }, ctx);
    } else {
      await lib.notifyBosses(c.job, "Courrier officiel du M.C.C.A", `${d.number} — ${d.title}`);
    }
    const up = await store.update("orion_documents", d.id, { sent_job: c.job, sent_at: core2.now(), sent_by: ctx.role.name });
    await core2.audit(ctx, "mcca_doc_send", { target: c.label, details: `${d.number} — ${d.title}`, refType: "document", refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });
  core2.rpc("mcca.reports.attach", { need: "mcca.reports", devices: PC_WEB10 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    const refType = oneOf(p.refType, ["investigation", "case"], "Rattachement");
    const refId = str(p.refId, 40, { required: true, label: "Référence" });
    let label;
    if (refType === "investigation") {
      if (!lib.canSeeInvestigation || !await lib.canSeeInvestigation(ctx.role, refId)) core2.fail("Enquête introuvable.");
      const i = await store.get("orion_investigations", refId);
      label = `Enquête ${i.number}`;
      await store.insert("orion_investigation_items", {
        investigation_id: refId,
        kind: "link",
        title: `Document ${d.number} — ${d.title}`,
        ref_type: "document",
        ref_id: d.id,
        at: core2.now(),
        author_identifier: ctx.identifier,
        author_name: ctx.role.name
      });
    } else {
      const c = await lib.safeOne("SELECT number, title FROM orion_cases WHERE id = ? AND deleted = 0", [refId]);
      if (!c) core2.fail("Dossier introuvable.");
      label = `Dossier ${c.number}`;
    }
    const patch = { ref_type: refType, ref_id: refId, ref_label: label };
    if (refType === "investigation") patch.public = false;
    const up = await store.update("orion_documents", d.id, patch);
    await core2.audit(ctx, "mcca_doc_attach", { target: d.title, details: `${d.number} → ${label}`, refType: "document", refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });
  core2.rpc("business.compliance.document", { need: "boss", devices: ALL3 }, async (ctx, p) => {
    const d = await store.get("orion_documents", id(p.id));
    if (!d || d.sent_job !== ctx.role.boss.job || d.status !== "signed" || !d.public) core2.fail("Document introuvable.");
    return { number: d.number, title: d.title, paper: paper(d), sent_at: d.sent_at };
  });
  core2.mirror.register("document", async (refId) => {
    const d = await store.get("orion_documents", String(refId || ""));
    if (!d || d.status !== "signed" || !d.public || d.ref_type === "investigation") return null;
    return { number: d.number, title: d.title, html: paper(d), signed_name: d.signed_name, signed_grade: d.signed_grade, signed_at: d.signed_at, header: lib.header() };
  });
}

// core/modules/mcca/investigations.js
var STATUSES2 = ["open", "active", "transmitted", "redress", "closed"];
var STATUS_LABEL = { open: "Ouvert", active: "En cours", transmitted: "Transmis DOJ", redress: "Redressement", closed: "Classé" };
var ITEM_KINDS = ["fact", "piece", "entity", "link"];
function registerInvestigations(core2, lib) {
  const { store } = core2;
  async function members(invId) {
    return store.find("orion_investigation_members", { investigation_id: invId }, { order: "created_at ASC" });
  }
  async function canSee(role, invOrId) {
    if (!role || !(role.mcca || role.governor)) return false;
    const inv = typeof invOrId === "string" ? await store.get("orion_investigations", invOrId) : invOrId;
    if (!inv) return false;
    if (!inv.confidential || lib.isManager(role) || inv.lead_identifier === role.identifier) return true;
    return !!await store.findOne("orion_investigation_members", { investigation_id: inv.id, identifier: role.identifier });
  }
  async function canEdit(role, inv) {
    if (lib.isManager(role) || inv.lead_identifier === role.identifier) return true;
    return !!await store.findOne("orion_investigation_members", { investigation_id: inv.id, identifier: role.identifier });
  }
  lib.canSeeInvestigation = canSee;
  core2.mcca = { ...core2.mcca || {}, canSeeInvestigation: canSee };
  async function load(ctx, invId, { write = false } = {}) {
    const inv = await store.get("orion_investigations", id(invId, "Enquête"));
    if (!inv || !await canSee(ctx.role, inv)) core2.fail("Enquête introuvable.");
    if (write && !await canEdit(ctx.role, inv)) core2.fail("Seuls le référent, les co-enquêteurs et les responsables peuvent modifier ce dossier.");
    return inv;
  }
  async function target(type, rawId) {
    if (!type || type === "none") return { target_type: null, target_id: null, target_label: null };
    const t = oneOf(type, ["business", "person"], "Cible");
    if (t === "business") {
      const c = await lib.business(rawId);
      return { target_type: t, target_id: c.job, target_label: c.label };
    }
    const pid = str(rawId, 100, { required: true, label: "Personne" });
    const ch = await core2.game.getCharacter(pid);
    if (!ch) core2.fail("Personne introuvable.");
    return { target_type: t, target_id: pid, target_label: `${ch.firstname || ""} ${ch.lastname || ""}`.trim() || pid };
  }
  async function addMember(ctx, inv, identifier) {
    const r = await lib.isAgent(identifier);
    if (!r) core2.fail("Co-enquêteur invalide : agent M.C.C.A requis.");
    if (await store.findOne("orion_investigation_members", { investigation_id: inv.id, identifier })) return null;
    const m = await store.insert("orion_investigation_members", { investigation_id: inv.id, identifier, name: r.name });
    if (identifier !== ctx.identifier) await core2.notify(identifier, "Ajout à une enquête", `${inv.number} — ${inv.title}`, { link: `app:mcca.investigations?id=${inv.id}` });
    return m;
  }
  core2.rpc("mcca.investigations.list", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const where = ["deleted = 0"];
    const params = [];
    if (p.status) {
      where.push("status = ?");
      params.push(oneOf(p.status, STATUSES2, "Statut"));
    } else if (!p.all) where.push("status <> 'closed'");
    if (p.q) {
      const t = `%${str(p.q, 80)}%`;
      where.push("(title LIKE ? OR number LIKE ? OR target_label LIKE ?)");
      params.push(t, t, t);
    }
    if (p.target) {
      where.push("target_id = ?");
      params.push(str(p.target, 100));
    }
    const rows = store.decodeAll("orion_investigations", await store.query(`SELECT * FROM orion_investigations WHERE ${where.join(" AND ")} ORDER BY updated_at DESC LIMIT 300`, params));
    const mine = new Set((await store.find("orion_investigation_members", { identifier: ctx.identifier })).map((m) => m.investigation_id));
    const out = [];
    for (const r of rows) {
      const member = mine.has(r.id) || r.lead_identifier === ctx.identifier;
      if (r.confidential && !member && !lib.isManager(ctx.role)) continue;
      if (p.mine && !member) continue;
      out.push({ ...r, summary: void 0, member });
    }
    return out;
  });
  core2.rpc("mcca.investigations.create", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const title = str(p.title, 200, { required: true, label: "Titre" });
    const t = await target(p.targetType, p.targetId);
    const inv = await store.insert("orion_investigations", {
      number: await store.nextNumber("ENQ"),
      title,
      summary: str(p.summary, 5e3, { multiline: true }),
      status: "open",
      ...t,
      lead_identifier: ctx.identifier,
      lead_name: ctx.role.name,
      confidential: bool(p.confidential),
      priority: p.priority ? oneOf(p.priority, ["low", "normal", "high"], "Priorité") : "normal"
    });
    await store.insert("orion_investigation_members", { investigation_id: inv.id, identifier: ctx.identifier, name: ctx.role.name });
    for (const m of arr(p.members, 20, "Co-enquêteurs")) if (typeof m === "string" && m !== ctx.identifier) await addMember(ctx, inv, str(m, 100));
    await store.insert("orion_investigation_items", {
      investigation_id: inv.id,
      kind: "fact",
      title: "Ouverture du dossier",
      body: inv.summary || "",
      at: core2.now(),
      author_identifier: ctx.identifier,
      author_name: ctx.role.name
    });
    await core2.audit(ctx, "mcca_investigation_create", { target: t.target_label || title, details: `${inv.number} — ${title}${inv.confidential ? " (confidentiel)" : ""}`, refType: "investigation", refId: inv.id });
    return inv;
  });
  core2.rpc("mcca.investigations.get", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const inv = await load(ctx, p.id);
    await core2.audit(ctx, "mcca_investigation_view", { target: inv.target_label || inv.title, details: inv.number, refType: "investigation", refId: inv.id });
    const [mem, items, tasks, notes, docs] = await Promise.all([
      members(inv.id),
      store.find("orion_investigation_items", { investigation_id: inv.id }, { order: "at DESC", limit: 500 }),
      store.find("orion_tasks", { ref_type: "investigation", ref_id: inv.id }, { order: "created_at DESC", limit: 200 }),
      store.query("SELECT * FROM orion_notes WHERE deleted = 0 AND ref_type = 'investigation' AND ref_id = ? AND (visibility = 'service' OR author_identifier = ?) ORDER BY pinned DESC, created_at DESC LIMIT 200", [inv.id, ctx.identifier]),
      store.query("SELECT id, number, title, status, template, author_name, signed_at, updated_at FROM orion_documents WHERE deleted = 0 AND ref_type = 'investigation' AND ref_id = ? ORDER BY updated_at DESC", [inv.id])
    ]);
    const controls = await store.query(
      `SELECT id, number, job_label, ctrl_type, result, transmitted, \`at\` FROM orion_controls WHERE deleted = 0 AND (investigation_id = ?${inv.target_type === "business" ? " OR job = ?" : ""}) ORDER BY \`at\` DESC LIMIT 50`,
      inv.target_type === "business" ? [inv.id, inv.target_id] : [inv.id]
    );
    const warrants2 = await lib.safeQuery("SELECT id, number, target_label, reason, judge_name, expires_at, revoked, can_transactions, can_freeze, created_at FROM orion_warrants WHERE deleted = 0 AND investigation_id = ? ORDER BY created_at DESC", [inv.id]);
    const requests = await lib.safeQuery("SELECT id, number, target_label, status, agent_name, created_at FROM orion_warrant_requests WHERE deleted = 0 AND investigation_id = ? ORDER BY created_at DESC", [inv.id]);
    const grants = await lib.safeQuery("SELECT id, target_label, judge_name, expires_at, revoked, reason, created_at FROM orion_bank_access_grants WHERE deleted = 0 AND investigation_id = ? ORDER BY created_at DESC", [inv.id]);
    const num4 = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "bigint" ? Number(v) : v]));
    return {
      ...inv,
      statusLabel: STATUS_LABEL[inv.status],
      members: mem,
      items,
      tasks,
      notes: store.decodeAll("orion_notes", notes),
      documents: docs.map(num4),
      controls: controls.map(num4),
      warrants: warrants2.map(num4),
      warrantRequests: requests.map(num4),
      grants: grants.map(num4),
      canEdit: await canEdit(ctx.role, inv),
      canManage: lib.isManager(ctx.role) || inv.lead_identifier === ctx.identifier,
      hasAnalyzer: core2.methods.has("analyzer.snapshots.forInvestigation"),
      hasWarrants: core2.methods.has("warrants.request")
    };
  });
  core2.rpc("mcca.investigations.update", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const patch = {};
    const changes = [];
    if (p.title !== void 0) {
      patch.title = str(p.title, 200, { required: true, label: "Titre" });
      changes.push("titre");
    }
    if (p.summary !== void 0) {
      patch.summary = str(p.summary, 5e3, { multiline: true });
      changes.push("résumé");
    }
    if (p.priority !== void 0) {
      patch.priority = oneOf(p.priority, ["low", "normal", "high"], "Priorité");
      changes.push("priorité");
    }
    if (p.outcome !== void 0) {
      patch.outcome = str(p.outcome, 1e3, { multiline: true });
      changes.push("conclusion");
    }
    if (p.status !== void 0 && p.status !== inv.status) {
      patch.status = oneOf(p.status, STATUSES2, "Statut");
      patch.closed_at = ["closed", "transmitted", "redress"].includes(patch.status) ? core2.now() : null;
      changes.push(`statut : ${STATUS_LABEL[patch.status]}`);
      await store.insert("orion_investigation_items", {
        investigation_id: inv.id,
        kind: "fact",
        title: `Statut : ${STATUS_LABEL[patch.status]}`,
        body: str(p.outcome, 1e3) || "",
        at: core2.now(),
        author_identifier: ctx.identifier,
        author_name: ctx.role.name
      });
    }
    const manage = lib.isManager(ctx.role) || inv.lead_identifier === ctx.identifier;
    if (p.confidential !== void 0 && bool(p.confidential) !== inv.confidential) {
      if (!manage) core2.fail("Seuls le référent et les responsables changent la confidentialité.");
      patch.confidential = bool(p.confidential);
      changes.push(patch.confidential ? "rendu confidentiel" : "confidentialité levée");
    }
    if (p.lead && p.lead !== inv.lead_identifier) {
      if (!manage) core2.fail("Seuls le référent et les responsables changent le référent.");
      const r = await lib.isAgent(str(p.lead, 100));
      if (!r) core2.fail("Référent invalide : agent M.C.C.A requis.");
      patch.lead_identifier = r.identifier;
      patch.lead_name = r.name;
      changes.push(`référent : ${r.name}`);
      await addMember(ctx, inv, r.identifier);
    }
    if (!changes.length) return inv;
    const up = await store.update("orion_investigations", inv.id, patch);
    await core2.audit(ctx, "mcca_investigation_update", { target: inv.target_label || inv.title, details: `${inv.number} : ${changes.join(", ")}`, refType: "investigation", refId: inv.id });
    return up;
  });
  core2.rpc("mcca.investigations.members", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const who = str(p.identifier, 100, { required: true, label: "Agent" });
    if (p.action === "remove") {
      if (who === inv.lead_identifier) core2.fail("Le référent ne peut pas être retiré (changez d'abord de référent).");
      const m = await store.findOne("orion_investigation_members", { investigation_id: inv.id, identifier: who });
      if (m) await store.remove("orion_investigation_members", m.id);
      await core2.audit(ctx, "mcca_investigation_member", { target: inv.number, details: `Retrait de ${m ? m.name : who}`, refType: "investigation", refId: inv.id });
    } else {
      const m = await addMember(ctx, inv, who);
      await core2.audit(ctx, "mcca_investigation_member", { target: inv.number, details: `Ajout de ${m ? m.name : who}`, refType: "investigation", refId: inv.id });
    }
    return members(inv.id);
  });
  core2.rpc("mcca.investigations.addItem", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const kind = oneOf(p.kind, ITEM_KINDS, "Type d'élément");
    const row = {
      investigation_id: inv.id,
      kind,
      title: str(p.title, 250, { required: true, label: "Intitulé" }),
      body: str(p.body, 5e3, { multiline: true }),
      url: p.url ? url(p.url, { allowedHosts: core2.cfg("Docs.allowedHosts", null) }) : null,
      at: parseWhen(p.at) || core2.now(),
      ref_type: null,
      ref_id: null,
      author_identifier: ctx.identifier,
      author_name: ctx.role.name
    };
    if (kind === "entity") {
      const t = await target(p.refType === "person" ? "person" : "business", p.refId);
      row.ref_type = t.target_type;
      row.ref_id = t.target_id;
      row.title = row.title || t.target_label;
    } else if (p.refType) {
      row.ref_type = oneOf(p.refType, ["warrant", "control", "declaration", "document", "transaction", "case", "sanction", "notice", "snapshot"], "Lien");
      row.ref_id = str(p.refId, 100);
    }
    const it = await store.insert("orion_investigation_items", row);
    await store.update("orion_investigations", inv.id, inv.status === "open" ? { status: "active" } : {});
    await core2.audit(ctx, "mcca_investigation_item", { target: inv.number, details: `${kind} : ${row.title}`, refType: "investigation", refId: inv.id });
    return it;
  });
  core2.rpc("mcca.investigations.removeItem", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const it = await store.get("orion_investigation_items", id(p.itemId));
    if (!it || it.investigation_id !== inv.id) core2.fail("Élément introuvable.");
    await store.remove("orion_investigation_items", it.id);
    await core2.audit(ctx, "mcca_investigation_item", { target: inv.number, details: `Suppression : ${it.title}`, refType: "investigation", refId: inv.id });
    return { ok: true };
  });
  core2.rpc("mcca.investigations.options", { need: "mcca.investigations", devices: PC_WEB10 }, async (ctx) => {
    const rows = await store.find("orion_investigations", { status: ["open", "active"] }, { order: "updated_at DESC", limit: 200 });
    const out = [];
    for (const r of rows) if (await canSee(ctx.role, r)) out.push({ id: r.id, number: r.number, title: r.title, target_label: r.target_label });
    return out;
  });
}

// core/modules/mcca/notes.js
var REF_TYPES2 = ["company", "person", "investigation", "case", "ticket"];
function registerNotes(core2, lib) {
  const { store } = core2;
  async function refLabel(refType, refId) {
    if (refType === "company") {
      const c = await lib.company(refId);
      if (!c) core2.fail("Entreprise introuvable.");
      return c.label;
    }
    if (refType === "person") {
      const ch = await core2.game.getCharacter(refId);
      if (!ch) core2.fail("Personne introuvable.");
      return `${ch.firstname || ""} ${ch.lastname || ""}`.trim();
    }
    if (refType === "investigation") {
      const i = await store.get("orion_investigations", refId);
      return i ? `Enquête ${i.number}` : "";
    }
    if (refType === "case") {
      const c = await lib.safeOne("SELECT number, title FROM orion_cases WHERE id = ? AND deleted = 0", [refId]);
      if (!c) core2.fail("Dossier introuvable.");
      return `Dossier ${c.number}`;
    }
    if (refType === "ticket") {
      const t = await lib.safeOne("SELECT number, subject FROM orion_tickets WHERE id = ? AND deleted = 0", [refId]);
      if (!t) core2.fail("Ticket introuvable.");
      return `Ticket ${t.number}`;
    }
    return "";
  }
  function seer(ctx) {
    const inv = /* @__PURE__ */ new Map();
    return async (n3) => {
      if (n3.visibility === "private" && n3.author_identifier !== ctx.identifier) return false;
      if (n3.ref_type === "investigation") {
        if (ctx.device === "tablet") return false;
        if (!inv.has(n3.ref_id)) inv.set(n3.ref_id, await lib.canSeeInvestigation(ctx.role, n3.ref_id));
        return inv.get(n3.ref_id);
      }
      return true;
    };
  }
  async function loadNote(ctx, noteId) {
    const n3 = await store.get("orion_notes", id(noteId, "Note"));
    if (!n3 || !await seer(ctx)(n3)) core2.fail("Note introuvable.");
    return n3;
  }
  async function mentions(ctx, note) {
    if (note.visibility !== "service") return [];
    const handles = [...new Set([...String(note.body).matchAll(/(?:^|[\s(,;])@([a-z0-9][a-z0-9._-]{1,39})/gi)].map((m) => m[1].toLowerCase().replace(/[.]+$/, "")))].slice(0, 15);
    const out = [];
    for (const handle of handles) {
      const acc = await store.findOne("orion_accounts", { handle });
      if (!acc || acc.identifier === ctx.identifier) continue;
      const r = await lib.isAgent(acc.identifier);
      if (!r) continue;
      if (note.ref_type === "investigation" && !await lib.canSeeInvestigation(r, note.ref_id)) continue;
      out.push({ identifier: r.identifier, name: r.name, handle });
      const where = note.ref_label ? ` (${note.ref_label})` : "";
      await core2.notify(r.identifier, `${ctx.role.name} vous a mentionné${where}`, String(note.body).slice(0, 300), { link: `app:mcca.notes?id=${note.id}` });
    }
    return out;
  }
  core2.rpc("mcca.agents", { need: "mcca", devices: ALL3 }, async () => lib.agents());
  core2.rpc("mcca.notes.list", { need: "mcca.notes", devices: ALL3 }, async (ctx, p) => {
    const where = ["deleted = 0", "(visibility = 'service' OR author_identifier = ?)"];
    const params = [ctx.identifier];
    if (p.refType) {
      where.push("ref_type = ?");
      params.push(oneOf(p.refType, REF_TYPES2, "Rattachement"));
    }
    if (p.refId) {
      where.push("ref_id = ?");
      params.push(str(p.refId, 100));
    }
    if (p.scope === "mine") {
      where.push("author_identifier = ?");
      params.push(ctx.identifier);
    }
    if (p.scope === "private") {
      where.push("visibility = 'private'");
    }
    if (p.scope === "field" || ctx.device === "tablet" && !p.refType) where.push("field = 1");
    if (p.scope === "pinned") where.push("pinned = 1");
    if (p.scope === "mentions") {
      where.push("mentions LIKE ?");
      params.push(`%"${ctx.identifier.replace(/[%_"\\]/g, "")}"%`);
    }
    if (ctx.device === "tablet") where.push("(ref_type IS NULL OR ref_type <> 'investigation')");
    if (p.q) {
      const t = `%${str(p.q, 100)}%`;
      where.push("(body LIKE ? OR ref_label LIKE ? OR author_name LIKE ?)");
      params.push(t, t, t);
    }
    const rows = store.decodeAll("orion_notes", await store.query(`SELECT * FROM orion_notes WHERE ${where.join(" AND ")} ORDER BY pinned DESC, created_at DESC LIMIT 300`, params));
    const see = seer(ctx);
    const out = [];
    for (const n3 of rows) if (await see(n3)) out.push({ ...n3, mine: n3.author_identifier === ctx.identifier });
    return out;
  });
  core2.rpc("mcca.notes.get", { need: "mcca.notes", devices: ALL3 }, async (ctx, p) => loadNote(ctx, p.id));
  core2.rpc("mcca.notes.create", { need: "mcca.notes", devices: ALL3 }, async (ctx, p) => {
    const body = str(p.body, 5e3, { required: true, label: "Note", multiline: true });
    let refType = null, refId = null, label = null;
    if (p.refType) {
      refType = oneOf(p.refType, REF_TYPES2, "Rattachement");
      refId = str(p.refId, 100, { required: true, label: "Fiche" });
      if (refType === "investigation") {
        if (ctx.device === "tablet") core2.fail("Disponible uniquement sur un poste Orion OS.", "device");
        if (!await lib.canSeeInvestigation(ctx.role, refId)) core2.fail("Enquête introuvable.");
      }
      label = await refLabel(refType, refId);
    }
    const n3 = await store.insert("orion_notes", {
      ref_type: refType,
      ref_id: refId,
      ref_label: label,
      body,
      visibility: p.visibility === "private" ? "private" : "service",
      pinned: bool(p.pinned),
      field: bool(p.field) || ctx.device === "tablet",
      author_identifier: ctx.identifier,
      author_name: ctx.role.name,
      mentions: []
    });
    const m = await mentions(ctx, n3);
    if (m.length) await store.update("orion_notes", n3.id, { mentions: m.map((x) => x.identifier) });
    if (refType === "investigation") await core2.audit(ctx, "mcca_investigation_note", { target: label, details: body.slice(0, 200), refType: "investigation", refId });
    return { ...n3, mentions: m.map((x) => x.identifier), mentioned: m };
  });
  core2.rpc("mcca.notes.update", { need: "mcca.notes", devices: ALL3 }, async (ctx, p) => {
    const n3 = await loadNote(ctx, p.id);
    const mine = n3.author_identifier === ctx.identifier;
    const patch = {};
    if (p.body !== void 0 || p.visibility !== void 0) {
      if (!mine) core2.fail("Seul l'auteur peut modifier cette note.");
      if (p.body !== void 0) patch.body = str(p.body, 5e3, { required: true, label: "Note", multiline: true });
      if (p.visibility !== void 0) patch.visibility = p.visibility === "private" ? "private" : "service";
    }
    if (p.pinned !== void 0) {
      if (!mine && n3.visibility !== "service") core2.fail("Note introuvable.");
      patch.pinned = bool(p.pinned);
    }
    if (!Object.keys(patch).length) return n3;
    const up = await store.update("orion_notes", n3.id, patch);
    if (patch.body !== void 0 || patch.visibility === "service") {
      const before = new Set(n3.mentions || []);
      const m = (await mentions(ctx, { ...up, body: up.body })).filter((x) => !before.has(x.identifier));
      if (m.length) return store.update("orion_notes", n3.id, { mentions: [...before, ...m.map((x) => x.identifier)] });
    }
    return up;
  });
  core2.rpc("mcca.notes.delete", { need: "mcca.notes", devices: ALL3 }, async (ctx, p) => {
    const n3 = await loadNote(ctx, p.id);
    if (n3.author_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core2.fail("Seul l'auteur (ou un responsable) peut supprimer cette note.");
    await store.remove("orion_notes", n3.id);
    if (n3.author_identifier !== ctx.identifier) await core2.audit(ctx, "mcca_note_delete", { target: n3.ref_label || "", details: `Note de ${n3.author_name} supprimée`, refType: "note", refId: n3.id });
    return { ok: true };
  });
}

// core/modules/mcca/agenda.js
var KINDS = ["control", "appointment", "meeting", "other"];
var TASK_STATUS = ["todo", "doing", "done", "cancelled"];
function registerAgenda(core2, lib) {
  const { store } = core2;
  const DAY2 = core2.DAY;
  async function deadlines(from, to, { overdue: overdue2 = true } = {}) {
    const now = core2.now();
    const out = [];
    const notices = await store.query("SELECT * FROM orion_notices WHERE deleted = 0 AND state = 'open' AND (due_at BETWEEN ? AND ?" + (overdue2 ? " OR due_at < ?" : "") + ")", overdue2 ? [from, to, now] : [from, to]);
    for (const n3 of notices) out.push({ kind: "notice", id: n3.id, at: Number(n3.due_at), title: `Mise en demeure ${n3.number} à terme`, sub: `${n3.job_label} — ${n3.motif}`, job: n3.job, late: Number(n3.due_at) < now, app: "mcca.notices" });
    const sanctions = await store.query("SELECT * FROM orion_sanctions WHERE deleted = 0 AND status = 'validated' AND (due_at BETWEEN ? AND ?" + (overdue2 ? " OR due_at < ?" : "") + ")", overdue2 ? [from, to, now] : [from, to]);
    for (const s of sanctions) out.push({ kind: "sanction", id: s.id, at: Number(s.due_at), title: `Amende ${s.number} (${fmtMoney(s.amount)})`, sub: s.job_label, job: s.job, late: Number(s.due_at) < now, app: "mcca.sanctions" });
    const lic = await store.query("SELECT * FROM orion_licences WHERE deleted = 0 AND ((state = 'active' AND ends_at BETWEEN ? AND ?) OR (state = 'suspended' AND suspended_until BETWEEN ? AND ?))", [from, to, from, to]);
    for (const l of lic) {
      const at = Number(l.state === "suspended" ? l.suspended_until : l.ends_at);
      out.push({ kind: "licence", id: l.id, at, title: l.state === "suspended" ? `Fin de suspension ${l.number}` : `Licence ${l.number} expire`, sub: l.job_label, job: l.job, late: false, app: "mcca.licences" });
    }
    return out.sort((a, b) => a.at - b.at);
  }
  lib.deadlines = deadlines;
  async function events(ctx, from, to) {
    return store.decodeAll("orion_calendar_events", await store.query(
      "SELECT * FROM orion_calendar_events WHERE deleted = 0 AND starts_at BETWEEN ? AND ? AND (visibility = 'service' OR owner_identifier = ? OR attendees LIKE ?) ORDER BY starts_at ASC LIMIT 500",
      [from, to, ctx.identifier, `%"${ctx.identifier.replace(/[%_"\\]/g, "")}"%`]
    ));
  }
  lib.events = events;
  async function myTasks(ctx, { includeDone = false, tablet = false } = {}) {
    const rows = store.decodeAll("orion_tasks", await store.query(
      `SELECT * FROM orion_tasks WHERE deleted = 0 AND (assignee_identifier = ? OR (assignee_identifier IS NULL AND created_by = ?))${includeDone ? "" : " AND status IN ('todo','doing')"}${tablet ? " AND (ref_type IS NULL OR ref_type <> 'investigation')" : ""}
       ORDER BY due_at IS NULL, due_at ASC, created_at DESC LIMIT 200`,
      [ctx.identifier, ctx.identifier]
    ));
    return rows;
  }
  lib.myTasks = myTasks;
  function range(p) {
    const from = parseWhen(p.from) ?? dayStart(core2.now());
    const to = parseWhen(p.to) ?? from + 7 * DAY2;
    if (to < from || to - from > 62 * DAY2) core2.fail("Période invalide (62 jours maximum).");
    return [dayStart(from), dayStart(to) + DAY2 - 1];
  }
  core2.rpc("mcca.agenda.list", { need: "mcca", devices: PC_WEB10 }, async (ctx, p) => {
    const [from, to] = range(p);
    return {
      from,
      to,
      events: await events(ctx, from, to),
      deadlines: await deadlines(from, to, { overdue: from <= core2.now() }),
      tasks: (await myTasks(ctx)).filter((t) => !t.due_at || t.due_at >= from && t.due_at <= to || t.due_at < core2.now())
    };
  });
  core2.rpc("mcca.agenda.today", { need: "mcca", devices: ALL3 }, async (ctx) => {
    const from = dayStart(core2.now()), to = from + DAY2 - 1;
    const tablet = ctx.device === "tablet";
    return { from, to, events: await events(ctx, from, to), deadlines: await deadlines(from, to), tasks: await myTasks(ctx, { tablet }) };
  });
  core2.rpc("mcca.agenda.save", { need: "mcca.agenda", devices: PC_WEB10 }, async (ctx, p) => {
    const startsAt = parseWhen(p.startsAt);
    if (!startsAt) core2.fail("Date de début invalide.");
    const endsAt = p.endsAt ? parseWhen(p.endsAt) : null;
    if (endsAt && endsAt < startsAt) core2.fail("La fin doit suivre le début.");
    const company = p.job ? await lib.business(p.job) : null;
    const attendees = [];
    for (const a of arr(p.attendees, 20, "Participants")) {
      const r = await lib.isAgent(str(a, 100));
      if (r && !attendees.some((x) => x.identifier === r.identifier)) attendees.push({ identifier: r.identifier, name: r.name });
    }
    const row = {
      title: str(p.title, 200, { required: true, label: "Titre" }),
      kind: oneOf(p.kind || "other", KINDS, "Type"),
      starts_at: startsAt,
      ends_at: endsAt,
      location: str(p.location, 200),
      details: str(p.details, 2e3, { multiline: true }),
      job: company ? company.job : null,
      job_label: company ? company.label : null,
      visibility: p.visibility === "private" ? "private" : "service",
      attendees: attendees.map((a) => a.identifier)
    };
    let ev;
    if (p.id) {
      const cur = await store.get("orion_calendar_events", id(p.id));
      if (!cur) core2.fail("Événement introuvable.");
      if (cur.owner_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core2.fail("Seul l'organisateur peut modifier cet événement.");
      ev = await store.update("orion_calendar_events", cur.id, row);
    } else {
      ev = await store.insert("orion_calendar_events", { ...row, owner_identifier: ctx.identifier, owner_name: ctx.role.name });
    }
    const when = new Date(startsAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
    for (const a of attendees) if (a.identifier !== ctx.identifier) await core2.notify(a.identifier, `Agenda : ${row.title}`, `${when}${row.location ? " — " + row.location : ""} (${ctx.role.name})`, { link: "app:mcca.agenda" });
    return ev;
  });
  core2.rpc("mcca.agenda.delete", { need: "mcca.agenda", devices: PC_WEB10 }, async (ctx, p) => {
    const ev = await store.get("orion_calendar_events", id(p.id));
    if (!ev) core2.fail("Événement introuvable.");
    if (ev.owner_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core2.fail("Seul l'organisateur peut supprimer cet événement.");
    await store.remove("orion_calendar_events", ev.id);
    return { ok: true };
  });
  core2.rpc("mcca.tasks.list", { need: "mcca", devices: ALL3 }, async (ctx, p) => {
    const tablet = ctx.device === "tablet";
    if (p.refType) {
      if (p.refType === "investigation" && (tablet || !await lib.canSeeInvestigation(ctx.role, str(p.refId, 40)))) core2.fail("Enquête introuvable.");
      return store.find("orion_tasks", { ref_type: str(p.refType, 20), ref_id: str(p.refId, 40) }, { order: "created_at DESC", limit: 200 });
    }
    if (p.scope === "service" && !tablet) {
      const rows = store.decodeAll("orion_tasks", await store.query(`SELECT * FROM orion_tasks WHERE deleted = 0${p.includeDone ? "" : " AND status IN ('todo','doing')"} ORDER BY due_at IS NULL, due_at ASC LIMIT 300`));
      const out = [];
      for (const t of rows) if (t.ref_type !== "investigation" || await lib.canSeeInvestigation(ctx.role, t.ref_id)) out.push(t);
      return out;
    }
    return myTasks(ctx, { includeDone: !!p.includeDone, tablet });
  });
  core2.rpc("mcca.tasks.save", { need: "mcca", devices: PC_WEB10 }, async (ctx, p) => {
    const row = {
      title: str(p.title, 200, { required: true, label: "Tâche" }),
      details: str(p.details, 2e3, { multiline: true }),
      priority: oneOf(p.priority || "normal", ["low", "normal", "high"], "Priorité"),
      due_at: p.dueAt ? parseWhen(p.dueAt) : null
    };
    if (p.dueAt && !row.due_at) core2.fail("Échéance invalide.");
    let assignee = null;
    if (p.assignee) {
      assignee = await lib.isAgent(str(p.assignee, 100));
      if (!assignee) core2.fail("Agent assigné invalide.");
    }
    row.assignee_identifier = assignee ? assignee.identifier : null;
    row.assignee_name = assignee ? assignee.name : null;
    let t;
    if (p.id) {
      const cur = await store.get("orion_tasks", id(p.id));
      if (!cur) core2.fail("Tâche introuvable.");
      if (cur.created_by !== ctx.identifier && cur.assignee_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core2.fail("Tâche réservée à son auteur et à la personne assignée.");
      t = await store.update("orion_tasks", cur.id, row);
      if (assignee && assignee.identifier !== cur.assignee_identifier && assignee.identifier !== ctx.identifier) await core2.notify(assignee.identifier, "Tâche assignée", row.title, { link: "app:mcca.agenda?tab=tasks" });
    } else {
      if (p.refType) {
        row.ref_type = oneOf(p.refType, ["investigation", "company", "case", "ticket", "control"], "Rattachement");
        row.ref_id = str(p.refId, 40, { required: true, label: "Référence" });
        if (row.ref_type === "investigation") {
          if (!await lib.canSeeInvestigation(ctx.role, row.ref_id)) core2.fail("Enquête introuvable.");
          const inv = await store.get("orion_investigations", row.ref_id);
          row.ref_label = `Enquête ${inv.number}`;
          if (assignee && !await lib.canSeeInvestigation(assignee, row.ref_id)) core2.fail("Cet agent n'a pas accès à cette enquête confidentielle.");
        } else if (row.ref_type === "company") {
          const c = await lib.business(row.ref_id);
          row.ref_label = c.label;
        } else row.ref_label = str(p.refLabel, 200);
      }
      t = await store.insert("orion_tasks", { ...row, status: "todo", created_by: ctx.identifier, created_name: ctx.role.name });
      if (assignee && assignee.identifier !== ctx.identifier) await core2.notify(assignee.identifier, "Tâche assignée", `${row.title}${row.ref_label ? " — " + row.ref_label : ""} (${ctx.role.name})`, { link: "app:mcca.agenda?tab=tasks" });
    }
    return t;
  });
  core2.rpc("mcca.tasks.status", { need: "mcca", devices: ALL3 }, async (ctx, p) => {
    const t = await store.get("orion_tasks", id(p.id));
    if (!t) core2.fail("Tâche introuvable.");
    if (t.ref_type === "investigation" && ctx.device === "tablet") core2.fail("Disponible uniquement sur un poste Orion OS.", "device");
    if (t.created_by !== ctx.identifier && t.assignee_identifier !== ctx.identifier && !lib.isManager(ctx.role)) {
      if (!(t.ref_type === "investigation" && await lib.canSeeInvestigation(ctx.role, t.ref_id))) core2.fail("Tâche réservée à son auteur et à la personne assignée.");
    }
    const status = oneOf(p.status, TASK_STATUS, "Statut");
    const up = await store.update("orion_tasks", t.id, { status, done_at: status === "done" ? core2.now() : null });
    if (status === "done" && t.created_by !== ctx.identifier) await core2.notify(t.created_by, "Tâche terminée", `${t.title} (${ctx.role.name})`, { link: "app:mcca.agenda?tab=tasks" });
    return up;
  });
  core2.rpc("mcca.tasks.delete", { need: "mcca", devices: PC_WEB10 }, async (ctx, p) => {
    const t = await store.get("orion_tasks", id(p.id));
    if (!t) core2.fail("Tâche introuvable.");
    if (t.created_by !== ctx.identifier && !lib.isManager(ctx.role)) core2.fail("Seul l'auteur peut supprimer cette tâche.");
    await store.remove("orion_tasks", t.id);
    return { ok: true };
  });
}

// core/modules/mcca/home.js
function registerHome(core2, lib) {
  const { store } = core2;
  const DAY2 = core2.DAY;
  const n3 = (v) => Number(v) || 0;
  core2.rpc("mcca.home", { need: "mcca", devices: PC_WEB10 }, async (ctx) => {
    const me = ctx.identifier;
    const now = core2.now();
    const today = dayStart(now);
    const week = await lib.deadlines(today, today + 7 * DAY2 - 1);
    const todayEnd = today + DAY2 - 1;
    const taxes = await lib.safeQuery(
      "SELECT id, job, job_label, week, tax, surcharge, status, missing FROM orion_tax_declarations WHERE deleted = 0 AND missing = 1 AND status <> 'paid' ORDER BY week DESC LIMIT 25"
    );
    const cases = await lib.safeQuery(
      "SELECT id, number, type, title, applicant_name, business_job, status, priority, submitted_at, updated_at FROM orion_cases WHERE deleted = 0 AND assignee_identifier = ? AND status IN ('submitted','review','missing') ORDER BY submitted_at ASC LIMIT 25",
      [me]
    );
    const waitingCases = await lib.safeOne("SELECT COUNT(*) AS c FROM orion_cases WHERE deleted = 0 AND status = 'submitted' AND (assignee_identifier IS NULL OR assignee_identifier = '')");
    const tickets = await lib.safeQuery(
      "SELECT id, number, job, subject, status, last_message_at FROM orion_tickets WHERE deleted = 0 AND assignee_identifier = ? AND status IN ('open','pending') ORDER BY last_message_at DESC LIMIT 25",
      [me]
    );
    const waitingTickets = await lib.safeOne("SELECT COUNT(*) AS c FROM orion_tickets WHERE deleted = 0 AND status = 'open' AND (assignee_identifier IS NULL OR assignee_identifier = '')");
    const subsidies = await lib.safeOne("SELECT COUNT(*) AS c FROM orion_subsidy_requests WHERE deleted = 0 AND status IN ('submitted','review','missing')");
    const tasks = await lib.myTasks(ctx);
    const events = await lib.events(ctx, now - 36e5, today + 7 * DAY2);
    const notesRaw = store.decodeAll("orion_notes", await store.query(
      "SELECT * FROM orion_notes WHERE deleted = 0 AND (visibility = 'service' OR author_identifier = ?) ORDER BY created_at DESC LIMIT 30",
      [me]
    ));
    const notes = [];
    for (const x of notesRaw) {
      if (x.ref_type === "investigation" && !await lib.canSeeInvestigation(ctx.role, x.ref_id)) continue;
      notes.push(x);
      if (notes.length >= 6) break;
    }
    const toReview = await store.query(
      "SELECT id, number, title, author_name, review_requested_at FROM orion_documents WHERE deleted = 0 AND status = 'review' AND author_identifier <> ? AND (reviewer_identifier IS NULL OR reviewer_identifier = ?) ORDER BY review_requested_at ASC LIMIT 20",
      [me, me]
    );
    const myDocs = await store.one("SELECT SUM(status = 'draft') AS drafts, SUM(status = 'approved') AS toSign FROM orion_documents WHERE deleted = 0 AND author_identifier = ?", [me]);
    const myInv = await store.one(
      "SELECT COUNT(DISTINCT i.id) AS c FROM orion_investigations i LEFT JOIN orion_investigation_members m ON m.investigation_id = i.id AND m.deleted = 0 WHERE i.deleted = 0 AND i.status IN ('open','active') AND (i.lead_identifier = ? OR m.identifier = ?)",
      [me, me]
    );
    const stats = await store.one(`SELECT
      (SELECT COUNT(*) FROM orion_notices WHERE deleted = 0 AND state = 'open') AS notices,
      (SELECT COALESCE(SUM(amount), 0) FROM orion_sanctions WHERE deleted = 0 AND status = 'validated') AS unpaid,
      (SELECT COUNT(*) FROM orion_sanctions WHERE deleted = 0 AND status = 'proposed') AS proposed,
      (SELECT COUNT(*) FROM orion_controls WHERE deleted = 0 AND \`at\` >= ?) AS controls30,
      (SELECT COALESCE(SUM(amount), 0) FROM orion_sanctions WHERE deleted = 0 AND status = 'paid' AND paid_at >= ?) AS collected30`, [now - 30 * DAY2, now - 30 * DAY2]);
    const num4 = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "bigint" ? Number(v) : v]));
    return {
      name: ctx.role.name,
      grade: lib.grade(ctx.role),
      now,
      today: week.filter((d) => d.at <= todayEnd || d.late),
      week,
      taxes: taxes.map(num4),
      cases: cases.map(num4),
      waitingCases: n3(waitingCases && waitingCases.c),
      tickets: tickets.map(num4),
      waitingTickets: n3(waitingTickets && waitingTickets.c),
      subsidies: n3(subsidies && subsidies.c),
      tasks,
      events,
      notes,
      toReview: toReview.map(num4),
      drafts: n3(myDocs && myDocs.drafts),
      toSign: n3(myDocs && myDocs.toSign),
      investigations: n3(myInv && myInv.c),
      stats: { notices: n3(stats.notices), unpaid: n3(stats.unpaid), proposed: n3(stats.proposed), controls30: n3(stats.controls30), collected30: n3(stats.collected30) },
      canValidate: core2.has(ctx.role, "mcca.taxWaive")
    };
  });
}

// core/modules/mcca/migrate.js
var LETTER_TEMPLATES = { md: "mise_en_demeure", avert: "avertissement", amende: "amende", impot: "rappel_impot", susp: "suspension_licence", ret: "retrait_licence", libre: "libre" };
var ms2 = (s) => s === null || s === void 0 || s === "" ? null : Number(s) * 1e3;
var year = (s) => new Date(ms2(s) || Date.now()).getFullYear();
var pad = (n3, w) => String(Number(n3) || 0).padStart(w, "0");
var J = (v) => {
  if (v && typeof v === "object") return v;
  try {
    const r = JSON.parse(v || "");
    return r && typeof r === "object" ? r : null;
  } catch {
    return null;
  }
};
function registerMigration2(core2, lib) {
  const { store } = core2;
  async function copy(table2, legacyRows, mapRow) {
    let n3 = 0;
    const ids = /* @__PURE__ */ new Map();
    for (const r of legacyRows) {
      const legacy = String(r.id);
      const ex = await store.findOne(table2, { legacy_id: legacy }, { withDeleted: true });
      if (ex) {
        ids.set(legacy, ex.id);
        continue;
      }
      const row = await mapRow(r);
      if (!row) continue;
      const ins = await store.insert(table2, { ...row, legacy_id: legacy });
      ids.set(legacy, ins.id);
      n3++;
    }
    return { n: n3, ids };
  }
  core2.on("migrate.jdev", async ({ tables = [] } = {}) => {
    const has2 = (t) => tables.includes(t);
    const report = [];
    const rows = async (t, order = "id") => has2(t) ? store.query(`SELECT * FROM \`${t}\` ORDER BY ${order}`) : [];
    const ctrl = await copy("orion_controls", await rows("jdev_irs_controls"), async (r) => ({
      number: `PV-${year(r.at)}-${pad(r.id, 3)}`,
      job: r.job,
      job_label: r.job_label || r.job,
      kind: r.kind === "hyg" ? "hyg" : "fin",
      ctrl_type: r.ctrl_type || "",
      result: r.result || "Conforme",
      transmitted: Number(r.transmitted) === 1,
      at: ms2(r.at) || core2.now(),
      agent_identifier: r.agent_id || "",
      agent_name: r.agent_name || "",
      amount: Number(r.amount) || 0,
      data: J(r.data) || {},
      next_at: ms2(r.next_at),
      created_at: ms2(r.at) || void 0
    }));
    report.push(`${ctrl.n} contrôle(s)`);
    const notices = await copy("orion_notices", await rows("jdev_irs_notices"), async (r) => ({
      number: `MD-${year(r.created_at)}-${pad(r.id, 3)}`,
      job: r.job,
      job_label: r.job_label || r.job,
      control_id: r.control_id ? ctrl.ids.get(String(r.control_id)) || null : null,
      motif: String(r.motif || "").slice(0, 600),
      state: r.state === "failed" ? "failed" : r.state === "open" ? "open" : "done",
      due_at: ms2(r.due_at) || core2.now(),
      created_name: r.created_name || "",
      closed_name: r.closed_name || null,
      closed_at: ms2(r.closed_at),
      created_at: ms2(r.created_at) || void 0
    }));
    report.push(`${notices.n} mise(s) en demeure`);
    const sanc = await copy("orion_sanctions", await rows("jdev_irs_sanctions"), async (r) => ({
      number: `A-${year(r.created_at)}-${pad(r.id, 3)}`,
      job: r.job,
      job_label: r.job_label || r.job,
      control_id: r.control_id ? ctrl.ids.get(String(r.control_id)) || null : null,
      notice_id: r.notice_id ? notices.ids.get(String(r.notice_id)) || null : null,
      motif: String(r.motif || "").slice(0, 600),
      amount: Number(r.amount) || 0,
      status: { pending: "proposed", validated: "validated", paying: "validated", paid: "paid", cancelled: "cancelled" }[r.status] || "proposed",
      due_at: ms2(r.due_at),
      created_name: r.created_name || "",
      decided_name: r.decided_name || null,
      decided_at: ms2(r.decided_at),
      note: r.note || null,
      paid_name: r.paid_name || null,
      paid_at: ms2(r.paid_at),
      paid_how: r.paid_how || null,
      created_at: ms2(r.created_at) || void 0
    }));
    report.push(`${sanc.n} amende(s)`);
    const lic = await copy("orion_licences", await rows("jdev_irs_licences"), async (r) => ({
      number: `L-${pad(r.id, 4)}`,
      job: r.job,
      job_label: r.job_label || r.job,
      holder: r.holder || "",
      event: r.event || "",
      state: ["active", "suspended", "withdrawn"].includes(r.state) ? r.state : "active",
      issued_name: r.issued_name || "",
      issued_at: ms2(r.issued_at) || core2.now(),
      starts_at: ms2(r.starts_at) || core2.now(),
      ends_at: ms2(r.ends_at) || core2.now(),
      suspended_until: ms2(r.suspended_until),
      withdrawn_at: ms2(r.withdrawn_at),
      reason: r.reason || null,
      created_at: ms2(r.issued_at) || void 0
    }));
    const sheets = await copy("orion_competition_sheets", await rows("jdev_irs_licence_sheets"), async (r) => {
      const lid = lic.ids.get(String(r.licence_id));
      if (!lid) return null;
      return {
        licence_id: lid,
        job: r.job,
        title: r.title || "",
        event_at: ms2(r.event_at) || core2.now(),
        received_at: ms2(r.received_at) || core2.now(),
        late: Number(r.late) === 1,
        details: String(r.details || "").slice(0, 1e3),
        sent_name: r.sent_name || "",
        created_at: ms2(r.received_at) || void 0
      };
    });
    report.push(`${lic.n} licence(s), ${sheets.n} fiche(s)`);
    const letters = await copy("orion_documents", await rows("jdev_irs_letters"), async (r) => {
      const html = String(r.body || "").split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
      const at = ms2(r.created_at) || core2.now();
      return {
        number: `C-${year(r.created_at)}-${pad(r.id, 3)}`,
        template: LETTER_TEMPLATES[r.type] || "libre",
        category: "courrier",
        title: String(r.subject || "Courrier").slice(0, 200),
        html,
        status: "signed",
        version: 1,
        public: true,
        locked: true,
        job: r.job,
        job_label: r.job_label || r.job,
        author_name: r.created_name || "",
        signed_name: r.created_name || "",
        signed_grade: "",
        signed_at: at,
        sent_job: r.doc_id ? r.job : null,
        sent_at: r.doc_id ? at : null,
        sent_by: r.doc_id ? r.created_name : null,
        created_at: at
      };
    });
    for (const docId of letters.ids.values()) {
      if (!await store.findOne("orion_document_versions", { document_id: docId })) {
        const d = await store.get("orion_documents", docId);
        if (d) await store.insert("orion_document_versions", { document_id: d.id, version: 1, title: d.title, html: d.html, author_name: d.author_name, note: "Reprise jdev_irs" });
      }
    }
    report.push(`${letters.n} courrier(s)`);
    const budgets = await copy("orion_budgets", await rows("jdev_irs_budget"), async (r) => {
      const start = /^\d{4}-\d{2}-\d{2}$/.test(String(r.start_date)) ? String(r.start_date) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      return {
        label: r.label || "Budget",
        start_date: start,
        end_date: addDays(start, (Number(lib.cfg().budget.days) || 14) - 1),
        status: r.status === "closed" ? "closed" : "open",
        opening: Number(r.opening) || 0,
        items: (J(r.lines) || []).map((l) => ({ label: String(l.label || ""), kind: l.kind === "Recette" ? "Recette" : "Dépense", planned: Number(l.planned) || 0, actual: Number(l.actual) || 0 })),
        misc: (J(r.misc) || []).map((l) => ({ label: String(l.label || ""), amount: Number(l.amount) || 0 })),
        updated_name: r.updated_name || ""
      };
    });
    report.push(`${budgets.n} budget(s)`);
    core2.log.info(`[orion] reprise M.C.C.A jdev_irs : ${report.join(", ")}`);
  });
}

// core/modules/mcca/index.js
async function register6(core2) {
  const lib = createLib(core2);
  registerInvestigations(core2, lib);
  registerEnforcement(core2, lib);
  registerDocuments(core2, lib);
  registerNotes(core2, lib);
  registerAgenda(core2, lib);
  registerHome(core2, lib);
  registerMigration2(core2, lib);
}

// core/modules/devices/index.js
var MIRROR_WHITELIST = ["tax_summary", "company_public", "subsidy_notice", "sanction", "notice", "document"];
var MIRROR_LABELS = {
  tax_summary: "Résumé d'imposition",
  company_public: "Fiche publique entreprise",
  subsidy_notice: "Avis de subvention",
  sanction: "Amende",
  notice: "Mise en demeure",
  document: "Document signé"
};
var MAX_CONTENT = 32e3;
var SYSTEM_ONLY = ["system"];
function coord(v, label) {
  const n3 = Number(v);
  if (!Number.isFinite(n3) || Math.abs(n3) > 2e4) throw Object.assign(new Error(`${label} invalide.`), { expose: true });
  return Math.round(n3 * 1e3) / 1e3;
}
function rot(v) {
  const n3 = Number(v);
  return Number.isFinite(n3) ? Math.round((n3 % 360 + 360) % 360 * 100) / 100 : 0;
}
async function register7(core2) {
  const { store } = core2;
  const maxPc = () => Math.max(1, Math.min(10, Number(core2.cfg("PC.MaxTotal", 2)) || 2));
  const posts = () => store.find("orion_pc_posts", {}, { order: "slot" });
  const screenOf = (pcId) => store.findOne("orion_pc_secondary_screens", { pc_id: pcId });
  async function actorCtx(identifier, need) {
    const who = str(identifier, 100, { required: true, label: "Acteur" });
    const role = await core2.roleOf(who);
    if (!role) core2.fail("Personnage introuvable.");
    if (need && !core2.has(role, need)) core2.fail("Accès refusé.");
    return { identifier: who, device: "pc", role };
  }
  function publicScreen(s, pcById) {
    const pc = pcById.get(s.pc_id);
    return {
      id: s.id,
      pcId: s.pc_id,
      slot: pc ? pc.slot : 1,
      model: s.model,
      x: s.x,
      y: s.y,
      z: s.z,
      rx: s.rx,
      ry: s.ry,
      rz: s.rz,
      hidden: !!s.hidden,
      content: !s.hidden && s.content_kind ? { kind: s.content_kind, label: MIRROR_LABELS[s.content_kind] || s.content_kind, data: s.content, at: s.projected_at } : null
    };
  }
  async function state() {
    const list3 = await posts();
    const byId = new Map(list3.map((p) => [p.id, p]));
    const screens = (await store.find("orion_pc_secondary_screens", {})).filter((s) => byId.has(s.pc_id));
    return {
      posts: list3.map((p) => ({ id: p.id, slot: p.slot, label: p.label, model: p.model, x: p.x, y: p.y, z: p.z, rx: p.rx, ry: p.ry, rz: p.rz, placedBy: p.placed_by, placedName: p.placed_name })),
      screens: screens.map((s) => publicScreen(s, byId)),
      max: maxPc()
    };
  }
  async function publish() {
    if (core2.origin !== "fivem" || typeof globalThis.emit !== "function") return;
    try {
      globalThis.emit("orion_irs:devices:state", await state());
    } catch (e) {
      core2.log.error(`[orion] devices : diffusion de l'état : ${e && e.message || e}`);
    }
  }
  core2.devices = { state, publish, MIRROR_WHITELIST };
  core2.on("ready", publish);
  core2.rpc("devices.pc.list", { need: "mcca", devices: ["pc", "web", "tablet"] }, async () => (await state()).posts);
  core2.rpc("devices.state", { need: "mcca", devices: SYSTEM_ONLY }, async () => state());
  core2.rpc("devices.pc.place", { need: "mcca", devices: SYSTEM_ONLY }, async (_ctx, p) => {
    const ctx = await actorCtx(p.actor, "mcca");
    const row = {
      label: str(p.label, 80) || String(core2.cfg("PC.defaultLabel", "Poste Orion OS")),
      x: coord(p.x, "Position"),
      y: coord(p.y, "Position"),
      z: coord(p.z, "Position"),
      rx: rot(p.rx),
      ry: rot(p.ry),
      rz: rot(p.rz),
      placed_by: ctx.identifier,
      placed_name: ctx.role.name
    };
    const created = await core2.withLock("devices:pc", async () => {
      const list3 = await posts();
      if (list3.length >= maxPc()) core2.fail(`Nombre maximal de postes atteint (${maxPc()}).`);
      const used = new Set(list3.map((x) => Number(x.slot)));
      let slot = 1;
      while (used.has(slot)) slot++;
      const model = str(p.model, 80) || String(core2.cfg(`PC.slots.${slot}.model`, "") || "");
      return store.insert("orion_pc_posts", { ...row, slot, model });
    });
    await core2.audit(ctx, "pc_place", { target: created.label, details: `Poste ${created.slot} posé en ${row.x}, ${row.y}, ${row.z}`, refType: "pc", refId: created.id });
    await publish();
    return created;
  });
  core2.rpc("devices.pc.remove", { need: "any", devices: SYSTEM_ONLY }, async (_ctx, p) => {
    const ctx = await actorCtx(p.actor);
    const post = await store.get("orion_pc_posts", id(p.id, "Poste"));
    if (!post) core2.fail("Poste introuvable.");
    const r = ctx.role;
    if (post.placed_by !== ctx.identifier && !core2.has(r, "mcca.manage") && !r.admin) core2.fail("Seul le poseur, un responsable M.C.C.A ou un administrateur peut retirer ce poste.");
    await store.remove("orion_pc_posts", post.id);
    const scr = await screenOf(post.id);
    if (scr) await store.remove("orion_pc_secondary_screens", scr.id);
    await core2.audit(ctx, "pc_remove", { target: post.label, details: `Poste ${post.slot} retiré`, refType: "pc", refId: post.id });
    await publish();
    return { ok: true, id: post.id };
  });
  core2.rpc("devices.screen.place", { need: "mcca", devices: SYSTEM_ONLY }, async (_ctx, p) => {
    const ctx = await actorCtx(p.actor, "mcca");
    const post = await store.get("orion_pc_posts", id(p.postId, "Poste"));
    if (!post) core2.fail("Poste introuvable.");
    const pos = { x: coord(p.x, "Position"), y: coord(p.y, "Position"), z: coord(p.z, "Position"), rx: rot(p.rx), ry: rot(p.ry), rz: rot(p.rz) };
    const maxFrom = Number(core2.cfg("Screen.maxFromPc", 8)) || 8;
    if (Math.hypot(pos.x - post.x, pos.y - post.y, pos.z - post.z) > maxFrom) core2.fail(`L'écran doit être à moins de ${maxFrom} m du poste.`);
    const model = str(p.model, 80) || String(core2.cfg(`Screen.slots.${post.slot}.model`, "") || "");
    const row = await core2.withLock("devices:screen:" + post.id, () => store.upsertBy("orion_pc_secondary_screens", { pc_id: post.id }, { ...pos, model, hidden: true, content_kind: null, content_ref: null, content: null, projected_by: null, projected_name: null, projected_at: null, placed_by: ctx.identifier }));
    await core2.audit(ctx, "screen_place", { target: post.label, details: "Écran visiteur posé (masqué par défaut)", refType: "pc", refId: post.id });
    await publish();
    return row;
  });
  async function myScreen(ctx, required = true) {
    if (!ctx.postId) core2.fail("Session de poste introuvable.");
    const post = await store.get("orion_pc_posts", String(ctx.postId));
    if (!post) core2.fail("Poste introuvable.");
    const scr = await screenOf(post.id);
    if (!scr && required) core2.fail("Aucun écran visiteur n'est posé pour ce poste.");
    return { post, scr };
  }
  core2.rpc("devices.screen.state", { need: "mcca", devices: ["pc"] }, async (ctx) => {
    const { post, scr } = await myScreen(ctx, false);
    const kinds = MIRROR_WHITELIST.filter((k) => core2.mirror.resolvers.has(k)).map((k) => ({ kind: k, label: MIRROR_LABELS[k] }));
    return {
      post: { id: post.id, label: post.label, slot: post.slot },
      screen: scr ? {
        id: scr.id,
        hidden: !!scr.hidden,
        placedAt: scr.created_at,
        content: scr.content_kind ? { kind: scr.content_kind, label: MIRROR_LABELS[scr.content_kind] || scr.content_kind, refId: scr.content_ref, data: scr.content, by: scr.projected_name, at: scr.projected_at } : null
      } : null,
      kinds
    };
  });
  core2.rpc("devices.screen.hide", { need: "mcca", devices: ["pc"] }, async (ctx, p) => {
    const { post, scr } = await myScreen(ctx);
    const hidden = p.hidden === void 0 ? true : bool(p.hidden);
    await store.update("orion_pc_secondary_screens", scr.id, { hidden });
    await core2.audit(ctx, hidden ? "screen_hide" : "screen_show", { target: post.label, refType: "pc", refId: post.id });
    await publish();
    return { hidden };
  });
  core2.rpc("devices.screen.remove", { need: "mcca", devices: ["pc"] }, async (ctx) => {
    const { post, scr } = await myScreen(ctx);
    await store.remove("orion_pc_secondary_screens", scr.id);
    await core2.audit(ctx, "screen_remove", { target: post.label, refType: "pc", refId: post.id });
    await publish();
    return { ok: true };
  });
  core2.rpc("devices.mirror.project", { need: "mcca", devices: ["pc"] }, async (ctx, p) => {
    const kind = oneOf(String(p.kind || ""), MIRROR_WHITELIST, "Contenu");
    const resolver = core2.mirror.resolvers.get(kind);
    if (!resolver) core2.fail("Ce contenu n'est pas projetable.");
    const refId = str(p.refId, 64, { required: true, label: "Référence" });
    const { post, scr } = await myScreen(ctx);
    const out = await resolver(refId, ctx);
    if (!out || typeof out !== "object") core2.fail("Contenu introuvable ou non projetable (document non signé, brouillon...).");
    const json2 = JSON.stringify(out);
    if (json2.length > MAX_CONTENT) core2.fail("Contenu trop volumineux pour le 2ᵉ écran.");
    const content = JSON.parse(json2);
    await store.update("orion_pc_secondary_screens", scr.id, {
      content_kind: kind,
      content_ref: refId,
      content,
      hidden: false,
      projected_by: ctx.identifier,
      projected_name: ctx.role.name,
      projected_at: core2.now()
    });
    await core2.audit(ctx, "screen_project", { target: post.label, details: `${MIRROR_LABELS[kind]} (${refId})`, refType: kind, refId: refId.slice(0, 26) });
    await publish();
    return { kind, label: MIRROR_LABELS[kind], data: content };
  });
  core2.rpc("devices.mirror.clear", { need: "mcca", devices: ["pc"] }, async (ctx) => {
    const { post, scr } = await myScreen(ctx);
    await store.update("orion_pc_secondary_screens", scr.id, { content_kind: null, content_ref: null, content: null, projected_at: core2.now() });
    await core2.audit(ctx, "screen_clear", { target: post.label, refType: "pc", refId: post.id });
    await publish();
    return { ok: true };
  });
  core2.rpc("devices.mirror.kinds", { need: "mcca", devices: ["pc"] }, async () => MIRROR_WHITELIST.filter((k) => core2.mirror.resolvers.has(k)).map((k) => ({ kind: k, label: MIRROR_LABELS[k] })));
}

// core/modules/index.js
var MODULES = [register, register3, register2, register4, register5, register6, register7];

// core/index.js
var DEVICES = ["pc", "tablet", "web"];
function createCore({ db, game, origin, config, log = console, now = () => Date.now() }) {
  const store = new Store(db, origin, now);
  const core2 = {
    origin,
    store,
    log,
    now,
    config: config || {},
    game: game || snapshotGame(store),
    methods: /* @__PURE__ */ new Map(),
    timers: [],
    hooks: /* @__PURE__ */ new Map(),
    DAY,
    fail,
    OrionError,
    withLock
  };
  core2.cfg = (path, fallback) => {
    let v = core2.config;
    for (const k of String(path).split(".")) {
      if (v == null) break;
      v = v[k];
    }
    return v === void 0 || v === null ? fallback : v;
  };
  core2.reloadConfig = async () => {
    if (origin === "fivem") {
      await store.upsertBy("orion_settings", { k: "config" }, { v: core2.config });
    } else {
      const row = await store.findOne("orion_settings", { k: "config" });
      if (row && row.v) core2.config = row.v;
    }
  };
  const jobsCache = { at: 0, map: /* @__PURE__ */ new Map() };
  core2.jobs = async (force = false) => {
    if (force || now() - jobsCache.at > 6e4) {
      const list3 = await core2.game.listJobs();
      jobsCache.map = new Map(list3.map((j) => [j.name, j]));
      jobsCache.at = now();
    }
    return jobsCache.map;
  };
  core2.roleOf = async (identifier) => {
    if (!identifier) return null;
    const ch = await core2.game.getCharacter(identifier);
    if (!ch) return null;
    const jobs = await core2.jobs();
    return computeRole(ch, core2.config, (name) => jobs.get(name) || null);
  };
  core2.has = has;
  core2.rpc = (name, spec, handler) => {
    if (core2.methods.has(name)) throw new Error(`méthode déjà déclarée : ${name}`);
    core2.methods.set(name, { name, need: spec.need ?? "any", devices: spec.devices || DEVICES, rate: spec.rate || 30, handler });
  };
  const hits = /* @__PURE__ */ new Map();
  core2.call = async (ctx, name, params) => {
    const m = core2.methods.get(name);
    if (!m) return { error: "Fonction inconnue." };
    try {
      if (!ctx || !ctx.identifier) return { error: "Session invalide.", code: "auth" };
      if (ctx.device !== "system" && !m.devices.includes(ctx.device)) {
        return { error: ctx.device === "tablet" ? "Disponible uniquement sur un poste Orion OS." : "Non disponible sur cet appareil.", code: "device" };
      }
      const key = ctx.identifier;
      const t = now();
      let h = hits.get(key);
      if (!h || t - h.start > 1e4) {
        h = { start: t, n: 0 };
        hits.set(key, h);
      }
      if (++h.n > 120) return { error: "Trop de requêtes, patientez quelques secondes.", code: "rate" };
      const role = ctx.device === "system" ? ctx.role : await core2.roleOf(ctx.identifier);
      if (!role) return { error: "Personnage introuvable.", code: "auth" };
      if (!has(role, m.need)) return { error: "Accès refusé.", code: "forbidden" };
      const data = await m.handler({ ...ctx, role }, params && typeof params === "object" ? params : {});
      return { data: data === void 0 ? null : data };
    } catch (e) {
      if (e && e.expose) return { error: e.message, code: e.code };
      log.error(`[orion] ${name} : ${e && e.stack || e}`);
      return { error: "Erreur serveur.", code: "server" };
    }
  };
  core2.on = (event, fn) => {
    if (!core2.hooks.has(event)) core2.hooks.set(event, []);
    core2.hooks.get(event).push(fn);
  };
  core2.emit = async (event, payload) => {
    for (const fn of core2.hooks.get(event) || []) {
      try {
        await fn(payload);
      } catch (e) {
        log.error(`[orion] événement ${event} : ${e && e.stack || e}`);
      }
    }
  };
  core2.audit = async (ctx, action, { target = "", details = "", refType = null, refId = null } = {}) => {
    const r = ctx && ctx.role;
    await store.insert("orion_audit_log", {
      actor_identifier: ctx && ctx.identifier || "system",
      actor_name: r ? r.name : "Système",
      actor_grade: r ? r.governor ? "Gouverneur" : r.service && r.service.gradeLabel || r.gradeLabel || "" : "auto",
      device: ctx && ctx.device || "system",
      action: String(action).slice(0, 60),
      target: String(target || "").slice(0, 200),
      details: String(details || "").slice(0, 1e3),
      ref_type: refType,
      ref_id: refId
    });
    await core2.emit("audit", { ctx, action, target, details, refType, refId });
  };
  core2.SYSTEM = { identifier: "system", device: "system", role: { identifier: "system", name: "Système", citizen: true, perms: {}, governor: true, mcca: true } };
  core2.notify = async (identifier, title, body = "", { link = null, sms = false } = {}) => {
    if (!identifier) return;
    await store.insert("orion_notifications", { identifier, title: String(title).slice(0, 150), body: String(body).slice(0, 1e3), link });
    if (sms) await core2.actions.enqueue("notify", { identifier, title, text: body });
  };
  core2.every = (name, ms3, fn, where = "both") => {
    if (where !== "both" && where !== origin) return;
    core2.timers.push({ name, ms: ms3, fn, last: 0, running: false });
  };
  core2.tick = async () => {
    const t = now();
    for (const tm of core2.timers) {
      if (tm.running || t - tm.last < tm.ms) continue;
      tm.running = true;
      tm.last = tm.ms >= 6e4 ? t + Math.floor(Math.random() * tm.ms * 0.05) : t;
      try {
        await tm.fn();
      } catch (e) {
        log.error(`[orion] tâche ${tm.name} : ${e && e.stack || e}`);
      }
      tm.running = false;
    }
  };
  core2.mirror = { resolvers: /* @__PURE__ */ new Map(), register(kind, fn) {
    core2.mirror.resolvers.set(kind, fn);
  } };
  core2.pdf = null;
  core2.actions = createActions(core2);
  core2.sync = createSync(core2);
  core2.init = async () => {
    for (const d of REGISTRY.values()) await db.execute(d.ddl, []);
    await migrateColumns(store);
    await core2.reloadConfig();
    for (const mod of MODULES) await mod(core2);
    if (origin === "fivem" && !await store.kvGet("migrated.jdev_irs")) {
      const legacy = await store.query("SHOW TABLES LIKE 'jdev_irs_%'");
      if (legacy.length) {
        log.info(`reprise des données jdev_irs (${legacy.length} tables)…`);
        await core2.emit("migrate.jdev", { tables: legacy.map((r) => Object.values(r)[0]) });
      }
      await store.kvSet("migrated.jdev_irs", { at: now() });
    }
    await core2.emit("ready", {});
    if (origin === "vps") core2.every("config", 6e4, core2.reloadConfig, "vps");
  };
  return core2;
}
async function migrateColumns(store) {
  for (const d of REGISTRY.values()) {
    const cols = await store.query(`SHOW COLUMNS FROM \`${d.name}\``);
    const have = new Set(cols.map((c) => c.Field));
    const lines = d.ddl.split("\n");
    for (const c of d.columns) {
      if (have.has(c)) continue;
      const line = lines.find((l) => l.trim().startsWith("`" + c + "`"));
      if (line) await store.db.execute(`ALTER TABLE \`${d.name}\` ADD COLUMN ${line.trim().replace(/,$/, "")}`, []);
    }
  }
}

// adapters/fivem/db.js
var ox = () => global.exports.oxmysql;
function call(fn, sql, params) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`délai SQL dépassé : ${sql.slice(0, 120)}`)), 15e3);
    try {
      ox()[fn](sql, params || [], (res, err) => {
        clearTimeout(timer);
        if (err) reject(new Error(String(err)));
        else resolve(res);
      }, global.GetCurrentResourceName());
    } catch (e) {
      clearTimeout(timer);
      reject(e);
    }
  });
}
function createFivemDb() {
  return {
    async query(sql, params = []) {
      const rows = await call("query", sql, params);
      if (rows === null || rows === void 0) throw new Error(`requête SQL en échec : ${sql.slice(0, 120)}`);
      return Array.isArray(rows) ? rows : [];
    },
    async execute(sql, params = []) {
      const res = await call("query", sql, params);
      if (res === null || res === void 0) throw new Error(`requête SQL en échec : ${sql.slice(0, 120)}`);
      return { affectedRows: res.affectedRows || 0, insertId: res.insertId || 0 };
    }
  };
}

// adapters/fivem/game.js
var RES = () => global.GetCurrentResourceName();
function lua(name, ...args) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Lua ${name} : délai dépassé`)), 2e4);
    try {
      global.exports[RES()][name](...args, (res) => {
        clearTimeout(timer);
        resolve(res);
      });
    } catch (e) {
      clearTimeout(timer);
      reject(e);
    }
  });
}
var list2 = (v) => Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [];
function createFivemGame() {
  return {
    canExecute: true,
    getCharacter: (identifier) => lua("Orion_GetCharacter", identifier).then((c) => c || null),
    listCharacters: () => lua("Orion_ListCharacters").then(list2),
    searchCharacters: (text, limit = 25) => lua("Orion_SearchCharacters", String(text || ""), limit).then(list2),
    listJobs: () => lua("Orion_ListJobs").then((jobs) => list2(jobs).map((j) => ({ ...j, grades: list2(j.grades) }))),
    listEmployees: (job) => lua("Orion_ListEmployees", job).then(list2),
    bankTx: (ownerType, ownerId, since = 0) => lua("Orion_BankTx", ownerType, ownerId, since).then(list2),
    bankTxSince: (since) => lua("Orion_BankTxSince", since).then(list2),
    isOnline: (identifier) => lua("Orion_IsOnline", identifier).then(Boolean),
    /** action = { id, kind, payload } -> { ok, result?, error?, retry? }. Le Lua est idempotent par action.id. */
    executeAction: (action) => lua("Orion_ExecuteAction", action).then((r) => r || { ok: false, error: "pas de réponse", retry: true })
  };
}

// adapters/fivem/entry.js
var RES2 = GetCurrentResourceName();
var sessions = /* @__PURE__ */ new Map();
var core = null;
function luaCall(name, ...args) {
  return new Promise((resolve) => {
    try {
      global.exports[RES2][name](...args, (r) => resolve(r));
    } catch (e) {
      console.error(`[orion_irs] ${name}: ${e}`);
      resolve(null);
    }
  });
}
async function main() {
  const config = await luaCall("Orion_GetConfig");
  const bridge = await luaCall("Orion_GetBridgeConfig") || {};
  config.WebBridge = { ...config.WebBridge || {}, Enabled: !!bridge.Enabled, SyncIntervalSec: bridge.SyncIntervalSec, SnapshotIntervalSec: bridge.SnapshotIntervalSec };
  const game = createFivemGame();
  const c = createCore({
    db: createFivemDb(),
    game,
    origin: "fivem",
    config,
    log: { info: (...a) => console.log("[orion_irs]", ...a), error: (...a) => console.error("^1[orion_irs]^7", ...a), warn: (...a) => console.log("^3[orion_irs]^7", ...a) }
  });
  await c.init();
  core = c;
  global.OrionCore = core;
  startSnapshots(core, game);
  const apiUrl = String(bridge.ApiUrl || "").replace(/\/+$/, "");
  const secret = String(bridge.HmacSecret || "");
  const bridgeOn = !!bridge.Enabled && /^https?:\/\//.test(apiUrl) && secret.length >= 32;
  if (bridge.Enabled && !bridgeOn) core.log.warn("pont web désactivé : ApiUrl (http/https) et HmacSecret (32 caractères min.) requis dans server/bridge_config.lua");
  core.networkStatus = () => ({ mode: bridgeOn ? core.sync.state.online ? "online" : "offline" : "local", lastSync: core.sync.state.lastOk || null });
  function post(path, body) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify(body);
      const ts = String(Math.floor(Date.now() / 1e3));
      const sig = import_node_crypto5.default.createHmac("sha256", secret).update(ts + payload).digest("hex");
      const u = new URL(apiUrl + path);
      const lib = u.protocol === "https:" ? import_node_https.default : import_node_http.default;
      const req = lib.request(u, { method: "POST", timeout: 15e3, headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload), "x-ts": ts, "x-sig": sig } }, (res) => {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", (c2) => {
          data += c2;
          if (data.length > 5e7) req.destroy(new Error("réponse trop grande"));
        });
        res.on("end", () => {
          if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
          try {
            resolve(JSON.parse(data));
          } catch {
            reject(new Error("JSON invalide"));
          }
        });
      });
      req.on("timeout", () => req.destroy(new Error("délai dépassé")));
      req.on("error", reject);
      req.end(payload);
    });
  }
  if (bridgeOn) {
    const every = Math.max(10, Number(bridge.SyncIntervalSec) || 30) * 1e3;
    let wasOnline = null;
    core.every("bridge-sync", every, async () => {
      const ok = await core.sync.push((body) => post("/api/orion/fivem/sync", body));
      if (ok !== wasOnline) core.log.info(ok ? "pont web : connecté au VPS." : `pont web : VPS injoignable (${core.sync.state.lastError}), mode autonome.`);
      wasOnline = ok;
    }, "fivem");
  }
  setInterval(() => {
    core.tick().catch((e) => core.log.error(e));
  }, 1e3);
  core.log.info(`prêt (${bridgeOn ? "mode hybride, VPS " + apiUrl : "mode autonome"}).`);
  emit("orion_irs:coreReady");
}
var identifierOf = (src) => {
  try {
    return global.exports[RES2].Orion_GetIdentifier(src) || null;
  } catch {
    return null;
  }
};
var ctxOf = (src) => {
  const s = sessions.get(String(src)) || {};
  return { identifier: identifierOf(src), device: s.device || "tablet", src: Number(src), postId: s.postId || null, postLabel: s.postLabel || null };
};
onNet("orion_irs:rpc", async (reqId, method, params) => {
  const src = global.source;
  if (!core) return emitNet("orion_irs:rpc:res", src, reqId, { error: "Démarrage en cours, réessayez.", code: "starting" });
  const res = await core.call(ctxOf(src), String(method || ""), params);
  emitNet("orion_irs:rpc:res", src, reqId, res);
});
on("playerDropped", () => {
  sessions.delete(String(global.source));
});
global.exports("Orion_SetSession", (src, sess) => {
  if (!sess) sessions.delete(String(src));
  else sessions.set(String(src), { device: sess.device === "pc" ? "pc" : "tablet", postId: sess.postId || null, postLabel: sess.postLabel || null });
});
global.exports("Orion_RoleOf", (identifier, cb) => {
  if (!core) return cb(false);
  core.roleOf(identifier).then((r) => cb(r || false), () => cb(false));
});
global.exports("Orion_Call", (src, method, params, cb) => {
  if (!core) return cb && cb({ error: "Démarrage en cours." });
  core.call(ctxOf(src), method, params).then((r) => cb && cb(r));
});
global.exports("Orion_SystemCall", (method, params, cb) => {
  if (!core) return cb && cb({ error: "Démarrage en cours." });
  core.call({ ...core.SYSTEM }, method, params).then((r) => cb && cb(r));
});
global.exports("Orion_RefreshCharacter", (identifier) => {
  if (core && core.refreshCharacter) core.refreshCharacter(identifier).catch(() => {
  });
});
global.exports("Orion_Status", (cb) => cb(core ? core.networkStatus() : { mode: "starting" }));
setTimeout(() => {
  main().catch((e) => console.error("^1[orion_irs] démarrage impossible :^7", e && e.stack || e));
}, 500);

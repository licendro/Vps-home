// Tables du domaine « devices » (déclarées avec table() de ../schema.js).
import { table } from '../schema.js';

// Postes Orion OS posés en jeu (/mccapc) : 2 au total (Config.PC.MaxTotal). slot = emplacement 1..N
// (chaque emplacement peut avoir son propre modèle / sa propre texture d'écran, voir config/devices.lua).
table('orion_pc_posts', `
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
  \`placed_name\` VARCHAR(150) NOT NULL DEFAULT ''`, { indexes: ['KEY `slot` (`slot`)'] });

// 2ᵉ écran visiteur rattaché à un poste (un par poste). content = sortie PUBLIQUE d'un resolver core.mirror.
table('orion_pc_secondary_screens', `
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
  \`placed_by\` VARCHAR(100) NOT NULL DEFAULT ''`, { json: ['content'], bool: ['hidden'], indexes: ['KEY `pc` (`pc_id`)'] });

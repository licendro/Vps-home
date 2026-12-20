// Modules métier, chargés dans cet ordre par core.init(). Chacun : export default async function (core) { ... }
import base from './base/index.js';
import fiscal from './fiscal/index.js';
import justice from './justice/index.js';
import citizen from './citizen/index.js';
import analyzer from './analyzer/index.js';
import mcca from './mcca/index.js';
import devices from './devices/index.js';

export const MODULES = [base, justice, fiscal, citizen, analyzer, mcca, devices];

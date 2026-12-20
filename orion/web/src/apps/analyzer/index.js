// Apps du domaine « analyzer » : Financial Analyzer, statistiques, tableaux de bord, autorisations d'accès bancaire.
// Aucune de ces apps ne projette quoi que ce soit sur le 2ᵉ écran visiteur.
import { registerApp } from '../../registry.js';
import { AnalyzerApp } from './analyzer.js';
import { StatsApp, BusinessDashboardApp, GovDashboardApp, BankGrantsApp } from './views.js';

// Analyseur : PC Orion OS et site M.C.C.A uniquement — JAMAIS sur la tablette.
registerApp({ id: 'mcca.analyzer', title: 'Financial Analyzer', icon: 'magnifier', group: 'mcca', need: 'mcca.analyzer', devices: ['pc', 'web'], order: 30, component: AnalyzerApp, size: [1180, 760] });
registerApp({ id: 'mcca.stats', title: 'Statistiques', icon: 'chart', group: 'mcca', need: 'mcca.view', devices: ['pc', 'web'], order: 32, component: StatsApp, size: [1180, 760] });
registerApp({ id: 'business.dashboard', title: 'Tableau de bord', icon: 'trend', group: 'business', need: 'boss', order: 5, component: BusinessDashboardApp, size: [1080, 720] });
registerApp({ id: 'gov.dashboard', title: 'Tableau de bord', icon: 'seal', group: 'gov', need: 'governor', order: 5, component: GovDashboardApp, size: [1080, 720] });
registerApp({ id: 'justice.bankgrants', title: 'Accès bancaires', icon: 'bank', group: 'justice', need: ['judge', 'mcca.bank'], order: 20, component: BankGrantsApp, size: [1000, 660] });

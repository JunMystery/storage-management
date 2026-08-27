import { ModuleTranslations } from '../../types/modules';
import { zhCNAssets } from './modules/assets';
import { zhCNInventory } from './modules/inventory';
import { zhCNProcurement } from './modules/procurement';
import { zhCNAudits } from './modules/audits';
import { zhCNScanner } from './modules/scanner';
import { zhCNUsers } from './modules/users';
import { zhCNTransactions } from './modules/transactions';
import { zhCNDetails } from './modules/details';

export const zhCNModules: ModuleTranslations = {
  assets: zhCNAssets,
  inventory: zhCNInventory,
  procurement: zhCNProcurement,
  audits: zhCNAudits,
  scanner: zhCNScanner,
  users: zhCNUsers,
  transactions: zhCNTransactions,
  details: zhCNDetails,
};

import { ModuleTranslations } from '../../types/modules';
import { frAssets } from './modules/assets';
import { frInventory } from './modules/inventory';
import { frProcurement } from './modules/procurement';
import { frAudits } from './modules/audits';
import { frScanner } from './modules/scanner';
import { frUsers } from './modules/users';
import { frTransactions } from './modules/transactions';
import { frDetails } from './modules/details';

export const frModules: ModuleTranslations = {
  assets: frAssets,
  inventory: frInventory,
  procurement: frProcurement,
  audits: frAudits,
  scanner: frScanner,
  users: frUsers,
  transactions: frTransactions,
  details: frDetails,
};

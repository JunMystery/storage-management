import { ModuleTranslations } from '../../types/modules';
import { jaAssets } from './modules/assets';
import { jaInventory } from './modules/inventory';
import { jaProcurement } from './modules/procurement';
import { jaAudits } from './modules/audits';
import { jaScanner } from './modules/scanner';
import { jaUsers } from './modules/users';
import { jaTransactions } from './modules/transactions';
import { jaDetails } from './modules/details';

export const jaModules: ModuleTranslations = {
  assets: jaAssets,
  inventory: jaInventory,
  procurement: jaProcurement,
  audits: jaAudits,
  scanner: jaScanner,
  users: jaUsers,
  transactions: jaTransactions,
  details: jaDetails,
};

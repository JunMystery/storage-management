import { ModuleTranslations } from '../../types/modules';
import { deAssets } from './modules/assets';
import { deInventory } from './modules/inventory';
import { deProcurement } from './modules/procurement';
import { deAudits } from './modules/audits';
import { deScanner } from './modules/scanner';
import { deUsers } from './modules/users';
import { deTransactions } from './modules/transactions';
import { deDetails } from './modules/details';

export const deModules: ModuleTranslations = {
  assets: deAssets,
  inventory: deInventory,
  procurement: deProcurement,
  audits: deAudits,
  scanner: deScanner,
  users: deUsers,
  transactions: deTransactions,
  details: deDetails,
};

import { ModuleTranslations } from '../../types/modules';
import { viAssets } from './modules/assets';
import { viInventory } from './modules/inventory';
import { viCatalog } from './modules/catalog';
import { viProcurement } from './modules/procurement';
import { viAudits } from './modules/audits';
import { viScanner } from './modules/scanner';
import { viUsers } from './modules/users';
import { viTransactions } from './modules/transactions';
import { viDetails } from './modules/details';

export const viModules: ModuleTranslations = {
  assets: viAssets,
  inventory: viInventory,
  catalog: viCatalog,
  procurement: viProcurement,
  audits: viAudits,
  scanner: viScanner,
  users: viUsers,
  transactions: viTransactions,
  details: viDetails,
};

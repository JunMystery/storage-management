import { ModuleTranslations } from '../../types/modules';
import { zhTWAssets } from './modules/assets';
import { zhTWInventory } from './modules/inventory';
import { zhTWProcurement } from './modules/procurement';
import { zhTWAudits } from './modules/audits';
import { zhTWScanner } from './modules/scanner';
import { zhTWUsers } from './modules/users';
import { zhTWTransactions } from './modules/transactions';
import { zhTWDetails } from './modules/details';

export const zhTWModules: ModuleTranslations = {
  assets: zhTWAssets,
  inventory: zhTWInventory,
  procurement: zhTWProcurement,
  audits: zhTWAudits,
  scanner: zhTWScanner,
  users: zhTWUsers,
  transactions: zhTWTransactions,
  details: zhTWDetails,
};

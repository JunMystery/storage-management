import { ModuleTranslations } from '../../types/modules';
import { viAssets } from './modules/assets';
import { viInventory } from './modules/inventory';
import { viCatalog } from './modules/catalog';
import { viCategories } from './modules/categories';
import { viProcurement } from './modules/procurement';
import { viAudits } from './modules/audits';
import { viScanner } from './modules/scanner';
import { viUsers } from './modules/users';
import { viTransactions } from './modules/transactions';
import { viDetails } from './modules/details';
import { viVendors } from './modules/vendors';
import { viPutaway } from './modules/putaway';
import { viDepartment } from './modules/department';
import { viAccount } from './modules/account';

export const viModules: ModuleTranslations = {
  assets: viAssets,
  inventory: viInventory,
  catalog: viCatalog,
  categories: viCategories,
  procurement: viProcurement,
  audits: viAudits,
  scanner: viScanner,
  users: viUsers,
  transactions: viTransactions,
  details: viDetails,
  vendors: viVendors,
  putaway: viPutaway,
  department: viDepartment,
  account: viAccount,
};

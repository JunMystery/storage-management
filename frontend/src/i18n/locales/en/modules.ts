import { ModuleTranslations } from '../../types/modules';
import { enAssets } from './modules/assets';
import { enInventory } from './modules/inventory';
import { enCatalog } from './modules/catalog';
import { enCategories } from './modules/categories';
import { enProcurement } from './modules/procurement';
import { enAudits } from './modules/audits';
import { enScanner } from './modules/scanner';
import { enUsers } from './modules/users';
import { enTransactions } from './modules/transactions';
import { enDetails } from './modules/details';
import { enVendors } from './modules/vendors';
import { enPutaway } from './modules/putaway';
import { enDepartment } from './modules/department';
import { enAccount } from './modules/account';

export const enModules: ModuleTranslations = {
  assets: enAssets,
  inventory: enInventory,
  catalog: enCatalog,
  categories: enCategories,
  procurement: enProcurement,
  audits: enAudits,
  scanner: enScanner,
  users: enUsers,
  transactions: enTransactions,
  details: enDetails,
  vendors: enVendors,
  putaway: enPutaway,
  department: enDepartment,
  account: enAccount,
};

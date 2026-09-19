import { AssetsTranslations } from './modules/assets';
import { InventoryTranslations } from './modules/inventory';
import { ProcurementTranslations } from './modules/procurement';
import { AuditsTranslations } from './modules/audits';
import { ScannerTranslations } from './modules/scanner';
import { UsersTranslations } from './modules/users';
import { TransactionsTranslations } from './modules/transactions';
import { DetailsTranslations } from './modules/details';
import { CatalogTranslations } from './modules/catalog';
import { CategoriesTranslations } from './modules/categories';
import { VendorsTranslations } from './modules/vendors';
import { PutawayTranslations } from './modules/putaway';
import { DepartmentTranslations } from './modules/department';
import { AccountTranslations } from './modules/account';

export interface ModuleTranslations {
  assets: AssetsTranslations;
  inventory: InventoryTranslations;
  catalog: CatalogTranslations;
  categories: CategoriesTranslations;
  procurement: ProcurementTranslations;
  audits: AuditsTranslations;
  vendors: VendorsTranslations;
  scanner: ScannerTranslations;
  users: UsersTranslations;
  transactions: TransactionsTranslations;
  details: DetailsTranslations;
  putaway: PutawayTranslations;
  department: DepartmentTranslations;
  account: AccountTranslations;
}

export * from './modules/assets';
export * from './modules/inventory';
export * from './modules/catalog';
export * from './modules/categories';
export * from './modules/procurement';
export * from './modules/audits';
export * from './modules/vendors';
export * from './modules/scanner';
export * from './modules/users';
export * from './modules/transactions';
export * from './modules/details';
export * from './modules/putaway';
export * from './modules/department';
export * from './modules/account';

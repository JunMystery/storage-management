export type CategoryClassification = 'equipment' | 'consumable' | 'spares' | 'tools' | 'general';

export interface AttributeSchemaDef {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  options?: string[];
  unit?: string;
  required?: boolean;
}

export interface Category {
  id: string;
  parent_id?: string;
  code: string;
  name: string;
  classification: CategoryClassification;
  level_depth: number;
  id_path: string;
  name_path: string;
  sort_order: number;
  icon?: string;
  attributes_schema_json?: string;
  item_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryTreeNode extends Category {
  children?: CategoryTreeNode[];
}

export interface CreateCategoryRequest {
  parent_id?: string;
  code: string;
  name: string;
  classification: CategoryClassification;
  sort_order?: number;
  icon?: string;
  attributes_schema_json?: string;
}

export interface UpdateCategoryRequest {
  parent_id?: string;
  code?: string;
  name?: string;
  classification?: CategoryClassification;
  sort_order?: number;
  icon?: string;
  attributes_schema_json?: string;
}

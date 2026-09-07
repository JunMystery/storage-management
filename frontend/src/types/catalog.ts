export interface CreateCatalogItemPayload {
  sku: string;
  name: string;
  category: string;
  is_serialized: boolean;
  unit_of_measure: string;
  package_unit?: string;
  package_size?: number;
  min_stock_alert: number;
  max_stock_level: number;
  manufacturer?: string;
  model_name?: string;
  device_type?: string;
  form_factor_u?: number;
  power_watts?: number;
  specs_template?: string;
}

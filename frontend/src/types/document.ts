export interface DocumentTemplate {
  id: string;
  code: string;
  name: string;
  template_type: string;
  xml_content: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RenderedDocumentResponse {
  transfer_id: string;
  transfer_number: string;
  xml_content: string;
  print_html: string;
}

export interface WarrantyDispatchResponse {
  asset_id: string;
  asset_tag: string;
  status: string;
  xml_content: string;
  print_html: string;
  ticket_number: string;
  expected_return_date?: string;
}

export interface DocumentTemplatePreset {
  id: string;
  template_code: string;
  slot_number: number;
  name: string;
  xml_content: string;
  created_at: string;
  updated_at: string;
}

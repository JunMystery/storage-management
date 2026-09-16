export interface Vendor {
  id: string;
  code: string;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  support_portal_url?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface CreateVendorPayload {
  code: string;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  support_portal_url?: string;
  notes?: string;
  is_active?: boolean;
}

export interface UpdateVendorPayload {
  code?: string;
  name?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  support_portal_url?: string;
  notes?: string;
  is_active?: boolean;
}

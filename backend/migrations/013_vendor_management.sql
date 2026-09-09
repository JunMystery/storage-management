-- Migration 013: Vendor Management Enhancements & Seed Data

-- Add updated_at column to vendors if not present
ALTER TABLE vendors ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Seed Enterprise IT & Datacenter Vendors
INSERT OR IGNORE INTO vendors (id, code, name, contact_person, email, phone, support_portal_url, notes, is_active)
VALUES
    ('vend-dell-001', 'VEND-DELL', 'Dell Technologies Inc.', 'Michael Scott', 'enterprise-support@dell.com', '+1-800-456-3355', 'https://www.dell.com/support', 'Primary server & storage OEM partner', 1),
    ('vend-cisco-002', 'VEND-CISCO', 'Cisco Systems, Inc.', 'Sarah Connor', 'tac-support@cisco.com', '+1-800-553-2447', 'https://www.cisco.com/c/en/us/support', 'Core & spine-leaf datacenter switching', 1),
    ('vend-hpe-003', 'VEND-HPE', 'Hewlett Packard Enterprise', 'Arthur Dent', 'pointnext@hpe.com', '+1-800-633-3600', 'https://support.hpe.com', 'Compute clusters and ProLiant platforms', 1),
    ('vend-schneider-004', 'VEND-SCHNEIDER', 'Schneider Electric / APC', 'James Gordon', 'apc-service@se.com', '+1-800-800-4272', 'https://www.apc.com/support', 'Rack enclosures, UPS, and PDU distribution', 1),
    ('vend-intel-005', 'VEND-INTEL', 'Intel Corporation', 'Gordon Moore', 'datacenter-support@intel.com', '+1-800-628-8686', 'https://www.intel.com/content/www/us/en/support', 'Xeon processors, Optane and enterprise NICs', 1),
    ('vend-supermicro-006', 'VEND-SUPERMICRO', 'Super Micro Computer, Inc.', 'Charles Liang', 'support@supermicro.com', '+1-408-503-8000', 'https://www.supermicro.com/support', 'GPU high-density compute appliances', 1),
    ('vend-mellanox-007', 'VEND-MELLANOX', 'NVIDIA Mellanox Networking', 'Jensen Huang', 'networking-support@nvidia.com', '+1-866-684-3421', 'https://network.nvidia.com/support', 'InfiniBand & 100G/400G ConnectX adapters', 1);

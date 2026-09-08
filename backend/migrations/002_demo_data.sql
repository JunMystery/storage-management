-- ============================================================================
-- Realistic Datacenter Demo Dataset: Locations, Assets, Consumables & Orders
-- ============================================================================

-- 1. Facility & Topology Hierarchy
INSERT OR IGNORE INTO locations (id, parent_id, name, location_type, code, barcode, level_depth, sort_order, id_path, name_path, capacity_total, capacity_used, is_active) VALUES
('loc-fac-1', NULL, 'US-WEST Data Center Alpha', 'facility', 'DC-ALPHA', 'LOC-FAC-001', 0, 1, '/loc-fac-1', 'US-WEST Data Center Alpha', 1000, 12, 1),
('loc-room-1', 'loc-fac-1', 'Server Room 1 (Production)', 'room', 'SR-101', 'LOC-RM-001', 1, 1, '/loc-fac-1/loc-room-1', 'US-WEST Data Center Alpha / Server Room 1 (Production)', 500, 10, 1),
('loc-room-2', 'loc-fac-1', 'Staging & Parts Depot', 'cage', 'STG-01', 'LOC-RM-002', 1, 2, '/loc-fac-1/loc-room-2', 'US-WEST Data Center Alpha / Staging & Parts Depot', 200, 2, 1),
('loc-row-a', 'loc-room-1', 'Row A (Compute Cluster)', 'row', 'ROW-A', 'LOC-RW-001', 2, 1, '/loc-fac-1/loc-room-1/loc-row-a', 'US-WEST Data Center Alpha / Server Room 1 (Production) / Row A (Compute Cluster)', 126, 8, 1),
('loc-row-b', 'loc-room-1', 'Row B (Storage & Core)', 'row', 'ROW-B', 'LOC-RW-002', 2, 2, '/loc-fac-1/loc-room-1/loc-row-b', 'US-WEST Data Center Alpha / Server Room 1 (Production) / Row B (Storage & Core)', 84, 8, 1),
('loc-rack-a01', 'loc-row-a', 'Rack A01 (42U)', 'rack', 'RCK-A01', 'LOC-RK-A01', 3, 1, '/loc-fac-1/loc-row-a/loc-rack-a01', 'US-WEST Data Center Alpha / Server Room 1 (Production) / Row A (Compute Cluster) / Rack A01 (42U)', 42, 9, 1),
('loc-rack-a02', 'loc-row-a', 'Rack A02 (42U)', 'rack', 'RCK-A02', 'LOC-RK-A02', 3, 2, '/loc-fac-1/loc-row-a/loc-rack-a02', 'US-WEST Data Center Alpha / Server Room 1 (Production) / Row A (Compute Cluster) / Rack A02 (42U)', 42, 4, 1),
('loc-rack-b01', 'loc-row-b', 'Rack B01 (42U)', 'rack', 'RCK-B01', 'LOC-RK-B01', 3, 1, '/loc-fac-1/loc-row-b/loc-rack-b01', 'US-WEST Data Center Alpha / Server Room 1 (Production) / Row B (Storage & Core) / Rack B01 (42U)', 42, 8, 1),
('loc-shelf-s1', 'loc-room-2', 'Shelf S1 - Optical Transceivers', 'shelf', 'SH-01', 'LOC-SH-001', 2, 1, '/loc-fac-1/loc-room-2/loc-shelf-s1', 'US-WEST Data Center Alpha / Staging & Parts Depot / Shelf S1 - Optical Transceivers', 50, 2, 1),
('loc-shelf-s2', 'loc-room-2', 'Shelf S2 - Storage & SSDs', 'shelf', 'SH-02', 'LOC-SH-002', 2, 2, '/loc-fac-1/loc-room-2/loc-shelf-s2', 'US-WEST Data Center Alpha / Staging & Parts Depot / Shelf S2 - Storage & SSDs', 50, 1, 1),
('loc-bin-b01', 'loc-room-2', 'Bin B01 - Patch Cables', 'bin', 'BIN-01', 'LOC-BN-001', 2, 3, '/loc-fac-1/loc-room-2/loc-bin-b01', 'US-WEST Data Center Alpha / Staging & Parts Depot / Bin B01 - Patch Cables', 100, 2, 1);

-- 2. Serialized Hardware Assets & 42U Rack Allocations
INSERT OR IGNORE INTO assets (id, category_id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, location_id, rack_unit_start, rack_unit_height, rack_face, status, condition, warranty_expiry, notes) VALUES
-- Rack A01 (Row A - Compute)
('ast-101', 'cat-cmp-srv', 'TAG-10001', 'SN-DELL-R750-001', 'BC-AST-10001', 'Dell Technologies', 'PowerEdge R750 (2x Xeon Gold 6338, 512GB)', 'server', 2, 'loc-rack-a01', 1, 2, 'front', 'deployed', 'new', '2028-06-30', 'Primary Kubernetes Worker Node 01'),
('ast-102', 'cat-cmp-srv', 'TAG-10002', 'SN-DELL-R750-002', 'BC-AST-10002', 'Dell Technologies', 'PowerEdge R750 (2x Xeon Gold 6338, 512GB)', 'server', 2, 'loc-rack-a01', 3, 2, 'front', 'deployed', 'new', '2028-06-30', 'Primary Kubernetes Worker Node 02'),
('ast-103', 'cat-cmp-srv', 'TAG-10003', 'SN-HPE-DL380-001', 'BC-AST-10003', 'HPE', 'ProLiant DL380 Gen10 Plus (2x EPYC 7763)', 'server', 2, 'loc-rack-a01', 5, 2, 'front', 'deployed', 'good', '2027-12-31', 'Database Cluster Host A'),
('ast-104', 'cat-net-sw',  'TAG-10004', 'SN-ARISTA-7050-01', 'BC-AST-10004', 'Arista Networks', '7050SX3-48YC8 48x 25G SFP28 + 8x 100G Spine', 'switch', 1, 'loc-rack-a01', 41, 1, 'front', 'deployed', 'new', '2029-01-15', 'Top-of-Rack Switch A01-Spine1'),
('ast-105', 'cat-fac-pwr', 'TAG-10005', 'SN-APC-3000VA-01', 'BC-AST-10005', 'APC Schneider', 'Smart-UPS SRT 3000VA RM 208V', 'pdu', 2, 'loc-rack-a01', 39, 2, 'front', 'deployed', 'good', '2026-11-20', 'Rack A01 Primary Redundant UPS'),

-- Rack A02 (Row A - Compute)
('ast-106', 'cat-cmp-srv', 'TAG-10006', 'SN-DELL-R750-003', 'BC-AST-10006', 'Dell Technologies', 'PowerEdge R750 (2x Xeon Gold 6338, 512GB)', 'server', 2, 'loc-rack-a02', 1, 2, 'front', 'deployed', 'new', '2028-06-30', 'Primary Kubernetes Worker Node 03'),
('ast-107', 'cat-cmp-srv', 'TAG-10007', 'SN-CSCO-UCS-001', 'BC-AST-10007', 'Cisco', 'UCS C220 M6 Rack Server (1U Dual Xeon)', 'server', 1, 'loc-rack-a02', 3, 1, 'front', 'deployed', 'good', '2027-09-15', 'Edge Gateway Ingress Router'),
('ast-108', 'cat-net-sw',  'TAG-10008', 'SN-ARISTA-7050-02', 'BC-AST-10008', 'Arista Networks', '7050SX3-48YC8 48x 25G SFP28 + 8x 100G Spine', 'switch', 1, 'loc-rack-a02', 41, 1, 'front', 'deployed', 'new', '2029-01-15', 'Top-of-Rack Switch A02-Spine2'),

-- Rack B01 (Row B - Storage)
('ast-109', 'cat-cmp-str', 'TAG-10009', 'SN-NETAPP-A400-01', 'BC-AST-10009', 'NetApp', 'AFF A400 All-Flash Array Controller (4U NVMe)', 'storage', 4, 'loc-rack-b01', 1, 4, 'front', 'deployed', 'new', '2028-10-10', 'SAN Central Block Storage Pool'),
('ast-110', 'cat-cmp-str', 'TAG-10010', 'SN-PURE-FLASHA-01', 'BC-AST-10010', 'Pure Storage', 'FlashArray//X50R3 DirectFlash 24x 18.3TB', 'storage', 3, 'loc-rack-b01', 5, 3, 'front', 'deployed', 'new', '2029-03-01', 'Fast Tier-0 NVMe Analytics Storage'),
('ast-111', 'cat-net-sw',  'TAG-10011', 'SN-CSCO-N9K-001', 'BC-AST-10011', 'Cisco Systems', 'Nexus 93180YC-FX3 48p 1/10/25G SFP28 + 6p 100G', 'switch', 1, 'loc-rack-b01', 41, 1, 'front', 'deployed', 'new', '2028-04-18', 'Core SAN Interconnect Switch'),

-- Unassigned Assets in Staging Depot
('ast-112', 'cat-cmp-srv', 'TAG-10012', 'SN-DELL-R650-SPARE', 'BC-AST-10012', 'Dell Technologies', 'PowerEdge R650 1U Compute (Cold Spare)', 'server', 1, 'loc-room-2', NULL, 1, 'front', 'in_stock', 'new', '2028-12-01', 'Hot standby spare server'),
('ast-113', 'cat-cmp-srv', 'TAG-10013', 'SN-INTEL-NIC-100G', 'BC-AST-10013', 'Intel', 'E810-CQDA2 Dual-Port 100GbE PCIe Adapter', 'other', 1, 'loc-shelf-s2', NULL, 1, 'front', 'in_stock', 'new', '2027-05-10', 'Unboxed spare NIC card');

-- 3. Consumables & Stock Inventory SKUs
INSERT OR IGNORE INTO items (id, sku, name, category, category_id, is_serialized, unit_of_measure, min_stock_alert, max_stock_level) VALUES
('item-101', 'SFP-10G-SR', '10GBASE-SR SFP+ 850nm 300m Multi-Mode Transceiver', 'Transceivers', 'cat-net-xcvr', 0, 'pcs', 10, 100),
('item-102', 'SFP-25G-SR', '25GBASE-SR SFP28 850nm 100m Optical Module', 'Transceivers', 'cat-net-xcvr', 0, 'pcs', 15, 120),
('item-103', 'QSFP-100G-SR4', '100GBASE-SR4 QSFP28 850nm 100m MPO Transceiver', 'Transceivers', 'cat-net-xcvr', 0, 'pcs', 5, 40),
('item-104', 'CAB-FIBER-LC-5M', 'LC to LC Duplex OM4 Multimode Fiber Patch Cable 5m', 'Fiber Optics', 'cat-net-cab', 0, 'pcs', 25, 200),
('item-105', 'CAB-CAT6A-3M', 'Cat6A Shielded RJ45 Gigabit Ethernet Patch Cable 3m', 'Copper Cables', 'cat-net-cab', 0, 'pcs', 30, 250),
('item-106', 'SSD-SATA-960G', 'Enterprise 960GB SATA 2.5" Read-Intensive Hot-Swap SSD', 'Storage Drives', 'cat-cmp-drv', 0, 'pcs', 8, 50),
('item-107', 'C13-C14-2M', 'IEC 60320 C13 to C14 PDU Heavy-Duty Power Cord 2m 10A', 'Power & PDU', 'cat-fac-pwr', 0, 'pcs', 20, 150),
('item-108', 'CAGE-NUT-M6-100PK', 'M6 Server Rack Cage Nuts & Screws Kit (Pack of 100)', 'Hardware Mounting', 'cat-fac-pwr', 0, 'packs', 4, 30);

-- Master Catalog Hardware Blueprints
INSERT OR IGNORE INTO items (id, sku, name, category, category_id, is_serialized, unit_of_measure, manufacturer, model_name, device_type, form_factor_u, power_watts, specs_template) VALUES
('item-sw-1', 'CISCO-C9300-48P', 'Cisco Catalyst 9300 48-Port PoE+ Switch', 'Switch', 'cat-net-sw', 1, 'pcs', 'Cisco Systems', 'Catalyst 9300 48P', 'switch', 1, 715, '48x 1G PoE+ (437W), Modular Uplinks, StackWise-480'),
('item-sw-2', 'ARISTA-7050SX3', 'Arista 7050SX3 48x 25G SFP28 + 8x 100G QSFP28', 'Switch', 'cat-net-sw', 1, 'pcs', 'Arista Networks', '7050SX3-48YC8 48x 25G SFP28 + 8x 100G Spine', 'switch', 1, 350, '48x 25GbE SFP28, 8x 100GbE QSFP28, Wire-speed L2/L3'),
('item-srv-1', 'DELL-R750-2U', 'Dell PowerEdge R750 2U Rackmount Server', 'Rackmount Server', 'cat-cmp-srv', 1, 'pcs', 'Dell Technologies', 'PowerEdge R750 (2x Xeon Gold 6338, 512GB)', 'server', 2, 800, 'Dual Xeon Gold 6338, 512GB DDR4-3200, 8x 2.5 NVMe/SAS'),
('item-srv-2', 'HPE-DL380-GEN10', 'HPE ProLiant DL380 Gen10 Plus Server', 'Rackmount Server', 'cat-cmp-srv', 1, 'pcs', 'HPE', 'ProLiant DL380 Gen10 Plus (2x EPYC 7763)', 'server', 2, 800, 'Dual AMD EPYC 7763 64C, 512GB ECC RAM, FlexibleLOM');

-- Link existing deployed assets to their respective catalog blueprints
UPDATE assets SET item_id = 'item-sw-2' WHERE model_name LIKE '7050SX3%';
UPDATE assets SET item_id = 'item-srv-1' WHERE model_name LIKE '%R750%';
UPDATE assets SET item_id = 'item-srv-2' WHERE model_name LIKE '%DL380%';

-- 4. Item Stock Balances in Storage Depot
INSERT OR IGNORE INTO consumable_balances (id, item_id, location_id, quantity_on_hand, quantity_reserved) VALUES
('bal-101', 'item-101', 'loc-shelf-s1', 48, 0),
('bal-102', 'item-102', 'loc-shelf-s1', 8, 0),  -- Low stock alert (min: 15)
('bal-103', 'item-103', 'loc-shelf-s1', 14, 0),
('bal-104', 'item-104', 'loc-bin-b01', 82, 0),
('bal-105', 'item-105', 'loc-bin-b01', 19, 0),  -- Low stock alert (min: 30)
('bal-106', 'item-106', 'loc-shelf-s2', 6, 0),  -- Low stock alert (min: 8)
('bal-107', 'item-107', 'loc-room-2', 64, 0),
('bal-108', 'item-108', 'loc-room-2', 12, 0);

-- 5. Invoices & Procurement Orders
INSERT OR IGNORE INTO invoices (id, invoice_number, invoice_type, entity_name, total_amount, tax_amount, currency, payment_status, issue_date, due_date, notes) VALUES
('inv-101', 'INV-ODI-98421', 'vendor_purchase', 'OpticsDirect International Corp', 4850.00, 0.00, 'USD', 'paid', '2026-08-10', '2026-09-10', 'Invoiced for Q1 transceivers batch'),
('inv-102', 'INV-DELL-55201', 'vendor_purchase', 'Dell Enterprise Solutions', 12400.00, 0.00, 'USD', 'unpaid', '2026-08-22', '2026-09-22', 'Invoiced for replacement enterprise SSDs');

INSERT OR IGNORE INTO orders (id, order_number, order_type, status, invoice_id, notes) VALUES
('po-101', 'PO-2026-001', 'inbound_po', 'completed', 'inv-101', 'Q1 high-speed 25G and 100G transceivers stock replenishment'),
('po-102', 'PO-2026-002', 'inbound_po', 'approved', 'inv-102', 'Spare enterprise hot-swap NVMe SSD drives and compute expansion'),
('po-103', 'PO-2026-003', 'inbound_po', 'pending_approval', NULL, 'Shielded Cat6A and OM4 fiber patch cords order');

INSERT OR IGNORE INTO order_items (id, order_id, item_id, quantity_requested, quantity_fulfilled, unit_price, subtotal, status) VALUES
('poi-101', 'po-101', 'item-102', 30, 30, 95.00, 2850.00, 'fulfilled'),
('poi-102', 'po-101', 'item-103', 8, 8, 250.00, 2000.00, 'fulfilled'),
('poi-103', 'po-102', 'item-106', 20, 0, 620.00, 12400.00, 'pending'),
('poi-104', 'po-103', 'item-104', 50, 0, 15.00, 750.00, 'pending'),
('poi-105', 'po-103', 'item-105', 100, 0, 9.00, 900.00, 'pending');

-- 6. Physical Cycle Count Audits
INSERT OR IGNORE INTO cycle_counts (id, count_number, target_location_id, status, audited_by_user_id, started_at, completed_at, notes) VALUES
('aud-101', 'AUD-2026-001', 'loc-rack-a01', 'completed', (SELECT id FROM users LIMIT 1), '2026-08-20 08:30:00', '2026-08-20 09:45:00', 'Q3 Scheduled Physical Verification of Rack A01'),
('aud-102', 'AUD-2026-002', 'loc-shelf-s1', 'in_progress', (SELECT id FROM users LIMIT 1), '2026-08-25 07:00:00', NULL, 'Weekly Transceiver Inventory Audit');

INSERT OR IGNORE INTO cycle_count_items (id, cycle_count_id, asset_id, item_id, expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes) VALUES
('aui-101', 'aud-101', 'ast-101', NULL, 1, 1, 0, 'matched', 'Verified serial SN-DELL-R750-001'),
('aui-102', 'aud-101', 'ast-102', NULL, 1, 1, 0, 'matched', 'Verified serial SN-DELL-R750-002'),
('aui-103', 'aud-101', 'ast-103', NULL, 1, 1, 0, 'matched', 'Verified serial SN-HPE-DL380-001'),
('aui-104', 'aud-101', 'ast-104', NULL, 1, 1, 0, 'matched', 'Verified serial SN-ARISTA-7050-01'),
('aui-105', 'aud-101', 'ast-105', NULL, 1, 1, 0, 'matched', 'Verified serial SN-APC-3000VA-01'),
('aui-106', 'aud-102', NULL, 'item-101', 48, 48, 0, 'matched', 'Box count accurate'),
('aui-107', 'aud-102', NULL, 'item-102', 10, 8, -2, 'discrepancy', 'Missing 2 modules from tray');

-- 7. Real-Time Movement Ledger Events & Multi-Item Sessions
INSERT OR IGNORE INTO transfers (id, transfer_number, source_location_id, dest_location_id, status, requested_by_user_id, transferred_by_user_id, reason, created_at, completed_at) VALUES
('trf-201', 'RELOC-240820260001', 'loc-room-2', 'loc-rack-a01', 'completed', (SELECT id FROM users LIMIT 1), (SELECT id FROM users LIMIT 1), 'Migration of core switches and servers to Rack A01', '2026-08-24 09:30:00', '2026-08-24 10:15:00'),
('trf-202', 'RELOC-250820260001', 'loc-shelf-s1', 'loc-rack-b01', 'completed', (SELECT id FROM users LIMIT 1), (SELECT id FROM users LIMIT 1), 'High-speed optics replenishment for Storage Spine', '2026-08-25 14:00:00', '2026-08-25 14:20:00');

INSERT OR IGNORE INTO transfer_items (id, transfer_id, entity_type, asset_id, item_id, source_location_id, dest_location_id, quantity, created_at) VALUES
('tfi-201', 'trf-201', 'asset', 'ast-106', NULL, 'loc-room-2', 'loc-rack-a02', 1, '2026-08-24 09:30:00'),
('tfi-202', 'trf-201', 'asset', 'ast-107', NULL, 'loc-room-2', 'loc-rack-a02', 1, '2026-08-24 09:30:00'),
('tfi-203', 'trf-201', 'consumable', NULL, 'item-104', 'loc-bin-b01', 'loc-rack-a02', 10, '2026-08-24 09:30:00'),
('tfi-204', 'trf-202', 'consumable', NULL, 'item-102', 'loc-shelf-s1', 'loc-rack-b01', 6, '2026-08-25 14:00:00'),
('tfi-205', 'trf-202', 'consumable', NULL, 'item-103', 'loc-shelf-s1', 'loc-rack-b01', 4, '2026-08-25 14:00:00');

INSERT OR IGNORE INTO movement_ledger (id, movement_type, asset_id, item_id, source_location_id, dest_location_id, quantity, transfer_id, reference_ticket, performed_by_user_id, notes, timestamp) VALUES
('led-101', 'inbound', 'ast-101', NULL, NULL, 'loc-room-2', 1, NULL, 'IN-150820260001', (SELECT id FROM users LIMIT 1), 'Received Dell PowerEdge R750 from Vendor shipment', '2026-08-15 10:15:00'),
('led-102', 'deployment', 'ast-101', NULL, 'loc-room-2', 'loc-rack-a01', 1, NULL, 'RACK-150820260002', (SELECT id FROM users LIMIT 1), 'Mounted TAG-10001 into Rack A01 (U1-U2)', '2026-08-15 11:30:00'),
('led-103', 'deployment', 'ast-104', NULL, 'loc-room-2', 'loc-rack-a01', 1, NULL, 'RACK-160820260001', (SELECT id FROM users LIMIT 1), 'Installed Top-of-Rack Arista Spine switch at U41', '2026-08-16 09:00:00'),
('led-104', 'deployment', 'ast-109', NULL, 'loc-room-2', 'loc-rack-b01', 1, NULL, 'RACK-180820260001', (SELECT id FROM users LIMIT 1), 'Mounted NetApp AFF A400 controller in Rack B01 (U1-U4)', '2026-08-18 14:20:00'),
('led-105', 'inbound', NULL, 'item-101', NULL, 'loc-shelf-s1', 50, NULL, 'IN-200820260001', (SELECT id FROM users LIMIT 1), 'Inbound intake of 50x 10G SFP+ modules from PO-2026-001', '2026-08-20 10:00:00'),
('led-106', 'adjustment', NULL, 'item-101', 'loc-shelf-s1', 'loc-rack-a01', -2, NULL, 'ADJ-210820260001', (SELECT id FROM users LIMIT 1), 'Patched 2x 10G SFPs to Rack A01 ToR Switch', '2026-08-21 16:45:00'),
('led-107', 'inbound', NULL, 'item-102', NULL, 'loc-shelf-s1', 30, NULL, 'IN-220820260001', (SELECT id FROM users LIMIT 1), 'Inbound intake of 30x 25G SFP28 modules from PO-2026-001', '2026-08-22 11:10:00'),
('led-108', 'deployment', 'ast-110', NULL, 'loc-room-2', 'loc-rack-b01', 1, NULL, 'RACK-230820260001', (SELECT id FROM users LIMIT 1), 'Mounted Pure Storage FlashArray//X50 at U5-U7', '2026-08-23 13:00:00'),
-- Multi-item Session 1 (RELOC-240820260001)
('led-109', 'relocation', 'ast-106', NULL, 'loc-room-2', 'loc-rack-a02', 1, 'trf-201', 'RELOC-240820260001', (SELECT id FROM users LIMIT 1), 'Migration of core switches and servers to Rack A01', '2026-08-24 09:30:00'),
('led-110', 'relocation', 'ast-107', NULL, 'loc-room-2', 'loc-rack-a02', 1, 'trf-201', 'RELOC-240820260001', (SELECT id FROM users LIMIT 1), 'Migration of core switches and servers to Rack A01', '2026-08-24 09:30:00'),
('led-111', 'relocation', NULL, 'item-104', 'loc-bin-b01', 'loc-rack-a02', 10, 'trf-201', 'RELOC-240820260001', (SELECT id FROM users LIMIT 1), 'Migration of core switches and servers to Rack A01', '2026-08-24 09:30:00'),
-- Multi-item Session 2 (RELOC-250820260001)
('led-112', 'relocation', NULL, 'item-102', 'loc-shelf-s1', 'loc-rack-b01', 6, 'trf-202', 'RELOC-250820260001', (SELECT id FROM users LIMIT 1), 'High-speed optics replenishment for Storage Spine', '2026-08-25 14:00:00'),
('led-113', 'relocation', NULL, 'item-103', 'loc-shelf-s1', 'loc-rack-b01', 4, 'trf-202', 'RELOC-250820260001', (SELECT id FROM users LIMIT 1), 'High-speed optics replenishment for Storage Spine', '2026-08-25 14:00:00');

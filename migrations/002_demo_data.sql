-- ============================================================================
-- 002_DEMO_DATA.SQL
-- Comprehensive Realistic Datacenter & Warehouse Test Dataset
-- Hanoi (HAN-01) & Saigon (SGN-02) Topology, Racks, Catalog, Assets, Stock, POs, Audits, Templates, Presets
-- TACH BIET RO RANG VOI KHUNG DB
-- ============================================================================

-- 0. DEFAULT DEPARTMENTS SEED
INSERT OR IGNORE INTO departments (id, code, name, description, is_active) VALUES
('dept-infra', 'DEPT-INFRA', 'Infrastructure & Cloud Ops', 'Core server compute, virtualization clusters, and SAN storage systems', 1),
('dept-net', 'DEPT-NET', 'Network Engineering', 'Datacenter fabric, spine-leaf switches, border gateways, and edge connectivity', 1),
('dept-sec', 'DEPT-SEC', 'Information Security', 'Dedicated HSM appliances, NGFW security clusters, and boundary inspection taps', 1);

-- 1.0 ROLES SEED
INSERT OR IGNORE INTO roles (id, name, label, description, is_system, permissions_json, allowed_views_json) VALUES
('role-admin', 'admin', 'Quản Trị Viên', 'Toàn quyền kiểm soát hệ thống và phân quyền người dùng', 1, '["*"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions","users"]'),
('role-manager', 'manager', 'Quản Lý', 'Phê duyệt đơn hàng, đối soát kiểm kê và giám sát vận hành', 0, '["assets:view","assets:create","assets:edit","assets:mount","assets:lifecycle","inventory:view","inventory:create","inventory:edit","inventory:adjust","inventory:view_cost","locations:view","locations:create","locations:edit","procurement:view","procurement:create","procurement:approve","procurement:cancel","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","audits:reconcile","audits:finalize","vendors:view","vendors:create","vendors:edit","users:view","users:profile_edit","system:export","system:logs"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"]'),
('role-operator', 'operator', 'Vận Hành Viên', 'Quét mã, nhập kho, di chuyển và kiểm đếm thiết bị', 0, '["assets:view","assets:create","assets:edit","assets:mount","inventory:view","inventory:create","inventory:edit","inventory:adjust","locations:view","procurement:view","procurement:create","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","vendors:view","users:view","system:export"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"]'),
('role-viewer', 'viewer', 'Người Kiểm Tra / Xem', 'Chỉ xem dữ liệu giám sát và xuất báo cáo', 0, '["assets:view","inventory:view","locations:view","procurement:view","logistics:view","audits:view","vendors:view","system:export"]', '["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"]');

-- 1. USERS & OPERATORS
-- Passwords: admin123, manager123, operator123, auditor123 (argon2id hash)
INSERT OR IGNORE INTO users (id, username, email, password_hash, full_name, role, permissions_json, is_active) VALUES
('usr-admin-1', 'admin', 'admin@datacenter.local', '$argon2id$v=19$m=65536,t=3,p=2$hG3S2VhJS3jlv4lMcOHeIA$lnlM4Q/JT96eJ23LKcFezLOKs/eGSik3eDCaUSfPbCY', 'System Administrator', 'admin', '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions","users"],"permissions":["*"]}', 1),
('usr-mgr-1', 'manager', 'manager@datacenter.local', '$argon2id$v=19$m=65536,t=3,p=2$+bWP+nmfuTRMHlml1/0Opw$b9/NgSjFp4QQNtlbWTJn2+Z2hAOcwM1ysKjmM8xyUNA', 'Datacenter Ops Manager', 'manager', '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":["assets:view","assets:create","assets:edit","assets:mount","assets:lifecycle","inventory:view","inventory:create","inventory:edit","inventory:adjust","inventory:view_cost","locations:view","locations:create","locations:edit","procurement:view","procurement:create","procurement:approve","procurement:cancel","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","audits:reconcile","audits:finalize","vendors:view","vendors:create","vendors:edit","users:view","system:export","system:logs"]}', 1),
('usr-op-1', 'operator', 'operator@datacenter.local', '$argon2id$v=19$m=65536,t=3,p=2$3O44p82Q/NJruhgBSfguYQ$nRJ6dD+aZbYWW55zdC9hMd+Qq33YkQTLsoBV/YmcX1w', 'Senior Site Operator', 'operator', '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":["assets:view","assets:create","assets:edit","assets:mount","inventory:view","inventory:create","inventory:edit","inventory:adjust","locations:view","procurement:view","procurement:create","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","vendors:view","users:view","system:export"]}', 1),
('usr-aud-1', 'auditor', 'auditor@datacenter.local', '$argon2id$v=19$m=65536,t=3,p=2$a91p3n1983vizLUMYU5CDw$0TCmQ4tupO1sJOUYOfJVsL10F6mUAtlIjh1zXHJtyj8', 'Compliance Auditor', 'viewer', '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":["assets:view","inventory:view","locations:view","procurement:view","logistics:view","audits:view","vendors:view","system:export"]}', 1);

-- 1.1 EMPLOYEE PROFILES SEED
INSERT OR IGNORE INTO employee_profiles (id, user_id, employee_code, job_title, phone_number, gender, date_of_birth, address, joined_date, bio) VALUES
('emp-prof-admin', 'usr-admin-1', 'EMP-0001', 'Senior Systems Architect', '+84 901 234 567', 'male', '1990-05-15', 'Floor 8, Tech Tower, Hanoi', '2023-01-15', 'Lead administrator overseeing data center storage and server topology.'),
('emp-prof-mgr', 'usr-mgr-1', 'EMP-0002', 'Datacenter Ops Manager', '+84 902 345 678', 'female', '1988-11-20', 'Floor 8, Tech Tower, Hanoi', '2023-03-01', 'Managing site operations and asset lifecycle management.'),
('emp-prof-op', 'usr-op-1', 'EMP-0003', 'Senior Site Operator', '+84 903 456 789', 'male', '1995-08-10', 'Floor 3, Datacenter Building, Hanoi', '2023-06-15', 'Floor operations, hardware mount and warehouse logistics.'),
('emp-prof-aud', 'usr-aud-1', 'EMP-0004', 'Compliance Auditor', '+84 904 567 890', 'other', '1992-04-25', 'Audit Office, Hanoi', '2024-01-10', 'Inventory verification and cycle counts.');

-- 2. CATEGORIES TAXONOMY & ATTRIBUTES PRESETS
INSERT OR IGNORE INTO categories (id, parent_id, code, name, description, icon, color, level_depth, sort_order, id_path, name_path, classification, attributes_schema_json) VALUES
-- Network Root & Children
('cat-net', NULL, 'NET', 'Network & Telecom', 'Network switches, routers, optical transceivers and interconnect cabling', 'network', 'blue', 0, 10, '/cat-net', 'Network & Telecom', 'general', NULL),
('cat-net-sw', 'cat-net', 'NET_SW', 'Switch', 'Network switching equipment (L2, L3, Core, Spine-Leaf, ToR)', 'layers', 'blue', 1, 10, '/cat-net/cat-net-sw', 'Network & Telecom > Switch', 'hardware_asset', '[{"key":"total_ports","label":"Total Ports","type":"string"},{"key":"port_speed","label":"Port Speed","type":"string"},{"key":"uplink_ports","label":"Uplink Ports","type":"string"},{"key":"switching_capacity","label":"Switching Capacity","type":"string"},{"key":"poe_budget","label":"PoE Budget","type":"string"}]'),
('cat-net-rt', 'cat-net', 'NET_RT', 'Router & Gateway', 'Edge routers, WAN border gateways, and perimeter firewalls', 'router', 'blue', 1, 20, '/cat-net/cat-net-rt', 'Network & Telecom > Router & Gateway', 'hardware_asset', '[{"key":"wan_interfaces","label":"WAN Interfaces","type":"string"},{"key":"lan_interfaces","label":"LAN Interfaces","type":"string"},{"key":"throughput","label":"Throughput","type":"string"},{"key":"vpn_support","label":"VPN Support","type":"string"}]'),
('cat-net-xcvr', 'cat-net', 'NET_XCVR', 'Transceivers & Optics', 'SFP+, SFP28, QSFP28 high-speed optical transceivers and DAC cables', 'cpu', 'cyan', 1, 30, '/cat-net/cat-net-xcvr', 'Network & Telecom > Transceivers & Optics', 'consumable_part', NULL),
('cat-net-cab', 'cat-net', 'NET_CAB', 'Cabling & Patch Cords', 'Single-mode, multi-mode OM4 duplex fiber and Cat6A patch cords', 'cable', 'cyan', 1, 40, '/cat-net/cat-net-cab', 'Network & Telecom > Cabling & Patch Cords', 'consumable_part', NULL),

-- Compute Root & Children
('cat-cmp', NULL, 'CMP', 'Compute & Datacenter', 'Enterprise rackmount servers, compute clusters, and storage arrays', 'server', 'indigo', 0, 20, '/cat-cmp', 'Compute & Datacenter', 'general', NULL),
('cat-cmp-srv', 'cat-cmp', 'CMP_SRV', 'Rackmount Server', '1U-4U high-density multi-socket rackmount computing servers', 'server', 'indigo', 1, 10, '/cat-cmp/cat-cmp-srv', 'Compute & Datacenter > Rackmount Server', 'hardware_asset', '[{"key":"cpu","label":"CPU","type":"string"},{"key":"ram","label":"RAM","type":"string"},{"key":"storage","label":"Storage","type":"string"},{"key":"raid_controller","label":"RAID Controller","type":"string"},{"key":"network_ports","label":"Network Ports","type":"string"},{"key":"power_supply","label":"Power Supply (PSU)","type":"string"}]'),
('cat-cmp-str', 'cat-cmp', 'CMP_STR', 'Storage Arrays', 'SAN, NAS, and high-density disk expansion enclosures (JBOD)', 'hard-drive', 'indigo', 1, 20, '/cat-cmp/cat-cmp-str', 'Compute & Datacenter > Storage Arrays', 'hardware_asset', '[{"key":"drive_bays","label":"Drive Bays","type":"string"},{"key":"controllers","label":"Controllers","type":"string"},{"key":"total_capacity","label":"Total Capacity","type":"string"},{"key":"host_interfaces","label":"Host Interfaces","type":"string"},{"key":"cache_memory","label":"Cache Memory","type":"string"}]'),
('cat-cmp-drv', 'cat-cmp', 'CMP_DRV', 'Storage Drives', 'Enterprise solid state drives (NVMe/SATA/SAS) and high-capacity HDDs', 'database', 'purple', 1, 30, '/cat-cmp/cat-cmp-drv', 'Compute & Datacenter > Storage Drives', 'consumable_part', NULL),
('cat-cmp-mem', 'cat-cmp', 'CMP_MEM', 'Server Memory (RAM)', 'ECC Registered DDR4 and DDR5 enterprise server DIMM modules', 'cpu', 'purple', 1, 40, '/cat-cmp/cat-cmp-mem', 'Compute & Datacenter > Server Memory (RAM)', 'consumable_part', NULL),

-- Facilities & Power Root & Children
('cat-fac', NULL, 'FAC', 'Facilities & M&E', 'Electrical distribution, rack PDUs, UPS power, and environmental cooling', 'zap', 'emerald', 0, 30, '/cat-fac', 'Facilities & M&E', 'general', NULL),
('cat-fac-pwr', 'cat-fac', 'FAC_PWR', 'Power & PDU', 'Uninterruptible power supplies, intelligent rack PDUs, and ATS units', 'battery-charging', 'emerald', 1, 10, '/cat-fac/cat-fac-pwr', 'Facilities & M&E > Power & PDU', 'hardware_asset', '[{"key":"input_voltage","label":"Input Voltage","type":"string"},{"key":"output_receptacles","label":"Output Receptacles","type":"string"},{"key":"max_current_rating","label":"Max Current Rating","type":"string"},{"key":"monitoring_type","label":"Monitoring Type","type":"string"}]'),
('cat-fac-acc', 'cat-fac', 'FAC_ACC', 'Rack Hardware & Accessories', 'Mounting rails, cage nuts M6, blanking panels, and cable management trays', 'tool', 'emerald', 1, 20, '/cat-fac/cat-fac-acc', 'Facilities & M&E > Rack Hardware & Accessories', 'consumable_part', NULL),

-- Security Root & Children
('cat-sec', NULL, 'SEC', 'Information Security', 'Hardware firewalls, VPN concentrators, and crypto security appliances', 'shield', 'rose', 0, 40, '/cat-sec', 'Information Security', 'general', NULL),
('cat-sec-fw', 'cat-sec', 'SEC_FW', 'Next-Gen Firewall', 'Perimeter threat prevention, stateful inspection, and VPN gateways', 'shield-alert', 'rose', 1, 10, '/cat-sec/cat-sec-fw', 'Information Security > Next-Gen Firewall', 'hardware_asset', '[{"key":"threat_throughput","label":"Threat Prevention Throughput","type":"string"},{"key":"interfaces","label":"Interfaces","type":"string"},{"key":"ssl_inspection","label":"SSL Inspection","type":"string"}]');

-- 3. LOCATIONS HIERARCHY (Hanoi HAN-01, Saigon SGN-02 & Virtual Staging)
INSERT OR IGNORE INTO locations (id, department_id, parent_id, name, location_type, code, barcode, level_depth, sort_order, id_path, name_path, aisle, capacity_total, capacity_used, is_active) VALUES
-- Virtual System Buffers
('loc-system-staging', 'dept-infra', NULL, 'Inbound Staging Buffer', 'staging', 'SYS-STG', 'LOC-SYS-STG', 0, 0, '/loc-system-staging', 'Inbound Staging Buffer', '', 999999, 0, 1),
('loc-virtual-return', 'dept-infra', NULL, 'RMA / Return Quarantine Buffer', 'staging', 'SYS-RET', 'LOC-SYS-RET', 0, 0, '/loc-virtual-return', 'RMA / Return Quarantine Buffer', '', 999999, 0, 1),
('loc-virtual-disposal', 'dept-infra', NULL, 'Decommission & Disposal Buffer', 'staging', 'SYS-DSP', 'LOC-SYS-DSP', 0, 0, '/loc-virtual-disposal', 'Decommission & Disposal Buffer', '', 999999, 0, 1),

-- Hanoi Datacenter HAN-01 (dept-infra)
('loc-fac-han', 'dept-infra', NULL, 'Hanoi Data Center HAN-01', 'facility', 'HAN-DC01', 'LOC-FAC-HAN', 0, 1, '/loc-fac-han', 'Hanoi Data Center HAN-01', '', 2000, 24, 1),
('loc-rm-han-101', 'dept-infra', 'loc-fac-han', 'Server Hall 101 (Production)', 'room', 'SR-101', 'LOC-RM-H101', 1, 1, '/loc-fac-han/loc-rm-han-101', 'Hanoi Data Center HAN-01 / Server Hall 101 (Production)', '', 1000, 18, 1),
('loc-rm-han-stg', 'dept-infra', 'loc-fac-han', 'Staging & Spares Depot', 'cage', 'STG-HAN', 'LOC-RM-HSTG', 1, 2, '/loc-fac-han/loc-rm-han-stg', 'Hanoi Data Center HAN-01 / Staging & Spares Depot', '', 500, 6, 1),

-- Rows & 42U Racks in Hanoi Hall 101 (dept-infra)
('loc-row-a', 'dept-infra', 'loc-rm-han-101', 'Row A (Compute & Web)', 'row', 'ROW-A', 'LOC-RW-A', 2, 1, '/loc-fac-han/loc-rm-han-101/loc-row-a', 'Hanoi Data Center HAN-01 / Server Hall 101 (Production) / Row A (Compute & Web)', 'Aisle A', 126, 11, 1),
('loc-row-b', 'dept-infra', 'loc-rm-han-101', 'Row B (Storage & Core)', 'row', 'ROW-B', 'LOC-RW-B', 2, 2, '/loc-fac-han/loc-rm-han-101/loc-row-b', 'Hanoi Data Center HAN-01 / Server Hall 101 (Production) / Row B (Storage & Core)', 'Aisle B', 84, 5, 1),

('loc-rck-a01', 'dept-infra', 'loc-row-a', 'Rack A01 (42U)', 'rack', 'RCK-A01', 'LOC-RK-A01', 3, 1, '/loc-fac-han/loc-rm-han-101/loc-row-a/loc-rck-a01', 'Hanoi Data Center HAN-01 / Server Hall 101 (Production) / Row A (Compute & Web) / Rack A01 (42U)', 'Aisle A', 42, 9, 1),
('loc-rck-a02', 'dept-infra', 'loc-row-a', 'Rack A02 (42U)', 'rack', 'RCK-A02', 'LOC-RK-A02', 3, 2, '/loc-fac-han/loc-rm-han-101/loc-row-a/loc-rck-a02', 'Hanoi Data Center HAN-01 / Server Hall 101 (Production) / Row A (Compute & Web) / Rack A02 (42U)', 'Aisle A', 42, 3, 1),
('loc-rck-b01', 'dept-infra', 'loc-row-b', 'Rack B01 (42U)', 'rack', 'RCK-B01', 'LOC-RK-B01', 3, 1, '/loc-fac-han/loc-rm-han-101/loc-row-b/loc-rck-b01', 'Hanoi Data Center HAN-01 / Server Hall 101 (Production) / Row B (Storage & Core) / Rack B01 (42U)', 'Aisle B', 42, 5, 1),

-- Shelves and Bins in Hanoi Staging Depot (dept-infra)
('loc-sh-01', 'dept-infra', 'loc-rm-han-stg', 'Shelf S1 - Optical Transceivers', 'shelf', 'SH-01', 'LOC-SH-001', 2, 1, '/loc-fac-han/loc-rm-han-stg/loc-sh-01', 'Hanoi Data Center HAN-01 / Staging & Spares Depot / Shelf S1 - Optical Transceivers', '', 100, 3, 1),
('loc-sh-02', 'dept-infra', 'loc-rm-han-stg', 'Shelf S2 - Storage Drives & Memory', 'shelf', 'SH-02', 'LOC-SH-002', 2, 2, '/loc-fac-han/loc-rm-han-stg/loc-sh-02', 'Hanoi Data Center HAN-01 / Staging & Spares Depot / Shelf S2 - Storage Drives & Memory', '', 100, 2, 1),
('loc-bin-01', 'dept-infra', 'loc-rm-han-stg', 'Bin B01 - Fiber & Ethernet Cables', 'bin', 'BIN-01', 'LOC-BN-001', 2, 3, '/loc-fac-han/loc-rm-han-stg/loc-bin-01', 'Hanoi Data Center HAN-01 / Staging & Spares Depot / Bin B01 - Fiber & Ethernet Cables', '', 200, 2, 1),
('loc-bin-02', 'dept-infra', 'loc-rm-han-stg', 'Bin B02 - Power & Cage Nuts', 'bin', 'BIN-02', 'LOC-BN-002', 2, 4, '/loc-fac-han/loc-rm-han-stg/loc-bin-02', 'Hanoi Data Center HAN-01 / Staging & Spares Depot / Bin B02 - Power & Cage Nuts', '', 200, 2, 1),

-- Saigon Datacenter SGN-02 (dept-net)
('loc-fac-sgn', 'dept-net', NULL, 'Saigon Data Center SGN-02 (DR)', 'facility', 'SGN-DC02', 'LOC-FAC-SGN', 0, 2, '/loc-fac-sgn', 'Saigon Data Center SGN-02 (DR)', '', 1000, 6, 1),
('loc-rm-sgn-201', 'dept-net', 'loc-fac-sgn', 'DR Hall 201', 'room', 'DR-201', 'LOC-RM-S201', 1, 1, '/loc-fac-sgn/loc-rm-sgn-201', 'Saigon Data Center SGN-02 (DR) / DR Hall 201', '', 500, 6, 1),
('loc-row-c', 'dept-net', 'loc-rm-sgn-201', 'Row C (DR Compute)', 'row', 'ROW-C', 'LOC-RW-C', 2, 1, '/loc-fac-sgn/loc-rm-sgn-201/loc-row-c', 'Saigon Data Center SGN-02 (DR) / DR Hall 201 / Row C (DR Compute)', 'Aisle C', 42, 3, 1),
('loc-rck-c01', 'dept-net', 'loc-row-c', 'Rack C01 (42U)', 'rack', 'RCK-C01', 'LOC-RK-C01', 3, 1, '/loc-fac-sgn/loc-rm-sgn-201/loc-row-c/loc-rck-c01', 'Saigon Data Center SGN-02 (DR) / DR Hall 201 / Row C (DR Compute) / Rack C01 (42U)', 'Aisle C', 42, 3, 1),

-- Cyber Security Operations Center (dept-sec)
('loc-fac-sec', 'dept-sec', NULL, 'SOC Operations Facility', 'facility', 'SOC-01', 'LOC-FAC-SEC', 0, 3, '/loc-fac-sec', 'SOC Operations Facility', '', 500, 3, 1),
('loc-rm-sec-soc', 'dept-sec', 'loc-fac-sec', 'SOC Monitoring & Firewall Vault', 'room', 'SOC-RM', 'LOC-RM-SEC', 1, 1, '/loc-fac-sec/loc-rm-sec-soc', 'SOC Operations Facility / SOC Monitoring & Firewall Vault', '', 200, 3, 1),
('loc-row-sec', 'dept-sec', 'loc-rm-sec-soc', 'Row S (SecOps & Threat Gateways)', 'row', 'ROW-SEC', 'LOC-RW-SEC', 2, 1, '/loc-fac-sec/loc-rm-sec-soc/loc-row-sec', 'SOC Operations Facility / SOC Monitoring & Firewall Vault / Row S (SecOps & Threat Gateways)', 'Aisle S', 42, 3, 1),
('loc-rck-sec01', 'dept-sec', 'loc-row-sec', 'Rack SEC-01 (42U)', 'rack', 'RCK-SEC01', 'LOC-RK-SEC01', 3, 1, '/loc-fac-sec/loc-rm-sec-soc/loc-row-sec/loc-rck-sec01', 'SOC Operations Facility / SOC Monitoring & Firewall Vault / Row S (SecOps & Threat Gateways) / Rack SEC-01 (42U)', 'Aisle S', 42, 3, 1);

-- 4. VENDORS & OEM SUPPLIERS
INSERT OR IGNORE INTO vendors (id, code, name, contact_person, email, phone, support_portal_url, notes, is_active) VALUES
('vend-dell-001', 'VEND-DELL', 'Dell Technologies Inc.', 'Michael Scott', 'enterprise-support@dell.com', '+1-800-456-3355', 'https://www.dell.com/support', 'Primary server & storage OEM partner', 1),
('vend-cisco-002', 'VEND-CISCO', 'Cisco Systems, Inc.', 'Sarah Connor', 'tac-support@cisco.com', '+1-800-553-2447', 'https://www.cisco.com/c/en/us/support', 'Core switching and datacenter edge routing', 1),
('vend-hpe-003', 'VEND-HPE', 'Hewlett Packard Enterprise', 'Arthur Dent', 'pointnext@hpe.com', '+1-800-633-3600', 'https://support.hpe.com', 'Compute cluster nodes and ProLiant platforms', 1),
('vend-schneider-004', 'VEND-SCHNEIDER', 'Schneider Electric / APC', 'James Gordon', 'apc-service@se.com', '+1-800-800-4272', 'https://www.apc.com/support', 'Rack enclosures, Smart-UPS, and PDU distribution', 1),
('vend-intel-005', 'VEND-INTEL', 'Intel Corporation', 'Gordon Moore', 'datacenter-support@intel.com', '+1-800-628-8686', 'https://www.intel.com/support', 'Xeon scalable CPUs and Optane SSDs', 1),
('vend-fpt-006', 'VEND-FPT', 'Synnex FPT Vietnam', 'Nguyen Van A', 'distribution@synnexfpt.com.vn', '+84-24-7300-6666', 'https://synnexfpt.com', 'National authorized IT distributor in Vietnam', 1);

-- 5. MASTER CATALOG BLUEPRINTS & CONSUMABLE SKUS
INSERT OR IGNORE INTO items (id, sku, name, category, category_id, is_serialized, unit_of_measure, package_unit, package_size, manufacturer, model_name, device_type, form_factor_u, is_full_depth, power_watts, specs_template, custom_attributes_json, min_stock_alert, max_stock_level) VALUES
-- Serialized Hardware Models (Master Catalog Blueprints)
('item-srv-1', 'DELL-R750-2U', 'Dell PowerEdge R750 2U Rackmount Server', 'Rackmount Server', 'cat-cmp-srv', 1, 'pcs', NULL, 0, 'Dell Technologies', 'PowerEdge R750', 'server', 2, 1, 800,
 '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe SSD + 6x 3.84TB SAS SSD","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}',
 '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe SSD + 6x 3.84TB SAS SSD","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}', 0, 0),

('item-srv-2', 'HPE-DL380-GEN10', 'HPE ProLiant DL380 Gen10 Plus Server', 'Rackmount Server', 'cat-cmp-srv', 1, 'pcs', NULL, 0, 'HPE', 'ProLiant DL380 Gen10 Plus', 'server', 2, 1, 800,
 '{"CPU":"2x Intel Xeon Silver 4210R","RAM":"128GB DDR4 ECC","Storage":"8x 1.2TB 10K SAS HDD","RAID Controller":"Smart Array P408i-a","Network Ports":"4x 1GbE Embedded","Power Supply (PSU)":"2x 800W Flex Slot"}',
 '{"CPU":"2x Intel Xeon Silver 4210R","RAM":"128GB DDR4 ECC","Storage":"8x 1.2TB 10K SAS HDD","RAID Controller":"Smart Array P408i-a","Network Ports":"4x 1GbE Embedded","Power Supply (PSU)":"2x 800W Flex Slot"}', 0, 0),

('item-sw-1', 'CISCO-C9300-48P', 'Cisco Catalyst 9300 48-Port PoE+ Switch', 'Switch', 'cat-net-sw', 1, 'pcs', NULL, 0, 'Cisco Systems', 'Catalyst 9300 48P', 'switch', 1, 1, 715,
 '{"Total Ports":"48x 10/100/1000 PoE+","Port Speed":"1 Gbps","Uplink Ports":"4x 10G SFP+","Switching Capacity":"176 Gbps","PoE Budget":"437W"}',
 '{"Total Ports":"48x 10/100/1000 PoE+","Port Speed":"1 Gbps","Uplink Ports":"4x 10G SFP+","Switching Capacity":"176 Gbps","PoE Budget":"437W"}', 0, 0),

('item-sw-2', 'ARISTA-7050SX3', 'Arista 7050SX3 48x 25G SFP28 + 8x 100G Spine', 'Switch', 'cat-net-sw', 1, 'pcs', NULL, 0, 'Arista Networks', '7050SX3-48YC8', 'switch', 1, 1, 350,
 '{"Total Ports":"48x 25GbE SFP28 + 8x 100GbE QSFP28","Port Speed":"25 Gbps / 100 Gbps","Switching Capacity":"4.0 Tbps"}',
 '{"Total Ports":"48x 25GbE SFP28 + 8x 100GbE QSFP28","Port Speed":"25 Gbps / 100 Gbps","Switching Capacity":"4.0 Tbps"}', 0, 0),

('item-pwr-1', 'APC-SRT-3000VA', 'APC Smart-UPS SRT 3000VA RM 208V', 'Power & PDU', 'cat-fac-pwr', 1, 'pcs', NULL, 0, 'APC Schneider', 'Smart-UPS SRT 3000VA', 'pdu', 2, 1, 0,
 '{"Input Voltage":"208V / 230V AC","Output Receptacles":"8x IEC C13 + 2x IEC C19","Max Current Rating":"16A","Monitoring Type":"SmartSlot Network Card"}',
 '{"Input Voltage":"208V / 230V AC","Output Receptacles":"8x IEC C13 + 2x IEC C19","Max Current Rating":"16A","Monitoring Type":"SmartSlot Network Card"}', 0, 0),

('item-str-1', 'NETAPP-AFF-A400', 'NetApp AFF A400 All-Flash Array Controller', 'Storage Arrays', 'cat-cmp-str', 1, 'pcs', NULL, 0, 'NetApp', 'AFF A400 All-Flash', 'storage', 4, 1, 1200,
 '{"Drive Bays":"24x 2.5 NVMe SSD","Controllers":"Dual Active-Active High-Availability","Total Capacity":"150 TB Raw NVMe","Host Interfaces":"8x 32Gb FC + 4x 100GbE RoCE","Cache Memory":"256GB NVRAM Cache"}',
 '{"Drive Bays":"24x 2.5 NVMe SSD","Controllers":"Dual Active-Active High-Availability","Total Capacity":"150 TB Raw NVMe","Host Interfaces":"8x 32Gb FC + 4x 100GbE RoCE","Cache Memory":"256GB NVRAM Cache"}', 0, 0),

('item-sec-1', 'FG-100F', 'Fortinet FortiGate 100F Next-Gen Firewall', 'Next-Gen Firewall', 'cat-sec-fw', 1, 'pcs', NULL, 0, 'Fortinet', 'FortiGate 100F', 'firewall', 1, 1, 45,
 '{"Threat Prevention Throughput":"1 Gbps","Interfaces":"2x 10GE SFP+, 18x GE RJ45, 4x GE SFP","SSL Inspection":"1 Gbps"}',
 '{"Threat Prevention Throughput":"1 Gbps","Interfaces":"2x 10GE SFP+, 18x GE RJ45, 4x GE SFP","SSL Inspection":"1 Gbps"}', 0, 0),

-- Consumable SKUs (Bulk & Tracked by Quantity)
('item-c-101', 'SFP-10G-SR', '10GBASE-SR SFP+ 850nm 300m Multi-Mode Transceiver', 'Transceivers & Optics', 'cat-net-xcvr', 0, 'pcs', NULL, 0, 'OpticsDirect', 'SFP-10G-SR', NULL, 0, 0, 0, NULL, NULL, 15, 100),
('item-c-102', 'SFP-25G-SR', '25GBASE-SR SFP28 850nm 100m Optical Module', 'Transceivers & Optics', 'cat-net-xcvr', 0, 'pcs', NULL, 0, 'OpticsDirect', 'SFP-25G-SR', NULL, 0, 0, 0, NULL, NULL, 15, 120),
('item-c-103', 'QSFP-100G-SR4', '100GBASE-SR4 QSFP28 850nm 100m MPO Transceiver', 'Transceivers & Optics', 'cat-net-xcvr', 0, 'pcs', NULL, 0, 'Finisar', 'QSFP-100G-SR4', NULL, 0, 0, 0, NULL, NULL, 8, 40),
('item-c-104', 'CAB-FIBER-LC-5M', 'LC to LC Duplex OM4 Multimode Fiber Patch Cable 5m', 'Cabling & Patch Cords', 'cat-net-cab', 0, 'pcs', NULL, 0, 'Panduit', 'OM4-LC-5M', NULL, 0, 0, 0, NULL, NULL, 25, 200),
('item-c-105', 'CAB-CAT6A-3M', 'Cat6A Shielded RJ45 Gigabit Ethernet Patch Cable 3m', 'Cabling & Patch Cords', 'cat-net-cab', 0, 'pcs', NULL, 0, 'CommScope', 'CAT6A-SH-3M', NULL, 0, 0, 0, NULL, NULL, 30, 250),
('item-c-106', 'SSD-SATA-960G', 'Enterprise 960GB SATA 2.5" Read-Intensive Hot-Swap SSD', 'Storage Drives', 'cat-cmp-drv', 0, 'pcs', NULL, 0, 'Samsung', 'PM893-960G', NULL, 0, 0, 0, NULL, NULL, 8, 50),
('item-c-107', 'RAM-DDR4-32G', '32GB DDR4-3200MHz ECC Registered Server Memory DIMM', 'Server Memory (RAM)', 'cat-cmp-mem', 0, 'pcs', NULL, 0, 'Micron', 'MTA36ASF4G72PZ', NULL, 0, 0, 0, NULL, NULL, 10, 80),
('item-c-108', 'C13-C14-2M', 'IEC 60320 C13 to C14 PDU Heavy-Duty Power Cord 2m 10A', 'Power & PDU', 'cat-fac-pwr', 0, 'pcs', NULL, 0, 'APC Schneider', 'AP9870', NULL, 0, 0, 0, NULL, NULL, 20, 150),
('item-c-109', 'CAGE-NUT-M6-100PK', 'M6 Server Rack Cage Nuts & Screws Kit (Pack of 100)', 'Rack Hardware & Accessories', 'cat-fac-acc', 0, 'packs', 'pack', 100, 'StarTech', 'CABSCRWM6', NULL, 0, 0, 0, NULL, NULL, 5, 30);

-- 6. SERIALIZED HARDWARE ASSETS (Mounted in Racks & In Staging)
INSERT OR IGNORE INTO assets (id, department_id, item_id, category_id, asset_tag, serial_number, barcode, manufacturer, model_name, device_type, form_factor_u, primary_ip, primary_mac, mgmt_ip, mgmt_mac, location_id, rack_unit_start, rack_unit_height, rack_face, is_full_depth, specs_json, power_watts, status, condition, purchase_date, purchase_cost, warranty_expiry, assigned_project, assigned_owner, notes) VALUES
-- Hanoi Rack A01 (Row A - Compute Cluster) -> dept-infra
('ast-han-101', 'dept-infra', 'item-srv-1', 'cat-cmp-srv', 'TAG-HAN-10001', 'SN-DELL-R750-001', 'BC-AST-10001', 'Dell Technologies', 'PowerEdge R750', 'server', 2, '10.20.10.11', '00:1A:2B:3C:01:01', '10.20.99.11', '00:1A:2B:3C:99:01', 'loc-rck-a01', 1, 2, 'front', 1, '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe + 6x 3.84TB SAS","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}', 800, 'deployed', 'new', '2025-06-15', 7200.00, '2028-06-15', 'Kubernetes Core Cluster', 'Infrastructure Team', 'Primary K8s Worker Node 01'),
('ast-han-102', 'dept-infra', 'item-srv-1', 'cat-cmp-srv', 'TAG-HAN-10002', 'SN-DELL-R750-002', 'BC-AST-10002', 'Dell Technologies', 'PowerEdge R750', 'server', 2, '10.20.10.12', '00:1A:2B:3C:01:02', '10.20.99.12', '00:1A:2B:3C:99:02', 'loc-rck-a01', 3, 2, 'front', 1, '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe + 6x 3.84TB SAS","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}', 800, 'deployed', 'new', '2025-06-15', 7200.00, '2028-06-15', 'Kubernetes Core Cluster', 'Infrastructure Team', 'Primary K8s Worker Node 02'),
('ast-han-103', 'dept-infra', 'item-srv-2', 'cat-cmp-srv', 'TAG-HAN-10003', 'SN-HPE-DL380-001', 'BC-AST-10003', 'HPE', 'ProLiant DL380 Gen10 Plus', 'server', 2, '10.20.10.21', '00:1A:2B:3C:02:01', '10.20.99.21', '00:1A:2B:3C:99:21', 'loc-rck-a01', 5, 2, 'front', 1, '{"CPU":"2x Intel Xeon Silver 4210R","RAM":"128GB DDR4 ECC","Storage":"8x 1.2TB 10K SAS HDD","RAID Controller":"Smart Array P408i-a","Network Ports":"4x 1GbE Embedded","Power Supply (PSU)":"2x 800W Flex Slot"}', 800, 'deployed', 'good', '2024-11-20', 6500.00, '2027-11-20', 'PostgreSQL Production Cluster', 'DBA Team', 'PostgreSQL Master Database Node A'),
('ast-han-105', 'dept-infra', 'item-pwr-1', 'cat-fac-pwr', 'TAG-HAN-10005', 'SN-APC-3000VA-01', 'BC-AST-10005', 'APC Schneider', 'Smart-UPS SRT 3000VA', 'pdu', 2, '10.20.99.51', '00:1A:2B:3C:99:51', NULL, NULL, 'loc-rck-a01', 39, 2, 'front', 1, '{"Input Voltage":"208V / 230V AC","Output Receptacles":"8x IEC C13 + 2x IEC C19","Max Current Rating":"16A","Monitoring Type":"SmartSlot Network Card"}', 0, 'deployed', 'new', '2025-01-10', 2100.00, '2028-01-10', 'Facility & Power', 'Datacenter Ops', 'Rack A01 Primary Redundant UPS'),
('ast-han-104', 'dept-infra', 'item-sw-2', 'cat-net-sw', 'TAG-HAN-10004', 'SN-ARISTA-7050-01', 'BC-AST-10004', 'Arista Networks', '7050SX3-48YC8', 'switch', 1, '10.20.1.1', '00:1A:2B:3C:03:01', '10.20.99.1', '00:1A:2B:3C:99:03', 'loc-rck-a01', 41, 1, 'front', 1, '{"Total Ports":"48x 25GbE SFP28 + 8x 100GbE QSFP28","Port Speed":"25 Gbps / 100 Gbps","Switching Capacity":"4.0 Tbps"}', 350, 'deployed', 'new', '2025-03-01', 8900.00, '2029-03-01', 'Spine-Leaf Fabric', 'Network Team', 'Top-of-Rack Switch A01-Spine1'),

-- Hanoi Rack A02 (Row A - Compute Cluster) -> dept-infra
('ast-han-106', 'dept-infra', 'item-srv-1', 'cat-cmp-srv', 'TAG-HAN-10006', 'SN-DELL-R750-003', 'BC-AST-10006', 'Dell Technologies', 'PowerEdge R750', 'server', 2, '10.20.10.13', '00:1A:2B:3C:01:03', '10.20.99.13', '00:1A:2B:3C:99:04', 'loc-rck-a02', 1, 2, 'front', 1, '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe + 6x 3.84TB SAS","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}', 800, 'deployed', 'new', '2025-06-15', 7200.00, '2028-06-15', 'Kubernetes Core Cluster', 'Infrastructure Team', 'Primary K8s Worker Node 03'),
('ast-han-107', 'dept-infra', 'item-sw-1', 'cat-net-sw', 'TAG-HAN-10007', 'SN-CSCO-C9300-01', 'BC-AST-10007', 'Cisco Systems', 'Catalyst 9300 48P', 'switch', 1, '10.20.1.2', '00:1A:2B:3C:04:01', '10.20.99.2', '00:1A:2B:3C:99:05', 'loc-rck-a02', 41, 1, 'front', 1, '{"Total Ports":"48x 10/100/1000 PoE+","Port Speed":"1 Gbps","Uplink Ports":"4x 10G SFP+","Switching Capacity":"176 Gbps","PoE Budget":"437W"}', 715, 'deployed', 'new', '2025-04-10', 4500.00, '2028-04-10', 'Campus & Out-of-Band', 'Network Team', 'Top-of-Rack Switch A02-Access'),

-- Hanoi Rack B01 (Row B - Central Storage Pool) -> dept-infra
('ast-han-108', 'dept-infra', 'item-str-1', 'cat-cmp-str', 'TAG-HAN-10008', 'SN-NETAPP-A400-01', 'BC-AST-10008', 'NetApp', 'AFF A400 All-Flash', 'storage', 4, '10.20.30.1', '00:1A:2B:3C:05:01', '10.20.99.31', '00:1A:2B:3C:99:06', 'loc-rck-b01', 1, 4, 'front', 1, '{"Drive Bays":"24x 2.5 NVMe SSD","Controllers":"Dual Active-Active High-Availability","Total Capacity":"150 TB Raw NVMe","Host Interfaces":"8x 32Gb FC + 4x 100GbE RoCE","Cache Memory":"256GB NVRAM Cache"}', 1200, 'deployed', 'new', '2025-05-18', 38000.00, '2028-05-18', 'SAN Tier-0 Storage', 'Storage Team', 'Enterprise SAN NVMe All-Flash Storage Array'),
('ast-han-109', 'dept-infra', 'item-sw-2', 'cat-net-sw', 'TAG-HAN-10009', 'SN-ARISTA-7050-02', 'BC-AST-10009', 'Arista Networks', '7050SX3-48YC8', 'switch', 1, '10.20.1.3', '00:1A:2B:3C:03:02', '10.20.99.3', '00:1A:2B:3C:99:07', 'loc-rck-b01', 41, 1, 'front', 1, '{"Total Ports":"48x 25GbE SFP28 + 8x 100GbE QSFP28","Port Speed":"25 Gbps / 100 Gbps","Switching Capacity":"4.0 Tbps"}', 350, 'deployed', 'new', '2025-03-01', 8900.00, '2029-03-01', 'Spine-Leaf Fabric', 'Network Team', 'Top-of-Rack Switch B01-Storage Spine'),

-- Saigon Rack C01 (Disaster Recovery) -> dept-net
('ast-sgn-201', 'dept-net', 'item-srv-1', 'cat-cmp-srv', 'TAG-SGN-20001', 'SN-DELL-R750-004', 'BC-AST-20001', 'Dell Technologies', 'PowerEdge R750', 'server', 2, '10.30.10.11', '00:1A:2B:3C:06:01', '10.30.99.11', '00:1A:2B:3C:99:08', 'loc-rck-c01', 1, 2, 'front', 1, '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe + 6x 3.84TB SAS","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}', 800, 'deployed', 'new', '2025-07-01', 7200.00, '2028-07-01', 'DR Standby Cluster', 'Infrastructure Team', 'Saigon Disaster Recovery Standby Server'),
('ast-sgn-202', 'dept-net', 'item-sw-1', 'cat-net-sw', 'TAG-SGN-20002', 'SN-CSCO-C9300-02', 'BC-AST-20002', 'Cisco Systems', 'Catalyst 9300 48P', 'switch', 1, '10.30.1.1', '00:1A:2B:3C:07:01', '10.30.99.1', '00:1A:2B:3C:99:09', 'loc-rck-c01', 41, 1, 'front', 1, '{"Total Ports":"48x 10/100/1000 PoE+","Port Speed":"1 Gbps","Uplink Ports":"4x 10G SFP+","Switching Capacity":"176 Gbps","PoE Budget":"437W"}', 715, 'deployed', 'new', '2025-07-01', 4500.00, '2028-07-01', 'DR Standby Cluster', 'Network Team', 'Saigon Disaster Recovery Edge Switch'),

-- Unmounted / Spare Assets in Hanoi Staging Depot -> dept-infra
('ast-han-110', 'dept-infra', 'item-srv-1', 'cat-cmp-srv', 'TAG-HAN-10010', 'SN-DELL-R750-SPARE', 'BC-AST-10010', 'Dell Technologies', 'PowerEdge R750', 'server', 2, NULL, NULL, NULL, NULL, 'loc-rm-han-stg', NULL, 2, 'front', 1, '{"CPU":"2x Intel Xeon Gold 6330","RAM":"256GB DDR4 ECC","Storage":"2x 960GB NVMe SSD","RAID Controller":"PERC H755 Front","Network Ports":"2x 10GbE SFP+ + 2x 1GbE RJ45","Power Supply (PSU)":"2x 1400W Titanium"}', 800, 'in_stock', 'new', '2025-08-10', 6900.00, '2028-08-10', 'Datacenter Spares', 'Datacenter Ops', 'Cold spare server ready for emergency replacement'),
('ast-han-111', 'dept-infra', 'item-sw-1', 'cat-net-sw', 'TAG-HAN-10011', 'SN-CSCO-C9300-SPARE', 'BC-AST-10011', 'Cisco Systems', 'Catalyst 9300 48P', 'switch', 1, NULL, NULL, NULL, NULL, 'loc-rm-han-stg', NULL, 1, 'front', 1, '{"Total Ports":"48x 10/100/1000 PoE+","Port Speed":"1 Gbps","Uplink Ports":"4x 10G SFP+","Switching Capacity":"176 Gbps","PoE Budget":"437W"}', 715, 'in_stock', 'new', '2025-08-10', 4500.00, '2028-08-10', 'Datacenter Spares', 'Network Team', 'Cold spare access switch ready for deployment'),
('ast-han-112', 'dept-infra', 'item-srv-2', 'cat-cmp-srv', 'TAG-HAN-10012', 'SN-HPE-DL380-RMA', 'BC-AST-10012', 'HPE', 'ProLiant DL380 Gen10 Plus', 'server', 2, NULL, NULL, NULL, NULL, 'loc-virtual-return', NULL, 2, 'front', 1, '{"CPU":"2x Intel Xeon Silver 4210R","RAM":"128GB DDR4 ECC","Storage":"8x 1.2TB 10K SAS HDD"}', 800, 'in_repair', 'fair', '2024-03-12', 6500.00, '2027-03-12', 'RMA Process', 'Datacenter Ops', 'Motherboard DIMM slot B2 intermittent error - Pending RMA return'),
('ast-han-113', 'dept-infra', 'item-pwr-1', 'cat-fac-pwr', 'TAG-HAN-10013', 'SN-APC-3000VA-RMA', 'BC-AST-10013', 'APC Schneider', 'Smart-UPS SRT 3000VA', 'pdu', 2, NULL, NULL, NULL, NULL, 'loc-rm-han-stg', NULL, 2, 'front', 1, '{"Input Voltage":"208V / 230V AC","Monitoring Type":"SmartSlot Network Card"}', 0, 'on_maintenance', 'good', '2024-01-15', 2100.00, '2027-01-15', 'Maintenance Schedule', 'Facility Team', 'Battery cartridge replacement scheduled for Q4'),

-- Cyber Security SOC Rack SEC-01 -> dept-sec
('ast-han-114', 'dept-sec', 'item-sec-1', 'cat-sec-fw', 'TAG-HAN-10014', 'SN-FG100F-HAN-01', 'BC-AST-10014', 'Fortinet', 'FortiGate 100F', 'firewall', 1, '10.20.0.1', '00:09:0F:1A:2B:3C', '10.20.99.254', '00:09:0F:99:2B:3C', 'loc-rck-sec01', 42, 1, 'front', 1, '{"Threat Prevention Throughput":"1 Gbps","Interfaces":"2x 10GE SFP+, 18x GE RJ45, 4x GE SFP"}', 45, 'deployed', 'new', '2025-02-15', 4800.00, '2028-02-15', 'Perimeter Security', 'SecOps Team', 'Primary Datacenter Edge Firewall Cluster Node A');

-- 7. CONSUMABLE BALANCES IN HANOI STAGING DEPOT
INSERT OR IGNORE INTO consumable_balances (id, item_id, location_id, department_id, quantity_on_hand, quantity_reserved) VALUES
-- Shelf S1 (Optical Transceivers)
('bal-101', 'item-c-101', 'loc-sh-01', 'dept-infra', 52, 0),
('bal-102', 'item-c-102', 'loc-sh-01', 'dept-infra', 8, 0),   -- Low stock alert (min: 15)
('bal-103', 'item-c-103', 'loc-sh-01', 'dept-infra', 16, 0),

-- Shelf S2 (Storage Drives & Memory)
('bal-104', 'item-c-106', 'loc-sh-02', 'dept-infra', 6, 0),   -- Low stock alert (min: 8)
('bal-105', 'item-c-107', 'loc-sh-02', 'dept-infra', 24, 0),

-- Bin B01 (Cables)
('bal-106', 'item-c-104', 'loc-bin-01', 'dept-net', 90, 0),
('bal-107', 'item-c-105', 'loc-bin-01', 'dept-net', 18, 0),  -- Low stock alert (min: 30)

-- Bin B02 (Power & Mounting)
('bal-108', 'item-c-108', 'loc-bin-02', 'dept-infra', 65, 0),
('bal-109', 'item-c-109', 'loc-bin-02', 'dept-infra', 12, 0);

-- 8. INVOICES & BILLS
INSERT OR IGNORE INTO invoices (id, invoice_number, invoice_type, entity_name, vendor_id, total_amount, tax_amount, currency, payment_status, issue_date, due_date, paid_date, notes) VALUES
('inv-101', 'INV-DELL-2025-081', 'vendor_purchase', 'Dell Technologies Inc.', 'vend-dell-001', 21600.00, 0.00, 'USD', 'paid', '2025-06-01', '2025-07-01', '2025-06-25', 'Invoice for 3x Dell PowerEdge R750 compute servers'),
('inv-102', 'INV-FPT-2025-144', 'vendor_purchase', 'Synnex FPT Vietnam', 'vend-fpt-006', 5850.00, 0.00, 'USD', 'paid', '2025-07-15', '2025-08-15', '2025-08-02', 'Invoice for optical modules and OM4 cabling batch'),
('inv-103', 'INV-CSCO-2025-201', 'vendor_purchase', 'Cisco Systems, Inc.', 'vend-cisco-002', 9000.00, 0.00, 'USD', 'unpaid', '2025-08-20', '2025-09-20', NULL, 'Invoice for 2x Catalyst 9300 access switches');

-- 9. PROCUREMENT ORDERS (Purchase Orders)
INSERT OR IGNORE INTO orders (id, order_number, order_type, status, currency, department_id, invoice_id, created_by_user_id, assigned_user_id, approved_by_user_id, target_location_id, reference_ticket, vendor_po_number, notes) VALUES
('po-101', 'PO-2025-001', 'inbound_po', 'completed', 'USD', 'dept-infra', 'inv-101', 'usr-admin-1', 'usr-op-1', 'usr-mgr-1', 'loc-rm-han-stg', 'PR-2025-01', 'VPO-DELL-001', 'Q2 Kubernetes expansion compute nodes procurement'),
('po-102', 'PO-2025-002', 'inbound_po', 'in_progress', 'USD', 'dept-net', 'inv-102', 'usr-mgr-1', 'usr-op-1', 'usr-mgr-1', 'loc-rm-han-stg', 'PR-2025-02', 'VPO-FPT-002', 'Replenishment of high-speed 25G optics and fiber patch cords'),
('po-103', 'PO-2025-003', 'inbound_po', 'approved', 'USD', 'dept-net', 'inv-103', 'usr-admin-1', 'usr-op-1', 'usr-mgr-1', 'loc-rm-han-stg', 'PR-2025-03', 'VPO-CSCO-003', 'Access switching refresh order for Row A and DR site'),
('po-104', 'PO-2025-004', 'inbound_po', 'draft', 'USD', 'dept-infra', NULL, 'usr-op-1', 'usr-op-1', NULL, 'loc-rm-han-stg', 'PR-2025-04', NULL, 'Draft requisition for spare 960GB SATA SSDs and DDR4 RAM modules'),
('po-105', 'DISP-2025-001', 'outbound_dispatch', 'in_progress', 'USD', 'dept-net', NULL, 'usr-op-1', 'usr-op-1', 'usr-mgr-1', 'loc-rm-sgn-201', 'DISP-HAN-SGN-01', NULL, 'Inter-DC emergency dispatch of transceivers and cables to Saigon DR');

-- PO Line Items
INSERT OR IGNORE INTO order_items (id, order_id, item_id, quantity_requested, quantity_fulfilled, unit_price, subtotal, is_serialized, serial_numbers, status) VALUES
('poi-101', 'po-101', 'item-srv-1', 3, 3, 7200.00, 21600.00, 1, '["SN-DELL-R750-001","SN-DELL-R750-002","SN-DELL-R750-003"]', 'fulfilled'),
('poi-102', 'po-102', 'item-c-102', 30, 20, 95.00, 2850.00, 0, '[]', 'partial'),
('poi-103', 'po-102', 'item-c-104', 50, 50, 15.00, 750.00, 0, '[]', 'fulfilled'),
('poi-104', 'po-102', 'item-c-103', 9, 9, 250.00, 2250.00, 0, '[]', 'fulfilled'),
('poi-105', 'po-103', 'item-sw-1', 2, 0, 4500.00, 9000.00, 1, '[]', 'pending'),
('poi-106', 'po-104', 'item-c-106', 20, 0, 160.00, 3200.00, 0, '[]', 'pending'),
('poi-107', 'po-104', 'item-c-107', 30, 0, 110.00, 3300.00, 0, '[]', 'pending'),
('poi-108', 'po-105', 'item-c-101', 4, 0, 55.00, 220.00, 0, '[]', 'pending'),
('poi-109', 'po-105', 'item-c-104', 10, 0, 15.00, 150.00, 0, '[]', 'pending');

-- Order Invoices Many-to-Many Links
INSERT OR IGNORE INTO order_invoices (order_id, invoice_id, linked_at, notes) VALUES
('po-101', 'inv-101', CURRENT_TIMESTAMP, 'Matched against delivery receipt'),
('po-102', 'inv-102', CURRENT_TIMESTAMP, 'Partial delivery invoice verified'),
('po-103', 'inv-103', CURRENT_TIMESTAMP, 'Advance pro-forma invoice');

-- Order Activities
INSERT OR IGNORE INTO order_activities (id, order_id, action, performed_by_user_id, performed_by_name, description) VALUES
('oact-101', 'po-101', 'created', 'usr-admin-1', 'System Administrator', 'Created purchase order PO-2025-001'),
('oact-102', 'po-101', 'approved', 'usr-mgr-1', 'Datacenter Ops Manager', 'Approved PO-2025-001 for compute nodes'),
('oact-103', 'po-101', 'received', 'usr-op-1', 'Senior Site Operator', 'Fully received and inspected 3x Dell PowerEdge R750 servers into staging'),
('oact-104', 'po-102', 'created', 'usr-mgr-1', 'Datacenter Ops Manager', 'Created optics replenishment order PO-2025-002'),
('oact-105', 'po-102', 'received', 'usr-op-1', 'Senior Site Operator', 'Received partial shipment (20x SFP28, 50x LC fiber, 9x QSFP28)');

-- 10. PHYSICAL CYCLE COUNT AUDITS
INSERT OR IGNORE INTO cycle_counts (id, count_number, target_location_id, scope_type, is_blind, status, audited_by_user_id, approved_by_user_id, started_at, completed_at, notes) VALUES
('aud-101', 'AUD-HAN-2025-001', 'loc-rck-a01', 'all', 1, 'completed', 'usr-admin-1', 'usr-mgr-1', '2025-08-20 08:30:00', '2025-08-20 09:45:00', 'Scheduled physical audit of Rack A01 (Row A Compute)'),
('aud-102', 'AUD-HAN-2025-002', 'loc-sh-01', 'all', 1, 'in_progress', 'usr-op-1', NULL, '2025-08-25 07:00:00', NULL, 'Bi-weekly optical transceiver inventory cycle count');

-- Audit Assignees
INSERT OR IGNORE INTO cycle_count_assignees (id, cycle_count_id, user_id, assigned_by_user_id) VALUES
('cca-101', 'aud-102', 'usr-op-1', 'usr-mgr-1'),
('cca-102', 'aud-102', 'usr-aud-1', 'usr-mgr-1');

-- Audit Items
INSERT OR IGNORE INTO cycle_count_items (id, cycle_count_id, asset_id, item_id, scanned_location_id, expected_location_id, is_misplaced, expected_qty, counted_qty, discrepancy, resolution_status, adjustment_notes) VALUES
('aui-101', 'aud-101', 'ast-han-101', NULL, 'loc-rck-a01', 'loc-rck-a01', 0, 1, 1, 0, 'matched', 'Verified serial SN-DELL-R750-001 at U1-U2'),
('aui-102', 'aud-101', 'ast-han-102', NULL, 'loc-rck-a01', 'loc-rck-a01', 0, 1, 1, 0, 'matched', 'Verified serial SN-DELL-R750-002 at U3-U4'),
('aui-103', 'aud-101', 'ast-han-103', NULL, 'loc-rck-a01', 'loc-rck-a01', 0, 1, 1, 0, 'matched', 'Verified serial SN-HPE-DL380-001 at U5-U6'),
('aui-104', 'aud-101', 'ast-han-105', NULL, 'loc-rck-a01', 'loc-rck-a01', 0, 1, 1, 0, 'matched', 'Verified serial SN-APC-3000VA-01 at U39-U40'),
('aui-105', 'aud-101', 'ast-han-104', NULL, 'loc-rck-a01', 'loc-rck-a01', 0, 1, 1, 0, 'matched', 'Verified serial SN-ARISTA-7050-01 at U41'),
('aui-106', 'aud-102', NULL, 'item-c-101', 'loc-sh-01', 'loc-sh-01', 0, 52, 52, 0, 'matched', 'Box count accurate for 10G SFP+'),
('aui-107', 'aud-102', NULL, 'item-c-102', 'loc-sh-01', 'loc-sh-01', 0, 10, 8, -2, 'discrepancy', 'Missing 2 modules from tray - Physical count discrepancy flagged');

-- 11. TRANSFERS & BATCH RELOCATIONS
INSERT OR IGNORE INTO transfers (id, transfer_number, source_location_id, dest_location_id, source_department_id, dest_department_id, transfer_type, status, requested_by_user_id, transferred_by_user_id, approved_by_user_id, reason, created_at, completed_at) VALUES
('trf-201', 'RELOC-250820250001', 'loc-rm-han-stg', 'loc-rck-a01', 'dept-infra', 'dept-infra', 'intra_dept', 'completed', 'usr-admin-1', 'usr-op-1', 'usr-mgr-1', 'Mounting primary Kubernetes worker nodes and spine switch into Rack A01', '2025-08-24 09:30:00', '2025-08-24 10:15:00'),
('trf-202', 'RELOC-250820250002', 'loc-rm-han-stg', 'loc-rck-b01', 'dept-infra', 'dept-infra', 'intra_dept', 'completed', 'usr-admin-1', 'usr-op-1', 'usr-mgr-1', 'Mounting NetApp SAN all-flash array into Rack B01', '2025-08-25 14:00:00', '2025-08-25 14:35:00');

INSERT OR IGNORE INTO transfer_items (id, transfer_id, entity_type, asset_id, item_id, source_location_id, dest_location_id, quantity, created_at) VALUES
('tfi-201', 'trf-201', 'asset', 'ast-han-101', NULL, 'loc-rm-han-stg', 'loc-rck-a01', 1, '2025-08-24 09:30:00'),
('tfi-202', 'trf-201', 'asset', 'ast-han-102', NULL, 'loc-rm-han-stg', 'loc-rck-a01', 1, '2025-08-24 09:30:00'),
('tfi-203', 'trf-201', 'asset', 'ast-han-104', NULL, 'loc-rm-han-stg', 'loc-rck-a01', 1, '2025-08-24 09:30:00'),
('tfi-204', 'trf-202', 'asset', 'ast-han-108', NULL, 'loc-rm-han-stg', 'loc-rck-b01', 1, '2025-08-25 14:00:00');

-- 12. MOVEMENT LEDGER (Permanent Audit Trail)
INSERT OR IGNORE INTO movement_ledger (id, movement_type, asset_id, item_id, source_location_id, dest_location_id, source_department_id, dest_department_id, quantity, order_id, transfer_id, invoice_id, reference_ticket, performed_by_user_id, notes, timestamp) VALUES
('led-101', 'inbound', 'ast-han-101', NULL, NULL, 'loc-rm-han-stg', 'dept-infra', 'dept-infra', 1, 'po-101', NULL, 'inv-101', 'IN-150820250001', 'usr-op-1', 'Inbound intake of Dell PowerEdge R750 from PO-2025-001', '2025-08-15 10:15:00'),
('led-102', 'inbound', 'ast-han-102', NULL, NULL, 'loc-rm-han-stg', 'dept-infra', 'dept-infra', 1, 'po-101', NULL, 'inv-101', 'IN-150820250002', 'usr-op-1', 'Inbound intake of Dell PowerEdge R750 from PO-2025-001', '2025-08-15 10:15:00'),
('led-103', 'deployment', 'ast-han-101', NULL, 'loc-rm-han-stg', 'loc-rck-a01', 'dept-infra', 'dept-infra', 1, NULL, 'trf-201', NULL, 'RACK-240820250001', 'usr-op-1', 'Mounted TAG-HAN-10001 into Rack A01 (U1-U2)', '2025-08-24 10:00:00'),
('led-104', 'deployment', 'ast-han-102', NULL, 'loc-rm-han-stg', 'loc-rck-a01', 'dept-infra', 'dept-infra', 1, NULL, 'trf-201', NULL, 'RACK-240820250002', 'usr-op-1', 'Mounted TAG-HAN-10002 into Rack A01 (U3-U4)', '2025-08-24 10:15:00'),
('led-105', 'deployment', 'ast-han-104', NULL, 'loc-rm-han-stg', 'loc-rck-a01', 'dept-net', 'dept-net', 1, NULL, 'trf-201', NULL, 'RACK-240820250003', 'usr-op-1', 'Installed Arista ToR Switch at Rack A01 (U41)', '2025-08-24 10:30:00'),
('led-106', 'deployment', 'ast-han-108', NULL, 'loc-rm-han-stg', 'loc-rck-b01', 'dept-infra', 'dept-infra', 1, NULL, 'trf-202', NULL, 'RACK-250820250001', 'usr-op-1', 'Mounted NetApp AFF A400 SAN controller into Rack B01 (U1-U4)', '2025-08-25 14:20:00'),
('led-107', 'inbound', NULL, 'item-c-101', NULL, 'loc-sh-01', 'dept-infra', 'dept-infra', 52, 'po-102', NULL, 'inv-102', 'IN-220820250001', 'usr-op-1', 'Received 52x 10G SFP+ modules from PO-2025-002', '2025-08-22 11:10:00'),
('led-108', 'inbound', NULL, 'item-c-104', NULL, 'loc-bin-01', 'dept-net', 'dept-net', 90, 'po-102', NULL, 'inv-102', 'IN-220820250002', 'usr-op-1', 'Received 90x LC-LC OM4 fiber patch cords from PO-2025-002', '2025-08-22 11:20:00'),
('led-109', 'adjustment', NULL, 'item-c-102', 'loc-sh-01', NULL, 'dept-infra', 'dept-infra', -2, NULL, NULL, NULL, 'ADJ-250820250001', 'usr-op-1', 'Inventory discrepancy adjustment from audit AUD-HAN-2025-002', '2025-08-25 09:30:00');

-- 13. USER DEPARTMENTS & DEPARTMENT ASSIGNMENTS
INSERT OR IGNORE INTO user_departments (id, user_id, department_id, role, is_primary) VALUES
('ud-admin-infra', 'usr-admin-1', 'dept-infra', 'manager', 1),
('ud-admin-net', 'usr-admin-1', 'dept-net', 'manager', 0),
('ud-admin-sec', 'usr-admin-1', 'dept-sec', 'manager', 0),
('ud-mgr-infra', 'usr-mgr-1', 'dept-infra', 'manager', 1),
('ud-mgr-net', 'usr-mgr-1', 'dept-net', 'operator', 0),
('ud-op-infra', 'usr-op-1', 'dept-infra', 'operator', 1),
('ud-view-sec', 'usr-aud-1', 'dept-sec', 'viewer', 1);

-- Tag initial test assets with departments
UPDATE assets SET department_id = 'dept-infra' WHERE manufacturer LIKE '%Dell%' OR model_name LIKE '%PowerEdge%';
UPDATE assets SET department_id = 'dept-net' WHERE manufacturer LIKE '%Cisco%' OR manufacturer LIKE '%Juniper%' OR device_type = 'switch';
UPDATE assets SET department_id = 'dept-sec' WHERE device_type = 'firewall' OR device_type = 'security' OR model_name LIKE '%FortiGate%';
UPDATE assets SET department_id = 'dept-infra' WHERE department_id IS NULL;

-- Tag consumable balances with default dept-infra
UPDATE consumable_balances SET department_id = 'dept-infra' WHERE department_id IS NULL;

-- 14. DEFAULT DOCUMENT TEMPLATES SEED
INSERT OR IGNORE INTO document_templates (id, code, name, template_type, xml_content, description) VALUES
('tmpl-transfer-001', 'transfer_note', 'Phiếu Điều Chuyển Thiết Bị / Vật Tư', 'transfer',
'<?xml version="1.0" encoding="UTF-8"?>
<document type="transfer_note" title="PHIẾU ĐIỀU CHUYỂN THIẾT BỊ / VẬT TƯ">
  <metadata>
    <field key="ticket_number" label="Số phiếu">{{.TransferNumber}}</field>
    <field key="created_at" label="Ngày lập phiếu">{{.FormattedDate}}</field>
    <field key="from_dept" label="Đơn vị chuyển">{{.SourceDeptName}}</field>
    <field key="to_dept" label="Đơn vị nhận">{{.DestDeptName}}</field>
    <field key="performed_by" label="Người thực hiện">{{.PerformedBy}}</field>
    <field key="reason" label="Lý do điều chuyển">{{.Reason}}</field>
  </metadata>
  <table name="items">
    <columns>
      <col key="index" label="STT" align="center" width="5%"/>
      <col key="name" label="Tên thiết bị / Vật tư" align="left" width="30%"/>
      <col key="identifier" label="Mã TS / SKU" align="left" width="18%"/>
      <col key="serial" label="Số Serial" align="left" width="18%"/>
      <col key="quantity" label="SL" align="center" width="7%"/>
      <col key="unit" label="ĐVT" align="center" width="7%"/>
      <col key="destination" label="Vị trí đích" align="left" width="15%"/>
    </columns>
    <rows>
      {{range $i, $item := .Items}}
      <row>
        <cell key="index">{{add $i 1}}</cell>
        <cell key="name">{{$item.Name}}</cell>
        <cell key="identifier">{{$item.Identifier}}</cell>
        <cell key="serial">{{$item.SerialNumber}}</cell>
        <cell key="quantity">{{$item.Quantity}}</cell>
        <cell key="unit">{{$item.Unit}}</cell>
        <cell key="destination">{{$item.DestLocationName}}</cell>
      </row>
      {{end}}
    </rows>
  </table>
  <signatures>
    <signature role="creator" title="Người lập phiếu" sub="(Ký, ghi rõ họ tên)"/>
    <signature role="sender" title="Người giao" sub="(Ký, ghi rõ họ tên)"/>
    <signature role="receiver" title="Người nhận" sub="(Ký, ghi rõ họ tên)"/>
    <signature role="approver" title="Thủ kho / Phê duyệt" sub="(Ký, ghi rõ họ tên)"/>
  </signatures>
</document>',
'Mẫu phiếu điều chuyển thiết bị và vật tư giữa các phòng ban hoặc từ kho tổng'),
('tmpl-warranty-001', 'warranty_note', 'Giấy Bàn Giao Thiết Bị Đi Bảo Hành', 'warranty',
'<?xml version="1.0" encoding="UTF-8"?>
<document type="warranty_note" title="GIẤY BÀN GIAO THIẾT BỊ ĐI BẢO HÀNH">
  <metadata>
    <field key="ticket_number" label="Số phiếu">{{.TicketNumber}}</field>
    <field key="created_at" label="Ngày gửi">{{.FormattedDate}}</field>
    <field key="vendor" label="Đơn vị bảo hành">{{.VendorName}}</field>
    <field key="rma_number" label="Số RMA / Biên nhận">{{.RMANumber}}</field>
    <field key="sender" label="Người gửi">{{.SenderName}}</field>
    <field key="expected_return" label="Ngày hẹn trả dự kiến">{{.ExpectedReturnDate}}</field>
    <field key="issue_description" label="Hiện trạng lỗi">{{.IssueDescription}}</field>
  </metadata>
  <table name="items">
    <columns>
      <col key="index" label="STT" align="center" width="5%"/>
      <col key="name" label="Tên thiết bị" align="left" width="35%"/>
      <col key="asset_tag" label="Mã tài sản" align="left" width="20%"/>
      <col key="serial" label="Số Serial" align="left" width="25%"/>
      <col key="notes" label="Ghi chú" align="left" width="15%"/>
    </columns>
    <rows>
      {{range $i, $item := .Items}}
      <row>
        <cell key="index">{{add $i 1}}</cell>
        <cell key="name">{{$item.Name}}</cell>
        <cell key="asset_tag">{{$item.AssetTag}}</cell>
        <cell key="serial">{{$item.SerialNumber}}</cell>
        <cell key="notes">{{$item.Notes}}</cell>
      </row>
      {{end}}
    </rows>
  </table>
  <signatures>
    <signature role="sender" title="Đại diện bên gửi" sub="(Ký, ghi rõ họ tên)"/>
    <signature role="vendor" title="Đại diện bên nhận BH" sub="(Ký, ghi rõ họ tên)"/>
    <signature role="approver" title="Trưởng bộ phận duyệt" sub="(Ký, ghi rõ họ tên)"/>
  </signatures>
</document>',
'Mẫu giấy bàn giao thiết bị phần cứng gửi đi bảo hành cho đối tác/nhà cung cấp');

-- 15. DEFAULT DOCUMENT TEMPLATE PRESETS SEED
INSERT OR IGNORE INTO document_template_presets (id, template_code, slot_number, name, xml_content, updated_at) VALUES
('preset-trf-1', 'transfer_note', 1, 'Mẫu chuyển kho chuẩn',
'<?xml version="1.0" encoding="UTF-8"?>
<document type="transfer_note" title="PHIẾU ĐIỀU CHUYỂN THIẾT BỊ / VẬT TƯ">
  <metadata>
    <field key="ticket_number" label="Số phiếu">{{.TransferNumber}}</field>
    <field key="created_at" label="Ngày lập">{{.FormattedDate}}</field>
    <field key="from_dept" label="Đơn vị chuyển">{{.SourceDeptName}}</field>
    <field key="to_dept" label="Đơn vị nhận">{{.DestDeptName}}</field>
    <field key="performed_by" label="Người thực hiện">{{.PerformedBy}}</field>
    <field key="reason" label="Lý do">{{.Reason}}</field>
  </metadata>
  <table name="items">
    <rows>
      {{range $i, $item := .Items}}
      <row>
        <cell key="index">{{add $i 1}}</cell>
        <cell key="name">{{$item.Name}}</cell>
        <cell key="identifier">{{$item.Identifier}}</cell>
        <cell key="serial">{{$item.SerialNumber}}</cell>
        <cell key="quantity">{{$item.Quantity}}</cell>
        <cell key="unit">{{$item.Unit}}</cell>
        <cell key="destination">{{$item.DestLocationName}}</cell>
      </row>
      {{end}}
    </rows>
  </table>
  <signatures>
    <role key="creator" label="Người lập phiếu">{{.PerformedBy}}</role>
    <role key="sender" label="Bên giao"></role>
    <role key="receiver" label="Bên nhận"></role>
    <role key="approver" label="Thủ kho / Duyệt"></role>
  </signatures>
</document>',
CURRENT_TIMESTAMP),
('preset-trf-2', 'transfer_note', 2, 'Mẫu chuyển kho rút gọn',
'<?xml version="1.0" encoding="UTF-8"?>
<document type="transfer_note" title="PHIẾU GIAO NHẬN VẬT TƯ RÚT GỌN">
  <metadata>
    <field key="ticket_number" label="Mã">{{.TransferNumber}}</field>
    <field key="created_at" label="Ngày">{{.FormattedDate}}</field>
    <field key="route" label="Lộ trình">{{.SourceDeptName}} -> {{.DestDeptName}}</field>
  </metadata>
  <table name="items">
    <rows>
      {{range $i, $item := .Items}}
      <row>
        <cell key="name">{{$item.Name}}</cell>
        <cell key="serial">{{$item.SerialNumber}}</cell>
        <cell key="quantity">{{$item.Quantity}} {{$item.Unit}}</cell>
      </row>
      {{end}}
    </rows>
  </table>
</document>',
CURRENT_TIMESTAMP);

-- 16. AUDIT SHARE TOKENS SEED (Demo Share Links)
INSERT OR IGNORE INTO audit_share_tokens (
    id, cycle_count_id, token_type, token_hash, raw_token, assigned_user_id, worker_name,
    created_by_user_id, expires_at, created_at, updated_at
) VALUES
('tok-share-001', 'aud-102', 'blind', 'db4f001cf3de31d06e9b6a9585b07cf8e855746a1a0d7ed10cc2965a3dd58912', 'tok_demo_blind_audit_102_secure_token_abc1234567890', NULL, NULL, 'usr-admin-1', '2030-01-01 00:00:00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tok-share-002', 'aud-102', 'specific_user', 'b4d4b885791004612aa47ddeda18925a8b42c63cf997b639ba0cce0a242ede50', 'tok_demo_staff_audit_102_secure_token_def1234567890', 'usr-op-1', NULL, 'usr-mgr-1', '2030-01-01 00:00:00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tok-share-003', 'aud-102', 'worker_sublink', '32c2f631ecd90775d149f39edc0ab10e61bc8dc3b8bb9b056fbec1f38376b819', 'tok_demo_worker_sublink_102_secure_token_ghi12345678', NULL, 'Trần Văn Nam (Tổ Kiểm Kê 1)', 'usr-op-1', '2030-01-01 00:00:00', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);


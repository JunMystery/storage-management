import { Department, RoleEntity, User, Category, CategoryTreeNode, Location } from '../types';

const NOW = '2025-01-01T00:00:00Z';

const rawDepts = [
  { id: 'dept-infra', code: 'DEPT-INFRA', name: 'Infrastructure & Cloud Ops', description: 'Core server compute, virtualization clusters, and SAN storage systems', is_active: true, created_at: NOW },
  { id: 'dept-net', code: 'DEPT-NET', name: 'Network Engineering', description: 'Datacenter fabric, spine-leaf switches, border gateways, and edge connectivity', is_active: true, created_at: NOW },
  { id: 'dept-sec', code: 'DEPT-SEC', name: 'Information Security', description: 'Dedicated HSM appliances, NGFW security clusters, and boundary inspection taps', is_active: true, created_at: NOW }
];
export const MOCK_DEPARTMENTS = (rawDepts as unknown) as Department[];

const rawRoles = [
  { id: 'role-admin', name: 'admin', label: 'Quản Trị Viên', description: 'Toàn quyền kiểm soát hệ thống và phân quyền người dùng', is_system: true, permissions: ['*'], allowed_views: ['dashboard','locations','categories','catalog','assets','inventory','procurement','vendors','po-staging','staging-intake','scanner','audits','dispatch','transactions','users','system-settings','account'], created_at: NOW, updated_at: NOW },
  { id: 'role-manager', name: 'manager', label: 'Quản Lý', description: 'Phê duyệt đơn hàng, đối soát kiểm kê và giám sát vận hành', is_system: false, permissions: ['assets:view','assets:create','inventory:view','locations:view','procurement:view'], allowed_views: ['dashboard','locations','categories','catalog','assets','inventory','procurement','vendors','po-staging','staging-intake','scanner','audits','dispatch','transactions'], created_at: NOW, updated_at: NOW },
  { id: 'role-operator', name: 'operator', label: 'Vận Hành Viên', description: 'Quét mã, nhập kho, di chuyển và kiểm đếm thiết bị', is_system: false, permissions: ['assets:view','inventory:view','locations:view','scanner:scan'], allowed_views: ['dashboard','locations','categories','catalog','assets','inventory','scanner','audits','dispatch','transactions'], created_at: NOW, updated_at: NOW }
];
export const MOCK_ROLES = (rawRoles as unknown) as RoleEntity[];

const rawUsers = [
  { id: 'usr-admin-1', username: 'admin', email: 'admin@datacenter.local', full_name: 'Nguyen Hoang Thanh Tu', role: 'admin', is_active: true, department_id: 'dept-infra', permissions: ['*'], allowed_views: ['dashboard','locations','categories','catalog','assets','inventory','procurement','vendors','po-staging','staging-intake','scanner','audits','dispatch','transactions','users','system-settings','account'], created_at: NOW },
  { id: 'usr-mgr-1', username: 'manager', email: 'manager@datacenter.local', full_name: 'Datacenter Ops Manager', role: 'manager', is_active: true, department_id: 'dept-infra', permissions: ['assets:view','locations:view'], allowed_views: ['dashboard','locations','categories','catalog','assets','inventory','procurement','vendors','audits'], created_at: NOW },
  { id: 'usr-op-1', username: 'operator', email: 'operator@datacenter.local', full_name: 'Senior Site Operator', role: 'operator', is_active: true, department_id: 'dept-infra', permissions: ['assets:view','locations:view'], allowed_views: ['dashboard','locations','inventory','scanner','audits'], created_at: NOW }
];
export const MOCK_USERS = (rawUsers as unknown) as User[];

const rawCategories = [
  { id: 'cat-net', code: 'NET', name: 'Network & Telecom', description: 'Switches, routers, optical transceivers and cables', icon: 'network', color: 'blue', level_depth: 0, sort_order: 10, id_path: '/cat-net', name_path: 'Network & Telecom', classification: 'general', created_at: NOW, updated_at: NOW },
  { id: 'cat-net-sw', parent_id: 'cat-net', code: 'NET_SW', name: 'Switch', description: 'L2, L3, Spine-Leaf, ToR Switches', icon: 'layers', color: 'blue', level_depth: 1, sort_order: 10, id_path: '/cat-net/cat-net-sw', name_path: 'Network & Telecom > Switch', classification: 'hardware_asset', created_at: NOW, updated_at: NOW },
  { id: 'cat-net-xcvr', parent_id: 'cat-net', code: 'NET_XCVR', name: 'Transceivers & Optics', description: 'SFP+, SFP28, QSFP28 modules', icon: 'cpu', color: 'cyan', level_depth: 1, sort_order: 30, id_path: '/cat-net/cat-net-xcvr', name_path: 'Network & Telecom > Transceivers & Optics', classification: 'consumable_part', created_at: NOW, updated_at: NOW },
  { id: 'cat-net-cab', parent_id: 'cat-net', code: 'NET_CAB', name: 'Cabling & Patch Cords', description: 'OM4 fiber and Cat6A cords', icon: 'cable', color: 'cyan', level_depth: 1, sort_order: 40, id_path: '/cat-net/cat-net-cab', name_path: 'Network & Telecom > Cabling & Patch Cords', classification: 'consumable_part', created_at: NOW, updated_at: NOW },
  { id: 'cat-cmp', code: 'CMP', name: 'Compute & Datacenter', description: 'Enterprise rackmount servers and SAN arrays', icon: 'server', color: 'indigo', level_depth: 0, sort_order: 20, id_path: '/cat-cmp', name_path: 'Compute & Datacenter', classification: 'general', created_at: NOW, updated_at: NOW },
  { id: 'cat-cmp-srv', parent_id: 'cat-cmp', code: 'CMP_SRV', name: 'Rackmount Server', description: '1U-4U enterprise computing servers', icon: 'server', color: 'indigo', level_depth: 1, sort_order: 10, id_path: '/cat-cmp/cat-cmp-srv', name_path: 'Compute & Datacenter > Rackmount Server', classification: 'hardware_asset', created_at: NOW, updated_at: NOW },
  { id: 'cat-cmp-str', parent_id: 'cat-cmp', code: 'CMP_STR', name: 'Storage Arrays', description: 'SAN, NAS, and disk expansion JBODs', icon: 'hard-drive', color: 'indigo', level_depth: 1, sort_order: 20, id_path: '/cat-cmp/cat-cmp-str', name_path: 'Compute & Datacenter > Storage Arrays', classification: 'hardware_asset', created_at: NOW, updated_at: NOW },
  { id: 'cat-cmp-drv', parent_id: 'cat-cmp', code: 'CMP_DRV', name: 'Storage Drives', description: 'Enterprise NVMe/SATA SSDs', icon: 'database', color: 'purple', level_depth: 1, sort_order: 30, id_path: '/cat-cmp/cat-cmp-drv', name_path: 'Compute & Datacenter > Storage Drives', classification: 'consumable_part', created_at: NOW, updated_at: NOW },
  { id: 'cat-fac', code: 'FAC', name: 'Facilities & M&E', description: 'Electrical distribution, rack PDUs, UPS power', icon: 'zap', color: 'emerald', level_depth: 0, sort_order: 30, id_path: '/cat-fac', name_path: 'Facilities & M&E', classification: 'general', created_at: NOW, updated_at: NOW },
  { id: 'cat-fac-pwr', parent_id: 'cat-fac', code: 'FAC_PWR', name: 'Power & PDU', description: 'Smart UPS and rack PDUs', icon: 'battery-charging', color: 'emerald', level_depth: 1, sort_order: 10, id_path: '/cat-fac/cat-fac-pwr', name_path: 'Facilities & M&E > Power & PDU', classification: 'hardware_asset', created_at: NOW, updated_at: NOW },
  { id: 'cat-sec', code: 'SEC', name: 'Information Security', description: 'Firewalls, VPN gateways, crypto appliances', icon: 'shield', color: 'rose', level_depth: 0, sort_order: 40, id_path: '/cat-sec', name_path: 'Information Security', classification: 'general', created_at: NOW, updated_at: NOW },
  { id: 'cat-sec-fw', parent_id: 'cat-sec', code: 'SEC_FW', name: 'Next-Gen Firewall', description: 'Perimeter threat prevention gateways', icon: 'shield-alert', color: 'rose', level_depth: 1, sort_order: 10, id_path: '/cat-sec/cat-sec-fw', name_path: 'Information Security > Next-Gen Firewall', classification: 'hardware_asset', created_at: NOW, updated_at: NOW }
];
export const MOCK_CATEGORIES = (rawCategories as unknown) as Category[];

export const MOCK_CATEGORY_TREE: CategoryTreeNode[] = [
  { ...MOCK_CATEGORIES[0], children: [MOCK_CATEGORIES[1], MOCK_CATEGORIES[2], MOCK_CATEGORIES[3]] as CategoryTreeNode[] },
  { ...MOCK_CATEGORIES[4], children: [MOCK_CATEGORIES[5], MOCK_CATEGORIES[6], MOCK_CATEGORIES[7]] as CategoryTreeNode[] },
  { ...MOCK_CATEGORIES[8], children: [MOCK_CATEGORIES[9]] as CategoryTreeNode[] },
  { ...MOCK_CATEGORIES[10], children: [MOCK_CATEGORIES[11]] as CategoryTreeNode[] }
];

const rawLocations = [
  { id: 'loc-system-staging', department_id: 'dept-infra', name: 'Inbound Staging Buffer', location_type: 'staging', code: 'SYS-STG', barcode: 'LOC-SYS-STG', level_depth: 0, sort_order: 0, id_path: '/loc-system-staging', name_path: 'Inbound Staging Buffer', capacity_total: 9999, capacity_used: 0, is_active: true, created_at: NOW },
  { id: 'loc-fac-han', department_id: 'dept-infra', name: 'Hanoi Data Center HAN-01', location_type: 'facility', code: 'HAN-DC01', barcode: 'LOC-FAC-HAN', level_depth: 0, sort_order: 1, id_path: '/loc-fac-han', name_path: 'Hanoi Data Center HAN-01', capacity_total: 2000, capacity_used: 24, is_active: true, created_at: NOW },
  { id: 'loc-rm-han-101', department_id: 'dept-infra', parent_id: 'loc-fac-han', name: 'Server Hall 101 (Production)', location_type: 'room', code: 'SR-101', barcode: 'LOC-RM-H101', level_depth: 1, sort_order: 1, id_path: '/loc-fac-han/loc-rm-han-101', name_path: 'Hanoi Data Center HAN-01 / Server Hall 101 (Production)', capacity_total: 1000, capacity_used: 18, is_active: true, created_at: NOW },
  { id: 'loc-rm-han-stg', department_id: 'dept-infra', parent_id: 'loc-fac-han', name: 'Staging & Spares Depot', location_type: 'cage', code: 'STG-HAN', barcode: 'LOC-RM-HSTG', level_depth: 1, sort_order: 2, id_path: '/loc-fac-han/loc-rm-han-stg', name_path: 'Hanoi Data Center HAN-01 / Staging & Spares Depot', capacity_total: 500, capacity_used: 6, is_active: true, created_at: NOW },
  { id: 'loc-row-a', department_id: 'dept-infra', parent_id: 'loc-rm-han-101', name: 'Row A (Compute & Web)', location_type: 'row', code: 'ROW-A', barcode: 'LOC-RW-A', level_depth: 2, sort_order: 1, id_path: '/loc-fac-han/loc-rm-han-101/loc-row-a', name_path: 'Hanoi Data Center HAN-01 / Server Hall 101 / Row A', capacity_total: 126, capacity_used: 11, is_active: true, created_at: NOW },
  { id: 'loc-row-b', department_id: 'dept-infra', parent_id: 'loc-rm-han-101', name: 'Row B (Storage & Core)', location_type: 'row', code: 'ROW-B', barcode: 'LOC-RW-B', level_depth: 2, sort_order: 2, id_path: '/loc-fac-han/loc-rm-han-101/loc-row-b', name_path: 'Hanoi Data Center HAN-01 / Server Hall 101 / Row B', capacity_total: 84, capacity_used: 5, is_active: true, created_at: NOW },
  { id: 'loc-rck-a01', department_id: 'dept-infra', parent_id: 'loc-row-a', name: 'Rack A01 (42U)', location_type: 'rack', code: 'RCK-A01', barcode: 'LOC-RK-A01', level_depth: 3, sort_order: 1, id_path: '/loc-fac-han/loc-rm-han-101/loc-row-a/loc-rck-a01', name_path: 'Hanoi DC / Hall 101 / Row A / Rack A01 (42U)', capacity_total: 42, capacity_used: 9, is_active: true, created_at: NOW },
  { id: 'loc-rck-a02', department_id: 'dept-infra', parent_id: 'loc-row-a', name: 'Rack A02 (42U)', location_type: 'rack', code: 'RCK-A02', barcode: 'LOC-RK-A02', level_depth: 3, sort_order: 2, id_path: '/loc-fac-han/loc-rm-han-101/loc-row-a/loc-rck-a02', name_path: 'Hanoi DC / Hall 101 / Row A / Rack A02 (42U)', capacity_total: 42, capacity_used: 3, is_active: true, created_at: NOW },
  { id: 'loc-rck-b01', department_id: 'dept-infra', parent_id: 'loc-row-b', name: 'Rack B01 (42U)', location_type: 'rack', code: 'RCK-B01', barcode: 'LOC-RK-B01', level_depth: 3, sort_order: 1, id_path: '/loc-fac-han/loc-rm-han-101/loc-row-b/loc-rck-b01', name_path: 'Hanoi DC / Hall 101 / Row B / Rack B01 (42U)', capacity_total: 42, capacity_used: 5, is_active: true, created_at: NOW },
  { id: 'loc-sh-01', department_id: 'dept-infra', parent_id: 'loc-rm-han-stg', name: 'Shelf S1 - Optical Transceivers', location_type: 'shelf', code: 'SH-01', barcode: 'LOC-SH-001', level_depth: 2, sort_order: 1, id_path: '/loc-fac-han/loc-rm-han-stg/loc-sh-01', name_path: 'Hanoi DC / Depot / Shelf S1', capacity_total: 100, capacity_used: 3, is_active: true, created_at: NOW },
  { id: 'loc-sh-02', department_id: 'dept-infra', parent_id: 'loc-rm-han-stg', name: 'Shelf S2 - Storage Drives & Memory', location_type: 'shelf', code: 'SH-02', barcode: 'LOC-SH-002', level_depth: 2, sort_order: 2, id_path: '/loc-fac-han/loc-rm-han-stg/loc-sh-02', name_path: 'Hanoi DC / Depot / Shelf S2', capacity_total: 100, capacity_used: 2, is_active: true, created_at: NOW },
  { id: 'loc-bin-01', department_id: 'dept-infra', parent_id: 'loc-rm-han-stg', name: 'Bin B01 - Fiber & Ethernet Cables', location_type: 'bin', code: 'BIN-01', barcode: 'LOC-BN-001', level_depth: 2, sort_order: 3, id_path: '/loc-fac-han/loc-rm-han-stg/loc-bin-01', name_path: 'Hanoi DC / Depot / Bin B01', capacity_total: 200, capacity_used: 2, is_active: true, created_at: NOW },
  { id: 'loc-fac-sgn', department_id: 'dept-net', name: 'Saigon Data Center SGN-02 (DR)', location_type: 'facility', code: 'SGN-DC02', barcode: 'LOC-FAC-SGN', level_depth: 0, sort_order: 2, id_path: '/loc-fac-sgn', name_path: 'Saigon Data Center SGN-02 (DR)', capacity_total: 1000, capacity_used: 6, is_active: true, created_at: NOW },
  { id: 'loc-rm-sgn-201', department_id: 'dept-net', parent_id: 'loc-fac-sgn', name: 'DR Hall 201', location_type: 'room', code: 'DR-201', barcode: 'LOC-RM-S201', level_depth: 1, sort_order: 1, id_path: '/loc-fac-sgn/loc-rm-sgn-201', name_path: 'Saigon Data Center / DR Hall 201', capacity_total: 500, capacity_used: 6, is_active: true, created_at: NOW },
  { id: 'loc-row-c', department_id: 'dept-net', parent_id: 'loc-rm-sgn-201', name: 'Row C (DR Compute)', location_type: 'row', code: 'ROW-C', barcode: 'LOC-RW-C', level_depth: 2, sort_order: 1, id_path: '/loc-fac-sgn/loc-rm-sgn-201/loc-row-c', name_path: 'Saigon DC / DR Hall 201 / Row C', capacity_total: 42, capacity_used: 3, is_active: true, created_at: NOW },
  { id: 'loc-rck-c01', department_id: 'dept-net', parent_id: 'loc-row-c', name: 'Rack C01 (42U)', location_type: 'rack', code: 'RCK-C01', barcode: 'LOC-RK-C01', level_depth: 3, sort_order: 1, id_path: '/loc-fac-sgn/loc-rm-sgn-201/loc-row-c/loc-rck-c01', name_path: 'Saigon DC / DR Hall 201 / Row C / Rack C01 (42U)', capacity_total: 42, capacity_used: 3, is_active: true, created_at: NOW }
];
export const MOCK_LOCATIONS = (rawLocations as unknown) as Location[];

export const buildLocationTree = (locs: Location[]): Location[] => {
  const map = new Map<string, Location & { children?: Location[] }>();
  locs.forEach((l) => map.set(l.id, { ...l, children: [] }));
  const roots: Location[] = [];
  map.forEach((item) => {
    if (item.parent_id && map.has(item.parent_id)) {
      map.get(item.parent_id)!.children!.push(item);
    } else {
      roots.push(item);
    }
  });
  return roots;
};

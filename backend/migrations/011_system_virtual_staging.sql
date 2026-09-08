-- Migration 011: Ensure System Virtual Staging Location exists
INSERT OR IGNORE INTO locations (
    id,
    parent_id,
    name,
    location_type,
    code,
    barcode,
    level_depth,
    sort_order,
    id_path,
    name_path,
    capacity_total,
    capacity_used,
    is_active
) VALUES (
    'loc-system-staging',
    NULL,
    'Inbound Staging Buffer',
    'staging',
    'SYS-STG',
    'LOC-SYS-STG',
    0,
    0,
    '/loc-system-staging',
    'Inbound Staging Buffer',
    999999,
    0,
    1
);

-- 003_add_asset_statuses.sql
-- Note: SQLite does not strictly enforce ALTER TABLE CHECK constraints, but this migration records the supported status extensions.

-- Supported statuses:
-- in_stock, available, deployed, in_repair, on_maintenance, broken, reserved, decommissioned, disposed
SELECT 1;

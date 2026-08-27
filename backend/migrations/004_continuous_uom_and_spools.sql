-- Migration 004: Continuous UOM and Spool/Roll Packaging Support

-- Add package_unit and package_size to items table
ALTER TABLE items ADD COLUMN package_unit VARCHAR(32) DEFAULT NULL;
ALTER TABLE items ADD COLUMN package_size REAL DEFAULT 0;

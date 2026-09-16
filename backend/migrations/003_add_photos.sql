-- Add image_url to assets and items
ALTER TABLE assets ADD COLUMN image_url TEXT;
ALTER TABLE items ADD COLUMN image_url TEXT;

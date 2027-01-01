-- Run only in db.dentasmart.ai/manus-mysentry if the three columns are absent.
-- The runtime performs the same allowlisted upgrade once and skips existing columns.
-- Existing rows remain intact with NULL tags; event keys and indexes are unchanged.
ALTER TABLE `download_activity_events`
  ADD COLUMN `utmSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  ADD COLUMN `utmMedium` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL,
  ADD COLUMN `utmCampaign` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL;

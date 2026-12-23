-- Separate migration: a new enum value can't be used in the transaction that adds it.
ALTER TABLE "Wish" ALTER COLUMN "status" SET DEFAULT 'DRAFT';

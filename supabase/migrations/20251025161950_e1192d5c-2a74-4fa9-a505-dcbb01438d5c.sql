-- Add new 'free_paid' value to tier enum (must be committed before use)
ALTER TYPE tier ADD VALUE IF NOT EXISTS 'free_paid';
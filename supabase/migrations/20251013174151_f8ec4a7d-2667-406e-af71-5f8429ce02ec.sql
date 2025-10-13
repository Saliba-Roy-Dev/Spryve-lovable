-- First, delete duplicate signup_info entries, keeping only the most recent one per user
DELETE FROM signup_info
WHERE id NOT IN (
  SELECT DISTINCT ON (user_id) id
  FROM signup_info
  ORDER BY user_id, created_at DESC
);

-- Add unique constraint on user_id
ALTER TABLE signup_info
ADD CONSTRAINT signup_info_user_id_key UNIQUE (user_id);

-- Also make user_id NOT NULL since it should always be set
ALTER TABLE signup_info
ALTER COLUMN user_id SET NOT NULL;
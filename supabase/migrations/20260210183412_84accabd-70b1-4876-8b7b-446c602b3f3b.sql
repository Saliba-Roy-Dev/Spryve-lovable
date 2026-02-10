
ALTER TABLE resources DROP CONSTRAINT IF EXISTS resources_kind_check;

ALTER TABLE resources
ADD CONSTRAINT resources_kind_check
CHECK (kind = ANY (ARRAY[
  'business-tools'::text,
  'ai-tools'::text,
  'podcasts'::text,
  'Accelerator'::text,
  'Incubator'::text,
  'VC Fund'::text,
  'Angel Network'::text,
  'Government Grant'::text,
  'Startup Competition'::text,
  'Online Course'::text,
  'Tool'::text,
  'Community'::text,
  'Podcast'::text,
  'Newsletter'::text,
  'Blog'::text,
  'Other'::text
]));

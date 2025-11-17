-- Update get_purpl_public_settings to indicate if encrypted secrets exist
CREATE OR REPLACE FUNCTION public.get_purpl_public_settings()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT jsonb_build_object(
    'api_base_url', config->>'api_base_url',
    'create_order_endpoint', config->>'create_order_endpoint',
    'token_endpoint', config->>'token_endpoint',
    'client_id', config->>'client_id',
    'test_mode', (config->>'test_mode')::boolean,
    -- Indicate if encrypted secrets exist (but don't return the secrets themselves)
    'client_secret_encrypted', CASE WHEN config->>'client_secret_encrypted' IS NOT NULL THEN true ELSE false END,
    'webhook_secret_encrypted', CASE WHEN config->>'webhook_secret_encrypted' IS NOT NULL THEN true ELSE false END
  ) 
  FROM public.payment_integration_settings
  WHERE provider = 'purpl' AND is_admin(auth.uid());
$$;
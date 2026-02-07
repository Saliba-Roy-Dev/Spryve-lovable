
-- 1. Data retention function for analytics events (90-day policy)
CREATE OR REPLACE FUNCTION public.clean_old_analytics_events()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM public.user_analytics_events
  WHERE created_at < now() - interval '90 days';
END;
$$;

-- 2. Audit trigger for subscription changes
CREATE OR REPLACE FUNCTION public.log_subscription_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_log (actor, action, subject_type, subject_id, metadata)
    VALUES (
      COALESCE(auth.uid()::text, NEW.user_id::text),
      'subscription_created',
      'subscription',
      NEW.id,
      jsonb_build_object('plan_name', NEW.plan_name, 'status', NEW.status, 'amount', NEW.amount)
    );
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.activity_log (actor, action, subject_type, subject_id, metadata)
    VALUES (
      COALESCE(auth.uid()::text, NEW.user_id::text),
      'subscription_modified',
      'subscription',
      NEW.id,
      jsonb_build_object(
        'old_status', OLD.status,
        'new_status', NEW.status,
        'old_plan', OLD.plan_name,
        'new_plan', NEW.plan_name
      )
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_log_subscription_changes
AFTER INSERT OR UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.log_subscription_changes();

-- 3. Comment on unsubscribe_tokens for documentation
COMMENT ON TABLE public.unsubscribe_tokens IS 'Service-role only. Tokens for newsletter unsubscription flow. Accessed exclusively via verify-unsubscribe-token edge function.';

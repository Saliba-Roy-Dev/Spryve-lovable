CREATE OR REPLACE FUNCTION public.log_subscription_changes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_log (actor, action, subject_type, subject_id, metadata)
    VALUES (
      COALESCE(auth.uid(), NEW.user_id),
      'subscription_created',
      'subscription',
      NEW.id,
      jsonb_build_object('plan_name', NEW.plan_name, 'status', NEW.status, 'amount', NEW.amount)
    );
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.activity_log (actor, action, subject_type, subject_id, metadata)
    VALUES (
      COALESCE(auth.uid(), NEW.user_id),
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
$function$;
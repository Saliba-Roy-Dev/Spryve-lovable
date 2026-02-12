
-- 1. Admin can UPDATE payments (activate pending payments)
CREATE POLICY "Admins can update payments"
ON public.payments
FOR UPDATE
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- 2. Admin can DELETE payments (remove pending payments)
CREATE POLICY "Admins can delete payments"
ON public.payments
FOR DELETE
TO authenticated
USING (is_admin(auth.uid()));

-- 3. Admin can SELECT all payments (not just own)
CREATE POLICY "Admins can view all payments"
ON public.payments
FOR SELECT
TO authenticated
USING (is_admin(auth.uid()));

-- 4. Admin can INSERT receipts
CREATE POLICY "Admins can insert receipts"
ON public.receipts
FOR INSERT
TO authenticated
WITH CHECK (is_admin(auth.uid()));

-- 5. Admin can INSERT subscriptions (for activation flow)
CREATE POLICY "Admins can insert subscriptions"
ON public.subscriptions
FOR INSERT
TO authenticated
WITH CHECK (is_admin(auth.uid()));

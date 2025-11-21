# Purpl Payment Integration - Complete Flow Documentation

## Overview

The Purpl payment integration has been fully implemented with proper merchant reference tracking, payment verification, and subscription updates. All changes are on Ignitia's side (Supabase Edge Functions + React components).

## Payment Flow

### 1. User Initiates Payment

**Component**: `src/components/subscription/PurplCardCheckout.tsx`

When a user clicks "Proceed to Secure Checkout":

1. Fetches the plan ID from the `plans` table using the plan slug (monthly/quarterly/yearly)
2. Calls the `purpl-create-order` edge function with the plan ID
3. Receives a custom checkout URL and redirects the user

### 2. Order Creation

**Edge Function**: `supabase/functions/purpl-create-order/index.ts`

This function:

1. **Creates a payment record BEFORE calling Purpl:**
   - Generates a unique `merchant_reference` as `${plan.slug}-${Date.now()}`
   - Stores in `payments` table with:
     - `user_id`: Current user
     - `plan_id`: Selected plan UUID
     - `provider`: 'purpl'
     - `status`: 'pending'
     - `reference`: The merchant_reference
     - `amount`, `currency`: From plan

2. **Calls Purpl API with proper format:**
   ```json
   {
     "customer": {
       "name": "User Name",
       "email": "user@example.com",
       "phone_number": "+1234567890"
     },
     "merchant_reference": "monthly-1234567890",
     "lines": [
       {
         "item": { "type": "product-variation", "id": 859 },
         "unit_price": { "currency": "USD", "value": "15.00" },
         "quantity": 1
       }
     ],
     "amount": {
       "currency": "USD",
       "value": "15.00"
     }
   }
   ```

3. **Updates payment record with Purpl order ID:**
   - `purpl_order_id`: Purpl's order UUID
   - `provider_payment_id`: Same as purpl_order_id
   - `metadata`: Includes plan_key, plan_name, amount

4. **Builds custom checkout URL:**
   ```
   https://purpl-direct-checkout-test.vercel.app/?orderId={ORDER_UUID}&showSuccessPage=false&returnUrl={ENCODED_RETURN_URL}&method=card
   ```
   
   Where `returnUrl` is:
   ```
   https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/purpl-confirm?paymentId={PAYMENT_UUID}
   ```

### 3. User Completes Payment on Purpl

User is redirected to Purpl's checkout page where they enter card details and complete payment.

### 4. Purpl Redirects Back to Ignitia

**Edge Function**: `supabase/functions/purpl-confirm/index.ts`

After payment, Purpl redirects to our `returnUrl` with the payment ID.

This function:

1. **Retrieves the payment record** from `payments` table using `paymentId`

2. **Checks if already processed** - if status is already 'paid' or 'completed', redirects to success page

3. **Verifies payment with Purpl API:**
   - First tries: `GET /orders/{orderId}/`
   - Falls back to: `GET /orders/?merchant_reference={reference}`
   - Uses proper authentication with Purpl access token

4. **Checks payment status:**
   - Looks for status fields: `status`, `payment_status`
   - Considers these as paid: "paid", "success", "complete", "approved"

5. **If payment successful, updates the database:**

   **Payments table:**
   ```sql
   UPDATE payments
   SET status = 'paid',
       paid_at = NOW(),
       raw = {purpl_order_data}
   WHERE id = {payment_id}
   ```

   **Profiles table:**
   ```sql
   UPDATE profiles
   SET is_premium = true,
       premium_until = {calculated_expiry_date}
   WHERE id = {user_id}
   ```

   **Subscriptions table (upsert):**
   ```sql
   INSERT INTO subscriptions (
     user_id, plan_id, plan_name, interval,
     amount, status, payment_method,
     payment_reference, next_billing_at,
     processor_txn_id
   ) VALUES (...)
   ON CONFLICT (user_id) DO UPDATE ...
   ```

6. **Sends confirmation email** via `send-subscription-email` function

7. **Redirects to success page:**
   - Success: `/payment/success?paymentId={id}`
   - Failure: `/payment/failed?paymentId={id}&status={status}`

### 5. Success/Failure Pages

**Components**:
- `src/pages/PaymentSuccess.tsx` - Shows success message with links to dashboard and receipt
- `src/pages/PaymentFailed.tsx` - Shows failure message with retry option

## Key Database Fields

### Payment Tracking

The `payments` table tracks each payment with:
- `id`: UUID (primary key)
- `user_id`: User who made the payment
- `plan_id`: Plan UUID
- `reference`: Our merchant_reference (unique identifier)
- `provider`: 'purpl'
- `status`: 'pending' → 'paid' or 'failed'
- `amount`, `currency`: Payment details
- `purpl_order_id`: Purpl's order UUID
- `provider_payment_id`: Same as purpl_order_id
- `metadata`: JSON with plan details
- `created_at`, `paid_at`: Timestamps

### Subscription Status

The `profiles` table stores user subscription state:
- `is_premium`: boolean - Whether user has active premium
- `premium_until`: timestamp - When premium expires

**Used throughout the app:**
- Dashboard shows current plan
- Subscription management page displays expiry date
- Admin pages filter by premium status
- Content visibility (programs/resources) checks premium status

### Subscription Records

The `subscriptions` table maintains subscription history:
- Links user to plan
- Tracks payment method and reference
- Stores next billing date
- Used by admin analytics and subscription management

## Testing the Flow

### End-to-End Test

1. **Start from subscription page:** `/subscription`
2. **Select a plan** (Monthly/Quarterly/Yearly)
3. **Click "Proceed to Secure Checkout"**
4. **Verify** payment record created in database:
   ```sql
   SELECT * FROM payments WHERE user_id = '{user_id}' ORDER BY created_at DESC LIMIT 1;
   ```
   - Should show status = 'pending'
   - Should have a merchant_reference like "monthly-1234567890"

5. **Complete payment** on Purpl with test card
6. **Get redirected** back to `/payment/success`
7. **Verify** database updates:
   ```sql
   -- Check payment status
   SELECT status, paid_at FROM payments WHERE id = '{payment_id}';
   
   -- Check user premium status
   SELECT is_premium, premium_until FROM profiles WHERE id = '{user_id}';
   
   -- Check subscription record
   SELECT * FROM subscriptions WHERE user_id = '{user_id}';
   ```

8. **Verify** dashboard shows:
   - Premium subscription active
   - Correct expiry date
   - Access to premium content

### Test Cards

Use Purpl's test environment with test card numbers:
- Success: (Purpl test card)
- Decline: (Purpl test card)

## Dashboard Integration

The dashboard continues to work unchanged because:

1. **Subscription Status Display** (`src/pages/SubscriptionManagement.tsx`):
   - Reads `profiles.is_premium` and `profiles.premium_until`
   - Shows "Active" or "Free" badge
   - Displays expiry date and days remaining
   - Our payment confirmation updates these exact fields

2. **Dashboard Benefits** (`src/pages/Dashboard.tsx`):
   - Shows subscription card with premium benefits
   - Links to subscription management
   - Works with is_premium field we update

3. **Admin Pages**:
   - All admin analytics and user management pages
   - Use the same is_premium and premium_until fields
   - Continue to function correctly

## Environment Variables

Required in Supabase Edge Functions:

- `SUPABASE_URL`: Auto-provided
- `SUPABASE_SERVICE_ROLE_KEY`: Auto-provided
- `PUBLIC_APP_BASE_URL`: Set to your app URL (e.g., `https://preview--ignitia-spark-quest.lovable.app`)

Purpl credentials are stored encrypted in `payment_integration_settings` table.

## Security

1. **Authentication**: 
   - `purpl-create-order` requires JWT (logged-in users only)
   - `purpl-confirm` is public (no JWT) because Purpl redirects to it

2. **Payment Verification**:
   - Always verifies with Purpl API before marking as paid
   - Uses encrypted credentials from database
   - Checks payment status explicitly

3. **Merchant Reference**:
   - Unique per payment (includes timestamp)
   - Max length 36 characters (Purpl requirement)
   - Used to retrieve order from Purpl if needed

4. **Idempotency**:
   - Checks if payment already processed
   - Prevents double-processing of payments
   - Webhook can also process (redundant paths)

## Error Handling

The system handles various error scenarios:

1. **Order Creation Fails**:
   - Payment status set to 'failed'
   - User shown error message
   - Can retry from subscription page

2. **Payment Incomplete**:
   - Redirects to failure page
   - Shows payment status from Purpl
   - Allows user to try again

3. **Profile Update Fails**:
   - Payment marked as paid
   - Error logged
   - User redirected to failure with specific error
   - Admin can manually upgrade user

4. **Network Issues**:
   - All functions have comprehensive logging
   - Errors caught and user-friendly messages shown
   - Edge function logs available in Supabase dashboard

## Webhook (Backup Path)

The `purpl-webhook` function also processes payments:
- Called directly by Purpl when payment completes
- Provides redundant verification path
- Updates same database fields
- Ensures payment confirmation even if user closes browser

## Logging

All functions include detailed console logging:

```typescript
console.log("Creating Purpl order with merchant_reference:", payment.reference);
console.log("Order created successfully:", orderData.id);
console.log("Verifying payment with Purpl. Order ID:", payment.provider_payment_id);
console.log("Payment verified as paid, updating database");
console.log("User upgraded to premium successfully. Premium until:", premiumUntil);
```

View logs in Supabase Dashboard → Edge Functions → Select function → Logs

## Support & Troubleshooting

### Common Issues

1. **"Payment successful but not showing as premium"**
   - Check edge function logs for purpl-confirm
   - Verify payment status in payments table
   - Check if profile was updated

2. **"Checkout URL not working"**
   - Verify Purpl credentials in payment_integration_settings
   - Check if test_mode is set correctly
   - Ensure orderId is valid UUID

3. **"Payment stuck in pending"**
   - Check if user completed payment on Purpl
   - Verify purpl-confirm was called (check logs)
   - Manually verify with Purpl API if needed

### Manual Recovery

If a payment succeeded but user wasn't upgraded:

```sql
-- Get payment details
SELECT * FROM payments WHERE reference = 'monthly-1234567890';

-- Manually upgrade user (admin only)
UPDATE profiles 
SET is_premium = true, 
    premium_until = '2026-01-20T00:00:00Z'
WHERE id = '{user_id}';

-- Update payment status
UPDATE payments 
SET status = 'paid', 
    paid_at = NOW() 
WHERE id = '{payment_id}';
```

## Maintenance

### Monitoring

Check regularly:
1. Failed payments in `payments` table (status = 'failed')
2. Pending payments older than 1 hour
3. Edge function error rates in Supabase dashboard
4. User reports of payment issues

### Purpl API Changes

If Purpl changes their API:
1. Update `purpl-create-order` request format
2. Update `purpl-confirm` status checking logic
3. Test thoroughly in test environment
4. Update documentation

## Conclusion

The payment integration is now complete and production-ready. All payment tracking uses `merchant_reference` for reliable order retrieval, subscription status is properly updated in the database, and the dashboard continues to work as expected.

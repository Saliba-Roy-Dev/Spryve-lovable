# Payment Verification Workflow

## Overview

This document outlines the secure payment verification process for manual payment methods (OMT, Wish Transfer) in Ignitia. The workflow ensures payment authenticity while preventing fraud and unauthorized access.

## Security Architecture

### Defense Layers

1. **Row-Level Security (RLS) Policies**
   - Users can only INSERT payment events (cannot modify status)
   - Only admins can UPDATE payment event status
   - Service role can update for webhook processing
   - Users cannot self-approve payments

2. **Secure Storage**
   - Receipts stored in private `payment-receipts` bucket
   - Users can only upload/view receipts in their own folder (`user_id/`)
   - Admins can view all receipts
   - Signed URLs with 24-hour expiration

3. **Automated Fraud Detection**
   - Duplicate receipt detection (same file URL)
   - Timestamp analysis for rapid submissions
   - Amount and currency validation
   - Billing name verification

## Payment Flow

### 1. User Submission

**User Actions:**
1. Selects subscription plan
2. Completes billing information form
3. Chooses payment method (OMT or Wish Transfer)
4. Views transfer instructions with unique reference number
5. Uploads payment receipt (validates: size < 5MB, image format)
6. Submits payment event

**System Actions:**
```typescript
// Create payment event with pending status
{
  subscription_id: uuid,
  user_id: uuid,
  method: 'OMT' | 'WISH',
  status: 'pending_review', // Always starts as pending
  evidence_url: signedUrl,  // 24-hour signed URL
  payer_name: string,
  notes: string,
  created_at: timestamp
}
```

### 2. Admin Review

**Access:**
- Navigate to `/admin/payment-verification`
- Only accessible to users with `admin` role in `user_roles` table

**Dashboard Features:**
- **Stats Cards**: Real-time counts of pending, verified, rejected, and duplicate submissions
- **Payment Events Table**: All submissions sorted by submission date
- **Filters**: Status, method, date range
- **Real-time Updates**: Auto-refreshes when new payments submitted

### 3. Verification Process

#### Verification Checklist

**✅ Required Checks:**

1. **Receipt Authenticity**
   - [ ] Receipt is clear and readable
   - [ ] Contains payment provider logo/branding
   - [ ] Shows transaction date within reasonable timeframe
   - [ ] Not digitally altered (check for editing artifacts)

2. **Amount Verification**
   - [ ] Amount on receipt matches subscription plan amount
   - [ ] Currency matches (USD expected)
   - [ ] No unusual rounding or discrepancies

3. **Transaction Details**
   - [ ] Transaction reference number visible
   - [ ] Reference matches expected format
   - [ ] Payer name provided

4. **Billing Consistency**
   - [ ] Payer name matches or is reasonably similar to billing name
   - [ ] Account holder name visible on receipt (if applicable)
   - [ ] Email/phone match billing info

5. **Fraud Indicators**
   - [ ] Check for duplicate flag (system auto-detects)
   - [ ] Verify not a screenshot of someone else's receipt
   - [ ] Check submission timing (suspicious if multiple rapid submissions)
   - [ ] Look for pattern of rejected payments from same user

**🚨 Red Flags (Reject):**
- Duplicate receipt already approved for different user
- Clearly fabricated or edited receipt
- Amount doesn't match plan
- Multiple failed attempts with different receipts
- Receipt from unrelated transaction
- Suspicious timing patterns

**⚠️ Yellow Flags (Investigate):**
- Minor name discrepancies (typos, nicknames)
- Receipt date slightly outside normal range
- First-time duplicate (could be legitimate error)
- Unclear image quality (request re-upload)

#### Review Actions

**Approve Payment:**
```typescript
// Admin clicks "Approve & Activate"
// System updates:
{
  status: 'verified',
  reviewed_by: admin_user_id,
  reviewed_at: timestamp,
  verified_at: timestamp,
  notes: 'Optional admin notes'
}

// Subscription automatically activated:
subscription.status = 'active'
```

**User receives:**
- ✅ Email confirmation
- ✅ Access to paid content
- ✅ Subscription activated in dashboard

**Reject Payment:**
```typescript
// Admin clicks "Reject" with reason
// System updates:
{
  status: 'rejected',
  reviewed_by: admin_user_id,
  reviewed_at: timestamp,
  notes: 'Required: reason for rejection'
}

// Subscription remains:
subscription.status = 'pending'
```

**User receives:**
- ❌ Email notification with reason
- 📧 Instructions to resubmit with valid receipt
- 🔒 No access to paid content

## Fraud Detection Mechanisms

### 1. Duplicate Receipt Detection

**How It Works:**
```typescript
// System groups payment events by evidence_url
// Flags entries where same URL appears multiple times
const urlMap = new Map<string, number>();
events.forEach(e => {
  if (e.evidence_url) {
    urlMap.set(e.evidence_url, (urlMap.get(e.evidence_url) || 0) + 1);
  }
});
// Marks as duplicate if count > 1
```

**Admin View:**
- Orange "Duplicate" badge in table
- Warning banner in review dialog
- All submissions using same receipt listed

**Action:**
1. Review all submissions with same receipt
2. Determine legitimate owner
3. Approve one, reject others with reason: "Duplicate receipt"

### 2. Rapid Submission Monitoring

**Indicators:**
- Multiple submissions from same user within short timeframe
- Different receipts submitted rapidly
- Pattern suggests testing the system

**Action:**
- Flag for manual review
- Consider implementing rate limiting
- Contact user if suspicious

### 3. Amount Validation

**Automatic Checks:**
- Receipt amount must match plan amount
- Currency verification
- No unusual patterns

**Manual Checks:**
- Review for altered amounts
- Verify calculation correctness

## Edge Cases

### Case 1: Name Discrepancy
**Scenario:** Payer name doesn't exactly match billing name

**Examples of Acceptable:**
- "John Smith" vs "J. Smith"
- "Sarah Johnson" vs "Sarah J."
- Cultural name variations

**Examples of Unacceptable:**
- Completely different names
- Corporate name vs personal billing
- Generic names like "User" or "Test"

**Action:**
- ✅ Approve if reasonable variation
- ⚠️ Request clarification if major difference
- ❌ Reject if clearly fraudulent

### Case 2: Poor Image Quality
**Scenario:** Receipt is blurry or partially visible

**Action:**
1. Add review note: "Image quality insufficient"
2. Reject with reason: "Please resubmit a clear, fully visible receipt"
3. User can resubmit immediately

### Case 3: Duplicate Receipt (Legitimate)
**Scenario:** User accidentally submitted twice

**Action:**
1. Check submission timestamps (< 5 minutes apart = likely legitimate)
2. Verify same user_id on both submissions
3. Approve the first submission
4. Reject duplicate with note: "Duplicate submission - first one approved"

### Case 4: Partial Payment
**Scenario:** Receipt shows amount less than subscription total

**Action:**
- ❌ Reject: "Amount does not match subscription total"
- Instruct user to complete full payment

### Case 5: Receipt in Foreign Language
**Scenario:** Payment receipt in Arabic, French, or other language

**Action:**
- ✅ Acceptable if key details visible:
  - Amount (numbers are universal)
  - Date
  - Transaction ID
  - Provider branding
- Use translation tools if needed for suspicious cases

## Best Practices

### For Admins

1. **Review Daily**
   - Check dashboard at least once per business day
   - Prioritize pending reviews (affects user experience)
   - Respond within 24 hours when possible

2. **Document Decisions**
   - Always add notes when rejecting
   - Note fraud patterns observed
   - Build internal knowledge base

3. **Communicate Clearly**
   - Be specific in rejection reasons
   - Provide actionable next steps for users
   - Maintain professional tone

4. **Monitor Patterns**
   - Track repeat offenders
   - Note seasonal payment patterns
   - Identify common user errors for UX improvements

5. **Escalate Concerns**
   - Report sophisticated fraud attempts
   - Flag technical issues affecting verification
   - Suggest process improvements

### Security Reminders

⚠️ **Never:**
- Share admin credentials
- Approve payments outside the dashboard
- Manually update database records
- Share receipt images publicly
- Ignore duplicate flags

✅ **Always:**
- Use the official admin dashboard
- Follow the verification checklist
- Document suspicious activity
- Report security concerns
- Keep receipt images confidential

## Technical Implementation

### Database Schema

```sql
-- Payment Events Table
payment_events:
  - id: uuid (primary key)
  - subscription_id: uuid (foreign key)
  - user_id: uuid
  - method: text ('OMT' | 'WISH')
  - status: text ('pending_review' | 'verified' | 'rejected')
  - evidence_url: text (signed URL)
  - payer_name: text
  - notes: text
  - reviewed_by: uuid (admin user_id)
  - reviewed_at: timestamp
  - verified_at: timestamp
  - created_at: timestamp

-- RLS Policies
- Users can INSERT only
- Users cannot UPDATE status
- Admins can UPDATE all fields
- Service role can UPDATE (webhooks)
```

### Storage Structure

```
payment-receipts/
  ├── {user_id_1}/
  │   ├── receipt-{timestamp}-{random}.jpg
  │   └── receipt-{timestamp}-{random}.png
  ├── {user_id_2}/
  │   └── receipt-{timestamp}-{random}.jpg
  ...
```

### Admin Dashboard Routes

```
/admin                          → Admin home
/admin/payment-verification     → Payment verification dashboard
/admin/payment-settings         → Payment provider settings
```

## Future Enhancements

### Planned Features

1. **API Integration**
   - Direct OMT/Wish API verification
   - Automated approval for matching transactions
   - Reduce manual review workload

2. **OCR Implementation**
   - Automatic text extraction from receipts
   - Auto-populate transaction details
   - Faster verification process

3. **Risk Scoring**
   - Machine learning fraud detection
   - Automatic flagging of high-risk submissions
   - Prioritize review queue by risk level

4. **Improved Notifications**
   - SMS alerts for admins on new submissions
   - Email templates for rejection reasons
   - In-app notification system

5. **Analytics Dashboard**
   - Payment approval rates
   - Average review time
   - Fraud pattern detection
   - User behavior analysis

## Support & Resources

### For Admins

- **Dashboard**: https://ignitia.app/admin/payment-verification
- **Support Email**: admin@ignitia.app
- **Security Issues**: security@ignitia.app

### For Users

- **Help Center**: https://ignitia.app/help/payments
- **Support**: support@ignitia.app

## Compliance & Legal

### Data Retention

- Payment receipts stored for minimum 7 years (financial record compliance)
- User data handled per GDPR requirements
- Receipts automatically encrypted at rest

### Privacy

- Receipt images only accessible to:
  - The user who uploaded it
  - Admin reviewers
  - System administrators (limited access)
- Never shared with third parties
- Deleted upon user account deletion request (with legal exception for financial records)

### Audit Trail

- All admin actions logged with timestamps
- Reviewer identity recorded
- Change history maintained
- Audit logs retained indefinitely

---

## Quick Reference

### Approval Criteria
✅ Amount matches  
✅ Receipt authentic  
✅ Name reasonably matches  
✅ No duplicate concerns  
✅ Receipt clear and complete  

### Rejection Reasons
❌ Duplicate receipt  
❌ Amount mismatch  
❌ Poor image quality  
❌ Suspicious activity  
❌ Incomplete information  

### Response Times
- Target: < 24 hours for review
- Critical: Flag urgent submissions
- Weekend: May have delayed reviews

---

**Last Updated:** 2025-10-29  
**Version:** 1.0  
**Maintained By:** Security Team

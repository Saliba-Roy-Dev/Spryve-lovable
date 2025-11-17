-- Update plans with discounted PRODUCTION pricing and Purpl variation IDs
-- Product ID: 71 (Ignitia Premium Plan)

UPDATE plans 
SET 
  amount_minor = 750,
  description = 'Full access - billed monthly (50% launch discount)',
  purpl_product_id = '859',
  updated_at = now()
WHERE slug = 'monthly';

UPDATE plans 
SET 
  amount_minor = 2250,
  description = 'Full access - billed quarterly (44% launch discount)',
  purpl_product_id = '857',
  updated_at = now()
WHERE slug = 'quarterly';

UPDATE plans 
SET 
  amount_minor = 9000,
  description = 'Full access - billed yearly (40% launch discount)',
  purpl_product_id = '858',
  updated_at = now()
WHERE slug = 'yearly';

-- Note: Full-price variations for future use:
-- monthly: variation 854 ($15.00)
-- quarterly: variation 855 ($40.00)
-- yearly: variation 856 ($150.00)
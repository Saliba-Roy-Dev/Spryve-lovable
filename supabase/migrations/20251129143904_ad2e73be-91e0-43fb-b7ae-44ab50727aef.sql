-- Add detailed_description column for expanded card content
ALTER TABLE public.coming_soon_features 
ADD COLUMN detailed_description text;

-- Update existing features with detailed descriptions
UPDATE public.coming_soon_features 
SET detailed_description = 'These cutting-edge tools will help streamline your workflow with AI-powered features, automation capabilities, and smart templates. Access exclusive utilities designed specifically for early-stage startups, including pitch deck builders, financial modeling tools, and customer discovery frameworks that adapt to your industry.'
WHERE title = 'New Startup Tools';

UPDATE public.coming_soon_features 
SET detailed_description = 'Our advanced analytics engine will provide personalized opportunity matching based on your startup''s profile, stage, and industry. Get real-time insights into program acceptance rates, funding patterns, and success metrics. Receive intelligent recommendations that help you discover hidden opportunities perfectly aligned with your venture''s unique needs and goals.'
WHERE title = 'Deeper Insights';

UPDATE public.coming_soon_features 
SET detailed_description = 'Unlock a comprehensive learning platform featuring interactive courses, expert-led workshops, and case studies from successful founders. Access on-demand video content, downloadable resources, and community-driven knowledge sharing. Learn at your own pace with structured learning paths covering fundraising, growth hacking, product development, and scaling strategies.'
WHERE title = 'Enhanced Learning Experience';
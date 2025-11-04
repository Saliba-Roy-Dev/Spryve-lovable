-- Update banners type constraint to include 'program'
ALTER TABLE public.banners 
DROP CONSTRAINT banners_type_check;

ALTER TABLE public.banners 
ADD CONSTRAINT banners_type_check CHECK (type IN ('partner', 'category', 'program'));

-- Insert sample program entries into banners table
INSERT INTO public.banners (type, name, logo_url, is_active, priority) VALUES
('program', '500 Global', 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=200&fit=crop', true, 1),
('program', 'Antler', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=200&h=200&fit=crop', true, 2),
('program', 'Startup World Cup', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=200&h=200&fit=crop', true, 3),
('program', 'Dubai Future Foundation', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop', true, 4),
('program', 'Y Combinator', 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200&h=200&fit=crop', true, 5);
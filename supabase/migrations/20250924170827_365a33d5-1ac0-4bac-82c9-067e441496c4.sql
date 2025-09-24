-- Create organizations table
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create org role enum (without IF NOT EXISTS)
DO $$ BEGIN
    CREATE TYPE app_org_role AS ENUM ('owner', 'admin', 'editor', 'viewer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create org_members table
CREATE TABLE IF NOT EXISTS public.org_members (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    role app_org_role NOT NULL DEFAULT 'viewer',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(org_id, user_id)
);

-- Create activity_log table
CREATE TABLE IF NOT EXISTS public.activity_log (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    actor UUID NOT NULL,
    action TEXT NOT NULL,
    subject_type TEXT NOT NULL,
    subject_id UUID NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add missing columns to existing resources table
ALTER TABLE public.resources ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;
ALTER TABLE public.resources ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Enable RLS on new tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- RLS policies for organizations
CREATE POLICY "Organizations are viewable by members" 
    ON public.organizations 
    FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.org_members 
            WHERE org_id = organizations.id 
            AND user_id = auth.uid()
        )
    );

-- RLS policies for org_members
CREATE POLICY "Org members are viewable by org members" 
    ON public.org_members 
    FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.org_members om 
            WHERE om.org_id = org_members.org_id 
            AND om.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can manage org members" 
    ON public.org_members 
    FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM public.org_members om 
            WHERE om.org_id = org_members.org_id 
            AND om.user_id = auth.uid() 
            AND om.role IN ('owner', 'admin')
        )
    );

-- RLS policies for activity_log
CREATE POLICY "Activity log viewable by authenticated users" 
    ON public.activity_log 
    FOR SELECT 
    USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert activity log" 
    ON public.activity_log 
    FOR INSERT 
    WITH CHECK (auth.uid() IS NOT NULL);
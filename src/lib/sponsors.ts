import { supabase } from "@/integrations/supabase/client";

export type Sponsor = {
  id: string;
  name: string;
  url?: string | null;
  logo_url?: string | null;
  kind: 'sponsor' | 'program' | 'partner';
  priority: number;
  is_active: boolean;
};

const FALLBACK_SPONSORS: Sponsor[] = [
  { id: '1', name: 'Y Combinator', url: 'https://www.ycombinator.com', logo_url: null, kind: 'program', priority: 10, is_active: true },
  { id: '2', name: '500 Global', url: 'https://500.co', logo_url: null, kind: 'program', priority: 20, is_active: true },
  { id: '3', name: 'Antler', url: 'https://www.antler.co', logo_url: null, kind: 'program', priority: 30, is_active: true },
  { id: '4', name: 'Startup World Cup', url: 'https://startupworldcup.io', logo_url: null, kind: 'program', priority: 40, is_active: true },
  { id: '5', name: 'Dubai Future Accelerators', url: 'https://www.dubaifuture.ae', logo_url: null, kind: 'program', priority: 50, is_active: true },
  { id: '6', name: 'Endeavor', url: 'https://endeavor.org', logo_url: null, kind: 'partner', priority: 60, is_active: true },
  { id: '7', name: 'Techstars', url: 'https://www.techstars.com', logo_url: null, kind: 'program', priority: 70, is_active: true },
  { id: '8', name: 'Plug and Play', url: 'https://www.plugandplaytechcenter.com', logo_url: null, kind: 'program', priority: 80, is_active: true },
  { id: '9', name: 'Flat6Labs', url: 'https://www.flat6labs.com', logo_url: null, kind: 'program', priority: 90, is_active: true },
];

export async function listSponsors(): Promise<Sponsor[]> {
  try {
    const { data, error } = await supabase
      .from('sponsors')
      .select('*')
      .eq('is_active', true)
      .order('priority', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw error;
    if (!data || data.length === 0) return FALLBACK_SPONSORS;
    
    return data as Sponsor[];
  } catch (error) {
    console.error('Error fetching sponsors:', error);
    return FALLBACK_SPONSORS;
  }
}

export async function getAllSponsors(): Promise<Sponsor[]> {
  const { data, error } = await supabase
    .from('sponsors')
    .select('*')
    .order('priority', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return (data as Sponsor[]) || [];
}

export async function createSponsor(sponsor: Omit<Sponsor, 'id'>): Promise<Sponsor> {
  const { data, error } = await supabase
    .from('sponsors')
    .insert(sponsor)
    .select()
    .single();

  if (error) throw error;
  return data as Sponsor;
}

export async function updateSponsor(id: string, updates: Partial<Sponsor>): Promise<Sponsor> {
  const { data, error } = await supabase
    .from('sponsors')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Sponsor;
}

export async function deleteSponsor(id: string): Promise<void> {
  const { error } = await supabase
    .from('sponsors')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function updateSponsorsPriority(updates: { id: string; priority: number }[]): Promise<void> {
  const promises = updates.map(({ id, priority }) =>
    supabase.from('sponsors').update({ priority }).eq('id', id)
  );
  
  const results = await Promise.all(promises);
  const errors = results.filter(r => r.error);
  
  if (errors.length > 0) {
    throw new Error('Failed to update priorities');
  }
}

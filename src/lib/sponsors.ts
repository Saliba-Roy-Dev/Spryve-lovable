import { supabase } from "@/integrations/supabase/client";

export type Sponsor = {
  id: string;
  name: string;
  url?: string | null;
  logo_url?: string | null;
  kind: 'sponsor' | 'program' | 'partner';
};

const FALLBACK_SPONSORS: Sponsor[] = [
  { id: '1', name: 'Y Combinator', url: 'https://www.ycombinator.com', kind: 'program', logo_url: null },
  { id: '2', name: '500 Global', url: 'https://500.co', kind: 'program', logo_url: null },
  { id: '3', name: 'Antler', url: 'https://www.antler.co', kind: 'program', logo_url: null },
  { id: '4', name: 'Startup World Cup', url: 'https://startupworldcup.io', kind: 'program', logo_url: null },
  { id: '5', name: 'Dubai Future Accelerators', url: 'https://www.dubaifuture.ae', kind: 'program', logo_url: null },
  { id: '6', name: 'Endeavor', url: 'https://endeavor.org', kind: 'partner', logo_url: null },
  { id: '7', name: 'Techstars', url: 'https://www.techstars.com', kind: 'program', logo_url: null },
  { id: '8', name: 'Plug and Play', url: 'https://www.plugandplaytechcenter.com', kind: 'program', logo_url: null },
  { id: '9', name: 'Flat6Labs', url: 'https://www.flat6labs.com', kind: 'program', logo_url: null },
];

/**
 * Fetches active sponsors from Supabase, ordered by priority and name.
 * Falls back to default list if fetch fails or returns empty.
 */
export async function listSponsors(): Promise<Sponsor[]> {
  try {
    const { data, error } = await supabase
      .from('sponsors')
      .select('id, name, url, logo_url, kind')
      .eq('is_active', true)
      .order('priority', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching sponsors:', error);
      return FALLBACK_SPONSORS;
    }

    if (!data || data.length === 0) {
      return FALLBACK_SPONSORS;
    }

    return data as Sponsor[];
  } catch (error) {
    console.error('Failed to fetch sponsors:', error);
    return FALLBACK_SPONSORS;
  }
}

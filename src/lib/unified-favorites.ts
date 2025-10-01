import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const FAVORITES_STORAGE_KEY = 'ignitia_favorites';

export interface UnifiedFavorite {
  id: string;
  type: 'resource' | 'program';
  title: string;
  shortDesc: string;
  logoUrl?: string;
  externalUrl: string;
  slug?: string;
}

export interface FavoritesState {
  favoriteIds: string[];
  favorites: UnifiedFavorite[];
  toggleFavorite: (id: string, type: 'resource' | 'program', title: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
}

// Get favorites from localStorage
export const getLocalFavorites = (): string[] => {
  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

// Save favorites to localStorage  
export const setLocalFavorites = (favoriteIds: string[]) => {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
  } catch {
    // Silent fail
  }
};

// Toggle favorite for authenticated users - handles both resources and programs
export const toggleAuthenticatedFavorite = async (
  id: string, 
  type: 'resource' | 'program'
): Promise<boolean> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  if (type === 'resource') {
    // Check if already favorited
    const { data: existing } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', session.user.id)
      .eq('resource_id', id)
      .maybeSingle();

    if (existing) {
      // Remove favorite
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', session.user.id)
        .eq('resource_id', id);

      if (error) throw error;
      return false;
    } else {
      // Add favorite
      const { error } = await supabase
        .from('favorites')
        .insert({ 
          user_id: session.user.id,
          resource_id: id
        });

      if (error) throw error;
      return true;
    }
  } else {
    // Handle program favorites
    const { data: existing } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', session.user.id)
      .eq('program_id', id)
      .maybeSingle();

    if (existing) {
      // Remove favorite
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', session.user.id)
        .eq('program_id', id);

      if (error) throw error;
      return false;
    } else {
      // Add favorite
      const { error } = await supabase
        .from('favorites')
        .insert({ 
          user_id: session.user.id,
          program_id: id
        });

      if (error) throw error;
      return true;
    }
  }
};

// Get user's favorites from database
export const getUserFavorites = async (): Promise<string[]> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return getLocalFavorites();

  try {
    const { data: favorites } = await supabase
      .from('favorites')
      .select('resource_id, program_id')
      .eq('user_id', session.user.id);

    const resourceIds = favorites?.map(f => f.resource_id).filter(Boolean) || [];
    const programIds = favorites?.map(f => f.program_id).filter(Boolean) || [];
    
    return [...resourceIds, ...programIds];
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return getLocalFavorites();
  }
};

// Get full favorite items with details
export const getUserFavoritesWithDetails = async (): Promise<UnifiedFavorite[]> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    console.log('No session found, returning empty favorites');
    return [];
  }

  try {
    console.log('Fetching favorites for user:', session.user.id);
    
    const unifiedFavorites: UnifiedFavorite[] = [];
    
    // Get resource favorites from database
    const { data: resourceFavorites, error: resourceError } = await supabase
      .from('favorites')
      .select(`
        resource_id,
        resources (id, title, short_desc, logo_url, external_url, slug)
      `)
      .eq('user_id', session.user.id)
      .not('resource_id', 'is', null);

    if (resourceError) {
      console.error('Error fetching resource favorites:', resourceError);
    } else {
      console.log('Raw resource favorites:', resourceFavorites);
      
      resourceFavorites?.forEach(fav => {
        if (fav.resource_id && fav.resources) {
          const resource = Array.isArray(fav.resources) ? fav.resources[0] : fav.resources;
          if (resource) {
            console.log('Adding resource to unified favorites:', resource);
            unifiedFavorites.push({
              id: resource.id,
              type: 'resource',
              title: resource.title,
              shortDesc: resource.short_desc,
              logoUrl: resource.logo_url,
              externalUrl: resource.external_url,
              slug: resource.slug
            });
          }
        }
      });
    }

    // Get program favorites from database
    const { data: programFavorites, error: programError } = await supabase
      .from('favorites')
      .select(`
        program_id,
        programs (id, title, short_desc, logo_url, slug)
      `)
      .eq('user_id', session.user.id)
      .not('program_id', 'is', null);

    if (programError) {
      console.error('Error fetching program favorites:', programError);
    } else {
      console.log('Raw program favorites:', programFavorites);
      
      programFavorites?.forEach(fav => {
        if (fav.program_id && fav.programs) {
          const program = Array.isArray(fav.programs) ? fav.programs[0] : fav.programs;
          if (program) {
            console.log('Adding program to unified favorites:', program);
            unifiedFavorites.push({
              id: program.id,
              type: 'program',
              title: program.title,
              shortDesc: program.short_desc,
              logoUrl: program.logo_url,
              externalUrl: `/programs?program=${program.slug}`,
              slug: program.slug
            });
          }
        }
      });
    }

    console.log('Final unified favorites:', unifiedFavorites);
    return unifiedFavorites;
  } catch (error) {
    console.error('Error fetching favorite details:', error);
    return [];
  }
};

// Main toggle function that handles both authenticated and unauthenticated users
export const toggleFavorite = async (
  id: string,
  type: 'resource' | 'program',
  title: string,
  currentFavorites: string[],
  setFavorites: (favorites: string[]) => void
): Promise<void> => {
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    try {
      const isNowFavorited = await toggleAuthenticatedFavorite(id, type);
      
      if (isNowFavorited) {
        setFavorites([...currentFavorites, id]);
        toast({
          title: "Saved!",
          description: `${title} has been saved to your favorites.`,
        });
      } else {
        setFavorites(currentFavorites.filter(fid => fid !== id));
        toast({
          title: "Removed",
          description: `${title} has been removed from your favorites.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update favorites. Please try again.",
        variant: "destructive",
      });
    }
  } else {
    // Handle unauthenticated users with localStorage
    const isFavorited = currentFavorites.includes(id);
    let newFavorites: string[];

    if (isFavorited) {
      newFavorites = currentFavorites.filter(fid => fid !== id);
      toast({
        title: "Removed locally",
        description: `${title} has been removed from your local favorites.`,
      });
    } else {
      newFavorites = [...currentFavorites, id];
      toast({
        title: "Saved locally",
        description: "Saved locally — sign up to sync across devices!",
      });
    }

    setFavorites(newFavorites);
    setLocalFavorites(newFavorites);
  }
};
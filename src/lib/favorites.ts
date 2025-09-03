import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const FAVORITES_STORAGE_KEY = 'ignitia_favorites';

export interface FavoritesState {
  favoriteIds: string[];
  toggleFavorite: (resourceId: string, resourceTitle: string) => Promise<void>;
  isFavorite: (resourceId: string) => boolean;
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

// Toggle favorite for authenticated users
export const toggleAuthenticatedFavorite = async (resourceId: string): Promise<boolean> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  // Check if already favorited
  const { data: existing } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', session.user.id)
    .eq('resource_id', resourceId)
    .single();

  if (existing) {
    // Remove favorite
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', session.user.id)
      .eq('resource_id', resourceId);

    if (error) throw error;
    return false;
  } else {
    // Add favorite
    const { error } = await supabase
      .from('favorites')
      .insert({ user_id: session.user.id, resource_id: resourceId });

    if (error) throw error;
    return true;
  }
};

// Get user's favorites from database
export const getUserFavorites = async (): Promise<string[]> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return [];

  const { data: favorites } = await supabase
    .from('favorites')
    .select('resource_id')
    .eq('user_id', session.user.id);

  return favorites?.map(f => f.resource_id) || [];
};

// Main toggle function that handles both authenticated and unauthenticated users
export const toggleFavorite = async (
  resourceId: string, 
  resourceTitle: string,
  currentFavorites: string[],
  setFavorites: (favorites: string[]) => void
): Promise<void> => {
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    try {
      const isNowFavorited = await toggleAuthenticatedFavorite(resourceId);
      
      if (isNowFavorited) {
        setFavorites([...currentFavorites, resourceId]);
        toast({
          title: "Saved!",
          description: `${resourceTitle} has been saved to your favorites.`,
        });
      } else {
        setFavorites(currentFavorites.filter(id => id !== resourceId));
        toast({
          title: "Removed",
          description: `${resourceTitle} has been removed from your favorites.`,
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
    const isFavorited = currentFavorites.includes(resourceId);
    let newFavorites: string[];

    if (isFavorited) {
      newFavorites = currentFavorites.filter(id => id !== resourceId);
      toast({
        title: "Removed locally",
        description: `${resourceTitle} has been removed from your local favorites.`,
      });
    } else {
      newFavorites = [...currentFavorites, resourceId];
      toast({
        title: "Saved locally",
        description: "Saved locally — sign up to sync across devices!",
      });
    }

    setFavorites(newFavorites);
    setLocalFavorites(newFavorites);
  }
};
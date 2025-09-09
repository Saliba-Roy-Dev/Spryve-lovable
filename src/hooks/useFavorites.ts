import { useState, useEffect } from 'react';
import useSWR, { mutate } from 'swr';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface UnifiedFavorite {
  id: string;
  type: 'resource' | 'program';
  title: string;
  shortDesc: string;
  logoUrl?: string;
  externalUrl: string;
  slug?: string;
}

const FAVORITES_STORAGE_KEY = 'ignitia_favorites';

// Fetcher with timeout
const fetchWithTimeout = async (key: string, timeoutMs = 10000) => {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Request timed out')), timeoutMs)
  );
  
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return [];

    const fetchPromise = supabase
      .from('favorites')
      .select(`
        resource_id,
        resources (id, title, short_desc, logo_url, external_url, slug)
      `)
      .eq('user_id', session.user.id)
      .not('resource_id', 'is', null);

    const { data: resourceFavorites, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;

    if (error) throw error;

    const unifiedFavorites: UnifiedFavorite[] = [];
    
    resourceFavorites?.forEach(fav => {
      if (fav.resource_id && fav.resources) {
        const resource = Array.isArray(fav.resources) ? fav.resources[0] : fav.resources;
        if (resource) {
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

    return unifiedFavorites;
  } catch (error) {
    throw error;
  }
};

export const useFavorites = () => {
  const { user } = useAuth();
  
  const { data: favorites = [], error, isLoading, mutate: mutateFavorites } = useSWR(
    user?.id ? `favorites-${user.id}` : null,
    () => fetchWithTimeout(`favorites-${user.id}`),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      errorRetryCount: 2,
      errorRetryInterval: 1000,
    }
  );

  const toggleFavorite = async (favorite: UnifiedFavorite, isRemoving = false) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save favorites.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Optimistic update
      const currentFavorites = favorites || [];
      let optimisticFavorites: UnifiedFavorite[];
      
      if (isRemoving) {
        optimisticFavorites = currentFavorites.filter(f => f.id !== favorite.id);
      } else {
        optimisticFavorites = [...currentFavorites, favorite];
      }

      // Update cache immediately
      mutateFavorites(optimisticFavorites, false);

      // Make API call
      if (favorite.type === 'resource') {
        if (isRemoving) {
          const { error } = await supabase
            .from('favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('resource_id', favorite.id);
          
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('favorites')
            .insert({ 
              user_id: user.id,
              resource_id: favorite.id
            });
          
          if (error) throw error;
        }
      } else {
        // Handle programs with localStorage for now
        const localFavorites = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) || '[]');
        if (isRemoving) {
          const filtered = localFavorites.filter((fid: string) => fid !== favorite.id);
          localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(filtered));
        } else {
          localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...localFavorites, favorite.id]));
        }
      }

      // Revalidate cache
      mutateFavorites();

      toast({
        title: isRemoving ? "Removed" : "Saved!",
        description: `${favorite.title} has been ${isRemoving ? 'removed from' : 'saved to'} your favorites.`,
      });

    } catch (error) {
      console.error('Error toggling favorite:', error);
      
      // Revert optimistic update
      mutateFavorites();
      
      toast({
        title: "Error",
        description: error.message === 'Request timed out' ? 
          "Request timed out. Please try again." : 
          "Failed to update favorites. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isFavorite = (id: string) => {
    return favorites.some(f => f.id === id);
  };

  return {
    favorites,
    isLoading,
    error,
    toggleFavorite,
    isFavorite,
    refetch: () => mutateFavorites(),
  };
};
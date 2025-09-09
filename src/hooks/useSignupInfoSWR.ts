import useSWR from 'swr';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface SignupInfo {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  country: string;
  email: string;
  phone?: string;
  industry?: string;
  startup_name?: string;
  brief: string;
  created_at: string;
}

// Fetcher with timeout
const fetchSignupInfo = async (key: string, timeoutMs = 10000) => {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Request timed out')), timeoutMs)
  );
  
  try {
    const userId = key.split('-')[1];
    const fetchPromise = supabase
      .from('signup_info')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
};

export const useSignupInfoSWR = () => {
  const { user } = useAuth();
  
  const { data: signupInfo, error, isLoading, mutate } = useSWR(
    user?.id ? `signupInfo-${user.id}` : null,
    fetchSignupInfo,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      errorRetryCount: 2,
      errorRetryInterval: 1000,
    }
  );

  const updateSignupInfo = async (formData: any) => {
    if (!user?.id) {
      toast({
        title: "Error",
        description: "Please sign in to update your profile.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const updatedData = {
        user_id: user.id,
        email: user.email || formData.email,
        full_name: formData.full_name,
        age: formData.age,
        country: formData.country,
        phone: formData.phone || '',
        industry: formData.industry || '',
        startup_name: formData.startup_name || '',
        brief: formData.brief,
      };

      // Optimistic update
      mutate({ ...signupInfo, ...updatedData } as SignupInfo, false);

      const { data, error } = await supabase
        .from('signup_info')
        .upsert(updatedData)
        .select()
        .single();

      if (error) throw error;

      // Update cache with server response
      mutate(data);

      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });

      return data;
    } catch (error) {
      console.error('Error updating signup info:', error);
      
      // Revert optimistic update
      mutate();
      
      toast({
        title: "Error",
        description: error.message === 'Request timed out' ? 
          "Request timed out. Please try again." : 
          "Failed to update profile. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  return {
    signupInfo,
    isLoading,
    error,
    updateSignupInfo,
    refetch: () => mutate(),
  };
};
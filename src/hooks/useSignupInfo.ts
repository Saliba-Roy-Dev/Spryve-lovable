import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface SignupInfo {
  id: string;
  user_id: string;
  full_name: string;
  age: number;
  country: string;
  country_other?: string;
  email: string;
  phone?: string;
  industry?: string;
  industry_other?: string;
  startup_name?: string;
  brief?: string;
  created_at: string;
}

export const useSignupInfo = () => {
  const { user } = useAuth();
  const [signupInfo, setSignupInfo] = useState<SignupInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSignupInfo = async () => {
    if (!user?.id) {
      setSignupInfo(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('signup_info')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setSignupInfo(data);
    } catch (err) {
      console.error('Error fetching signup info:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSignupInfo();
  }, [user?.id]);

  const updateSignupInfo = (data: SignupInfo) => {
    setSignupInfo(data);
  };

  const clearSignupInfo = () => {
    setSignupInfo(null);
  };

  return {
    signupInfo,
    loading,
    error,
    refetch: fetchSignupInfo,
    updateSignupInfo,
    clearSignupInfo,
  };
};
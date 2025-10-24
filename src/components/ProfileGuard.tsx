import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSignupInfo } from '@/hooks/useSignupInfo';
import { Loader2 } from 'lucide-react';

interface ProfileGuardProps {
  children: React.ReactNode;
}

const ProfileGuard: React.FC<ProfileGuardProps> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const { signupInfo, loading: profileLoading } = useSignupInfo();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (authLoading || profileLoading) return;

    if (!user) {
      navigate('/auth', { state: { from: location }, replace: true });
      return;
    }

    // Check if profile is incomplete
    if (!signupInfo?.profile_completed) {
      navigate('/onboarding/profile', { state: { from: location }, replace: true });
      return;
    }
  }, [user, signupInfo, authLoading, profileLoading, navigate, location]);

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !signupInfo?.profile_completed) {
    return null;
  }

  return <>{children}</>;
};

export default ProfileGuard;

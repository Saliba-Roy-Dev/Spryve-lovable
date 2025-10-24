import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSignupInfo } from '@/hooks/useSignupInfo';
import ProfileFormModal from '@/components/ProfileFormModal';
import { Loader2 } from 'lucide-react';

const ProfileOnboarding = () => {
  const { user, loading: authLoading } = useAuth();
  const { signupInfo, loading: profileLoading } = useSignupInfo();
  const navigate = useNavigate();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Prevent navigation away from this page
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!signupInfo?.profile_completed) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [signupInfo]);

  useEffect(() => {
    if (authLoading || profileLoading) return;

    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }

    // If profile is complete, redirect to intended destination or home
    if (signupInfo?.profile_completed) {
      const from = (location.state as any)?.from?.pathname || '/';
      navigate(from, { replace: true });
      return;
    }

    // Show modal if profile is not complete
    setIsModalOpen(true);
  }, [user, signupInfo, authLoading, profileLoading, navigate, location]);

  const handleProfileComplete = () => {
    const from = (location.state as any)?.from?.pathname || '/';
    navigate(from, { replace: true });
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl">
        <ProfileFormModal
          isOpen={isModalOpen}
          onClose={() => {}} // No-op, cannot close
          onComplete={handleProfileComplete}
          currentData={signupInfo}
          allowSkip={false}
          isBlocking={true}
        />
      </div>
    </div>
  );
};

export default ProfileOnboarding;

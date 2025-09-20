import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getComingSoonConfig, canBypassGate } from '@/lib/coming-soon';
import ComingSoon from './coming-soon';

interface ComingSoonGateProps {
  section: 'programs' | 'resources' | 'subscription';
  children: React.ReactNode;
}

const comingSoonContent = {
  programs: {
    title: 'Startup Programs Coming Soon',
    subtitle: 'We\'re curating the best startup programs and accelerators just for you. Get notified when we launch!',
  },
  resources: {
    title: 'Resources Hub Coming Soon',
    subtitle: 'Discover the best tools, guides, and resources to grow your startup. Be the first to know when we go live!',
  },
  subscription: {
    title: 'Premium Plans Coming Soon',
    subtitle: 'Unlock exclusive features and premium content to accelerate your startup journey. Join the waitlist now!',
  },
};

export const ComingSoonGate = ({ section, children }: ComingSoonGateProps) => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const config = getComingSoonConfig();
  
  const sectionConfig = config[section];
  
  // If not gated, show normal content
  if (!sectionConfig.isGated) {
    return <>{children}</>;
  }
  
  // Check if user can bypass
  if (canBypassGate(user, searchParams, sectionConfig)) {
    return <>{children}</>;
  }
  
  // Show coming soon page
  const content = comingSoonContent[section];
  return (
    <ComingSoon
      title={content.title}
      subtitle={content.subtitle}
      launchIso={sectionConfig.launchDate}
      section={section}
    />
  );
};
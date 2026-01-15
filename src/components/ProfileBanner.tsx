import React from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface ProfileBannerProps {
  onComplete: () => void;
  onDismiss: () => void;
}

const ProfileBanner: React.FC<ProfileBannerProps> = ({ onComplete, onDismiss }) => {
  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl p-4 mt-20 mb-6 flex items-center justify-between shadow-lg shadow-primary/5">
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">
          Complete your profile to personalize recommendations
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Tell us about yourself to get better startup program suggestions
        </p>
      </div>
      <div className="flex items-center gap-2 ml-4">
        <Button
          onClick={onComplete}
          size="sm"
          className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
        >
          Finish now
        </Button>
        <Button
          onClick={onDismiss}
          size="sm"
          variant="ghost"
          aria-label="Dismiss banner"
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ProfileBanner;
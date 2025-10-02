import React from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface ProfileBannerProps {
  onComplete: () => void;
  onDismiss: () => void;
}

const ProfileBanner: React.FC<ProfileBannerProps> = ({ onComplete, onDismiss }) => {
  return (
    <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mt-20 mb-6 flex items-center justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-primary">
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
          className="bg-primary hover:bg-primary/90"
        >
          Finish now
        </Button>
        <Button
          onClick={onDismiss}
          size="sm"
          variant="ghost"
          aria-label="Dismiss banner"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ProfileBanner;
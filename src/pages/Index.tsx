import { useEffect, useState } from "react";
import Navigation from "@/components/ui/navigation";
import TableOneLayout from "@/components/tableone-layout";
import Footer from "@/components/ui/footer";
import ProfileFormModal from "@/components/ProfileFormModal";
import ProfileBanner from "@/components/ProfileBanner";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { useAuth } from "@/contexts/AuthContext";
import { useSignupInfo } from "@/hooks/useSignupInfo";

const Index = () => {
  const { user, isFirstTimeUser, clearFirstTimeUserFlag } = useAuth();
  const { signupInfo, updateSignupInfo } = useSignupInfo();
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    document.title = "Ignitia - Find Your Perfect Startup Journey";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover competitions, incubators, and accelerators that match your startup\'s vision. Connect with the right opportunities to fuel your entrepreneurial success.');
    }
  }, []);

  // Handle questionnaire modal visibility
  useEffect(() => {
    if (user && isFirstTimeUser && !signupInfo) {
      const dismissed = localStorage.getItem('ignitia.questionnaire.dismissed');
      if (!dismissed) {
        setShowQuestionnaire(true);
      } else {
        setShowBanner(true);
      }
    }
  }, [user, isFirstTimeUser, signupInfo]);

  // Show banner if user skipped questionnaire and is logged in without signup info
  useEffect(() => {
    if (user && !signupInfo && !isFirstTimeUser) {
      const dismissed = localStorage.getItem('ignitia.questionnaire.dismissed');
      const permanentlyDismissed = localStorage.getItem('ignitia.questionnaire.permanent');
      if (dismissed && !permanentlyDismissed) {
        setShowBanner(true);
      }
    }
  }, [user, signupInfo, isFirstTimeUser]);

  const handleQuestionnaireComplete = (data: any) => {
    updateSignupInfo(data);
    clearFirstTimeUserFlag();
    setShowQuestionnaire(false);
    localStorage.removeItem('ignitia.questionnaire.dismissed');
  };

  const handleQuestionnaireClose = () => {
    clearFirstTimeUserFlag();
    setShowQuestionnaire(false);
  };

  const handleBannerComplete = () => {
    setShowBanner(false);
    setShowQuestionnaire(true);
  };

  const handleBannerDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('ignitia.questionnaire.permanent', 'true');
  };

  return (
    <div className="min-h-screen relative">
      <Navigation />
      <div className="container mx-auto px-4 pt-4">
        {showBanner && (
          <ProfileBanner
            onComplete={handleBannerComplete}
            onDismiss={handleBannerDismiss}
          />
        )}
        <StickyOnScroll offset={8}>
          <div className="px-1">
            <ContactCallTab />
          </div>
        </StickyOnScroll>
      </div>
      <TableOneLayout signupInfo={signupInfo} />
      <Footer />
      
      <ProfileFormModal
        isOpen={showQuestionnaire}
        onClose={handleQuestionnaireClose}
        onComplete={handleQuestionnaireComplete}
        allowSkip={true}
      />
    </div>
  );
};

export default Index;

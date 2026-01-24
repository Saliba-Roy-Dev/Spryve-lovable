import { useEffect, useState } from "react";
import Navigation from "@/components/ui/navigation";
import TableOneLayout from "@/components/tableone-layout";
import Footer from "@/components/ui/footer";
import ProfileFormModal from "@/components/ProfileFormModal";
import ProfileBanner from "@/components/ProfileBanner";
import ContactCallTab from "@/components/contact-call-tab";
import ComingSoon from "@/components/ComingSoon";
import { useAuth } from "@/contexts/AuthContext";
import { useSignupInfo } from "@/hooks/useSignupInfo";
import { SEOHead } from "@/components/SEOHead";
import { StructuredData, createOrganizationSchema, createWebPageSchema } from "@/components/StructuredData";

const Index = () => {
  const { user, isFirstTimeUser, clearFirstTimeUserFlag } = useAuth();
  const { signupInfo, updateSignupInfo } = useSignupInfo();
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  const schemas = [
    createOrganizationSchema(),
    createWebPageSchema(
      'Spryve - Build Faster. Scale Smarter.',
      'Spryve is a global startup ecosystem connecting founders to programs, resources, learning, and opportunities — all in one place.',
      '/'
    )
  ];

  // Handle questionnaire modal visibility
  useEffect(() => {
    if (user && isFirstTimeUser && !signupInfo) {
      const dismissed = localStorage.getItem('spryve.questionnaire.dismissed');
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
      const dismissed = localStorage.getItem('spryve.questionnaire.dismissed');
      const permanentlyDismissed = localStorage.getItem('spryve.questionnaire.permanent');
      if (dismissed && !permanentlyDismissed) {
        setShowBanner(true);
      }
    }
  }, [user, signupInfo, isFirstTimeUser]);

  const handleQuestionnaireComplete = (data: any) => {
    updateSignupInfo(data);
    clearFirstTimeUserFlag();
    setShowQuestionnaire(false);
    localStorage.removeItem('spryve.questionnaire.dismissed');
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
    localStorage.setItem('spryve.questionnaire.permanent', 'true');
  };

  return (
    <div className="min-h-screen relative">
      <SEOHead
        title="Spryve - Build Faster. Scale Smarter."
        description="Spryve is a global startup ecosystem connecting founders to programs, resources, learning, and opportunities — all in one place."
        path="/"
      />
      <StructuredData schemas={schemas} />
      <Navigation />
      <div className="container mx-auto px-4 pt-4">
        {showBanner && (
          <ProfileBanner
            onComplete={handleBannerComplete}
            onDismiss={handleBannerDismiss}
          />
        )}
      </div>
      <TableOneLayout signupInfo={signupInfo} />
      <ComingSoon />
      <Footer />
      <ContactCallTab />
      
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

import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { getPasswordResetRedirectUrl } from '@/lib/site-url';

interface ForgotPasswordFormProps {
  onBack: () => void;
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ onBack }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Cooldown timer
  useEffect(() => {
    if (cooldownSeconds > 0) {
      const timer = setTimeout(() => setCooldownSeconds(cooldownSeconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cooldownSeconds > 0) return;
    
    setIsSubmitting(true);
    
    try {
      // Use production site URL for redirect - never localhost or preview domains
      const redirectTo = getPasswordResetRedirectUrl();
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      
      // Always show success message to not reveal if email exists
      // Even if there's an error, we show success for security
      if (error) {
        console.error('Reset password error:', error);
      }
      
      setIsSuccess(true);
      setCooldownSeconds(10); // Rate limit: 10 second cooldown
    } catch (error) {
      console.error('Reset password error:', error);
      // Still show success for security
      setIsSuccess(true);
      setCooldownSeconds(10);
    }
    
    setIsSubmitting(false);
  };

  if (isSuccess) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center justify-center py-6 space-y-4">
          <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-lg">{t("auth.forgotPassword.emailSent")}</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {t("auth.forgotPassword.successMessage")}
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setIsSuccess(false);
              setEmail('');
            }}
            disabled={cooldownSeconds > 0}
          >
            {cooldownSeconds > 0 ? (
              <>
                <Mail className="me-2 h-4 w-4" />
                {t("auth.forgotPassword.resendIn")} {cooldownSeconds}s
              </>
            ) : (
              <>
                <Mail className="me-2 h-4 w-4" />
                {t("auth.forgotPassword.sendAnother")}
              </>
            )}
          </Button>
          
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={onBack}
          >
            <ArrowLeft className="me-2 h-4 w-4" />
            {t("auth.forgotPassword.backToLogin")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          {t("auth.forgotPassword.instructions")}
        </p>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="forgot-email">{t("auth.email")}</Label>
        <Input
          id="forgot-email"
          type="email"
          placeholder={t("auth.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>
      
      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || cooldownSeconds > 0}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="me-2 h-4 w-4 animate-spin" />
            {t("auth.forgotPassword.sending")}
          </>
        ) : cooldownSeconds > 0 ? (
          <>
            {t("auth.forgotPassword.waitSeconds")} {cooldownSeconds}s
          </>
        ) : (
          t("auth.forgotPassword.sendResetLink")
        )}
      </Button>
      
      <Button
        type="button"
        variant="ghost"
        className="w-full"
        onClick={onBack}
      >
        <ArrowLeft className="me-2 h-4 w-4" />
        {t("auth.forgotPassword.backToLogin")}
      </Button>
    </form>
  );
};

export default ForgotPasswordForm;

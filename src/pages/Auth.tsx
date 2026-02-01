import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, AlertCircle, CheckCircle2, Eye, EyeOff, Home } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';

type AuthView = 'signin' | 'signup' | 'forgot';

const Auth = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, user, loading } = useAuth();
  
  const [signInData, setSignInData] = useState({
    email: '',
    password: '',
  });
  
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: '',
    fullName: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong'>('weak');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  
  // Set initial view based on URL parameter
  const getInitialView = (): AuthView => {
    const view = searchParams.get('view');
    if (view === 'forgot') return 'forgot';
    const tab = searchParams.get('tab');
    if (tab === 'signup') return 'signup';
    return 'signin';
  };
  
  const [currentView, setCurrentView] = useState<AuthView>(getInitialView);
  const [activeTab, setActiveTab] = useState(currentView === 'signup' ? 'signup' : 'signin');

  const validatePassword = (password: string) => {
    const errors: string[] = [];
    let strength: 'weak' | 'medium' | 'strong' = 'weak';
    
    if (password.length < 8) errors.push(t("auth.password.min8"));
    if (!/[A-Z]/.test(password)) errors.push(t("auth.password.uppercase"));
    if (!/[a-z]/.test(password)) errors.push(t("auth.password.lowercase"));
    if (!/[0-9]/.test(password)) errors.push(t("auth.password.number"));
    if (!/[^A-Za-z0-9]/.test(password)) errors.push(t("auth.password.special"));
    
    if (errors.length === 0) strength = 'strong';
    else if (errors.length <= 2) strength = 'medium';
    
    setPasswordErrors(errors);
    setPasswordStrength(strength);
    
    return errors.length === 0;
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (user && !loading) {
      const nextUrl = searchParams.get('next');
      const destination = nextUrl || location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    }
  }, [user, loading, navigate, location, searchParams]);

  // Update view when URL params change
  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'forgot') {
      setCurrentView('forgot');
    }
  }, [searchParams]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const { error } = await signIn(signInData.email, signInData.password);
    
    if (!error) {
      const nextUrl = searchParams.get('next');
      const destination = nextUrl || location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    }
    
    setIsSubmitting(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password before submitting
    if (!validatePassword(signUpData.password)) {
      return;
    }
    
    setIsSubmitting(true);
    
    const { error } = await signUp(
      signUpData.email,
      signUpData.password,
      signUpData.fullName
    );
    
    if (!error) {
      const nextUrl = searchParams.get('next');
      const destination = nextUrl || '/';
      navigate(destination, { replace: true });
    }
    
    setIsSubmitting(false);
  };

  const handleForgotPasswordClick = () => {
    setCurrentView('forgot');
  };

  const handleBackToLogin = () => {
    setCurrentView('signin');
    setActiveTab('signin');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
      <SEOHead
        title="Sign In"
        description="Sign in or create an account to access Spryve's startup programs, resources, and exclusive opportunities."
        path="/auth"
        noindex={true}
      />
      <Card className="w-full max-w-md relative">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 end-3 z-10 rounded-full bg-black/20 backdrop-blur-sm hover:bg-accent transition-colors shadow-md"
          asChild
        >
          <Link to="/" aria-label={t("auth.backToHome")}>
            <Home className="h-4 w-4" />
          </Link>
        </Button>
        
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            <Link to="/" className="bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity">
              Spryve
            </Link>
          </CardTitle>
          <CardDescription>
            {currentView === 'forgot' 
              ? t("auth.forgotPassword.title") 
              : t("auth.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentView === 'forgot' ? (
            <ForgotPasswordForm onBack={handleBackToLogin} />
          ) : (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v)}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">{t("auth.signIn")}</TabsTrigger>
                <TabsTrigger value="signup">{t("auth.signUp")}</TabsTrigger>
              </TabsList>
              
              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">{t("auth.email")}</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder={t("auth.emailPlaceholder")}
                      value={signInData.email}
                      onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">{t("auth.password.label")}</Label>
                    <div className="relative">
                      <Input
                        id="signin-password"
                        type={showSignInPassword ? "text" : "password"}
                        placeholder={t("auth.password.placeholder")}
                        value={signInData.password}
                        onChange={(e) => setSignInData({ ...signInData, password: e.target.value })}
                        required
                        className="pe-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute end-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowSignInPassword(!showSignInPassword)}
                      >
                        {showSignInPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {/* Forgot password link */}
                    <div className="text-end">
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto p-0 text-sm text-muted-foreground hover:text-primary"
                        onClick={handleForgotPasswordClick}
                      >
                        {t("auth.forgotPassword.link")}
                      </Button>
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="me-2 h-4 w-4 animate-spin" />
                        {t("auth.signingIn")}
                      </>
                    ) : (
                      t("auth.signIn")
                    )}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">{t("auth.fullName")}</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder={t("auth.fullNamePlaceholder")}
                      value={signUpData.fullName}
                      onChange={(e) => setSignUpData({ ...signUpData, fullName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">{t("auth.email")}</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder={t("auth.emailPlaceholder")}
                      value={signUpData.email}
                      onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">{t("auth.password.label")}</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showSignUpPassword ? "text" : "password"}
                        placeholder={t("auth.password.createPlaceholder")}
                        value={signUpData.password}
                        onChange={(e) => {
                          const newPassword = e.target.value;
                          setSignUpData({ ...signUpData, password: newPassword });
                          if (newPassword) validatePassword(newPassword);
                        }}
                        required
                        className={`pe-10 ${passwordErrors.length > 0 && signUpData.password ? 'border-destructive' : ''}`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute end-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                      >
                        {showSignUpPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {signUpData.password && (
                      <>
                        {/* Password strength indicator */}
                        <div className="space-y-2">
                          <div className="flex gap-1">
                            <div className={`h-1 flex-1 rounded ${passwordStrength === 'weak' ? 'bg-destructive' : passwordStrength === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                            <div className={`h-1 flex-1 rounded ${passwordStrength === 'medium' || passwordStrength === 'strong' ? passwordStrength === 'medium' ? 'bg-yellow-500' : 'bg-green-500' : 'bg-muted'}`} />
                            <div className={`h-1 flex-1 rounded ${passwordStrength === 'strong' ? 'bg-green-500' : 'bg-muted'}`} />
                          </div>
                          <p className={`text-xs ${passwordStrength === 'weak' ? 'text-destructive' : passwordStrength === 'medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                            {t("auth.password.strength")}: {t(`auth.password.${passwordStrength}`)}
                          </p>
                        </div>
                        
                        {/* Password requirements */}
                        {passwordErrors.length > 0 ? (
                          <div className="space-y-1 text-xs text-muted-foreground">
                            <p className="font-medium">{t("auth.password.requirements")}</p>
                            <ul className="space-y-0.5">
                              {passwordErrors.map((error, idx) => (
                                <li key={idx} className="flex items-center gap-1 text-destructive">
                                  <AlertCircle className="h-3 w-3" />
                                  {error}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle2 className="h-3 w-3" />
                            {t("auth.password.strongPassword")}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="me-2 h-4 w-4 animate-spin" />
                        {t("auth.creatingAccount")}
                      </>
                    ) : (
                      t("auth.signUp")
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;

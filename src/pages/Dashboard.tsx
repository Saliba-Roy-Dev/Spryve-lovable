import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Bookmark, BookmarkCheck, Edit2, Calendar, MapPin, User, Mail, Phone, Building, FileText, KeyRound, Check, FolderOpen, Podcast, X, Receipt } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { useAuth } from "@/contexts/AuthContext";
import { useSignupInfo } from "@/hooks/useSignupInfo";
import { getUserFavoritesWithDetails } from "@/lib/unified-favorites";
import { toggleFavorite } from "@/lib/unified-favorites";
import type { UnifiedFavorite } from "@/lib/unified-favorites";
import ProfileFormModal from "@/components/ProfileFormModal";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { SEOHead } from "@/components/SEOHead";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { signupInfo, loading: profileLoading, refetch: refetchProfile } = useSignupInfo();
  const [favorites, setFavorites] = useState<UnifiedFavorite[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isNewsletterSubscribed, setIsNewsletterSubscribed] = useState(false);
  const [isCheckingNewsletter, setIsCheckingNewsletter] = useState(false);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [receiptsLoading, setReceiptsLoading] = useState(true);
  const [isNewsletterLoading, setIsNewsletterLoading] = useState(false);

  useEffect(() => {
    document.title = "Dashboard - Spryve";
    checkNewsletterSubscription();
    loadReceipts();
  }, [user]);

  const loadReceipts = async () => {
    if (!user?.id) { setReceiptsLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from('receipts')
        .select('id, provider_txn_id, plan_name, amount_cents, currency, paid_at, interval')
        .eq('user_id', user.id)
        .order('paid_at', { ascending: false })
        .limit(10);
      if (!error && data) setReceipts(data);
    } catch (e) {
      console.error('Failed to load receipts:', e);
    } finally {
      setReceiptsLoading(false);
    }
  };

  // Check newsletter subscription
  const checkNewsletterSubscription = async () => {
    if (!user?.email) return;
    
    setIsCheckingNewsletter(true);
    try {
      const { data, error } = await supabase
        .from('newsletter_subscribers')
        .select('id')
        .or(`email.eq.${user.email},user_id.eq.${user.id}`)
        .maybeSingle();

      if (error) throw error;
      setIsNewsletterSubscribed(!!data);
    } catch (error) {
      console.error('Error checking newsletter subscription:', error);
    } finally {
      setIsCheckingNewsletter(false);
    }
  };

  // Load favorites
  useEffect(() => {
    const loadFavorites = async () => {
      if (!user?.id) {
        setFavoritesLoading(false);
        return;
      }

      try {
        setFavoritesLoading(true);
        const favoritesData = await getUserFavoritesWithDetails();
        setFavorites(favoritesData);
        setFavoriteIds(favoritesData.map(f => f.id));
      } catch (error) {
        console.error('Failed to load favorites:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load your saved items.",
        });
      } finally {
        setFavoritesLoading(false);
      }
    };

    loadFavorites();
  }, [user?.id]);

  const handleToggleFavorite = async (favorite: UnifiedFavorite) => {
    try {
      // Optimistically update UI
      const newFavorites = favorites.filter(f => f.id !== favorite.id);
      const newFavoriteIds = favoriteIds.filter(id => id !== favorite.id);
      setFavorites(newFavorites);
      setFavoriteIds(newFavoriteIds);

      // Toggle favorite in backend
      await toggleFavorite(favorite.id, favorite.type, favorite.title, favoriteIds, setFavoriteIds);
      
      toast({
        title: "Removed from favorites",
        description: `${favorite.title} has been removed from your saved items.`,
      });
    } catch (error) {
      console.error('Error toggling favorite:', error);
      // Revert optimistic update on error
      setFavorites([...favorites]);
      setFavoriteIds([...favoriteIds]);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update favorite status.",
      });
    }
  };

  const handleProfileUpdate = (data: any) => {
    refetchProfile();
  };

  const handleNewsletterSubscribe = async () => {
    if (!user?.email) return;

    setIsNewsletterLoading(true);
    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({
          email: user.email,
          user_id: user.id
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Already Subscribed",
            description: "You're already subscribed to our newsletter.",
          });
        } else {
          throw error;
        }
      } else {
        setIsNewsletterSubscribed(true);
        toast({
          title: "Subscribed!",
          description: "You're now subscribed to Spryve's Newsletter.",
        });
      }
    } catch (error) {
      console.error('Newsletter subscribe error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to subscribe. Please try again.",
      });
    } finally {
      setIsNewsletterLoading(false);
    }
  };

  const handleNewsletterUnsubscribe = async () => {
    if (!user?.email) return;

    setIsNewsletterLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-unsubscribe-confirmation', {
        body: { email: user.email }
      });

      if (error) throw error;
      
      if (data?.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.error,
        });
      } else {
        toast({
          title: "Confirmation Email Sent",
          description: "Please check your inbox to confirm unsubscription.",
        });
      }
    } catch (error) {
      console.error('Newsletter unsubscribe error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send confirmation email. Please try again.",
      });
    } finally {
      setIsNewsletterLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="pt-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
            <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
            <p className="text-muted-foreground mb-8">You need to be signed in to view your dashboard.</p>
            <Button asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-20 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
              Welcome back, {signupInfo?.full_name || user.user_metadata?.full_name || 'there'}!
            </h1>
            <p className="text-muted-foreground">
              Manage your profile and explore your saved programs and resources.
            </p>
          </div>

          {/* Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile & Questionnaire */}
            <div className="lg:col-span-1">
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">Your Profile</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditModalOpen(true)}
                      className="hover:bg-primary/10"
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profileLoading ? (
                    <div className="space-y-3">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-4 bg-muted animate-pulse rounded" />
                      ))}
                    </div>
                  ) : signupInfo ? (
                    <>
                      <div className="flex items-center gap-3">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Full Name</p>
                          <p className="font-medium">{signupInfo.full_name}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Age</p>
                          <p className="font-medium">{signupInfo.age} years old</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Country</p>
                          <p className="font-medium">{signupInfo.country}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Email</p>
                          <p className="font-medium">{signupInfo.email}</p>
                        </div>
                      </div>

                      {signupInfo.phone && (
                        <div className="flex items-center gap-3">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p className="font-medium">{signupInfo.phone}</p>
                          </div>
                        </div>
                      )}

                      {signupInfo.industry && (
                        <div className="flex items-center gap-3">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Industry</p>
                            <p className="font-medium">{signupInfo.industry}</p>
                          </div>
                        </div>
                      )}

                      {signupInfo.startup_name && (
                        <div className="flex items-center gap-3">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Startup Name</p>
                            <p className="font-medium">{signupInfo.startup_name}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm text-muted-foreground">Brief Description</p>
                          <p className="font-medium text-sm leading-relaxed">{signupInfo.brief}</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border">
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setIsPasswordModalOpen(true)}
                        >
                          <KeyRound className="h-4 w-4 mr-2" />
                          Change Password
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground mb-4">
                        Complete your profile to get personalized recommendations
                      </p>
                      <Button 
                        onClick={() => setIsEditModalOpen(true)}
                        className="bg-gradient-primary hover:shadow-glow"
                      >
                        Complete Profile
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Subscription Management Card */}
              <Card className="bg-card/50 border-border/50 mt-6">
                <CardHeader>
                  <CardTitle className="text-xl">Subscription</CardTitle>
                  <CardDescription>
                    Your premium benefits and subscription plan
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {[
                      { text: "Access to all programs", Icon: Check },
                      { text: "Access to all resources", Icon: FolderOpen },
                      { text: "Access to all podcasts and links", Icon: Podcast },
                    ].map((benefit, index) => {
                      const IconComponent = benefit.Icon;
                      return (
                        <div key={index} className="flex items-start gap-3">
                          <IconComponent className="h-5 w-5 text-primary mt-0.5" />
                          <span className="text-sm">{benefit.text}</span>
                        </div>
                      );
                    })}
                  </div>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full"
                  >
                    <Link to="/subscription/manage">
                      Manage Subscription
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Receipts Card */}
              <Card className="bg-card/50 border-border/50 mt-6">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    Receipts
                  </CardTitle>
                  <CardDescription>
                    Your payment receipts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {receiptsLoading ? (
                    <div className="h-20 bg-muted animate-pulse rounded" />
                  ) : receipts.length > 0 ? (
                    <div className="space-y-3">
                      {receipts.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
                          onClick={() => navigate(`/receipt/${r.id}`)}
                        >
                          <div>
                            <p className="font-medium text-sm">{r.plan_name}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(r.paid_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                              {r.interval && ` · ${r.interval}`}
                            </p>
                          </div>
                          <span className="font-semibold text-sm">
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: r.currency || 'USD', minimumFractionDigits: 2 }).format(r.amount_cents / 100)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No receipts yet
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Newsletter Subscription Card */}
              <Card className="bg-card/50 border-border/50 mt-6">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Newsletter
                  </CardTitle>
                  <CardDescription>
                    Stay updated with the latest opportunities
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isCheckingNewsletter ? (
                    <div className="h-20 bg-muted animate-pulse rounded" />
                  ) : isNewsletterSubscribed ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-green-500">
                        <Check className="h-5 w-5" />
                        <span className="font-medium">Subscribed</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        You're receiving updates at {user?.email}
                      </p>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleNewsletterUnsubscribe}
                        disabled={isNewsletterLoading}
                      >
                        <X className="h-4 w-4 mr-2" />
                        {isNewsletterLoading ? "Unsubscribing..." : "Unsubscribe"}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Get curated startup programs, resources, and platform updates delivered to your inbox.
                      </p>
                      <Button
                        className="w-full bg-gradient-primary hover:shadow-glow"
                        onClick={handleNewsletterSubscribe}
                        disabled={isNewsletterLoading}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        {isNewsletterLoading ? "Subscribing..." : "Subscribe to Newsletter"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Saved Items */}
            <div className="lg:col-span-2">
              <Card className="bg-card/50 border-border/50">
                <CardHeader>
                  <CardTitle className="text-xl">Your Saved Items</CardTitle>
                  <CardDescription>
                    Programs and resources you've bookmarked for later
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {favoritesLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
                      ))}
                    </div>
                  ) : favorites.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {favorites.map((favorite) => (
                        <Card key={favorite.id} className="group relative overflow-hidden border border-border/50 bg-background/50 hover:shadow-elegant transition-all duration-300">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded bg-primary/10 p-1 flex items-center justify-center">
                                  {favorite.logoUrl ? (
                                    <img 
                                      src={favorite.logoUrl} 
                                      alt={`${favorite.title} logo`}
                                      className="w-full h-full object-cover rounded"
                                    />
                                  ) : (
                                    <span className="text-primary font-semibold text-sm">
                                      {favorite.title.charAt(0)}
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <CardTitle className="text-base line-clamp-1">{favorite.title}</CardTitle>
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs mt-1 ${favorite.type === 'program' ? 'border-blue-200 text-blue-700' : 'border-green-200 text-green-700'}`}
                                  >
                                    {favorite.type === 'program' ? 'Program' : 'AI Tool'}
                                  </Badge>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleFavorite(favorite)}
                                className="h-8 w-8 p-0 hover:bg-destructive/10"
                                aria-label="Remove from favorites"
                              >
                                <BookmarkCheck className="h-4 w-4 text-primary" />
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <CardDescription className="text-sm mb-4 line-clamp-2">
                              {favorite.shortDesc}
                            </CardDescription>
                            <Button 
                              className="w-full" 
                              variant="outline"
                              onClick={() => {
                                if (favorite.type === 'program' && favorite.slug) {
                                  navigate(`/programs/${favorite.slug}`);
                                } else {
                                  window.open(favorite.externalUrl, '_blank', 'noopener,noreferrer');
                                }
                              }}
                            >
                              {favorite.type === 'program' ? (
                                <>Learn more</>
                              ) : (
                                <>
                                  Take me to it
                                  <ExternalLink className="h-4 w-4 ml-2" />
                                </>
                              )}
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-lg mb-2">No saved items yet</h3>
                      <p className="text-muted-foreground mb-6">
                        Start exploring and save programs or resources you're interested in
                      </p>
                      <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button asChild variant="outline">
                          <Link to="/programs">Browse Programs</Link>
                        </Button>
                        <Button asChild>
                          <Link to="/resources">Explore AI Tools</Link>
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Profile Form Modal */}
      <ProfileFormModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onComplete={handleProfileUpdate}
        currentData={signupInfo}
        allowSkip={false}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal 
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </div>
  );
};

export default Dashboard;
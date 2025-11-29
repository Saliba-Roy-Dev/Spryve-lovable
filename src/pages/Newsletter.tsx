import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, CheckCircle2, ExternalLink, ArrowRight, X } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

interface NewsletterIssue {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  header_image_url: string | null;
  content: string;
  external_url: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  categories: string[] | null;
}

const Newsletter = () => {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [issues, setIssues] = useState<NewsletterIssue[]>([]);
  const [filteredIssues, setFilteredIssues] = useState<NewsletterIssue[]>([]);
  const [isLoadingIssues, setIsLoadingIssues] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(false);
  const [unsubscribeEmail, setUnsubscribeEmail] = useState("");
  const [isUnsubscribing, setIsUnsubscribing] = useState(false);

  useEffect(() => {
    fetchIssues();
    checkSubscription();
  }, [user]);

  useEffect(() => {
    // Filter issues by category
    if (selectedCategory) {
      setFilteredIssues(issues.filter(issue => issue.categories?.includes(selectedCategory)));
    } else {
      setFilteredIssues(issues);
    }
  }, [selectedCategory, issues]);

  const checkSubscription = async () => {
    if (!user?.email) return;
    
    setIsCheckingSubscription(true);
    try {
      const { data, error } = await supabase
        .from('newsletter_subscribers')
        .select('id')
        .or(`email.eq.${user.email},user_id.eq.${user.id}`)
        .maybeSingle();

      if (error) throw error;
      setIsSubscribed(!!data);
    } catch (error) {
      console.error('Error checking subscription:', error);
    } finally {
      setIsCheckingSubscription(false);
    }
  };

  const fetchIssues = async () => {
    try {
      const { data, error } = await supabase
        .from('newsletter_issues')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (error) throw error;
      setIssues(data || []);
      setFilteredIssues(data || []);
      
      // Extract unique categories
      const categories = new Set<string>();
      data?.forEach(issue => {
        issue.categories?.forEach((cat: string) => categories.add(cat));
      });
      setAllCategories(Array.from(categories).sort());
    } catch (error) {
      console.error('Error fetching newsletter issues:', error);
    } finally {
      setIsLoadingIssues(false);
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setIsSubmitting(true);
    try {
      const insertData: any = {
        email: email.trim().toLowerCase()
      };
      
      // Add user_id if user is logged in
      if (user?.id) {
        insertData.user_id = user.id;
      }
      
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert(insertData);
        
      if (error) {
        // Check for duplicate email
        if (error.code === '23505') {
          toast.error("This email is already subscribed to our newsletter!");
        } else {
          console.error('Newsletter subscription error:', error);
          toast.error("Failed to subscribe. Please try again.");
        }
      } else {
        setIsSuccess(true);
        setIsSubscribed(true);
        setEmail("");
        toast.success("You're now subscribed to Ignitia's Newsletter!");
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!unsubscribeEmail || !emailRegex.test(unsubscribeEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsUnsubscribing(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-unsubscribe-confirmation', {
        body: { email: unsubscribeEmail.trim().toLowerCase() }
      });

      if (error) throw error;
      
      if (data?.error) {
        toast.error(data.error);
      } else {
        toast.success("Confirmation email sent! Please check your inbox to confirm unsubscription.");
        setUnsubscribeEmail("");
      }
    } catch (error) {
      console.error('Unsubscribe error:', error);
      toast.error("Failed to send confirmation email. Please try again.");
    } finally {
      setIsUnsubscribing(false);
    }
  };

  const handleQuickUnsubscribe = async () => {
    if (!user?.email) return;

    setIsUnsubscribing(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-unsubscribe-confirmation', {
        body: { email: user.email }
      });

      if (error) throw error;
      
      if (data?.error) {
        toast.error(data.error);
      } else {
        toast.success("Confirmation email sent! Please check your inbox to confirm unsubscription.");
      }
    } catch (error) {
      console.error('Unsubscribe error:', error);
      toast.error("Failed to send confirmation email. Please try again.");
    } finally {
      setIsUnsubscribing(false);
    }
  };
  return <div className="min-h-screen relative">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-32 pb-20">
        <motion.div className="max-w-4xl mx-auto" initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.5
      }}>
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent md:text-6xl pb-[10px]">
              Ignitia Newsletter
            </h1>
            <p className="text-lg text-muted-foreground">
              Subscribe to receive curated startup programs, resources, opportunities, and platform updates.
            </p>
          </div>

          {/* Newsletter Issues Section - Moved to Top */}
          {issues.length > 0 && (
            <div className="mb-16">
              <h2 className="text-3xl font-bold mb-4 text-center">Latest Issues</h2>
              
              {/* Category Filter */}
              {allCategories.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-center mb-8">
                  <Button
                    variant={selectedCategory === null ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(null)}
                  >
                    All
                  </Button>
                  {allCategories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              )}
              
              <div className="grid md:grid-cols-2 gap-6 mb-12">
                {filteredIssues.map((issue) => (
                  <motion.div
                    key={issue.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="border-border/50 shadow-lg overflow-hidden hover:shadow-glow transition-shadow">
                      {issue.header_image_url && (
                        <div className="w-full h-48 overflow-hidden">
                          <img 
                            src={issue.header_image_url} 
                            alt={issue.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <CardTitle className="text-xl">{issue.title}</CardTitle>
                        <CardDescription>{issue.subtitle}</CardDescription>
                        {issue.published_at && (
                          <p className="text-xs text-muted-foreground mt-2">
                            {format(new Date(issue.published_at), 'MMMM d, yyyy')}
                          </p>
                        )}
                        {issue.categories && issue.categories.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {issue.categories.map((cat) => (
                              <Badge key={cat} variant="secondary" className="text-xs">
                                {cat}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardHeader>
                      <CardContent>
                        {issue.external_url ? (
                          <a 
                            href={issue.external_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <Button className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300">
                              Read Newsletter
                              <ExternalLink className="ml-2 h-4 w-4" />
                            </Button>
                          </a>
                        ) : (
                          <Link to={`/newsletter/${issue.slug}`}>
                            <Button className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300">
                              Read Newsletter
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {!isLoadingIssues && issues.length > 0 && filteredIssues.length === 0 && (
                <div className="text-center text-muted-foreground">
                  No newsletters found in this category.
                </div>
              )}
            </div>
          )}

          {isLoadingIssues && (
            <div className="mb-16 text-center text-muted-foreground">
              Loading newsletters...
            </div>
          )}

          {/* Subscribe/Unsubscribe Section */}
          <div className="max-w-2xl mx-auto">

          <Card className="border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Stay In The Loop</CardTitle>
              <CardDescription>
                Get the latest opportunities delivered straight to your inbox
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSuccess ? <motion.div className="text-center py-8" initial={{
              opacity: 0,
              scale: 0.9
            }} animate={{
              opacity: 1,
              scale: 1
            }} transition={{
              duration: 0.3
            }}>
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">You're Now Subscribed!</h3>
                  <p className="text-muted-foreground">
                    Thank you for subscribing to Ignitia's Newsletter. We'll keep you updated with the best opportunities.
                  </p>
                </motion.div> : isSubscribed && user ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">You're Already Subscribed!</h3>
                  <p className="text-muted-foreground mb-4">
                    You're receiving Ignitia's Newsletter at {user.email}. Click below to send an unsubscribe confirmation email.
                  </p>
                  <Button
                    variant="outline"
                    onClick={handleQuickUnsubscribe}
                    disabled={isUnsubscribing}
                  >
                    <X className="h-4 w-4 mr-2" />
                    {isUnsubscribing ? "Sending Confirmation..." : "Unsubscribe"}
                  </Button>
                </div>
              ) : <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Input type="email" placeholder="Enter your email address" value={email} onChange={e => setEmail(e.target.value)} className="h-12 text-base" required />
                  </div>
                  
                  <Button type="submit" className="w-full h-12 text-base bg-gradient-primary hover:shadow-glow transition-all duration-300" disabled={isSubmitting}>
                    {isSubmitting ? "Subscribing..." : "Subscribe"}
                  </Button>
                  
                  <p className="text-xs text-muted-foreground text-center">
                    By subscribing, you agree to receive emails from Ignitia. You can unsubscribe at any time.
                  </p>
                </form>}
            </CardContent>
          </Card>

          {/* Unsubscribe Section */}
          {!isSuccess && !isSubscribed && (
            <Card className="border-border/50 shadow-lg mt-6">
              <CardHeader>
                <CardTitle className="text-xl">Unsubscribe</CardTitle>
                <CardDescription>
                  No longer want to receive our newsletter? We'll send you a confirmation email.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUnsubscribe} className="space-y-4">
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="Enter your email address"
                      value={unsubscribeEmail}
                      onChange={(e) => setUnsubscribeEmail(e.target.value)}
                      className="h-12 text-base"
                      required
                    />
                  </div>
                  
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full h-12 text-base"
                    disabled={isUnsubscribing}
                  >
                    <X className="h-4 w-4 mr-2" />
                    {isUnsubscribing ? "Sending Confirmation..." : "Send Unsubscribe Email"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>;
};
export default Newsletter;
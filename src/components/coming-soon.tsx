import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Clock, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import Navigation from '@/components/ui/navigation';
import Footer from '@/components/ui/footer';

interface ComingSoonProps {
  title: string;
  subtitle?: string;
  launchIso?: string;
  section: 'programs' | 'resources' | 'subscription';
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
}

const ComingSoon = ({ title, subtitle, launchIso, section }: ComingSoonProps) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!launchIso) return;

    const calculateTimeLeft = () => {
      const launchDate = new Date(launchIso);
      const now = new Date();
      const difference = launchDate.getTime() - now.getTime();

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        
        setTimeLeft({ days, hours, minutes });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [launchIso]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({ title: "Please enter your email address", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.functions.invoke('waitlist', {
        body: { email, source: section }
      });

      if (error) {
        throw error;
      }

      toast({ 
        title: "Success!", 
        description: "You'll be notified when we launch. Thanks for your interest!" 
      });
      setEmail('');
    } catch (error: any) {
      console.error('Waitlist error:', error);
      
      if (error.message?.includes('already registered')) {
        toast({ 
          title: "Already subscribed", 
          description: "You're already on our waitlist!",
          variant: "destructive"
        });
      } else {
        toast({ 
          title: "Something went wrong", 
          description: "Please try again later.",
          variant: "destructive"
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-16">
        <Card className="w-full max-w-2xl bg-card/50 backdrop-blur-sm border-white/10 shadow-elegant">
          <CardHeader className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
            </div>
            
            <div className="space-y-4 pb-2">
              <CardTitle className="text-4xl sm:text-5xl font-bold text-foreground leading-[1.1] sm:leading-[1.08] tracking-tight pb-2">
                {title}
              </CardTitle>
              
              {subtitle && (
                <p className="text-lg text-muted-foreground max-w-lg mx-auto">
                  {subtitle}
                </p>
              )}
            </div>

            {timeLeft && (
              <div className="flex items-center justify-center gap-2 text-primary">
                <Clock className="w-5 h-5" />
                <div className="flex gap-4 text-center">
                  <div className="bg-primary/10 rounded-lg px-3 py-2 min-w-[60px]">
                    <div className="text-2xl font-bold text-primary">{timeLeft.days}</div>
                    <div className="text-xs text-muted-foreground">Days</div>
                  </div>
                  <div className="bg-primary/10 rounded-lg px-3 py-2 min-w-[60px]">
                    <div className="text-2xl font-bold text-primary">{timeLeft.hours}</div>
                    <div className="text-xs text-muted-foreground">Hours</div>
                  </div>
                  <div className="bg-primary/10 rounded-lg px-3 py-2 min-w-[60px]">
                    <div className="text-2xl font-bold text-primary">{timeLeft.minutes}</div>
                    <div className="text-xs text-muted-foreground">Min</div>
                  </div>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-background/50 border-white/20 focus:border-primary/50"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-2 bg-gradient-primary hover:opacity-90 text-white border-0 shadow-glow transition-smooth"
                >
                  {isSubmitting ? 'Subscribing...' : 'Notify me'}
                </Button>
              </div>
            </form>

            {section !== 'subscription' && (
              <div className="text-center text-sm text-muted-foreground">
                Have access?{' '}
                <a 
                  href="?preview=1" 
                  className="text-primary hover:text-primary/80 underline transition-smooth"
                >
                  Preview mode
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default ComingSoon;
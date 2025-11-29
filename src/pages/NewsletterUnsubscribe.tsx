import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, Mail } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";

const NewsletterUnsubscribe = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  
  const [status, setStatus] = useState<"loading" | "success" | "error" | "expired">("loading");
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }

    verifyAndUnsubscribe();
  }, [token]);

  const verifyAndUnsubscribe = async () => {
    if (!token) return;

    try {
      // Fetch the token from database
      const { data: tokenData, error: tokenError } = await supabase
        .from('unsubscribe_tokens')
        .select('*')
        .eq('token', token)
        .maybeSingle();

      if (tokenError) {
        console.error("Error fetching token:", tokenError);
        setStatus("error");
        return;
      }

      if (!tokenData) {
        setStatus("error");
        toast.error("Invalid unsubscribe link");
        return;
      }

      // Check if token has expired
      const expiresAt = new Date(tokenData.expires_at);
      if (expiresAt < new Date()) {
        setStatus("expired");
        toast.error("This unsubscribe link has expired");
        return;
      }

      setEmail(tokenData.email);

      // Delete the subscription
      const { error: deleteError } = await supabase
        .from('newsletter_subscribers')
        .delete()
        .eq('email', tokenData.email);

      if (deleteError) {
        console.error("Error unsubscribing:", deleteError);
        setStatus("error");
        toast.error("Failed to unsubscribe. Please try again.");
        return;
      }

      // Delete the used token
      await supabase
        .from('unsubscribe_tokens')
        .delete()
        .eq('token', token);

      setStatus("success");
      toast.success("Successfully unsubscribed from newsletter");
    } catch (error) {
      console.error("Error in unsubscribe process:", error);
      setStatus("error");
      toast.error("An error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen relative">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-32 pb-20">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent md:text-6xl pb-[10px]">
              Newsletter Unsubscribe
            </h1>
          </div>

          <Card className="border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">
                {status === "loading" && "Processing Your Request"}
                {status === "success" && "Successfully Unsubscribed"}
                {status === "error" && "Unsubscribe Failed"}
                {status === "expired" && "Link Expired"}
              </CardTitle>
              <CardDescription>
                {status === "loading" && "Please wait while we process your unsubscribe request..."}
                {status === "success" && `You have been unsubscribed from Ignitia's Newsletter`}
                {status === "error" && "We couldn't process your unsubscribe request"}
                {status === "expired" && "This unsubscribe link has expired"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {status === "loading" && (
                <div className="text-center py-8">
                  <Loader2 className="h-16 w-16 text-primary mx-auto mb-4 animate-spin" />
                  <p className="text-muted-foreground">
                    Verifying your request...
                  </p>
                </div>
              )}

              {status === "success" && (
                <motion.div
                  className="text-center py-8"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">You've Been Unsubscribed</h3>
                  <p className="text-muted-foreground mb-6">
                    {email && `The email address ${email} has been removed from our mailing list.`}
                    {!email && "Your email address has been removed from our mailing list."}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    You will no longer receive newsletters from Ignitia. If you change your mind, you can always subscribe again from our newsletter page.
                  </p>
                  <div className="flex gap-4 justify-center">
                    <Button
                      onClick={() => navigate("/newsletter")}
                      variant="outline"
                    >
                      Visit Newsletter Page
                    </Button>
                    <Button
                      onClick={() => navigate("/")}
                      className="bg-gradient-primary"
                    >
                      Go to Homepage
                    </Button>
                  </div>
                </motion.div>
              )}

              {status === "error" && (
                <div className="text-center py-8">
                  <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Something Went Wrong</h3>
                  <p className="text-muted-foreground mb-6">
                    We couldn't process your unsubscribe request. The link may be invalid or already used.
                  </p>
                  <div className="flex gap-4 justify-center">
                    <Button
                      onClick={() => navigate("/newsletter")}
                      variant="outline"
                    >
                      Try Again
                    </Button>
                    <Button
                      onClick={() => navigate("/")}
                      className="bg-gradient-primary"
                    >
                      Go to Homepage
                    </Button>
                  </div>
                </div>
              )}

              {status === "expired" && (
                <div className="text-center py-8">
                  <XCircle className="h-16 w-16 text-orange-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Link Has Expired</h3>
                  <p className="text-muted-foreground mb-6">
                    This unsubscribe link has expired. Unsubscribe links are valid for 24 hours.
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    To unsubscribe, please request a new confirmation link from the newsletter page.
                  </p>
                  <div className="flex gap-4 justify-center">
                    <Button
                      onClick={() => navigate("/newsletter")}
                      className="bg-gradient-primary"
                    >
                      Go to Newsletter Page
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
};

export default NewsletterUnsubscribe;

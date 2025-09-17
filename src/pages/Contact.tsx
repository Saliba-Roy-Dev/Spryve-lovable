import { Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Contact = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle pt-16">
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center space-y-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Contact Us
          </h1>
          
          <p className="text-lg text-muted-foreground">
            Have questions or need support? We'd love to hear from you.
          </p>

          <div className="space-y-6 pt-8">
            <div className="flex items-center justify-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border">
              <Mail className="h-5 w-5 text-primary" />
              <a 
                href="mailto:support@ignitia.com"
                className="text-lg font-medium hover:text-primary transition-colors"
              >
                support@ignitia.com
              </a>
            </div>

            <div className="flex items-center justify-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border">
              <Phone className="h-5 w-5 text-primary" />
              <a 
                href="tel:+15551234567"
                className="text-lg font-medium hover:text-primary transition-colors"
              >
                +1 (555) 123-4567
              </a>
            </div>
          </div>

          <div className="pt-8">
            <Button variant="outline" asChild>
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Contact;
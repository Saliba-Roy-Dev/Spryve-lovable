import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Copy, Mail } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  topic: z.string().optional(),
  message: z.string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be less than 2000 characters"),
  company: z.string().optional(), // honeypot field
});

type ContactFormData = z.infer<typeof contactSchema>;

const IGNITIA_EMAIL = "info@ignitiaglobal.com";

export const ContactForm = () => {
  const [copied, setCopied] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      topic: "",
      message: "",
      company: "", // honeypot
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    // Check honeypot
    if (data.company) {
      return;
    }

    const subject = `[Ignitia] ${data.topic || "General Inquiry"} — ${data.name}`;
    const nl = "%0D%0A";
    const body =
      `Hello Ignitia Team,${nl}${nl}` +
      `${data.message.trim()}${nl}${nl}` +
      `—${nl}` +
      `Name: ${data.name}${nl}` +
      `Email: ${data.email}${nl}` +
      (data.phone ? `Phone: ${data.phone}${nl}` : "") +
      (data.topic ? `Topic: ${data.topic}${nl}` : "") +
      `Sent from Ignitia Contact page`;

    const mailto = `mailto:${IGNITIA_EMAIL}?subject=${encodeURIComponent(subject)}&body=${body}`;

    try {
      window.location.href = mailto;
      toast({
        title: "Opening your email app",
        description: "If it doesn't open, use the 'Copy email' button below.",
      });
    } catch {
      toast({
        title: "Couldn't open email app",
        description: "Please copy our email address and contact us manually.",
        variant: "destructive",
      });
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IGNITIA_EMAIL);
      setCopied(true);
      toast({
        title: "Email copied!",
        description: `${IGNITIA_EMAIL} copied to clipboard`,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Copy failed",
        description: "Please manually copy: " + IGNITIA_EMAIL,
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto rounded-2xl border bg-card/60 backdrop-blur">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Contact Us</CardTitle>
        <CardDescription>
          Fill out the form to open your email app with a pre-filled message
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Honeypot field - hidden from users */}
            <input
              type="text"
              name="company"
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
              {...form.register("company")}
            />

            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Your full name"
                        autoComplete="name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="your.email@example.com"
                        autoComplete="email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        autoComplete="tel"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topic (optional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a topic" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Partnership">Partnership</SelectItem>
                        <SelectItem value="Support">Support</SelectItem>
                        <SelectItem value="Billing">Billing</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Message *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Please describe your inquiry or issue in detail..."
                      rows={6}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <Button
                type="submit"
                className="w-full bg-gradient-primary hover:shadow-glow"
              >
                <Mail className="mr-2 h-4 w-4" />
                Send (opens email app)
              </Button>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => window.location.href = `mailto:${IGNITIA_EMAIL}`}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Direct Email
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={copyEmail}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  {copied ? "Copied!" : "Copy Email"}
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                By contacting us you agree to our{" "}
                <a href="/terms-and-conditions" className="underline hover:text-primary transition-colors">
                  Terms & Conditions
                </a>{" "}
                and{" "}
                <a href="/privacy-policy" className="underline hover:text-primary transition-colors">
                  Privacy Policy
                </a>
              </p>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
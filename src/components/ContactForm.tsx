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
import { useLanguage } from "@/contexts/LanguageContext";

const SPRYVE_EMAIL = "info@ignitiaglobal.com";

export const ContactForm = () => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const contactSchema = z.object({
    name: z.string().min(2, t("contact.form.validation.nameMin")),
    email: z.string().email(t("contact.form.validation.emailInvalid")),
    phone: z.string().optional(),
    topic: z.string().optional(),
    message: z.string()
      .min(10, t("contact.form.validation.messageMin"))
      .max(2000, t("contact.form.validation.messageMax")),
    company: z.string().optional(), // honeypot field
  });

  type ContactFormData = z.infer<typeof contactSchema>;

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

    const subject = `[Spryve] ${data.topic || t("contact.form.topics.general")} — ${data.name}`;
    const nl = "%0D%0A";
    const body =
      `${t("contact.form.emailGreeting")},${nl}${nl}` +
      `${data.message.trim()}${nl}${nl}` +
      `—${nl}` +
      `${t("contact.form.name")}: ${data.name}${nl}` +
      `${t("contact.form.email")}: ${data.email}${nl}` +
      (data.phone ? `${t("contact.form.phone")}: ${data.phone}${nl}` : "") +
      (data.topic ? `${t("contact.form.topic")}: ${data.topic}${nl}` : "") +
      t("contact.form.sentFrom");

    const mailto = `mailto:${SPRYVE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${body}`;

    try {
      window.location.href = mailto;
      toast({
        title: t("contact.form.toast.opening"),
        description: t("contact.form.toast.openingDesc"),
      });
    } catch {
      toast({
        title: t("contact.form.toast.failed"),
        description: t("contact.form.toast.failedDesc"),
        variant: "destructive",
      });
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SPRYVE_EMAIL);
      setCopied(true);
      toast({
        title: t("contact.form.toast.copied"),
        description: t("contact.form.toast.copiedDesc", { email: SPRYVE_EMAIL }),
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: t("contact.form.toast.copyFailed"),
        description: t("contact.form.toast.copyFailedDesc", { email: SPRYVE_EMAIL }),
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto rounded-2xl border bg-card/60 backdrop-blur">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">{t("contact.form.title")}</CardTitle>
        <CardDescription>
          {t("contact.form.description")}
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
                    <FormLabel>{t("contact.form.name")} *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("contact.form.namePlaceholder")}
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
                    <FormLabel>{t("contact.form.email")} *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder={t("contact.form.emailPlaceholder")}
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
                    <FormLabel>{t("contact.form.phoneOptional")}</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder={t("contact.form.phonePlaceholder")}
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
                    <FormLabel>{t("contact.form.topicOptional")}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("contact.form.selectTopic")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Partnership">{t("contact.form.topics.partnership")}</SelectItem>
                        <SelectItem value="Support">{t("contact.form.topics.support")}</SelectItem>
                        <SelectItem value="Billing">{t("contact.form.topics.billing")}</SelectItem>
                        <SelectItem value="Other">{t("contact.form.topics.other")}</SelectItem>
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
                  <FormLabel>{t("contact.form.message")} *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("contact.form.messagePlaceholder")}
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
                <Mail className="me-2 h-4 w-4" />
                {t("contact.form.send")}
              </Button>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => window.location.href = `mailto:${SPRYVE_EMAIL}`}
                >
                  <Mail className="me-2 h-4 w-4" />
                  {t("contact.form.directEmail")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={copyEmail}
                >
                  <Copy className="me-2 h-4 w-4" />
                  {copied ? t("contact.form.copied") : t("contact.form.copyEmail")}
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                {t("contact.form.agreement")}{" "}
                <a href="/terms-and-conditions" className="underline hover:text-primary transition-colors">
                  {t("contact.form.termsLink")}
                </a>{" "}
                {t("contact.form.and")}{" "}
                <a href="/privacy-policy" className="underline hover:text-primary transition-colors">
                  {t("contact.form.privacyLink")}
                </a>
              </p>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

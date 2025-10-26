import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
          <h1 className="text-4xl font-bold mb-8">Terms & Conditions</h1>
          
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p className="text-muted-foreground leading-relaxed">
              Welcome to Ignitia. By accessing and using our platform, you agree to comply with and be bound by these Terms & Conditions. Please read them carefully before using our services.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Use of Services</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Ignitia provides a platform connecting entrepreneurs with startup programs, resources, and opportunities. You agree to:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Provide accurate and complete information when creating an account</li>
              <li>Maintain the security of your account credentials</li>
              <li>Use the platform in compliance with all applicable laws and regulations</li>
              <li>Not misuse or abuse the platform or its features</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. User Content</h2>
            <p className="text-muted-foreground leading-relaxed">
              You retain ownership of any content you submit to Ignitia. By submitting content, you grant us a non-exclusive, worldwide license to use, display, and distribute your content in connection with our services.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Third-Party Programs</h2>
            <p className="text-muted-foreground leading-relaxed">
              Ignitia aggregates information about third-party accelerators, incubators, and startup programs. We are not responsible for the terms, conditions, or operations of these third-party programs. Your interactions with these programs are solely between you and them.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              All content, features, and functionality on Ignitia are owned by us or our licensors and are protected by international copyright, trademark, and other intellectual property laws.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">
              Ignitia is provided "as is" without warranties of any kind. We are not liable for any damages arising from your use of the platform or your interactions with third-party programs listed on our platform.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">
              Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your personal information.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Changes to Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              We reserve the right to modify these Terms & Conditions at any time. Continued use of the platform after changes constitutes acceptance of the modified terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about these Terms & Conditions, please contact us at <a href="mailto:info@ignitiaglobal.com" className="text-primary hover:underline">info@ignitiaglobal.com</a>.
            </p>
          </section>

          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Last updated: January 2025
            </p>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default Terms;

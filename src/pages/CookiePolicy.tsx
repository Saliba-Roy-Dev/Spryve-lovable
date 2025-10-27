import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Cookie Policy</h1>
            <p className="text-sm text-muted-foreground">
              Effective Date: 1 November 2025 | Last Updated: 1 November 2025
            </p>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <p className="text-muted-foreground leading-relaxed mb-8">
              At Ignitia, we use cookies and similar technologies to ensure that
              our Platform functions effectively, to personalize user
              experiences, and to analyze how our visitors interact with our
              services. This Cookie Policy explains what cookies are, how we use
              them, and how you can manage your preferences.
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                1. What Are Cookies?
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Cookies are small text files stored on your computer,
                smartphone, or tablet when you visit a website. They help
                websites recognize your device, remember your preferences, and
                improve functionality and performance.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Cookies set directly by Ignitia are called first-party cookies,
                while those set by third parties (e.g., analytics providers) are
                called third-party cookies.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                2. How Ignitia Uses Cookies
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia uses cookies to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>
                  <strong>Enable essential platform functions:</strong> Keep you
                  logged in and secure your session
                </li>
                <li>
                  <strong>Personalize your experience:</strong> Remember your
                  preferences and settings
                </li>
                <li>
                  <strong>Improve performance:</strong> Collect analytics on
                  usage and engagement
                </li>
                <li>
                  <strong>Enable payments:</strong> Maintain session continuity
                  during checkout
                </li>
                <li>
                  <strong>Enhance marketing:</strong> Deliver relevant content
                  based on your interests (with consent)
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                3. Types of Cookies We Use
              </h2>

              <h3 className="text-xl font-medium mb-3">
                3.1 Strictly Necessary Cookies
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                These cookies are essential for the Platform to function
                properly. They include login authentication, account session
                management, and security features. Without these cookies, some
                features may not work.
              </p>

              <h3 className="text-xl font-medium mb-3">
                3.2 Performance and Analytics Cookies
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                These cookies collect information about how users interact with
                the Platform, such as which pages are visited most often and
                time spent. We use this data to improve user experience and
                optimize content. Analytics data is aggregated and cannot be
                used to identify individuals.
              </p>

              <h3 className="text-xl font-medium mb-3">
                3.3 Functional Cookies
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                These cookies help remember user preferences and personalize
                your experience (e.g., language, country, and display settings).
              </p>

              <h3 className="text-xl font-medium mb-3">
                3.4 Targeting and Marketing Cookies
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                These cookies are used — only with your consent — to deliver
                personalized communications and recommendations aligned with your
                interests. Note: Ignitia does not sell or trade personal data
                collected through cookies.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                4. Third-Party Cookies
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Certain cookies on Ignitia are set by trusted third-party
                partners:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>
                  Analytics providers (e.g., Google Analytics) for behavioral
                  tracking
                </li>
                <li>
                  Payment processors (e.g., Stripe, PayPal) for secure
                  transactions
                </li>
                <li>Cloud and hosting providers for performance monitoring</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                5. Managing Your Cookie Preferences
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                When you first visit the Platform, a cookie banner will appear
                requesting your consent. You may manage your preferences at any
                time by:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Clicking "Cookie Settings" in the footer</li>
                <li>Changing browser settings to refuse or delete cookies</li>
                <li>Using browser extensions to opt out of analytics</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                <strong>Note:</strong> Disabling cookies may affect site
                performance and functionality. Essential cookies cannot be
                disabled as they are necessary for basic operation.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                6. Duration of Cookies
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Cookies may be stored for either session duration (deleted when
                you close your browser) or persistent periods (typically between
                30 days and 12 months). After expiration, cookies are
                automatically deleted.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                7. Data Security and Compliance
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia implements strong security measures to safeguard
                cookie-related data, including encryption of identifiers and
                session tokens. All data collected through cookies is processed
                in accordance with GDPR, the ePrivacy Directive, and other
                applicable laws.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">8. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about this Cookie Policy, please contact
                us at{" "}
                <a
                  href="mailto:privacy@ignitiaglobal.com"
                  className="text-primary hover:underline"
                >
                  privacy@ignitiaglobal.com
                </a>
                .
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Last updated: 1 November 2025
            </p>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default CookiePolicy;

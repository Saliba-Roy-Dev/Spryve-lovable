import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Settings } from "lucide-react";
import { Link } from "react-router-dom";

const CookiePolicy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4 text-foreground">Ignitia Cookie Policy</h1>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Effective Date: 1 November 2025</p>
              <p>Last Updated: 1 November 2025</p>
            </div>
          </div>

          {/* Introduction */}
          <div className="mb-8 text-foreground/90">
            <p className="leading-relaxed">
              At Ignitia ("Ignitia," "we," "us," or "our"), we use cookies and similar technologies to ensure that our Platform functions effectively, to personalize user experiences, and to analyze how our visitors interact with our services.
            </p>
            <p className="leading-relaxed mt-4">
              This Cookie Policy explains what cookies are, how we use them, the types of cookies we use, and how you can manage your cookie preferences. This Policy applies to the Ignitia website, any related subdomains, and our future mobile application (collectively, the "Platform").
            </p>
          </div>

          {/* Section 1 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">1. What Are Cookies?</h2>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Cookies are small text files that are stored on your computer, smartphone, or tablet when you visit a website. They help websites recognize your device, remember your preferences, and improve functionality and performance.
            </p>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Some cookies are essential for a website to operate correctly, while others are used for analytics, personalization, or advertising purposes.
            </p>
            <p className="leading-relaxed text-foreground/90">
              Cookies set directly by Ignitia are called first-party cookies, while those set by third parties (e.g., analytics or social media providers) are called third-party cookies.
            </p>
          </section>

          {/* Section 2 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">2. How Ignitia Uses Cookies</h2>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Ignitia uses cookies and related tracking technologies to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90">
              <li>
                <strong>Enable essential platform functions:</strong> Keep you logged in, secure your session, and process form submissions safely.
              </li>
              <li>
                <strong>Personalize your experience:</strong> Remember your preferences (e.g., country, display settings, and preferred resource categories).
              </li>
              <li>
                <strong>Improve performance:</strong> Collect analytics on page load speed, user flow, and engagement to improve our tools and database structure.
              </li>
              <li>
                <strong>Enable subscription and payment functionality:</strong> Remember selected plans, maintain session continuity during checkout, and verify payments.
              </li>
              <li>
                <strong>Enhance marketing and outreach:</strong> Deliver relevant content, newsletters, or campaign updates based on prior interactions (only when you've given consent).
              </li>
            </ul>
            <p className="leading-relaxed text-foreground/90 mt-4">
              We never use cookies to collect sensitive personal information such as financial data, passwords, or identification numbers.
            </p>
          </section>

          {/* Section 3 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">3. Types of Cookies We Use</h2>
            
            <h3 className="text-xl font-semibold mb-3 text-foreground">3.1 Strictly Necessary Cookies</h3>
            <p className="leading-relaxed text-foreground/90 mb-4">
              These cookies are essential for the Platform to function properly. They include login authentication, account session management, and data form submission. Without these cookies, some features (like account dashboards or subscriptions) may not work.
            </p>
            <p className="leading-relaxed text-foreground/90 mb-4">Examples include:</p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90 mb-6">
              <li>Session cookies for login authentication.</li>
              <li>Security cookies to prevent fraudulent activity.</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 text-foreground">3.2 Performance and Analytics Cookies</h3>
            <p className="leading-relaxed text-foreground/90 mb-4">
              These cookies collect information about how users interact with the Platform, such as which pages are visited most often, time spent, and click behavior. Ignitia uses this data to improve user experience, fix errors, and optimize content relevance.
            </p>
            <p className="leading-relaxed text-foreground/90 mb-4">Examples include:</p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90 mb-4">
              <li>Google Analytics or equivalent tools (configured with anonymized IPs).</li>
              <li>Internal performance-tracking cookies.</li>
            </ul>
            <p className="leading-relaxed text-foreground/90 mb-6">
              Analytics data is aggregated and cannot be used to identify individuals.
            </p>

            <h3 className="text-xl font-semibold mb-3 text-foreground">3.3 Functional Cookies</h3>
            <p className="leading-relaxed text-foreground/90 mb-6">
              These cookies help remember user preferences and personalize their experience (e.g., language, country, and display settings). They also store temporary data such as filters or search results within your session.
            </p>

            <h3 className="text-xl font-semibold mb-3 text-foreground">3.4 Targeting and Marketing Cookies</h3>
            <p className="leading-relaxed text-foreground/90 mb-4">
              These cookies are used — only with your consent — to deliver personalized communications, campaigns, or resource recommendations aligned with your interests. They may track your activity across Ignitia's Platform and our marketing channels (e.g., newsletters or partner campaigns).
            </p>
            <p className="leading-relaxed text-foreground/90">
              Note: Ignitia does not sell or trade personal data collected through cookies.
            </p>
          </section>

          {/* Section 4 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">4. Third-Party Cookies</h2>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Certain cookies on Ignitia are set by trusted third-party partners who help us operate or analyze our services. These may include:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90 mb-4">
              <li>Analytics providers (e.g., Google Analytics, Microsoft Clarity, Hotjar) for anonymous behavioral tracking.</li>
              <li>Payment processors (e.g., Stripe, PayPal) to manage secure transactions.</li>
              <li>Cloud and hosting providers for performance monitoring.</li>
            </ul>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Each third party is required to comply with strict confidentiality, data-protection, and contractual obligations aligned with GDPR and CCPA.
            </p>
            <p className="leading-relaxed text-foreground/90">
              You can review each provider's privacy and cookie policies for more details on how they process your data.
            </p>
          </section>

          {/* Section 5 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">5. Consent and User Control</h2>
            <p className="leading-relaxed text-foreground/90 mb-4">
              When you first visit the Platform, a cookie banner will appear requesting your consent. By continuing to browse or clicking "Accept All," you consent to the placement and use of cookies in accordance with this Policy.
            </p>
            <p className="leading-relaxed text-foreground/90 mb-4">
              You may manage your cookie preferences at any time by:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90 mb-4">
              <li>Adjusting settings via the cookie banner or control center (when implemented);</li>
              <li>Changing browser settings to refuse or delete cookies;</li>
              <li>Opting out of analytics cookies through browser extensions (e.g., Google Analytics Opt-Out Add-on).</li>
            </ul>
            <p className="leading-relaxed text-foreground/90 mb-2">Please note:</p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90">
              <li>Disabling cookies may affect site performance and functionality.</li>
              <li>Essential cookies cannot be disabled as they are necessary for basic operation.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">6. Duration of Cookies</h2>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Cookies on Ignitia may be stored for either:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90 mb-4">
              <li>Session duration – deleted automatically when you close your browser, or</li>
              <li>Persistent periods – retained for a fixed period (typically between 30 days and 12 months) to remember your preferences or analyze recurring visits.</li>
            </ul>
            <p className="leading-relaxed text-foreground/90">
              After expiration, cookies are automatically deleted.
            </p>
          </section>

          {/* Section 7 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">7. Cross-Device and Application Tracking</h2>
            <p className="leading-relaxed text-foreground/90">
              When Ignitia launches its mobile application, similar technologies (e.g., SDKs or local storage) may be used to ensure synchronization between your app and web account. All such tracking complies with the same consent and opt-out mechanisms described in this Policy.
            </p>
          </section>

          {/* Section 8 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">8. Third-Party Links</h2>
            <p className="leading-relaxed text-foreground/90">
              Ignitia may include links to third-party platforms (e.g., incubators, accelerators, competitions, or partner organizations). We do not control or accept responsibility for cookies placed by these external sites. Users are encouraged to review those websites' cookie policies before interacting with them.
            </p>
          </section>

          {/* Section 9 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">9. Data Security and Compliance</h2>
            <p className="leading-relaxed text-foreground/90 mb-4">
              Ignitia implements strong technical and organizational measures to safeguard cookie-related data, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/90 mb-4">
              <li>Encryption of all cookie identifiers and session tokens;</li>
              <li>Restricted access to analytics and marketing tools;</li>
              <li>Regular reviews of cookie settings and vendor compliance.</li>
            </ul>
            <p className="leading-relaxed text-foreground/90">
              All data collected through cookies is processed lawfully, transparently, and in accordance with the General Data Protection Regulation (GDPR), the ePrivacy Directive, and other applicable laws.
            </p>
          </section>

          {/* Section 10 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">10. Updates to This Cookie Policy</h2>
            <p className="leading-relaxed text-foreground/90">
              Ignitia reserves the right to update this Cookie Policy at any time to reflect technological or legal changes. The "Last Updated" date will always indicate the most recent revision. When material changes occur, Ignitia will notify users through the Platform or by email.
            </p>
          </section>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-12 pt-8 border-t border-border">
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <Button asChild variant="default">
              <Link to="/cookie-settings">
                <Settings className="mr-2 h-4 w-4" />
                Manage Cookie Preferences
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CookiePolicy;

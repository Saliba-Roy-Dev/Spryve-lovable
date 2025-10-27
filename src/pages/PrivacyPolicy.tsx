import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">
              Effective Date: 1 November 2025 | Last Updated: 1 November 2025
            </p>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <p className="text-muted-foreground leading-relaxed mb-8">
              At Ignitia, your trust is our highest priority. We are committed
              to respecting your privacy, protecting your personal information,
              and ensuring that your data is handled securely and transparently.
              This Privacy Policy explains how we collect, use, store, and
              protect your information when you use our website, platform, and
              future mobile application.
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">1. User Consent</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                By creating an account, completing the registration form,
                subscribing, or using any Ignitia service, you expressly consent
                to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>
                  The collection, storage, and processing of your data as
                  outlined in this Policy;
                </li>
                <li>
                  The transfer of your information when necessary to fulfill our
                  services;
                </li>
                <li>
                  The use of your data in compliance with applicable privacy
                  regulations.
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                2. Information We Collect
              </h2>
              <h3 className="text-xl font-medium mb-3">
                2.1 Personal Information
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                When you use Ignitia, you may be asked to provide personal
                information, including:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>
                  Full name, email address, country of residence, and
                  professional title
                </li>
                <li>Educational or organizational affiliation</li>
                <li>
                  Payment and billing details (for subscriptions or consulting
                  services)
                </li>
                <li>
                  Information submitted through forms, surveys, or
                  communications
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-3 mt-6">
                2.2 Automatically Collected Data
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                When you access the Platform, Ignitia may automatically collect:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>IP address, device ID, browser type, and operating system</li>
                <li>Login times, usage statistics, and navigation behavior</li>
                <li>
                  Cookies and tracking technologies that help personalize your
                  experience
                </li>
                <li>Location data (if enabled on your device)</li>
                <li>Access logs and metadata for security purposes</li>
              </ul>

              <h3 className="text-xl font-medium mb-3 mt-6">
                2.3 Children's Data
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia does not knowingly collect or process personal data from
                individuals under the age of sixteen (16). If you believe your
                child's information has been provided without authorization,
                please contact us and we will promptly delete it.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                3. Purpose and Use of Data
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia uses collected information for:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>
                  <strong>Platform Operations:</strong> To create and manage
                  your account, subscriptions, and access permissions
                </li>
                <li>
                  <strong>Service Improvement:</strong> To analyze usage data
                  and enhance content accuracy and relevance
                </li>
                <li>
                  <strong>Communications:</strong> To send newsletters, feature
                  updates, and educational resources
                </li>
                <li>
                  <strong>Security:</strong> To detect, prevent, and respond to
                  fraud and unauthorized access
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                We do not sell, rent, or license user data under any
                circumstances.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                4. Data Sharing and Disclosure
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia may share your data only when strictly necessary and
                always under confidentiality agreements:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>
                  <strong>Service Providers:</strong> Payment processors, data
                  storage, hosting, and analytics providers
                </li>
                <li>
                  <strong>Legal Requirements:</strong> When required by law or to
                  protect rights and safety
                </li>
                <li>
                  <strong>Business Transfers:</strong> In the event of a merger
                  or acquisition
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                5. Data Retention and Deletion
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia retains user data only for as long as necessary:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>
                  Account data: retained for the duration of the account and up
                  to two (2) years after deletion
                </li>
                <li>
                  Payment records: retained for up to seven (7) years for
                  compliance
                </li>
                <li>
                  Communications: retained for up to three (3) years for quality
                  assurance
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">6. Your Rights</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                You have the following rights under data-protection laws:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>
                  <strong>Access:</strong> Request a copy of your personal data
                </li>
                <li>
                  <strong>Correction:</strong> Request correction of inaccurate
                  data
                </li>
                <li>
                  <strong>Deletion:</strong> Request permanent deletion of your
                  information
                </li>
                <li>
                  <strong>Restriction:</strong> Limit processing in certain
                  circumstances
                </li>
                <li>
                  <strong>Portability:</strong> Receive your data in a
                  machine-readable format
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                7. Security and Protection
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia applies industry-leading security measures including:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>End-to-end encryption of transmitted information</li>
                <li>Encrypted storage on secure servers</li>
                <li>Role-based access control (RBAC)</li>
                <li>Multi-factor authentication (MFA)</li>
                <li>Regular security audits and vulnerability scans</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                8. Cookies and Tracking
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia uses cookies and similar technologies to remember
                preferences, analyze traffic, and secure sessions. For detailed
                information, please refer to our{" "}
                <a
                  href="/cookie-policy"
                  className="text-primary hover:underline"
                >
                  Cookie Policy
                </a>
                .
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">9. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about this Privacy Policy, please contact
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

export default PrivacyPolicy;

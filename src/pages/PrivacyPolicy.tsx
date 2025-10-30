import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">Ignitia Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">
              Effective Date: 1 November 2025
            </p>
            <p className="text-sm text-muted-foreground">
              Last Updated: 1 November 2025
            </p>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <div>
              <p className="text-muted-foreground leading-relaxed mb-4">
                At Ignitia, your trust is our highest priority. We are committed to respecting your privacy, protecting your personal information, and ensuring that your data is handled securely and transparently. This Privacy Policy explains how we collect, use, store, and protect your information when you use our website, platform, and future mobile application (collectively, the "Platform").
              </p>
              <p className="text-muted-foreground leading-relaxed">
                By accessing or using Ignitia, you agree to the terms of this Privacy Policy. This Policy complies with the General Data Protection Regulation (GDPR), the California Consumer Privacy Act (CCPA), and other applicable data protection laws. It should be read together with our Terms and Conditions.
              </p>
            </div>

            <section>
              <h2 className="text-2xl font-semibold mb-4">1. User Consent</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                By creating an account, completing the mandatory registration form, subscribing, or using any Ignitia service, you expressly consent to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>The collection, storage, and processing of your data as outlined in this Policy;</li>
                <li>The transfer of your information when necessary to fulfill our services;</li>
                <li>The use of your data in compliance with applicable privacy regulations.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                You may withdraw your consent at any time by contacting us, though this may limit your ability to use some features of the Platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We collect information through direct, automated, and third-party means.
              </p>

              <h3 className="text-xl font-medium mb-3">2.1 Personal Information</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                When you use Ignitia, you may be asked to provide personal information, including but not limited to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Full name, email address, country of residence, and professional title;</li>
                <li>Educational or organizational affiliation;</li>
                <li>Payment and billing details (for subscriptions or consulting services);</li>
                <li>Information submitted through mandatory or optional forms, surveys, or communications with our team;</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">2.2 Automatically Collected Data</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                When you access the Platform, Ignitia may automatically collect:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>IP address, device ID, browser type, and operating system;</li>
                <li>Login times, usage statistics, and navigation behavior;</li>
                <li>Cookies and tracking technologies that help personalize your experience;</li>
                <li>Location data (if you enable it on your device);</li>
                <li>Access logs and metadata for security and performance purposes.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">2.3 Information from Other Sources</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia may collect or verify information from:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Public databases, government sources, or business directories to validate startup or institutional details;</li>
                <li>Partners, affiliates, or service providers assisting us in fraud prevention, payment processing, or analytics;</li>
                <li>Legal or regulatory bodies, if required by law.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">2.4 Children's Data</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia does not knowingly collect or process personal data from individuals under the age of sixteen (16), except where a lower age threshold (not below thirteen (13)) is permitted by local law and verified parental consent is obtained.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                If you are a parent or guardian and believe that your child's information has been provided to Ignitia without authorization, please contact, and we will promptly delete it in accordance with applicable laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">3. Purpose and Use of Data</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia uses the information collected only for legitimate and clearly defined purposes, including:
              </p>

              <h3 className="text-xl font-medium mb-3">3.1 Platform Operations</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>To create and manage your account, subscriptions, and access permissions;</li>
                <li>To deliver and personalize your experience with the Platform;</li>
                <li>To communicate important service notifications and updates.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">3.2 Service Improvement</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>To analyze usage data, performance, and engagement trends;</li>
                <li>To enhance content accuracy, navigation, and data relevance;</li>
                <li>To improve algorithms, categorization, and service delivery.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">3.3 Communications and Marketing</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>To send newsletters, feature updates, and educational resources;</li>
                <li>To inform you about new programs, opportunities, or features that match your interests;</li>
                <li>You can unsubscribe from any promotional communication at any time.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Users may opt out of receiving promotional or marketing communications at any time by:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Clicking the "Unsubscribe" link included in all Ignitia marketing emails;</li>
                <li>Updating communication preferences through their account settings; or</li>
                <li>Contacting us directly at privacy@ignitia.io with a written request.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Please note that essential administrative or service-related notifications (such as billing updates or policy changes) cannot be unsubscribed from, as they are necessary for the operation of your account.
              </p>

              <h3 className="text-xl font-medium mb-3">3.4 Security and Legal Obligations</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>To detect, prevent, and respond to fraud, unauthorized access, or misuse of data;</li>
                <li>To comply with legal requirements, court orders, and government regulations;</li>
                <li>To protect Ignitia's rights, users, and the integrity of the Platform.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We do not sell, rent, or license user data under any circumstances.
              </p>

              <h3 className="text-xl font-medium mb-3">3.5 Legal Basis for Processing</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia processes personal data in accordance with Article 6 of the General Data Protection Regulation (GDPR) and applicable international laws. The lawful bases under which we process personal information include:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li><strong>Consent (Art. 6(1)(a))</strong> – When you have given explicit consent for specific purposes, such as subscribing to newsletters or creating an account.</li>
                <li><strong>Contract Performance (Art. 6(1)(b))</strong> – When processing is necessary to deliver services, subscriptions, or consulting requested by you.</li>
                <li><strong>Legal Obligation (Art. 6(1)(c))</strong> – When processing is necessary to comply with legal, tax, or regulatory requirements.</li>
                <li><strong>Legitimate Interests (Art. 6(1)(f))</strong> – When processing is required for operational efficiency, fraud prevention, analytics, service improvement, or platform security, provided your rights and freedoms are not overridden.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. Data Sharing and Disclosure</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia may share your data only when strictly necessary and always under confidentiality agreements.
              </p>

              <h3 className="text-xl font-medium mb-3">4.1 Internal and Operational Use</h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Data may be shared internally among authorized team members and departments to operate and improve the Platform.
              </p>

              <h3 className="text-xl font-medium mb-3">4.2 Service Providers and Partners</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                We may share limited data with trusted third parties who assist with:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Payment processing (e.g., Stripe, PayPal, or regional processors);</li>
                <li>Data storage, hosting, and analytics (secured under GDPR-compliant servers);</li>
                <li>Technical support, communications, and cybersecurity monitoring.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">4.3 Legal Requirements</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia may disclose personal information if legally required to do so or if necessary to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Respond to lawful requests or regulatory inquiries;</li>
                <li>Enforce our Terms and Conditions;</li>
                <li>Protect against security threats or fraud;</li>
                <li>Safeguard the rights, property, or safety of Ignitia, our users, or the public.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">4.4 Business Transfers</h3>
              <p className="text-muted-foreground leading-relaxed">
                In the event of a merger, acquisition, restructuring, or sale of assets, user data may be transferred to the new controlling entity under the same privacy obligations.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Data Retention and Deletion</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia retains user data only for as long as necessary to fulfill the purposes stated in this Policy or as required by law. Retention periods vary depending on the type of data, its purpose, and applicable legal requirements.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-6">
                You may request the deletion of your data at any time by emailing us. We will process your request within a reasonable timeframe, provided no legal obligation requires continued retention.
              </p>

              <h3 className="text-xl font-medium mb-3">Data Retention Periods</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia retains user information for only as long as necessary to fulfill the purposes outlined in this Policy or to comply with legal obligations. Retention periods vary depending on the data type and processing purpose. For example:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Account data: retained for the duration of the account and up to two (2) years after deletion unless required longer by law.</li>
                <li>Payment records and invoices: retained for up to seven (7) years to meet accounting and compliance obligations.</li>
                <li>Consulting and support communications: retained for up to three (3) years for quality assurance and legal defense purposes.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                After these periods, data is securely deleted or anonymized.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. User Rights</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Depending on your location, you may have the following rights under data-protection laws:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li><strong>Access:</strong> Request a copy of your personal data held by Ignitia.</li>
                <li><strong>Correction:</strong> Request correction of inaccurate or incomplete data.</li>
                <li><strong>Deletion:</strong> Request permanent deletion of your personal information.</li>
                <li><strong>Restriction:</strong> Limit processing of your data in certain circumstances.</li>
                <li><strong>Objection:</strong> Object to processing for legitimate interests or marketing purposes.</li>
                <li><strong>Portability:</strong> Receive your data in a structured, commonly used, and machine-readable format.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Requests can be sent to our email, and we will respond within 30 days, in accordance with GDPR requirements.
              </p>

              <h3 className="text-xl font-medium mb-3">Right to Lodge a Complaint</h3>
              <p className="text-muted-foreground leading-relaxed">
                If you believe that your data protection rights have been violated, you have the right to file a complaint with your local Data Protection Authority or with the supervisory authority in the jurisdiction where you reside or work. We encourage Users to first contact Ignitia so we can attempt to resolve the issue promptly and amicably.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">7. Security and Protection</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia applies industry-leading technical and organizational security measures to safeguard all data collected, including:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>End-to-end encryption of all transmitted information;</li>
                <li>Encrypted storage of sensitive data on secure servers;</li>
                <li>Role-based access control (RBAC) restricting data access to authorized personnel only;</li>
                <li>Multi-factor authentication (MFA) and continuous monitoring for breaches;</li>
                <li>Regular penetration testing, vulnerability scans, and compliance audits;</li>
                <li>Data anonymization and pseudonymization for analytics purposes.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Despite our extensive efforts, no electronic transmission or storage is 100% secure. In the unlikely event of a data breach, Ignitia will:
              </p>
              <ol className="list-decimal pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Notify affected users and relevant authorities within 72 hours of discovery;</li>
                <li>Provide full details of the incident and mitigation steps;</li>
                <li>Take immediate corrective actions to prevent recurrence.</li>
              </ol>

              <h3 className="text-xl font-medium mb-3">Data Breach Notifications</h3>
              <p className="text-muted-foreground leading-relaxed">
                In the unlikely event of a data breach affecting your personal data, Ignitia will notify you via email, in-app message, or dashboard notice, depending on the nature and severity of the incident. Notifications will include relevant details, potential impacts, and recommended steps to protect your information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">8. International Data Transfers</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia may process or store data on servers located outside your country of residence. All such transfers are made in compliance with international data-protection standards, ensuring adequate safeguards, including Standard Contractual Clauses (SCCs) or equivalent mechanisms approved by the European Commission.
              </p>

              <h3 className="text-xl font-medium mb-3">Cross-Border Data Transfers</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia may store or process data in jurisdictions that provide varying levels of data protection.
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>All transfers outside the European Economic Area (EEA) are governed by Standard Contractual Clauses (SCCs) or equivalent safeguards approved by the European Commission.</li>
                <li>Users may request additional details about applicable transfer mechanisms or obtain a copy of the relevant SCCs by contacting via our email.</li>
                <li>Typical processing locations may include the European Union, the United States, and Middle Eastern countries where Ignitia or its cloud service providers operate.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">9. Cookies and Tracking Technologies</h2>

              <h3 className="text-xl font-medium mb-3">Cookie Policy Reference</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia uses cookies, analytics scripts, and similar technologies to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Remember your preferences and improve site performance;</li>
                <li>Measure and analyze traffic, engagement, and performance metrics;</li>
                <li>Secure your login sessions.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                You may disable cookies through your browser settings; however, doing so may limit certain functionalities of the Platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">10. Third-Party Links</h2>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia may contain links to third-party websites or external resources. We are not responsible for the privacy practices, content, or security of those third parties. We encourage you to review their privacy policies before providing any personal data.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">11. Data for Consulting and Paid Services</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                When you purchase or engage in consulting, product, or advisory services through Ignitia, additional data may be collected to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Verify your identity and professional background;</li>
                <li>Customize deliverables to your needs;</li>
                <li>Process payments and communicate securely.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                This information is stored separately from your subscription profile and is protected under the same security and confidentiality standards outlined herein.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">12. Policy Updates</h2>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia reserves the right to update this Privacy Policy from time to time to reflect legal, technical, or operational changes. When updates occur, the "Last Updated" date will be revised. For material changes, users will be notified in advance through email or prominent notice on the Platform. Continued use of Ignitia after such updates constitutes acceptance of the revised Policy.
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex gap-3">
              <Link to="/">
                <Button variant="outline" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="gap-2">
                  <Mail className="w-4 h-4" />
                  Contact Us
                </Button>
              </Link>
            </div>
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

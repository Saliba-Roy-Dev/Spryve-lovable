import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Terms and Conditions"
        description="Read Spryve's terms and conditions governing your use of our platform, services, and data."
        path="/terms"
      />
      <Navigation />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">Spryve Terms and Conditions of Use</h1>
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
                Welcome to Ignitia ("Ignitia," "we," "us," or "our"). These Terms and Conditions ("Terms") constitute a legally binding agreement between you ("User," "you," or "your") and Ignitia, governing your access to and use of the Ignitia Platform, including the website, all related tools, and any future mobile applications (collectively, the "Platform").
              </p>
              <p className="text-muted-foreground leading-relaxed">
                By accessing or using Ignitia, you confirm that you have read, understood, and agreed to these Terms. If you do not agree, you must not use the Platform.
              </p>
            </div>

            <section>
              <h2 className="text-2xl font-semibold mb-4">1. Scope of the Platform</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia is a global digital hub that aggregates, organizes, and provides access to entrepreneurial and innovation-related resources, enabling users to explore programs, accelerators, competitions, and funding opportunities.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-2">The Platform includes:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>The Ignitia website and all online tools.</li>
                <li>Any future mobile applications, APIs, or integrations.</li>
                <li>All future updates, extensions, and new functionalities developed under Ignitia.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                All existing and future features of the Platform are governed by these Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">2. Services Provided</h2>
              
              <h3 className="text-xl font-medium mb-3">2.1 Current Services</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">Ignitia currently provides:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>A curated library of entrepreneurial resources, including startup programs, accelerators, incubators, and competitions.</li>
                <li>Categorized data, reports, and insights compiled from public and proprietary sources.</li>
                <li>Free and subscription-based access to certain content and features.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">2.2 Future and Extended Services</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">Ignitia may, at any time, expand its services to include:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Consulting and advisory services for entrepreneurs, startups, and organizations.</li>
                <li>Digital products, templates, tools, and analytical reports available for individual purchase.</li>
                <li>Enterprise or institutional services, including data integrations, benchmarking, or premium analytics.</li>
                <li>A mobile application offering equivalent or enhanced access to the Platform.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                All future services will automatically be governed by these Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">3. Data Provided on Ignitia</h2>
              
              <h3 className="text-xl font-medium mb-3">3.1 Nature of Data</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">The information available on Ignitia ("Ignitia Data") includes:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Aggregated and categorized data from public or third-party sources about programs, accelerators, and funding institutions.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">3.2 Use of Ignitia Data</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You are granted a limited, non-exclusive, non-transferable, revocable license to access and use Ignitia Data strictly for personal, educational, or internal business purposes.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-2">You agree not to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Copy, redistribute, sell, license, or commercially exploit any portion of the Ignitia Platform, including its data structure, tags, or curated collections.</li>
                <li>Reverse-engineer, scrape, or systematically extract data using automated systems, crawlers, or bots.</li>
                <li>Republish or display Ignitia Data or its compilation on any other platform, publication, or system without written authorization.</li>
                <li>Misrepresent Ignitia's ownership, authorship, or endorsement of any third-party source.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-6">
                While certain information on Ignitia originates from publicly accessible data, the curation, arrangement, classification, contextual analysis, and database compilation of such information are proprietary to Ignitia. The Ignitia Database is protected under applicable copyright, database, and trade secret laws, and may not be reproduced or exploited without prior written consent.
              </p>

              <h3 className="text-xl font-medium mb-3">3.3 Data Accuracy</h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia strives to maintain accurate and reliable data. However, all data is provided "as is" and may include inaccuracies, outdated information, or external errors. Ignitia does not guarantee the completeness, reliability, or suitability of any data for specific use cases.
              </p>

              <h3 className="text-xl font-medium mb-3">Third-Party Links and Integrations</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                The Platform may contain links to, or integrations with, third-party websites, APIs, or external resources operated by entities other than Ignitia.
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>Such references are provided solely for informational purposes. Ignitia does not control or endorse these third parties and assumes no responsibility for their content, accuracy, privacy practices, or security standards.</li>
                <li>Users who access external websites or services through Ignitia do so at their own risk and are encouraged to review the applicable terms and privacy policies of those third parties.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">4. User-Submitted Information</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Users of the Platform ("Users") may be permitted to submit certain information ("User-Submitted Information") through forms or fields on the Platform. This includes, but is not limited to, personal details, professional background, and information related to their startup or organization (such as company name, website link, or application details).
              </p>

              <h3 className="text-xl font-medium mb-3">4.1 Ownership and Limited License</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Users retain full ownership of all intellectual property and proprietary rights in their submitted information. By providing such information to Ignitia, Users grant Ignitia a limited, non-exclusive, worldwide, royalty-free license to collect, store, analyze, and use the submitted data solely for operational, analytical, and administrative purposes, including:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Account verification and management;</li>
                <li>Evaluation or validation of startup or organizational information;</li>
                <li>Enhancement of Platform features and internal research.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-6">
                This license does not grant Ignitia the right to publicly display, distribute, or disclose User-Submitted Information beyond what is necessary for the legitimate functioning of the Platform or as required by law.
              </p>

              <h3 className="text-xl font-medium mb-3">4.2 Privacy and Visibility</h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                All User-Submitted Information is accessible only to Ignitia's authorized administrative personnel and will not be visible to the public or to other users, unless the User expressly authorizes such disclosure in writing or through explicit consent within the Platform interface.
              </p>

              <h3 className="text-xl font-medium mb-3">4.3 User Responsibility</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Users are solely responsible for the accuracy, legality, and completeness of the information they provide and confirm that:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>The submitted data pertains exclusively to themselves or their own organization;</li>
                <li>They have the right to provide the information and any related materials;</li>
                <li>The information does not infringe on the rights of any third party or violate applicable laws.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia assumes no liability for the accuracy or authenticity of User-Submitted Information.
              </p>

              <h3 className="text-xl font-medium mb-3">4.4 Administrative Rights</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia reserves the right, at its sole discretion, to verify, review, or remove any submitted information that:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Appears false, misleading, incomplete, or unlawful;</li>
                <li>Violates these Terms or applicable legal requirements;</li>
                <li>May compromise the security or integrity of the Platform.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                Such actions do not create any liability or obligation for Ignitia.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Account Creation and Mandatory Information</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">To access premium resources or subscription features, you must:</p>
              <ol className="list-decimal pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Create an account, and</li>
                <li>Complete a mandatory registration form providing personal and professional details (e.g., name, email, country, occupation, and area of interest…).</li>
              </ol>
              <p className="text-muted-foreground leading-relaxed mb-2">In addition:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>You may be asked to submit additional information (such as company details, educational background, or role-specific data) depending on the services or features you access.</li>
                <li>Additional verification or updated information may be required from time to time to maintain full access to the Platform.</li>
                <li>You are responsible for ensuring that all submitted information remains accurate, complete, and current throughout your use of the Platform.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia may use this information for user management, personalization, and service enhancement in accordance with applicable data protection laws.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                You are responsible for maintaining the confidentiality of your login credentials and all activity that occurs under your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Subscriptions, Payments, and Refunds</h2>
              
              <h3 className="text-xl font-medium mb-3">6.1 Access Levels</h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia offers both free access and subscription-based access for premium content. Subscriptions provide access to selected databases, resources, and features not available to free users.
              </p>

              <h3 className="text-xl font-medium mb-3">6.2 Payment Terms</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Subscriptions are billed automatically each billing cycle unless canceled.</li>
                <li>Payments are securely processed via third-party providers.</li>
                <li>Subscription fees are non-refundable, including for unused periods or cancellations.</li>
                <li>Ignitia reserves the right to modify subscription fees or introduce new pricing tiers, with prior notice.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">6.3 Termination of Subscription</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia may suspend or terminate your subscription, without refund, if:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
                <li>Payment fails or is reversed;</li>
                <li>You breach these Terms or misuse Ignitia Data;</li>
                <li>Fraudulent or unauthorized use is detected.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">6.4 Termination by User</h3>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-6">
                <li>Users may terminate their Ignitia account at any time by submitting a written notice by email or by using the account-termination option available within their account settings (if applicable).</li>
                <li>Upon termination, Ignitia will deactivate the account and delete associated personal data in accordance with its Privacy Policy.</li>
                <li>Termination of an account does not entitle the User to any refund, whether full or partial, for subscription fees, consulting payments, or other purchased services.</li>
                <li>All outstanding obligations, including unpaid fees, will survive termination until fully settled.</li>
              </ul>

              <h3 className="text-xl font-medium mb-3">6.5 Updates to Fees / Advance Notice</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia will provide Users with no less than fifteen (15) days' prior written or electronic notice before any modification to subscription fees or service pricing becomes effective.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Continued use of the Platform after the effective date of the updated fees constitutes acceptance of the change.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">6. Consulting Services</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia may offer consulting, advisory, or professional services for individuals, startups, or organizations.
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>Consulting services are entirely separate from subscriptions and are billed independently according to the agreed quotation, service agreement, or invoice.</li>
                <li>No part of a user's subscription fee covers or entitles the user to consulting hours, deliverables, or meetings.</li>
                <li>Consulting fees are payable in advance or as agreed and are non-refundable once the service is rendered.</li>
                <li>Deliverables, reports, or analyses remain Ignitia's intellectual property until full payment is received.</li>
                <li>Clients receive limited internal-use rights over consulting outputs and may not share, republish, or resell them without written consent.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">7. Products and Other Paid Services</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia may also provide digital products, templates, reports, or specialized services for individual purchase.
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>Such products and services are not included in any subscription and are billed separately according to the displayed or agreed price.</li>
                <li>Payments for these products or services are final and non-refundable.</li>
                <li>Users may not copy, redistribute, or resell purchased materials.</li>
                <li>Ignitia does not guarantee product compatibility with specific systems, devices, or software environments.</li>
                <li>Certain services may require a separate agreement or acknowledgment prior to purchase.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">8. Intellectual Property Rights</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                All materials, data compilations, visual designs, software, databases, text, graphics, and other intellectual property accessible through the Platform are the exclusive property of Ignitia or its licensors, unless otherwise stated.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You may not copy, modify, reproduce, distribute, sell, or otherwise exploit any part of the Platform without explicit written permission from Ignitia.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Logos, trademarks, and brand names of third-party organizations (including competitions, accelerators, incubators, podcasts, business resources, online tools, and more) displayed on the Platform remain the sole property of their respective owners. They are used by Ignitia for identification and informational purposes only, and their inclusion does not imply any partnership, affiliation, or endorsement unless expressly stated.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Violation of these rights may result in immediate termination of access and legal enforcement.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">9. Confidential and Proprietary Information</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Any non-public data, materials, or information disclosed by Ignitia to users, clients, or partners is deemed Confidential Information.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-2">You agree to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Keep all confidential materials secure and undisclosed.</li>
                <li>Use them solely for their intended internal purpose.</li>
                <li>Not copy, share, or publish them without prior written authorization.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                These confidentiality obligations continue indefinitely, even after termination or suspension of access.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">10. Prohibited Activities</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">You must not:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Circumvent or interfere with the Platform's security systems.</li>
                <li>Scrape, crawl, or extract data from the Platform using automated tools.</li>
                <li>Use Ignitia Data to create or support a competing service.</li>
                <li>Impersonate Ignitia or misrepresent your affiliation.</li>
                <li>Upload malicious code, spam, or harmful content.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                Any breach of this section may result in account suspension and legal action.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">11. Disclaimers</h2>
              <p className="text-muted-foreground leading-relaxed">
                The Platform and its contents are provided "as is" and "as available", without warranties of any kind.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">12. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                To the fullest extent permitted by law, Ignitia shall not be liable for:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Indirect, incidental, or consequential damages;</li>
                <li>Any loss of data, business, profits, or goodwill;</li>
                <li>Damages resulting from reliance on data accuracy or third-party links.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                In any case, Ignitia's total liability shall not exceed the total amount paid by you to Ignitia in the twelve (12) months preceding the claim.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">13. Indemnification</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                You agree to indemnify and hold harmless Ignitia, its founders, affiliates, and partners from any claims, damages, or expenses (including attorney fees) arising from:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Your misuse of the Platform or Ignitia Data;</li>
                <li>Your violation of these Terms;</li>
                <li>Your infringement of third-party rights or applicable laws.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">14. Termination and Suspension</h2>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia reserves the right to suspend or terminate your account at any time, without prior notice, if:
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">15. Modifications and Updates</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Ignitia may modify, update, or discontinue any feature, service, or section of the Platform at any time. Revised Terms will be published with an updated "Last Updated" date. Your continued use of Ignitia constitutes acceptance of the revised Terms.
              </p>

              <h3 className="text-xl font-medium mb-3">15.1 Assignment Clause</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Users may not assign, delegate, or transfer any rights or obligations under these Terms without the prior written consent of Ignitia.
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2 mb-4">
                <li>Any attempted assignment in violation of this clause shall be null and void.</li>
                <li>Ignitia may assign or transfer its rights and obligations under these Terms to an affiliate or successor entity without restriction, provided that such assignment does not reduce Users' rights under applicable law.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">16. Severability & Entire Agreement</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If any provision of these Terms is held to be invalid, illegal, or unenforceable by a competent authority, the remaining provisions shall continue in full force and effect.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                These Terms, together with any referenced policies (including the Privacy Policy), constitute the entire agreement between you and Ignitia regarding your use of the Platform and supersede any prior understandings, representations, or agreements, whether oral or written.
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-border flex justify-between items-center">
            <Link to="/">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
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

export default TermsAndConditions;

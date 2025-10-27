import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ScrollArea } from "@/components/ui/scroll-area";

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Terms & Conditions</h1>
            <p className="text-sm text-muted-foreground">
              Effective Date: 1 November 2025 | Last Updated: 1 November 2025
            </p>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <p className="text-muted-foreground leading-relaxed mb-6">
              Welcome to Ignitia ("Ignitia," "we," "us," or "our"). These Terms
              and Conditions ("Terms") constitute a legally binding agreement
              between you ("User," "you," or "your") and Ignitia, governing your
              access to and use of the Ignitia Platform, including the website,
              all related tools, and any future mobile applications
              (collectively, the "Platform").
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              By accessing or using Ignitia, you confirm that you have read,
              understood, and agreed to these Terms. If you do not agree, you
              must not use the Platform.
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                1. Scope of the Platform
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Ignitia is a global digital hub that aggregates, organizes, and
                provides access to entrepreneurial and innovation-related
                resources, enabling users to explore programs, accelerators,
                competitions, and funding opportunities.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-2">
                The Platform includes:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>The Ignitia website and all online tools.</li>
                <li>
                  Any future mobile applications, APIs, or integrations.
                </li>
                <li>
                  All future updates, extensions, and new functionalities
                  developed under Ignitia.
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                All existing and future features of the Platform are governed by
                these Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                2. Services Provided
              </h2>
              <h3 className="text-xl font-medium mb-3">
                2.1 Current Services
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia currently provides:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>
                  A curated library of entrepreneurial resources, including
                  startup programs, accelerators, incubators, and competitions.
                </li>
                <li>
                  Categorized data, reports, and insights compiled from public
                  and proprietary sources.
                </li>
                <li>
                  Free and subscription-based access to certain content and
                  features.
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-3 mt-6">
                2.2 Future and Extended Services
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Ignitia may, at any time, expand its services to include:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>
                  Consulting and advisory services for entrepreneurs, startups,
                  and organizations.
                </li>
                <li>
                  Digital products, templates, tools, and analytical reports
                  available for individual purchase.
                </li>
                <li>
                  Enterprise or institutional services, including data
                  integrations, benchmarking, or premium analytics.
                </li>
                <li>
                  A mobile application offering equivalent or enhanced access to
                  the Platform.
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                All future services will automatically be governed by these
                Terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                3. Data Provided on Ignitia
              </h2>
              <h3 className="text-xl font-medium mb-3">3.1 Nature of Data</h3>
              <p className="text-muted-foreground leading-relaxed mb-2">
                The information available on Ignitia ("Ignitia Data") includes:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>
                  Aggregated and categorized data from public or third-party
                  sources about programs, accelerators, and funding
                  institutions.
                </li>
                <li>
                  Independently verified and structured content curated by
                  Ignitia's internal team.
                </li>
                <li>
                  Proprietary summaries, classifications, and analytical
                  materials developed by Ignitia.
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-3 mt-6">
                3.2 Use of Ignitia Data
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You are granted a limited, non-exclusive, non-transferable,
                revocable license to access and use Ignitia Data strictly for
                personal, educational, or internal business purposes.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-2">
                You agree not to:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>
                  Copy, redistribute, sell, license, or commercially exploit any
                  portion of the Ignitia Platform, including its data structure,
                  tags, or curated collections.
                </li>
                <li>
                  Reverse-engineer, scrape, or systematically extract data using
                  automated systems, crawlers, or bots.
                </li>
                <li>
                  Republish or display Ignitia Data or its compilation on any
                  other platform, publication, or system without written
                  authorization.
                </li>
                <li>
                  Misrepresent Ignitia's ownership, authorship, or endorsement
                  of any third-party source.
                </li>
              </ul>

              <h3 className="text-xl font-medium mb-3 mt-6">
                3.3 Data Accuracy
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Ignitia strives to maintain accurate and reliable data. However,
                all data is provided "as is" and may include inaccuracies,
                outdated information, or external errors. Ignitia does not
                guarantee the completeness, reliability, or suitability of any
                data for specific use cases.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                4. Intellectual Property Rights
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                All materials, data compilations, visual designs, software,
                databases, text, graphics, and other intellectual property
                accessible through the Platform are the exclusive property of
                Ignitia or its licensors, unless otherwise stated.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You may not copy, modify, reproduce, distribute, sell, or
                otherwise exploit any part of the Platform without explicit
                written permission from Ignitia.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Logos, trademarks, and brand names of third-party organizations
                displayed on the Platform remain the sole property of their
                respective owners. They are used by Ignitia for identification
                and informational purposes only.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                5. Limitation of Liability
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                To the fullest extent permitted by law, Ignitia shall not be
                liable for:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-4">
                <li>Indirect, incidental, or consequential damages;</li>
                <li>Any loss of data, business, profits, or goodwill;</li>
                <li>
                  Damages resulting from reliance on data accuracy or
                  third-party links.
                </li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                In any case, Ignitia's total liability shall not exceed the
                total amount paid by you to Ignitia in the twelve (12) months
                preceding the claim.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">6. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about these Terms & Conditions, please
                contact us at{" "}
                <a
                  href="mailto:info@ignitiaglobal.com"
                  className="text-primary hover:underline"
                >
                  info@ignitiaglobal.com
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

export default TermsAndConditions;

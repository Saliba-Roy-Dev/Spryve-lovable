import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import DOMPurify from "dompurify";
import { SEOHead } from "@/components/SEOHead";
import { StructuredData, createArticleSchema } from "@/components/StructuredData";

interface NewsletterIssue {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  header_image_url: string | null;
  content: string;
  external_url: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  categories: string[] | null;
}

const NewsletterDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [issue, setIssue] = useState<NewsletterIssue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetchIssue();
  }, [slug]);

  const fetchIssue = async () => {
    if (!slug) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('newsletter_issues')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setNotFound(true);
      } else {
        setIssue(data);
      }
    } catch (error) {
      console.error('Error fetching newsletter issue:', error);
      toast.error("Failed to load newsletter");
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen relative">
        <Navigation />
        <div className="container mx-auto px-4 pt-32 pb-20">
          <div className="max-w-4xl mx-auto text-center py-20">
            <p className="text-muted-foreground">Loading newsletter...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (notFound || !issue) {
    return (
      <div className="min-h-screen relative">
        <Navigation />
        <div className="container mx-auto px-4 pt-32 pb-20">
          <div className="max-w-4xl mx-auto text-center py-20">
            <h1 className="text-4xl font-bold mb-4">Newsletter Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The newsletter you're looking for doesn't exist or is no longer available.
            </p>
            <Link to="/newsletter">
              <Button className="bg-gradient-primary hover:shadow-glow">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to All Newsletters
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <SEOHead
        title={issue.title}
        description={issue.subtitle}
        path={`/newsletter/${issue.slug}`}
        type="article"
        publishedTime={issue.published_at || undefined}
        image={issue.header_image_url || undefined}
      />
      <StructuredData schemas={[
        createArticleSchema(
          issue.title,
          issue.subtitle,
          `/newsletter/${issue.slug}`,
          issue.published_at || undefined,
          undefined,
          issue.header_image_url || undefined
        )
      ]} />
      <Navigation />
      
      <div className="container mx-auto px-4 pt-32 pb-20">
        <motion.div 
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back Button */}
          <Link to="/newsletter">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Newsletters
            </Button>
          </Link>

          {/* Header Image */}
          {issue.header_image_url && (
            <div className="mb-8 rounded-lg overflow-hidden">
              <img 
                src={issue.header_image_url} 
                alt={issue.title}
                className="w-full h-[400px] object-cover"
              />
            </div>
          )}

          {/* Title and Metadata */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
              {issue.title}
            </h1>
            <p className="text-xl text-muted-foreground mb-4">
              {issue.subtitle}
            </p>
            {issue.published_at && (
              <p className="text-sm text-muted-foreground mb-3">
                Published on {format(new Date(issue.published_at), 'MMMM d, yyyy')}
              </p>
            )}
            {issue.categories && issue.categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {issue.categories.map((cat) => (
                  <Badge key={cat} variant="secondary">
                    {cat}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <div 
            className="prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ 
              __html: DOMPurify.sanitize(issue.content, {
                ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'blockquote', 'code', 'pre', 'img', 'div', 'span'],
                ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'class', 'style'],
                ALLOW_DATA_ATTR: false
              })
            }}
          />

          {/* Back Button at Bottom */}
          <div className="mt-12 pt-8 border-t border-border">
            <Link to="/newsletter">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to All Newsletters
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
};

export default NewsletterDetail;
import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
}

const BASE_URL = 'https://spryve.io';
const DEFAULT_IMAGE = '/og-image.png';
const SITE_NAME = 'Spryve';

/**
 * SEOHead - Dynamic meta tag manager for SPA
 * Updates document.title, meta description, OG tags, Twitter cards, and canonical URL
 */
export function SEOHead({
  title,
  description = 'Spryve is a global startup ecosystem connecting founders to programs, resources, learning, and opportunities — all in one place.',
  path = '/',
  image = DEFAULT_IMAGE,
  type = 'website',
  noindex = false,
  publishedTime,
  modifiedTime,
  author,
}: SEOHeadProps) {
  useEffect(() => {
    // Update document title
    const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
    document.title = fullTitle;

    // Helper to update or create meta tag
    const setMetaTag = (selector: string, content: string, attribute = 'content') => {
      let element = document.querySelector(selector) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        const [attr, value] = selector.replace('meta[', '').replace(']', '').split('=');
        element.setAttribute(attr, value.replace(/"/g, ''));
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, content);
    };

    // Helper to update or create link tag
    const setLinkTag = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        document.head.appendChild(element);
      }
      element.setAttribute('href', href);
    };

    const fullUrl = `${BASE_URL}${path}`;
    const fullImageUrl = image.startsWith('http') ? image : `${BASE_URL}${image}`;

    // Standard meta tags
    setMetaTag('meta[name="description"]', description);
    
    // Robots
    if (noindex) {
      setMetaTag('meta[name="robots"]', 'noindex, nofollow');
    } else {
      setMetaTag('meta[name="robots"]', 'index, follow');
    }

    // Canonical URL
    setLinkTag('canonical', fullUrl);

    // Open Graph tags
    setMetaTag('meta[property="og:title"]', fullTitle);
    setMetaTag('meta[property="og:description"]', description);
    setMetaTag('meta[property="og:url"]', fullUrl);
    setMetaTag('meta[property="og:image"]', fullImageUrl);
    setMetaTag('meta[property="og:type"]', type);
    setMetaTag('meta[property="og:site_name"]', SITE_NAME);

    // Twitter Card tags
    setMetaTag('meta[name="twitter:card"]', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', fullTitle);
    setMetaTag('meta[name="twitter:description"]', description);
    setMetaTag('meta[name="twitter:image"]', fullImageUrl);

    // Article-specific meta tags
    if (type === 'article') {
      if (publishedTime) {
        setMetaTag('meta[property="article:published_time"]', publishedTime);
      }
      if (modifiedTime) {
        setMetaTag('meta[property="article:modified_time"]', modifiedTime);
      }
      if (author) {
        setMetaTag('meta[property="article:author"]', author);
      }
    }

    // Cleanup function to reset to defaults when component unmounts
    return () => {
      // We don't reset on unmount as the next page will set its own values
    };
  }, [title, description, path, image, type, noindex, publishedTime, modifiedTime, author]);

  return null; // This component doesn't render anything
}

export default SEOHead;

import { useEffect } from 'react';

const BASE_URL = 'https://spryve.io';
const SITE_NAME = 'Spryve';

// Schema.org types
interface OrganizationSchema {
  '@context': 'https://schema.org';
  '@type': 'Organization';
  name: string;
  url: string;
  logo: string;
  description: string;
  sameAs?: string[];
  contactPoint?: {
    '@type': 'ContactPoint';
    telephone: string;
    contactType: string;
    email: string;
  };
}

interface WebPageSchema {
  '@context': 'https://schema.org';
  '@type': 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  name: string;
  description: string;
  url: string;
  isPartOf: {
    '@type': 'WebSite';
    name: string;
    url: string;
  };
  breadcrumb?: BreadcrumbListSchema;
}

interface BreadcrumbListSchema {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  itemListElement: {
    '@type': 'ListItem';
    position: number;
    name: string;
    item?: string;
  }[];
}

interface ArticleSchema {
  '@context': 'https://schema.org';
  '@type': 'Article' | 'NewsArticle' | 'BlogPosting';
  headline: string;
  description: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
  author?: {
    '@type': 'Organization';
    name: string;
  };
  publisher: {
    '@type': 'Organization';
    name: string;
    logo: {
      '@type': 'ImageObject';
      url: string;
    };
  };
  image?: string;
}

type SchemaType = OrganizationSchema | WebPageSchema | BreadcrumbListSchema | ArticleSchema;

interface StructuredDataProps {
  schemas: SchemaType[];
}

// Script ID prefix for cleanup
const SCRIPT_ID_PREFIX = 'structured-data-';

/**
 * StructuredData - Injects JSON-LD structured data into the page
 * Supports Organization, WebPage, BreadcrumbList, and Article schemas
 */
export function StructuredData({ schemas }: StructuredDataProps) {
  useEffect(() => {
    // Create and inject script tags for each schema
    const scriptIds: string[] = [];
    
    schemas.forEach((schema, index) => {
      const scriptId = `${SCRIPT_ID_PREFIX}${index}`;
      scriptIds.push(scriptId);
      
      // Remove existing script if present
      const existing = document.getElementById(scriptId);
      if (existing) {
        existing.remove();
      }
      
      // Create new script element
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    // Cleanup on unmount
    return () => {
      scriptIds.forEach(id => {
        const script = document.getElementById(id);
        if (script) {
          script.remove();
        }
      });
    };
  }, [schemas]);

  return null;
}

// Helper functions to create common schemas
export function createOrganizationSchema(): OrganizationSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: BASE_URL,
    logo: `${BASE_URL}/favicon.png`,
    description: 'Spryve is a global startup ecosystem connecting founders to programs, resources, learning, and opportunities — all in one place.',
    sameAs: [
      'https://linkedin.com/company/spryve',
      'https://twitter.com/spryve_io',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+961 76 530 993',
      contactType: 'customer service',
      email: 'info@spryve.com',
    },
  };
}

export function createWebPageSchema(
  name: string,
  description: string,
  path: string,
  pageType: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' = 'WebPage',
  breadcrumbs?: { name: string; path?: string }[]
): WebPageSchema {
  const schema: WebPageSchema = {
    '@context': 'https://schema.org',
    '@type': pageType,
    name,
    description,
    url: `${BASE_URL}${path}`,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: BASE_URL,
    },
  };

  if (breadcrumbs && breadcrumbs.length > 0) {
    schema.breadcrumb = createBreadcrumbSchema(breadcrumbs);
  }

  return schema;
}

export function createBreadcrumbSchema(
  items: { name: string; path?: string }[]
): BreadcrumbListSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path && { item: `${BASE_URL}${item.path}` }),
    })),
  };
}

export function createArticleSchema(
  headline: string,
  description: string,
  path: string,
  publishedTime?: string,
  modifiedTime?: string,
  image?: string
): ArticleSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url: `${BASE_URL}${path}`,
    ...(publishedTime && { datePublished: publishedTime }),
    ...(modifiedTime && { dateModified: modifiedTime }),
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/favicon.png`,
      },
    },
    ...(image && { image: image.startsWith('http') ? image : `${BASE_URL}${image}` }),
  };
}

export default StructuredData;

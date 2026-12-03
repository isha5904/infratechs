export const SITE_URL = 'https://infratechs.online';
export const SITE_NAME = 'Infratechs';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-infratechs.png`;

export function normalizeCanonicalUrl(pathname = '/') {
  if (!pathname || pathname === '/') return `${SITE_URL}/`;
  const cleaned = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${cleaned.replace(/\/+$/, '')}`;
}

export function buildOrganizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/favicon.svg`
    },
    founder: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#author-isha`,
      name: 'Isha Patharia',
      jobTitle: 'Founder & Technology Editor',
      url: `${SITE_URL}/about`
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Gulab Bari, Near Railway Crossing',
      addressLocality: 'Ajmer',
      addressRegion: 'Rajasthan',
      postalCode: '305001',
      addressCountry: 'IN'
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'editorial and customer support',
      email: 'support@infratechs.online',
      availableLanguage: ['English']
    },
    sameAs: ['https://github.com/isha5904/infratechs']
  };
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: 'en',
    description:
      'Practical Technology Reviews, Software Comparisons & Digital Tools.',
    publisher: {
      '@id': `${SITE_URL}/#organization`
    }
  };
}

export function buildPersonSchema(author) {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#author-isha`,
    name: author?.name || 'Isha Patharia',
    jobTitle: author?.role || 'Founder & Technology Editor',
    url: `${SITE_URL}/about`,
    worksFor: {
      '@id': `${SITE_URL}/#organization`
    }
  };
}

export function buildBreadcrumbSchema(items = []) {
  if (!items.length) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url ? normalizeCanonicalUrl(item.url) : undefined
    }))
  };
}

export function buildWebPageSchema({ url, title, description, type = 'WebPage' }) {
  const canonical = normalizeCanonicalUrl(url);
  return {
    '@type': type,
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: {
      '@id': `${SITE_URL}/#website`
    }
  };
}

export function buildCollectionPageSchema({ url, title, description, items = [] }) {
  const canonical = normalizeCanonicalUrl(url);
  return {
    '@type': 'CollectionPage',
    '@id': `${canonical}#collection`,
    url: canonical,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: {
      '@id': `${SITE_URL}/#website`
    },
    ...(items.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: items.length,
            itemListElement: items.slice(0, 20).map((item, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: item.name,
              url: item.url ? normalizeCanonicalUrl(item.url) : undefined
            }))
          }
        }
      : {})
  };
}

export function stripHtmlWordCount(html = '') {
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return 0;
  return plain.split(' ').length;
}

export function buildArticleSchema(post) {
  const canonical = normalizeCanonicalUrl(`/blog/${post.slug}`);
  const datePublished = post.isoPublishedAt || '2026-10-09';
  const dateModified = post.isoUpdatedAt || datePublished;
  const wordCount = stripHtmlWordCount(post.contentHtml);

  return {
    '@type': post.articleType === 'guide' ? 'TechArticle' : 'Article',
    '@id': `${canonical}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical
    },
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    image: {
      '@type': 'ImageObject',
      url: post.coverImage || DEFAULT_OG_IMAGE
    },
    datePublished,
    dateModified,
    inLanguage: 'en',
    articleSection: post.categoryLabel,
    ...(wordCount > 0 ? { wordCount } : {}),
    author: buildPersonSchema(post.author),
    publisher: {
      '@id': `${SITE_URL}/#organization`
    }
  };
}

export function buildFaqSchema(faqs = []) {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  };
}

export function buildGraphDocument(schemas = []) {
  const validSchemas = schemas.filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': validSchemas
  };
}

export const STATIC_PAGE_SEO = {
  home: {
    path: '/',
    title: 'Infratechs | Practical Software Reviews, Comparisons & Tech Guides',
    description:
      'Discover vetted software and digital tools with Infratechs. Independent Windows & macOS reviews, side-by-side comparisons, and practical troubleshooting guides.',
    type: 'website',
    breadcrumb: [{ name: 'Home', url: '/' }]
  },
  software: {
    path: '/software',
    title: 'Software Directory: Vetted Tools by Category | Infratechs',
    description:
      'Browse evaluated PC utilities, data recovery tools, backup software, PDF editors, security apps, and productivity tools with verified pricing and OS support.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Software Directory', url: '/software' }
    ]
  },
  reviews: {
    path: '/reviews',
    title: 'Independent Software Reviews & Lab Benchmarks | Infratechs',
    description:
      'Read transparent, balanced software reviews distinguishing hands-on lab benchmarks from research evaluations—covering pros, limitations, and pricing.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Reviews', url: '/reviews' }
    ]
  },
  comparisons: {
    path: '/comparisons',
    title: 'Side-by-Side Software Comparisons & Spec Matrices | Infratechs',
    description:
      'Compare leading data recovery, backup imaging, PDF editing, password management, and Windows cleanup software side-by-side on features, OS compatibility, and cost.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Comparisons', url: '/comparisons' }
    ]
  },
  guides: {
    path: '/guides',
    title: 'How-To Guides, PC Optimization & Software Tutorials | Infratechs',
    description:
      'Step-by-step technology tutorials, Windows 11 optimization guides, data recovery safety tips, and software licensing audits written for clarity.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'How-To Guides', url: '/guides' }
    ]
  },
  about: {
    path: '/about',
    title: 'About Infratechs | Independent Technology Publication',
    description:
      'Learn about Infratechs, founder Isha Patharia, our software testing methodology, and our mission to deliver clear, honest technology evaluations.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'About Us', url: '/about' }
    ]
  },
  editorialPolicy: {
    path: '/editorial-policy',
    title: 'Editorial Policy & Software Testing Methodology | Infratechs',
    description:
      'Read our editorial standards, verification workflow, hands-on vs. research testing distinctions, and strict affiliate independence policy.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Editorial Policy', url: '/editorial-policy' }
    ]
  },
  affiliateDisclosure: {
    path: '/affiliate-disclosure',
    title: 'Affiliate Disclosure & FTC Transparency Statement | Infratechs',
    description:
      'Understand how Infratechs funds independent software reviews through transparent partner links while preserving editorial objectivity and reader trust.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Affiliate Disclosure', url: '/affiliate-disclosure' }
    ]
  },
  contact: {
    path: '/contact',
    title: 'Contact Infratechs | Editorial Inquiries & Corrections',
    description:
      'Contact the Infratechs editorial desk for software feedback, technical corrections, partnership questions, or general inquiries.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Contact', url: '/contact' }
    ]
  },
  privacyPolicy: {
    path: '/privacy-policy',
    title: 'Privacy Policy & Cookie Transparency | Infratechs',
    description:
      'Review the Infratechs Privacy Policy detailing minimal telemetry practices, GDPR/CCPA rights, cookie consent choices, and external vendor link handling.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Privacy Policy', url: '/privacy-policy' }
    ]
  },
  termsConditions: {
    path: '/terms-conditions',
    title: 'Terms and Conditions of Use | Infratechs',
    description:
      'Read the Terms and Conditions governing editorial content, software information accuracy, trademarks, and outbound links on Infratechs.online.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Terms & Conditions', url: '/terms-conditions' }
    ]
  },
  refundPolicy: {
    path: '/refund-policy',
    title: 'Third-Party Software Refund & Cancellation Guidance | Infratechs',
    description:
      'Guidance on requesting software refunds or managing subscriptions directly with software vendors and authorized payment processors like 2Checkout.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Refund Policy', url: '/refund-policy' }
    ]
  },
  services: {
    path: '/services',
    title: 'SaaS Engineering & Cloud Architecture Notes | Infratechs',
    description:
      'Technical background on full-stack SaaS architecture, multi-tenant databases, payment webhooks, and high-frequency cloud infrastructure.',
    type: 'website',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Architecture & Engineering', url: '/services' }
    ]
  }
};

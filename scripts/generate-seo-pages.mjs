import fs from 'node:fs';
import path from 'node:path';
import { blogPosts } from '../src/data/blogData.js';
import { publishedCategories } from '../src/data/categoriesData.js';
import { softwareTools } from '../src/data/softwareData.js';
import { comparisonsData } from '../src/data/comparisonData.js';
import { founderData } from '../src/data/founderData.js';
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  STATIC_PAGE_SEO,
  normalizeCanonicalUrl,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildPersonSchema,
  buildBreadcrumbSchema,
  buildWebPageSchema,
  buildCollectionPageSchema,
  buildArticleSchema,
  buildFaqSchema,
  buildGraphDocument
} from '../src/utils/seoSchemas.js';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str = '') {
  return escapeHtml(str).replace(/'/g, '&apos;');
}

function renderHeadTags({
  title,
  description,
  canonicalUrl,
  type = 'website',
  image = DEFAULT_OG_IMAGE,
  publishedTime,
  modifiedTime,
  section,
  author = 'Isha Patharia',
  schemas = []
}) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeCanonical = escapeHtml(canonicalUrl);
  const safeImage = escapeHtml(image || DEFAULT_OG_IMAGE);
  const safeAuthor = escapeHtml(author);

  const articleTags =
    type === 'article'
      ? [
          publishedTime
            ? `    <meta property="article:published_time" content="${escapeHtml(publishedTime)}" />`
            : '',
          modifiedTime
            ? `    <meta property="article:modified_time" content="${escapeHtml(modifiedTime)}" />`
            : '',
          section ? `    <meta property="article:section" content="${escapeHtml(section)}" />` : '',
          `    <meta property="article:author" content="${safeAuthor}" />`
        ]
          .filter(Boolean)
          .join('\n')
      : '';

  const graphJson = JSON.stringify(buildGraphDocument(schemas));

  return {
    titleTag: `<title>${safeTitle}</title>`,
    metaBlock: `
    <meta name="description" content="${safeDesc}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="author" content="${safeAuthor}" />
    <link rel="canonical" href="${safeCanonical}" />
    <link rel="alternate" hreflang="en" href="${safeCanonical}" />
    <link rel="alternate" hreflang="x-default" href="${safeCanonical}" />

    <meta property="og:type" content="${escapeHtml(type)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
    <meta property="og:url" content="${safeCanonical}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${safeImage}" />
    <meta property="og:image:alt" content="${safeTitle}" />
${articleTags ? `${articleTags}\n` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeImage}" />

    <script id="infratechs-jsonld" type="application/ld+json">${graphJson}</script>`
  };
}

function injectPageHtml(templateHtml, pageMeta, semanticHtml = '') {
  const { titleTag, metaBlock } = renderHeadTags(pageMeta);

  // Strip homepage-specific tags before injecting per-route equivalents cleanly
  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, () => titleTag)
    .replace(/<meta name="description"[^>]*>/gi, '')
    .replace(/<meta name="robots"[^>]*>/gi, '')
    .replace(/<meta name="author"[^>]*>/gi, '')
    .replace(/<link rel="canonical"[^>]*>/gi, '')
    .replace(/<link rel="alternate"[^>]*>/gi, '')
    .replace(/<meta property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta property="article:[^"]*"[^>]*>/gi, '')
    .replace(/<meta name="twitter:[^"]*"[^>]*>/gi, '')
    .replace(/<script id="infratechs-jsonld"[\s\S]*?<\/script>/gi, '')
    .replace(/<!--\s*(Open Graph|Twitter Card|Root Structured Data)[^>]*-->/gi, '');

  html = html.replace('</head>', () => `${metaBlock}\n  </head>`);

  if (semanticHtml) {
    html = html.replace(
      '<div id="root"></div>',
      () => `<div id="root">${semanticHtml}</div>`
    );
  }

  return html;
}

function buildNavSemanticFallback() {
  return `
    <header>
      <nav aria-label="Main navigation">
        <a href="/">Home</a>
        <a href="/software">Software</a>
        <a href="/reviews">Reviews</a>
        <a href="/comparisons">Comparisons</a>
        <a href="/guides">How-to Guides</a>
        <a href="/about">About Us</a>
        <a href="/contact">Contact</a>
      </nav>
    </header>`;
}

function writeRouteFile(routePath, htmlContent) {
  if (routePath === '/') {
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), htmlContent, 'utf8');
    return;
  }
  const cleanRel = routePath.replace(/^\/+/, '');
  const htmlFilePath = path.join(DIST_DIR, `${cleanRel}.html`);
  fs.mkdirSync(path.dirname(htmlFilePath), { recursive: true });
  fs.writeFileSync(htmlFilePath, htmlContent, 'utf8');
}

function generateRoutes(templateHtml) {
  let count = 0;

  // 1. Static Pages
  const staticHandlers = [
    {
      key: 'home',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebSiteSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description })
      ],
      fallback: () => `
        ${buildNavSemanticFallback()}
        <main>
          <h1>Find the Right Software and Technology Tools</h1>
          <p>Explore practical software reviews, side-by-side comparisons, and step-by-step guides to help you make informed technology decisions.</p>
          <section>
            <h2>Published Categories</h2>
            <ul>${publishedCategories.map((c) => `<li><a href="/category/${c.id}">${escapeHtml(c.title)}</a> — ${escapeHtml(c.shortDescription)}</li>`).join('')}</ul>
          </section>
          <section>
            <h2>Latest Guides &amp; Reviews</h2>
            <ul>${blogPosts.map((p) => `<li><a href="/blog/${p.slug}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>
          </section>
        </main>`
    },
    {
      key: 'software',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildCollectionPageSchema({
          url: s.path,
          title: s.title,
          description: s.description,
          items: publishedCategories.map((c) => ({ name: c.title, url: `/category/${c.id}` }))
        }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `
        ${buildNavSemanticFallback()}
        <main>
          <h1>Software &amp; Digital Tools Catalog</h1>
          <ul>${softwareTools.map((t) => `<li><strong>${escapeHtml(t.name)}</strong>: ${escapeHtml(t.tagline)} (<a href="/category/${t.category}">${escapeHtml(t.category)}</a>)</li>`).join('')}</ul>
        </main>`
    },
    {
      key: 'reviews',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildCollectionPageSchema({
          url: s.path,
          title: s.title,
          description: s.description,
          items: softwareTools.map((t) => ({ name: t.name, url: `/category/${t.category}` }))
        }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `
        ${buildNavSemanticFallback()}
        <main>
          <h1>Independent Software Reviews</h1>
          <ul>${softwareTools.map((t) => `<li><h2>${escapeHtml(t.name)}</h2><p>${escapeHtml(t.verdict)}</p></li>`).join('')}</ul>
        </main>`
    },
    {
      key: 'comparisons',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildCollectionPageSchema({
          url: s.path,
          title: s.title,
          description: s.description,
          items: comparisonsData.map((c) => ({ name: c.title, url: `/comparisons#${c.id}` }))
        }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `
        ${buildNavSemanticFallback()}
        <main>
          <h1>Software Head-to-Head Comparisons</h1>
          <ul>${comparisonsData.map((c) => `<li><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.editorialSummary)}</p></li>`).join('')}</ul>
        </main>`
    },
    {
      key: 'guides',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildCollectionPageSchema({
          url: s.path,
          title: s.title,
          description: s.description,
          items: blogPosts.map((p) => ({ name: p.title, url: `/blog/${p.slug}` }))
        }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `
        ${buildNavSemanticFallback()}
        <main>
          <h1>How-To Guides &amp; Technical Tutorials</h1>
          <ul>${blogPosts.map((p) => `<li><a href="/blog/${p.slug}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.excerpt)}</li>`).join('')}</ul>
        </main>`
    },
    {
      key: 'about',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildPersonSchema(founderData),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description, type: 'AboutPage' }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>About Infratechs</h1><p>${escapeHtml(founderData.bio)}</p></main>`
    },
    {
      key: 'editorialPolicy',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>Editorial Policy &amp; Methodology</h1></main>`
    },
    {
      key: 'affiliateDisclosure',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>Affiliate Disclosure &amp; Transparency Policy</h1></main>`
    },
    {
      key: 'contact',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description, type: 'ContactPage' }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>Contact Infratechs</h1><p>Email: support@infratechs.online</p></main>`
    },
    {
      key: 'privacyPolicy',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>Privacy Policy</h1></main>`
    },
    {
      key: 'termsConditions',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>Terms and Conditions</h1></main>`
    },
    {
      key: 'refundPolicy',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>Refund &amp; Cancellation Policy</h1></main>`
    },
    {
      key: 'services',
      schemas: (s) => [
        buildOrganizationSchema(),
        buildWebPageSchema({ url: s.path, title: s.title, description: s.description }),
        buildBreadcrumbSchema(s.breadcrumb)
      ],
      fallback: () => `${buildNavSemanticFallback()}<main><h1>SaaS Engineering &amp; Architecture</h1></main>`
    }
  ];

  for (const item of staticHandlers) {
    const seo = STATIC_PAGE_SEO[item.key];
    const html = injectPageHtml(
      templateHtml,
      {
        title: seo.title,
        description: seo.description,
        canonicalUrl: normalizeCanonicalUrl(seo.path),
        type: seo.type,
        schemas: item.schemas(seo)
      },
      item.fallback()
    );
    writeRouteFile(seo.path, html);
    count++;
  }

  // 2. Category Hub Pages
  for (const cat of publishedCategories) {
    const routePath = `/category/${cat.id}`;
    const catPosts = blogPosts.filter((p) => p.category === cat.id);
    const catTools = softwareTools.filter((t) => t.category === cat.id);
    const title = `${cat.title} Software Reviews, Comparisons & Guides | Infratechs`;
    const schemas = [
      buildOrganizationSchema(),
      buildCollectionPageSchema({
        url: routePath,
        title,
        description: cat.shortDescription,
        items: catPosts.map((p) => ({ name: p.title, url: `/blog/${p.slug}` }))
      }),
      buildBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Software', url: '/software' },
        { name: cat.title, url: routePath }
      ])
    ];

    const fallback = `
      ${buildNavSemanticFallback()}
      <main>
        <h1>${escapeHtml(cat.title)}</h1>
        <p>${escapeHtml(cat.shortDescription)}</p>
        <section>
          <h2>Evaluated Software</h2>
          <ul>${catTools.map((t) => `<li><strong>${escapeHtml(t.name)}</strong>: ${escapeHtml(t.tagline)}</li>`).join('')}</ul>
        </section>
        <section>
          <h2>Guides &amp; Tutorials</h2>
          <ul>${catPosts.map((p) => `<li><a href="/blog/${p.slug}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>
        </section>
      </main>`;

    const html = injectPageHtml(
      templateHtml,
      {
        title,
        description: cat.shortDescription,
        canonicalUrl: normalizeCanonicalUrl(routePath),
        schemas
      },
      fallback
    );
    writeRouteFile(routePath, html);
    count++;
  }

  // 3. Individual Article & Review Pages
  for (const post of blogPosts) {
    const routePath = `/blog/${post.slug}`;
    const title = `${post.title} | Infratechs`;
    const description = post.metaDescription || post.excerpt;
    const schemas = [
      buildOrganizationSchema(),
      buildArticleSchema(post),
      buildBreadcrumbSchema([
        { name: 'Home', url: '/' },
        { name: 'Guides & Reviews', url: '/guides' },
        { name: post.categoryLabel, url: `/category/${post.category}` },
        { name: post.title, url: routePath }
      ]),
      post.faqs && post.faqs.length > 0 ? buildFaqSchema(post.faqs) : null
    ];

    const faqHtml =
      post.faqs && post.faqs.length > 0
        ? `<section><h2>Frequently Asked Questions</h2>${post.faqs.map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`).join('')}</section>`
        : '';

    const fallback = `
      ${buildNavSemanticFallback()}
      <main>
        <article>
          <h1>${escapeHtml(post.title)}</h1>
          <p>${escapeHtml(post.subtitle)}</p>
          <p>By <a href="/about">${escapeHtml(post.author.name)}</a> | Published: ${escapeHtml(post.publishedAt)} | Updated: ${escapeHtml(post.lastUpdated || post.publishedAt)}</p>
          ${post.contentHtml}
          ${faqHtml}
        </article>
      </main>`;

    const html = injectPageHtml(
      templateHtml,
      {
        title,
        description,
        canonicalUrl: normalizeCanonicalUrl(routePath),
        type: 'article',
        image: post.coverImage,
        publishedTime: post.isoPublishedAt,
        modifiedTime: post.isoUpdatedAt || post.isoPublishedAt,
        section: post.categoryLabel,
        author: post.author?.name,
        schemas
      },
      fallback
    );
    writeRouteFile(routePath, html);
    count++;
  }

  return count;
}

function generateSitemap() {
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: '2026-12-03', changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/software`, lastmod: '2026-12-03', changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/comparisons`, lastmod: '2026-12-03', changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/reviews`, lastmod: '2026-12-03', changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/guides`, lastmod: '2026-12-03', changefreq: 'weekly', priority: '0.9' },
    ...publishedCategories.map((cat) => ({
      loc: `${SITE_URL}/category/${cat.id}`,
      lastmod: '2026-12-03',
      changefreq: 'weekly',
      priority: '0.8'
    })),
    ...blogPosts.map((post, idx) => ({
      loc: `${SITE_URL}/blog/${post.slug}`,
      lastmod: post.isoUpdatedAt || post.isoPublishedAt || '2026-12-03',
      changefreq: idx < 3 ? 'weekly' : 'monthly',
      priority: idx < 3 ? '0.9' : '0.8'
    })),
    { loc: `${SITE_URL}/about`, lastmod: '2026-12-03', changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_URL}/editorial-policy`, lastmod: '2026-12-03', changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_URL}/affiliate-disclosure`, lastmod: '2026-12-03', changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_URL}/contact`, lastmod: '2026-12-03', changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_URL}/privacy-policy`, lastmod: '2026-10-09', changefreq: 'monthly', priority: '0.5' },
    { loc: `${SITE_URL}/terms-conditions`, lastmod: '2026-10-09', changefreq: 'monthly', priority: '0.5' },
    { loc: `${SITE_URL}/refund-policy`, lastmod: '2026-10-09', changefreq: 'monthly', priority: '0.5' }
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), xml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
  return urls.length;
}

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const generatedPages = generateRoutes(templateHtml);
const sitemapCount = generateSitemap();

console.log(
  `SEO Prerender Complete: ${generatedPages} static HTML route files written to dist/ & ${sitemapCount} canonical URLs written to sitemap.xml.`
);

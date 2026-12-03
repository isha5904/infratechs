import { useEffect } from 'react';
import {
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  normalizeCanonicalUrl,
  buildGraphDocument
} from '../utils/seoSchemas';

function setMetaTag(attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(rel, attrs, href) {
  if (typeof document === 'undefined') return;
  const selector = Object.entries(attrs)
    .map(([k, v]) => `[${k}="${v}"]`)
    .join('');
  let el = document.head.querySelector(`link[rel="${rel}"]${selector}`);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function SEOHead({
  title,
  description,
  path = '/',
  type = 'website',
  image = DEFAULT_OG_IMAGE,
  noindex = false,
  publishedTime,
  modifiedTime,
  section,
  author = 'Isha Patharia',
  schemas = []
}) {
  useEffect(() => {
    const canonicalUrl = normalizeCanonicalUrl(path);
    const fullTitle = title || `${SITE_NAME} | Practical Technology Reviews, Software Comparisons & Digital Tools`;
    const metaDesc = description || '';
    const robotsValue = noindex
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    document.title = fullTitle;

    setMetaTag('name', 'description', metaDesc);
    setMetaTag('name', 'robots', robotsValue);
    setMetaTag('name', 'author', author);

    // Canonical & International Hreflang Tags
    if (!noindex) {
      setLinkTag('canonical', {}, canonicalUrl);
      setLinkTag('alternate', { hreflang: 'en' }, canonicalUrl);
      setLinkTag('alternate', { hreflang: 'x-default' }, canonicalUrl);
    } else {
      setLinkTag('canonical', {}, null);
      setLinkTag('alternate', { hreflang: 'en' }, null);
      setLinkTag('alternate', { hreflang: 'x-default' }, null);
    }

    // Open Graph Metadata
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:locale', 'en_US');
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', metaDesc);
    setMetaTag('property', 'og:image', image || DEFAULT_OG_IMAGE);
    setMetaTag('property', 'og:image:alt', fullTitle);

    if (type === 'article') {
      setMetaTag('property', 'article:published_time', publishedTime || null);
      setMetaTag('property', 'article:modified_time', modifiedTime || publishedTime || null);
      setMetaTag('property', 'article:section', section || null);
      setMetaTag('property', 'article:author', author || null);
    } else {
      setMetaTag('property', 'article:published_time', null);
      setMetaTag('property', 'article:modified_time', null);
      setMetaTag('property', 'article:section', null);
      setMetaTag('property', 'article:author', null);
    }

    // Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', metaDesc);
    setMetaTag('name', 'twitter:image', image || DEFAULT_OG_IMAGE);

    // JSON-LD Structured Data
    const scriptId = 'infratechs-jsonld';
    let jsonLdScript = document.getElementById(scriptId);
    if (schemas && schemas.length > 0 && !noindex) {
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = scriptId;
        jsonLdScript.type = 'application/ld+json';
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = JSON.stringify(buildGraphDocument(schemas));
    } else if (jsonLdScript && noindex) {
      jsonLdScript.textContent = '{}';
    }
  }, [title, description, path, type, image, noindex, publishedTime, modifiedTime, section, author, schemas]);

  return null;
}

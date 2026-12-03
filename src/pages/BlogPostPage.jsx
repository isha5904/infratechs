import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  Award,
  List,
  CheckCircle2,
  Link as LinkIcon,
  HelpCircle
} from 'lucide-react';
import { blogPosts } from '../data/blogData';
import { founderData } from '../data/founderData';
import AffiliateNoticeBox from '../components/AffiliateNoticeBox';
import SEOHead from '../components/SEOHead';
import NotFoundPage from './NotFoundPage';
import {
  buildOrganizationSchema,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema
} from '../utils/seoSchemas';

export default function BlogPostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <NotFoundPage
        title="Article Not Found | Infratechs"
        heading="Article Not Found"
        message="This guide or software review does not exist or may have moved. Browse our latest guides below."
      />
    );
  }

  const relatedArticles = blogPosts
    .filter(
      (p) =>
        p.slug !== post.slug &&
        (p.category === post.category ||
          (post.relatedSlugs && post.relatedSlugs.includes(p.slug)))
    )
    .slice(0, 3);

  const handleProseClick = (e) => {
    const anchor = e.target.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (href && href.startsWith('/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  const schemas = [
    buildOrganizationSchema(),
    buildArticleSchema(post),
    buildBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Guides & Reviews', url: '/guides' },
      { name: post.categoryLabel, url: `/category/${post.category}` },
      { name: post.title, url: `/blog/${post.slug}` }
    ]),
    post.faqs && post.faqs.length > 0 ? buildFaqSchema(post.faqs) : null
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <SEOHead
        title={`${post.title} | Infratechs`}
        description={post.metaDescription || post.excerpt}
        path={`/blog/${post.slug}`}
        type="article"
        image={post.coverImage}
        publishedTime={post.isoPublishedAt}
        modifiedTime={post.isoUpdatedAt || post.isoPublishedAt}
        section={post.categoryLabel}
        author={post.author?.name}
        schemas={schemas}
      />

      <div className="max-w-4xl mx-auto space-y-10">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/" className="hover:text-sky-600 dark:hover:text-sky-400">
              Home
            </Link>
            <span>/</span>
            <Link to="/guides" className="hover:text-sky-600 dark:hover:text-sky-400">
              Guides &amp; Reviews
            </Link>
            <span>/</span>
            <Link
              to={`/category/${post.category}`}
              className="hover:text-sky-600 dark:hover:text-sky-400"
            >
              {post.categoryLabel}
            </Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-slate-200 truncate max-w-[200px] sm:max-w-xs">
              {post.title}
            </span>
          </div>
          <Link
            to="/guides"
            className="hidden sm:inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold hover:underline shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Guides
          </Link>
        </nav>

        {/* Post Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/category/${post.category}`}
              className="px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-xs font-bold hover:underline"
            >
              {post.categoryLabel}
            </Link>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />{' '}
              {post.articleType === 'review' ? 'Independent Software Review' : 'Independent Technical Guide'}
            </span>
          </div>

          {/* 1. Primary H1 Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {post.title}
          </h1>

          {/* 2. Subtitle / Problem Introduction */}
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {post.subtitle}
          </p>

          {/* Author & Verified Published Info */}
          <div className="pt-4 border-t border-b border-slate-200 dark:border-slate-800 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={post.author.avatar}
                alt={`${post.author.name} — ${post.author.role}`}
                width={40}
                height={40}
                decoding="async"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-sky-500"
              />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Link to="/about" className="hover:text-sky-600 dark:hover:text-sky-400">
                    {post.author.name}
                  </Link>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium">
                    Verified Editor
                  </span>
                </div>
                <div className="text-xs text-sky-600 dark:text-sky-400">{post.author.role}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1" title="Original Publication Date">
                <Calendar className="w-3.5 h-3.5" />
                <span>Published: {post.publishedAt}</span>
              </div>
              <div className="flex items-center gap-1" title="Last Updated Date">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span>Updated: {post.lastUpdated || post.publishedAt}</span>
              </div>
              <div className="flex items-center gap-1">
                <span>&bull;</span>
                <span>{post.readTime}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Featured Cover Image (LCP Priority) */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <img
            src={post.coverImage}
            alt={`${post.title} — Technical Illustration`}
            width={1200}
            height={630}
            fetchPriority="high"
            decoding="async"
            className="w-full max-h-[460px] object-cover"
          />
        </div>

        {/* Mandatory In-Content Disclosure */}
        <AffiliateNoticeBox />

        {/* Key Takeaways Box */}
        {post.keyTakeaways && post.keyTakeaways.length > 0 && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <Award className="w-4 h-4 text-sky-500" />
              <span>Key Takeaways &amp; Executive Summary</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {post.keyTakeaways.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Table of Contents */}
        {post.tableOfContents && post.tableOfContents.length > 0 && (
          <nav
            aria-label="Table of Contents"
            className="p-6 rounded-3xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <List className="w-4 h-4 text-sky-500" />
              <span>Table of Contents</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {post.tableOfContents.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors flex items-center gap-1.5 py-0.5"
                  >
                    <span className="text-sky-500 font-bold">&rsaquo;</span>
                    <span>{item.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Article Body Content */}
        <article
          onClick={handleProseClick}
          className="editorial-prose max-w-none"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />

        {/* Optional Clean Buy / Direct Action Section */}
        {post.buySection && (
          <div className="my-10 p-8 rounded-3xl bg-gradient-to-br from-white to-sky-50/50 dark:from-slate-900 dark:to-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Direct Vendor Recommendation
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {post.buySection.title}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {post.buySection.price}
                </span>
                {post.buySection.originalPrice && (
                  <span className="ml-2 text-xs text-slate-400 line-through">
                    {post.buySection.originalPrice}
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {post.buySection.desc}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <a
                href={post.buySection.buyUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-md shadow-sky-600/20 hover:shadow-lg transition-all"
              >
                <span>{post.buySection.buttonText || 'Visit Official Website'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {post.buySection.guarantee}
              </span>
            </div>

            <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              {post.buySection.affiliateNotice}
            </div>
          </div>
        )}

        {/* Frequently Asked Questions Section (Matching FAQPage Schema) */}
        {post.faqs && post.faqs.length > 0 && (
          <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              <HelpCircle className="w-5 h-5 text-sky-500" />
              <h2>Frequently Asked Questions</h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {post.faqs.map((faq, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Sources & Official Reference Links */}
        {post.sources && post.sources.length > 0 && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <LinkIcon className="w-4 h-4 text-sky-500" />
              <span>Official Standards &amp; Documentation Sources</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {post.sources.map((s, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="text-slate-400">&bull;</span>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-sky-600 dark:hover:text-sky-400 hover:underline flex items-center gap-1"
                  >
                    <span>{s.title}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Author Information Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            width={64}
            height={64}
            loading="lazy"
            decoding="async"
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-sky-500 shrink-0"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                <Link to="/about" className="hover:text-sky-600 dark:hover:text-sky-400">
                  {post.author.name}
                </Link>
              </h3>
              <span className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold bg-sky-50 dark:bg-sky-950 px-2.5 py-0.5 rounded-full">
                {post.author.role}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              {founderData.bio}
            </p>
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Related Guides &amp; Reviews
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/blog/${rel.slug}`}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-500/50 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">
                      {rel.categoryLabel}
                    </span>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors line-clamp-2">
                      {rel.title}
                    </h3>
                  </div>
                  <div className="text-[10px] text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800 mt-3 flex items-center justify-between">
                    <span>{rel.readTime}</span>
                    <span className="text-sky-600 font-semibold">Read &rarr;</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

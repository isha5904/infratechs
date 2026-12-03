import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck } from 'lucide-react';
import { comparisonsData } from '../data/comparisonData';
import ComparisonTable from '../components/ComparisonTable';
import AffiliateNoticeBox from '../components/AffiliateNoticeBox';
import SEOHead from '../components/SEOHead';
import {
  STATIC_PAGE_SEO,
  buildOrganizationSchema,
  buildCollectionPageSchema,
  buildBreadcrumbSchema
} from '../utils/seoSchemas';

export default function ComparisonsPage() {
  const [activeTab, setActiveTab] = useState('all');

  const filteredComparisons =
    activeTab === 'all'
      ? comparisonsData
      : comparisonsData.filter((c) => c.category === activeTab);

  const tabs = [
    { id: 'all', label: 'All Comparisons' },
    { id: 'data-recovery', label: 'Data Recovery' },
    { id: 'backup', label: 'Backup & Data Protection' },
    { id: 'pdf', label: 'PDF & Document Tools' },
    { id: 'security', label: 'Security & Passwords' },
    { id: 'productivity', label: 'Productivity Suites' }
  ];

  const seo = STATIC_PAGE_SEO.comparisons;
  const schemas = [
    buildOrganizationSchema(),
    buildCollectionPageSchema({
      url: seo.path,
      title: seo.title,
      description: seo.description,
      items: comparisonsData.map((c) => ({ name: c.title, url: `/comparisons#${c.id}` }))
    }),
    buildBreadcrumbSchema(seo.breadcrumb)
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <SEOHead
        title={seo.title}
        description={seo.description}
        path={seo.path}
        schemas={schemas}
      />

      <div className="max-w-7xl mx-auto space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-sky-600 dark:hover:text-sky-400">Home</Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-200">Product Comparisons</span>
        </nav>

        {/* Header */}
        <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-xs font-bold">
            <Scale className="w-3.5 h-3.5" /> Side-by-Side Spec Breakdowns
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Software Head-to-Head Comparisons
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Side-by-side technical evaluations comparing data recovery rates, backup imaging speed, PDF text fidelity, password vaults, office suites, supported operating systems, and verified pricing.
          </p>
        </header>

        {/* Global Disclosure */}
        <AffiliateNoticeBox />

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Comparison Sections */}
        <div className="space-y-16">
          {filteredComparisons.map((comp) => (
            <section
              key={comp.id}
              id={comp.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8 scroll-mt-24"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/category/${comp.category}`}
                    className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    Category: {comp.category.replace('-', ' ')}
                  </Link>
                  <span className="text-xs text-slate-400 font-medium">
                    Verified: {comp.lastUpdated}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {comp.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                  {comp.subtitle}
                </p>
              </div>

              {/* Render Comparison Table Matrix */}
              <ComparisonTable
                tools={comp.products.map((p) => ({
                  id: p.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
                  name: p.name,
                  badge: p.badge,
                  primaryPurpose: p.bestSuitedFor,
                  supportedOS: p.supportedOS,
                  keyFeatures: Object.entries(p)
                    .filter(
                      ([k]) =>
                        ![
                          'name',
                          'badge',
                          'supportedOS',
                          'pricingModel',
                          'bestSuitedFor',
                          'keyLimitation',
                          'actionLabel',
                          'actionUrl',
                          'testedScore'
                        ].includes(k)
                    )
                    .map(([k, v]) => `${k.replace(/([A-Z])/g, ' $1')}: ${v}`),
                  pricing: p.pricingModel,
                  pricingVerifiedDate: comp.lastUpdated,
                  limitations: [p.keyLimitation],
                  bestSuitedFor: p.bestSuitedFor,
                  officialUrl: p.actionUrl,
                  affiliateUrl: p.actionUrl,
                  buttonLabel: p.actionLabel
                }))}
                title={comp.title}
                showDisclosure={false}
              />

              {/* Editorial Verdict Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Infratechs Editorial Verdict &amp; Summary</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {comp.editorialSummary}
                </p>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

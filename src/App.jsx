import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import CookiePopup from './components/CookiePopup';
import { useCookies } from './context/CookieContext';
import {
  initAnalyticsIfConsented,
  trackPageView,
  trackOutboundClick
} from './utils/analytics';
import HomePage from './pages/HomePage';
import SoftwareDirectoryPage from './pages/SoftwareDirectoryPage';
import ReviewsPage from './pages/ReviewsPage';
import ComparisonsPage from './pages/ComparisonsPage';
import GuidesPage from './pages/GuidesPage';
import CategoryPage from './pages/CategoryPage';
import BlogPostPage from './pages/BlogPostPage';
import AboutPage from './pages/AboutPage';
import EditorialPolicyPage from './pages/EditorialPolicyPage';
import AffiliateDisclosurePage from './pages/AffiliateDisclosurePage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsConditionsPage from './pages/TermsConditionsPage';
import RefundPolicyPage from './pages/RefundPolicyPage';
import DevelopmentServicesPage from './pages/DevelopmentServicesPage';
import NotFoundPage from './pages/NotFoundPage';

function ScrollAndAnalyticsTracker() {
  const { pathname, hash } = useLocation();
  const { preferences } = useCookies();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    if (preferences.analytics) {
      initAnalyticsIfConsented(true);
      const timer = setTimeout(() => {
        trackPageView(pathname, document.title, true);
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [pathname, preferences.analytics]);

  useEffect(() => {
    if (!preferences.analytics) return;
    const handleClick = (e) => {
      const link = e.target.closest('a[href^="http"]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (href.startsWith('https://infratechs.online')) return;
      const rel = (link.getAttribute('rel') || '').toLowerCase();
      trackOutboundClick({
        url: href,
        linkText: link.textContent?.trim() || '',
        isSponsored: rel.includes('sponsored'),
        analyticsAllowed: preferences.analytics
      });
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [preferences.analytics]);

  return null;
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      <ScrollAndAnalyticsTracker />
      <Header />

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/software" element={<SoftwareDirectoryPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/comparisons" element={<ComparisonsPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/blog" element={<Navigate to="/guides" replace />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/category/:categoryId" element={<CategoryPage />} />

          <Route path="/about" element={<AboutPage />} />
          <Route path="/editorial-policy" element={<EditorialPolicyPage />} />
          <Route path="/affiliate-disclosure" element={<AffiliateDisclosurePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-conditions" element={<TermsConditionsPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />

          {/* Preserved legacy developer services route */}
          <Route path="/services" element={<DevelopmentServicesPage />} />

          {/* Clean 404 Catch-All prevents Soft 404 indexation */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
      <CookiePopup />
    </div>
  );
}

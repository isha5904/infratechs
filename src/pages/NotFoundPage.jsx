import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home, BookOpen, Laptop, Scale } from 'lucide-react';
import SEOHead from '../components/SEOHead';

export default function NotFoundPage({
  title = 'Page Not Found | Infratechs',
  heading = 'Page Not Found (404)',
  message = 'The article, category, or software page you requested could not be found or may have moved.'
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-16">
      <SEOHead
        title={title}
        description={message}
        path="/404"
        noindex={true}
      />
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto">
          <FileQuestion className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {message}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-semibold">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white transition-colors"
          >
            <Home className="w-4 h-4" /> Home
          </Link>
          <Link
            to="/guides"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <BookOpen className="w-4 h-4" /> All Guides
          </Link>
          <Link
            to="/software"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <Laptop className="w-4 h-4" /> Software Catalog
          </Link>
          <Link
            to="/comparisons"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <Scale className="w-4 h-4" /> Comparisons
          </Link>
        </div>
      </div>
    </div>
  );
}

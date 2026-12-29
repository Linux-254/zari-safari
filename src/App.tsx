import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { PlanningDialog } from './components/PlanningDialog';
import { SiteHeader } from './components/SiteHeader';
import { SiteProvider } from './context/SiteContext';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const DestinationDetailPage = lazy(() =>
  import('./pages/DestinationDetailPage').then((m) => ({
    default: m.DestinationDetailPage,
  }))
);
const DestinationsPage = lazy(() =>
  import('./pages/DestinationsPage').then((m) => ({
    default: m.DestinationsPage,
  }))
);
const JourneyDetailPage = lazy(() =>
  import('./pages/JourneyDetailPage').then((m) => ({
    default: m.JourneyDetailPage,
  }))
);
const JourneysPage = lazy(() =>
  import('./pages/JourneysPage').then((m) => ({ default: m.JourneysPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const QuotePage = lazy(() =>
  import('./pages/QuotePage').then((m) => ({ default: m.QuotePage }))
);
const ScrapbookPage = lazy(() =>
  import('./pages/ScrapbookPage').then((m) => ({ default: m.ScrapbookPage }))
);
const StoriesPage = lazy(() =>
  import('./pages/StoriesPage').then((m) => ({ default: m.StoriesPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page-enter">
      <Suspense fallback={<div className="min-h-[65vh] bg-[#0B140E]" />}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tours" element={<JourneysPage />} />
          <Route path="/tours.html" element={<Navigate to="/tours" replace />} />
          <Route path="/tours/:slug" element={<JourneyDetailPage />} />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
          <Route
            path="/destinations.html"
            element={<Navigate to="/destinations" replace />}
          />
          <Route path="/scrapbook" element={<ScrapbookPage />} />
          <Route path="/memories" element={<Navigate to="/scrapbook" replace />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/about.html" element={<Navigate to="/about" replace />} />
          <Route path="/quote" element={<QuotePage />} />
          <Route path="/get-quote" element={<Navigate to="/quote" replace />} />
          <Route path="/contact" element={<Navigate to="/quote" replace />} />
          <Route path="/quote.html" element={<Navigate to="/quote" replace />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <SiteProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <ScrollManager />
          <div className="min-h-screen flex flex-col bg-[#0B140E]">
            <SiteHeader />
            <main id="main-content" className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
          </div>
          <PlanningDialog />
        </SiteProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

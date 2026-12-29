import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { VisualPlate } from '../components/VisualPlate';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta(
    'Page not found — Zane Malik Safaris',
    'The requested page could not be found. Return to Zane Malik Safaris to explore routes and destinations.'
  );

  return (
    <div className="relative pt-28 pb-24 bg-[#0B140E] text-[#FFFCF5] min-h-[75vh] flex items-center px-5 sm:px-8 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <VisualPlate
          imageKey="serengeti"
          className="w-full h-full"
          imgClassName="scale-125 blur-3xl opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B140E]/85 via-[#0E1B13]/75 to-[#0B140E]/95" />
      </div>

      <div className="relative z-10 max-w-xl mx-auto space-y-6">
        <p className="font-mono text-xs tracking-wider text-[#C9A35A]">404</p>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight">
          This track runs out before the horizon.
        </h1>
        <p className="text-base text-[#F4EFE5]/78 leading-relaxed">
          The page you asked for does not exist or may have moved. Head back to
          the field guide to pick a route.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return home
          </Link>
          <Link
            to="/tours"
            className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full bg-white/[0.1] backdrop-blur-xl text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.2] transition-colors"
          >
            Explore journeys
          </Link>
          <Link
            to="/quote"
            className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full bg-white/[0.1] backdrop-blur-xl text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.2] transition-colors"
          >
            Get a quote
          </Link>
        </div>
      </div>
    </div>
  );
}

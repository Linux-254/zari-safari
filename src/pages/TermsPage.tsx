import { Breadcrumbs } from '../components/Breadcrumbs';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function TermsPage() {
  const { settings } = useSite();
  useDocumentMeta(
    'Terms & Conditions — Zane Malik Safaris',
    'Planning terms and booking notice for Zane Malik Safaris routes and inquiries.'
  );

  return (
    <div className="pt-28 lg:pt-32 pb-20 bg-[#F4EFE5] text-[#122117] min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
        <Breadcrumbs
          tone="light"
          items={[{ label: 'Home', to: '/' }, { label: 'Terms & Conditions' }]}
        />
        <h1 className="font-display text-4xl sm:text-5xl">
          Terms &amp; Conditions
        </h1>
        <div className="space-y-5 text-base leading-relaxed text-[#1B2E1F]/85">
          <p>
            Submitting a form on {settings.brandName} begins a travel planning
            conversation. It does not confirm a reservation, hold park permits,
            or process payment.
          </p>
          <p>
            Published starting prices (such as Ksh 187,750 for the Maasai Mara
            Big Five Safari and Ksh 2,000 for the Mombasa Sunset Dhow Cruise) are
            indicative reference rates and remain subject to seasonal availability,
            conservation fees, and confirmed itineraries sent directly in writing.
          </p>
          <p>
            Routes marked “Custom quote” are priced individually after
            confirming travel dates, accommodation preferences, and group size.
          </p>
          <p>
            For questions about any itinerary, cancellation terms, or park entry
            requirements, contact us directly via WhatsApp at{' '}
            <span className="font-mono tabular-nums">
              {settings.whatsappNumber}
            </span>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

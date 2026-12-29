import { Breadcrumbs } from '../components/Breadcrumbs';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../lib/useDocumentMeta';

export function PrivacyPage() {
  const { settings } = useSite();
  useDocumentMeta(
    'Privacy Policy — Zane Malik Safaris',
    'How Zane Malik Safaris handles planning inquiry information submitted through the website.'
  );

  return (
    <div className="pt-28 lg:pt-32 pb-20 bg-[#F4EFE5] text-[#122117] min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
        <Breadcrumbs
          tone="light"
          items={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]}
        />
        <h1 className="font-display text-4xl sm:text-5xl">Privacy Policy</h1>
        <div className="space-y-5 text-base leading-relaxed text-[#1B2E1F]/85">
          <p>
            When you submit a route inquiry through {settings.brandName}, we
            collect only the details you choose to share: your name, optional
            email or phone number, journey interest, approximate travel timing,
            group size, and planning notes.
          </p>
          <p>
            These details are stored securely so our Mombasa team can reply to
            your planning request. Traveler inquiries are never published,
            sold, or visible to other visitors.
          </p>
          <p>
            If you choose to continue via WhatsApp, your conversation is also
            governed by WhatsApp’s privacy practices.
          </p>
          <p>
            To request removal or correction of an inquiry you submitted, contact
            us on WhatsApp at{' '}
            <span className="font-mono tabular-nums">
              {settings.whatsappNumber}
            </span>{' '}
            {settings.email ? `or by email at ${settings.email}` : ''}.
          </p>
        </div>
      </div>
    </div>
  );
}

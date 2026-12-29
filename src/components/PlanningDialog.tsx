import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { submitInquiry } from '../lib/cmsService';
import { buildWhatsappUrl } from '../lib/whatsapp';

export function PlanningDialog() {
  const {
    planningDialogOpen,
    planningInterest,
    closePlanningDialog,
    tours,
    settings,
  } = useSite();

  const [name, setName] = useState('');
  const [interest, setInterest] = useState('');
  const [timing, setTiming] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (planningDialogOpen) {
      setInterest(planningInterest || tours[0]?.name || 'Tailor-made East Africa route');
      setSubmittedUrl(null);
      setError('');
    }
  }, [planningDialogOpen, planningInterest, tours]);

  useEffect(() => {
    if (!planningDialogOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePlanningDialog();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [planningDialogOpen, closePlanningDialog]);

  if (!planningDialogOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your name so we can greet you properly.');
      return;
    }
    if (timing.trim().length < 2) {
      setError('Share an approximate month or travel window.');
      return;
    }

    const whatsappUrl = buildWhatsappUrl({
      name,
      interest,
      timing,
      whatsappNumber: settings.whatsappNumber,
    });

    setSubmitting(true);
    try {
      await submitInquiry({
        name: name.trim(),
        interest: interest.trim(),
        timing: timing.trim(),
        source: 'dialog',
      });
    } catch {
      // Even if offline or Firestore fails transiently, still surface the WhatsApp link clearly
    } finally {
      setSubmitting(false);
      setSubmittedUrl(whatsappUrl);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planning-dialog-title"
    >
      <div
        className="absolute inset-0 bg-[#070E09]/80 backdrop-blur-md"
        onClick={closePlanningDialog}
      />

      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-[#0E1B13]/92 backdrop-blur-2xl text-[#FFFCF5] p-6 sm:p-8 shadow-[0_32px_90px_rgba(0,0,0,0.7)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-5">
          <div>
            <p className="font-mono text-xs tracking-wider text-[#C9A35A] mb-1">
              Start a conversation
            </p>
            <h2
              id="planning-dialog-title"
              className="font-display text-2xl sm:text-3xl text-[#FFFCF5]"
            >
              Plan via WhatsApp
            </h2>
          </div>
          <button
            type="button"
            onClick={closePlanningDialog}
            aria-label="Close planning dialog"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center bg-white/[0.08] text-[#FFFCF5] hover:bg-white/[0.18] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedUrl ? (
          <div className="pt-2 space-y-5">
            <div className="flex items-start gap-3 text-[#F4EFE5]">
              <CheckCircle2 className="w-6 h-6 shrink-0 text-[#C9A35A] mt-0.5" />
              <div className="space-y-2">
                <h3 className="font-display text-xl text-[#FFFCF5]">
                  Your message is ready to send.
                </h3>
                <p className="text-sm leading-relaxed text-[#F4EFE5]/78">
                  We have saved your note for our Mombasa desk. Open WhatsApp
                  below to send the prefilled message straight to{' '}
                  <span className="font-mono tabular-nums text-[#FFFCF5]">
                    {settings.whatsappNumber}
                  </span>
                  . No booking or payment has been made.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors flex-1"
              >
                Open WhatsApp message
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={closePlanningDialog}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-white/[0.08] text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.16] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-1 space-y-4">
            <p className="text-sm text-[#F4EFE5]/78 leading-relaxed">
              No booking is made in this form. Share a few basics and we will
              prepare a readable WhatsApp message to begin planning directly.
            </p>

            {error ? (
              <p
                role="alert"
                className="text-sm rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-4 py-3"
              >
                {error}
              </p>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="dialog-name"
                className="block text-xs font-medium text-[#F4EFE5]/85"
              >
                Your name
              </label>
              <input
                id="dialog-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amina Otieno"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-sm focus:outline-none focus:bg-white/[0.12]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="dialog-interest"
                className="block text-xs font-medium text-[#F4EFE5]/85"
              >
                Route or journey interest
              </label>
              <input
                id="dialog-interest"
                type="text"
                list="dialog-interest-list"
                required
                maxLength={140}
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                placeholder="Maasai Mara Big Five Safari"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-sm focus:outline-none focus:bg-white/[0.12]"
              />
              <datalist id="dialog-interest-list">
                {tours.map((t) => (
                  <option key={t.id} value={t.name} />
                ))}
                <option value="Kenya safari + Diani or Watamu coast" />
                <option value="Custom East Africa itinerary" />
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="dialog-timing"
                className="block text-xs font-medium text-[#F4EFE5]/85"
              >
                Approximate timing
              </label>
              <input
                id="dialog-timing"
                type="text"
                required
                maxLength={100}
                value={timing}
                onChange={(e) => setTiming(e.target.value)}
                placeholder="e.g. August 2027, or flexible"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-sm focus:outline-none focus:bg-white/[0.12]"
              />
            </div>

            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors disabled:opacity-60 flex-1 cursor-pointer"
              >
                {submitting ? 'Preparing message...' : 'Prepare WhatsApp message'}
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={closePlanningDialog}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-white/[0.08] text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.16] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

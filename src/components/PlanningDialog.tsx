import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { submitInquiry } from '../lib/cmsService';
import { BUDGET_RANGE_OPTIONS, TRIP_TYPE_OPTIONS } from '../lib/planningOptions';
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
  const [phone, setPhone] = useState('');
  const [tripType, setTripType] = useState('Wildlife Safari');
  const [interest, setInterest] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [travelersCount, setTravelersCount] = useState(2);
  const [budgetRange, setBudgetRange] = useState('');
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
    const timingValue = preferredDate || timing.trim() || 'Flexible dates';
    const count = Math.max(1, Math.min(50, Number(travelersCount) || 1));
    const groupSizeText = `${count} ${count === 1 ? 'traveler' : 'travelers'}`;

    const whatsappUrl = buildWhatsappUrl({
      name: name.trim(),
      phone: phone.trim() || undefined,
      tripType,
      interest: interest.trim(),
      preferredDate: preferredDate || undefined,
      timing: timingValue,
      groupSize: groupSizeText,
      budgetRange: budgetRange || undefined,
      whatsappNumber: settings.whatsappNumber,
    });

    setSubmitting(true);
    try {
      await submitInquiry({
        name: name.trim(),
        contact: phone.trim() || undefined,
        phone: phone.trim() || undefined,
        tripType,
        interest: interest.trim(),
        preferredDate: preferredDate || undefined,
        timing: timingValue,
        groupSize: groupSizeText,
        travelersCount: count,
        budgetRange: budgetRange || undefined,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="planning-dialog-title"
    >
      <div
        className="absolute inset-0 bg-[#070E09]/80 backdrop-blur-md"
        onClick={closePlanningDialog}
      />

      <div className="relative z-10 w-full max-w-3xl rounded-2xl sm:rounded-3xl bg-[#0E1B13]/95 backdrop-blur-2xl text-[#FFFCF5] p-2.5 sm:p-6 shadow-[0_32px_90px_rgba(0,0,0,0.72)] max-h-[94dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 pb-1.5 sm:pb-3 border-b border-white/10">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
            <h2
              id="planning-dialog-title"
              className="font-display text-base sm:text-2xl text-[#FFFCF5] leading-tight"
            >
              Plan via WhatsApp
            </h2>
            <p className="font-journal text-[11px] sm:text-base text-[#E5BE73] leading-tight">
              Quick trip brief · no payment here
            </p>
          </div>
          <button
            type="button"
            onClick={closePlanningDialog}
            aria-label="Close planning dialog"
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center bg-white/[0.08] text-[#FFFCF5] hover:bg-white/[0.18] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {submittedUrl ? (
          <div className="pt-2.5 sm:pt-4 space-y-2.5 sm:space-y-4">
            <div className="flex items-start gap-2.5 sm:gap-3 text-[#F4EFE5]">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-[#C9A35A] mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display text-base sm:text-xl text-[#FFFCF5]">
                  Your message is ready to send.
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE5]/78">
                  We saved your note for our Mombasa desk. Open WhatsApp below
                  to send the prefilled message straight to{' '}
                  <span className="font-mono tabular-nums text-[#FFFCF5]">
                    {settings.whatsappNumber}
                  </span>
                  . No booking or payment has been made.
                </p>
              </div>
            </div>

            <div className="flex flex-row gap-2 sm:gap-3 pt-1">
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[38px] sm:min-h-[44px] px-4 sm:px-6 py-2 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors flex-1 whitespace-nowrap"
              >
                Open WhatsApp
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={closePlanningDialog}
                className="min-h-[38px] sm:min-h-[44px] px-4 sm:px-6 py-2 rounded-full bg-white/[0.08] text-[#FFFCF5] text-xs sm:text-sm font-medium hover:bg-white/[0.16] transition-colors cursor-pointer shrink-0"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-2 sm:pt-3.5 space-y-2 sm:space-y-3">
            {error ? (
              <p
                role="alert"
                className="text-xs rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-3 py-1.5 sm:py-2"
              >
                {error}
              </p>
            ) : null}

            {/* Unified 12-column grid: 4 compact rows on mobile, 3 balanced rows on sm+ */}
            <div className="grid grid-cols-12 gap-x-1.5 gap-y-1.5 sm:gap-3">
              <div className="col-span-8 sm:col-span-5 sm:order-1 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-name"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight"
                >
                  Your name *
                </label>
                <input
                  id="dialog-name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Amina Otieno"
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                />
              </div>

              <div className="col-span-4 sm:col-span-2 sm:order-3 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-travelers"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight"
                >
                  Travelers *
                </label>
                <input
                  id="dialog-travelers"
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={travelersCount}
                  onChange={(e) =>
                    setTravelersCount(
                      Math.max(1, Math.min(50, Number(e.target.value) || 1))
                    )
                  }
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] font-price text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                />
              </div>

              <div className="col-span-6 sm:col-span-5 sm:order-2 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-phone"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight"
                >
                  Phone / WhatsApp
                </label>
                <input
                  id="dialog-phone"
                  type="tel"
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 700 000 000"
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                />
              </div>

              <div className="col-span-6 sm:col-span-4 sm:order-4 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-trip-type"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight"
                >
                  Experience type
                </label>
                <select
                  id="dialog-trip-type"
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] cursor-pointer"
                >
                  {TRIP_TYPE_OPTIONS.filter((o) => o.value !== 'All').map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-[#0E1B13] text-[#FFFCF5]"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-7 sm:col-span-8 sm:order-5 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-interest"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight truncate"
                >
                  Tour or route of interest *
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
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                />
                <datalist id="dialog-interest-list">
                  {tours.map((t) => (
                    <option key={t.id} value={t.name} />
                  ))}
                  <option value="Kenya safari + Diani or Watamu coast" />
                  <option value="Custom East Africa itinerary" />
                </datalist>
              </div>

              <div className="col-span-6 sm:col-span-4 order-7 sm:order-6 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-date"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight"
                >
                  Preferred date
                </label>
                <input
                  id="dialog-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] [color-scheme:dark]"
                />
              </div>

              <div className="col-span-6 sm:col-span-4 order-8 sm:order-7 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-timing"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight"
                >
                  Or flexible month
                </label>
                <input
                  id="dialog-timing"
                  type="text"
                  maxLength={100}
                  value={timing}
                  onChange={(e) => setTiming(e.target.value)}
                  placeholder="e.g. August 2027"
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                />
              </div>

              <div className="col-span-5 sm:col-span-4 order-6 sm:order-8 space-y-0.5 sm:space-y-1">
                <label
                  htmlFor="dialog-budget"
                  className="block font-coast text-[10.5px] sm:text-[11px] font-medium text-[#F4EFE5]/88 leading-tight truncate"
                >
                  Budget
                </label>
                <select
                  id="dialog-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white/[0.08] text-[#FFFCF5] text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] cursor-pointer"
                >
                  <option value="" className="bg-[#0E1B13]">
                    Select...
                  </option>
                  {BUDGET_RANGE_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-[#0E1B13] text-[#FFFCF5]"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-1 sm:pt-2 flex flex-row gap-2 sm:gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[38px] sm:min-h-[44px] px-4 sm:px-6 py-2 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors disabled:opacity-60 flex-1 whitespace-nowrap cursor-pointer"
              >
                <span className="sm:hidden">
                  {submitting ? 'Preparing...' : 'Prepare WhatsApp'}
                </span>
                <span className="hidden sm:inline">
                  {submitting ? 'Preparing message...' : 'Prepare WhatsApp message'}
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={closePlanningDialog}
                className="min-h-[38px] sm:min-h-[44px] px-4 sm:px-6 py-2 rounded-full bg-white/[0.08] text-[#FFFCF5] text-xs sm:text-sm font-medium hover:bg-white/[0.16] transition-colors cursor-pointer shrink-0"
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

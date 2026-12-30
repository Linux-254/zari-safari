import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock, Compass, Users } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { submitInquiry } from '../lib/cmsService';
import { formatSafariPrice } from '../lib/currency';
import { BUDGET_RANGE_OPTIONS } from '../lib/planningOptions';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { buildWhatsappUrl } from '../lib/whatsapp';

export function JourneyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { tours, settings, currency, setCurrency } = useSite();
  const tour = tours.find((t) => t.slug === slug);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [timing, setTiming] = useState('');
  const [travelersCount, setTravelersCount] = useState(2);
  const [budgetRange, setBudgetRange] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [readyUrl, setReadyUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  useDocumentMeta(
    tour ? `${tour.name} — Zane Malik Safaris` : 'Journey — Zane Malik Safaris',
    tour ? tour.summary : 'Explore safari routes across Kenya and East Africa.'
  );

  if (!tour) {
    return (
      <div className="relative pt-28 pb-24 bg-[#0B140E] text-[#FFFCF5] min-h-[75vh] px-5 sm:px-8 overflow-hidden flex items-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey="mara-hero"
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-25"
          />
          <div className="absolute inset-0 bg-[#0B140E]/82" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <h1 className="font-display text-4xl">We could not find that journey.</h1>
          <p className="text-base text-[#F4EFE5]/78">
            It may have been updated or renamed. Browse all current routes below.
          </p>
          <Link
            to="/tours"
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All journeys
          </Link>
        </div>
      </div>
    );
  }

  const handlePlanSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please include your name.');
      return;
    }
    const count = Math.max(1, Math.min(50, Number(travelersCount) || 1));
    const groupSizeText = `${count} ${count === 1 ? 'traveler' : 'travelers'}`;
    const timingValue = preferredDate || timing.trim() || 'Flexible dates';

    const whatsappUrl = buildWhatsappUrl({
      name: name.trim(),
      phone: phone.trim() || undefined,
      tripType: tour.category,
      interest: tour.name,
      preferredDate: preferredDate || undefined,
      timing: timingValue,
      groupSize: groupSizeText,
      budgetRange: budgetRange || undefined,
      notes: notes.trim(),
      whatsappNumber: settings.whatsappNumber,
    });

    setSubmitting(true);
    try {
      await submitInquiry({
        name: name.trim(),
        contact: phone.trim() || undefined,
        phone: phone.trim() || undefined,
        tripType: tour.category,
        interest: tour.name,
        preferredDate: preferredDate || undefined,
        timing: timingValue,
        groupSize: groupSizeText,
        travelersCount: count,
        budgetRange: budgetRange || undefined,
        notes: notes.trim(),
        source: 'tour-detail',
      });
    } catch {
      // Allow WhatsApp continuation even if transient Firestore write error occurs
    } finally {
      setSubmitting(false);
      setReadyUrl(whatsappUrl);
    }
  };

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5]">
      {/* Hero expedition masthead */}
      <section className="relative bg-[#0B140E] text-[#FFFCF5] min-h-[48svh] sm:min-h-[60vh] flex items-end overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <VisualPlate
            imageKey={tour.imageKey}
            imageUrl={tour.coverImageUrl}
            title={tour.name}
            eager
            className="w-full h-full"
            imgClassName="animate-ken-burns-slow"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/94 via-[#0B140E]/48 to-[#0B140E]/36" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-14 md:py-20">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Journeys', to: '/tours' },
              { label: tour.name },
            ]}
          />
          <div className="max-w-3xl space-y-4">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-script text-lg sm:text-xl text-[#E5BE73] leading-none">
                {tour.offeringTag || tour.category}
              </span>
              <span aria-hidden="true" className="text-[#F4EFE5]/45">·</span>
              <span className="font-sans text-xs sm:text-sm font-medium text-[#FBF7EE]/86">
                {tour.location}
              </span>
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl leading-tight">
              {tour.name}
            </h1>
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-[#F4EFE5]/88 tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-sans font-medium">
                <Clock className="w-4 h-4 text-[#C9A35A]" aria-hidden="true" />
                {tour.duration}
              </span>
              <span className="inline-flex items-center gap-1.5 font-sans font-medium">
                <Users className="w-4 h-4 text-[#C9A35A]" aria-hidden="true" />
                {tour.groupSize}
              </span>
              {tour.difficulty ? (
                <span className="inline-flex items-center gap-1.5 font-sans font-medium text-[#F4EFE5]/80">
                  <Compass className="w-4 h-4 text-[#8DA58A]" aria-hidden="true" />
                  {tour.difficulty}
                </span>
              ) : null}
              <span className="font-price text-lg sm:text-2xl font-semibold text-[#E5BE73]">
                {formatSafariPrice(tour.price, currency, tour.priceUnit)}
              </span>
              {tour.price ? (
                <span className="inline-flex items-center rounded-lg bg-white/[0.08] p-0.5 text-[11px]">
                  {(['KES', 'USD'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                        currency === code
                          ? 'bg-[#FFFCF5] text-[#0B140E] font-semibold'
                          : 'text-[#F4EFE5]/75 hover:text-[#FFFCF5]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </span>
              ) : null}
            </div>
            {tour.pricingNote ? (
              <p className="text-xs font-mono text-[#F4EFE5]/72 pt-1">
                {tour.pricingNote}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Main editorial narrative + borderless glass booking sidebar over blurred backdrop */}
      <section className="relative -mt-6 rounded-t-[2rem] overflow-hidden bg-[#0E1912] py-14 md:py-20 shadow-[0_-24px_60px_rgba(0,0,0,0.48)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey={tour.imageKey}
            imageUrl={tour.coverImageUrl}
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-24 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1912]/84 via-[#122218]/78 to-[#0B140E]/96" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <h2 className="font-display text-3xl text-[#FFFCF5]">
                Field overview
              </h2>
              <p className="font-editorial text-base md:text-lg leading-[1.72] text-[#F4EFE5]/88">
                {tour.narrative}
              </p>
              {tour.bestSeason ? (
                <p className="pt-2 text-sm text-[#F4EFE5]/76">
                  <strong className="text-[#FFFCF5]">Typical timing:</strong>{' '}
                  {tour.bestSeason}
                </p>
              ) : null}
            </div>

            {tour.highlights && tour.highlights.length > 0 ? (
              <div className="glass-surface rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl text-[#FFFCF5]">
                  What shapes this route
                </h2>
                <ul className="space-y-3">
                  {tour.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm sm:text-base text-[#F4EFE5]/82 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs text-[#C9A35A] mt-1.5"
                      >
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {(tour.included && tour.included.length > 0) ||
            (tour.excluded && tour.excluded.length > 0) ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {tour.included && tour.included.length > 0 ? (
                  <div className="glass-surface rounded-2xl p-6 space-y-4">
                    <h2 className="font-display text-2xl text-[#FFFCF5]">
                      What&apos;s included
                    </h2>
                    <ul className="space-y-2.5">
                      {tour.included.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#F4EFE5]/82 leading-relaxed"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="w-4 h-4 text-[#C9A35A] shrink-0 mt-0.5"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {tour.excluded && tour.excluded.length > 0 ? (
                  <div className="glass-surface rounded-2xl p-6 space-y-4">
                    <h2 className="font-display text-2xl text-[#FFFCF5]">
                      Not included
                    </h2>
                    <ul className="space-y-2.5">
                      {tour.excluded.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#F4EFE5]/70 leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#C9A35A] mt-0.5 shrink-0"
                          >
                            ×
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {tour.itinerary && tour.itinerary.length > 0 ? (
              <div className="glass-surface rounded-2xl p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl text-[#FFFCF5]">
                  Suggested route pacing
                </h2>
                <ol className="space-y-3">
                  {tour.itinerary.map((stop, idx) => (
                    <li
                      key={idx}
                      className="py-2.5 flex items-baseline gap-4 border-b border-white/6 last:border-b-0"
                    >
                      <span className="font-mono text-xs text-[#C9A35A] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm sm:text-base text-[#F4EFE5]/84 leading-relaxed">
                        {stop}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            <div>
              <Link
                to="/tours"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#F4EFE5]/85 hover:text-[#C9A35A] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to all journeys
              </Link>
            </div>
          </div>

          {/* Sticky borderless smoked-glass planning card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 rounded-2xl sm:rounded-3xl glass-surface p-3.5 sm:p-8 space-y-2.5 sm:space-y-6">
            <div className="space-y-0.5 sm:space-y-1">
              <p className="font-mono text-[10.5px] sm:text-xs text-[#C9A35A]">Direct planning</p>
              <h2 className="font-display text-lg sm:text-3xl text-[#FFFCF5] leading-snug">
                Ask about {tour.name}
              </h2>
              <p className="text-[10.5px] sm:text-xs text-[#F4EFE5]/74 leading-snug sm:leading-relaxed pt-0.5">
                No payment or binding booking is made here. We check live dates
                and reply personally on WhatsApp.
              </p>
            </div>

            {readyUrl ? (
              <div className="space-y-2.5 sm:space-y-4">
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#C9A35A] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#F4EFE5]/84 leading-relaxed">
                    Thank you. Your inquiry has been logged for our Mombasa team.
                    Send the prefilled WhatsApp note below to start chatting.
                  </p>
                </div>
                <a
                  href={readyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[38px] sm:min-h-[46px] px-5 sm:px-6 py-2 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
                >
                  Open WhatsApp message
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setReadyUrl(null)}
                  className="w-full min-h-[38px] sm:min-h-[44px] rounded-full bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] hover:bg-white/[0.16] transition-colors cursor-pointer"
                >
                  Edit inquiry details
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlanSubmit} className="space-y-2 sm:space-y-4">
                {error ? (
                  <p
                    role="alert"
                    className="text-xs rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-3 py-2 sm:px-4 sm:py-3"
                  >
                    {error}
                  </p>
                ) : null}

                <div className="grid grid-cols-2 gap-1.5 sm:gap-4">
                  <div className="space-y-0.5 sm:space-y-1">
                    <label
                      htmlFor="detail-name"
                      className="block text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                    >
                      Your name
                    </label>
                    <input
                      id="detail-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full min-h-[34px] sm:min-h-[44px] px-2.5 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.12]"
                    />
                  </div>

                  <div className="space-y-0.5 sm:space-y-1">
                    <label
                      htmlFor="detail-phone"
                      className="block font-coast text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="detail-phone"
                      type="tel"
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+254 700 000 000"
                      className="w-full min-h-[34px] sm:min-h-[44px] px-2.5 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.12]"
                    />
                  </div>

                  <div className="space-y-0.5 sm:space-y-1">
                    <label
                      htmlFor="detail-date"
                      className="block font-coast text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                    >
                      Preferred date
                    </label>
                    <input
                      id="detail-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full min-h-[34px] sm:min-h-[44px] px-2 sm:px-3.5 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] focus:outline-none focus:bg-white/[0.12] [color-scheme:dark]"
                    />
                  </div>

                  <div className="space-y-0.5 sm:space-y-1">
                    <label
                      htmlFor="detail-group"
                      className="block font-coast text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                    >
                      Travelers
                    </label>
                    <input
                      id="detail-group"
                      type="number"
                      min={1}
                      max={50}
                      value={travelersCount}
                      onChange={(e) =>
                        setTravelersCount(
                          Math.max(1, Math.min(50, Number(e.target.value) || 1))
                        )
                      }
                      className="w-full min-h-[34px] sm:min-h-[44px] px-2.5 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] font-price text-xs sm:text-sm text-[#FFFCF5] focus:outline-none focus:bg-white/[0.12]"
                    />
                  </div>

                  {!preferredDate ? (
                    <div className="space-y-0.5 sm:space-y-1">
                      <label
                        htmlFor="detail-timing"
                        className="block font-coast text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                      >
                        Or approx. month
                      </label>
                      <input
                        id="detail-timing"
                        type="text"
                        maxLength={100}
                        value={timing}
                        onChange={(e) => setTiming(e.target.value)}
                        placeholder="e.g. July 2027"
                        className="w-full min-h-[34px] sm:min-h-[44px] px-2.5 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.12]"
                      />
                    </div>
                  ) : null}

                  <div className={`space-y-0.5 sm:space-y-1 ${!preferredDate ? '' : 'col-span-2'}`}>
                    <label
                      htmlFor="detail-budget"
                      className="block font-coast text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                    >
                      Estimated budget
                    </label>
                    <select
                      id="detail-budget"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full min-h-[34px] sm:min-h-[44px] px-2 sm:px-3.5 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] focus:outline-none focus:bg-white/[0.12] cursor-pointer"
                    >
                      <option value="" className="bg-[#0E1B13]">
                        Select budget...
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

                <div className="space-y-0.5 sm:space-y-1">
                  <label
                    htmlFor="detail-notes"
                    className="block text-[10.5px] sm:text-xs font-medium text-[#F4EFE5]/85"
                  >
                    Questions or route notes (optional)
                  </label>
                  <textarea
                    id="detail-notes"
                    rows={2}
                    maxLength={1500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Coastal days, gear questions, or arrival dates..."
                    className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-white/[0.08] text-xs sm:text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:bg-white/[0.12]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 w-full min-h-[38px] sm:min-h-[46px] px-5 sm:px-6 py-2 rounded-full bg-[#FFFCF5] text-[#0B140E] text-xs sm:text-sm font-semibold hover:bg-[#C9A35A] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Saving note...' : 'Continue to WhatsApp'}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}

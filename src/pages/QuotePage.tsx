import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Mail,
  Minus,
  Phone,
  Plus,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { VisualPlate } from '../components/VisualPlate';
import { useSite } from '../context/SiteContext';
import { submitInquiry } from '../lib/cmsService';
import {
  BUDGET_RANGE_OPTIONS,
  formatBudgetEstimateForGroup,
  STAY_STYLE_OPTIONS,
  TRIP_TYPE_OPTIONS,
} from '../lib/planningOptions';
import { PAYMENT_DETAILS } from '../lib/siteData';
import { useDocumentMeta } from '../lib/useDocumentMeta';
import { buildWhatsappMessage, buildWhatsappUrl } from '../lib/whatsapp';

export function QuotePage() {
  const { tours, destinations, settings } = useSite();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [travelersCount, setTravelersCount] = useState(2);
  const [tripType, setTripType] = useState('All');
  const [interest, setInterest] = useState(
    tours[0]?.name || 'Maasai Mara Big Five Safari'
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [timing, setTiming] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [stayStyle, setStayStyle] = useState('Flexible / Recommend best');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    whatsappUrl: string;
    previewMessage: string;
  } | null>(null);

  const filteredTours = useMemo(() => {
    const selectedType = TRIP_TYPE_OPTIONS.find((opt) => opt.value === tripType);
    if (!selectedType?.categoryMatch) return tours;
    const matches = tours.filter((t) =>
      selectedType.categoryMatch?.some(
        (cat) => cat.toLowerCase() === t.category.toLowerCase()
      )
    );
    return matches.length > 0 ? matches : tours;
  }, [tours, tripType]);

  const groupEstimateText = useMemo(
    () => formatBudgetEstimateForGroup(budgetRange, travelersCount),
    [budgetRange, travelersCount]
  );

  const handleSelectTripType = (nextType: string) => {
    setTripType(nextType);
    const selectedOpt = TRIP_TYPE_OPTIONS.find((opt) => opt.value === nextType);
    if (nextType === 'Custom Itinerary') {
      setInterest('Custom multi-stop East Africa itinerary');
      return;
    }
    if (selectedOpt?.categoryMatch) {
      const match = tours.find((t) =>
        selectedOpt.categoryMatch?.some(
          (cat) => cat.toLowerCase() === t.category.toLowerCase()
        )
      );
      if (match) {
        setInterest(match.name);
      }
    }
  };

  const handleCopy = (label: string, value: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => undefined);
    }
    setCopiedField(label);
    window.setTimeout(() => {
      setCopiedField((cur) => (cur === label ? null : cur));
    }, 1800);
  };

  useDocumentMeta(
    "Get a Quote — Zane Malik's Safari Adventures",
    'Start a real safari or trekking planning conversation with Zane Malik’s Safari Adventures in Nyali, Mombasa. View M-Pesa Paybill details and published rates.'
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please provide your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please include a phone or WhatsApp number.');
      return;
    }
    const count = Math.max(1, Math.min(50, Number(travelersCount) || 1));
    const timingText = flexibleDates
      ? timing.trim() || 'Flexible dates'
      : preferredDate.trim() || timing.trim() || 'Flexible dates';
    const groupSizeText = `${count} ${count === 1 ? 'traveler' : 'travelers'}`;

    const params = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      tripType: tripType !== 'All' ? tripType : undefined,
      interest: interest.trim(),
      timing: timingText,
      preferredDate: !flexibleDates && preferredDate ? preferredDate : undefined,
      groupSize: groupSizeText,
      budgetRange: budgetRange || undefined,
      stayStyle:
        stayStyle && stayStyle !== 'Flexible / Recommend best'
          ? stayStyle
          : undefined,
      notes: notes.trim(),
      whatsappNumber: settings.whatsappNumber,
    };

    const whatsappUrl = buildWhatsappUrl(params);
    const previewMessage = buildWhatsappMessage(params);

    setSubmitting(true);
    try {
      await submitInquiry({
        name: params.name,
        contact: `${params.phone} · ${params.email}`,
        email: params.email,
        phone: params.phone,
        tripType: params.tripType,
        interest: params.interest,
        timing: params.timing,
        preferredDate: params.preferredDate,
        groupSize: params.groupSize,
        travelersCount: count,
        budgetRange: params.budgetRange,
        stayStyle: params.stayStyle,
        notes: params.notes,
        source: 'quote-page',
      });
    } catch {
      // Surface the WhatsApp link reliably even if Firestore write fails transiently
    } finally {
      setSubmitting(false);
      setConfirmation({ whatsappUrl, previewMessage });
    }
  };

  return (
    <div className="pt-16 sm:pt-20 lg:pt-24 bg-[#0B140E] text-[#F4EFE5] min-h-screen">
      <section className="relative bg-[#0B140E] text-[#FFFCF5] py-7 sm:py-16 md:py-22 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          <VisualPlate
            imageKey="zanzibar"
            eager
            className="w-full h-full"
            imgClassName="animate-ken-burns-slow opacity-50"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B140E]/92 via-[#0B140E]/60 to-[#0B140E]/76"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <Breadcrumbs
            items={[{ label: 'Home', to: '/' }, { label: 'Get a quote' }]}
          />
          <div className="max-w-2xl space-y-2 sm:space-y-4">
            <p className="script-kicker">Plan Your Route</p>
            <h1 className="font-display text-2xl sm:text-5xl leading-tight">
              Tell us about your dream trip.
            </h1>
            <p className="text-xs sm:text-base text-[#F4EFE5]/82 leading-relaxed font-editorial">
              No booking or payment happens in this form. Share your travelers,
              experience style, preferred dates, and budget estimate so our
              Mombasa team can reply with a tailored WhatsApp quote.
            </p>
          </div>
        </div>
      </section>

      <section className="relative -mt-6 rounded-t-[2rem] overflow-hidden bg-[#0E1912] py-12 md:py-18 shadow-[0_-24px_60px_rgba(0,0,0,0.48)]">
        {/* Blurred Zanzibar sky backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <VisualPlate
            imageKey="zanzibar"
            className="w-full h-full"
            imgClassName="scale-125 blur-3xl opacity-24 saturate-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1912]/84 via-[#122218]/78 to-[#0B140E]/96" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 rounded-3xl glass-surface p-6 sm:p-10">
            {confirmation ? (
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#C9A35A] shrink-0 mt-1" />
                  <div className="space-y-2">
                    <h2 className="font-display text-3xl text-[#FFFCF5]">
                      Thanks, {name.trim()}. We received your request.
                    </h2>
                    <p className="text-sm sm:text-base text-[#F4EFE5]/80 leading-relaxed">
                      {settings.responsePromise ||
                        'We aim to respond within one business day.'}{' '}
                      To reach us straight away, open your prefilled WhatsApp
                      message below.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/[0.06] p-5">
                  <p className="font-mono text-xs text-[#C9A35A] mb-2">
                    Message preview
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm text-[#FFFCF5] leading-relaxed">
                    {confirmation.previewMessage}
                  </pre>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={confirmation.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors"
                  >
                    Send on WhatsApp
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="min-h-[46px] px-6 py-2.5 rounded-full bg-white/[0.08] text-[#FFFCF5] text-sm font-medium hover:bg-white/[0.16] transition-colors cursor-pointer"
                  >
                    Start another note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1 pb-3 border-b border-white/10">
                  <h2 className="font-display text-2xl sm:text-3xl text-[#FFFCF5]">
                    Tell us about your dream trip
                  </h2>
                  <p className="font-coast text-xs text-[#F4EFE5]/65">
                    Fields marked * help us prepare an accurate quote on the first reply.
                  </p>
                </div>

                {error ? (
                  <p
                    role="alert"
                    className="text-sm rounded-xl text-[#ffb8a0] bg-[#B8613B]/20 px-4 py-3"
                  >
                    {error}
                  </p>
                ) : null}

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-name"
                      className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                    >
                      Full name *
                    </label>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="w-4 h-4 text-[#C9A35A]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <input
                        id="quote-name"
                        type="text"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Smith"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-email"
                      className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                    >
                      Email address *
                    </label>
                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className="w-4 h-4 text-[#C9A35A]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <input
                        id="quote-email"
                        type="email"
                        required
                        maxLength={140}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane@example.com"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                      />
                    </div>
                  </div>
                </div>

                {/* Phone / WhatsApp & Number of travelers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-phone"
                      className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                    >
                      Phone / WhatsApp number *
                    </label>
                    <div className="relative">
                      <Phone
                        aria-hidden="true"
                        className="w-4 h-4 text-[#C9A35A]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <input
                        id="quote-phone"
                        type="tel"
                        required
                        maxLength={40}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 700 000 000"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-travelers"
                      className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                    >
                      Number of travelers *
                    </label>
                    <div className="flex items-center rounded-xl bg-white/[0.08] min-h-[46px] px-2">
                      <Users
                        aria-hidden="true"
                        className="w-4 h-4 text-[#C9A35A]/80 ml-1.5 shrink-0"
                      />
                      <button
                        type="button"
                        aria-label="Decrease travelers"
                        onClick={() =>
                          setTravelersCount((c) => Math.max(1, c - 1))
                        }
                        className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#F4EFE5]/75 hover:bg-white/[0.12] hover:text-[#FFFCF5] transition-colors ml-1 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        id="quote-travelers"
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
                        className="flex-1 min-w-0 bg-transparent text-center font-price text-base font-semibold text-[#FFFCF5] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Increase travelers"
                        onClick={() =>
                          setTravelersCount((c) => Math.min(50, c + 1))
                        }
                        className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#F4EFE5]/75 hover:bg-white/[0.12] hover:text-[#FFFCF5] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Experience Type Filter Chips */}
                <div className="space-y-2">
                  <p className="font-coast text-xs font-medium text-[#F4EFE5]/88">
                    Experience type
                  </p>
                  <div
                    role="group"
                    aria-label="Filter by experience type"
                    className="flex flex-wrap gap-1.5"
                  >
                    {TRIP_TYPE_OPTIONS.map((opt) => {
                      const active = tripType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectTripType(opt.value)}
                          className={`min-h-[34px] px-3 py-1 rounded-full font-coast text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#C9A35A] text-[#0B140E] font-semibold'
                              : 'bg-white/[0.07] text-[#F4EFE5]/78 hover:bg-white/[0.14] hover:text-[#FFFCF5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tour of Interest Dropdown */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="quote-interest"
                    className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                  >
                    Tour or destination of interest *
                  </label>
                  <div className="relative">
                    <Compass
                      aria-hidden="true"
                      className="w-4 h-4 text-[#C9A35A]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <select
                      id="quote-interest"
                      required
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] cursor-pointer"
                    >
                      <optgroup label="Tours & Experiences" className="bg-[#0E1B13] text-[#C9A35A]">
                        {filteredTours.map((t) => (
                          <option key={t.id} value={t.name} className="bg-[#0E1B13] text-[#FFFCF5]">
                            {t.name} ({t.duration})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Destinations" className="bg-[#0E1B13] text-[#C9A35A]">
                        {destinations.map((d) => (
                          <option
                            key={d.id}
                            value={`${d.name} (${d.country})`}
                            className="bg-[#0E1B13] text-[#FFFCF5]"
                          >
                            {d.name} — {d.country}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Tailor-Made" className="bg-[#0E1B13] text-[#C9A35A]">
                        <option
                          value="Custom multi-stop East Africa itinerary"
                          className="bg-[#0E1B13] text-[#FFFCF5]"
                        >
                          Custom multi-stop East Africa itinerary
                        </option>
                        <option
                          value="Safari + Diani or Watamu coast combo"
                          className="bg-[#0E1B13] text-[#FFFCF5]"
                        >
                          Safari + Diani or Watamu coast combo
                        </option>
                      </optgroup>
                    </select>
                  </div>
                </div>

                {/* Preferred travel date & Estimated budget range */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={flexibleDates ? 'quote-timing' : 'quote-date'}
                        className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                      >
                        {flexibleDates ? 'Approximate month / season' : 'Preferred travel date'}
                      </label>
                      <label className="inline-flex items-center gap-1.5 font-coast text-[11px] text-[#E5BE73]/85 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={flexibleDates}
                          onChange={(e) => setFlexibleDates(e.target.checked)}
                          className="accent-[#C9A35A] rounded"
                        />
                        Flexible
                      </label>
                    </div>
                    <div className="relative">
                      <Calendar
                        aria-hidden="true"
                        className="w-4 h-4 text-[#C9A35A]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      {flexibleDates ? (
                        <input
                          id="quote-timing"
                          type="text"
                          maxLength={100}
                          value={timing}
                          onChange={(e) => setTiming(e.target.value)}
                          placeholder="e.g. August 2027"
                          className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                        />
                      ) : (
                        <input
                          id="quote-date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] [color-scheme:dark]"
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="quote-budget"
                      className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                    >
                      Estimated budget range
                    </label>
                    <div className="relative">
                      <Wallet
                        aria-hidden="true"
                        className="w-4 h-4 text-[#C9A35A]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <select
                        id="quote-budget"
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] cursor-pointer"
                      >
                        <option value="" className="bg-[#0E1B13] text-[#F4EFE5]">
                          Select a budget...
                        </option>
                        {BUDGET_RANGE_OPTIONS.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-[#0E1B13] text-[#FFFCF5]"
                          >
                            {opt.label} ({opt.kesLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Live rough planning estimate strip */}
                {groupEstimateText ? (
                  <div className="rounded-xl bg-[#C9A35A]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-coast text-xs text-[#F4EFE5]/85">
                      Rough planning range:{' '}
                      <strong className="font-price text-[#E5BE73] font-semibold">
                        {groupEstimateText}
                      </strong>
                    </span>
                    <span className="font-mono text-[10px] text-[#F4EFE5]/60">
                      Final quote confirmed on WhatsApp
                    </span>
                  </div>
                ) : null}

                {/* Stay & Comfort Style */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="quote-stay-style"
                    className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                  >
                    Preferred stay style (optional)
                  </label>
                  <select
                    id="quote-stay-style"
                    value={stayStyle}
                    onChange={(e) => setStayStyle(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12] cursor-pointer"
                  >
                    {STAY_STYLE_OPTIONS.map((style) => (
                      <option
                        key={style}
                        value={style}
                        className="bg-[#0E1B13] text-[#FFFCF5]"
                      >
                        {style}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="quote-notes"
                    className="block font-coast text-xs font-medium text-[#F4EFE5]/88"
                  >
                    Anything else we should know?
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={4}
                    maxLength={1500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Special requirements, accessibility needs, children's ages, coast pairing, or specific wildlife sightings you're hoping for..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-[#FFFCF5] placeholder:text-[#F4EFE5]/45 focus:outline-none focus:ring-1 focus:ring-[#C9A35A]/60 focus:bg-white/[0.12]"
                  />
                </div>

                <p className="text-xs text-[#F4EFE5]/68 leading-relaxed">
                  By submitting this inquiry you acknowledge that no booking is
                  confirmed until agreed directly with our team. Read our{' '}
                  <Link to="/privacy" className="underline hover:text-[#FFFCF5]">
                    Privacy Policy
                  </Link>
                  .
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Saving your note...' : 'Submit & open WhatsApp'}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl glass-surface text-[#FFFCF5] p-6 sm:p-8 space-y-4">
              <p className="font-mono text-xs text-[#C9A35A]">Direct desk</p>
              <h2 className="font-display text-2xl">Prefer to write straight away?</h2>
              <p className="text-sm leading-relaxed text-[#F4EFE5]/78">
                WhatsApp is the fastest way to check dates, compare Maasai Mara
                and Serengeti timing, or ask about Mombasa dhow departures.
              </p>
              <p className="font-mono text-sm text-[#C9A35A] tabular-nums">
                {settings.whatsappNumber}
              </p>
              {settings.email ? (
                <p className="text-sm text-[#F4EFE5]/80 break-all">
                  {settings.email}
                </p>
              ) : null}
              <p className="text-xs text-[#F4EFE5]/68 leading-relaxed">
                {settings.locationText ||
                  'Niaz Court, Off Makongeni Rd, Nyali, Room 04, Mombasa, Kenya'}
              </p>
              {settings.businessHours ? (
                <p className="font-mono text-[11px] text-[#F4EFE5]/65">
                  {settings.businessHours}
                </p>
              ) : null}
              <a
                href={buildWhatsappUrl({ whatsappNumber: settings.whatsappNumber })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#FFFCF5] text-[#0B140E] text-sm font-semibold hover:bg-[#C9A35A] transition-colors mt-2"
              >
                Open WhatsApp
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            {/* Official M-Pesa / Equity / Airtel Money Payment Details */}
            <div className="rounded-3xl glass-surface p-6 space-y-4">
              <div className="space-y-1">
                <p className="font-mono text-xs text-[#C9A35A]">
                  After availability confirmation
                </p>
                <h3 className="font-display text-2xl text-[#FFFCF5]">
                  Pay via M-Pesa &amp; Equity
                </h3>
              </div>

              <div className="overflow-hidden rounded-xl bg-white">
                <img
                  src={PAYMENT_DETAILS.imageSrc}
                  alt="Zane Malik's Safari Adventures M-Pesa Paybill 247247 and Equity Business Number 488199"
                  className="w-full h-auto object-contain"
                  loading="lazy"
                />
              </div>

              <dl className="divide-y divide-white/8 text-xs">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <dt className="text-[#F4EFE5]/65">M-Pesa / Airtel Paybill</dt>
                    <dd className="font-mono text-sm font-medium text-[#FFFCF5] tabular-nums">
                      {PAYMENT_DETAILS.mpesaPaybill}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('paybill', PAYMENT_DETAILS.mpesaPaybill)
                    }
                    className="inline-flex items-center gap-1 min-h-[34px] px-3.5 rounded-full bg-white/[0.08] text-[#FFFCF5] text-[11px] font-medium hover:bg-white/[0.16] cursor-pointer"
                  >
                    {copiedField === 'paybill' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C9A35A]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <dt className="text-[#F4EFE5]/65">
                      Account No. / Equity ({PAYMENT_DETAILS.equityUssd})
                    </dt>
                    <dd className="font-mono text-sm font-medium text-[#FFFCF5] tabular-nums">
                      {PAYMENT_DETAILS.mpesaAccount}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('account', PAYMENT_DETAILS.mpesaAccount)
                    }
                    className="inline-flex items-center gap-1 min-h-[34px] px-3.5 rounded-full bg-white/[0.08] text-[#FFFCF5] text-[11px] font-medium hover:bg-white/[0.16] cursor-pointer"
                  >
                    {copiedField === 'account' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C9A35A]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="py-2.5">
                  <dt className="text-[#F4EFE5]/65">Account Name</dt>
                  <dd className="font-mono text-xs font-medium text-[#FFFCF5]">
                    {PAYMENT_DETAILS.accountName}
                  </dd>
                </div>
              </dl>

              <p className="text-xs leading-relaxed text-[#F4EFE5]/70">
                {PAYMENT_DETAILS.note}
              </p>
            </div>

            <div className="rounded-3xl glass-surface p-6 space-y-2.5 text-sm text-[#F4EFE5]/80">
              <h3 className="font-display text-xl text-[#FFFCF5]">
                Published starting prices
              </h3>
              <ul className="space-y-1.5 text-xs">
                {tours
                  .filter((t) => Boolean(t.price))
                  .map((t) => (
                    <li
                      key={t.id}
                      className="flex items-baseline justify-between gap-3 py-1.5 border-b border-white/6 last:border-b-0"
                    >
                      <span className="truncate">{t.name}</span>
                      <strong className="font-mono tabular-nums text-[#C9A35A] whitespace-nowrap">
                        {t.price}
                      </strong>
                    </li>
                  ))}
              </ul>
              <p className="text-xs text-[#F4EFE5]/65 pt-1">
                Other routes (Serengeti, Kilimanjaro, Chale Island, and Mombasa
                City Tour) are quoted individually based on travel month, park
                fees, stay level, and group size.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

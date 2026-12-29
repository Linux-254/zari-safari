export interface BudgetOption {
  value: string;
  label: string;
  usdMin?: number;
  usdMax?: number;
  kesLabel: string;
}

export const TRIP_TYPE_OPTIONS: { value: string; label: string; categoryMatch?: string[] }[] = [
  { value: 'All', label: 'Any experience' },
  {
    value: 'Wildlife Safari',
    label: 'Wildlife Safari',
    categoryMatch: ['Wildlife Safari'],
  },
  {
    value: 'Safari + Coast Combo',
    label: 'Safari + Coast',
    categoryMatch: ['Wildlife Safari', 'Beach & Coast'],
  },
  {
    value: 'Beach & Coast',
    label: 'Beach & Coast',
    categoryMatch: ['Beach & Coast', 'Boat & Dhow Cruises'],
  },
  {
    value: 'Mountain & Trekking',
    label: 'Mountain Trek',
    categoryMatch: ['Mountain & Trekking'],
  },
  {
    value: 'Family Adventure',
    label: 'Family Trip',
    categoryMatch: ['Family Adventure'],
  },
  {
    value: 'Cultural Tour',
    label: 'Cultural Tour',
    categoryMatch: ['Cultural Tour', 'Day Tours & Excursions'],
  },
  {
    value: 'Yacht Charter / Event',
    label: 'Yacht & Events',
    categoryMatch: ['Yacht Parties & Charters', 'Private Events', 'Corporate Retreats'],
  },
  {
    value: 'Custom Itinerary',
    label: 'Custom Multi-Stop',
  },
];

export const BUDGET_RANGE_OPTIONS: BudgetOption[] = [
  {
    value: 'Under $500 per person',
    label: 'Under $500 / person',
    usdMin: 150,
    usdMax: 500,
    kesLabel: 'Under ~KES 65,000',
  },
  {
    value: '$500 – $1,000 per person',
    label: '$500 – $1,000 / person',
    usdMin: 500,
    usdMax: 1000,
    kesLabel: '~KES 65,000 – 130,000',
  },
  {
    value: '$1,000 – $2,500 per person',
    label: '$1,000 – $2,500 / person',
    usdMin: 1000,
    usdMax: 2500,
    kesLabel: '~KES 130,000 – 325,000',
  },
  {
    value: '$2,500 – $5,000 per person',
    label: '$2,500 – $5,000 / person',
    usdMin: 2500,
    usdMax: 5000,
    kesLabel: '~KES 325,000 – 650,000',
  },
  {
    value: '$5,000+ luxury per person',
    label: '$5,000+ / person (Luxury)',
    usdMin: 5000,
    kesLabel: 'KES 650,000+',
  },
  {
    value: 'Flexible — send options',
    label: 'Flexible / Send options',
    kesLabel: 'Quoted to match your dates',
  },
];

export const STAY_STYLE_OPTIONS: string[] = [
  'Flexible / Recommend best',
  'Comfort & Tented Camp',
  'Mid-Range Lodge / Hotel',
  'Luxury Camp / Beach Resort',
  'Private Villa / Yacht Charter',
];

export function formatBudgetEstimateForGroup(
  budgetValue: string,
  travelers: number
): string | null {
  if (!budgetValue || travelers < 1) return null;
  const opt = BUDGET_RANGE_OPTIONS.find((b) => b.value === budgetValue);
  if (!opt || !opt.usdMin) return null;
  const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;
  if (opt.usdMax) {
    return `${fmt(opt.usdMin * travelers)} – ${fmt(opt.usdMax * travelers)} total for ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}`;
  }
  return `From ${fmt(opt.usdMin * travelers)}+ total for ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}`;
}

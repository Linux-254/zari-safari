export type TourCategory = string;

export const DEFAULT_TOUR_CATEGORIES: string[] = [
  'Wildlife Safari',
  'Mountain & Trekking',
  'Beach & Coast',
  'Family Adventure',
  'Cultural Tour',
];

export const SUGGESTED_SERVICE_CATEGORIES: string[] = [
  'Yacht Parties & Charters',
  'Private Events',
  'Corporate Retreats',
  'Honeymoon Escapes',
  'Boat & Dhow Cruises',
  'Day Tours & Excursions',
  'Airport Transfers',
];

export type MoodKey = 'wildlife' | 'coast' | 'mountain' | 'rhythm';

export type DestinationRegion =
  | 'Kenya Savanna'
  | 'Tanzania'
  | 'High Peaks'
  | 'Coast & Islands';

export type ImageKey =
  | 'mara-hero'
  | 'mara-lion'
  | 'serengeti'
  | 'kilimanjaro'
  | 'mombasa-dhow'
  | 'samburu-elephants'
  | 'amboseli'
  | 'ngorongoro'
  | 'diani-aerial'
  | 'tsavo-red'
  | 'zanzibar'
  | 'cape-peninsula'
  | 'buffalo-migration'
  | 'safari-cruiser'
  | 'dirt-road-ride'
  | 'safari-ride'
  | 'topo-cape'
  | 'topo-coast'
  | 'topo-peak'
  | 'topo-savanna';

export type InquirySource = 'dialog' | 'quote-page' | 'tour-detail';
export type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'archived';

export interface Tour {
  id: string;
  slug: string;
  name: string;
  category: TourCategory;
  offeringTag?: string;
  location: string;
  country: string;
  duration: string;
  groupSize: string;
  rating: string;
  reviewCount?: number;
  difficulty?: string;
  price?: string | null;
  priceUnit?: string;
  pricingNote?: string;
  summary: string;
  narrative: string;
  bestSeason?: string;
  imageKey: ImageKey;
  coverImageUrl?: string;
  highlights?: string[];
  included?: string[];
  excluded?: string[];
  itinerary?: string[];
  moodKey: MoodKey;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: DestinationRegion;
  coordinates?: string;
  terrain?: string;
  bestTiming?: string;
  summary: string;
  fieldNote?: string;
  imageKey: ImageKey;
  coverImageUrl?: string;
  featuredInRail: boolean;
  published: boolean;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Story {
  id: string;
  slug: string;
  title: string;
  kicker?: string;
  location?: string;
  readTime?: string;
  excerpt: string;
  body: string;
  imageKey: ImageKey;
  coverImageUrl?: string;
  videoUrl?: string;
  published: boolean;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ScrapbookTilt = 'left-lg' | 'left-sm' | 'right-sm' | 'right-lg';
export type ScrapbookFrameRatio = 'portrait' | 'square' | 'landscape';

export interface ScrapbookItem {
  id: string;
  slug: string;
  caption: string;
  location: string;
  frameCode?: string;
  categoryTag?: string;
  tilt: ScrapbookTilt;
  frameRatio?: ScrapbookFrameRatio;
  imageKey: ImageKey;
  imageUrl?: string;
  galleryUrls?: string[];
  videoUrl?: string;
  published: boolean;
  sortOrder: number;
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  contact?: string;
  email?: string;
  phone?: string;
  tripType?: string;
  interest: string;
  timing: string;
  preferredDate?: string;
  groupSize?: string;
  travelersCount?: number;
  budgetRange?: string;
  stayStyle?: string;
  notes?: string;
  source: InquirySource;
  status: InquiryStatus;
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  brandName: string;
  heroHeadline: string;
  heroContext?: string;
  heroSubline?: string;
  whatsappNumber: string;
  email?: string;
  locationText?: string;
  businessHours?: string;
  tiktokUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  xUrl?: string;
  linkedinUrl?: string;
  responsePromise?: string;
  customCategories?: string[];
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface DestinationPackage {
  hotel: string;
  days: number;
  nights: number;
  price: number | null;
  priceNote?: string;
}

export interface MoodOption {
  key: MoodKey;
  title: string;
  caption: string;
  detail: string;
  recommendedTourSlug: string;
  routeLabel: string;
}

export type StaffRole = 'manager' | 'photographer' | 'guide' | 'concierge';

export type RoleRequestStatus = 'pending' | 'approved' | 'declined';

export interface StaffMember {
  id: string;
  uid: string;
  email: string;
  displayName?: string;
  role: StaffRole;
  inviteId?: string;
  active: boolean;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StaffInvite {
  id: string;
  email: string;
  displayName?: string;
  role: StaffRole;
  active: boolean;
  invitedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoleRequest {
  id: string;
  uid: string;
  email: string;
  displayName?: string;
  requestedRole: StaffRole;
  note?: string;
  status: RoleRequestStatus;
  reviewedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StaffRoleMeta {
  role: StaffRole;
  label: string;
  shortLabel: string;
  summary: string;
  permissionsSummary: string;
}

export const STAFF_ROLE_META: Record<StaffRole, StaffRoleMeta> = {
  photographer: {
    role: 'photographer',
    label: 'Safari Photographer',
    shortLabel: 'Photographer',
    summary:
      'Post guest film prints to the Client Scrapbook and refresh cover photography on safaris, places, and stories.',
    permissionsSummary: 'Scrapbook Photo Studio + Cover Photo updates',
  },
  guide: {
    role: 'guide',
    label: 'Field Guide & Storyteller',
    shortLabel: 'Field Guide',
    summary:
      'Publish Field Stories from the trail and update destination seasonal timing, coordinates, and camp notes.',
    permissionsSummary: 'Field Stories + Mapped Places Atlas',
  },
  concierge: {
    role: 'concierge',
    label: 'Trip Concierge',
    shortLabel: 'Concierge',
    summary:
      'Reply to traveler inquiries, update quote notes, and publish safaris, yacht charters, and event pricing.',
    permissionsSummary: 'Traveler Inquiries + Journeys & Services',
  },
  manager: {
    role: 'manager',
    label: 'Operations Manager',
    shortLabel: 'Manager',
    summary:
      'Full control across all journeys, categories, photos, inquiries, site copy, and team role invitations.',
    permissionsSummary: 'Full Desk Access + Team Roles & Settings',
  },
};


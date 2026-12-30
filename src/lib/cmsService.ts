import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  DEFAULT_SITE_SETTINGS,
  INITIAL_DESTINATIONS,
  INITIAL_SCRAPBOOK,
  INITIAL_STORIES,
  INITIAL_TOURS,
} from './siteData';
import {
  Destination,
  ImageKey,
  Inquiry,
  InquirySource,
  InquiryStatus,
  RoleRequest,
  ScrapbookItem,
  SiteSettings,
  StaffInvite,
  StaffMember,
  StaffRole,
  Story,
  Tour,
} from './types';

const TOURS_COLLECTION = 'tours';
const DESTINATIONS_COLLECTION = 'destinations';
const STORIES_COLLECTION = 'stories';
const SCRAPBOOK_COLLECTION = 'scrapbook';
const INQUIRIES_COLLECTION = 'inquiries';
const SETTINGS_COLLECTION = 'settings';
const SITE_SETTINGS_DOC_ID = 'site';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

function sanitizeOptionalStr(
  val: string | null | undefined,
  max: number
): string | undefined {
  const cleaned = clampStr(val ?? undefined, max);
  return cleaned.length > 0 ? cleaned : undefined;
}

function isAllowedMediaUrl(url: string): boolean {
  return (
    /^https:\/\/[^\s]+$/i.test(url) ||
    /^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm)$/i.test(url)
  );
}

export function isAllowedImageUrl(url: string): boolean {
  return (
    /^https:\/\/[^\s]+$/i.test(url) ||
    /^\/images\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(?:jpg|jpeg|png|webp)$/i.test(url) ||
    /^\/videos\/posters\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(url)
  );
}

export async function fetchPublicTours(): Promise<Tour[]> {
  try {
    const q = query(
      collection(db, TOURS_COLLECTION),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_TOURS;
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Tour));
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    console.warn('Using bundled tour data while Firestore loads:', error);
    return INITIAL_TOURS;
  }
}

export async function fetchAllToursAdmin(): Promise<Tour[]> {
  try {
    const q = query(collection(db, TOURS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Tour));
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, TOURS_COLLECTION);
  }
}

export async function saveTour(
  tour: Omit<Tour, 'id' | 'createdAt' | 'updatedAt'>,
  existingId: string | undefined,
  adminUid: string
): Promise<string> {
  const slug = slugify(tour.slug || tour.name) || `tour-${Date.now()}`;
  const docId = existingId || slug;
  const payload: Record<string, unknown> = {
    slug,
    name: clampStr(tour.name, 120),
    category: clampStr(tour.category, 60) || 'Wildlife Safari',
    location: clampStr(tour.location, 100),
    country: clampStr(tour.country, 60),
    duration: clampStr(tour.duration, 40),
    groupSize: clampStr(tour.groupSize, 40),
    rating: clampStr(tour.rating, 10),
    summary: clampStr(tour.summary, 400),
    narrative: clampStr(tour.narrative, 2500),
    imageKey: tour.imageKey,
    highlights: (tour.highlights || [])
      .map((s) => clampStr(s, 240))
      .filter(Boolean)
      .slice(0, 8),
    included: (tour.included || [])
      .map((s) => clampStr(s, 200))
      .filter(Boolean)
      .slice(0, 12),
    excluded: (tour.excluded || [])
      .map((s) => clampStr(s, 200))
      .filter(Boolean)
      .slice(0, 12),
    itinerary: (tour.itinerary || [])
      .map((s) => clampStr(s, 300))
      .filter(Boolean)
      .slice(0, 14),
    moodKey: tour.moodKey,
    featured: Boolean(tour.featured),
    published: Boolean(tour.published),
    sortOrder: Math.max(0, Math.min(999, Number(tour.sortOrder) || 0)),
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  const offeringTag = sanitizeOptionalStr(tour.offeringTag, 40);
  if (offeringTag) {
    payload.offeringTag = offeringTag;
  } else if (existingId) {
    payload.offeringTag = deleteField();
  }
  if (typeof tour.reviewCount === 'number' && Number.isFinite(tour.reviewCount) && tour.reviewCount >= 0) {
    payload.reviewCount = Math.min(100000, Math.round(tour.reviewCount));
  } else if (existingId) {
    payload.reviewCount = deleteField();
  }
  const difficulty = sanitizeOptionalStr(tour.difficulty, 40);
  if (difficulty) {
    payload.difficulty = difficulty;
  } else if (existingId) {
    payload.difficulty = deleteField();
  }
  const price = sanitizeOptionalStr(tour.price, 40);
  if (price) {
    payload.price = price;
  } else if (existingId) {
    payload.price = deleteField();
  }
  const priceUnit = sanitizeOptionalStr(tour.priceUnit, 40);
  if (priceUnit) {
    payload.priceUnit = priceUnit;
  } else if (existingId) {
    payload.priceUnit = deleteField();
  }
  const pricingNote = sanitizeOptionalStr(tour.pricingNote, 200);
  if (pricingNote) {
    payload.pricingNote = pricingNote;
  } else if (existingId) {
    payload.pricingNote = deleteField();
  }
  const bestSeason = sanitizeOptionalStr(tour.bestSeason, 120);
  if (bestSeason) {
    payload.bestSeason = bestSeason;
  } else if (existingId) {
    payload.bestSeason = deleteField();
  }
  const rawCoverUrl = sanitizeOptionalStr(tour.coverImageUrl, 500);
  if (rawCoverUrl && /^https:\/\/[^\s]+$/i.test(rawCoverUrl)) {
    payload.coverImageUrl = rawCoverUrl;
  } else if (existingId) {
    payload.coverImageUrl = deleteField();
  }

  try {
    const ref = doc(db, TOURS_COLLECTION, docId);
    if (existingId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `${TOURS_COLLECTION}/${docId}`
    );
  }
}

export async function removeTour(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, TOURS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${TOURS_COLLECTION}/${id}`);
  }
}

export async function fetchPublicDestinations(): Promise<Destination[]> {
  try {
    const q = query(
      collection(db, DESTINATIONS_COLLECTION),
      where('published', '==', true),
      limit(60)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_DESTINATIONS;
    const rows = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() } as Destination)
    );
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    console.warn('Using bundled destination data while Firestore loads:', error);
    return INITIAL_DESTINATIONS;
  }
}

export async function fetchAllDestinationsAdmin(): Promise<Destination[]> {
  try {
    const q = query(collection(db, DESTINATIONS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() } as Destination)
    );
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, DESTINATIONS_COLLECTION);
  }
}

export async function saveDestination(
  dest: Omit<Destination, 'id' | 'createdAt' | 'updatedAt'>,
  existingId: string | undefined,
  adminUid: string
): Promise<string> {
  const slug = slugify(dest.slug || dest.name) || `place-${Date.now()}`;
  const docId = existingId || slug;
  const payload: Record<string, unknown> = {
    slug,
    name: clampStr(dest.name, 80),
    country: clampStr(dest.country, 60),
    region: dest.region,
    summary: clampStr(dest.summary, 400),
    imageKey: dest.imageKey,
    featuredInRail: Boolean(dest.featuredInRail),
    published: Boolean(dest.published),
    sortOrder: Math.max(0, Math.min(999, Number(dest.sortOrder) || 0)),
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  const coordinates = sanitizeOptionalStr(dest.coordinates, 60);
  if (coordinates) payload.coordinates = coordinates;
  const terrain = sanitizeOptionalStr(dest.terrain, 100);
  if (terrain) payload.terrain = terrain;
  const bestTiming = sanitizeOptionalStr(dest.bestTiming, 120);
  if (bestTiming) payload.bestTiming = bestTiming;
  const fieldNote = sanitizeOptionalStr(dest.fieldNote, 1500);
  if (fieldNote) payload.fieldNote = fieldNote;
  const rawCoverUrl = sanitizeOptionalStr(dest.coverImageUrl, 500);
  if (rawCoverUrl && /^https:\/\/[^\s]+$/i.test(rawCoverUrl)) {
    payload.coverImageUrl = rawCoverUrl;
  } else if (existingId) {
    payload.coverImageUrl = deleteField();
  }

  try {
    const ref = doc(db, DESTINATIONS_COLLECTION, docId);
    if (existingId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `${DESTINATIONS_COLLECTION}/${docId}`
    );
  }
}

export async function removeDestination(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, DESTINATIONS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${DESTINATIONS_COLLECTION}/${id}`
    );
  }
}

export async function fetchPublicStories(): Promise<Story[]> {
  try {
    const q = query(
      collection(db, STORIES_COLLECTION),
      where('published', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_STORIES;
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Story));
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    console.warn('Using bundled story data while Firestore loads:', error);
    return INITIAL_STORIES;
  }
}

export async function fetchAllStoriesAdmin(): Promise<Story[]> {
  try {
    const q = query(collection(db, STORIES_COLLECTION), limit(60));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Story));
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, STORIES_COLLECTION);
  }
}

export async function saveStory(
  story: Omit<Story, 'id' | 'createdAt' | 'updatedAt'>,
  existingId: string | undefined,
  adminUid: string
): Promise<string> {
  const slug = slugify(story.slug || story.title) || `story-${Date.now()}`;
  const docId = existingId || slug;
  const payload: Record<string, unknown> = {
    slug,
    title: clampStr(story.title, 140),
    excerpt: clampStr(story.excerpt, 400),
    body: clampStr(story.body, 4000),
    imageKey: story.imageKey,
    published: Boolean(story.published),
    sortOrder: Math.max(0, Math.min(999, Number(story.sortOrder) || 0)),
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  const kicker = sanitizeOptionalStr(story.kicker, 60);
  if (kicker) payload.kicker = kicker;
  const location = sanitizeOptionalStr(story.location, 80);
  if (location) payload.location = location;
  const readTime = sanitizeOptionalStr(story.readTime, 30);
  if (readTime) payload.readTime = readTime;
  const rawCoverUrl = sanitizeOptionalStr(story.coverImageUrl, 500);
  if (rawCoverUrl && /^https:\/\/[^\s]+$/i.test(rawCoverUrl)) {
    payload.coverImageUrl = rawCoverUrl;
  } else if (existingId) {
    payload.coverImageUrl = deleteField();
  }
  const rawVideoUrl = sanitizeOptionalStr(story.videoUrl, 500);
  if (rawVideoUrl && isAllowedMediaUrl(rawVideoUrl)) {
    payload.videoUrl = rawVideoUrl;
  } else if (existingId) {
    payload.videoUrl = deleteField();
  }

  try {
    const ref = doc(db, STORIES_COLLECTION, docId);
    if (existingId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `${STORIES_COLLECTION}/${docId}`
    );
  }
}

export async function removeStory(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, STORIES_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${STORIES_COLLECTION}/${id}`
    );
  }
}

export async function fetchPublicScrapbook(): Promise<ScrapbookItem[]> {
  try {
    const q = query(
      collection(db, SCRAPBOOK_COLLECTION),
      where('published', '==', true),
      limit(40)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_SCRAPBOOK;
    const rows = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() } as ScrapbookItem)
    );
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    console.warn('Using bundled scrapbook data while Firestore loads:', error);
    return INITIAL_SCRAPBOOK;
  }
}

export async function fetchAllScrapbookAdmin(): Promise<ScrapbookItem[]> {
  try {
    const q = query(collection(db, SCRAPBOOK_COLLECTION), limit(80));
    const snap = await getDocs(q);
    const rows = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() } as ScrapbookItem)
    );
    return rows.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, SCRAPBOOK_COLLECTION);
  }
}

export async function saveScrapbookItem(
  item: Omit<ScrapbookItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId: string | undefined,
  adminUid: string
): Promise<string> {
  const slug = slugify(item.slug || item.caption) || `roll-${Date.now()}`;
  const docId = existingId || slug;
  const payload: Record<string, unknown> = {
    slug,
    caption: clampStr(item.caption, 160),
    location: clampStr(item.location, 80),
    tilt: item.tilt || 'left-sm',
    frameRatio: item.frameRatio || 'portrait',
    imageKey: item.imageKey,
    published: Boolean(item.published),
    sortOrder: Math.max(0, Math.min(999, Number(item.sortOrder) || 0)),
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  const frameCode = sanitizeOptionalStr(item.frameCode, 30);
  if (frameCode) {
    payload.frameCode = frameCode;
  } else if (existingId) {
    payload.frameCode = deleteField();
  }
  const categoryTag = sanitizeOptionalStr(item.categoryTag, 60);
  if (categoryTag) {
    payload.categoryTag = categoryTag;
  } else if (existingId) {
    payload.categoryTag = deleteField();
  }
  const rawImageUrl = sanitizeOptionalStr(item.imageUrl, 500);
  if (rawImageUrl && isAllowedImageUrl(rawImageUrl)) {
    payload.imageUrl = rawImageUrl;
  } else if (existingId) {
    payload.imageUrl = deleteField();
  }

  const cleanGallery = (item.galleryUrls ?? [])
    .map((url) => sanitizeOptionalStr(url, 500))
    .filter((url): url is string => Boolean(url && isAllowedImageUrl(url)))
    .slice(0, 5);
  if (cleanGallery.length > 0) {
    payload.galleryUrls = cleanGallery;
  } else if (existingId) {
    payload.galleryUrls = deleteField();
  }

  const rawVideoUrl = sanitizeOptionalStr(item.videoUrl, 500);
  if (rawVideoUrl && isAllowedMediaUrl(rawVideoUrl)) {
    payload.videoUrl = rawVideoUrl;
  } else if (existingId) {
    payload.videoUrl = deleteField();
  }

  try {
    const ref = doc(db, SCRAPBOOK_COLLECTION, docId);
    if (existingId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `${SCRAPBOOK_COLLECTION}/${docId}`
    );
  }
}

export async function removeScrapbookItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, SCRAPBOOK_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${SCRAPBOOK_COLLECTION}/${id}`
    );
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(
      doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC_ID)
    );
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    return { ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) };
  } catch (error) {
    console.warn('Using default site settings:', error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(
  settings: SiteSettings,
  adminUid: string
): Promise<void> {
  const payload: Record<string, unknown> = {
    brandName: clampStr(settings.brandName, 80),
    heroHeadline: clampStr(settings.heroHeadline, 120),
    whatsappNumber: clampStr(settings.whatsappNumber, 24),
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  const heroContext = sanitizeOptionalStr(settings.heroContext, 120);
  if (heroContext) payload.heroContext = heroContext;
  const heroSubline = sanitizeOptionalStr(settings.heroSubline, 320);
  if (heroSubline) payload.heroSubline = heroSubline;
  const email = sanitizeOptionalStr(settings.email, 120);
  if (email) payload.email = email;
  const locationText = sanitizeOptionalStr(settings.locationText, 160);
  if (locationText) payload.locationText = locationText;
  const businessHours = sanitizeOptionalStr(settings.businessHours, 120);
  if (businessHours) payload.businessHours = businessHours;
  const sanitizeSocialUrl = (raw?: string): string | undefined => {
    const cleaned = sanitizeOptionalStr(raw, 240);
    return cleaned && /^https:\/\/[^\s]+$/i.test(cleaned) ? cleaned : undefined;
  };
  const tiktokUrl = sanitizeSocialUrl(settings.tiktokUrl);
  if (tiktokUrl) payload.tiktokUrl = tiktokUrl;
  const instagramUrl = sanitizeSocialUrl(settings.instagramUrl);
  if (instagramUrl) payload.instagramUrl = instagramUrl;
  const facebookUrl = sanitizeSocialUrl(settings.facebookUrl);
  if (facebookUrl) payload.facebookUrl = facebookUrl;
  const youtubeUrl = sanitizeSocialUrl(settings.youtubeUrl);
  if (youtubeUrl) payload.youtubeUrl = youtubeUrl;
  const xUrl = sanitizeSocialUrl(settings.xUrl);
  if (xUrl) payload.xUrl = xUrl;
  const linkedinUrl = sanitizeSocialUrl(settings.linkedinUrl);
  if (linkedinUrl) payload.linkedinUrl = linkedinUrl;
  const responsePromise = sanitizeOptionalStr(settings.responsePromise, 180);
  if (responsePromise) payload.responsePromise = responsePromise;
  if (Array.isArray(settings.customCategories)) {
    payload.customCategories = Array.from(
      new Set(
        settings.customCategories
          .map((c) => clampStr(c, 60))
          .filter((c) => c.length >= 2)
      )
    ).slice(0, 20);
  }

  try {
    await setDoc(
      doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC_ID),
      payload
    );
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${SETTINGS_COLLECTION}/${SITE_SETTINGS_DOC_ID}`
    );
  }
}

export interface CreateInquiryInput {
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
}

export async function submitInquiry(
  input: CreateInquiryInput
): Promise<string> {
  const payload: Record<string, unknown> = {
    name: clampStr(input.name, 100),
    interest: clampStr(input.interest, 140),
    timing: clampStr(input.timing, 100),
    source: input.source,
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const contact = sanitizeOptionalStr(input.contact, 140);
  if (contact) payload.contact = contact;
  const email = sanitizeOptionalStr(input.email, 140);
  if (email) payload.email = email;
  const phone = sanitizeOptionalStr(input.phone, 40);
  if (phone) payload.phone = phone;
  const tripType = sanitizeOptionalStr(input.tripType, 80);
  if (tripType) payload.tripType = tripType;
  const preferredDate = sanitizeOptionalStr(input.preferredDate, 40);
  if (preferredDate) payload.preferredDate = preferredDate;
  const groupSize = sanitizeOptionalStr(input.groupSize, 40);
  if (groupSize) payload.groupSize = groupSize;
  if (
    typeof input.travelersCount === 'number' &&
    Number.isFinite(input.travelersCount)
  ) {
    const count = Math.round(input.travelersCount);
    if (count >= 1 && count <= 200) {
      payload.travelersCount = count;
    }
  }
  const budgetRange = sanitizeOptionalStr(input.budgetRange, 80);
  if (budgetRange) payload.budgetRange = budgetRange;
  const stayStyle = sanitizeOptionalStr(input.stayStyle, 60);
  if (stayStyle) payload.stayStyle = stayStyle;
  const notes = sanitizeOptionalStr(input.notes, 1500);
  if (notes) payload.notes = notes;

  try {
    const docRef = await addDoc(collection(db, INQUIRIES_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    // Allow WhatsApp flow to proceed even if offline or restricted while logging structured error
    handleFirestoreError(error, OperationType.CREATE, INQUIRIES_COLLECTION);
  }
}

export async function fetchAllInquiriesAdmin(): Promise<Inquiry[]> {
  try {
    const q = query(
      collection(db, INQUIRIES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Inquiry));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
  }
}

export async function updateInquiryAdmin(
  id: string,
  status: InquiryStatus,
  adminNote: string
): Promise<void> {
  try {
    await updateDoc(doc(db, INQUIRIES_COLLECTION, id), {
      status,
      adminNote: clampStr(adminNote, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${INQUIRIES_COLLECTION}/${id}`
    );
  }
}

export async function removeInquiryAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, INQUIRIES_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${INQUIRIES_COLLECTION}/${id}`
    );
  }
}

export async function seedInitialDatabaseContent(adminUid: string): Promise<{
  tours: number;
  destinations: number;
  stories: number;
  scrapbook: number;
}> {
  try {
    const batch = writeBatch(db);

    const [
      existingToursSnap,
      existingDestSnap,
      existingStoriesSnap,
      existingScrapbookSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, TOURS_COLLECTION), limit(100))),
      getDocs(query(collection(db, DESTINATIONS_COLLECTION), limit(100))),
      getDocs(query(collection(db, STORIES_COLLECTION), limit(60))),
      getDocs(query(collection(db, SCRAPBOOK_COLLECTION), limit(60))),
    ]);

    const existingTourIds = new Set(existingToursSnap.docs.map((d) => d.id));
    const existingDestIds = new Set(existingDestSnap.docs.map((d) => d.id));
    const existingStoryIds = new Set(existingStoriesSnap.docs.map((d) => d.id));
    const existingScrapbookIds = new Set(
      existingScrapbookSnap.docs.map((d) => d.id)
    );

    for (const tour of INITIAL_TOURS) {
      if (existingTourIds.has(tour.id)) continue;
      const ref = doc(db, TOURS_COLLECTION, tour.id);
      const data: Record<string, unknown> = {
        slug: tour.slug,
        name: tour.name,
        category: tour.category,
        location: tour.location,
        country: tour.country,
        duration: tour.duration,
        groupSize: tour.groupSize,
        rating: tour.rating,
        summary: tour.summary,
        narrative: tour.narrative,
        imageKey: tour.imageKey,
        highlights: tour.highlights ?? [],
        included: tour.included ?? [],
        excluded: tour.excluded ?? [],
        itinerary: tour.itinerary ?? [],
        moodKey: tour.moodKey,
        featured: tour.featured,
        published: tour.published,
        sortOrder: tour.sortOrder,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (typeof tour.reviewCount === 'number') data.reviewCount = tour.reviewCount;
      if (tour.difficulty) data.difficulty = tour.difficulty;
      if (tour.price) data.price = tour.price;
      if (tour.pricingNote) data.pricingNote = tour.pricingNote;
      if (tour.bestSeason) data.bestSeason = tour.bestSeason;
      batch.set(ref, data);
    }

    for (const dest of INITIAL_DESTINATIONS) {
      if (existingDestIds.has(dest.id)) continue;
      const ref = doc(db, DESTINATIONS_COLLECTION, dest.id);
      const data: Record<string, unknown> = {
        slug: dest.slug,
        name: dest.name,
        country: dest.country,
        region: dest.region,
        summary: dest.summary,
        imageKey: dest.imageKey,
        featuredInRail: dest.featuredInRail,
        published: dest.published,
        sortOrder: dest.sortOrder,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (dest.coordinates) data.coordinates = dest.coordinates;
      if (dest.terrain) data.terrain = dest.terrain;
      if (dest.bestTiming) data.bestTiming = dest.bestTiming;
      if (dest.fieldNote) data.fieldNote = dest.fieldNote;
      batch.set(ref, data);
    }

    for (const story of INITIAL_STORIES) {
      if (existingStoryIds.has(story.id)) continue;
      const ref = doc(db, STORIES_COLLECTION, story.id);
      const data: Record<string, unknown> = {
        slug: story.slug,
        title: story.title,
        excerpt: story.excerpt,
        body: story.body,
        imageKey: story.imageKey,
        published: story.published,
        sortOrder: story.sortOrder,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (story.kicker) data.kicker = story.kicker;
      if (story.location) data.location = story.location;
      if (story.readTime) data.readTime = story.readTime;
      if (story.videoUrl) data.videoUrl = story.videoUrl;
      batch.set(ref, data);
    }

    for (const shot of INITIAL_SCRAPBOOK) {
      if (existingScrapbookIds.has(shot.id)) continue;
      const ref = doc(db, SCRAPBOOK_COLLECTION, shot.id);
      const data: Record<string, unknown> = {
        slug: shot.slug,
        caption: shot.caption,
        location: shot.location,
        tilt: shot.tilt,
        frameRatio: shot.frameRatio ?? 'portrait',
        imageKey: shot.imageKey,
        published: shot.published,
        sortOrder: shot.sortOrder,
        updatedBy: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (shot.frameCode) data.frameCode = shot.frameCode;
      if (shot.categoryTag) data.categoryTag = shot.categoryTag;
      if (shot.imageUrl) data.imageUrl = shot.imageUrl;
      if (shot.videoUrl) data.videoUrl = shot.videoUrl;
      batch.set(ref, data);
    }

    const settingsRef = doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC_ID);
    batch.set(settingsRef, {
      brandName: DEFAULT_SITE_SETTINGS.brandName,
      heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
      heroContext: DEFAULT_SITE_SETTINGS.heroContext,
      heroSubline: DEFAULT_SITE_SETTINGS.heroSubline,
      whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
      email: DEFAULT_SITE_SETTINGS.email,
      locationText: DEFAULT_SITE_SETTINGS.locationText,
      businessHours: DEFAULT_SITE_SETTINGS.businessHours,
      tiktokUrl: DEFAULT_SITE_SETTINGS.tiktokUrl,
      responsePromise: DEFAULT_SITE_SETTINGS.responsePromise,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return {
      tours: INITIAL_TOURS.length,
      destinations: INITIAL_DESTINATIONS.length,
      stories: INITIAL_STORIES.length,
      scrapbook: INITIAL_SCRAPBOOK.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

const STAFF_COLLECTION = 'staff';
const STAFF_INVITES_COLLECTION = 'staffInvites';
const ROLE_REQUESTS_COLLECTION = 'roleRequests';

export async function updateItemCoverMedia(
  collectionName: 'tours' | 'destinations' | 'stories',
  itemId: string,
  imageKey: ImageKey,
  coverImageUrl: string | undefined,
  staffUid: string
): Promise<void> {
  const cleanUrl = sanitizeOptionalStr(coverImageUrl, 500);
  const payload: Record<string, unknown> = {
    imageKey,
    updatedBy: staffUid,
    updatedAt: serverTimestamp(),
  };
  if (cleanUrl && /^https:\/\/[^\s]+$/i.test(cleanUrl)) {
    payload.coverImageUrl = cleanUrl;
  } else {
    payload.coverImageUrl = deleteField();
  }
  try {
    await updateDoc(doc(db, collectionName, itemId), payload);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${collectionName}/${itemId}`
    );
  }
}

export interface StaffAccessResolution {
  role: StaffRole | null;
  staffMember: StaffMember | null;
  claimedInvite: StaffInvite | null;
  roleRequest: RoleRequest | null;
}

export async function resolveStaffAccess(params: {
  uid: string;
  email: string;
  displayName?: string | null;
}): Promise<StaffAccessResolution> {
  const emailLower = params.email.trim().toLowerCase();

  if (emailLower === ADMIN_BOOTSTRAP_EMAIL) {
    return {
      role: 'manager',
      staffMember: {
        id: params.uid,
        uid: params.uid,
        email: params.email,
        displayName: params.displayName ?? undefined,
        role: 'manager',
        active: true,
        updatedBy: params.uid,
      },
      claimedInvite: null,
      roleRequest: null,
    };
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', params.uid));
    if (adminSnap.exists()) {
      return {
        role: 'manager',
        staffMember: {
          id: params.uid,
          uid: params.uid,
          email: params.email,
          displayName: params.displayName ?? undefined,
          role: 'manager',
          active: true,
          updatedBy: params.uid,
        },
        claimedInvite: null,
        roleRequest: null,
      };
    }
  } catch {
    // Continue checking role-based staff record
  }

  try {
    const staffSnap = await getDoc(doc(db, STAFF_COLLECTION, params.uid));
    if (staffSnap.exists()) {
      const data = { id: staffSnap.id, ...staffSnap.data() } as StaffMember;
      if (data.active) {
        return {
          role: data.role,
          staffMember: data,
          claimedInvite: null,
          roleRequest: null,
        };
      }
      return {
        role: null,
        staffMember: data,
        claimedInvite: null,
        roleRequest: null,
      };
    }
  } catch {
    // Continue to invite / role request check
  }

  // Check if a manager pre-invited this verified email address
  try {
    const inviteQ = query(
      collection(db, STAFF_INVITES_COLLECTION),
      where('email', '==', emailLower),
      where('active', '==', true),
      limit(1)
    );
    const inviteSnap = await getDocs(inviteQ);
    if (!inviteSnap.empty) {
      const inviteDoc = inviteSnap.docs[0];
      const invite = { id: inviteDoc.id, ...inviteDoc.data() } as StaffInvite;
      const newStaffPayload: Record<string, unknown> = {
        uid: params.uid,
        email: params.email,
        role: invite.role,
        inviteId: invite.id,
        active: true,
        updatedBy: params.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      const cleanName = sanitizeOptionalStr(
        params.displayName || invite.displayName,
        100
      );
      if (cleanName) newStaffPayload.displayName = cleanName;

      await setDoc(doc(db, STAFF_COLLECTION, params.uid), newStaffPayload);

      return {
        role: invite.role,
        staffMember: {
          id: params.uid,
          uid: params.uid,
          email: params.email,
          displayName: cleanName,
          role: invite.role,
          inviteId: invite.id,
          active: true,
          updatedBy: params.uid,
        },
        claimedInvite: invite,
        roleRequest: null,
      };
    }
  } catch {
    // No invite claimable; fall through to self-service role request check
  }

  // Check if user has an existing role access request
  try {
    const reqSnap = await getDoc(doc(db, ROLE_REQUESTS_COLLECTION, params.uid));
    if (reqSnap.exists()) {
      return {
        role: null,
        staffMember: null,
        claimedInvite: null,
        roleRequest: { id: reqSnap.id, ...reqSnap.data() } as RoleRequest,
      };
    }
  } catch {
    // Return ungranted state safely
  }

  return {
    role: null,
    staffMember: null,
    claimedInvite: null,
    roleRequest: null,
  };
}

export async function submitRoleRequest(params: {
  uid: string;
  email: string;
  displayName?: string | null;
  requestedRole: StaffRole;
  note?: string;
}): Promise<void> {
  const ref = doc(db, ROLE_REQUESTS_COLLECTION, params.uid);
  const cleanName = sanitizeOptionalStr(params.displayName, 100);
  const cleanNote = sanitizeOptionalStr(params.note, 400);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const updatePayload: Record<string, unknown> = {
        requestedRole: params.requestedRole,
        status: 'pending',
        updatedAt: serverTimestamp(),
      };
      if (cleanName) {
        updatePayload.displayName = cleanName;
      } else {
        updatePayload.displayName = deleteField();
      }
      if (cleanNote) {
        updatePayload.note = cleanNote;
      } else {
        updatePayload.note = deleteField();
      }
      await updateDoc(ref, updatePayload);
      return;
    }

    const createPayload: Record<string, unknown> = {
      uid: params.uid,
      email: clampStr(params.email, 140),
      requestedRole: params.requestedRole,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (cleanName) createPayload.displayName = cleanName;
    if (cleanNote) createPayload.note = cleanNote;

    await setDoc(ref, createPayload);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${ROLE_REQUESTS_COLLECTION}/${params.uid}`
    );
  }
}

export async function fetchTeamManagementAdmin(): Promise<{
  staff: StaffMember[];
  invites: StaffInvite[];
  requests: RoleRequest[];
}> {
  try {
    const [staffSnap, invitesSnap, requestsSnap] = await Promise.all([
      getDocs(query(collection(db, STAFF_COLLECTION), limit(100))),
      getDocs(query(collection(db, STAFF_INVITES_COLLECTION), limit(100))),
      getDocs(query(collection(db, ROLE_REQUESTS_COLLECTION), limit(100))),
    ]);

    return {
      staff: staffSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as StaffMember)
      ),
      invites: invitesSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as StaffInvite)
      ),
      requests: requestsSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as RoleRequest)
      ),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, STAFF_COLLECTION);
  }
}

export async function createStaffInviteAdmin(params: {
  email: string;
  displayName?: string;
  role: StaffRole;
  managerUid: string;
}): Promise<string> {
  const email = clampStr(params.email.toLowerCase(), 140);
  const payload: Record<string, unknown> = {
    email,
    role: params.role,
    active: true,
    invitedBy: params.managerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const cleanName = sanitizeOptionalStr(params.displayName, 100);
  if (cleanName) payload.displayName = cleanName;

  try {
    const docRef = await addDoc(collection(db, STAFF_INVITES_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, STAFF_INVITES_COLLECTION);
  }
}

export async function toggleStaffInviteAdmin(
  inviteId: string,
  active: boolean,
  managerUid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, STAFF_INVITES_COLLECTION, inviteId), {
      active,
      invitedBy: managerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${STAFF_INVITES_COLLECTION}/${inviteId}`
    );
  }
}

export async function removeStaffInviteAdmin(inviteId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, STAFF_INVITES_COLLECTION, inviteId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${STAFF_INVITES_COLLECTION}/${inviteId}`
    );
  }
}

export async function approveRoleRequestAdmin(params: {
  request: RoleRequest;
  assignedRole: StaffRole;
  managerUid: string;
}): Promise<void> {
  const { request, assignedRole, managerUid } = params;
  const staffRef = doc(db, STAFF_COLLECTION, request.uid);
  const reqRef = doc(db, ROLE_REQUESTS_COLLECTION, request.uid);
  try {
    const existingStaff = await getDoc(staffRef);
    const staffPayload: Record<string, unknown> = {
      uid: request.uid,
      email: clampStr(request.email, 140),
      role: assignedRole,
      active: true,
      updatedBy: managerUid,
      updatedAt: serverTimestamp(),
    };
    const cleanName = sanitizeOptionalStr(request.displayName, 100);
    if (cleanName) staffPayload.displayName = cleanName;

    if (existingStaff.exists()) {
      await updateDoc(staffRef, staffPayload);
    } else {
      await setDoc(staffRef, {
        ...staffPayload,
        createdAt: serverTimestamp(),
      });
    }

    await updateDoc(reqRef, {
      status: 'approved',
      requestedRole: assignedRole,
      reviewedBy: managerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `${ROLE_REQUESTS_COLLECTION}/${request.uid}`
    );
  }
}

export async function declineRoleRequestAdmin(
  requestId: string,
  managerUid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, ROLE_REQUESTS_COLLECTION, requestId), {
      status: 'declined',
      reviewedBy: managerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${ROLE_REQUESTS_COLLECTION}/${requestId}`
    );
  }
}

export async function updateStaffMemberAdmin(
  member: StaffMember,
  role: StaffRole,
  active: boolean,
  managerUid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, STAFF_COLLECTION, member.uid), {
      role,
      active,
      updatedBy: managerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `${STAFF_COLLECTION}/${member.uid}`
    );
  }
}

export async function removeStaffMemberAdmin(staffId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, STAFF_COLLECTION, staffId));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${STAFF_COLLECTION}/${staffId}`
    );
  }
}

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const SAFARI_MEDIA_BUCKET = 'safari-media';
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_VIDEO_BYTES = 35 * 1024 * 1024; // 35 MB

function sanitizeExtension(file: File, kind: 'image' | 'video'): string {
  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (kind === 'image') {
    if (['jpg', 'jpeg', 'png', 'webp'].includes(rawExt)) return rawExt;
    if (file.type === 'image/png') return 'png';
    if (file.type === 'image/webp') return 'webp';
    return 'jpg';
  }
  if (['mp4', 'webm', 'mov'].includes(rawExt)) return rawExt;
  if (file.type === 'video/webm') return 'webm';
  if (file.type === 'video/quicktime') return 'mov';
  return 'mp4';
}

function sanitizeBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'safari-clip';
}

export async function uploadSafariMediaFile(
  file: File,
  kind: 'image' | 'video',
  folder: 'scrapbook' | 'stories' | 'covers' | 'tours' | 'destinations' = 'scrapbook'
): Promise<string> {
  if (!supabase) {
    throw new Error(
      'Supabase Storage is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  if (kind === 'image') {
    const extOk = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!ALLOWED_IMAGE_TYPES.has(file.type) && !extOk) {
      throw new Error('Please choose a JPG, PNG, or WebP photo.');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Photo must be 8 MB or smaller.');
    }
  } else {
    const extOk = /\.(mp4|webm|mov)$/i.test(file.name);
    if (!ALLOWED_VIDEO_TYPES.has(file.type) && !extOk) {
      throw new Error('Please choose an MP4, WebM, or MOV video.');
    }
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error('Video clip must be 35 MB or smaller.');
    }
  }

  const ext = sanitizeExtension(file, kind);
  const base = sanitizeBaseName(file.name);
  const rand = Math.random().toString(36).slice(2, 8);
  const objectPath = `${folder}/${Date.now()}-${rand}-${base}.${ext}`;

  const { data, error } = await supabase.storage
    .from(SAFARI_MEDIA_BUCKET)
    .upload(objectPath, file, {
      cacheControl: '31536000',
      contentType: file.type || undefined,
      upsert: false,
    });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('bucket not found') || msg.includes('not found')) {
      throw new Error(
        `Storage bucket "${SAFARI_MEDIA_BUCKET}" was not found in Supabase. Create it as a Public bucket under Storage and allow uploads.`
      );
    }
    if (msg.includes('row-level security') || msg.includes('unauthorized') || msg.includes('permission')) {
      throw new Error(
        `Supabase Storage blocked this upload (RLS policy). Add a Storage policy allowing public uploads to "${SAFARI_MEDIA_BUCKET}".`
      );
    }
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: urlData } = supabase.storage
    .from(SAFARI_MEDIA_BUCKET)
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

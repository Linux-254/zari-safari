export function normalizeWhatsappDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return digits || '254748819975';
}

export interface WhatsappMessageParams {
  name?: string;
  interest?: string;
  timing?: string;
  groupSize?: string;
  notes?: string;
  whatsappNumber?: string;
}

export function buildWhatsappMessage({
  name,
  interest,
  timing,
  groupSize,
  notes,
}: WhatsappMessageParams): string {
  const parts = ['Hello Zane Malik Safaris,'];
  if (name?.trim()) {
    parts.push(`My name is ${name.trim()}.`);
  }
  if (interest?.trim()) {
    parts.push(`I am interested in: ${interest.trim()}.`);
  }
  if (timing?.trim()) {
    parts.push(`Approximate timing: ${timing.trim()}.`);
  }
  if (groupSize?.trim()) {
    parts.push(`Group size: ${groupSize.trim()}.`);
  }
  if (notes?.trim()) {
    parts.push(`Notes: ${notes.trim()}`);
  }
  parts.push('I would like to start planning a route and check availability.');
  return parts.join('\n');
}

export function buildWhatsappUrl(params: WhatsappMessageParams): string {
  const digits = normalizeWhatsappDigits(params.whatsappNumber || '+254748819975');
  const text = encodeURIComponent(buildWhatsappMessage(params));
  return `https://wa.me/${digits}?text=${text}`;
}

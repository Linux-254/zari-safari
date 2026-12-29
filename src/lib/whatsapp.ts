export function normalizeWhatsappDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  return digits || '254748819975';
}

export interface WhatsappMessageParams {
  name?: string;
  email?: string;
  phone?: string;
  tripType?: string;
  interest?: string;
  timing?: string;
  preferredDate?: string;
  groupSize?: string;
  budgetRange?: string;
  stayStyle?: string;
  notes?: string;
  whatsappNumber?: string;
}

export function buildWhatsappMessage({
  name,
  email,
  phone,
  tripType,
  interest,
  timing,
  preferredDate,
  groupSize,
  budgetRange,
  stayStyle,
  notes,
}: WhatsappMessageParams): string {
  const parts = ['Hello Zane Malik Safaris,'];
  if (name?.trim()) {
    parts.push(`My name is ${name.trim()}.`);
  }
  if (email?.trim()) {
    parts.push(`Email: ${email.trim()}`);
  }
  if (phone?.trim()) {
    parts.push(`Phone / WhatsApp: ${phone.trim()}`);
  }
  if (tripType?.trim() && tripType !== 'All') {
    parts.push(`Experience type: ${tripType.trim()}`);
  }
  if (interest?.trim()) {
    parts.push(`Tour / destination of interest: ${interest.trim()}`);
  }
  if (preferredDate?.trim()) {
    parts.push(`Preferred travel date: ${preferredDate.trim()}`);
  } else if (timing?.trim()) {
    parts.push(`Approximate timing: ${timing.trim()}`);
  }
  if (groupSize?.trim()) {
    parts.push(`Travelers: ${groupSize.trim()}`);
  }
  if (budgetRange?.trim()) {
    parts.push(`Estimated budget: ${budgetRange.trim()}`);
  }
  if (stayStyle?.trim()) {
    parts.push(`Stay style: ${stayStyle.trim()}`);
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

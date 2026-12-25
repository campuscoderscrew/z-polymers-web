export const CONTACT_EMAIL = 'info@z-polymers.com';
export const ADDRESS = { street: '110 Canal Street, Suite 103', city: 'Lowell, MA 01852' };

const fields = [
  ['name', 'Name'],
  ['jobTitle', 'Job title'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['intent', "I'd like to"],
  ['interest', 'Application or area of interest'],
  ['message', 'Message'],
] as const;

const text = (data: FormData, key: string) => String(data.get(key) ?? '').trim();

export function contactMessage(data: FormData): string {
  const lines = fields.flatMap(([key, label]) => (text(data, key) ? [`${label}: ${text(data, key)}`] : []));
  lines.push(`Send me product updates: ${data.has('updates') ? 'Yes' : 'No'}`);
  return lines.join('\n');
}

export function mailtoLink(data: FormData): string {
  const subject = `Website: ${text(data, 'intent')}`;
  const body = contactMessage(data).replace(/\r?\n/g, '\r\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

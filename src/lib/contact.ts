export const CONTACT_EMAIL = 'info@z-polymers.com';
export const ADDRESS = { street: '110 Canal Street, Suite 103', city: 'Lowell, MA 01852' };

/** The choices under "I'd like to". A link can pick one with its key, such as /contact?topic=reseller. */
const topics = {
  review: 'Request an application review',
  specs: 'Ask for the latest specifications',
  fiber: 'Ask about Tullomer fiber',
  'z-cad': 'Hear about desktop Z-CAD',
  reseller: 'Become a reseller',
  other: 'Something else',
};
export const topicKeys = Object.keys(topics);
export const intents = Object.values(topics);

/** The choice for a link's topic. An unknown or missing topic gets the first one. */
export const intentFor = (topic: string | null) => new Map(Object.entries(topics)).get(topic ?? '') ?? intents[0];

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

const subjectLine = (data: FormData) => `Website: ${text(data, 'intent')}`;

export function mailtoLink(data: FormData): string {
  const body = contactMessage(data).replace(/\r?\n/g, '\r\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectLine(data))}&body=${encodeURIComponent(body)}`;
}

/**
 * Posts the answers to a form service as JSON. True only when the service itself confirms.
 * The JSON check matters: on a single-page site, a mistyped address can answer "200 OK" with the home page.
 */
export async function sendContact(endpoint: string, data: FormData, post: typeof fetch = fetch): Promise<boolean> {
  const answers = Object.fromEntries(fields.map(([key]) => [key, text(data, key)]));
  try {
    const response = await post(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ subject: subjectLine(data), ...answers, updates: data.has('updates') }),
      signal: AbortSignal.timeout(15_000),
    });
    return response.ok && (response.headers.get('content-type') ?? '').includes('json');
  } catch {
    return false;
  }
}

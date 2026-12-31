export const CONTACT_EMAIL = 'info@z-polymers.com';
export const ADDRESS = { street: '110 Canal Street, Suite 103', city: 'Lowell, MA 01852' };

/** The choices under "I'd like to". A link can pick one with its key, such as /contact?topic=reseller. */
const topics = {
  review: 'Request an application review',
  information: 'Get more information about Tullomer',
  sample: 'Ask about a sample for testing',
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

/** How long to wait for the form service before telling the visitor it didn't work. */
const GIVE_UP_AFTER_MS = 15_000;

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
 * Posts the answers to a form service as JSON. True only when the service itself confirms:
 * a 2xx status and a JSON body with "success" or "ok" set to true (some services write it as text).
 * The status alone isn't enough. Services can answer 200 with { "success": false }, and a mistyped address can
 * answer 200 with the home page. Anything unclear counts as not sent, so no visitor trusts a lost message.
 */
export async function sendContact(endpoint: string, data: FormData, post: typeof fetch = fetch): Promise<boolean> {
  const answers = Object.fromEntries(fields.map(([key]) => [key, text(data, key)]));
  try {
    const response = await post(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ subject: subjectLine(data), ...answers, updates: data.has('updates') }),
      signal: AbortSignal.timeout(GIVE_UP_AFTER_MS),
    });
    if (!response.ok) return false;
    const reply: { success?: unknown; ok?: unknown } = await response.json();
    const verdicts = [reply.success, reply.ok].filter((verdict) => verdict !== undefined).map(String);
    return verdicts.length > 0 && verdicts.every((verdict) => verdict === 'true');
  } catch {
    return false;
  }
}

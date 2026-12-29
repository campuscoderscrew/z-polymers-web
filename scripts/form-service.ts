/**
 * Stops the build when the contact form would send to an address the browser blocks.
 * Two settings must agree: VITE_CONTACT_ENDPOINT on the host, and connect-src in vercel.json.
 * When they don't, every message fails, and only visitors notice.
 */
import type { Plugin } from 'vite';
import vercel from '../vercel.json' with { type: 'json' };

const header = vercel.headers[0].headers.find(({ key }) => key === 'Content-Security-Policy')?.value ?? '';

/** Each rule in the Content-Security-Policy, with the addresses it allows. */
export const policy = new Map(
  header.split(';').map((rule): [string, string[]] => {
    const [name, ...sources] = rule.trim().split(/\s+/);
    return [name, sources];
  }),
);

/** What is wrong with the form's address, or undefined when it will work. */
export function formServiceProblem(endpoint: string | undefined, rules = policy): string | undefined {
  if (!endpoint) return undefined;
  if (/^\/(?!\/)/.test(endpoint)) return undefined; // An address on this site.
  if (!/^https:\/\/[^/]/.test(endpoint)) return `VITE_CONTACT_ENDPOINT is "${endpoint}". It must start with https://.`;
  const { origin } = new URL(endpoint);
  if (rules.get('connect-src')?.includes(origin)) return undefined;
  return `The browser will block the contact form. In vercel.json, add connect-src 'self' ${origin}; to the Content-Security-Policy.`;
}

export default function checkFormService(): Plugin {
  return {
    name: 'check-form-service',
    apply: 'build',
    configResolved({ env }) {
      const problem = formServiceProblem(env.VITE_CONTACT_ENDPOINT);
      if (problem) throw new Error(problem);
    },
  };
}

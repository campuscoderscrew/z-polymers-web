export default function middleware(request: Request): Response | undefined {
  if (process.env.SITE_LIVE === 'true') return undefined;

  const password = process.env.SITE_PASSWORD;
  const [scheme, encoded = ''] = (request.headers.get('authorization') ?? '').split(' ');
  if (password && scheme === 'Basic') {
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    if (decoded.slice(decoded.indexOf(':') + 1) === password) return undefined;
  }

  return new Response('This preview is private.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Z-Polymers preview"', 'X-Robots-Tag': 'noindex' },
  });
}

export const config = { runtime: 'nodejs' };

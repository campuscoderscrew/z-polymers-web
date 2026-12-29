# Handoff guide

How to update z-polymers.com after the Campus Coders Crew team hands it over. Setup steps and coding rules are in the [README](../README.md).

## What the site is

- Static pages built with React, TypeScript, Tailwind CSS and Vite. There is no WordPress, PHP, database, login or plug-in.
- `npm run build` turns the code into the `dist/` folder. That folder is the whole website and can go on any static host that sends unknown addresses to `index.html`. Two things do **not** travel inside that folder: the preview password (`middleware.ts`) and the security headers (`vercel.json`). Both run only on Vercel, so a build served from anywhere else has no password and no security headers. Deploy to Vercel until launch — see "Private test site (Vercel only)" below.
- The site loads video thumbnails and videos from YouTube. Everything else, fonts included, comes from the site itself.

## Keep it up to date

- Every month, run `npm audit` and `npm outdated`. Update with `npm update`, then run the checks under "Publish a change".
- The published pages keep working if nobody updates the packages. The packages matter when someone rebuilds the site.

## Add a news post

1. Create `src/content/news/your-post-title.md`. The file name becomes the address: `/news/f/your-post-title`.
2. Start it with this block, then write paragraphs with a blank line between them. A line starting with `## ` is a heading.

   ```
   ---
   title: Post title
   date: 2027-01-15
   summary: One sentence for the card and for search results.
   ---
   ```

3. Add the file only when the post is ready and you have permission to publish it. Everything in that folder is public.

Links, lists and images inside a post are not supported yet.

## Change a spec number

Every number lives in `src/data/tullomer.json`. Change it there and every page updates.

- `method` is the test method shown beside the number.
- `source` marks a number the data sheet does not back yet. The spec table shows it as "Unconfirmed". Delete the field once it's confirmed.
- `reinforcement` and `chemicalResistance` feed the Z-CAD chart and the chemical lookup.
- Printer profiles and print settings are not kept here. The site links to z-cad.com for them.

## Change other content

| What | File |
| --- | --- |
| Downloads | `src/components/material/DownloadsList.tsx` (put files in `public/downloads/`) |
| Videos | `src/components/material/VideoSection.tsx` (the YouTube ID is the part after `v=`) |
| Applications and photos | `src/components/pages/ApplicationCards.tsx` |
| Resellers | `src/components/pages/ResellerList.tsx` |
| Contact email and street address | `src/lib/contact.ts` |
| Notice bar | `src/components/shared/NoticeBar.tsx` |

## Publish a change

1. Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`. All must pass. GitHub runs the same checks on every push, and every Monday to catch new security problems in the packages.
2. Open a pull request. The host adds a preview link.
3. Merge to `main`. The host builds and publishes the site.

## Private test site (Vercel only)

`middleware.ts` puts a password on every page and file, but it is a Vercel middleware and runs **only on Vercel**. The security headers in `vercel.json` (the Content-Security-Policy and the rest) are Vercel-only too. So deploy the site to Vercel, and nowhere else, until launch.

Why this matters: a build served from any other host (GitHub Pages, S3, a plain file server, or even a local `npm run preview`) has **no password and no security headers**, which would put the whole work-in-progress site online, public and unprotected. This repo deliberately ships no `netlify.toml` or other host config, so Vercel is the only wired-up target. If the team ever moves to a different host — leadership asked us to consider one — that host must first be given its own password gate **and** the same security headers. Copying `vercel.json` alone is not enough, because the password lives in `middleware.ts`, not in the headers.

1. Import the repository into a Vercel account that Z-Polymers owns.
2. Add an environment variable `SITE_PASSWORD` for Preview and Production, then deploy.
3. Open the link. Any username works with that password.

The site stays locked until `SITE_LIVE` is set to `true` for Production. Set it only after Z-Polymers approves that version in writing.

## Handover

1. Z-Polymers creates a GitHub organization it owns.
2. The team transfers the repository in GitHub under Settings, then Transfer ownership. The full history moves with it.
3. Z-Polymers makes the repository private and gives Vik Sharma admin access.
4. Vik publishes one small change alone, using this guide, before the handover date.
5. The team's access is removed.

Z-Polymers publishes the site from its own accounts. The team never needs the GoDaddy login or any other Z-Polymers password.

Handover date: to be agreed with Z-Polymers. If the site isn't ready by then, the current GoDaddy site stays up.

## Before launch

Waiting on Z-Polymers:

- [ ] Updated printing guide PDF. The June 2025 edition gives a 230 °C heat deflection temperature, so its row in `DownloadsList.tsx` says "Coming soon".
- [ ] Lund University outgassing article PDF, with permission to host it.
- [ ] Handout on the two types of Tullomer printing.
- [ ] Test data for the 100 GHz claim. It is not shown on the site.
- [ ] Permission to repost the ASME and Textile Technology Source articles. Both are kept out of the repository and the site. Once approved, put each file in `src/content/news/`.
- [ ] Test behind "6 times stronger than steel" (fiber page).
- [ ] Decide whether the contact form's email-app handoff is enough, or whether to pay for a form service.

On launch day, after written approval:

- [ ] Remove the notice bar.
- [ ] Set `SITE_LIVE` to `true` for Production and redeploy.
- [ ] Vik Sharma or Daryl Crockett signs in to GoDaddy and points the website DNS records at the new host. Leave the email (MX) records alone. The domain can stay registered at GoDaddy or move to another registrar later.
- [ ] Keep the current GoDaddy site until the new one has run without problems, so the DNS change can be undone.
- [ ] Check `/product-info` and `/news`, which redirect from the old site.

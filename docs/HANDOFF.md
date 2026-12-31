# Handoff guide

How to update z-polymers.com after the Campus Coders Crew team hands it over. Setup steps and coding rules are in the [README](../README.md).

## What the site is

- Static pages built with React, TypeScript, Tailwind CSS and Vite. There is no WordPress, PHP, database, login or plug-in.
- `npm run build` turns the code into the `dist/` folder. That folder is the whole website and can go on any static host that opens `/material` from `material.html` (Vercel does, through `cleanUrls`) and sends unknown addresses to `404.html`. Two things do **not** travel inside that folder: the preview password (`middleware.ts`) and the security headers (`vercel.json`). Both run only on Vercel, so a build served from anywhere else has no password and no security headers. Deploy to Vercel until launch — see "Private test site (Vercel only)" below.
- The site loads video thumbnails and videos from YouTube. Everything else, fonts included, comes from the site itself.

## How pages load

Home is part of the main script. Every other page is its own small file, loaded when someone opens it (`lazy` in `src/router.tsx`). The build also names that file in the page's HTML, so the browser fetches both at once.

We measured whether that is worth keeping. Time until the first words show, middle of 15 loads:

| First page opened | One big script | Separate files | Separate files, named in the HTML |
| --- | --- | --- | --- |
| Home | 1.39 s | 1.30 s | 1.29 s |
| Filament | 1.38 s | 1.48 s | 1.34 s |
| Contact | 1.31 s | 1.39 s | 1.23 s |

Separate files alone made Home faster and every other page slower, because the browser learned about the second file only after it had run the first. Naming it in the HTML removes that wait, so the third column is what the site does now.

The numbers are from December 31, 2026, in Chrome with a simulated slow phone (1.6 Mbps, 150 ms delay, a processor 4 times slower). Real visits will differ.

## Keep it up to date

- Every month, run `npm audit` and `npm outdated`. Update with `npm update`, then run the checks under "Publish a change".
- The published pages keep working if nobody updates the packages. The packages matter when someone rebuilds the site.

## Add a news post

1. Create `src/content/news/your-post-title.md`. The file name becomes the address: `/news/f/your-post-title`.
2. Start it with this block, then write paragraphs with a blank line between them. A line starting with `## ` is a heading.

   ```text
   ---
   title: Post title
   date: 2027-01-15
   summary: One sentence for the card and for search results.
   ---
   ```

3. Add the file only when the post is ready and you have permission to publish it. Everything in that folder is public.

To send people to the full story, add two more lines to the block: `link: https://…` and `linkLabel: Listen at ASME`. They become a button under the post.

To link words inside a paragraph, write `[the words](https://…)`. A bare address isn't allowed, because a long one breaks in the middle of a word on a phone. Lists, bold text and images inside a post are not supported yet. `npm run check` stops a post that uses them.

## Titles and link previews

Apps that show a preview of a shared link read only the page's HTML file. The build writes one per page, with the title and description from the `<Seo>` tag in that page's file under `src/pages/`, or from the block at the top of a news post.

- Write the title and description as plain text in quotes. A page without them fails `npm test`.
- Every preview uses the picture `public/og-image.png`. It appears once the site is live at z-polymers.com, because previews can't pass the password.
- Unknown addresses get `404.html`.
- The build also writes `sitemap.xml`, the list of pages for search engines.

## Old addresses

Search engines and other sites link to pages of the previous z-polymers.com. Every one of them still opens something. The redirects are in `vercel.json`, and `src/lib/oldAddresses.ts` repeats the ones that stay on this site.

The ASME and Textile Technology Source articles can't be reposted yet, so their old addresses open the publisher's page. When a post is added for one of them, delete its redirect. `npm test` stops a redirect that hides a page.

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
| Main data sheet | `src/lib/downloads.ts` (also used by Home and the footer) |
| Pictures | `public/images/`, under 500 KB and without camera details. `npm run check` tells you |
| Videos | `src/components/material/VideoSection.tsx` (the YouTube ID is the part after `v=`) |
| Applications and photos | `src/components/pages/ApplicationCards.tsx` |
| Resellers | `src/components/pages/ResellerList.tsx` |
| Contact email and street address | `src/lib/contact.ts` |
| Home's featured applications | `src/components/pages/ApplicationCards.tsx` (`featured: true`) |
| Company origin and partners | `src/components/shared/OriginStory.tsx` |
| Sample offer | `src/components/pages/SampleOffer.tsx` |
| Notice bar | `src/components/shared/NoticeBar.tsx` |

## Replace a PDF

1. Put the new file in `public/downloads/` and change its row in `src/components/material/DownloadsList.tsx`. For the main data sheet, change the address in `src/lib/downloads.ts` too.
2. Run `npm run check:pdfs`. It compares the numbers in the PDF with the site, and stops if the PDF is marked confidential.

## Contact form

Without a form service, the form opens a ready-to-send message in the visitor's email app. To send from the page instead:

1. Choose a form service that accepts a JSON `POST` and answers with JSON containing `"success": true` or `"ok": true`. Set it to deliver to the contact inbox.
2. On the host, add the environment variable `VITE_CONTACT_ENDPOINT` with the form's address, then redeploy. The address is visible to anyone who opens the site, so never put a password or secret key in it.
3. In `vercel.json`, add `connect-src 'self' https://the-service's-domain;` to the Content-Security-Policy. Without it, the browser would block every message, so the build stops and names the line to add.
4. Send yourself a test message. Check that it reaches the inbox and that the page says "Message sent". If it arrives but the page says it didn't send, the service confirms in other words: adjust `sendContact()` in `src/lib/contact.ts`.

A link can choose the reason for the visitor: `/contact?topic=reseller` opens the form on "Become a reseller". The topics are listed in `src/lib/contact.ts`.

If the service is down or doesn't clearly confirm, the form keeps the visitor's answers and offers the email instead.

## Publish a change

1. Run `npm run lint`, `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`. All must pass. GitHub runs the same checks on every push, and every Monday to catch new security problems in the packages.
2. Open a pull request. The host adds a preview link.
3. Merge to `main`. The host builds and publishes the site.

## Private test site (Vercel only)

`middleware.ts` puts a password on every page and file, but it is a Vercel middleware and runs **only on Vercel**. The security headers in `vercel.json` (the Content-Security-Policy and the rest) are Vercel-only too. So deploy the site to Vercel, and nowhere else, until launch.

Why this matters: a build served from any other host (GitHub Pages, S3 or a plain file server) has **no password and no security headers**, which would put the whole work-in-progress site online, public and unprotected. This repo deliberately ships no `netlify.toml` or other host config, so Vercel is the only wired-up target. If the team ever moves to a different host — leadership asked us to consider one — that host must first be given its own password gate **and** the same security headers. Copying `vercel.json` alone is not enough, because the password lives in `middleware.ts`, not in the headers.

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
- [ ] Handout on the two types of Tullomer printing. Received Dec 23. It names a partner's demo and a personal email address, so ask for a clean copy before hosting it.
- [ ] Chemical resistance PDF without the "Confidential" footer.
- [ ] Confirm "1/6 the weight of steel". The data sheet's density works out to about 18%.
- [ ] Minimum nozzle and bed temperatures for pure Tullomer. The product guide and data sheet differ.
- [ ] Confirm which application photos show pure Tullomer: the wing section, and one gear on its own.
- [ ] Original photos for the seven application cards without one, and a team or lab photo.
- [ ] Which data sheet to publish: Rev 1.8, or the one-page version.
- [ ] Test data for the 100 GHz claim. It is not shown on the site.
- [ ] Permission to repost the ASME and Textile Technology Source articles. Both are kept out of the repository and the site. Once approved, put each file in `src/content/news/`.
- [ ] Test behind "6 times stronger than steel" (fiber page).
- [ ] Choose a form service, or keep the email-app handoff. See "Contact form" above.
- [ ] Confirm the Careers page, and which inbox gets the résumés. It uses the info inbox for now.
- [ ] Is the Tullomer Performance Challenge still open? The previous site's home page links to its entry form. This site doesn't mention it.

On launch day, after written approval:

- [ ] Run `npm run check:launch`. It lists everything above that is still open, and every known problem.
- [ ] Remove the notice bar.
- [ ] Set `SITE_LIVE` to `true` for Production and redeploy.
- [ ] Vik Sharma or Daryl Crockett signs in to GoDaddy and points the website DNS records at the new host. Leave the email (MX) records alone. The domain can stay registered at GoDaddy or move to another registrar later.
- [ ] Keep the current GoDaddy site until the new one has run without problems, so the DNS change can be undone.
- [ ] Open the old addresses listed in `tests/old-site.test.ts` on the live site, above all the one with a ™ in it.
- [ ] Give the new `sitemap.xml` to Google Search Console, if Z-Polymers uses it.

# Z-Polymers — Frontend Repository

Welcome to CCC's frontend codebase for the Z-Polymers website. Z-Polymers makes Tullomer™, sold as 3D printing filament and as fiber. This project is built by Team Cookiecutter using React, TypeScript, Vite, and Tailwind CSS.

## Tech Stack

- Frontend Framework: React (with TypeScript)
- Build Tool: Vite
- Styling: Tailwind CSS
- Routing: React Router
- Icons: lucide-react
- Browser Tests: Playwright

## Local Setup Instructions

Follow these steps to run the project locally on your machine. You need Git, Google Chrome, and the current LTS version of Node.js.

1. Clone the Repository

   ```bash
   git clone https://github.com/campuscoderscrew/z-polymers-web.git
   cd z-polymers-web
   ```

2. Install Dependencies

   ```bash
   npm install
   ```

3. Run the Development Server

   ```bash
   npm run dev
   ```

The app will be live at http://localhost:4321

## Creating Your Page (For Assigned Task)

Each developer is assigned a page (for example: Applications, Contact, etc.).

To create or edit your page:

1. Navigate to `src/pages/`
2. Open the file that matches your task (e.g., `src/pages/Applications.tsx`)
3. Build your component using Tailwind CSS and React
4. Preview your changes at http://localhost:4321/[your-route]

For a new page, add its route to `src/router.tsx`. If it belongs in the menu, add it to `src/components/nav.ts` too.

Do not forget to import any shared components from `src/components/` if needed.

## GitHub Workflow (Issues, Branches, and Pull Requests)

We use GitHub Issues, Branches, and Pull Requests to organize and review code contributions.

Step-by-step process:

1. Create a New Branch

   Use the format: your-name/page-name

   ```bash
   git checkout main
   git pull
   git checkout -b guillaume/applications
   ```

2. Make Changes Locally

   Work only on your assigned task. Follow the [brand guide](BRAND.md) and naming conventions.

3. Check Your Work

   ```bash
   npm run lint
   npm run check
   npm test
   npm run build
   npm run test:e2e
   ```

4. Push to Your Branch

   ```bash
   git add .
   git commit -m "Add photos to Applications page"
   git push -u origin guillaume/applications
   ```

5. Create a Pull Request

   - Go to GitHub
   - Click "Compare & pull request"
   - Add a descriptive title and summary
   - Assign the team lead as reviewer
   - Submit the PR

6. Wait for Review

   Your changes will be reviewed. If approved, they will be merged into the main branch. If changes are requested, make the edits and resubmit.

Important: Do not push directly to main. Always create a separate branch and submit a pull request.

## Automatic Checks

| Command | What it catches |
| --- | --- |
| `npm run lint` | Code mistakes and accessibility problems in one file, such as a form that sends nothing |
| `npm run check` | Type errors, brand rules, pages that disagree with each other or with `src/data/tullomer.json`, and files that shouldn't be here |
| `npm run check:pdfs` | PDFs that disagree with the site (needs `pdftotext`) |
| `npm run check:launch` | Everything still open before launch |

GitHub runs these on every push, and also looks for passwords in the history and broken formatting in the docs. On Mondays it checks that links to other sites still work.

Old problems are listed in `scripts/known-problems.json` and `eslint-suppressions.json`. A new problem fails the check. When you fix an old one, the check asks you to take it off the list: delete its line, or run `npx eslint . --prune-suppressions`. Never add a line to get a pull request through without telling the reviewer why.

To run the quick checks before every commit, turn them on once:

```bash
git config core.hooksPath .githooks
```

## Best Practices

- Keep your commits small and descriptive
- Use the brand colors and text styles from [BRAND.md](BRAND.md), not hex codes
- Read every Tullomer number from `src/data/tullomer.json`, never type it into a page
- Use the cream color only for "Where to buy"
- Check your page in light and dark mode, and at 375px phone width
- Use semantic and accessible HTML, with alt text on images
- Give every page a title and description with `<Seo>`

## Questions?

Reach out on Discord, or comment on your GitHub pull request if you have any questions about setup, tasks, or coding style.

To update, publish or launch the site, see the [handoff guide](docs/HANDOFF.md).

# Xuemoua Yongchue portfolio

A personal portfolio website in Lao and English, with a contact form, a CV page, a downloadable A4 PDF and an admin page for editing the text. It is built with Next.js (App Router), TypeScript and Tailwind CSS. The website and the PDF read the same file, `content/portfolio.json`.

## Run it

You need Node.js 22.18 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build |
| `npm start` | Serves the production build |
| `npm run admin:setup` | Creates the admin account, or sets a new password |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Checks the TypeScript types |

The build downloads the Google fonts, so it needs internet access. Visitors get the fonts from your own site.

## Languages

The site opens in Lao. The round flag button in the header changes the language and keeps the page and the section.

| | Lao | English |
| --- | --- | --- |
| Home page | `/` | `/en` |
| CV page | `/cv` | `/en/cv` |
| PDF | `/api/cv/lo` | `/api/cv/en` |

- Your own text is in `content/portfolio.json`. Every text that needs a translation has two values: `{ "lo": "…", "en": "…" }`. Names of products and companies that are the same in both languages have one value.
- Menu names, buttons, form messages and PDF headings are in `src/i18n/text.ts`, once per language.
- The admin page is in Lao and edits both languages.

## Change the content

All text is in `content/portfolio.json`. Edit it on the admin page, or in a text editor. The pages, PDF, page metadata and structured data all read from it.

### Admin page

1. Run `npm run admin:setup` and choose a password. The command saves the account in `content/admin.json`. Git ignores that file.
2. Start the site and open `/admin`.
3. Log in with the phone number or the email address, change the text, and select ບັນທຶກ (Save).

Each text has a Lao box (ລາວ) and an English box (ອັງກິດ). Fill in both: a save with an empty box is refused.

A save checks every field, writes `content/portfolio.json`, and rebuilds the pages and both PDFs on the next visit. The version from before the save stays in `content/portfolio.previous.json`.

The admin page needs a server that can write files:

- Your own computer: edit there, then commit `content/portfolio.json` and deploy. This works for every host.
- Your own server: edit on the live site. Set `CONTENT_DIR` to a folder outside the release, or the next deploy replaces what you saved.
- Netlify and Vercel: the live site cannot keep files, so `/admin` cannot save there. Edit on your computer and deploy.

If you forget the password, run `npm run admin:setup` again. It ends every login.

### Edits that need the files

If you edit the JSON file by hand, run a new build. The build stops and names the field when a value is wrong.

- Profile photos: `person.photo.src` is the head-and-shoulders photo for the PDF and the link preview image. Keep its shape near 3:4. `person.photo.cutout` is the photo with a transparent background for the website. When you replace it, update `alt` in both languages, `width` and `height`. If the new photo is framed differently, also adjust the relief in `src/features/scene/portrait.ts`, which follows the head and the crossed arms.
- Project image: put the file in `public/images`, then add `"image": { "src", "alt", "width", "height" }` to the project. Until a project has an image, the site shows the 3D model named in `drawing`.
- Skill bars: `level` sets the bar length in the PDF, from 0 to 1. The values were measured from the Word template.
- New section in the menu: add it to `src/data/navigation.ts`, and its name in both languages to `src/i18n/text.ts`. The first file also sets which sections are tabs in the bottom bar on phones. The others open from "More" (ເພີ່ມເຕີມ).
- New kind of value: add it to `src/types/portfolio.ts`, `src/lib/content/schema.ts` and `src/features/admin/panels.tsx`.

## 3D scene

The home page has one WebGL canvas, built with three.js. It shows the large word, the photo, the technology logos and the project models.

- `src/features/scene/stage.ts` runs the animation. The 3D objects follow normal HTML elements marked with `data-anchor`, `data-logo` and `data-model`, so you change the layout in the page and the scene follows.
- `src/features/scene/models.ts` holds the four project models.
- `src/features/scene/materials.ts` holds the colours and lighting of the scene for each theme. If you change the mint or amber in `src/app/globals.css`, change it there too.
- The word behind the photo is set in `src/data/scene.ts`, once per language. A new letter also needs its outline in `letter-outlines.ts`.
- A new skill gets a 3D logo when its name is in `src/components/ui/brand-paths.ts`. Without one it shows a flat icon.

The scene loads after the page and stops when it is off screen. Visitors who ask for less motion, or whose browser has no WebGL, get the flat photo, icons and drawings.

The first visit is dark. The sun and moon button in the header changes the theme, and the browser remembers the choice for the whole site, `/admin` included. On `/admin` the button is in the account menu. Both colour sets are at the top of `src/app/globals.css`, and the colour of the browser bar on phones is in `src/lib/theme.ts`.

## Configuration

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public address of the site, for example `https://example.com`. Used for canonical links, the sitemap, `robots.txt` and social previews. If empty, the website address in the content file is used. |
| `RESEND_API_KEY` | Optional. Key from [Resend](https://resend.com) that lets the contact form send email. Keep it secret. |
| `CONTACT_FROM` | Sender address on a domain you verified in Resend. Needed together with the key. |
| `CONTACT_TO` | Where messages go. If empty, the email address in the content file is used. |
| `CONTENT_DIR` | Optional. Folder for `portfolio.json` and `admin.json`. If empty, `content` is used. |

Set the values before `npm run build`, and keep the contact values and `CONTENT_DIR` set while the server runs.

Copy `.env.example` to `.env.local` to set it on your computer.

## Contact form

Without the Resend values, the form checks the fields and opens the visitor's own email app with the message filled in. With them, it posts to `/api/contact`, which sends the email.

## CV and PDF

- `src/features/resume/cv-document.tsx` holds the PDF layout. Its sizes, colours and the Poppins font of the English version come from the original Word file. The Lao version uses Noto Sans Lao.
- `/api/cv/lo` and `/api/cv/en` serve the PDFs. They are rendered during the build and after each save, and then served as static files.
- `/cv` and `/en/cv` draw those same PDFs in the browser with pdf.js, so the preview and the download always match.
- Long content continues on extra pages, and an entry is never split between two pages.

The PDF contains your date of birth, and anyone with the site address can download it. The website pages do not show it, and search engines are told not to index the PDF. The referees from the original CV are left out. To print them, add them under "ສະເພາະ CV" (CV only) on the admin page.

### Lao font in the PDF

The PDF library cannot place Lao vowels and tone marks above and below a letter. `public/fonts/NotoSansLao-CV-*.ttf` solves this: each letter and its marks are one glyph. The font has every normal Lao combination, so a text change needs no new font. To build it again, see `scripts/lao-pdf-font`.

The link preview image has the same limit, so `src/features/home/preview-image.tsx` draws its text as outlines.

## Security

`next.config.ts` sets the Content Security Policy and the other security headers. The policy allows only this site's own files. It permits inline scripts because static Next.js pages need them.

Visitors can send input in two places: the contact form and the login on `/admin`.

`/api/contact` checks the origin, content type and size of each request, validates every field, sends plain text only, and ignores bots that fill in a hidden field. It accepts 5 requests an hour from one address and 60 in total. The counts are kept in memory, so each server instance has its own.

The per-visitor limit reads the `X-Forwarded-For` header. Vercel sets it for you. On your own server, make the proxy overwrite that header instead of passing on what the visitor sent.

### Admin login

- The values follow the TechSole Auth Standard and are in `src/lib/admin/policy.ts`: 5 wrong passwords lock the account for 15 minutes, and 10 minutes without activity end the login.
- `admin.json` holds a scrypt hash, not the password.
- Logins and the lock are in memory. A restart logs everyone out and clears the lock. Run the site as one process, not as a cluster.
- Every action checks the login on the server. The cookie is for `/admin` only, and scripts cannot read it.
- Saved links must start with `http://` or `https://`, and React escapes all text.
- Use HTTPS on a public server. The password travels with the login request.

There is one account. Codes by SMS, WhatsApp or email, an authenticator app and login notifications are not built.

## Deploy

Vercel or Netlify: import the repository, set `SITE_URL`, and deploy with the default settings. Edit the content on your computer, because `/admin` cannot save on these hosts.

Your own server:

```bash
npm ci
export SITE_URL=https://example.com CONTENT_DIR=/var/lib/portfolio
npm run admin:setup
npm run build
npm start -- -p 3000
```

Run `admin:setup` on the first deploy only. Keep the process running with a manager such as systemd or pm2, and put a reverse proxy with HTTPS in front of it.

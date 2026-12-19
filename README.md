# 1000brains

Portfolio website and content management system for **Prof. Sameer Sahasrabudhe**, Professor of Practice in Design at IIT Gandhinagar.

The site is built around the idea of *"10 traits, 1 digital identity"*: designer, film-maker, animator, EdTech researcher, professor, blogger, speaker, percussionist, ideator and calligrapher. Each public section shows one side of that work. Everything on the site can be edited from a password-protected admin dashboard.

## Tech stack

| Area | Package | Version |
|---|---|---|
| Framework | [Next.js](https://nextjs.org) (App Router, Turbopack) | 16.5.1 |
| UI | React / React DOM | 19.3.1 |
| Language | TypeScript | 6.0.3 |
| Styling | Tailwind CSS (with `@tailwindcss/postcss`) | 4.3.5 |
| Theming | `next-themes` (light/dark mode) | 0.4.6 |
| Animation | `framer-motion` | 15.0.2 |
| Icons | `lucide-react` | 1.89.0 |
| Class utilities | `clsx` / `tailwind-merge` | 2.1.1 / 3.7.3 |
| Database | MongoDB with Mongoose | 9.13.4 |
| Authentication | NextAuth (Auth.js) v5, credentials login | 5.0.0-beta.32 |
| Linting | ESLint with `eslint-config-next` | 10.16.0 / 16.5.1 |
| Blog | WordPress REST API | — |

Versions were last updated in December 2026. `package.json` and `package-lock.json` are the source of truth.

> **Next.js 16 note:** this version has breaking changes from earlier ones. For example, middleware is now called *proxy* (`src/proxy.ts`). Check `node_modules/next/dist/docs/` before relying on older Next.js knowledge.

### Notes on dependency versions

- **Next.js, React, React DOM and `eslint-config-next` are pinned to exact versions.** This keeps the code in step with the Next.js docs bundled in `node_modules/next/dist/docs/`. Upgrade them together.
- **NextAuth stays on the v5 beta.** npm's `latest` tag for `next-auth` still points to the old v4, so `npm install next-auth@latest` would *downgrade* it. Upgrade with `npm install next-auth@beta`.
- **TypeScript stays on 6.0.x.** TypeScript 7 (the native Go compiler) isn't supported yet by `eslint-config-next` (which requires `typescript <6.1.0`) or by the tooling Next.js uses for type checking.
- **`@types/node` 26 matches Node.js 26.** If you deploy on an older Node.js runtime, avoid Node APIs that don't exist there.

## Getting started

### Prerequisites

- Node.js 20.9 or newer (required by Next.js 16). Development uses Node.js 26.
- A MongoDB database (local, or a hosted one such as MongoDB Atlas)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the template and fill it in. `.env.local` is git-ignored; `.env.example` is the committed template with every variable explained.

```bash
cp .env.example .env.local
```

The variables:

```bash
# MongoDB connection string
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>

# Admin login for /admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-strong-password

# Secret used to sign login sessions. Generate one with: npx auth secret
AUTH_SECRET=

# Only needed when self-hosting (not on Vercel), so Auth.js trusts your domain
# AUTH_TRUST_HOST=true

# The WordPress blog: its latest posts appear on /global-classroom, and its
# pages can be imported from Admin → Import (optional)
WORDPRESS_URL=https://ssameers.wordpress.com

# Vercel Blob token, for image uploads in the admin (optional). Create a Blob
# store in the Vercel project (Storage tab); Vercel then sets this for you.
# BLOB_READ_WRITE_TOKEN=
```

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | Database connection. Without it, pages show only the default headings and no content. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Yes, for admin | The single admin account. |
| `AUTH_SECRET` | Yes | Signs session cookies. |
| `AUTH_TRUST_HOST` | When self-hosting | Admin login fails without it (or `AUTH_URL`) outside Vercel. |
| `WORDPRESS_URL` | No | The WordPress blog, for the latest posts and the page import. WordPress.com sites are read through `public-api.wordpress.com` automatically. |
| `BLOB_READ_WRITE_TOKEN` | No | Enables image uploads in the admin (Vercel Blob). Without it, images can still be added by pasting a link. |

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Add starter content (optional)

Log in at [`/admin/login`](http://localhost:3000/admin/login) and open **Import**:

- **Site setup** creates the default menu and the 10 traits if they are missing.
- **Pages from WordPress** imports pages (Films, Talks, Publications, …) from `WORDPRESS_URL` as draft Pages.
- **Old built-in sample content** copies the sample films, projects, courses, research, testimonials and talks the site used to show into the admin as drafts. Some of it is placeholder text: check each item before publishing it.

Everything imported starts as a **draft** and stays hidden until it is published.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm outdated` | List dependencies with newer versions (see the version notes above before upgrading) |

## Site map

### Public pages

| Route | Content |
|---|---|
| `/` | Hero with typing animation, the 10 traits, portfolio sections and impact statistics |
| `/visual-narrative` | Films, 3D visualization and calligraphy |
| `/edtech-lab` | Learner-centric MOOC design framework and research papers |
| `/global-classroom` | MOOCs, learner testimonials and latest blog posts |
| `/interdisciplinary` | Talks, workshops, percussion and ideation |
| `/about` | Biography, milestones, PhD scholars and a contact form |
| `/pages/[slug]` | Rich pages written in the admin or imported from WordPress |

### Admin dashboard

Everything under `/admin` requires login. All site content is edited here:

- **Page Text**: the headings, introductions, timeline, cards and other text blocks of every page. The editable blocks and their starting wording are defined in `src/lib/page-content.ts`.
- **Pages**: long-form pages with their own address (`/pages/<slug>`). Link one from **Navigation** to put it in the menu.
- **Films, Projects, Courses, Research, Testimonials, Talks**: the content lists. Each item can be a **draft** (hidden from the public site and the public API) or **published**.
- **Traits, Navigation, Settings** (bio, photo, hero text, impact numbers, PhD scholars, social links, CV), **Messages** (contact form) and **Import**.

Rich text is written in a visual editor (`src/components/admin/RichTextArea.tsx`, built on Tiptap) with headings, lists, links, quotes, tables, images and YouTube videos. Images can be uploaded (Vercel Blob) or added by link.

## How it works

### Rendering and caching

- Public pages are **server-rendered**. Each `page.tsx` is a server component that reads MongoDB directly through `src/lib/data.ts`, so content is in the initial HTML.
- Interactive UI (animations, tabs, modals, the contact form) lives in a client component next to each page, for example `src/app/about/AboutView.tsx`. It receives its data as props.
- Pages are cached with **ISR** and refreshed at most every 5 minutes (`export const revalidate = 300`).
- Every admin write calls `revalidateSite()` (`src/lib/revalidate.ts`), so edits appear on the next page load instead of waiting for the cache to expire.
- If the database is unreachable, pages still render: page text falls back to its starting wording and content lists are empty.
- Rich text is sanitized on the server before it is saved (`src/lib/sanitize.ts`, applied as a Mongoose setter on every rich-text field), so stored HTML is safe to render.

### API

REST route handlers live in `src/app/api/`:

- `GET` endpoints for every content type are **public** but return only published items; with an admin session they also return drafts. The admin dashboard uses them.
- `POST`, `PUT` and `DELETE` endpoints **require an admin session**.
- `/api/contact` stores contact-form messages in MongoDB (validated, with a hidden honeypot field against spam bots). Admins read them at `/admin/messages`.
- `/api/page-content/[page]` reads and saves a page's text blocks.
- `/api/admin/*` (admin only): `seed` (menu and traits), `wordpress` (list and import WordPress pages), `import-builtin` (old sample content as drafts), `upload` (images to Vercel Blob) and `stats` (dashboard counts).

### Authentication

- Credentials login with a single admin account, configured through `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Sessions are JWTs that last 24 hours.
- `src/proxy.ts` protects the admin area on the server. Logged-out visitors to `/admin/*` are redirected to the login page, and `/api/admin/*` returns `401`.
- Each write endpoint also checks the session itself with `auth()`.

## Project structure

```
src/
├── app/
│   ├── page.tsx                 # Home page
│   ├── <section>/page.tsx       # Server component: loads data
│   ├── <section>/*View.tsx      # Client component: page UI
│   ├── admin/                   # Admin dashboard (client-side CRUD screens)
│   └── api/                     # Route handlers
├── components/
│   ├── home/                    # Home page sections
│   ├── layout/                  # Navbar, Footer, SiteShell
│   ├── sections/                # Shared section components
│   └── admin/                   # Admin-only components
├── hooks/                       # Intersection observer and animated counter hooks
├── lib/
│   ├── auth.ts                  # NextAuth configuration
│   ├── mongodb.ts               # Cached MongoDB connection
│   ├── data.ts                  # Server-side data access for pages
│   ├── revalidate.ts            # Cache purge after admin edits
│   └── site-defaults.ts         # Default site settings
├── models/                      # Mongoose models
├── types/                       # Shared TypeScript types
└── proxy.ts                     # Admin route protection
```

## Deployment

The project deploys to [Vercel](https://vercel.com) with no extra configuration. Set the environment variables above in your project settings.

When self-hosting with `npm run build && npm run start`, also set `AUTH_TRUST_HOST=true` (or `AUTH_URL`). Otherwise admin login will fail.

If the database can't be reached during `npm run build`, the build still succeeds and the pages are prerendered without database content. They switch to real content on the first refresh after deployment, within 5 minutes.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## What Is Historia

Historia is a web-based interactive historical graphic novel platform. Readers experience real historical events through Pixar-style 3D illustrated scenes, make decisions at key moments, and see absurd comedic consequence sequences when they pick the wrong answer. Wrong choices retry — there are no alternate story paths.

**Domain:** playhistoria.net  
**Full spec:** `HISTORIA_CLAUDE_CODE_HANDOFF_v2.md` (source of truth for all decisions)

---

## Tech Stack

- **Framework:** Next.js 14+ with TypeScript, App Router
- **Styling:** Tailwind CSS with custom design tokens
- **Database:** Supabase (Postgres)
- **Asset Storage:** Cloudflare R2 via public CDN URL
- **Fonts:** Cinzel, EB Garamond, Inter (Google Fonts)
- **Deployment:** Vercel

---

## Development Commands

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Type check
npm run build   # also catches type errors

# Lint
npm run lint
```

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CLOUDFLARE_R2_PUBLIC_URL=
NEXT_PUBLIC_SITE_URL=
```

Stripe variables (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`) are v2 only — do not add yet.

---

## Architecture

### Routes
```
/                           → All Stories (SSG, revalidate 60s)
/story/[slug]               → Story Detail (SSR)
/story/[slug]/read          → Reader (Client-only state, full screen)
```

### API Routes
```
GET /api/story/[slug]/chapter/[n]   → returns sections for a chapter
```

**Critical rule:** All story content is fetched via server-side API routes. Never call Supabase directly from the browser for story content. This is mandatory — when auth is added in v2, the check is added to the existing API route, not a rewrite. See the handoff doc Section 4 for the exact v2 pattern.

### Data Model (Supabase Tables)
`stories → chapters → sections → choices → options → consequence_frames`  
Also: `characters` (per story), `purchases` (v2, create table now but leave unpopulated)

Full DDL is in the handoff doc Section 5.

### Asset URL Derivation
When `sections.image_url` is null, derive from convention:
```typescript
`${process.env.CLOUDFLARE_R2_PUBLIC_URL}/stories/${storySlug}/chapters/${chapterNumber}/${section.section_key}.webp`
```
Consequence frames:
```typescript
`${process.env.CLOUDFLARE_R2_PUBLIC_URL}/stories/${storySlug}/consequences/${option.id}/frame${frame.frame_number}.webp`
```

### Progress Saving
Reader progress is saved in `localStorage` only (key: `historia-progress-${storySlug}`). No cross-device sync in v1.

---

## Design System

### Colors (CSS variables)
```
--color-bg:           #0D0B08
--color-surface:      rgba(14,10,6,0.9)
--color-dialogue-bar: rgba(6,4,2,0.88)
--color-gold:         #C9A84C
--color-gold-muted:   rgba(201,168,76,0.4)
--color-gold-faint:   rgba(201,168,76,0.12)
--color-text:         #F5EDD8
--color-text-muted:   rgba(245,237,216,0.55)
--color-text-dim:     rgba(245,237,216,0.25)
--color-crimson:      rgba(180,40,40,0.9)
--color-border:       rgba(201,168,76,0.15)
--color-border-hover: rgba(201,168,76,0.5)
```

### Typography Rules
- **Cinzel** — display only: logo, titles, chapter headings, button text, badges. Always uppercase, letter-spacing 0.1–0.25em.
- **EB Garamond** — all story content: narration (normal), dialogue (italic). Never use sans-serif for story text.
- **Inter** — metadata only: badges, hints, captions, prices.

### Hard Design Rules
- Never use white or light backgrounds anywhere
- Never use border-radius larger than 6px
- Never use default Tailwind blue or purple

### Signature Component: Dialogue Bar
- `background: rgba(6,4,2,0.88); backdrop-filter: blur(8px)`
- Top decorative border: 1px gradient (transparent → gold 60% → transparent), plus a thinner 2nd line 2px above at 25% opacity
- `padding-left: 110px` to clear the single portrait circle (left side only)
- **Single portrait:** one character circle on the left only — swaps image/name when speaker changes, hidden during narration
- Text appears letter by letter at 22ms/character; click skips to full text

### Reader-Specific Animations
- **Ken Burns:** `scale(1) → scale(1.06) translate(-1%, -1%)` over 12s, `infinite alternate`
- **Image crossfade:** two stacked elements, opacity transition 400ms
- **Typewriter cursor:** `blink` keyframe at 600ms `step-end`

---

## Content Seeding

No story content is hardcoded. All content lives in Supabase. Use the seed script to ingest JSON content in the format defined in the handoff doc Section 12. When seeding chapters, ask the user to paste content — do not assume or generate it.

---

## Epic Build Order

The project is built in Epics (see handoff doc Section 15). Always complete one Epic fully before starting the next, and ask for confirmation between Epics:

- [x] **Epic 1** — Project Foundation (Next.js init, Supabase tables, Vercel deploy, seed Coming Soon stories)
- [x] **Epic 2** — Design System & Shared Components
- [ ] **Epic 3** — Reader Page ← current
- [ ] **Epic 4** — Story Detail Page
- [ ] **Epic 5** — Homepage
- [ ] **Epic 6** — Chapter 1 Content (seed script + real data)
- [ ] **Epic 7** — Polish & Launch Prep
- [ ] **Epic 8** — Chapters 2–5 (one at a time, user-pasted content)
- [ ] **Epic 9** — Auth & Payments (v2 — do not build until explicitly requested)

---

## Epic 3 Progress — Reader Page

- [x] Layout shell (top bar, scene area, dialogue bar, exit overlay)
- [x] Ken Burns zoom animation on scene image
- [x] `<Image fill />` replacing raw `<img>` tag
- [ ] **Next → State machine** (phase: title → reading → choice → consequence → retry → end)
- [ ] Typewriter effect (22ms/char, skip-on-click, blinking cursor)
- [ ] Image crossfade (400ms, two stacked `<Image>` elements)
- [ ] Image preloading (next 3 sections)
- [ ] Choice moment UI (4 buttons, 2×2 grid)
- [ ] Consequence sequence (5 frames, crimson tint, frame counter)
- [ ] Retry screen ("Is that the ending you want?")
- [ ] Title/cover screen
- [ ] Progress save to `localStorage`
- [ ] Keyboard support (Space to advance, Escape to exit)
- [ ] Wire to real Supabase data via `/api/story/[slug]/chapter/[n]`

---

## V1 Constraints (Do Not Build)

- No user authentication
- No Stripe payments or paywalls
- No audio
- No branching story paths (wrong = retry only)
- No creator portal or CMS
- No search, filtering, or social features
- No video consequence sequences (static images only)
- Supabase RLS policies exist in spec but are not enabled in v1
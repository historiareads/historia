# HISTORIA — Claude Code Master Handoff
## Interactive Historical Graphic Novel Platform

---

## HOW TO USE THIS HANDOFF

This document is structured as numbered **Epics**. Each Epic is a complete, shippable unit of work.

**Rules for Claude Code:**
- Complete each Epic fully before moving to the next
- At the end of every Epic, stop and ask: *"Epic [N] is complete. Ready to begin Epic [N+1]?"*
- Do not proceed without explicit confirmation from the user
- When adding story content (sections, choices, images), ask for each chapter individually: *"Ready to add Chapter [N] content? Please paste it now."*
- Never assume. Always ask before moving forward.
- If a decision is not covered in this document, ask the user before building.

---

## 1. WHAT YOU ARE BUILDING

**Historia** is a web-based interactive historical graphic novel platform. Readers experience real historical events through Pixar-style 3D illustrated scenes, make decisions at key moments that actually shaped history, and see absurd comedic consequence sequences when they pick the wrong answer.

**The core loop:**
1. Reader reads narration and dialogue, illustrated by cinematic Pixar-style images
2. A choice moment appears — 4 plausible options, none obviously correct
3. Wrong choice triggers a 5-frame absurd comedic consequence sequence
4. Prompt appears: *"Is that the ending you want?" → "No, let's continue!"*
5. Reader retries the choice
6. Correct choice advances the story

**One-line pitch:** Wattpad meets visual novel meets real history — and wrong choices are hilarious.

**Domain:** playhistoria.net
**Working app name:** Historia

---

## 2. TECH STACK

- **Framework:** Next.js 14+ with TypeScript (App Router)
- **Styling:** Tailwind CSS
- **Database:** Supabase (Postgres + Auth ready but not enabled in v1)
- **Payments:** Stripe (one-time purchase — v2, not v1)
- **Image/Asset Storage:** Cloudflare R2 via public CDN URL
- **Deployment:** Vercel
- **Fonts:** Google Fonts — Cinzel, EB Garamond, Inter

---

## 3. DESIGN SYSTEM

### Color Palette

```
--color-bg:           #0D0B08   /* near-black, warm ochre undertone */
--color-surface:      rgba(14,10,6,0.9)
--color-dialogue-bar: rgba(6,4,2,0.88)
--color-gold:         #C9A84C   /* Roman coin gold — primary accent */
--color-gold-muted:   rgba(201,168,76,0.4)
--color-gold-faint:   rgba(201,168,76,0.12)
--color-text:         #F5EDD8   /* warm parchment white */
--color-text-muted:   rgba(245,237,216,0.55)
--color-text-dim:     rgba(245,237,216,0.25)
--color-crimson:      rgba(180,40,40,0.9)
--color-border:       rgba(201,168,76,0.15)
--color-border-hover: rgba(201,168,76,0.5)
```

### Typography

```
Display (Cinzel):
  Use for: logo, chapter titles, character names, choice labels,
           button text, section headers, badges
  Always uppercase. Letter-spacing: 0.1em–0.25em
  Sizes: 52px hero | 36px page heading | 32px title | 18px nav |
         15px card title | 13px button | 12px label | 11px caption

Body (EB Garamond):
  Use for: narration, dialogue, summaries, card descriptions
  Narration: font-style normal
  Dialogue: font-style italic
  Sizes: 19px reader | 18px detail | 17px card | 14px sub-label

Utility (Inter):
  Use for: meta info, badges, hints, prices, captions
  Sizes: 12px standard | 11px caption | 10px micro
```

### Signature Design Element

The **dialogue bar** is the heart of the product:
- Frosted dark glass: `rgba(6,4,2,0.88)` + `backdrop-filter: blur(8px)`
- Top border: 1px gradient → transparent → gold 60% opacity → transparent
- Second thinner line 2px above, same gradient at 25% opacity
- Character name with short gold horizontal rule to its right
- Text appears letter by letter — this is the experience

### Do Not Use
- White or light backgrounds anywhere in the app
- Border-radius larger than 6px
- Default Tailwind blue or purple
- Sans-serif for any story text

---

## 4. ARCHITECTURE — CURRENT AND FUTURE

### v1 Architecture (Build Now)

```
Browser
  └── Next.js App Router (Server + Client components)
        ├── /                    → Homepage (SSG)
        ├── /story/[slug]        → Story Detail (SSR)
        └── /story/[slug]/read   → Reader (Client-side state)
              └── API Routes
                    └── GET /api/story/[slug]/chapter/[n]
                          └── Returns sections (no auth check in v1)
```

**v1 rules:**
- All stories currently free — no paywalls, no auth
- Reading progress saved in `localStorage` only
- Story content fetched via API routes (server-side) — never direct Supabase client calls for content
- No user accounts, no purchases table

### v2 Architecture (Auth + Payments — Future)

This is not built now. But the code must be structured so adding it requires minimal changes.

**Critical rule:** All story content must be fetched via server-side API routes, never directly from Supabase in the browser. This is mandatory in v1. Reason: when auth is added in v2, the check is added to the existing API route — not a full rewrite.

```typescript
// API route pattern — build this in v1:
// GET /api/story/[slug]/chapter/[n]
export async function GET(req, { params }) {
  const chapter = await getChapter(params.slug, params.n);

  // v1: just check if chapter is free
  if (!chapter.is_free) {
    // v2: will add auth + purchase check here
    // For now: return 403 (no paid stories exist in v1)
    return Response.json({ error: 'Not available' }, { status: 403 });
  }

  const sections = await getSections(chapter.id);
  return Response.json({ sections });
}
```

### v2 Three-Layer Content Lock (Future — Do Not Build Now)

**Layer 1 — Frontend:** Reader checks entitlement before rendering each section. No valid purchase = paywall overlay shown, content not rendered.

**Layer 2 — API:** Server checks auth + purchase before returning any paid content. 401 if not authenticated. 403 if not purchased. Content never reaches client without valid purchase.

**Layer 3 — Database RLS (Supabase):**
```sql
-- Enable RLS on sections table
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;

-- Free chapters: public
CREATE POLICY "free_chapters_public" ON sections
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM chapters
      WHERE chapters.id = sections.chapter_id
      AND chapters.is_free = true
    )
  );

-- Paid chapters: require purchase
CREATE POLICY "paid_chapters_require_purchase" ON sections
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM chapters
      JOIN stories ON stories.id = chapters.story_id
      JOIN purchases ON purchases.story_id = stories.id
      WHERE chapters.id = sections.chapter_id
      AND chapters.is_free = false
      AND purchases.user_id = auth.uid()
    )
  );
```

---

## 5. DATABASE SCHEMA (Supabase)

Build all tables now. RLS policies are v2 — do not enable yet.

```sql
-- Stories
CREATE TABLE stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  tagline text,
  summary text,
  era_label text,
  price_cents integer DEFAULT 0,
  is_published boolean DEFAULT false,
  cover_image_url text,
  cover_video_url text,
  chapter_count integer DEFAULT 0,
  read_time_minutes integer,
  created_at timestamptz DEFAULT now()
);

-- Chapters
CREATE TABLE chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number integer NOT NULL,
  title text NOT NULL,
  is_free boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(story_id, chapter_number)
);

-- Sections (each numbered scene e.g. 1.1, 1.2)
CREATE TABLE sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid REFERENCES chapters(id) ON DELETE CASCADE,
  section_key text NOT NULL,     -- "1.1", "1.2", "choice1" etc
  sort_order integer NOT NULL,
  type text NOT NULL,            -- "narration" | "dialogue" | "choice"
  speaker text,                  -- null for narration
  text text,                     -- null for choice type
  image_url text,                -- explicit override; null = derive from convention
  created_at timestamptz DEFAULT now(),
  UNIQUE(chapter_id, sort_order)
);

-- Choices (for choice-type sections)
CREATE TABLE choices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid REFERENCES sections(id) ON DELETE CASCADE,
  prompt text NOT NULL
);

-- Options (4 per choice)
CREATE TABLE options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  choice_id uuid REFERENCES choices(id) ON DELETE CASCADE,
  sort_order integer NOT NULL,
  label text NOT NULL,
  sub_label text,
  is_correct boolean DEFAULT false
);

-- Consequence frames (5 per wrong option)
CREATE TABLE consequence_frames (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  option_id uuid REFERENCES options(id) ON DELETE CASCADE,
  frame_number integer NOT NULL,
  text text NOT NULL,
  image_url text,
  UNIQUE(option_id, frame_number)
);

-- Characters per story
CREATE TABLE characters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid REFERENCES stories(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  portrait_url text,
  dialogue_side text DEFAULT 'left'  -- "left" | "right"
);

-- Purchases (v2 — create table now, populate later)
CREATE TABLE purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,                  -- references auth.users in v2
  story_id uuid REFERENCES stories(id),
  stripe_payment_intent_id text,
  amount_cents integer,
  created_at timestamptz DEFAULT now()
);
```

---

## 6. ASSET STRUCTURE (Cloudflare R2)

```
historia-assets/
├── stories/
│   └── [story-slug]/
│       ├── cover.webp                   ← story card thumbnail
│       ├── cover.mp4                    ← 5-10 second cover video
│       ├── characters/
│       │   └── [character-slug].webp    ← portrait circles
│       ├── chapters/
│       │   └── [chapter-number]/
│       │       └── [section-key].webp   ← e.g. 1.1.webp, 1.2.webp
│       └── consequences/
│           └── [option-id]/
│               └── frame[N].webp        ← frame1.webp through frame5.webp
```

**Image specs:**
- Scene images: 1920×1080, WebP, max 400KB
- Character portraits: 400×400, WebP, max 80KB
- Cover thumbnail: 800×450, WebP, max 120KB

**Image URL derivation (when `sections.image_url` is null):**
```typescript
const imageUrl = section.image_url
  ?? `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/stories/${storySlug}/chapters/${chapterNumber}/${section.section_key}.webp`;

const consequenceImageUrl = frame.image_url
  ?? `${process.env.CLOUDFLARE_R2_PUBLIC_URL}/stories/${storySlug}/consequences/${option.id}/frame${frame.frame_number}.webp`;
```

---

## 7. PAGE ROUTES

```
/                           → All Stories (homepage)
/story/[slug]               → Story Detail page
/story/[slug]/read          → Reader (full screen, no nav)
```

---

## 8. PAGE SPECIFICATIONS

### Page 1 — All Stories Homepage (`/`)

**Navigation bar:**
- Height 64px, sticky, `rgba(6,4,2,0.95)` + `backdrop-filter: blur(12px)`
- Left: "HISTORIA" — Cinzel 18px, #C9A84C, letter-spacing 0.2em
- Bottom border: 1px solid rgba(201,168,76,0.12)

**Hero section:**
- Height 140px, centered
- Heading: "Choose Your History" — Cinzel 36px, #F5EDD8
- Subheading: "Every story has a right choice. Finding it is the hard part." — EB Garamond 16px italic, muted

**Story grid:**
- Padding: 0 60px 80px
- `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))`, gap 24px
- Max 3 columns

**Story card (available):**
```
┌────────────────────────────────────┐
│                                    │
│         [COVER IMAGE/VIDEO]        │  16:9 ratio
│                        [ FREE ]    │  badge top-right
│  Rome · 44 BC ─────────────────── │  era label bottom-left
├────────────────────────────────────┤
│  He Could Have Stayed Home.        │  Cinzel 15px gold
│  You are Julius Caesar...          │  EB Garamond 13px muted, 2 lines
│                                    │
│  5 Chapters  ·  ~50 min read       │  Inter 11px dim
└────────────────────────────────────┘
```

- Card: `background: rgba(14,10,6,0.9)`, border `rgba(201,168,76,0.12)`, border-radius 6px
- Hover: border `rgba(201,168,76,0.4)`, `transform: translateY(-3px)`, transition 250ms
- Cover hover: video autoplays (muted, looped), crossfades in 400ms
- Bottom image gradient: `linear-gradient(to bottom, transparent 40%, rgba(6,4,2,0.8) 100%)`
- Click → `/story/[slug]`

**Story card (coming soon):**
- Same layout, cover `filter: blur(8px) brightness(0.35)`
- "Coming Soon" centered overlay on image — Cinzel 13px gold
- Not clickable

---

### Page 2 — Story Detail (`/story/[slug]`)

**Nav:** Same as homepage. Right: "← All Stories" — Inter 12px muted.

**Hero video:**
- Height 50vh (max 520px), full width
- Cover video autoplays, muted, looped
- Bottom 30% gradient fade to page background

**Content (max-width 900px, centered, padding 40px 60px):**

Title row:
- Left: story title — Cinzel 32px, #F5EDD8
- Right: "Start Reading →" button — Cinzel 13px, gold border, transparent bg, padding 12px 28px

Era label: `"Rome · 44 BC · Julius Caesar"` — Inter 12px, rgba(245,237,216,0.35), uppercase

Summary: EB Garamond 17px, rgba(245,237,216,0.7), line-height 1.75, margin-top 24px

Divider: 1px solid rgba(201,168,76,0.15), margin 36px 0

**Chapters list:**
Label "CHAPTERS" — Cinzel 11px, gold, letter-spacing 0.2em

Each row (height 52px):
```
I    The Dreams of Calpurnia          ✓ Free
II   The Morning of the Ides          🔒 Locked
```
- Chapter numeral: Cinzel 13px gold, min-width 32px
- Title: EB Garamond 16px #F5EDD8
- Status right-aligned: Free = Inter 11px green | Locked = Inter 11px muted
- Row separator: 1px solid rgba(201,168,76,0.08)

---

### Page 3 — Reader (`/story/[slug]/read`)

Full viewport (100vw × 100vh). No nav. No scrolling.

```
┌──────────────────────────────────────────────────────────────┐
│  HISTORIA        He Could Have Stayed Home.       [Esc]      │  48px top bar
├──────────────────────────────────────────────────────────────┤
│                                                              │
│              [SCENE IMAGE — Ken Burns effect]                │  ~70% height
│                                                              │
│  [CA]                                              [JC]      │  portrait circles
├══════════════════ gold gradient line ════════════════════════┤
│  Character Name  ────                                         │
│                                                              │  ~30% dialogue bar
│  Story text appears here one character at a time...▌         │
│                                                              │
│  Click anywhere to advance                     Continue ▶    │
└──────────────────────────────────────────────────────────────┘
```

**Top bar (48px):**
- Transparent background
- Left: "HISTORIA" Cinzel 15px gold + "· Chapter I · 1.1" Inter 11px dim
- Right: story title Cinzel 11px muted + Esc icon
- Esc: shows overlay "Exit story?" with Cancel / Exit buttons

**Scene image area:**
- Fills space between top bar and dialogue bar
- `object-fit: cover`, 100% width and height
- Ken Burns animation on every image:
```css
@keyframes kenburns {
  0%   { transform: scale(1)    translate(0, 0); }
  100% { transform: scale(1.06) translate(-1%, -1%); }
}
animation: kenburns 12s ease-in-out infinite alternate;
```
- Crossfade between images: use two stacked image elements with opacity transition 400ms
- Preload next 3 section images while current section is displayed

**Character portrait circles:**
- Size: 80px × 80px, border-radius 50%
- Left (Calpurnia): `position: absolute; bottom: 0; left: 28px`
- Right (Caesar): `position: absolute; bottom: 0; right: 28px`
- Contains character portrait image, `object-fit: cover`
- Active speaker: `border: 2px solid #C9A84C; box-shadow: 0 0 20px rgba(201,168,76,0.4); opacity: 1`
- Inactive: `border: 2px solid rgba(201,168,76,0.2); opacity: 0.4`
- Narration (no speaker): both at `opacity: 0.6`, faint border
- Transition: all 300ms ease

**Dialogue bar:**
```css
background: rgba(6,4,2,0.88);
backdrop-filter: blur(8px);
min-height: 160px;
padding: 20px 110px; /* clears portrait circles */
position: relative;
```

Top decorative lines (pseudo-elements):
```css
/* Primary gold line */
::before {
  top: -1px; height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(201,168,76,0.6) 15%,
    rgba(201,168,76,0.6) 85%,
    transparent 100%
  );
}
/* Secondary thinner line */
::after {
  top: -3px; height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(201,168,76,0.25) 25%,
    rgba(201,168,76,0.25) 75%,
    transparent 100%
  );
}
```

Character name row (only when speaker present):
```
Character Name  ──────
```
- Cinzel 12px, #C9A84C, uppercase, letter-spacing 0.2em
- Followed by horizontal rule: 28px wide, 1px height, rgba(201,168,76,0.4)
- Margin-bottom: 10px

Story text:
- EB Garamond 19px, #F5EDD8, line-height 1.65
- Narration: normal weight
- Dialogue: italic
- Min-height: 80px (prevents layout shift)

Blinking cursor during typewriter:
```css
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
.cursor { animation: blink 600ms step-end infinite; }
```

Bottom row:
- Left: "Click anywhere to advance" — Inter 10px rgba(245,237,216,0.2), uppercase, fades after first click
- Right: "Continue ▶" — Cinzel 11px rgba(201,168,76,0.7), only visible when typewriter done

**Advancing logic:**
```
On click anywhere (or spacebar):
  if typewriter still running → skip to full text (show all at once)
  else if typewriter done → advance to next section
    if next section is choice → show choice UI
    if end of chapter → show chapter end screen
```

**Typewriter implementation:**
- Speed: 22ms per character
- On section change: cancel previous, reset, restart
- Skip: immediately set displayed = full text, mark done

---

**Choice moment (dialogue bar transforms):**

"A DECISION MUST BE MADE" — Cinzel 11px, gold, letter-spacing 0.2em

Choice prompt — EB Garamond 18px italic, #F5EDD8, margin-bottom 20px

4 buttons in 2×2 grid, gap 10px:
```css
/* Each button */
background: rgba(20,14,8,0.8);
border: 1px solid rgba(201,168,76,0.2);
border-radius: 3px;
padding: 14px 18px;
text-align: left;
transition: all 200ms ease;

/* hover */
background: rgba(201,168,76,0.1);
border-color: rgba(201,168,76,0.6);
```
- Top line: Cinzel 12px, #C9A84C, option label
- Bottom line: EB Garamond 14px italic, rgba(245,237,216,0.5), sub-label
- All 4 buttons look identical — no visual indication of correct answer

---

**Consequence sequence (wrong choice selected):**

Step 1 — Flash overlay (800ms, then hide):
- `rgba(0,0,0,0.5)` over scene area
- Centered: "Wrong Choice" — Cinzel 13px gold, bordered pill

Step 2 — Dialogue bar consequence mode:
- Top border changes from gold gradient to crimson gradient
- Frame counter: "Frame 1 of 5" — Inter 10px rgba(200,80,80,0.8)
- Consequence text typewriters (same speed, same skip behavior)
- "Continue ▶" in rgba(200,80,80,0.7)
- Click advances through frames 1 → 2 → 3 → 4 → 5

After Frame 5 text completes:
- "THE END." — Cinzel 18px rgba(200,80,80,0.9), letter-spacing 0.1em
- Wait 1200ms
- Fade in retry screen

**Retry screen:**
- Full screen overlay `rgba(0,0,0,0.75)`
- "Is that the ending you want?" — Cinzel 28px #F5EDD8, centered
- "No, let's continue!" button — transparent, gold border, Cinzel 12px gold uppercase
- Click: restore story state to the choice that caused failure

---

**Title/cover screen (shown before Chapter 1):**

```
Historia presents            ← Cinzel 11px gold
HE COULD HAVE                ← Cinzel 52px 600
STAYED HOME.
Rome, March 15th, 44 BC      ← EB Garamond 18px italic muted
[ Begin Story ]              ← Cinzel 12px gold border button
```

---

## 9. LOCAL STORAGE — PROGRESS SAVING

```typescript
// Key: `historia-progress-${storySlug}`
// Value: {
//   chapterId: string,
//   sectionSortOrder: number,
//   lastVisited: timestamp
// }
// On story detail page: check for saved progress
// If found: show "Continue where you left off?" prompt
// If user confirms: reader starts at saved position
// Clear on story completion
```

---

## 10. IMAGE PRELOADING

```typescript
// While reader displays section N:
// Preload section N+1, N+2, N+3 images
// Use: new Image(); img.src = url;
// Never block UI on image load
// Always reserve image dimensions (no layout shift)
// If image fails to load: show dark gradient fallback, continue story
```

---

## 11. ENVIRONMENT VARIABLES

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CLOUDFLARE_R2_PUBLIC_URL=
NEXT_PUBLIC_SITE_URL=

# v2 — not needed yet:
# STRIPE_SECRET_KEY=
# STRIPE_WEBHOOK_SECRET=
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

---

## 12. CONTENT FORMAT (Story Seeding)

**Do not hardcode any story content in the codebase.**
All content lives in Supabase and is seeded via a script or admin flow.

When adding a chapter, Claude Code will ask:
*"Ready to add Chapter [N] content? Please paste the sections now."*

The user will paste sections in this format:

```json
{
  "chapter_number": 1,
  "title": "The Dreams of Calpurnia",
  "is_free": true,
  "sections": [
    {
      "section_key": "1.1",
      "sort_order": 1,
      "type": "narration",
      "speaker": null,
      "text": "The oil lamp on the far table has burned low..."
    },
    {
      "section_key": "1.4",
      "sort_order": 5,
      "type": "dialogue",
      "speaker": "Calpurnia",
      "text": "You were on the floor of the Senate..."
    },
    {
      "section_key": "choice1",
      "sort_order": 9,
      "type": "choice",
      "speaker": null,
      "text": null,
      "choice": {
        "prompt": "Calpurnia begs you to send someone else...",
        "options": [
          {
            "sort_order": 1,
            "label": "Listen to her",
            "sub_label": "Honor her plea. Send someone in your place.",
            "is_correct": true,
            "consequence_frames": []
          },
          {
            "sort_order": 2,
            "label": "Dismiss her completely",
            "sub_label": "It was just a dream.",
            "is_correct": false,
            "consequence_frames": [
              { "frame_number": 1, "text": "You arrive at the Senate confident..." },
              { "frame_number": 2, "text": "The senators greet you with wide smiles..." },
              { "frame_number": 3, "text": "Tillius Cimber grabs your toga..." },
              { "frame_number": 4, "text": "You try to run. Your toga unravels..." },
              { "frame_number": 5, "text": "You slide across the marble floor. THE END." }
            ]
          }
        ]
      }
    }
  ]
}
```

Claude Code builds a seed script that ingests this format directly into Supabase.

---

## 13. COMING SOON STORIES (Seed at Launch)

```json
[
  {
    "slug": "viking-expeditions",
    "title": "Viking Expeditions",
    "era_label": "Norway · 1000 AD",
    "is_published": false,
    "price_cents": 799
  },
  {
    "slug": "the-last-pharaoh",
    "title": "The Last Pharaoh",
    "era_label": "Egypt · 30 BC",
    "is_published": false,
    "price_cents": 799
  },
  {
    "slug": "the-last-wall",
    "title": "The Last Wall",
    "era_label": "Constantinople · 1453",
    "is_published": false,
    "price_cents": 799
  }
]
```

---

## 14. WHAT NOT TO BUILD IN V1

- No user authentication (Supabase Auth tables exist but unused)
- No Stripe payments (no paid stories exist yet)
- No audio or sound effects
- No branching story paths (wrong choices retry, no alternate timelines)
- No cross-device save/resume (localStorage only)
- No creator portal or CMS
- No search, filtering, or categories on homepage
- No comments, ratings, or social features
- No mobile app — web only, responsive web
- No video consequence sequences — static images only

---

## 15. EPIC ROADMAP

Work through these Epics in order. Complete each before starting the next.

---

### EPIC 1 — Project Foundation

**Goal:** Working Next.js project, connected to Supabase, deployed to Vercel.

Tasks:
1. Initialize Next.js 14 project with TypeScript and App Router
2. Configure Tailwind CSS with custom design tokens from Section 3
3. Install and configure Google Fonts (Cinzel, EB Garamond, Inter)
4. Set up Supabase project, create all tables from Section 5
5. Configure Cloudflare R2 bucket with public access
6. Set up environment variables
7. Deploy blank project to Vercel, confirm CI/CD pipeline works
8. Seed Coming Soon stories from Section 13
9. Seed Story 1 metadata (slug, title, era, summary) — no chapter content yet

**Done when:** Project is live on Vercel, Supabase tables exist, Coming Soon stories are in database.

*End of Epic 1 → Ask user: "Epic 1 complete. Ready to begin Epic 2 — Design System & Shared Components?"*

---

### EPIC 2 — Design System & Shared Components

**Goal:** All reusable UI components built and styled. No pages yet.

Tasks:
1. Global CSS variables from Section 3 color palette
2. Typography utility classes for Cinzel, EB Garamond, Inter
3. `<GoldButton>` component — transparent bg, gold border variant
4. `<SolidGoldButton>` component — filled gold bg, dark text
5. `<StoryCard>` component — image area, badges, text area, hover effects
6. `<ComingSoonCard>` component — blurred variant
7. `<NavBar>` component — sticky, frosted
8. `<DialogueBar>` component shell — no typewriter yet, just layout
9. `<ChoiceButton>` component
10. `<PortraitCircle>` component

**Done when:** All components exist and render correctly in isolation (Storybook optional).

*End of Epic 2 → Ask user: "Epic 2 complete. Ready to begin Epic 3 — Reader Page?"*

---

### EPIC 3 — Reader Page (Core Experience)

**Goal:** Fully functional reader with typewriter, choices, consequences, and retry.

Tasks:
1. Reader page route `/story/[slug]/read`
2. Full viewport layout — top bar, scene area, portrait circles, dialogue bar
3. API route `GET /api/story/[slug]/chapter/[n]` — fetches sections from Supabase
4. Story state machine:
   ```
   title → narration/dialogue → choice → consequence → retry → back to choice
   ```
5. Typewriter effect — 22ms per character, skip on click, cursor animation
6. Scene image display with Ken Burns animation
7. Crossfade transition between images (400ms)
8. Image preloading (next 3 sections)
9. Character portrait circles — active/inactive states
10. Choice moment UI — 4 buttons, 2×2 grid
11. Consequence sequence — 5 frames, crimson mode, frame counter
12. "THE END." moment + retry screen
13. "Is that the ending you want?" overlay
14. Title/cover screen before Chapter 1
15. Esc menu — "Exit story?" overlay
16. Progress saving to localStorage
17. Keyboard support (spacebar to advance)
18. Image fallback (dark gradient if image fails to load)
19. Wire up to real data from Supabase

**Done when:** Reader works end to end with placeholder images. Typewriter, choices, consequences, and retry all function correctly.

*End of Epic 3 → Ask user: "Epic 3 complete. Ready to begin Epic 4 — Story Detail Page?"*

---

### EPIC 4 — Story Detail Page

**Goal:** `/story/[slug]` page with hero video, summary, and chapters list.

Tasks:
1. Page route `/story/[slug]`
2. Nav bar with "← All Stories" link
3. Hero video section — autoplay muted looped, gradient fade
4. Content section — title row with "Start Reading" button
5. Era label, summary text
6. Divider
7. Chapters list with free/locked status
8. SSR — fetch story and chapters from Supabase server-side
9. "Continue where you left off?" prompt if localStorage progress exists

**Done when:** Story detail page renders correctly for Story 1.

*End of Epic 4 → Ask user: "Epic 4 complete. Ready to begin Epic 5 — Homepage?"*

---

### EPIC 5 — Homepage (All Stories)

**Goal:** `/` page with story grid.

Tasks:
1. Page route `/`
2. Nav bar
3. Hero section — heading and subheading
4. Story grid — `repeat(auto-fill, minmax(320px, 1fr))`
5. StoryCard for Story 1 (free, published)
6. ComingSoonCard for Viking Expeditions, The Last Pharaoh, The Last Wall
7. Cover video hover behavior on story cards
8. SSG — fetch stories at build time, revalidate every 60 seconds
9. Responsive layout — works down to 768px wide

**Done when:** Homepage shows Story 1 card + 3 Coming Soon cards. Clicking Story 1 navigates to detail page.

*End of Epic 5 → Ask user: "Epic 5 complete. Ready to begin Epic 6 — Chapter 1 Content?"*

---

### EPIC 6 — Story 1 Chapter 1 Content

**Goal:** Seed all Chapter 1 content into Supabase. Connect images.

Tasks:
1. Build seed script that accepts the JSON content format from Section 12
2. Ask user: *"Ready to add Chapter 1 content? Please paste the sections now."*
3. User pastes Chapter 1 sections in JSON format
4. Run seed script — inserts sections, choices, options, consequence frames
5. Add character records (Caesar, Calpurnia, Spurius, Philemon) with portrait URLs
6. Confirm image URLs match R2 naming convention for all sections
7. Test full read-through of Chapter 1 in the reader
8. Verify all 3 choices work, all consequence sequences complete, retry works

**Done when:** Reader plays through Chapter 1 completely with real text, real images, and real consequence sequences.

*End of Epic 6 → Ask user: "Epic 6 complete. The core product is live. Ready to begin Epic 7 — Polish & Launch Prep?"*

---

### EPIC 7 — Polish & Launch Prep

**Goal:** Production-ready. Performance, responsiveness, edge cases handled.

Tasks:
1. Mobile responsive layout (portrait mode — dialogue bar 40%, scene 60%)
2. Loading states — skeleton screens while content loads
3. Error states — what shows if image fails, if Supabase is slow
4. OG meta tags for social sharing — story title, cover image, description
5. Favicon and app icons
6. Vercel Analytics (basic)
7. Verify Ken Burns works on all modern browsers
8. Test on mobile devices (iOS Safari, Android Chrome)
9. Performance audit — target LCP under 2.5 seconds
10. README with setup instructions

**Done when:** App is production ready. Pass to user for final review.

*End of Epic 7 → Ask user: "Epic 7 complete. Historia v1 is ready for launch. Shall we proceed to Epic 8 — Chapters 2-5?"*

---

### EPIC 8 — Chapters 2–5 Content (Repeat per chapter)

For each chapter (2, 3, 4, 5):
1. Ask user: *"Ready to add Chapter [N] content? Please paste it now."*
2. User pastes content in the JSON format from Section 12
3. Run seed script
4. Confirm image URLs
5. Test read-through
6. Ask: *"Chapter [N] complete. Ready for Chapter [N+1]?"*

---

### EPIC 9 — Authentication & Purchases (v2 — Future)

Do not build until explicitly requested by user.

When requested:
1. Enable Supabase Auth (email + magic link)
2. Add login/signup flow
3. Enable RLS policies from Section 4
4. Add Stripe integration — one-time purchase per story
5. Stripe webhook: `payment_intent.succeeded` → insert into purchases
6. API route auth check — validate session + purchase before returning paid content
7. Frontend paywall overlay
8. Purchase confirmation flow
9. Paid story pricing — update Story 2+ `price_cents` in database

---

## 16. FIRST INSTRUCTION TO CLAUDE CODE

When starting, say exactly this:

> "I am beginning Epic 1 — Project Foundation. I will complete all tasks in Epic 1 before asking you to confirm readiness for Epic 2. Let me start by initializing the Next.js project."

Then work through Epic 1 completely.

---

*End of handoff. All architectural decisions are final. Build exactly this, in Epic order, asking for confirmation between each Epic.*

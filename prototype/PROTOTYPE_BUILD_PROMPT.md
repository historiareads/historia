# Historia Prototype — Build Prompt

## What to Build

A single self-contained `prototype.html` file that demonstrates the Historia reader experience. No build tools, no dependencies, no framework — just HTML, CSS, and vanilla JS in one file.

**Goal:** Give the product owner a clickable prototype to review the visual design, typewriter effect, dialogue bar, and overall feel before building the Next.js app.

---

## Story Content (Hardcoded in the HTML)

**Title:** "He Could Have Stayed Home."  
**Setting:** Rome, March 15th, 44 BC  
**Characters:** Caesar (right side), Calpurnia (left side)

Use these exact sections in order:

```
SECTION 1 — type: narration
  text: "The oil lamp on the far table has burned low. Shadows crawl across the marble walls of Caesar's bedroom. Outside, Rome sleeps — but not Calpurnia."

SECTION 2 — type: dialogue, speaker: Calpurnia
  text: "You were on the floor of the Senate. Twenty-three wounds, Julius. I counted them in my dream. Every one."

SECTION 3 — type: narration
  text: "Caesar watches her for a long moment. She has never asked him to stay before. Not once in seventeen years."

SECTION 4 — type: dialogue, speaker: Caesar
  text: "It was a dream, Calpurnia. Rome does not run on dreams. The Senate is waiting."

SECTION 5 — type: narration
  text: "He reaches for his toga. The lamp flickers once, then goes out."

[THE END screen]
```

---

## Images (Free, Direct URLs)

Use these Unsplash image URLs. They are direct CDN links — no API key required.

**Section 1 (roman bedchamber, night):**
```
https://images.unsplash.com/photo-1555993539-1732b0258235?w=1920&q=80
```

**Section 2 (woman in shadow, classical):**
```
https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=1920&q=80
```

**Section 3 (roman corridor, dramatic light):**
```
https://images.unsplash.com/photo-1524230616393-d6f8c0a2c9d7?w=1920&q=80
```

**Section 4 (man standing, dark room):**
```
https://images.unsplash.com/photo-1519058082700-08a0b56da9b4?w=1920&q=80
```

**Section 5 (candle being extinguished):**
```
https://images.unsplash.com/photo-1514190051997-0f6f39ca5cde?w=1920&q=80
```

**Fallback if any image fails to load:** use `#1a1208` dark background — story continues uninterrupted.

**Character portraits (placeholder circles):**
- Calpurnia: `https://i.pravatar.cc/150?img=47`
- Caesar: `https://i.pravatar.cc/150?img=51`

---

## Layout & Sizing

Full viewport, no scroll: `width: 100vw; height: 100vh; overflow: hidden`

```
┌─────────────────────────────────────────────────────┐
│  HISTORIA   · Chapter I · 1.1          [✕ Exit]     │  ← top bar, 48px
├─────────────────────────────────────────────────────┤
│                                                     │
│           [SCENE IMAGE — Ken Burns]                 │  ← fills remaining height
│                                                     │     above dialogue bar
│  [Calpurnia portrait]          [Caesar portrait]    │  ← portrait circles overlap
├═══════════ gold gradient line ══════════════════════┤
│  Character Name  ──                                 │
│                                                     │  ← dialogue bar, min 160px
│  Story text appears letter by letter...▌            │
│                                                     │
│  Click anywhere to advance          Continue ▶      │
└─────────────────────────────────────────────────────┘
```

**Top bar:** 48px, `rgba(6,4,2,0.95)`, `backdrop-filter: blur(12px)`  
**Dialogue bar:** `min-height: 160px`, sits at bottom, fixed height  
**Scene area:** everything between top bar and dialogue bar — `flex: 1`, `position: relative`

---

## Screens

### 1. Title / Cover Screen

Shown before Section 1. Full viewport overlay over the first scene image (already loaded in background).

```
Historia presents                   ← Cinzel 11px, #C9A84C, uppercase, letter-spacing 0.2em
HE COULD HAVE                       ← Cinzel 52px, #F5EDD8, font-weight 600, uppercase
STAYED HOME.
Rome, March 15th, 44 BC             ← EB Garamond 18px, italic, rgba(245,237,216,0.55)
[ Begin Story ]                     ← button — see GoldButton spec below
```

Overlay: `rgba(0,0,0,0.6)`, content centered  
Click "Begin Story" → fade out overlay (400ms), start Section 1 typewriter

---

### 2. Reader Screen

The main experience. Sections advance on click anywhere (or spacebar).

**Advancing logic:**
```
on click or spacebar:
  if typewriter still running → skip to full text (show all at once)
  else → advance to next section
    if no more sections → show "THE END" screen
```

---

### 3. THE END Screen

After the last section text is fully shown and user clicks once more.

Fade in over the scene image (400ms):
```
— THE END —                         ← Cinzel 28px, #C9A84C, letter-spacing 0.1em, centered
```
Below it, after 800ms delay, fade in:
```
[ Read Again ]                      ← GoldButton — resets to title screen
```

---

### 4. Exit Overlay

Clicking the ✕ in the top bar shows a centered overlay:
```
rgba(0,0,0,0.8) full screen

Exit story?                         ← Cinzel 22px, #F5EDD8
[ Cancel ]    [ Exit ]              ← two GoldButtons side by side
```
Cancel: dismiss overlay  
Exit: `window.location.reload()`

---

## Colors

Define as CSS custom properties on `:root`:

```css
--color-bg:           #0D0B08;
--color-surface:      rgba(14,10,6,0.9);
--color-dialogue-bar: rgba(6,4,2,0.88);
--color-gold:         #C9A84C;
--color-gold-muted:   rgba(201,168,76,0.4);
--color-gold-faint:   rgba(201,168,76,0.12);
--color-text:         #F5EDD8;
--color-text-muted:   rgba(245,237,216,0.55);
--color-text-dim:     rgba(245,237,216,0.25);
--color-border:       rgba(201,168,76,0.15);
--color-border-hover: rgba(201,168,76,0.5);
```

---

## Typography

Load from Google Fonts at the top of `<head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=EB+Garamond:ital,wght@0,400;1,400&family=Inter:wght@400&display=swap" rel="stylesheet">
```

Rules:
- Cinzel: always uppercase, letter-spacing varies by use (see below)
- EB Garamond: narration = normal, dialogue = italic
- Inter: only for meta info (top bar section label, hint text, Continue button)
- No border-radius larger than 6px anywhere

---

## Top Bar

```css
height: 48px;
background: rgba(6,4,2,0.95);
backdrop-filter: blur(12px);
display: flex;
align-items: center;
justify-content: space-between;
padding: 0 24px;
border-bottom: 1px solid rgba(201,168,76,0.1);
```

Left side:
- "HISTORIA" — Cinzel 15px, #C9A84C, letter-spacing 0.2em, uppercase
- Separator: `·` — rgba(245,237,216,0.2), margin 0 8px
- "Chapter I · 1.1" — Inter 11px, rgba(245,237,216,0.3), updates as sections advance

Right side:
- "He Could Have Stayed Home." — Cinzel 11px, rgba(245,237,216,0.25), uppercase, letter-spacing 0.15em
- Gap 24px
- ✕ button — Inter 14px, rgba(245,237,216,0.4), hover rgba(245,237,216,0.8), no border

---

## Scene Image Area

```css
position: relative;
flex: 1;
overflow: hidden;
background: #0D0B08;
```

Two `<img>` elements stacked (for crossfade):
```css
/* Both images */
position: absolute;
inset: 0;
width: 100%;
height: 100%;
object-fit: cover;

/* Current */
opacity: 1;
transition: opacity 400ms ease;

/* Outgoing (during transition) */
opacity: 0;
```

**Ken Burns animation** applied to whichever image is currently visible:
```css
@keyframes kenburns {
  0%   { transform: scale(1)    translate(0, 0); }
  100% { transform: scale(1.06) translate(-1%, -1%); }
}
animation: kenburns 12s ease-in-out infinite alternate;
```

Restart the Ken Burns animation on each new section (toggle a CSS class to force restart).

**Bottom gradient** (sits above both images, pointer-events none):
```css
position: absolute;
bottom: 0; left: 0; right: 0;
height: 40%;
background: linear-gradient(to bottom, transparent 0%, rgba(6,4,2,0.6) 100%);
pointer-events: none;
```

**Image preloading:** While displaying section N, preload section N+1 and N+2 images:
```js
const preload = new Image();
preload.src = nextImageUrl;
```

---

## Character Portrait Circles

Two circles, positioned absolute within the scene area, at the bottom overlapping the dialogue bar:

```css
/* Both portraits */
position: absolute;
bottom: -20px;   /* overlaps into dialogue bar */
width: 80px;
height: 80px;
border-radius: 50%;
overflow: hidden;
transition: all 300ms ease;

/* Left — Calpurnia */
left: 28px;

/* Right — Caesar */
right: 28px;

/* Active speaker */
border: 2px solid #C9A84C;
box-shadow: 0 0 20px rgba(201,168,76,0.4);
opacity: 1;

/* Inactive speaker */
border: 2px solid rgba(201,168,76,0.2);
opacity: 0.4;

/* Narration (no speaker) — both portraits */
border: 2px solid rgba(201,168,76,0.15);
opacity: 0.6;
```

Portrait images: `width: 100%; height: 100%; object-fit: cover`

---

## Dialogue Bar

```css
position: relative;
background: rgba(6,4,2,0.88);
backdrop-filter: blur(8px);
min-height: 160px;
padding: 20px 110px;   /* 110px clears the portrait circles */
flex-shrink: 0;
```

**Top decorative lines** (use `::before` and `::after` pseudo-elements):
```css
/* Primary line */
.dialogue-bar::before {
  content: '';
  position: absolute;
  top: -1px; left: 0; right: 0; height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(201,168,76,0.6) 15%,
    rgba(201,168,76,0.6) 85%,
    transparent 100%
  );
}

/* Secondary thinner line */
.dialogue-bar::after {
  content: '';
  position: absolute;
  top: -3px; left: 0; right: 0; height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(201,168,76,0.25) 25%,
    rgba(201,168,76,0.25) 75%,
    transparent 100%
  );
}
```

**Speaker name row** (only when section has a speaker):
```css
display: flex;
align-items: center;
gap: 10px;
margin-bottom: 10px;

/* Name */
font-family: Cinzel;
font-size: 12px;
color: #C9A84C;
text-transform: uppercase;
letter-spacing: 0.2em;

/* Rule after name */
display: inline-block;
width: 28px;
height: 1px;
background: rgba(201,168,76,0.4);
```

For narration sections: hide the speaker name row entirely.

**Story text:**
```css
font-family: 'EB Garamond';
font-size: 19px;
color: #F5EDD8;
line-height: 1.65;
min-height: 80px;
/* Dialogue: font-style: italic */
/* Narration: font-style: normal */
```

**Blinking cursor** (shown during typewriter):
```css
@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}
.cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: #C9A84C;
  vertical-align: text-bottom;
  animation: blink 600ms step-end infinite;
}
```
Remove cursor span when typewriter completes.

**Bottom row:**
```css
display: flex;
justify-content: space-between;
align-items: flex-end;
margin-top: 12px;
```

- Left: "Click anywhere to advance" — Inter 10px, rgba(245,237,216,0.2), uppercase, letter-spacing 0.1em. Fade to opacity 0 after the user's first click (CSS transition 600ms).
- Right: "Continue ▶" — Cinzel 11px, rgba(201,168,76,0.7), letter-spacing 0.15em. `visibility: hidden` during typewriter, visible when done. Do not use `display: none` (avoids layout shift).

---

## Typewriter Effect

```js
const TYPEWRITER_SPEED_MS = 22;

function typewrite(targetElement, fullText, onComplete) {
  let i = 0;
  targetElement.textContent = '';
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  targetElement.appendChild(cursor);

  const interval = setInterval(() => {
    targetElement.insertBefore(document.createTextNode(fullText[i]), cursor);
    i++;
    if (i >= fullText.length) {
      clearInterval(interval);
      cursor.remove();
      onComplete();
    }
  }, TYPEWRITER_SPEED_MS);

  return interval; // caller stores this to cancel on skip
}
```

**Skip behavior:** on click while typewriter is running, call `clearInterval(interval)`, set `targetElement.textContent = fullText`, trigger `onComplete()`.

---

## GoldButton Component

Reusable style — apply as a class:
```css
.gold-button {
  font-family: Cinzel;
  font-size: 12px;
  color: #C9A84C;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  background: transparent;
  border: 1px solid rgba(201,168,76,0.5);
  border-radius: 3px;
  padding: 12px 28px;
  cursor: pointer;
  transition: all 200ms ease;
}
.gold-button:hover {
  background: rgba(201,168,76,0.08);
  border-color: #C9A84C;
}
```

---

## Section Data Structure (JS)

```js
const STORY = {
  title: "He Could Have Stayed Home.",
  subtitle: "Rome, March 15th, 44 BC",
  characters: {
    calpurnia: {
      name: "Calpurnia",
      portrait: "https://i.pravatar.cc/150?img=47",
      side: "left"
    },
    caesar: {
      name: "Caesar",
      portrait: "https://i.pravatar.cc/150?img=51",
      side: "right"
    }
  },
  sections: [
    {
      key: "1.1",
      label: "Chapter I · 1.1",
      type: "narration",
      speaker: null,
      text: "The oil lamp on the far table has burned low. Shadows crawl across the marble walls of Caesar's bedroom. Outside, Rome sleeps — but not Calpurnia.",
      image: "https://images.unsplash.com/photo-1555993539-1732b0258235?w=1920&q=80"
    },
    {
      key: "1.2",
      label: "Chapter I · 1.2",
      type: "dialogue",
      speaker: "calpurnia",
      text: "You were on the floor of the Senate. Twenty-three wounds, Julius. I counted them in my dream. Every one.",
      image: "https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=1920&q=80"
    },
    {
      key: "1.3",
      label: "Chapter I · 1.3",
      type: "narration",
      speaker: null,
      text: "Caesar watches her for a long moment. She has never asked him to stay before. Not once in seventeen years.",
      image: "https://images.unsplash.com/photo-1524230616393-d6f8c0a2c9d7?w=1920&q=80"
    },
    {
      key: "1.4",
      label: "Chapter I · 1.4",
      type: "dialogue",
      speaker: "caesar",
      text: "It was a dream, Calpurnia. Rome does not run on dreams. The Senate is waiting.",
      image: "https://images.unsplash.com/photo-1519058082700-08a0b56da9b4?w=1920&q=80"
    },
    {
      key: "1.5",
      label: "Chapter I · 1.5",
      type: "narration",
      speaker: null,
      text: "He reaches for his toga. The lamp flickers once, then goes out.",
      image: "https://images.unsplash.com/photo-1514190051997-0f6f39ca5cde?w=1920&q=80"
    }
  ]
};
```

---

## State Machine

```
TITLE → (click "Begin Story") → READING → (advance past last section) → END
                                              ↑
                             (click "Read Again") ←──────────────────────┘
```

Track: `currentSectionIndex`, `typewriterInterval`, `typewriterDone`

On `advanceSection()`:
1. If typewriter running → skip (show full text, mark done, return)
2. If typewriter done and not last section → increment index, load next section
3. If last section and typewriter done → show END screen

---

## Output

Produce a single file: `prototype.html`

- All CSS in a `<style>` block in `<head>`
- All JS in a `<script>` block before `</body>`
- No external JS libraries (no jQuery, no GSAP)
- File must work when opened directly in a browser (file:// protocol) — no server required
- Test checklist before finishing:
  - [ ] Title screen shows, "Begin Story" starts the reader
  - [ ] Each section typewriters in at 22ms/char
  - [ ] Click during typewriter skips to full text
  - [ ] Click after typewriter done advances to next section
  - [ ] Section label in top bar updates on each advance
  - [ ] Speaker name row shows for dialogue, hides for narration
  - [ ] Narration text is normal weight; dialogue text is italic
  - [ ] Active portrait is bright, inactive is dim, both dim during narration
  - [ ] Ken Burns animation plays on scene image
  - [ ] Image crossfades (400ms) on section change
  - [ ] "Continue ▶" is hidden during typewriter, visible after
  - [ ] Hint text fades after first click
  - [ ] ✕ button shows exit overlay with Cancel / Exit
  - [ ] END screen shows after last section advance
  - [ ] "Read Again" resets to title screen
  - [ ] No layout shift when speaker row appears/disappears
# SOUQTECH — DESIGN SPECIFICATION

**Version:** 1.0 · Homepage foundation
**Concept:** *Chrome Souq* — a technology marketplace presented as a precision instrument.
**Status:** Reflects the implemented homepage and shared design system.

---

## 1. Brand Identity

### 1.1 Positioning

SouqTech is not a generic electronics store. It is a **market intelligence layer** for technology in Syria: one product, every verified merchant, a transparent price, and a compatibility answer before you buy.

The brand sits between three worlds:

| World | What it contributes |
| --- | --- |
| **Cinematic Sci-Fi** | Dramatic lighting, deep layered scenes, oversized hardware, atmospheric depth. |
| **Chromatic Future** | Holographic gradients, chrome reflections, iridescent edges, colour-shifting light. |
| **Digital Industrial** | Technical grids, catalog numbers, blueprint ticks, hardware macro details, precise mono metadata. |

The synthesis is called **Chrome Souq**: the atmosphere of a night-time electronics market rendered by a spacecraft instrument panel.

### 1.2 Brand voice

- Precise, confident, never shouty.
- Speaks in **signals**, **indices**, **offers**, **verification** — not marketing fluff.
- Editorial where it matters, technical where it counts.
- Bilingual cultural cue: a small Arabic `سوق` appears in the footer and as a watermark motif. It is a texture, not decoration.

### 1.3 Tagline system

- Primary: **The real price of next.**
- Supporting: *One product. Every merchant. The price that is actually real.*
- Closing: **Stop guessing. Start sourcing.**

### 1.4 Logo

- Custom 8-point star / circuit-node mark drawn in SVG.
- The mark is built from two rotated squares, a centre node, and four signal ticks — a geometric reference to a souq compass and a PCB pad.
- Wordmark: `SOUQTECH` in Space Grotesk, uppercase, `0.14em` tracking. The final `T` may be accented with Electric Blue in compact contexts.
- Minimum size: 20px mark, 96px full lockup.
- Clear space: one mark diameter on all sides.

---

## 2. Visual Direction

### 2.1 Composition principles

1. **Asymmetry with an underlying grid.** Every section uses a 12-column grid, but content deliberately spans 5/7, 4/8 or 7/5. The grid is visible through hairlines and tick marks.
2. **One hero object per scene.** A laptop, a GPU, a chip, a storefront — never a wall of equal cards.
3. **Layers, not flatness.** Background field → atmospheric glow → technical grid → content → metadata overlay.
4. **Alternating temperature.** Dark cinematic sections alternate with bright metallic/editorial sections. The page never becomes a single dark theme.
5. **Technical annotations as texture.** Catalog numbers, coordinates, update timestamps, verification states, and crop marks are part of the visual language.
6. **The italic is the human.** Instrument Serif italic is reserved for the emotional word in each headline. Everything else is engineered.

### 2.2 Section rhythm

| # | Section | Temperature | Background | Primary accent |
| --- | --- | --- | --- | --- |
| 00 | Navigation | Dark glass | Deep Space | Cyan / Electric Blue |
| 01 | Cinematic Hero | Dark, cinematic | Deep Space + chromatic glow | Cyan + Signal Orange |
| 02 | Brand strip | Dark | Deep Space | Chrome Silver |
| 03 | Explore Technology | Bright, metallic | Soft White / Chrome | Electric Blue |
| 04 | Featured Products | Dark editorial | Industrial Gray / Deep Space | Signal Orange |
| 05 | Compare Prices | Bright, clinical | Soft White | Electric Blue + Cyan |
| 06 | Device Finder | Deep, technical | Deep Space | Holographic Cyan |
| 07 | Merchants & Workshops | Warm chrome | Chrome Silver / Soft White | Signal Orange |
| 08 | Closing | Dark, dramatic | Deep Space + orange horizon | Signal Orange |
| 09 | Footer | Dark | Deep Space | Chrome Silver |

---

## 3. Color System

### 3.1 Core tokens

| Token | Hex | Role |
| --- | --- | --- |
| `--st-void` | `#080D19` | Primary dark field. |
| `--st-deep` | `#0C1424` | Raised dark surfaces. |
| `--st-industrial` | `#293342` | Dark cards, hardware panels. |
| `--st-electric` | `#315CFF` | Primary action, links, selection. |
| `--st-cyan` | `#00E5FF` | Live signal, verified states, scan lines. |
| `--st-orange` | `#FF9D42` | Price drops, availability, heat, CTA accent. |
| `--st-chrome` | `#C9D0D9` | Metallic borders, bright section type. |
| `--st-white` | `#E7F1FF` | Primary type on dark. |
| `--st-paper` | `#F1F5FA` | Bright section field. |
| `--st-ink` | `#0A1020` | Type on bright sections. |
| `--st-muted` | `#7E8CA3` | Secondary metadata. |
| `--st-violet` | `#7A5CFF` | Chromatic gradient support only. |

### 3.2 Usage rules

- **Electric Blue** is the only primary action colour. Never use it for decorative text at small sizes.
- **Cyan** means *live / verified / compatible*. It is a state colour, not a background colour.
- **Orange** means *price / availability / urgency*. Use sparingly; it should feel like a warning light, not a theme.
- Bright sections use ink on paper with blue/cyan accents; dark sections use white on deep space with orange/cyan signals.
- Gradients are always **directional and atmospheric** (radial glows, chrome sweeps, iridescent edges), never full-card rainbow fills.
- Minimum text contrast: WCAG AA. Muted text on dark is lightened to `#9AA9BE`; muted on light is `#56657A`.

### 3.3 Gradient recipes

- **Hero aurora:** radial cyan 0% → transparent 55%, radial violet 0% → transparent 60%, radial orange 0% → transparent 50%, over `#080D19`.
- **Chrome sweep:** `linear-gradient(115deg, #F7FAFF 0%, #C9D0D9 28%, #8E9AAC 48%, #EAF2FF 64%, #AEB9C8 100%)`.
- **Holographic edge:** `conic-gradient(from 180deg, #00E5FF, #315CFF, #7A5CFF, #FF9D42, #00E5FF)` at 1px border, masked to the rim.
- **Signal gradient:** `linear-gradient(90deg, #315CFF, #00E5FF)` for progress, underlines, and live states.

---

## 4. Typography

### 4.1 Families

| Role | Family | Weights | Notes |
| --- | --- | --- | --- |
| Display / UI | **Space Grotesk Variable** | 300–700 | Geometric, technical, slightly idiosyncratic. |
| Editorial accent | **Instrument Serif** | 400 italic | Reserved for one emotional word per headline. |
| Body / UI | **Manrope Variable** | 300–700 | Highly legible at 14–17px. |
| Metadata / prices | **JetBrains Mono Variable** | 400–600 | Catalog numbers, prices, coordinates, statuses. |

Fonts are self-hosted through `@fontsource-variable` packages. No external font requests.

### 4.2 Scale

| Token | Size | Line height | Tracking | Use |
| --- | --- | --- | --- | --- |
| `display-xl` | `clamp(3.6rem, 8.4vw, 9rem)` | `0.86` | `-0.045em` | Hero H1 |
| `display-lg` | `clamp(2.8rem, 5.8vw, 5.8rem)` | `0.92` | `-0.035em` | Section H2 |
| `display-md` | `clamp(2rem, 3.4vw, 3.4rem)` | `0.98` | `-0.025em` | Feature titles |
| `title-lg` | `1.5rem` | `1.15` | `-0.02em` | Card titles |
| `body-lg` | `1.0625rem` | `1.6` | `0` | Lead paragraphs |
| `body` | `0.9375rem` | `1.65` | `0` | Default |
| `label` | `0.6875rem` | `1.2` | `0.18em` | Uppercase mono labels |
| `micro` | `0.625rem` | `1.2` | `0.16em` | Technical metadata |

### 4.3 Rules

- Display type is tight and large; body type is calm and readable.
- Italic serif words are always lowercase or title case, never uppercase.
- Numerals in prices and specs use JetBrains Mono with `font-variant-numeric: tabular-nums`.
- Uppercase is reserved for labels and short technical strings. Never set paragraphs in uppercase.
- Maximum measure: 62ch for body copy, 46ch for leads.

---

## 5. Layout System

### 5.1 Grid

- Max width: `1560px`.
- Page gutter: `clamp(20px, 4vw, 64px)`.
- 12 columns, `24px` gutter desktop / `16px` tablet / `12px` mobile.
- Section vertical padding: `clamp(80px, 10vw, 160px)`.
- Full-bleed backgrounds, contained content. Technical rules may bleed to the viewport edge.

### 5.2 Breakpoints

| Name | Width | Behaviour |
| --- | --- | --- |
| `xs` | `< 480px` | Single column, reduced display scale, compact nav. |
| `sm` | `480–767px` | Single column, horizontal scroll for galleries. |
| `md` | `768–1023px` | 8-column grid, stacked editorial blocks. |
| `lg` | `1024–1439px` | 12-column grid, full navigation, reduced hero scale. |
| `xl` | `≥ 1440px` | Full composition, telemetry rail visible. |

### 5.3 Spacing scale

`4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128, 160` px.

### 5.4 Technical framing

- Sections are marked with a mono index: `01 / CATEGORY INDEX`.
- Corner ticks (8px L-shapes) appear on major media frames.
- Hairlines: `1px solid rgba(255,255,255,0.12)` on dark, `rgba(10,16,32,0.12)` on light.
- Frames use clipped corners (`clip-path: polygon(...)`) rather than large border radii.
- Cards use `2px` radius; controls use `999px`; media frames use `0–4px`.

---

## 6. Component Styles

### 6.1 Buttons

| Variant | Surface | Text | Border | Hover |
| --- | --- | --- | --- | --- |
| Primary | Electric Blue → cyan gradient | White | none | Lift 2px, glow, arrow slides. |
| Signal | Signal Orange | Deep Space | none | Warm glow, slight scale. |
| Ghost dark | Transparent | Soft White | `rgba(255,255,255,0.22)` | Border brightens, surface fills 6%. |
| Ghost light | Transparent | Ink | `rgba(10,16,32,0.18)` | Surface fills 4%. |

All buttons: `min-height 44px`, pill radius, mono uppercase label at 11px with `0.14em` tracking, icon 14–16px. Focus ring: 2px cyan offset 3px.

### 6.2 Cards

- **Product card:** dark industrial surface, 1px chrome border, image area with 4:3 or 1:1 crop, metadata row, price in mono, favorite and compare controls.
- **Offer row:** light surface, 1px hairline, merchant monogram, city, availability dot, price, delta bar. Selected state: Electric Blue left rule + tinted surface.
- **Merchant card:** SpotlightCard surface with pointer-following light, monogram, city coordinates, rating, specialities.
- **Status pill:** mono 10px uppercase, dot + label. Confirmed = cyan, Merchant reported = blue, Community reported = orange, Unknown = muted.

### 6.3 Navigation

- Fixed, full-width, transparent over hero; after 24px scroll, a glass surface with 1px bottom hairline appears.
- Left: logo lockup. Centre: pill nav with animated hover capsule (`layoutId`). Right: search, favorites count, account, primary CTA.
- Search opens a full-screen command palette with product search, recent queries, and category shortcuts.
- Mobile: logo + search + menu. Menu is a full-height dark panel with large editorial links.

### 6.4 Inputs

- Dark: transparent, 1px white 16% border, 48px height, mono placeholder. Focus: cyan border + glow.
- Light: paper surface, 1px ink 14% border. Focus: Electric Blue.
- Newsletter form uses React Hook Form + Zod, inline validation, success state.

### 6.5 Comparison tray

- Fixed bottom, dark glass, appears when at least one product is queued.
- Shows product thumbnails, count, "Compare now" primary, clear action.
- Motion spring entry from below; respects reduced motion.

---

## 7. Backgrounds

1. **Hero field:** layered radial auroras + fine 64px grid + 1px vertical rules + canvas particle drift + bottom horizon line.
2. **Light sections:** paper gradient with a faint 48px blueprint grid, chrome edge highlights, and oversized outlined numerals.
3. **Dark sections:** deep space with industrial gray panels, radial orange/blue heat, and noise overlay at 3–5% opacity.
4. **Network section:** schematic node field with city coordinates and animated signal pulses, not a literal map.
5. **Closing:** orange horizon glow, oversized outlined `SOUQTECH` watermark, chromatic edge.

No background should compete with the content. Atmospheric layers stay below 35% opacity except the hero aurora.

---

## 8. Image Treatment

- Hardware imagery is the hero: large, high contrast, no decorative 3D.
- Default treatment: slight desaturation (`saturate(0.9)`), deep contrast (`contrast(1.05)`), and a dark gradient scrim for type legibility.
- Hover: saturation returns to 1.05 and a chrome sheen sweeps across.
- Duotone is used only for category accordion panels (grayscale → colour on active).
- Every media frame carries crop ticks, a catalog code, and a caption in mono.
- No stock-photo people unless they are part of a real workshop/merchant story. Current homepage uses hardware and workshop imagery only.

---

## 9. Responsive Behaviour

- **Desktop:** full 12-column compositions, telemetry rail, pointer-following light, horizontal category accordion.
- **Laptop:** reduced display scale, tighter gutters, category accordion remains horizontal.
- **Tablet:** hero image moves below copy, featured grid becomes 2 columns, compare becomes stacked, device finder becomes vertical.
- **Mobile:** single column, display type scales down, nav collapses, category accordion becomes a horizontal snap scroller, comparison tray becomes a compact bar, all pointer-only effects disabled.
- **Reduced motion:** no Lenis smoothing, no canvas particles, no parallax, no auto marquees; all reveals become opacity-only or instant.

---

## 10. Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`.
- Visible focus states on every interactive element.
- All icon-only buttons have `aria-label`.
- Status is never conveyed by colour alone: dot + text label.
- Images have meaningful alt text; decorative layers are `aria-hidden`.
- Search palette traps focus, closes on Escape, restores focus.
- Minimum target size 44×44px on touch.
- `prefers-reduced-motion` respected across Motion, GSAP, Lenis, canvas, and CSS animations.

---

## 11. Content & Data Rules

- All prices and availability are labelled **DEMO DATA** in the UI.
- Products and merchant offers are separate entities: one product has many offers.
- Compatibility states: `CONFIRMED`, `MERCHANT_REPORTED`, `COMMUNITY_REPORTED`, `UNKNOWN`.
- Syrian cities used: Damascus, Aleppo, Latakia, Homs, Tartus.
- Prices displayed in USD for demo clarity, with a note that settlement currency is configured per merchant.
- Real brand and product names are used for realism; no real merchant is implied. Merchant names are fictional.

---

## 12. Implementation Notes

- React 19 + TypeScript + Vite 8.
- Tailwind CSS v4 via `@tailwindcss/vite`.
- Motion for React for component and layout animation.
- GSAP + ScrollTrigger for hero scroll choreography and the category accordion.
- Lenis for smooth scrolling, integrated with GSAP's ticker.
- React Bits components are vendored as source under `src/components/reactbits/` and customised.
- TanStack Query wraps a mock-first API layer; components never import mock data directly.
- Zustand stores favourites, comparison queue, and UI overlays.
- Recharts renders the 90-day price signal.
- shadcn-style primitives (Button, Badge, Dialog, Input) live under `src/components/ui/`.

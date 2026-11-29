# SOUQTECH — ANIMATION SPECIFICATION

**Version:** 1.0 · Homepage foundation
**Motion principle:** *Instrument-grade motion.* Every movement communicates state, hierarchy, or depth. Nothing floats for decoration. Nothing loops loudly.

---

## 1. Motion System

### 1.1 Timing tokens

| Token | Duration | Use |
| --- | --- | --- |
| `instant` | `120ms` | Hover colour, focus ring. |
| `fast` | `220ms` | Small UI feedback, icon shifts. |
| `base` | `420ms` | Card hover, pill movement, dropdown. |
| `slow` | `720ms` | Section reveals, image masks. |
| `cinematic` | `1100–1600ms` | Hero entrance, closing statement. |

### 1.2 Easing tokens

| Token | Curve | Use |
| --- | --- | --- |
| `out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Primary reveal, transforms. |
| `in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Layout shifts, accordion. |
| `snap` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Small playful pops, badges. |
| `linear` | `linear` | Marquees, scan lines, progress. |

### 1.3 Stagger rules

- Text lines: `70–90ms`.
- Cards: `90–110ms`.
- Metadata chips: `45–60ms`.
- Never stagger more than 8 items; group the rest.

### 1.4 Global rules

- Transform and opacity only for continuous animation.
- `will-change` is applied only during active animation, not permanently.
- All GSAP contexts are reverted on unmount; all ScrollTriggers killed.
- All Motion components use `useReducedMotion()` or CSS media query fallbacks.
- Lenis is disabled when `prefers-reduced-motion: reduce`.
- Canvas particle field pauses when off-screen and on reduced motion.
- Pointer-following effects are disabled on touch devices.

---

## 2. Navigation

| Field | Detail |
| --- | --- |
| **Component** | `Navbar` (custom, Motion for React) |
| **Purpose** | Establish hierarchy and orient the user. |
| **Trigger** | Mount; scroll > 24px; hover/focus on nav items; mobile menu open. |
| **Initial state** | Transparent bar, logo and links at full opacity. |
| **Final state** | Glass surface, 1px bottom hairline, reduced height; hover capsule glides to active item. |
| **Duration** | 420ms (surface), 320ms (capsule). |
| **Easing** | `out-expo` |
| **Stagger** | Nav links 55ms on mount. |
| **Scroll behaviour** | Surface state toggles once past 24px; no hide-on-scroll (navigation must stay predictable). |
| **Mouse interaction** | Hover capsule follows pointer within the nav group using a shared `layoutId`. |
| **Responsive** | Desktop pill nav; tablet compact; mobile full-screen menu with staggered editorial links. |
| **Library** | Motion for React |
| **Source** | Original SouqTech component. |

### 2.1 Search palette

| Field | Detail |
| --- | --- |
| **Component** | `SearchOverlay` |
| **Purpose** | Fast product discovery without leaving the page. |
| **Trigger** | Search button, `⌘K` / `Ctrl+K`, `/` when not typing. |
| **Initial state** | `opacity: 0`, `scale: 0.98`, `y: -8px`, backdrop `blur(0)`. |
| **Final state** | `opacity: 1`, `scale: 1`, `y: 0`, backdrop `blur(18px)`. |
| **Duration** | 280ms. |
| **Easing** | `out-expo` |
| **Stagger** | Results 30ms. |
| **Scroll behaviour** | Locks page scroll while open. |
| **Mouse interaction** | Hover row tint; click selects. |
| **Responsive** | Full-screen sheet on mobile, centred panel on desktop. |
| **Library** | Motion for React + Radix Dialog semantics. |
| **Source** | Original SouqTech component. |

---

## 3. Cinematic Hero

### 3.1 Hero entrance

| Field | Detail |
| --- | --- |
| **Component** | `Hero` |
| **Purpose** | Deliver a memorable first impression and establish the brand's technical/cinematic identity. |
| **Trigger** | Mount, after fonts are ready. |
| **Initial state** | Background glow at 0 opacity; grid at 0; headline lines clipped below their baseline; laptop image `scale(1.08)`, `opacity: 0`, `y: 40px`; metadata chips hidden. |
| **Final state** | Glow 1, grid 0.55, headline lines at rest, laptop `scale(1)`, `opacity: 1`, `y: 0`, chips visible. |
| **Duration** | 1500ms total; headline 1100ms; laptop 1400ms; chips 600ms after 900ms. |
| **Easing** | `out-expo`; image uses a custom `cubic-bezier(0.22, 1, 0.36, 1)`. |
| **Stagger** | Eyebrow → headline line 1 → line 2 → lead → CTAs → stats, 90ms apart. |
| **Scroll behaviour** | On scroll, the laptop moves `y: 0 → 120px` and `scale: 1 → 0.94`; the headline moves `y: 0 → -60px` and fades to 0.25; the background grid shifts `y: 0 → 40px`. Scrub is linked to the first 80vh. |
| **Mouse interaction** | The hero image and its glow layers shift by ±12px based on pointer position (spring, stiffness 60, damping 18). Disabled on touch/reduced motion. |
| **Responsive** | On mobile, the image stacks under the copy, pointer parallax disabled, scroll scrub reduced to opacity only. |
| **Library** | GSAP + ScrollTrigger (scroll), Motion for React (pointer springs), custom canvas. |
| **Source** | Original SouqTech composition. |

### 3.2 Signal field (canvas)

| Field | Detail |
| --- | --- |
| **Component** | `SignalField` |
| **Purpose** | Suggest a live market: drifting data points connected by faint signal lines. |
| **Trigger** | Hero in view. |
| **Initial state** | Points scattered, opacity 0. |
| **Final state** | 42 points drift slowly; lines appear between points closer than 130px; opacity 0.35. |
| **Duration** | Continuous, 60fps target. |
| **Easing** | Linear drift with sinusoidal wobble. |
| **Scroll behaviour** | Pauses when hero leaves the viewport. |
| **Mouse interaction** | Points within 160px of the pointer are gently repelled. |
| **Responsive** | 42 points desktop, 18 mobile; disabled entirely on reduced motion. |
| **Library** | Custom Canvas 2D. |
| **Source** | Original SouqTech component. |

### 3.3 Decrypted eyebrow

| Field | Detail |
| --- | --- |
| **Component** | `DecryptedText` |
| **Purpose** | Reinforce the "live market signal" story. |
| **Trigger** | In view, once. |
| **Initial state** | Scrambled characters, cyan tint. |
| **Final state** | `SOUQTECH / MARKET SIGNAL 001 — DAMASCUS`. |
| **Duration** | 900ms. |
| **Easing** | Character settle, `cubic-bezier(0.22, 1, 0.36, 1)`. |
| **Stagger** | Sequential reveal from start. |
| **Scroll behaviour** | Plays once when 40% visible. |
| **Mouse interaction** | None. |
| **Responsive** | Same, but shorter string on `< 480px`. |
| **Library** | React Bits `DecryptedText`, customised. |
| **Source** | https://reactbits.dev/text-animations/decrypted-text |

### 3.4 Brand loop

| Field | Detail |
| --- | --- |
| **Component** | `LogoLoop` |
| **Purpose** | Establish trust through recognizable hardware brands. |
| **Trigger** | In view. |
| **Initial state** | Loop starts at x=0. |
| **Final state** | Continuous leftward drift at 38px/s. |
| **Duration** | Continuous. |
| **Easing** | Linear. |
| **Scroll behaviour** | Continues; pauses on hover. |
| **Mouse interaction** | Pause + scale 1.04 on hovered item. |
| **Responsive** | Same; reduced speed on mobile. |
| **Library** | React Bits `LogoLoop`, customised. |
| **Source** | https://reactbits.dev/components/logo-loop |

---

## 4. Explore Technology (Category Accordion)

| Field | Detail |
| --- | --- |
| **Component** | `AccordionGallery` |
| **Purpose** | Turn category discovery into an editorial, spatial experience instead of a generic card grid. |
| **Trigger** | Hover (desktop) / tap (mobile) on a panel; section enters view. |
| **Initial state** | Active panel expanded to 52%, others compressed; images grayscale. |
| **Final state** | Active panel expands, image gains colour and parallax; label rises; count and metadata fade in. |
| **Duration** | 600ms. |
| **Easing** | `power3.out` (GSAP). |
| **Stagger** | 60ms across panel labels. |
| **Scroll behaviour** | Section header reveals with `whileInView` once. Panels do not scroll-jack. |
| **Mouse interaction** | Hover changes active panel; pointer position drives a 6° tilt and image parallax. |
| **Responsive** | Horizontal accordion on desktop/laptop; on mobile, a horizontal snap scroller of category cards (GSAP accordion disabled below 768px). |
| **Library** | GSAP + React Bits `AccordionGallery`, customised. |
| **Source** | https://reactbits.dev/components/accordion-gallery |

---

## 5. Featured Products

| Field | Detail |
| --- | --- |
| **Component** | `FeaturedSection`, `TiltedCard`, `GlareHover` |
| **Purpose** | Present hardware as desirable objects and make comparison effortless. |
| **Trigger** | Section enters view; pointer hover; favourite/compare click. |
| **Initial state** | Cards `opacity: 0`, `y: 48px`; image mask closed. |
| **Final state** | Cards at rest; image mask open; hover tilts card 8°, lifts 6px, and sweeps a chrome glare. |
| **Duration** | 720ms reveal; 420ms hover; 220ms favourite pop. |
| **Easing** | `out-expo` reveal; `in-out` hover. |
| **Stagger** | 110ms between cards. |
| **Scroll behaviour** | `whileInView` once, `margin: -12%`. |
| **Mouse interaction** | Tilt ±8°, glare follows pointer, image parallax 18px. Disabled on touch. |
| **Responsive** | Large feature card 7 cols → full width; smaller cards 5 cols → 2-up → 1-up. |
| **Library** | Motion for React + React Bits `TiltedCard` and `GlareHover`. |
| **Source** | https://reactbits.dev/components/tilted-card · https://reactbits.dev/components/glare-hover |

### 5.1 Favorite toggle

| Field | Detail |
| --- | --- |
| **Component** | `FavoriteButton` |
| **Purpose** | Immediate, satisfying feedback for saving a product. |
| **Trigger** | Click / keyboard. |
| **Initial state** | Outline heart. |
| **Final state** | Filled orange heart, count increments in nav. |
| **Duration** | 260ms. |
| **Easing** | `snap` |
| **Stagger** | None. |
| **Scroll behaviour** | None. |
| **Mouse interaction** | Hover scale 1.08; click scale 0.9 → 1.15 → 1. |
| **Responsive** | Same. |
| **Library** | Motion for React + Zustand. |
| **Source** | Original SouqTech component. |

### 5.2 Comparison queue

| Field | Detail |
| --- | --- |
| **Component** | `CompareTray` |
| **Purpose** | Make the core value proposition tangible: compare products across merchants. |
| **Trigger** | Adding the first product to compare. |
| **Initial state** | `y: 120%`, `opacity: 0`. |
| **Final state** | `y: 0`, `opacity: 1`. |
| **Duration** | 420ms spring (stiffness 260, damping 26). |
| **Easing** | Spring. |
| **Stagger** | Thumbnails 40ms. |
| **Scroll behaviour** | Fixed; does not affect layout. |
| **Mouse interaction** | Remove chips; clear all. |
| **Responsive** | Compact bar on mobile; thumbnails hidden, count + CTA remain. |
| **Library** | Motion for React + Zustand. |
| **Source** | Original SouqTech component. |

---

## 6. Compare Prices

| Field | Detail |
| --- | --- |
| **Component** | `CompareSection` |
| **Purpose** | Demonstrate price transparency and merchant competition. |
| **Trigger** | Section in view; offer selection; range toggle. |
| **Initial state** | Offer rows `x: -24px`, `opacity: 0`; bars at 0 width; chart path not drawn. |
| **Final state** | Rows at rest; bars scale to their price delta; chart draws left to right. |
| **Duration** | 600ms rows; 900ms chart. |
| **Easing** | `out-expo`; chart `easeInOut`. |
| **Stagger** | 80ms per offer row. |
| **Scroll behaviour** | `whileInView` once. |
| **Mouse interaction** | Hover row highlights; click selects offer and updates the summary panel; range toggle re-animates chart. |
| **Responsive** | Two columns → stacked; chart height reduces to 160px. |
| **Library** | Motion for React + Recharts. |
| **Source** | Original SouqTech composition. |

---

## 7. Device Finder

| Field | Detail |
| --- | --- |
| **Component** | `DeviceFinder` |
| **Purpose** | Reduce purchase anxiety by showing verified compatible parts. |
| **Trigger** | Device selection; compatibility filter; section in view. |
| **Initial state** | First device active; right panel `opacity: 0`, `y: 24px`. |
| **Final state** | Active device highlighted with cyan scan line; compatible parts stagger in. |
| **Duration** | 480ms panel transition; 60ms stagger. |
| **Easing** | `out-expo`. |
| **Stagger** | 60ms per part. |
| **Scroll behaviour** | Section header reveal only; no pinning. |
| **Mouse interaction** | Hover device card shows a scan highlight; click switches device. |
| **Responsive** | Device list horizontal scroll on mobile; details stack below. |
| **Library** | Motion for React (`AnimatePresence`, `layoutId`). |
| **Source** | Original SouqTech component. |

### 7.1 Compatibility status

| Field | Detail |
| --- | --- |
| **Component** | `StatusPill` |
| **Purpose** | Communicate confidence in compatibility without colour alone. |
| **Trigger** | Render / filter. |
| **Initial state** | `opacity: 0`, `scale: 0.96`. |
| **Final state** | `opacity: 1`, `scale: 1`. |
| **Duration** | 220ms. |
| **Easing** | `snap`. |
| **Stagger** | 40ms. |
| **Scroll behaviour** | None. |
| **Mouse interaction** | Tooltip on hover/focus explaining the state. |
| **Responsive** | Same. |
| **Library** | Motion for React + Radix Tooltip. |
| **Source** | Original SouqTech component. |

---

## 8. Merchants & Workshops

| Field | Detail |
| --- | --- |
| **Component** | `NetworkSection`, `SpotlightCard` |
| **Purpose** | Make the marketplace feel local, human, and verified. |
| **Trigger** | Section in view; pointer move over merchant cards; city node hover. |
| **Initial state** | Map nodes `scale: 0`, lines `pathLength: 0`; cards `opacity: 0`, `y: 32px`. |
| **Final state** | Nodes pop in, lines draw, cards stagger up. |
| **Duration** | 900ms lines; 600ms cards. |
| **Easing** | `out-expo`. |
| **Stagger** | Nodes 90ms; cards 110ms. |
| **Scroll behaviour** | `whileInView` once. |
| **Mouse interaction** | Spotlight light follows pointer across card surface; city node hover highlights connected merchant. |
| **Responsive** | Map above list; nodes remain tappable; spotlight disabled on touch. |
| **Library** | Motion for React + React Bits `SpotlightCard`. |
| **Source** | https://reactbits.dev/components/spotlight-card |

---

## 9. Closing Experience

| Field | Detail |
| --- | --- |
| **Component** | `ClosingSection`, `Magnet` |
| **Purpose** | End on a confident, memorable brand statement and a clear action. |
| **Trigger** | Section in view; pointer near CTA. |
| **Initial state** | Headline lines clipped; watermark `x: 0`; glow 0.4; CTA `y: 24px`, `opacity: 0`. |
| **Final state** | Headline at rest; watermark drifts; glow 1; CTA visible; magnet pulls the button toward the cursor. |
| **Duration** | 1200ms headline; 700ms CTA. |
| **Easing** | `out-expo`; magnet spring stiffness 170, damping 16. |
| **Stagger** | 100ms. |
| **Scroll behaviour** | Headline lines reveal on view; watermark parallax ±40px with scroll. |
| **Mouse interaction** | Magnetic CTA within 120px radius, max offset 18px; disabled on touch/reduced motion. |
| **Responsive** | Smaller display type; watermark hidden on `< 480px`; magnet disabled. |
| **Library** | Motion for React + React Bits `Magnet`. |
| **Source** | https://reactbits.dev/components/magnet |

---

## 10. Global Scroll & Reveal

| Field | Detail |
| --- | --- |
| **Component** | `useSmoothScroll`, `Reveal` |
| **Purpose** | Create a cohesive, premium scroll feel and consistent section entrances. |
| **Trigger** | Mount; section enters view. |
| **Initial state** | `opacity: 0`, `y: 32px`, optional `clipPath: inset(0 0 100% 0)`. |
| **Final state** | `opacity: 1`, `y: 0`, `clipPath: inset(0 0 0 0)`. |
| **Duration** | 720ms. |
| **Easing** | `out-expo`. |
| **Stagger** | 80ms per child. |
| **Scroll behaviour** | `whileInView`, `once: true`, `margin: -10%`. |
| **Mouse interaction** | None. |
| **Responsive** | Same; reduced motion becomes instant. |
| **Library** | Motion for React; Lenis for smoothing. |
| **Source** | Original SouqTech components. |

### 10.1 Lenis integration

- Lenis instance created once at app root.
- `lenis.on('scroll', ScrollTrigger.update)`.
- GSAP ticker drives `lenis.raf(time * 1000)`.
- `gsap.ticker.lagSmoothing(0)`.
- Cleanup: destroy Lenis, remove ticker callback, kill ScrollTriggers.
- Disabled on `prefers-reduced-motion: reduce` and on touch devices where native momentum is preferable.

---

## 11. Component Source Register

| Component | Source | Usage |
| --- | --- | --- |
| `DecryptedText` | React Bits | Hero eyebrow, live metadata. |
| `LogoLoop` | React Bits | Brand marquee. |
| `AccordionGallery` | React Bits | Category discovery. |
| `TiltedCard` | React Bits | Featured hero product. |
| `GlareHover` | React Bits | Secondary product cards / CTA surfaces. |
| `SpotlightCard` | React Bits | Merchant and workshop cards. |
| `CountUp` | React Bits | Market statistics. |
| `Magnet` | React Bits | Primary CTAs. |
| Scroll/parallax | Motion for React (`useScroll`, `useTransform`, `useSpring`) | Hero, closing, section reveals. |
| ScrollTrigger | GSAP | Hero scrub, category accordion. |
| Smooth scroll | Lenis | Global scroll feel. |
| Price chart | Recharts | Compare section. |
| Primitives | shadcn/ui patterns (Radix + CVA + Tailwind) | Button, Badge, Dialog, Input. |

All vendored React Bits files live in `src/components/reactbits/`. Each retains its upstream structure and is customised only through documented props and local styling. No component is claimed as a library component unless its source is present and used.

---

## 12. Performance Budget

- Hero canvas: max 42 particles, DPR capped at 2, paused off-screen.
- No more than 3 concurrent infinite animations.
- All images lazy-loaded below the fold; hero image `fetchpriority="high"`.
- GSAP ScrollTriggers: one per section maximum.
- Motion layout animations limited to nav capsule, compare selection, and device finder.
- Target: 60fps on a mid-range laptop; no layout thrash on scroll.
- Reduced motion path: no Lenis, no canvas, no marquee, no parallax; content remains fully usable.

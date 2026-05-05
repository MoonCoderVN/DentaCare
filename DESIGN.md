# Design System Inspired by Elite Dental

## 1. Visual Theme & Atmosphere

Elite Dental's design system embodies a modern, healthcare-forward aesthetic that balances professionalism with warmth and approachability. The visual identity combines vibrant magenta accents with deep, stable charcoal neutrals, creating a confident yet welcoming atmosphere. The design leverages bright, optimistic yellow elements (as seen in summer campaigns) alongside clean whites and carefully controlled spacing to communicate precision, expertise, and patient care. The overall mood is contemporary dental practice meets digital-first healthcare provider—trustworthy, specialized, and engaging for both consultation seekers and returning patients.

**Key Characteristics**
- Bold magenta-to-purple accent palette signaling energy and medical credibility
- Deep charcoal and black text for maximum readability and hierarchy
- Soft, generous whitespace emphasizing clarity and professionalism
- Rounded button forms (`24px` to `40px` radii) softening technical interfaces
- Playful, illustrative elements (cartoon teeth, mascots) humanizing clinical content
- Accessible blue links for navigation and CTAs
- Consistent use of `SVN Poppins` family for modern, friendly typography

## 2. Color Palette & Roles

### Primary
- **Brand Magenta** (`#B01F8E`): Primary call-to-action buttons, hero accents, brand identity anchor
- **Deep Purple** (`#68026D`): Semantic emphasis, secondary headings, premium service indicators
- **Dark Plum** (`#701659`): Hover states, reinforced hierarchy, decorative accents

### Accent Colors
- **Warm Magenta** (`#A94E92`): Soft interactive states, secondary buttons, muted brand presence
- **Bright Blue** (`#0D6EFD`): Links, external navigation, secondary CTAs
- **Deep Charcoal** (`#212529`): Primary text, major headings, structural elements (most used token)

### Interactive
- **Button Base** (`#B01F8E`): Primary button backgrounds with white text
- **Button Hover** (`#A94E92`): Reduced saturation for tactile feedback
- **Link Color** (`#0D6EFD`): Standard link underlines and secondary interactive elements
- **Deep Gray** (`#2A2F38`): Secondary button text and muted interactive components

### Neutral Scale
- **Pure White** (`#FFFFFF`): Backgrounds, card surfaces, text contrast base
- **Light Gray** (`#EDEEF2`): Subtle background tints, section dividers
- **Pale Lavender** (`#EAE4F0`): Soft section backgrounds, form input focus states
- **Medium Gray** (`#BBBBBB`): Disabled text, secondary labels, low-emphasis content
- **Charcoal Gray** (`#666666`): Tertiary text, fine print, helper text
- **Dark Gray** (`#333333`): Secondary headings, sidebar text
- **Near Black** (`#222222`): Body text fallback, maximum contrast scenarios
- **Pure Black** (`#000000`): Footer backgrounds, modal overlays, critical text

### Surface & Borders
- **Form Background** (`#FFF9FD`): Input field backgrounds with warm tint
- **Border Gray** (`#DDDDDD`): Input and card borders, subtle dividers
- **Surface Tint** (`#EAE4F0`): Card backgrounds, modal surfaces

### Semantic / Status
- **Success** (`#28A745`): Positive confirmations, approved states
- **Error** (`#DC3545`): Validation failures, destructive actions, error messages
- **Warning** (`#FFC107`): Alert states, cautionary messaging
- **Info** (`#0D6EFD`): Informational alerts, secondary messaging

### Shadow Colors
- **Modal Shadow** (`rgba(201, 107, 197, 0.35) 0px 4px 40px 0px`): Soft elevation for overlay panels
- **Button Glow** (`rgb(169, 18, 175) 0px 0px 13.1px 2px`): Active button emphasis, focus indicator

## 3. Typography Rules

### Font Family
**Primary:** SVN Poppins (Regular, Medium, Bold, Light) — modern, geometric sans-serif with excellent readability on screens and print
**Fallback Stack:** `'SVN Poppins', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`

**Secondary:** None specified; Poppins serves all roles in this system

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|------|------|------|--------|-------------|----------------|-------|
| **Display** | SVN Poppins Bold | 46px | 500 | 55.2px | 0px | Hero headlines, campaign titles; strong personality |
| **Heading 1** | SVN Poppins Bold | 40px | 500 | 50px | 0px | Page titles, major section breaks |
| **Heading 2** | SVN Poppins Bold | 28px | 500 | 33.6px | 0px | Subsection heads, card titles |
| **Heading 3** | SVN Poppins Regular | 36px | 800 | 45px | 0px | Bold body emphasis, service names |
| **Body Large** | SVN Poppins Regular | 16px | 400 | 24px | 0px | Main content, descriptions, rich text |
| **Body Regular** | SVN Poppins Regular | 14px | 400 | 21px | 0px | Default paragraph text, list items |
| **Button** | SVN Poppins Bold | 14px | 800 | 17.5px | 0px | Primary and secondary buttons |
| **Link** | SVN Poppins Regular | 16px | 400 | 24px | 0px | Inline links, call-to-action links |
| **Input / Placeholder** | SVN Poppins Light | 12px | 400 | 18px | 0px | Form fields, helper text |
| **Caption** | SVN Poppins Regular | 12px | 400 | 18px | 0px | Supplementary text, footnotes |
| **Code** | Courier New / Monospace | 12px | 400 | 18px | 0px | Inline code, phone numbers |

### Principles
- **Emotional Hierarchy:** Use weight and size to guide scanning; never rely on color alone for hierarchy
- **Generous Line Heights:** Minimum `1.4x` ratio ensures text breathes and remains accessible at all sizes
- **Consistent Font Family:** Poppins' geometric letterforms create a unified, contemporary voice across all components
- **Mobile-First Scaling:** All sizes tested and readable at minimum `12px`; larger sizes compress gracefully on narrow screens
- **Contrast Standards:** All text meets WCAG AA standards (4.5:1 minimum) against background colors

## 4. Component Stylings

### Buttons

#### Primary Button
- **Background:** `#B01F8E`
- **Text Color:** `#FFFFFF`
- **Font:** SVN Poppins Bold, `14px`, weight 800
- **Padding:** `0px 15px`
- **Height:** `40px`
- **Border Radius:** `24px`
- **Border:** None
- **Box Shadow:** None (flat design)
- **Line Height:** `21px`
- **Hover State:** Background `#A94E92`, shadow `rgb(169, 18, 175) 0px 0px 13.1px 2px`
- **Active State:** Background `#68026D`, no shadow
- **Disabled State:** Background `#BBBBBB`, Text `#FFFFFF`, cursor not-allowed

#### Secondary Button (Ghost / Outline)
- **Background:** Transparent
- **Text Color:** `#A94E92`
- **Font:** SVN Poppins Regular, `14px`, weight 800
- **Padding:** `14px 14px`
- **Height:** Auto
- **Border Radius:** `0px`
- **Border:** None
- **Box Shadow:** None
- **Line Height:** `21px`
- **Hover State:** Text `#B01F8E`, background `#EAE4F0`
- **Active State:** Text `#68026D`

#### Tertiary Button (Text-only)
- **Background:** Transparent
- **Text Color:** `#222222`
- **Font:** SVN Poppins Regular, `14px`, weight 800
- **Padding:** `14px 14px`
- **Height:** Auto
- **Border Radius:** `0px`
- **Border:** None
- **Box Shadow:** None
- **Line Height:** `21px`
- **Hover State:** Text `#B01F8E`
- **Active State:** Text `#68026D`

#### Icon Button
- **Background:** Transparent
- **Icon Color:** `#222222`
- **Font:** SVN Poppins Regular, `32px`, weight 800
- **Padding:** `8px 0px`
- **Height:** `32px`
- **Width:** `32px`
- **Border Radius:** `0px`
- **Border:** None
- **Line Height:** `24px`
- **Hover State:** Icon color `#B01F8E`
- **Active State:** Icon color `#68026D`

#### Navigation Button
- **Background:** Transparent
- **Text Color:** `#222222`
- **Font:** SVN Poppins Regular, `14px`, weight 400
- **Padding:** `0px`
- **Height:** `49px`
- **Border Radius:** `0px`
- **Border:** None
- **Line Height:** `21px`
- **Hover State:** Text `#B01F8E`, bottom border `2px solid #B01F8E`
- **Active State:** Text `#B01F8E`, bottom border `2px solid #B01F8E`

### Cards & Containers

#### Default Card
- **Background:** `#FFFFFF`
- **Border:** `1px solid #DDDDDD`
- **Border Radius:** `20px`
- **Padding:** `24px` to `40px`
- **Box Shadow:** `rgba(201, 107, 197, 0.15) 0px 2px 8px 0px`
- **Text Color:** `#212529`

#### Elevated Card (Modal/Dialog)
- **Background:** `#FFFFFF`
- **Border:** None
- **Border Radius:** `22px`
- **Padding:** `32px` to `48px`
- **Box Shadow:** `rgba(201, 107, 197, 0.35) 0px 4px 40px 0px`
- **Text Color:** `#212529`

#### Tinted Section
- **Background:** `#EAE4F0` or `#EDEEF2`
- **Border:** None
- **Border Radius:** `0px`
- **Padding:** `48px 32px`
- **Box Shadow:** None
- **Text Color:** `#212529`

### Inputs & Forms

#### Text Input (Default)
- **Background:** `#FFF9FD`
- **Text Color:** `#666666`
- **Font:** SVN Poppins Light, `12px`, weight 400
- **Padding:** `9px 0px 9px 36px` (icon prefix)
- **Height:** `36px`
- **Border Radius:** `16px`
- **Border:** `0px` (borderless)
- **Box Shadow:** None
- **Line Height:** `18px`
- **Placeholder Color:** `rgba(169, 78, 146, 0.75)`
- **Focus State:** Background `#FFFFFF`, border `1px solid #B01F8E`, box-shadow `rgba(176, 31, 142, 0.1) 0px 0px 8px 0px`

#### Text Input (Bordered)
- **Background:** `#FFFFFF`
- **Text Color:** `#666666`
- **Font:** SVN Poppins Regular, `14px`, weight 400
- **Padding:** `0px 10px`
- **Height:** `33px`
- **Border Radius:** `20px`
- **Border:** `1px solid #DDDDDD`
- **Box Shadow:** None
- **Line Height:** `21px`
- **Focus State:** Border `1px solid #B01F8E`, box-shadow `rgba(176, 31, 142, 0.1) 0px 0px 8px 0px`

#### Text Input (Large / Contact Form)
- **Background:** `#FFFFFF`
- **Text Color:** `#666666`
- **Font:** SVN Poppins Medium, `12px`, weight 400
- **Padding:** `8.4px 8.4px 8.4px 45px` (icon prefix)
- **Height:** `40px`
- **Border Radius:** `24px`
- **Border:** `1px solid #EAE4F0`
- **Box Shadow:** None
- **Line Height:** `40px`
- **Focus State:** Border `1px solid #B01F8E`, background `#FFFFFF`, box-shadow `rgba(176, 31, 142, 0.1) 0px 0px 8px 0px`

#### Textarea
- **Background:** `#FFFFFF`
- **Text Color:** `#666666`
- **Font:** SVN Poppins Regular, `14px`, weight 400
- **Padding:** `12px 16px`
- **Min Height:** `120px`
- **Border Radius:** `16px`
- **Border:** `1px solid #DDDDDD`
- **Box Shadow:** None
- **Line Height:** `21px`
- **Focus State:** Border `1px solid #B01F8E`, box-shadow `rgba(176, 31, 142, 0.1) 0px 0px 8px 0px`

#### Input Error State
- **Border:** `1px solid #DC3545`
- **Box Shadow:** `rgba(220, 53, 69, 0.1) 0px 0px 8px 0px`
- **Error Text:** Color `#DC3545`, font `SVN Poppins Regular`, size `12px`, margin-top `4px`

#### Input Disabled State
- **Background:** `#EDEEF2`
- **Text Color:** `#BBBBBB`
- **Border:** `1px solid #DDDDDD`
- **Cursor:** Not-allowed
- **Opacity:** `0.6`

### Navigation

#### Horizontal Navigation Bar
- **Background:** `#B01F8E`
- **Height:** `49px`
- **Padding:** `0px 24px`
- **Text Color:** `#FFFFFF`
- **Font:** SVN Poppins Regular, `14px`, weight 400
- **Line Height:** `21px`

#### Navigation Item (Inactive)
- **Color:** `#FFFFFF`
- **Padding:** `0px 16px`
- **Border Bottom:** None
- **Hover State:** Border bottom `2px solid #FFFFFF`, text remains `#FFFFFF`

#### Navigation Item (Active)
- **Color:** `#FFFFFF`
- **Border Bottom:** `2px solid #FFFFFF`
- **Font Weight:** 500

#### Dropdown Menu
- **Background:** `#68026D`
- **Border:** `1px solid rgba(255, 255, 255, 0.2)`
- **Border Radius:** `0px`
- **Padding:** `8px 0px`
- **Box Shadow:** `rgba(0, 0, 0, 0.15) 0px 4px 12px 0px`
- **Item Padding:** `12px 24px`
- **Item Color:** `#FFFFFF`
- **Item Hover:** Background `#701659`

### Links

#### Inline Link (Default)
- **Background:** Transparent
- **Text Color:** `#0D6EFD`
- **Font:** SVN Poppins Regular, `16px`, weight 400
- **Padding:** `0px`
- **Border Radius:** `0px`
- **Border:** None
- **Text Decoration:** Underline
- **Line Height:** `24px`
- **Hover State:** Color `#0056CA`, text-decoration underline
- **Visited State:** Color `#6C3FA0`

#### Link with Trailing Icon
- **Background:** `#FFFFFF`
- **Text Color:** `#0D6EFD`
- **Font:** SVN Poppins Regular, `16px`, weight 400
- **Padding:** `0px 32px 0px 0px`
- **Icon:** Right-aligned, `16px`, color `#0D6EFD`
- **Hover State:** Color `#0056CA`, icon color `#0056CA`

#### Large Link (CTA)
- **Background:** Transparent
- **Text Color:** `#8F20A3`
- **Font:** SVN Poppins Regular, `36px`, weight 800
- **Padding:** `0px`
- **Border Radius:** `0px`
- **Line Height:** `45px`
- **Hover State:** Color `#B01F8E`
- **Active State:** Color `#68026D`

### Badges

#### Badge (Default)
- **Background:** `#EAE4F0`
- **Text Color:** `#68026D`
- **Font:** SVN Poppins Bold, `12px`, weight 600
- **Padding:** `4px 12px`
- **Border Radius:** `16px`
- **Border:** None
- **Line Height:** `18px`

#### Badge (Primary)
- **Background:** `#B01F8E`
- **Text Color:** `#FFFFFF`
- **Font:** SVN Poppins Bold, `12px`, weight 600
- **Padding:** `4px 12px`
- **Border Radius:** `16px`
- **Border:** None

#### Badge (Status - Success)
- **Background:** `#E6F4EA`
- **Text Color:** `#137333`
- **Font:** SVN Poppins Regular, `12px`, weight 400
- **Padding:** `4px 12px`
- **Border Radius:** `16px`
- **Border:** `1px solid #34A853`

#### Badge (Status - Error)
- **Background:** `#FCE8E6`
- **Text Color:** `#B3261E`
- **Font:** SVN Poppins Regular, `12px`, weight 400
- **Padding:** `4px 12px`
- **Border Radius:** `16px`
- **Border:** `1px solid #F28482`

### Dividers
- **Color:** `#DDDDDD`
- **Thickness:** `1px`
- **Margin:** `24px 0px` (vertical) or `0px 24px` (horizontal)
- **Background:** Solid horizontal line spanning container width

### Floating Action Button (FAB)
- **Background:** `#B01F8E`
- **Icon Color:** `#FFFFFF`
- **Width / Height:** `50px` to `56px`
- **Border Radius:** `50%` (circular)
- **Position:** Fixed bottom-right, `24px` from edges
- **Box Shadow:** `rgba(201, 107, 197, 0.3) 0px 4px 12px 0px`
- **Hover State:** Background `#A94E92`, box-shadow `rgb(169, 18, 175) 0px 0px 13.1px 2px`

## 5. Layout Principles

### Spacing System

**Base Unit:** `8px`

**Spacing Scale (Multiples of 8px):**
- `4px` (0.5x) — Micro spacing, icon padding, tight grouping
- `8px` (1x) — Minimal spacing, button padding, list item gaps
- `12px` (1.5x) — Small spacing, form label gaps, badge padding
- `16px` (2x) — Standard spacing, element gutters, navigation padding
- `20px` (2.5x) — Section boundaries, moderate breathing room
- `24px` (3x) — Card padding, component spacing, default section margin
- `28px` (3.5x) — Emphasis spacing, feature section separation
- `32px` (4x) — Large padding, hero sections, container inset
- `40px` (5x) — Extra-large spacing, major section gaps
- `48px` (6x) — Page section separation, full-width padding
- `52px` (6.5x) — Accent spacing for visual emphasis
- `72px` (9x) — Hero section margins, page breaks

**Usage Context:**
- Button padding: `8px` to `16px` horizontal, `0px` to `12px` vertical
- Card padding: `24px` to `48px` depending on content density
- Section margins: `40px` to `72px` top/bottom
- Form field gaps: `16px` vertical, `24px` horizontal
- List item spacing: `12px` to `16px` between items

### Grid & Container

**Max Width:** `1200px` for desktop content, `1400px` for full-bleed sections

**Column Strategy:** 12-column grid at desktop breakpoints
- Desktop (≥1024px): 12 columns, `24px` gutter
- Tablet (768px–1023px): 8 columns, `20px` gutter
- Mobile (320px–767px): 4 columns, `16px` gutter

**Container Padding:**
- Desktop: `32px` to `48px` horizontal
- Tablet: `24px` horizontal
- Mobile: `16px` horizontal

**Section Patterns:**
1. **Full-width Hero:** Spans viewport, content centered in `1200px` container
2. **Content & Sidebar:** 70/30 split, left-aligned main content, right navigation or upsell
3. **Feature Grid:** Responsive card grid (3 cols → 2 cols → 1 col)
4. **Form Section:** Centered container, max-width `600px`, generous whitespace
5. **Footer:** Multi-column layout (4 cols desktop, stacked mobile)

### Whitespace Philosophy

Elite Dental embraces generous, intentional whitespace to convey professionalism and reduce cognitive load. Spacing hierarchy reinforces visual priority: major sections breathe with `48px` to `72px` gaps, while grouped components use tighter `12px` to `24px` spacing. This creates rhythm and guides the eye through the patient journey. Empty space around hero imagery and CTAs draws focus without clutter. Form inputs and contact areas particularly benefit from surrounding whitespace, signaling importance and approachability.

### Border Radius Scale

- `0px` — Navigation bars, modals, full-width sections (square, authoritative)
- `3px` — Subtle inputs, minimal form fields (barely rounded)
- `16px` — Default cards, standard inputs, contained components
- `20px` — Button variants, form fields (secondary style), slightly softened
- `22px` — Modal/dialog boxes, elevated surfaces
- `24px` — Primary buttons, emphasized components, friendly tone
- `40px` — Large button variants, accent buttons, maximum friendliness
- `50%` — Floating action buttons, circular avatars, badges with extreme rounding
- `262.5px` — Intentional placeholder or extreme overflow; typically not used

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| **Flat (Inline)** | No shadow | Navigation, text links, icon buttons |
| **Raised (1)** | `rgba(201, 107, 197, 0.15) 0px 2px 8px 0px` | Default cards, form containers |
| **Elevated (2)** | `rgba(201, 107, 197, 0.35) 0px 4px 40px 0px` | Modals, dialogs, overlays, prominent cards |
| **Interactive (Focus)** | `rgb(169, 18, 175) 0px 0px 13.1px 2px` (ring) | Active buttons, focused inputs, hover states |

**Shadow Philosophy:**

Elite Dental uses a subtle, color-aligned shadow system. Rather than hard black shadows, magenta-tinted shadows (`rgba(201, 107, 197, ...)`) reflect the brand color and create a cohesive, branded depth layer. Shadows are soft and diffused, never harsh, to maintain the professional-yet-approachable tone.

**Key Principles:**
- Small elevations (cards) use low opacity, tight blur
- Modals use higher opacity and wider blur for clear separation
- Interactive states use sharp focus rings instead of shadows to indicate reachability
- No shadow stacking — each level replaces the previous, never compounds
- Shadows increase blur and opacity simultaneously to feel natural

## 7. Do's and Don'ts

### Do

- **Use semantic colors intentionally.** Magenta for primary CTAs, blue for secondary links, grayscale for supporting text. Never mix roles.
- **Maintain consistent button styling.** All primary actions use `#B01F8E` rounded buttons; secondary actions use text or ghost variants.
- **Apply the `8px` spacing scale ruthlessly.** Every margin and padding should be a multiple of `8px` for visual coherence and component reusability.
- **Prioritize whitespace.** More breathing room signals professionalism; never cram content.
- **Leverage SVN Poppins across all text.** No alternate fonts; consistency reinforces brand identity.
- **Use focus rings on interactive elements.** Keyboard accessibility demands visible focus; implement `2px` solid magenta outline on all buttons and inputs.
- **Test shadow visibility on light backgrounds.** Ensure `rgba(201, 107, 197, ...)` shadows are legible against white surfaces.
- **Size text for readability at mobile.** Minimum `12px` on inputs, `14px` body text, never smaller.
- **Stack form fields vertically with `16px` gaps.** Horizontal forms work only in wide layouts; default to single-column.
- **Group related actions.** Primary button left, secondary right; confirm/cancel patterns always in that order.

### Don't

- **Don't use purple or magenta for body text.** Reserved for interactive and heading elements only; confuses hierarchy.
- **Don't skip focus states.** Every interactive element (button, link, input) must have a clear `:focus` indicator.
- **Don't violate the spacing scale.** No random `10px`, `13px`, or `25px` margins; the system provides complete coverage.
- **Don't stack shadows.** One elevation level per element; multiple shadows create visual noise.
- **Don't use colors outside the defined palette.** No custom oranges, greens, or unofficial brand colors.
- **Don't make buttons smaller than `40px` tall.** Minimum touch target; small buttons frustrate mobile users and violate accessibility standards.
- **Don't nest modals deeply.** Avoid stacking multiple dialogs; simplify information architecture.
- **Don't apply rounded corners to full-width navigation.** Flat edges signal structural solidity; reserve rounding for contained components.
- **Don't underestimate contrast.** All text (especially on brand colors) must meet WCAG AA; use the contrast checker before shipping.
- **Don't mix font weights without intention.** Weight conveys hierarchy; stick to the defined scale or risk muddying meaning.

## 8. Responsive Behavior

### Breakpoints

| Name | Width | Key Changes |
|------|-------|-------------|
| **Mobile** | 320px–767px | 4-column grid, `16px` gutter, single-column layouts, stacked navigation, enlarged touch targets (`44px` minimum) |
| **Tablet** | 768px–1023px | 8-column grid, `20px` gutter, 2-column content areas, collapsible navigation, `40px` touch targets |
| **Desktop** | 1024px–1199px | 12-column grid, `24px` gutter, full layouts, horizontal navigation, refined spacing |
| **Large Desktop** | 1200px+ | Same as desktop; cap container width at `1200px`–`1400px` to prevent text line lengths exceeding `80` characters |

**Responsive Font Scaling:**
- Display (h1): `32px` mobile → `40px` tablet → `46px` desktop
- Heading 2 (h2): `24px` mobile → `28px` tablet → `40px` desktop
- Heading 3 (h3): `20px` mobile → `24px` tablet → `28px` desktop
- Body: `14px` mobile/tablet → `16px` desktop
- Button: Always `14px`
- Input: Always `12px` (increase padding instead)

### Touch Targets

**Minimum sizes for interactive elements on mobile:**
- Buttons: `44px` × `44px` (height × width or padding equivalent)
- Links: `40px` × `40px` minimum touch area
- Form inputs: `40px` height minimum
- Navigation items: `48px` height with `16px` horizontal padding
- Icon buttons: `44px` × `44px` (circle or square)

**Tap spacing:** `8px` to `12px` minimum gap between adjacent interactive elements to prevent accidental misses.

### Collapsing Strategy

**Navigation:**
- Desktop: Horizontal bar with dropdowns
- Tablet (768px): Horizontal bar, dropdowns collapse to hamburger at `<768px`
- Mobile: Hamburger icon opens slide-out drawer, full-height navigation menu

**Grid Layouts:**
- 3-column (desktop) → 2-column (tablet) → 1-column stacked (mobile)
- Maintain aspect ratios for image cards; swap from landscape to portrait on mobile
- Hero sections: Full-width on all sizes; reduce image height on mobile (`200px` → `300px`), increase text size slightly

**Forms:**
- Desktop: 2-column form layout (name + email side-by-side)
- Tablet (768px–1023px): Single column
- Mobile: Always single column; label above input, full width
- Form spacing remains `16px` vertical across all breakpoints

**Spacing Adjustments:**
- Section padding: `48px` desktop → `32px` tablet → `24px` mobile
- Component margins: `40px` desktop → `24px` tablet → `16px` mobile
- Gutter between cards: `24px` desktop → `16px` tablet → `12px` mobile

**Typography Adjustments:**
- Reduce display sizes by `4px`–`6px` on tablet, `8px`–`12px` on mobile
- Keep body text readable: minimum `14px` on all devices
- Never reduce button or input font size; adjust padding instead

## 9. Agent Prompt Guide

### Quick Color Reference

- **Primary CTA:** Brand Magenta (`#B01F8E`) — All primary buttons, hero accents, call-to-action links
- **Secondary CTA:** Bright Blue (`#0D6EFD`) — Links, secondary buttons, informational CTAs
- **Background:** Pure White (`#FFFFFF`) — Card and container backgrounds, default surface
- **Text (Primary):** Deep Charcoal (`#212529`) — Body copy, headings, main content (most common)
- **Text (Secondary):** Medium Gray (`#666666`) — Supporting text, helper labels, tertiary content
- **Text (Tertiary):** Medium Gray (`#BBBBBB`) — Disabled states, fine print, low-emphasis content
- **Heading Text:** Deep Charcoal (`#212529`) for dark backgrounds; Brand Magenta (`#B01F8E`) for accent headings
- **Form Background:** Soft Pink (`#FFF9FD`) — Default input backgrounds with warm tint
- **Form Border:** Border Gray (`#DDDDDD`) — Input and card borders
- **Section Background:** Pale Lavender (`#EAE4F0`) or Light Gray (`#EDEEF2`) — Alternate sections, subtle visual breaks
- **Accent (Purple):** Deep Purple (`#68026D`) — Emphasis elements, premium indicators, navigation dropdowns
- **Error State:** Error Red (`#DC3545`) — Validation failures, destructive actions
- **Success State:** Success Green (`#28A745`) — Confirmations, approved actions
- **Warning State:** Warning Amber (`#FFC107`) — Alerts, cautionary messaging

### Iteration Guide

1. **Color Priority:** Always start with `#B01F8E` for primary CTAs; use `#0D6EFD` for secondary navigation links. Never invent new accent colors; the palette is complete.

2. **Typography Foundation:** Set body text to `SVN Poppins Regular, 16px, line-height 24px` on desktop, `14px` on mobile. All headings use SVN Poppins Bold; scale sizes per the hierarchy table.

3. **Spacing Consistency:** Build all margins and padding in multiples of `8px`. Default section gaps are `48px` (desktop), `32px` (tablet), `24px` (mobile). No exceptions.

4. **Button Styles:** Primary buttons are always `#B01F8E` background with `#FFFFFF` text, `24px` border-radius, `40px` height. Add hover state with shadow `rgb(169, 18, 175) 0px 0px 13.1px 2px`. Secondary buttons use transparent backgrounds with magenta text.

5. **Input Consistency:** All text inputs have `12px` font (SVN Poppins Light), `40px` height (including padding), `24px` border-radius, and `1px solid #DDDDDD` border. On focus, change border to `#B01F8E` and add `rgba(176, 31, 142, 0.1)` box shadow.

6. **Elevation System:** Use only three shadow levels: flat (none), raised (`rgba(201, 107, 197, 0.15) 0px 2px 8px 0px`), and elevated (`rgba(201, 107, 197, 0.35) 0px 4px 40px 0px`). Never add custom shadows; match existing palette-aligned values.

7. **Focus States:** Every interactive element must have `:focus` and `:focus-visible` states. Use `2px solid #B01F8E` outline or equivalent ring shadow. Never remove outline for aesthetics; accessibility trumps appearance.

8. **Mobile-First Breakpoints:** Develop mobile layouts first at `320px`, then scale up: tablet `768px` (add 2-column layouts), desktop `1024px` (full grid, horizontal nav). Test all breakpoints; no layout should break between defined points.

9. **Form Validation:** Implement inline validation: error state uses `1px solid #DC3545` border, error text in `#DC3545` at `12px`. Display errors below input with `4px` top margin. Avoid blocking form submission; suggest corrections instead.

10. **Accessibility Compliance:** Ensure all text meets WCAG AA contrast (4.5:1 minimum). Label all form inputs with `<label>` tags. Include `alt` attributes on all images. Keyboard navigation must work without mouse; no elements hidden from tab order unless intentionally skipped.

11. **Component Reusability:** Design all components to accept prop variants (`primary`, `secondary`, `ghost`, `disabled`). Build modular button, input, and card components; avoid one-off styles. Use CSS custom properties (CSS variables) for color, spacing, and typography roles to enable theming.

12. **Responsive Images:** Use `max-width: 100%` and `height: auto` for all images. Provide `srcset` and `<picture>` for multiple device densities. Hero images: `400px` height mobile, `600px` tablet, `800px` desktop. Never crop images; use object-fit if needed.

---

**This design system provides complete coverage for Elite Dental's digital properties. Implement components by cross-referencing color values, typography sizes, and spacing units defined here. All CSS should be generated from these tokens; never hardcode colors or sizes outside this system.**
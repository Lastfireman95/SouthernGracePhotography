# Southern Grace Photography - Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based with Rustic Aesthetic

Drawing inspiration from artisanal photography portfolios (Squarespace templates, Format) combined with rustic, handcrafted visual language. The design emphasizes organic layouts, warm textures, and generous breathing room to let photography shine while maintaining a Southern, heritage-inspired aesthetic.

**Core Principles:**
- Photography-first: Images drive the experience
- Rustic elegance: Handcrafted meets professional
- Organic flow: Natural, non-rigid layouts
- Authentic connection: Personal, approachable feel

## Typography

**Font Families (via Google Fonts):**
- Display/Headings: "Playfair Display" (serif, elegant rustic)
- Body Text: "Montserrat" (clean, readable sans-serif)
- Accents: "Dancing Script" (handwritten for brand name, special touches)

**Hierarchy:**
- Hero Headline: text-5xl md:text-7xl, font-bold (Playfair Display)
- Section Headers: text-4xl md:text-5xl, font-semibold (Playfair Display)
- Package Titles: text-2xl md:text-3xl, font-medium (Playfair Display)
- Body: text-base md:text-lg, font-normal (Montserrat)
- Captions: text-sm, italic (Montserrat)
- Brand Name: text-3xl, font-normal (Dancing Script)

## Layout System

**Spacing Primitives:** Tailwind units of 4, 6, 8, 12, 16, 20, 24

**Container Strategy:**
- Full-width hero: w-full
- Content sections: max-w-7xl mx-auto px-6 md:px-12
- Text-heavy content: max-w-4xl mx-auto
- Gallery grids: max-w-screen-2xl mx-auto

**Vertical Rhythm:**
- Hero section: min-h-screen
- Content sections: py-16 md:py-24
- Component spacing: space-y-12 md:space-y-16
- Card padding: p-6 md:p-8

## Component Library

### Navigation
**Style:** Sticky transparent-to-solid header
- Logo (Dancing Script) on left
- Navigation links: Home, Gallery, Packages, Contact (right-aligned on desktop, hamburger on mobile)
- Subtle border-bottom on scroll
- Height: h-20 md:h-24

### Hero Section
**Layout:** Full-screen immersive with overlay
- Large hero image showcasing best photography work
- Centered overlay content with semi-transparent treatment
- Brand name in Dancing Script (large, prominent)
- Tagline below in Playfair Display
- Primary CTA button with blur backdrop
- Scroll indicator at bottom

### Photo Gallery
**Masonry Grid Layout:**
- Asymmetric masonry grid (Pinterest-style) for organic feel
- 1 column mobile, 2 columns tablet, 3-4 columns desktop
- Images: Various aspect ratios (2:3, 3:2, 1:1 mixed)
- Hover effect: Subtle zoom with caption overlay
- Gap: gap-4 md:gap-6
- Category filter tabs above grid

### Package/Pricing Section
**Card-Based Layout:**
- 3-column grid on desktop (grid-cols-1 md:grid-cols-3)
- Each package card elevated with border styling
- Card structure:
  - Package name header (Playfair Display)
  - Price prominently displayed (text-4xl)
  - Decorative divider (botanical/organic separator)
  - Feature list with checkmark icons (Heroicons)
  - CTA button at bottom
- Center card slightly elevated (featured package)
- Padding: p-8 md:p-12

### Contact Form Section
**Two-Column Layout (desktop):**
- Left: Contact form (60% width)
  - Fields: Name, Email, Phone, Session Type (dropdown), Date Preference, Message
  - Labels above inputs with required indicators
  - Input styling: Generous padding (p-4), border treatment
  - Submit button: Full-width on mobile, auto on desktop
- Right: Information sidebar (40% width)
  - Location details
  - Phone/Email with icons
  - Business hours
  - Small map embed
- Stacked single column on mobile

### Footer
**Comprehensive Multi-Section:**
- Three-column layout (desktop)
  - Column 1: Brand name (Dancing Script), tagline, social links
  - Column 2: Quick navigation links
  - Column 3: Newsletter signup form
- Bottom bar: Copyright, privacy policy link
- Padding: py-16
- Subtle top border

### Buttons
**Primary CTA:**
- Padding: px-8 py-4
- Rounded: rounded-full
- Font: text-base md:text-lg, font-semibold
- When on images: backdrop-blur-md with semi-transparent background

**Secondary:**
- Similar sizing with border treatment instead of solid fill
- Rounded: rounded-full

### Icons
**Library:** Heroicons (via CDN)
- Check icons for package features
- Contact icons (phone, email, location)
- Social media icons
- Navigation menu icon (mobile)

## Images

**Hero Image:**
- Full-screen landscape photography showcasing Southern Grace Photography' best work
- Subjects: Wedding couple, family portrait, or scenic Southern landscape
- Lighting: Golden hour, warm natural light
- Composition: Centered subjects with environmental context
- Treatment: Slight vignette to draw focus, overlay for text readability

**Gallery Images (15-20 photos):**
- Mix of portrait and landscape orientations
- Content variety: Weddings, family sessions, individual portraits, Southern landscapes
- Consistent warm, natural editing style
- High-quality, professional composition

**Package Card Icons/Images:**
- Small decorative botanical illustrations or camera icons
- Keep minimal to avoid distraction from pricing content

**Contact Section:**
- Optional: Small embedded map showing business location
- Decorative texture background (subtle wood grain or paper texture)

## Animations

**Minimal, Purposeful Motion:**
- Hero: Gentle parallax scroll on hero image
- Gallery: Subtle zoom on image hover (scale-105)
- Buttons: Standard hover lift (transform scale)
- Page sections: Gentle fade-in on scroll (use sparingly, only for key sections)

**No Animations:**
- Navigation transitions
- Form interactions
- Pricing cards
- Footer elements

## Accessibility

- All form inputs with associated labels and placeholders
- High contrast ratios for text on images
- Focus states on all interactive elements (ring-2 ring-offset-2)
- Alt text for all gallery images
- Keyboard navigation support throughout
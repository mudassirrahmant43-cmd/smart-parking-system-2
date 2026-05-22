---
name: Kinetic Campus
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#001e2f'
  on-tertiary-container: '#008cc7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#c9e6ff'
  tertiary-fixed-dim: '#89ceff'
  on-tertiary-fixed: '#001e2f'
  on-tertiary-fixed-variant: '#004c6e'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for high-velocity decision-making within a university infrastructure context. The brand personality is **efficient, secure, and modern**, bridging the gap between institutional stability and forward-thinking smart technology. 

The aesthetic follows a **Modern Corporate** direction with a heavy emphasis on **Dashboard-oriented Card Layouts**. It utilizes deep structural values to establish trust, while leveraging vibrant accent colors to indicate real-time data states. The interface should feel like a precision instrument: utilitarian yet polished, prioritizing clarity of information above decorative elements. High-contrast data visualization and systematic density are the core pillars of the visual language.

## Colors

The palette is anchored by **Deep Navy (#0F172A)**, providing a professional and stable foundation for navigation and primary text. **Emerald (#10B981)** serves as the primary action and "success" color, strategically used to represent parking availability and positive system states.

- **Primary:** Deep Navy for high-level branding, sidebars, and primary headings.
- **Secondary:** Emerald Green for CTA buttons, availability indicators, and success states.
- **Tertiary:** Sky Blue for informational accents, link states, and interactive secondary elements.
- **Surface:** A range of cool grays (Slate) to define card boundaries and background contrasts without introducing visual noise.
- **Semantic:** Strict adherence to the traffic-light metaphor for parking status (Green/Yellow/Red).

## Typography

The typography system utilizes **Inter** for all primary UI and reading experiences due to its exceptional legibility and neutral, tech-focused character. For technical data, sensor IDs, and parking stall numbers, **JetBrains Mono** is introduced to provide a distinct "data-driven" feel and improved character recognition in dense tables.

Scale usage follows a strict hierarchy: 
- Use **Display** sizes only for dashboard hero metrics (e.g., total available spots).
- **Headlines** should use a Semi-Bold weight (600) to ensure clear section departures.
- **Labels** (monospaced) are reserved for status badges, timestamps, and ID tags.

## Layout & Spacing

The design system employs a **12-column fluid grid** for desktop and a **single-column fluid layout** for mobile. The spacing rhythm is based on a **4px baseline**, ensuring all components and containers align to a consistent mathematical grid.

- **Dashboard Layout:** Utilizes a fixed-width left navigation sidebar (280px) with a fluid main content area.
- **Content Density:** High-density spacing (`sm` and `md`) is preferred within data tables and grid patterns to maximize information visibility.
- **Padding:** Main containers use `lg` (24px) padding to provide breathing room between complex data cards.
- **Reflow:** On mobile devices, sidebars collapse into a bottom navigation bar or a "hamburger" menu to prioritize the parking map and status indicators.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Ambient Shadows**. The design system avoids heavy gradients, opting for flat surfaces that "lift" via subtle, blurred shadows.

- **Level 0 (Background):** Slate-50 surface, no shadow.
- **Level 1 (Cards/Tables):** White surface with a "Soft Ambient" shadow (Y: 2px, Blur: 8px, Color: Navy @ 5% opacity).
- **Level 2 (Dropdowns/Modals):** White surface with a "Deep Ambient" shadow (Y: 10px, Blur: 20px, Color: Navy @ 10% opacity).
- **Outlines:** All cards and interactive inputs use a 1px border (#E2E8F0) to ensure edge definition against the light background.

## Shapes

The design system adopts a **Rounded** aesthetic to soften the technical nature of the application. 

- **Primary Containers:** Large cards and dashboard modules use `rounded-2xl` (1.5rem) to create a modern, approachable feel.
- **Interactive Elements:** Buttons and input fields use `rounded-lg` (1rem) for a consistent "squircle" appearance.
- **Status Badges:** Use a fully pill-shaped (999px) radius to distinguish them from structural elements.

## Components

### Navigation
- **Sidebar:** Deep Navy background with Sky Blue active states. Icons should be line-art style (24px) with high optical clarity.
- **App Bar:** Clean white background, 1px bottom border, featuring a search bar for specific parking zones and user profile access.

### Buttons & Inputs
- **Primary Button:** Emerald Green with white text, using a subtle hover scale effect (1.02x).
- **Input Fields:** High-contrast borders that turn Tertiary Blue on focus. Labels are always visible above the field in `label-sm`.

### Data Representation
- **Status Badges:** Vibrant backgrounds with high-contrast text. Example: "Available" uses Emerald-100 background with Emerald-900 text.
- **Interactive Grid:** A custom component representing the parking lot layout. Stalls are represented by `rounded-md` rectangles that change color based on occupancy.
- **Data Tables:** High-contrast rows with alternating backgrounds (Zebra striping). Headers are Deep Navy with white monospaced labels.

### Cards
- **Metric Cards:** Display a single large number (Display-lg) with a trend indicator (label-md) and a descriptive caption.
- **Zone Cards:** Feature a small sparkline showing occupancy trends over the last 24 hours.
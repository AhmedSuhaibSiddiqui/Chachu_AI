---
name: Obsidian Emerald
colors:
  surface: '#121416'
  surface-dim: '#121416'
  surface-bright: '#37393c'
  surface-container-lowest: '#0c0e11'
  surface-container-low: '#1a1c1e'
  surface-container: '#1e2022'
  surface-container-high: '#282a2c'
  surface-container-highest: '#333537'
  on-surface: '#e2e2e5'
  on-surface-variant: '#bbcabf'
  inverse-surface: '#e2e2e5'
  inverse-on-surface: '#2f3033'
  outline: '#86948a'
  outline-variant: '#3c4a42'
  surface-tint: '#4edea3'
  primary: '#4edea3'
  on-primary: '#003824'
  primary-container: '#10b981'
  on-primary-container: '#00422b'
  inverse-primary: '#006c49'
  secondary: '#c8c6c8'
  on-secondary: '#303032'
  secondary-container: '#474649'
  on-secondary-container: '#b7b4b7'
  tertiary: '#c8c6c9'
  on-tertiary: '#303033'
  tertiary-container: '#a4a2a6'
  on-tertiary-container: '#39393c'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#6ffbbe'
  primary-fixed-dim: '#4edea3'
  on-primary-fixed: '#002113'
  on-primary-fixed-variant: '#005236'
  secondary-fixed: '#e4e2e4'
  secondary-fixed-dim: '#c8c6c8'
  on-secondary-fixed: '#1b1b1d'
  on-secondary-fixed-variant: '#474649'
  tertiary-fixed: '#e4e1e5'
  tertiary-fixed-dim: '#c8c6c9'
  on-tertiary-fixed: '#1b1b1e'
  on-tertiary-fixed-variant: '#47464a'
  background: '#121416'
  on-background: '#e2e2e5'
  surface-variant: '#333537'
typography:
  headline-xl:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  body-base:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  body-sm:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: '0'
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style

The design system is built on a foundation of high-end technical minimalism, blending the precision of developer-centric tools with the atmospheric depth of glassmorphism. It targets a sophisticated audience that values clarity, performance, and a "pro" aesthetic. 

The visual language is defined by dark, layered surfaces that create a sense of infinite space, punctuated by razor-sharp emerald accents. The emotional response is one of calm authority and technological mastery—evoking the feeling of a high-performance command center that is both powerful and unobtrusive.

## Colors

The palette is anchored in deep Zinc tones. The primary background uses `#18181A`, while elevated surfaces transition to `#27272A`. Text follows a strict hierarchy: `#E4E4E7` for high-contrast headlines and `#A1A1AA` for secondary body text to maintain visual balance.

The Emerald Green (`#10B981`) is used sparingly as a "precision" accent—for success states, primary actions, and subtle glow effects. Border colors should remain low-contrast (`rgba(228, 228, 231, 0.1)`) to ensure the UI feels expansive rather than boxed-in.

## Typography

This design system utilizes **Geist** for its systematic, neutral, and technical character. Headlines feature tight letter spacing and a bold weight to command attention against the dark backgrounds. 

**JetBrains Mono** is introduced for small labels, metadata, and status indicators to reinforce the developer-centric, precise nature of the system. All type should prioritize legibility; use the Zinc white values to create clear contrast between headings and supporting text.

## Layout & Spacing

The layout follows a fluid 12-column grid system on desktop, transitioning to a single-column stack on mobile. We employ a 4px base unit to ensure all components and spacing intervals are mathematically consistent.

Layouts should favor generous negative space to emphasize the glassmorphic depth. Components are grouped using logical padding (16px, 24px, 32px) rather than heavy dividers. Use the `container-max` to ensure content remains readable on ultra-wide displays.

## Elevation & Depth

Depth is achieved through the interaction of three layers:
1.  **Base Layer:** The solid `#18181A` background.
2.  **Surface Layer:** Use semi-transparent glassmorphism (`rgba(24, 24, 26, 0.7)`) with a `20px` backdrop blur.
3.  **Accent Layer:** Subtle, 1px strokes of `rgba(228, 228, 231, 0.1)` on the top and left edges of cards to simulate a light source.

Shadows should be avoided in favor of "inner glows" and border highlights. If a shadow is required for extreme elevation (e.g., a modal), use a very large, soft blur (60px+) with 0.4 opacity, tinted with the primary emerald color to create a "bloom" effect.

## Shapes

The system uses a "Soft" roundedness profile (`0.25rem` or `4px`). This ensures that while the design feels modern, it retains a "crisp" and "engineered" edge. 

Interactive elements like buttons and input fields should strictly adhere to this radius. Avoid pill shapes or circles unless they are used for avatars or status pips. The uniformity of the 4px radius across all components is critical to maintaining the professional, structured aesthetic.

## Components

### Buttons
Primary buttons use the Emerald Green background with dark text. Secondary buttons are ghost-styled with a 1px border and an emerald hover state that includes a subtle `0 0 15px rgba(16, 185, 129, 0.3)` outer glow.

### Cards & Containers
Cards must use the backdrop-blur glass effect. Every card is encased in a 1px solid border using the `stroke_subtle` token. Ensure the background behind the cards has enough visual variety (like subtle radial gradients) to make the blur effect visible.

### Input Fields
Inputs are dark, nearly blending into the background, with a 1px border that brightens on focus. Use a monospaced font for input values to maintain the technical theme.

### Chips & Badges
Small, rectangular containers with the `label-mono` typography. Use a semi-transparent version of the emerald color for success states (e.g., `rgba(16, 185, 129, 0.1)` background with emerald text).

### Navigation
The navigation bar should be a "floating" glassmorphic element pinned to the top, using the same backdrop blur as cards but with a slightly higher transparency to keep the UI feeling light.
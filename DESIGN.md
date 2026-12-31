# Trendsetter Unicorns design system

The light theme uses white and ice blue for roughly 60% of the page, cyan and deeper blue shades for 30% and red for 10%. The logo colours are cyan #20A8D3 and red #CE303F. Text uses contrast-adjusted variants. The balance is a visual target across sections. Dark mode reverses the surface and text contrast. The original logo keeps its colours.

## Layout

Use the shared spacing tokens in site.css. The 8 px base produces 8, 16, 24, 32, 40, 48, 64 and 96 px steps. Allow smaller optical adjustments for borders, focus rings and icon alignment. Content is capped at 1344 px. Member cards use four, three or two columns.

## Type

Manrope labels use 12 and 14 px. Body text uses 16 px and introductions use 18 px. Card titles use 24 px on desktop. Section headings scale from 32 to 48 px and page titles from 48 to 80 px. The home display reaches 112 px. Narrow screens use smaller headings.

## Interaction

Keep the portrait and chapter title visible independently of WebGL. Three.js draws pointer-responsive rings at up to 30 frames per second while visible. ScrollTrigger coordinates the rings and content reveals. Lenis runs on fine pointers. Reduced motion uses native scrolling and a static background. Links, cards and buttons have focus, hover or pressed feedback.

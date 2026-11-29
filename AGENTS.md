## Responsive design

- Every new or changed page, component, layout, animation, and visual treatment must be responsive. Use Mobile at 767px and below, Tablet at 768?1199px, and Desktop at 1200px and above. Prefer the shared layout and spacing tokens. Use fluid Grid/Flexbox sizing, `clamp()`, and content-driven heights. Keep the Figma desktop layout and brand styling where they are specified.
- Preserve image aspect ratios and natural Korean line breaks. Test long content and prevent clipping and horizontal overflow. Keep mobile interactive targets at least 44?44px, with keyboard access, visible focus, and screen-reader labels. Never scale the whole page using CSS zoom or transforms.
- Keep the mobile navigation accessible with a keyboard and provide an Escape-to-close action. Respect reduced-motion preferences, lighten decorative effects on mobile and low-power devices, and use static/SVG artwork when WebGL is unavailable. Avoid layout shifts and preserve access to content during motion.
- Before completing UI changes, verify at 320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920px. Check overflow, image ratios, navigation, CTA links, carousel gestures and route transitions. Prefer Playwright across Chromium and WebKit when available, then run TypeScript and the production build.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

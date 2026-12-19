// Source: beUI "scroll-progress", https://beui.dev, via the platform design system.
// Licence: MIT. Adapted: pure CSS scroll-driven animation (see .scroll-progress in
// globals.css), so it costs no JavaScript and simply hides where unsupported.
export function ScrollProgress() {
  return <div aria-hidden className="scroll-progress" />;
}

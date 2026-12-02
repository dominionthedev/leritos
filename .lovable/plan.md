# Leritos product-site upgrade

## Experience
- Rework the home page into a polished, product-led sequence: animated Leritos prelude, terminal workspace showcase, realistic one-shot reactivity exhibit, integration ecosystem, live layout controls, and a concise closing invitation.
- Keep the existing detailed Workspace, Reactivity, Ecosystem, and Vision pages linked as the deeper product explanations; preserve Leritos branding, the tilde navigation, and the reusable design module.
- Use GSAP for the logo prelude, section entrances, terminal activity, and explicit replay/control interactions. Respect reduced-motion settings and keep all concept demos clearly illustrative.

## Technical details
- Add GSAP as a project dependency; keep home-page product copy and exhibits in page-level files, separate from `src/design/leritos` reusable presentation and viewport motion.
- Drive the reactivity sequence from a small typed event schedule and test the requested event order, thresholds, resource changes, and one-shot behavior.
- Add a dedicated product-site stylesheet, maintain token-based colors, and keep the existing TanStack routes and SEO metadata contracts.
- Verify the full page in desktop and mobile browsers, including responsive layout controls and the non-looping reactivity sequence; run focused tests and check preview diagnostics.

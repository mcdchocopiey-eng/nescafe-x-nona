# no na x NESCAFÉ — Always Moving. Never Boring.

Static campaign landing page (`HTML5`, `CSS3`, and `JavaScript`) prepared for permanent hosting on **GitHub Pages** under repository `nescafe-x-nona`.

## Project Structure

- `index.html` — Main landing page
- `styles.css` — Styling & responsive layout
- `app.js` — Interactive product cards, cart, 3-step checkout, and member carousel
- `tracking.js` — Analytics & pixel event placeholders (`PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`)
- `assets/` — Official brand logos, product cans, and campaign/member visuals
- `.nojekyll` — Disables Jekyll processing on GitHub Pages
- `.github/workflows/deploy.yml` — Automated GitHub Pages deployment workflow on push to `main`

## Before Launch

Update placeholder IDs and checkout URL in `tracking.js` (`META_PIXEL_ID`, `TIKTOK_PIXEL_ID`, `GA4_MEASUREMENT_ID`, `HOTJAR_ID`, `CHECKOUT_URL`) when production values are ready.

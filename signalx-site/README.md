# SIGNALX · website

## Host it right away
Upload the contents of `build/` to any static host (Netlify, Vercel, GitHub Pages, cPanel). Paths are relative, so it also works from a subfolder.

## Edit the source
```
yarn install
yarn start        # dev server
yarn build        # production build
```
All text and sample data live in `src/data/content.js`. 3D scenes are in `src/components/three/`, page sections in `src/components/site/`.

Stack: React 19, Three.js + React Three Fiber + drei, framer-motion, Lenis, Tailwind CSS.

Figures shown on the site (portfolio, scenarios, evidence) are sample data for illustration. SIGNALX outputs are for research and simulation only.

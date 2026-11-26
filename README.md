# Out to Sea & Into Fishing (出海与入渔) — 3D Beginner Fishing Guide

An interactive 3D beginner fishing tutorial inspired by [How It's Wired](https://how-its-wired.vercel.app/), built to visualize underwater rig physics, tackle selection, bait rigging, and essential knots.

> **Content Focus** (in-app UI & lessons are written in Simplified Chinese):
> - **Primary**: Offshore boat fishing for yellow croaker (vertical drop-in, 15–30m depth, soft-tip boat rods, PE main line + carbon leader + 3-hook string rig + 60–250g teardrop sinkers).
> - **Secondary**: Casual shore/breakwater casting (long surf/sea rods, anti-tangle booms, rocky bottom snag avoidance).
> - **Contrast**: Light Tai-style freshwater float fishing (still-water bobber tuning vs. flowing seawater).

## Interactive 3D Lessons

1. **Lesson 01 · Underwater World**: Side-by-side 3D cross-sections of boat drop-in, shore cast, and still-water float fishing, highlighting currents and the bottom `0.5–2m` yellow croaker feeding band.
2. **Lesson 02 · 5-Rig Tackle Lab & Exploded View**: Interactive 0–100% 3D exploded views for boat string rigs, shore anti-tangle booms, lure setups, iso float rigs, and Tai hand rods with click-to-focus part specs and buying tips.
3. **Lesson 03 · Bait Guide & 3D Hook Threading**: Visual comparison and step-by-step 3D hooking animations for sandworms, fresh shrimp, squid strips, and dough bait.
4. **Lesson 04 · Underwater Physics Lab**: Real-time simulation of tidal current speed, sinker weight (`20g–250g`), depth ruler, horizontal drift distance, terrain (sand vs. reef), jigging ("敲底逗鱼"), and rod-tip bite signals (plus a Tai float-tuning tab).
5. **Lesson 05 · 3D Knot Studio**: Scrubbable 360° dual-color 3D animations with per-step camera alignment for the Alberto leader knot, improved clinch knot, Palomar knot, dropper loop, and snell hook knot.
6. **Lesson 06 · 3D Offshore Tackle Box**: Interactive 3D deck showcase of 13 essential sea-fishing items with scene-based packing presets persisted in `localStorage`.
7. **Lesson 07 · Fish Finder Sonar Simulator**: Split 3D underwater acoustic cone + live scrolling 2D fish-finder display demonstrating fish arches, baitfish clouds, seabed weeds, and hard reef vs. soft mud bottom echoes (`200kHz` vs `83kHz`).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Zustand v5
- **3D Rendering**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Testing & Hosting**: Vitest, Wrangler (Cloudflare Workers Static Assets)

## Local Development

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run unit tests (physics & asset URL helpers)
npm run build    # Typecheck and build production bundle to dist/
```

## Platform-Agnostic Deployment

The frontend bundle (`dist/`) is decoupled from any specific cloud SDK. External heavy assets (future `.glb`, `.ktx2`, `.hdr`, or `.mp4` files) resolve through `getAssetUrl()` in [src/config/assets.ts](src/config/assets.ts), defaulting to `/cdn/*` and configurable via `VITE_ASSET_BASE_URL` (with sub-path support via `VITE_BASE_PATH`).

- **Cloudflare Workers Static Assets (Current)**:
  ```bash
  npx wrangler login
  npm run preview:cf   # Local Workers simulation
  npm run deploy:cf    # Build and deploy ./dist
  ```
- **Future R2 Heavy Asset Proxy / Other Hosts**: See [docs/DEPLOY.md](docs/DEPLOY.md) for enabling same-origin `/cdn/*` R2 proxying ([deploy/cloudflare/r2-cdn-worker.ts](deploy/cloudflare/r2-cdn-worker.ts)) or migrating to Nginx, Docker, OSS/S3, or GitHub Pages without changing `src/`.

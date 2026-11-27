# Out to Sea & Into Fishing (出海与入渔) — 3D Beginner Fishing Guide

An interactive 3D beginner fishing workbench inspired by [Electronics 101](https://electronics-101-six.vercel.app/) and [How It's Wired](https://how-its-wired.vercel.app/), organized around **Orthogonal Principles × Target Species Presets** to visualize underwater rig physics, wire-leader anti-bite protection, sonar interpretation, bait rigging, and essential knots.

> **Content Focus** (in-app UI & lessons are written in Simplified Chinese):
> - **Primary**: Offshore boat fishing for yellow croaker (`船钓黄鱼`, vertical drop-in, 15–30m depth, soft-tip boat rods, PE main line + carbon leader + 3-hook string rig + 60–200g teardrop sinkers).
> - **Night Marine**: Night boat fishing for silver hairtail (`夜钓带鱼`, mid-water 7–14m suspension, green submersible lure lamp, 7×7 steel wire anti-bite leader, glowing Tenya jig head + saury fillet).
> - **Shore**: Casual shore/breakwater casting (`岸钓黑鲷`, rocky bottom snag avoidance, L-shaped anti-tangle booms).
> - **Contrast**: Light Tai-style freshwater float fishing (`休闲台钓`, still-water 0.1g bobber tuning vs. flowing seawater).

## Interactive 3D Modes (Orthogonal Architecture)

1. **Mode 01 · 3D Fishing Physics Workbench (`3D 垂钓物理工作台`)**: Combines 4 one-click target species presets (`croaker`, `hairtail`, `bream`, `tai`) with free orthogonal controls for water depth, current speed, sinker weight, terrain (`sand` / `rock` / `wreck`), day/night lighting, rig architecture, bait choice (including dough washout & wire-leader warnings), and toggleable **Sonar Overlay** projecting a 3D acoustic cone + pulsing wave rings over the live scrolling fish-finder screen.
2. **Mode 02 · Components & Craft (`装备拆解与手艺工坊`)**:
   - **6-Rig 3D Exploded View**: Smoothly interpolated 0–100% exploded assemblies with dashed blueprint guides for Boat String Rig, Night Hairtail Tenya + Steel Wire, Shore Anti-Tangle Boom, Lure Casting, Iso Abo Float, and Tai Hand Rod.
   - **Bait Hooking & Current Washout**: 3D curve-sliding hook threading for sandworms, peeled shrimp, silver-skinned saury/squid, and dissolving dough plumes in flow.
   - **3D Knot Studio**: Scrubbable dual-color 3D animations with a 60fps traveling directional cone and auto step-camera alignment for the Alberto, Clinch, Palomar, Dropper Loop, and Snell knots.
3. **Mode 03 · Field Checklist & Tackle Box (`出海打包与安全清单`)**: Synced 14-item 3D deck tackle organizer filtered by target trip preset and persisted in `localStorage`.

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

# AGENTS.md

Guidelines for AI coding agents working in this repository.

## Project Scope
- Chinese-language interactive 3D beginner fishing guide (*How It's Wired*-inspired, light sea-blueprint UI).
- Content priority: **1) Boat fishing for yellow croaker (primary)**, **2) Casual shore fishing**, **3) Light Tai-style float fishing contrast**. Keep in-app copy beginner-friendly Chinese with clear anti-pitfall tips.

## Commands
- `npm run dev` — Start Vite dev server
- `npm test` — Run Vitest unit tests (`src/physics/physics.test.ts`, `src/config/assets.test.ts`)
- `npm run build` — Typecheck (`tsc -b`) and production build (`dist/`)
- `npm run preview:cf` — Build and preview locally via Cloudflare Workers Static Assets (`wrangler dev`)
- `npm run deploy:cf` — Build and deploy to Cloudflare Workers

## Rules
1. **Keep `src/` platform-agnostic**: Never import cloud-vendor SDKs or hardcode deployment domains inside `src/`. Route external heavy assets (`.glb`, `.ktx2`, `.hdr`, `.mp4`) via `getAssetUrl()` in [src/config/assets.ts](src/config/assets.ts) (defaults to `/cdn/*`, configured via `VITE_ASSET_BASE_URL`), and control sub-paths via `VITE_BASE_PATH`.
2. **Separate physics from rendering**: Keep calculations pure in `src/physics/` without React/WebGL dependencies, and update `src/physics/physics.test.ts` alongside formula changes.
3. **R3F performance & UX**: Keep the 6 lesson scenes lazy-loaded in [src/App.tsx](src/App.tsx). Do not reallocate `TubeGeometry` inside `useFrame`—animate via refs and dispose geometries on change. Keep `LabelPin` `zIndexRange` below HUD buttons (`z-20`) and yield `CameraRig` immediately on user drag.
4. **State compatibility**: [src/store/useAppStore.ts](src/store/useAppStore.ts) persists to `localStorage` (`fishing-3d-guide-storage-v1`); keep backward-compatible defaults or bump the storage version if changing shape.

## Required Checks
- Run `npm test && npm run build` after code edits.
- If modifying hosting/routing config (`wrangler.jsonc`, `vite.config.ts`, `src/config/assets.ts`), also verify `XDG_CONFIG_HOME=/tmp HOME=/tmp npx wrangler deploy --dry-run`.

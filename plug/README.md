TEAM 75 PROJECT PART 1: MOCKUP
STELLA MOUMTZI 3220127
ANAIS FARCHAT 3220280

===WELCOME TO PLUG===
A hub for your events and buddies!

## HOW TO RUN IT

### Option 1: Hosted Figma Prototype
Open the live Figma site directly in your browser:
- https://body-grab-11021683.figma.site

---

### Option 2: Run Locally

#### 1. Prerequisites
- **Node.js** `v24.22.1` (recommended via `nvm`)
- **pnpm** `10.34.3` (via Corepack) or **npm**

If you use `nvm` + `pnpm`:
```bash
nvm install 24.22.1
nvm use 24.22.1
corepack enable
corepack prepare pnpm@10.34.3 --activate
```

#### 2. Install Dependencies
Navigate to the project folder and install packages:
```bash
cd path/to/PLUG-MOCKUP
pnpm install
```
*(Or with npm: `npm install`)*

#### 3. Environment Setup (Optional)
If you want to customize the local site URL, copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

#### 4. Start the Development Server
```bash
pnpm dev
```
*(Or with npm: `npm run dev`)*

Once running, open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### Additional Scripts
- `pnpm build` / `npm run build` — Build the production bundle
- `pnpm preview` / `npm run preview` — Preview the production build locally on port `3000`
- `pnpm lint` / `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)

# Braden's Painting & Home Maintenance
Responsive React + TypeScript / Vite frontend for the Greater Knoxville business. This is a **prototype**, not a production service. The public site and local management portal use the same browser-only data store. No backend, authentication, payments, outbound email, or confirmed appointments are active.

## Run on Windows
Extract the contents of the ZIP directly into `D:\Projects\Peach\business` (the ZIP contains project files at its root).
Use Node.js 22 LTS (minimum 20.19) and PowerShell:
```powershell
cd D:\Projects\Peach\business
npm ci
npm run dev
```
Open the local address printed by Vite. Use `npm run build` for the production static build and `npm run preview` to preview it.

## Routes
- `/#/` — public landing page
- `/#/services` — searchable catalog and individual service detail pages
- `/#/service-areas` — eight requested communities and detail pages
- `/#/projects` — project gallery, filtering, individual project pages
- `/#/contact`, `/#/estimate`, `/#/schedule` — contact and demo request workflows
- `/#/admin` — overview, leads, gallery CRUD, jobs/schedule, estimate/invoice editor, print preview, settings
- `/#/customer` — fictional read-only customer portal preview

All navigation is hash-based to make initial static/GitHub Pages hosting compatible without a server router. Real SEO work later requires crawlable pre-rendered or server-rendered URLs, unique page metadata, sitemap and canonical URLs; the current hash-based routes are not production local SEO pages.

## Test and deploy
```powershell
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```
GitHub Actions workflow verifies unit tests and builds before publishing to Pages. In the repository settings select Pages → Source → GitHub Actions. The workflow runs on pushes to main. Use GitHub Pages for a development preview only; review GitHub's applicable hosting terms before a commercial launch. No repository has been created or deployed by this package.

## Domain and integration points
- `src/catalog.ts`: business profile, category/service catalog, service areas.
- `src/domain.ts`: typed business entities, validation, monetary calculation helpers.
- `src/repository.ts`: local persistence interface and seed projects.
- `src/store.tsx`: React provider, durable local updates, user-facing persistence errors.
- `src/PublicPages.tsx`, `src/Estimate.tsx`, `src/Admin.tsx`: UI flows.
- `public/images`: locally bundled project photos; no expiring CDN hotlinks.

## Production checklist
Replace local persistence with authenticated asynchronous API calls, scoped per business/tenant. Enforce identity and tenant permissions server-side, validate all data and MIME types, upload to R2 with signed URLs, use D1 or the chosen database for records. Add storage quotas, deletion and backups, audit log, notification service, consent, spam mitigation and real scheduling availability. Configure proper public website routes for search engines. Validate tax/discount rules and add invoice numbers and legal terms before using the estimate/invoice editor commercially. The customer portal is a presentation-only sample and admin is intentionally accessible for demonstration; never store real customer info in this prototype.

Before launch, James should confirm the supplied phone and email (different from his Facebook email), service list, service area, rights and consent for all posted photos, and scope/licensing/safety of electrical, plumbing and popcorn ceiling removal. Do not present repair-progress photos as before/after or completed projects. 

## Version 0.2.0 visual revision
Updated homepage and public navigation to follow the bold black/orange client-selected mockup. The town/house hero is illustrative, explicitly labeled, while project photos remain authentic Facebook images. The real logo/brand art is sourced from the Facebook page. Existing admin, customer demo, catalog, forms, data storage key and routing are unchanged. For an existing checkout, commit or back up local changes first, then extract the updated archive over the project and run `npm ci --include=dev`.

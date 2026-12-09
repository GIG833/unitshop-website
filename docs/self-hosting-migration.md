# UNITSHOP: self-hosted hosting migration readiness

## Scope
This branch does **not** switch DNS, Hosting, Supabase, Auth, or private files. It only enables an opt-in standalone Next.js build on a separate Node.js host/VPS. Vercel's normal build is unchanged.

## Platform requirements
- An always-on Node.js server supported by the host (Next.js 16 compatible). For a shared host, verify persistent processes and reverse proxy support—not just "Node.js" in the marketing plan.
- HTTPS/TLS, custom domain, process restart, secure environment variables, enough RAM/CPU for **all concurrent applications**, outbound HTTPS to Supabase, and deployment/rollback procedures.
- If using an unmanaged VPS: secure firewall/SSH, patching, backups, monitoring and a reverse proxy are the owner's/administrator's responsibility.
- Do **not** choose static-only PHP hosting for the UNITSHOP customer shop. It uses Next.js App Router and server-side API routes.

## Development / build (non-production)
1. Create a **separate staging environment**, not the live domain.
2. Configure the runtime environment variables already used by the production app, obtained directly from the appropriate service dashboards. Never copy secrets to Git or chat. `NEXT_PUBLIC_*` variables required by client code must also be set **during the build**.
3. From the repository in a trusted build environment, run:
   - `npm ci`
   - `npm run lint && npm run typecheck`
   - `node --test tests/*.test.mjs`
   - `UNITSHOP_SELF_HOSTED=1 npm run build`
4. The standalone output is `.next/standalone`; also copy `public` to `.next/standalone/public` and `.next/static` to `.next/standalone/.next/static`. Transfer those artifacts securely to the deployment server.
5. Start the application with `node server.js` inside the standalone directory (managed by the host's process manager). Bind the application to a local interface and reverse-proxy HTTPS through Nginx, Caddy or the provider's supported interface.
6. Test the **staging host** end-to-end on desktop and mobile: storefront categories, product photos, promotions, login, admin edits, Cart, COD checkout, MMQR proof upload, manual verification, order status and any private-storage access controls. **Do not create real orders or payments during testing.**
7. Make a tested database backup and secure private storage backup before production cutover. Preserve existing Vercel production and its DNS until staging passes.
8. Update domain DNS only when staging is validated. Confirm TLS, Supabase Auth allowed redirect URLs/site URL, callback origins, server logs, and rollback. Keep the previous hosting and backups until successful verification.

## Supabase cost note
Moving Next.js hosting **does not** remove Supabase egress. This project uses Supabase for PostgreSQL, Auth and Storage. Audit the organization's egress chart per project and the Storage bucket usage first. Product images are served via `/api/product-image` today, so product-image caching/compression or migrating **only public product images** is a separate cost-saving phase. Never make `payment-screenshots` public: payment evidence must retain private ACLs and authenticated access.

## Project-specific context
- The **UNITSHOP Stock** repository is a static HTML/JS build (Vercel currently serves `dist`): it does not require an always-on Node server, but its build script needs the existing owner UID environment variable during build. Database security is a separate concern; hiding costs in the browser is not sufficient.
- **GIG GAME SHOP** is a separate Next.js app with a pre-existing opt-in standalone build flag. Review its PostgreSQL and storage connections before migrating.
- Do not assume the three apps all use this project's Supabase instance.

## Go/no-go
Do not merge this PR or change DNS until the chosen target host's Node.js support, memory/CPU quota, bandwidth, SSL, persistent process support and staging test results are confirmed.

# Deployment and operations

## Local showroom

Use a supported Node release (24.22.3 or later in the Node 24 line) and npm. Run these commands in the showroom directory.

```sh
npm ci
npm run db:seed
npm run dev
```

Open the local address printed by Next.js. The seed is repeatable and preserves existing records. Development uses a durable SQLite database behind Payload's Drizzle adapter. The local demonstration contains seven explicitly illustrative catalogue pieces and seven gallery entries. The owner password is generated per installation and written to the ignored `.runtime/owner-access.txt`. Save it privately. This file and all uploaded customer reference images are outside the public asset tree.

## Vercel and Neon

1. Create separate Neon databases or branches for development, staging and production. Use the pooled application connection string with TLS. Grant the application access to its own database only.
2. Create a private S3-compatible bucket with public access blocked. Use credentials restricted to this bucket. The application serves catalogue photographs through Payload.
3. Create a Vercel Next.js project with **showroom** as the root directory and the Node 24 runtime. Use `npm ci` and `npm run build`. Configure the values in `.env.example` separately for each environment.
4. Set `DATABASE_URL`, a long random `AUTH_SECRET`, `S3_BUCKET`, `S3_REGION`, storage credentials and the approved HTTPS `NEXT_PUBLIC_SITE_URL`. R2 and other compatible services also need `S3_ENDPOINT`. Leave `LOCAL_PREVIEW` unset on the deployed site. Keep credentials out of client variables and source control.
5. From the release checkout with the production environment loaded, run `npm run db:migrate`. The checked-in migration creates the PostgreSQL schema, constraints and relationships. For schema updates, back up first, generate a new Payload migration against the PostgreSQL adapter, review its SQL and apply it to staging first.
6. Run `npm run db:seed` once against Neon. Production seed creates the business information, pages, categories and five editable provisional process records. It skips the sample products and sample interiors. Run `npm run admin:setup` with private `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables. Remove those two variables after provisioning.
7. Deploy to a protected staging URL first. Upload actual photographs and publish approved content through the CMS. Verify WhatsApp handoffs from the general, custom and bulk enquiry forms, login, draft preview, revisions, contact buttons, map directions and mobile navigation.
8. Complete the owner confirmation checklist, approve the legal pages, confirm the domain and enable the public domain and indexing. Routine published content is read at request time. Publishing content needs no build.

The local preview uses the Node runtime and filesystem media storage. Vercel deployments use external PostgreSQL and object storage for durable state. Do not host this application as a static export.

## Validation

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

For a local production-mode build and start, set `LOCAL_PREVIEW=1` in a private local environment file copied from `.env.example`, and seed beforehand. Browser tests expect a running local demonstration server. Set `TEST_BASE_URL` to its address. Set `CHROME_PATH` to an existing Chrome executable or install Playwright Chromium using `npx playwright install chromium`. Run tests against a disposable demonstration instance. Some tests create and remove clearly identified enquiry fixtures.

## Access and recovery

The CMS uses Payload password hashing, HTTP-only session cookies, account lockout, expiry, role-based access, record versions and audit logs. Content editors manage catalogue and page content. Owners manage business settings. Bootstrap and recovery are performed out of band with `npm run admin:setup` on a trusted machine. The owner command also clears a lockout and sets a replacement password for the supplied email.

Keep database and media backups together. Enable Neon point-in-time recovery and bucket versioning. Take a database snapshot before migrations. To restore, create a separate Neon branch or database from the chosen recovery point and restore the matching object versions into a private bucket. Configure a protected staging deployment with those copies. Verify media, sign-in, revisions and enquiry records before directing production traffic to the restored environment. Record the recovery time and rotate affected secrets following any compromise.

## Enquiry retention

The website passes new enquiry details to WhatsApp for the customer to send. Apply the showroom’s retention policy to WhatsApp conversations. Historical CMS records and their attachments remain in existing databases and backups and should be handled under the applicable retention policy.


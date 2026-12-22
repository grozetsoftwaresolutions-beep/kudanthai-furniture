# Kudanthai Furniture

A mobile-first Next.js App Router showroom and Payload CMS for the furniture manufacturer and retailer in Darasuram, Kumbakonam. The public catalogue, business settings, page sections, gallery, manufacturing timeline and enquiry handling use persistent records. Production uses Neon PostgreSQL through Drizzle and private S3-compatible object storage. SQLite and filesystem media support local demonstrations.

## Start locally

```sh
npm ci
npm run db:seed
npm run dev
```

Open the address printed by Next.js. Use `/admin` for the showroom dashboard. The local seed creates a unique password in the ignored file `.runtime/owner-access.txt`. Node 24.22.3 or a newer compatible release is required. The npm scripts use the included development runtime when available.

## Project guide

- [Administrator guide](docs/ADMIN_GUIDE.md)
- [Deployment, environment and recovery](docs/DEPLOYMENT.md)
- [Owner launch checklist](docs/LAUNCH_CHECKLIST.md)
- [Environment template](.env.example)

The original supplied logo is preserved in `public/images/official-logo.png`. The header and footer use cropped variants. The seven room images are AI-generated illustrative interiors. Actual products, specifications, workshop images and showroom photographs require owner approval. The separate production seed excludes demonstration inventory.

The site links to telephone, WhatsApp and Google Maps. Customer enquiry forms prepare a WhatsApp message for the showroom. The customer sends it in WhatsApp. Administrators can publish and restore content without a redeployment.

admin@kudanthai.com

admin@kudanthai

kudanthaifurniture@123

kudanthaifurnitures@gmail.com

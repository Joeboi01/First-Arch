# First Arch Cleaning Services

This Next.js app serves the one-page cleaning website at `/` and the content editor at `/admin`. The previous static website files are still available in this folder. Use the Next.js server for the new site.

## Local setup

Use Node.js 22.12 or later in the 22 release line, or Node.js 24 or later.

```powershell
npm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

In `.env.local`, set `CMS_PASSWORD` to a unique password of at least 12 characters and paste the generated value into `CMS_SESSION_SECRET`. Restart the server after changing these values.

```powershell
npm run dev
```

Open [the site](http://localhost:3000) and [the site admin](http://localhost:3000/admin). Sign in with your CMS password and choose a section to edit. Use **Testimonials** for client quotes and optional ratings or photos, **Past clients & logos** for company names, logos and optional websites, and **Blog posts** for summaries, articles, dates and covers. Photo fields accept PNG, JPEG, or WebP uploads up to 3 MB. Select **Publish changes** when the content is ready.

Use **Settings → Change password** to update the admin password. Your current browser stays signed in, and existing sessions in other browsers expire. The CMS uses `CMS_PASSWORD` for the initial sign-in and a stored password hash after the first change. In local storage mode, back up `data/admin-password` alongside the other CMS files.

In **Project gallery**, select **Add project**, enter its title and service, then upload a project photo. Add a before photo to display a side-by-side comparison. A location and caption are optional. The gallery starts with four labeled illustrations you can replace or remove.

The quote form opens a pre-filled message in WhatsApp so visitors can review and send it. The site uses the WhatsApp number already supplied in the static website.

## Neon and Cloudinary

Set these values in `.env.local` and restart the server.

- `DATABASE_URL` takes the PostgreSQL connection string from the Neon project's **Connect** dialog. Prisma reads and writes CMS content through this connection. On a new database, run `npm run db:migrate` to create the CMS table. If the table is empty, the app displays any local published content until you select **Publish changes** in the admin to save it to Neon.
- `CLOUDINARY_URL` takes the API environment variable from Cloudinary's **API Keys** page. Copy the value starting with `cloudinary://` after the equals sign. New CMS uploads go to Cloudinary and are delivered through its CDN.

Each service can be enabled independently. Blank values use local storage. Existing local uploads keep their local URLs, so retain the original media directory if you move an existing site.

Prisma uses the direct Neon endpoint for migration commands and the configured `DATABASE_URL` for the app. Set `DIRECT_URL` to override the migration connection. Run `npm run db:migrate` to apply the CMS migrations, including `1_cms_auth` for password changes. Use `npm run db:status` to check the schema history.

## Production

Run `npm run db:migrate` when deploying schema changes. Run `npm run build` and then `npm start` on a Node.js host behind HTTPS. Set the same server-side environment variables in the hosting settings and set `SITE_URL` to the final public URL for social previews. If you use local storage, published content goes to `data/content.json` and uploads go to `data/media/` by default. Set `CMS_DATA_DIR` to a writable persistent directory and back it up for any data kept locally. Local publishing requires a single Node.js server. The CMS requires a running Next.js server.

# DevutilityKits Page builder

[![Buy Me a Coffee](https://img.shields.io/badge/Buy_Me_a_Coffee-Support-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/devutilitykits)

A drag-and-drop page builder for Next.js (App Router), with editable header and footer layouts, category page layouts and single item page layouts.

This repository is a small runnable app. The part you reuse is one folder: `src/devutility-page-builder/`.

## Features

- Sections, column presets and a library of widgets, with General / Style / Advanced settings
- Desktop, tablet and mobile preview, undo/redo, reusable templates
- Rich text editor and media picker with uploads
- Default header and footer, plus editable header and footer layouts
- Layout templates for category pages and single item pages (blog, news, project)
- Database storage for PostgreSQL, MS SQL Server, MySQL and MariaDB
- JSON file storage as a fallback, so you can try it without a database

## Requirements

- Node.js 20.9 or newer
- Next.js 16, React 19, Tailwind CSS 3 (Tailwind 4 is not set up)

## Screenshots
Home Page
![Devutilitykits Page Builder Home](docs/DevutilityKits-Page-builder.png)

Page Builder Options (Create/Edit Page, Layout, etc.)
![Devutilitykits Page Builder Home](docs/DevutilityKits-Page-builder-Options.png)

Page Builder Sections
![Devutilitykits Page Builder Home](docs/DevutilityKits-Page-builder-Sections.png)

Page Builder Widgets
![Devutilitykits Page Builder Home](docs/DevutilityKits-Page-builder-Widgets.png)

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000/admin>. To use a database, follow [Database](#database) first.

1. **Edit menus, categories, items...** → choose `menus`, press **Save** to create the sample menu and note its id.
2. In `categories`, save the sample category and copy its id. In `items`, paste it as `categoryId` and save.
3. Under **Pages**, create a page with the slug `home`, open it, add widgets and press **Save**. Set the status to **Published** and press **Save page info**.
4. Under **Header layouts**, create a layout, open it, select the Menu widget and pick your menu. Save, then press **Set default**. Do the same for footers.
5. Visit `/`, `/category/blog/general` and `/blogs/general/hello`.

Layout changes are saved with **Save**; title, slug, status and description with **Save page info**.

## Project structure

```
src/devutility-page-builder/   ← copy this into your project
  index.ts          client exports
  server.ts         server exports (route handler, store)
  builder/          editor UI, rich text editor, media picker
  renderer/         renders saved layouts and widgets
  layouts/          CategoryArchive, ContentItem, BuilderPreview
  chrome/           default Header, Footer, Logo
  lib/              block definitions, default layouts, brand settings
  server/           API handler and file storage
  database/         PostgreSQL, SQL Server and MySQL/MariaDB storage
  styles.css
database/           table creation scripts (.sql)
scripts/            db-setup.mjs
src/app/            demo admin and public routes (copy what you need)
lib/                demo store and data helpers
tailwind.preset.js  theme colours and fonts
```

## Add it to your own project

**1. Copy** `src/devutility-page-builder/` and `tailwind.preset.js`. For a database, also copy `database/`, `scripts/db-setup.mjs` and `.env.example`, and add the script `"db:setup": "node scripts/db-setup.mjs"`.

**2. Install dependencies**

```bash
npm install lucide-react@^0.428.0 @tiptap/core@^2 @tiptap/pm@^2 @tiptap/react@^2 @tiptap/starter-kit@^2 \
  @tiptap/extension-{color,highlight,image,link,placeholder,table,table-cell,table-header,table-row,text-align,text-style,underline}@^2
npm install pg mysql2 mssql   # database drivers, needed for the build
npm install -D @types/pg @types/mssql
npm install -D tailwindcss@^3 postcss autoprefixer
```

**3. Configure Tailwind**

```js
// tailwind.config.js
module.exports = {
  presets: [require('./tailwind.preset')],
  content: ['./src/**/*.{js,ts,jsx,tsx}'], // must include the builder folder
}
```

**4. Import the styles** once, in your root layout. It already contains the `@tailwind` directives and global element styles, so check it against your own CSS.

```tsx
import '@/devutility-page-builder/styles.css'
```

The imports in this README assume the `@/*` → `./src/*` path alias.

**5. Add the API route** at `src/app/api/devutility/[...path]/route.ts`:

```ts
import { createPageBuilderHandler, createStoreFromEnv } from '@/devutility-page-builder/server'

const handler = createPageBuilderHandler({
  store: createStoreFromEnv(),
  authorize: async (req) => {
    // Return true only for a signed-in admin
    return false
  },
})
export { handler as GET, handler as POST, handler as PUT, handler as DELETE }
```

If you leave out `authorize`, admin routes work in `next dev` and are refused everywhere else.

**6. Add the preview route** at `src/app/builder-preview/page.tsx`. The builder's preview needs it.

```tsx
'use client'
import { BuilderPreview } from '@/devutility-page-builder'
export default function Page() { return <BuilderPreview /> }
```

Do not wrap this route in your own header and footer.

**7. Serve uploads.** Copy `src/app/uploads/[...path]/route.ts` so files uploaded after `next build` are served.

## Usage

### The builder

```tsx
'use client'
import { useState } from 'react'
import { DevutilityKitsPageBuilder, type LayoutNode } from '@/devutility-page-builder'

export function Editor({ saved }: { saved: LayoutNode[] }) {
  const [nodes, setNodes] = useState(saved)
  return (
    <div style={{ height: '100dvh' }}>
      <DevutilityKitsPageBuilder nodes={saved} onChange={setNodes} pageTitle="About" pageSlug="about" />
      {/* add your own Save button that stores `nodes` */}
    </div>
  )
}
```

`nodes` is read once, when the builder mounts. Load your data before rendering it, and give it a `key` if you switch documents.

| Prop | Purpose |
| --- | --- |
| `nodes` | Saved layout |
| `onChange(nodes)` | Called on every edit |
| `pageTitle`, `pageSlug` | Shown in the toolbar |
| `dirty`, `onClose` | Unsaved marker and close button |
| `previewHeaderNodes`, `previewFooterNodes` | Header and footer shown in preview |

### Render a saved layout

```tsx
'use client'
import { LayoutRenderer } from '@/devutility-page-builder'

<LayoutRenderer nodes={page.nodes} />
```

### Header and footer

```tsx
import { Header, Footer, createDefaultHeaderLayout, createDefaultFooterLayout } from '@/devutility-page-builder'

<Header items={[{ title: 'Home', href: '/' }]} cta={{ title: 'Sign up', href: '/signup' }} />
<Footer />
```

`Header` and `Footer` are ready-made components. `createDefaultHeaderLayout(menuId)` and `createDefaultFooterLayout(menuId)` return editable layouts to open in the builder.

### Category page

```tsx
<CategoryArchive
  layout={savedCategoryLayout}          // optional, a default is used if empty
  type="BLOG"
  category={{ name: 'General', slug: 'general' }}
  items={[{ id: '1', title: 'Hello', slug: 'hello', href: '/blogs/general/hello' }]}
  page={1} pageCount={1} total={1} perPage={12} columns={3}
  pageHrefBase="/category/blog/general?"
/>
```

### Single item page

```tsx
<ContentItem
  layout={savedItemLayout}              // optional
  type="BLOG"
  category={{ name: 'General', slug: 'general' }}
  item={{ title: 'Hello', content: '<p>Body</p>' }}
  related={[]}
  baseHref="/blogs/general"
/>
```

The page banner and item body blocks are added back if a template removes them.

## Database

Supported: **PostgreSQL**, **MS SQL Server**, **MySQL** and **MariaDB**.

### 1. Create a database

Use your own server, or start a local one with Docker:

```bash
docker compose up -d postgres            # or: mariadb
docker compose up -d mssql mssql-init    # SQL Server (mssql-init creates the database)
```

On your own server, create an empty database and a user that can read and write it.

### 2. Configure

```bash
cp .env.example .env.local
```

```ini
DB_CLIENT=postgres      # postgres | mysql | mariadb | mssql
DB_HOST=localhost
DB_PORT=5432            # 5432 | 3306 | 1433
DB_USER=duk
DB_PASSWORD=Devutility_123
DB_NAME=devutility
# DB_SSL=true           # encrypted connection
# DB_TRUST_CERT=true    # SQL Server with a self-signed certificate (local only)
```

For the Docker SQL Server, use `DB_USER=sa` and `DB_TRUST_CERT=true`. SQL Server connections are encrypted unless `DB_SSL=false`. The passwords shown here are for local development only.

### 3. Create the tables

```bash
npm run db:setup
npm run dev
```

The script is safe to run again, but it does not alter existing tables. You can also run `database/postgres.sql`, `mysql.sql` or `mssql.sql` yourself.

### Tables

| Table | Holds |
| --- | --- |
| `duk_pages` | `id`, `slug` (unique), `title`, `status`, `description`, header and footer layout ids, `nodes` (layout JSON), `extra`, timestamps |
| `duk_documents` | Header and footer layouts, menus, categories, items, sliders, galleries, snippets, messages, pledges (JSON, grouped by `collection`) |
| `duk_settings` | Default header and footer, category and single item layouts, other settings |

### Save, retrieve and edit pages

In the admin, **Pages → + New** creates a draft. Open it to edit the layout and page info. The same actions are available over the API:

| Action | Request |
| --- | --- |
| Create | `POST /api/devutility/admin/documents/pages` |
| List | `GET /api/devutility/admin/documents/pages` |
| Retrieve | `GET /api/devutility/admin/documents/pages/{id}` |
| Edit | `PUT /api/devutility/admin/documents/pages/{id}` (send only the changed fields) |
| Delete | `DELETE /api/devutility/admin/documents/pages/{id}` |

```json
{ "slug": "about", "title": "About us", "status": "PUBLISHED", "description": "Who we are", "nodes": [] }
```

Slugs use lowercase letters, numbers and hyphens. A duplicate slug returns `409`. `admin`, `api`, `uploads`, `category` and `builder-preview` are reserved. If two people edit the same page, the last save wins.

### Show pages publicly

A page with status `PUBLISHED` is served at `/{slug}`; the slug `home` is served at `/`. Drafts return 404. The route is `src/app/(site)/[[...slug]]/page.tsx`. In your own code:

```ts
const store = createStoreFromEnv()
const page = await store.getPageBySlug('about')
if (page?.status !== 'PUBLISHED') notFound()
// render page.nodes with <LayoutRenderer />
```

## Storage notes

- Without `DB_CLIENT`, data is written to `.devutility-data/db.json`. Existing file data is **not** copied to a database when you switch.
- The file store does not work on serverless hosts such as Vercel. Use a database there, and check your database's connection limit.
- Uploaded files are stored on disk in `public/uploads/`, not in the database. On serverless hosts, change the `media` section of `server/handler.ts` to use cloud storage.
- For another database, implement `BuilderStore` (`list`, `get`, `getPageBySlug`, `put`, `remove`, `getSettings`, `setSettings`) and pass it to the handler.
- Lists load a whole collection. Sites with thousands of records should add paging.

### API routes

All are under `/api/devutility`. To move them, set `NEXT_PUBLIC_DUK_API_BASE` or call `configureBuilderApi({ apiBase })`.

| Route | Access |
| --- | --- |
| `content/*`, `public/*` | Public, read only |
| `contact`, `donations` (POST) | Public |
| `admin/*` | Requires `authorize` |

## Customising

- **Brand text, links, contacts:** `lib/site.ts`
- **Logo:** `chrome/Logo.tsx`
- **Colours and fonts:** `tailwind.preset.js` (some default layouts and styles also use hex colours)
- **Widgets:** definitions are in `lib/blockTypes.ts`, rendering is in `renderer/BlockRenderer.tsx`
- **Rich text section templates:** `builder/rte/templates.ts`
- **Remote images:** add their hosts to `images.remotePatterns` in `next.config.mjs`

## Before you go live

- Set a real `authorize` function, and protect your admin pages too.
- Admins can add custom HTML and CSS. Only give access to people you trust.
- Add rate limiting and spam protection to the contact and donation routes. reCAPTCHA is off by default, and the handler does not verify tokens.
- The contact form stores messages. It does not send email.
- The donation widget records a pledge. **It does not take payment.**

## Not included

User accounts, roles, a media library page and a visual menu editor are left to the host project. The demo admin edits menus, categories and items as JSON.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Builder has no styling | Check the Tailwind `content` paths and the `styles.css` import |
| `401 Unauthorized` in production | Pass `authorize` to the handler |
| Preview stays on "Waiting" | Add the `/builder-preview` route |
| `ECONNREFUSED` or a 500 error | Check the database is running and `.env.local` is correct |
| "Table does not exist" | Run `npm run db:setup` |
| Public page returns 404 | Set its status to Published |
| Saved page not updating | Press **Save**, then reload the page |

## Licence

## Licence

MIT License. You are free to use, modify and distribute this starter. See [LICENSE](./LICENSE).

---

<div align="center">

### ☕ Enjoying this project?

If it saved you a few hours of setup, you can buy me a coffee.<br>
Your support helps keep DevUtilityKits free for everyone.

<a href="https://buymeacoffee.com/devutilitykits" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50">
</a>

⭐ A star on the repository helps too!

</div>

---

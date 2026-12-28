# VELORA Clothing — Cloudflare Pages redesign

This project is a static HTML/CSS/JavaScript storefront with optional Cloudflare Pages Functions for customer reviews. It has no build framework, package installation step, checkout, or payment processing.

## 1. Project structure

- `index.html` — storefront and page sections.
- `styles.css` — complete responsive visual design.
- `script.js` — product catalogue display, product enquiry modal, contact email form, and review UI.
- `products.js` — the only file normally needed to add or edit products.
- `images/` — supplied VELORA logo, cropped transparent logo asset and local editorial artwork.
- `functions/api/reviews.js` — public approved-review feed and customer review submission.
- `functions/api/moderate.js` — protected review moderation API.
- `admin/reviews.html` — private-by-token moderation screen (the API remains protected; the page URL itself is not a security boundary).
- `schema.sql` — D1 table and index setup.
- `_headers` — basic browser security headers.

Keep `functions/` at the repository root beside `index.html`. Do not move it inside `images/`, `admin/`, or a `public/` folder.

## 2. Cloudflare Pages connected to GitHub

In Cloudflare Dashboard, open **Workers & Pages → your VELORA Pages project → Settings → Builds & deployments**. Use:

| Setting | Value |
|---|---|
| Framework preset | `None` |
| Production branch | Your live branch, usually `main` |
| Root directory | Leave blank (repository root) |
| Build command | `exit 0` |
| Build output directory | `.` |

`exit 0` is a no-op build command. It lets Pages complete the build step without installing packages, while keeping the `functions/` directory in the root project for Pages Functions. Do not use `npm install` or `npx wrangler deploy` for this Git-integrated Pages project; those are not needed for this static Pages site.

Commit and push the project files to the connected GitHub branch. Cloudflare Pages should automatically build a new deployment. Check **Deployments** and open the latest deployment's URL. Confirm that the homepage and assets load before switching traffic or changing DNS.

## 3. Set up customer reviews (optional, required for review submissions)

The storefront remains usable without D1, but the live review feed and submission form need a D1 database binding.

1. In Cloudflare, create a D1 database, for example `velora-reviews`.
2. Open that database's SQL Console and run the complete contents of `schema.sql`.
3. Open **Workers & Pages → your VELORA Pages project → Settings → Bindings → Add → D1 database bindings**.
4. Set **Variable name** to `VELORA_DB`, then select the database you created.
5. Add the binding for the **Production** environment. Add a separate test database to **Preview** if you intend to test review submissions on preview deployments.
6. Under the Pages project's **Settings → Variables and Secrets**, add a secret named `REVIEW_ADMIN_TOKEN` for Production. Use a long, random, unique value. Do not place this value in GitHub, HTML, JavaScript, or this README.
7. Save the settings and trigger a fresh deployment. Cloudflare requires a redeployment for a new binding to take effect.

After the deployment, open `https://wearvelora.co.uk/api/reviews`. With the D1 binding correctly set up, it should return JSON containing a `reviews` array (empty until a review is approved). If it reports that reviews are not configured, check that the variable is exactly `VELORA_DB` and that you redeployed after adding the binding.

### Moderate customer reviews

Open `https://wearvelora.co.uk/admin/reviews.html`, enter your `REVIEW_ADMIN_TOKEN`, and select **Load reviews**. Approve genuine reviews to publish them or reject submissions you do not want displayed. The token is only held in the open admin page and is not stored in local storage.

If the token is exposed, replace it in Cloudflare Pages and redeploy. The admin page is not intended to be indexed by search engines; the moderation API itself requires the secret token. The review form stores a display name, optional product name, rating, review text and submission date in D1. It does not collect an email address. Publish an appropriate privacy notice for your business before inviting customers to submit reviews, and handle update or deletion requests promptly.

## 4. Edit the collection

For normal product updates, edit only `products.js` and add product photos under `images/products/`.

Each product has:

- `id`: a unique lower-case ID with hyphens.
- `name`: customer-facing name.
- `category`: any category label, such as `Hoodies`, `T-shirts`, `Trousers`, `Sets`, `Knitwear`, or `Accessories`. Filters are generated automatically from the catalogue.
- `price`: a confirmed number such as `39.99`, or `null` to show “Price on request”.
- `description`: confirmed product information.
- `image`: exact path to the product image.
- `tag`: small card label.
- `availability`: availability wording to show in the product details.
- `colours`: colour names and six-digit hex colours.
- `sizes`: available sizes.

The current products are editable starter entries and use a clearly labelled local placeholder illustration. Replace them with confirmed items and genuine VELORA product photos before presenting them as a live catalogue. Do not publish guessed prices, fabric claims, measurements, stock, or delivery estimates.

## 5. Enquiries and payment

The original VELORA logo is retained in the header and footer using `images/velora-logo-mark.png`; replace that asset only if you intentionally update the brand mark. The contact form opens the customer's email app with an enquiry addressed to `veloraclothing.admin@gmail.com`. It does not send the message in the background, store form entries, accept payments, or offer checkout. Customers and VELORA agree the item, size, colour, availability, final price, payment instructions and delivery details directly before an order is confirmed.

The official social links are:

- Instagram: <https://www.instagram.com/wearvelora.co.uk/>
- Facebook: <https://www.facebook.com/wearvelora.co.uk>

## 6. Quick deployment checks

After each update, verify:

- The latest Pages deployment is marked **Success**.
- `/` loads and the product filters work.
- A product opens, colour/size can be selected, and **Enquire about this piece** fills the contact form.
- The contact form opens an email draft with the expected recipient and details.
- `/api/reviews` returns JSON once D1 is configured.
- `/admin/reviews.html` requires the admin token before pending reviews can be loaded.

If a deployment fails, open the failed deployment in **Deployments → View build** and inspect the first error in the build log. This project has no npm dependencies and should not need `npm install`.

## 7. VELORA Core Tee colour images and editable banners

The Core Tee product has eight colour options. Each colour entry in `products.js`
contains its own `image` path, and selecting a colour in the product dialog updates
the displayed product photograph. The supplied colour images are stored in
`images/products/velora-core-tee-*.webp`.

For routine banner wording changes, edit `site-content.js`:
- `announcementText` — top announcement message.
- `announcementLinkText` — announcement link wording.
- `tickerItems` — phrases repeated in the moving ticker.

This keeps ordinary banner text edits separate from `index.html`, `script.js` and
`styles.css`. Product names, prices, descriptions, sizes and colour image paths
remain editable in `products.js`.

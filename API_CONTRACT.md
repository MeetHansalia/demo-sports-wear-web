# WE FIVE Sportswear — Express.js + MySQL REST API Contract

**Base URL:** `http://localhost:5000/api`  
**Environment Variable:** `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:5000/api`)  
**Authentication:** Bearer JWT in `Authorization: Bearer <token>` header (or HttpOnly session cookie with `credentials: 'include'`)  
**Content-Type:** `application/json` (except photo upload endpoints using `multipart/form-data`)

> **Frontend Integration Status:**  
> This frontend communicates exclusively with the Express REST API — it does **not** use Next.js API routes as a backend replacement.  
> When `http://localhost:5000/api` is unreachable during local design review, a clearly isolated development adapter (`src/services/dev-adapter.ts`) provides read-only preview fixtures and local UI state previews so the storefront remains inspectable. Live persistence, payments, and local FASHN VTON try-on remain disabled/clearly flagged until the Express server responds.  
> To force strict API-only mode (disable preview fallback), set `NEXT_PUBLIC_ENABLE_DEV_ADAPTER=false` in `.env.local`.

---

## Standard Response Envelope

```json
{
  "success": true,
  "data": {},
  "message": "Optional message",
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 48,
    "totalPages": 4
  }
}
```

Errors return HTTP 4xx / 5xx:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "fields": { "email": "Invalid email address" }
  }
}
```

---

## 1. Storefront & CMS Content

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/storefront/announcements` | Active top promotional announcement bars |
| `GET` | `/storefront/homepage` | Hero banners, featured collections, shop by activity, shop by colour, fabric tech highlights, brand story, testimonials, social gallery |
| `GET` | `/storefront/navigation` | Full-width mega menu categories, featured links & editorial tiles |
| `POST` | `/storefront/newsletter` | Subscribe `{ email, source? }` to newsletter |
| `POST` | `/storefront/waitlist` | Join launch waitlist `{ email, name?, interestedCollection?, productSlug? }` |
| `POST` | `/storefront/contact` | Submit Contact Us inquiry `{ name, email, subject, orderNumber?, message }` |
| `GET` | `/storefront/faqs` | Categorized FAQs & Help Centre articles |

---

## 2. Products, Catalog & Search

| Method | Endpoint | Query / Body | Description |
|--------|----------|--------------|-------------|
| `GET` | `/products` | `gender`, `category`, `collection`, `activity`, `colour`, `size`, `fit`, `minPrice`, `maxPrice`, `inStock`, `badge`, `q`, `sort` (`featured\|newest\|price_asc\|price_desc\|best_selling`), `page`, `limit` | Paginated product listing with active facet counts |
| `GET` | `/products/filters` | `gender?`, `category?` | Available filter options (colours, sizes, fits, categories, price range) |
| `GET` | `/products/:slug` | — | Full product details: variants, SKUs, media gallery (images & videos), fabric specs, care instructions, size chart, rating summary |
| `GET` | `/products/:slug/related` | — | Related products |
| `GET` | `/products/:slug/complete-the-look` | — | Styled outfit pairings |
| `GET` | `/products/:slug/reviews` | `page`, `sort` | Paginated customer reviews |
| `POST` | `/products/:slug/reviews` | Auth required `{ rating, title, comment, fitFeedback, sizePurchased }` | Submit verified review |
| `GET` | `/search` | `q`, `limit` | Instant search suggestions (products + categories + collections) |

---

## 3. AI Size Assistant & Visual Fit Guidance

| Method | Endpoint | Query / Body | Description |
|--------|----------|--------------|-------------|
| `GET` | `/fitting/garments` | — | Products supporting garment-level fit analysis |
| `GET` | `/fitting/garments/:productId` | — | Garment flat/body specs per size (shoulder, chest, waist, hip, length, stretch factor) and fit profile |
| `POST` | `/fitting/recommend` | `{ productId, unit: "cm"\|"in", preferredFit: "snug"\|"regular"\|"relaxed", measurements: { height, weight, chest, waist, hip, shoulder } }` | Server-side fitting calculation returning `recommendedSize`, `confidence`, and per-size zone breakdown (`shouldders`, `chest`, `waist`, `hips`) mapped to `too_tight \| tight \| just_right \| slightly_loose \| too_loose` |
| `POST` | `/fitting/photo-estimate` | `multipart/form-data` (`frontPhoto`, `height`, `unit`) | **Optional future endpoint:** Computer-vision body measurement extraction |
| `GET` | `/fitting/try-on-engine` | — | Local FASHN VTON v1.5 readiness (`ready`, `device`, `cuda`) |
| `POST` | `/fitting/virtual-try-on` | multipart `personPhoto`, `productId`, `variantId?`, `consent=true` | Queues a self-hosted FASHN VTON v1.5 job. No per-image API fee. Never invents a result image |
| `GET` | `/fitting/virtual-try-on/:jobId` | — | Polls job status (`queued \| processing \| completed \| failed \| integration_pending`) |

---

## 4. Cart & Coupons

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `GET` | `/cart` | Header `X-Cart-Session` (guest) or JWT (auth) | Current cart with line items, subtotal, discounts, estimated shipping, taxes, total |
| `POST` | `/cart/items` | `{ productId, variantId, size, colour, quantity }` | Add item to cart |
| `PATCH` | `/cart/items/:itemId` | `{ quantity?, size?, colour?, variantId? }` | Update item qty / size / colour |
| `DELETE` | `/cart/items/:itemId` | — | Remove line item |
| `POST` | `/cart/coupon` | `{ code }` | Validate & apply coupon code |
| `DELETE` | `/cart/coupon` | — | Remove active coupon |
| `POST` | `/cart/merge` | `{ sessionId }` (Auth required) | Merge guest cart into customer account on login |

---

## 5. Checkout, Orders & Payments

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/checkout/shipping-rates` | `{ addressId?, pincode?, country, subtotal }` | Available delivery methods & fees |
| `POST` | `/orders` | `{ customer, shippingAddress, billingAddress?, deliveryMethodId, paymentMethod, couponCode?, isGuest }` | Create order (status `pending_payment` or `confirmed` for COD) |
| `POST` | `/payments/razorpay/create-order` | `{ orderId }` | Create Razorpay order id (server secret required) |
| `POST` | `/payments/razorpay/verify` | `{ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }` | Verify payment signature |
| `GET` | `/orders` | Auth required | Customer order history |
| `GET` | `/orders/:orderNumber` | Auth or `?email=` | Order detail & confirmation |
| `GET` | `/orders/track` | `?orderNumber=&email=` | Public order tracking timeline |
| `POST` | `/orders/:orderNumber/returns` | `{ items, reason, type: "return"\|"exchange", exchangeSize? }` | Request return/exchange |

---

## 6. Authentication & Customer Account

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | `{ firstName, lastName, email, password, phone? }` | Create customer account |
| `POST` | `/auth/login` | `{ email, password }` | Authenticate & return JWT + user profile |
| `POST` | `/auth/logout` | — | Invalidate session |
| `POST` | `/auth/forgot-password` | `{ email }` | Dispatch password reset link |
| `POST` | `/auth/reset-password` | `{ token, password }` | Complete password reset |
| `GET` | `/account/profile` | Auth | Fetch customer profile |
| `PATCH` | `/account/profile` | Auth | Update customer profile |
| `GET` | `/account/addresses` | Auth | List saved addresses |
| `POST` | `/account/addresses` | Auth | Create address |
| `PATCH` | `/account/addresses/:id` | Auth | Update address |
| `DELETE` | `/account/addresses/:id` | Auth | Delete address |
| `GET` | `/account/measurements` | Auth | Saved body measurements profile |
| `PUT` | `/account/measurements` | Auth | Save/update body measurements |
| `GET` | `/account/wishlist` | Auth | Saved wishlist product IDs / summaries |
| `POST` | `/account/wishlist` | Auth `{ productId }` | Add to wishlist |
| `DELETE` | `/account/wishlist/:productId` | Auth | Remove from wishlist |
| `GET` | `/account/membership` | Auth | Membership tier, perks, renewal status |
| `GET` | `/account/loyalty` | Auth | Points balance, tier progress & ledger history |
| `GET` | `/account/returns` | Auth | Customer returns, exchanges & refunds |
| `GET` | `/account/notifications` | Auth | Account notifications |
| `PATCH` | `/account/notifications/:id/read` | Auth | Mark notification read |

# FoodRest Backend

Express 5 API for the FoodRest storefront and admin dashboard. Data is stored in MongoDB through Mongoose.

## Requirements

- Node.js (current LTS recommended) and npm
- MongoDB Atlas or a MongoDB replica set (transactions are required for order placement and inventory updates)

## Install and run

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, create the environment file with:

```powershell
Copy-Item .env.example .env
```

Configure `MONGODB_CONNECTION_STRING`, `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` in `.env`. The application connects to the `FoodRest` database.

## Safepay online payments

Online payment is optional. Cash on delivery / pickup continues to work when Safepay is not configured. To enable online checkout, add the credentials supplied by Safepay to the backend `.env`:

```env
SAFEPAY_ENVIRONMENT=sandbox
SAFEPAY_SECRET_KEY=
SAFEPAY_API_KEY=
SAFEPAY_WEBHOOK_SECRET=
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
```

Use Safepay sandbox credentials for development. Set `SAFEPAY_ENVIRONMENT=production` and production credentials only when the site is deployed and approved for live payments. Keep all credentials server-side; never expose them through frontend variables.

Configure this webhook URL in Safepay:

```text
https://YOUR_API_DOMAIN/webhooks/safepay
```

The endpoint verifies the raw request body using Safepay's `X-SFPY-SIGNATURE` HMAC-SHA512 signature. Payment is marked paid only after server-side verification; the browser redirect is not treated as proof of payment. See the [Safepay Express Checkout guide](https://safepay.alihamas.pk/docs/payments/get-started/express-checkout) and [webhook signature guide](https://safepay.alihamas.pk/docs/developers/webhooks/verify-hmac-signatures).

Pending online orders expire after 65 minutes. The background worker releases reserved inventory for expired unpaid orders. Payments arriving after cancellation are marked for manual refund; automated refund processing is not included.

## API modules

- `controllers/` — request handlers
- `models/` — Mongoose schemas
- `routes/` — HTTP route definitions
- `middlewares/` — authentication, authorization and error handling
- `services/` — Safepay, inventory, expiry and restaurant-settings logic
- `utils/` — database connection and response DTOs

## Admin configuration

An authenticated administrator can update restaurant contact details, social profile URLs, delivery fee, fulfilment options and payment methods at `PATCH /admin/settings` (also available through the Admin → Settings page).

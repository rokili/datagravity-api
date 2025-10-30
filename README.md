# DataGravity API

This is the backend API for DataGravity services (TimeArk, DataArk, InfoArk) that enables fiat currency payments for Arweave storage.

## Features

1. **Stripe Payment Integration**: Accept fiat payments via Stripe
2. **Arweave Storage**: Automatically store data on Arweave through Bundlr Network
3. **Testnet Support**: Uses Arweave devnet and Bundlr testnet for development
4. **Wallet Management**: Check balances and fund wallet via API
5. **Transparent Pricing**: Public API for exchange rates and calculations

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.local.example` to `.env.local` and fill in your credentials:
```bash
cp .env.local.example .env.local
```

3. Run development server:
```bash
npm run dev
```

## Deployment to Vercel

This project is ready to deploy to Vercel:

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Connect your repository to Vercel
3. Set the following environment variables in Vercel:
   - `STRIPE_SECRET_KEY`: Your Stripe secret key
   - `STRIPE_WEBHOOK_SECRET`: Your Stripe webhook signing secret
   - `ARWEAVE_WALLET_JWK`: Your Arweave wallet JWK object
4. Deploy!

The project will automatically build and deploy using Vercel's Next.js runtime.

## API Endpoints

### `/api/webhook`
- **Method**: POST
- **Purpose**: Stripe webhook handler for payment events
- **Trigger**: Called automatically by Stripe on successful payments

### `/api/upload`
- **Method**: POST
- **Purpose**: Direct upload to Arweave via Bundlr
- **Body**: 
  ```json
  {
    "data": "string or buffer data",
    "tags": [{"name": "Tag-Name", "value": "Tag-Value"}]
  }
  ```

### `/api/balance`
- **Method**: GET
- **Purpose**: Check Bundlr wallet balance

### `/api/fund`
- **Method**: POST
- **Purpose**: Fund Bundlr wallet with AR tokens
- **Body**: 
  ```json
  {
    "amount": "amount in winston (1 AR = 10^12 winston)"
  }
  ```

### `/api/rates`
- **Method**: GET
- **Purpose**: Get current exchange rates for fiat to storage conversion
- **Response**: Current rates including USD/MB, AR/USD, and allocation ratios

### `/api/calculate`
- **Method**: POST
- **Purpose**: Calculate payment required for storage size or capacity for payment
- **Body**: 
  ```json
  {
    "bytes": 1048576 // 1MB in bytes
  }
  ```
  OR
  ```json
  {
    "usd": 10 // $10
  }
  ```

## Development Process

1. Get AR testnet tokens from Arweave faucet
2. Fund your Bundlr wallet using the `/api/fund` endpoint
3. Test payments using Stripe test cards
4. Verify uploads on Arweave testnet

## Transparent Pricing Model

Our pricing model is fully transparent with real-time exchange rates:

1. **No Pre-purchased Storage**: Customers pay per upload based on current rates
2. **Public Rate API**: Exchange rates are available via `/api/rates`
3. **Real-time Calculation**: Payment amounts are calculated at time of upload
4. **Volatility Protection**: Rates are adjusted only during significant AR price changes (>10%)

## Environment Variables

- `STRIPE_SECRET_KEY`: Your Stripe secret key
- `STRIPE_WEBHOOK_SECRET`: Your Stripe webhook signing secret
- `ARWEAVE_WALLET_JWK`: Your Arweave wallet JWK object
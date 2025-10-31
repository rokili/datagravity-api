# DataGravity API

This is the backend API for DataGravity services (TimeArk, DataArk, InfoArk) that enables fiat currency payments for Arweave storage.

## Features

1. **Stripe Payment Integration**: Accept fiat payments via Stripe
2. **Arweave Storage**: Automatically store data on Arweave through Bundlr Network
3. **Testnet Support**: Uses Arweave devnet and Bundlr testnet for development
4. **Wallet Management**: Check balances and fund wallet via API
5. **Transparent Pricing**: Public API for exchange rates and calculations
6. **Merchant Integration**: Allow merchants to purchase storage quotas and manage their customers' storage needs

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
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
4. Deploy!

The project will automatically build and deploy using Vercel's Next.js runtime.

## API Endpoints

### Core API Endpoints

#### `/api/webhook`
- **Method**: POST
- **Purpose**: Stripe webhook handler for payment events
- **Trigger**: Called automatically by Stripe on successful payments

#### `/api/upload`
- **Method**: POST
- **Purpose**: Direct upload to Arweave via Bundlr
- **Body**: 
  ```json
  {
    "data": "string or buffer data",
    "tags": [{"name": "Tag-Name", "value": "Tag-Value"}]
  }
  ```

#### `/api/balance`
- **Method**: GET
- **Purpose**: Check Bundlr wallet balance

#### `/api/fund`
- **Method**: POST
- **Purpose**: Fund Bundlr wallet with AR tokens
- **Body**: 
  ```json
  {
    "amount": "amount in winston (1 AR = 10^12 winston)"
  }
  ```

#### `/api/rates`
- **Method**: GET
- **Purpose**: Get current exchange rates for fiat to storage conversion
- **Response**: Current rates including USD/MB, AR/USD, and allocation ratios

#### `/api/calculate`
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

### Merchant API Endpoints

#### `/api/merchants/register`
- **Method**: POST
- **Purpose**: Register a new merchant account
- **Body**:
  ```json
  {
    "name": "Merchant Name",
    "email": "merchant@example.com",
    "password": "secure_password",
    "contact_info": "Contact information"
  }
  ```

#### `/api/merchants/auth/login`
- **Method**: POST
- **Purpose**: Authenticate merchant and obtain access token
- **Body**:
  ```json
  {
    "email": "merchant@example.com",
    "password": "secure_password"
  }
  ```

#### `/api/merchants/profile`
- **Method**: GET (retrieve), PUT (update)
- **Purpose**: Get or update merchant profile information
- **Headers**: `Authorization: Bearer {access_token}`

#### `/api/merchants/quotas/purchase`
- **Method**: POST
- **Purpose**: Purchase storage quota for the merchant
- **Headers**: `Authorization: Bearer {access_token}`
- **Body**:
  ```json
  {
    "storage_gb": 100,
    "duration_months": 12
  }
  ```

#### `/api/merchants/quotas`
- **Method**: GET
- **Purpose**: Get current merchant quota information
- **Headers**: `Authorization: Bearer {access_token}`

#### `/api/merchants/storage/upload`
- **Method**: POST
- **Purpose**: Upload data to Arweave on behalf of a customer
- **Headers**: `X-Merchant-API-Key: {api_key}`
- **Body**:
  ```json
  {
    "data": "base64_encoded_file_data",
    "customer_id": "customer_identifier",
    "customer_identifier": "additional_customer_info",
    "filename": "document.pdf"
  }
  ```

#### `/api/merchants/storage/list`
- **Method**: GET
- **Purpose**: List storage records for the merchant (optionally filtered by customer)
- **Headers**: `X-Merchant-API-Key: {api_key}`
- **Query Parameters**: 
  - `customer_id` (optional): Filter by customer ID
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Records per page (default: 10)

#### `/api/merchants/storage/{record_id}`
- **Method**: GET
- **Purpose**: Get details of a specific storage record
- **Headers**: `X-Merchant-API-Key: {api_key}`

## Merchant Integration Guide

### Integration Flow

1. **Merchant Registration**: Merchants register on your platform to obtain an API key
2. **Quota Purchase**: Merchants purchase storage quotas as needed
3. **Customer Management**: Merchants manage their customers in their own systems
4. **Storage Operations**: When merchants need to store data for their customers, they call your API with the customer identifier

### Authentication

Merchants use two types of authentication:
1. **Access Token**: For account management operations (obtained via login)
2. **API Key**: For storage operations (provided during registration)

### Customer Identification

When uploading data, merchants must provide:
- `customer_id`: A unique identifier for the customer
- `customer_identifier` (optional): Additional information about the customer

This allows you to track usage by customer while letting merchants manage their customers independently.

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
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
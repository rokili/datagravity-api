import { buffer } from 'micro';
import Stripe from 'stripe';
import { WebBundlr } from '@bundlr-network/client';
import { getCurrentExchangeRates } from '../../lib/pricing';
import { supabase, recordPurchase, recordStorageUsage } from '../../lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const buf = await buffer(req);
  const sig = req.headers['stripe-signature'];

  let event;

  try {
    event = stripe.webhooks.constructEvent(buf, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      await handleCheckoutSessionCompleted(session);
      break;
    // Add other event types as needed
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.status(200).json({ received: true });
}

async function handleCheckoutSessionCompleted(session) {
  try {
    // Get user data from your database based on session ID
    const userData = await getUserDataBySessionId(session.id);
    
    if (!userData) {
      console.error(`No user data found for session ID: ${session.id}`);
      return;
    }

    // Get current exchange rates for logging
    const currentRates = getCurrentExchangeRates();
    
    // Verify payment matches expected amount based on data size
    const expectedPayment = (userData.buffer.length / (1024 * 1024)) * currentRates.storageToUSDRatio.perMB;
    const paidAmount = session.amount_total / 100; // Convert cents to dollars
    
    console.log(`Expected payment: $${expectedPayment.toFixed(2)}, Paid: $${paidAmount}`);

    // Initialize Bundlr client for testnet
    const bundlr = new WebBundlr(
      'https://devnet.bundlr.network',
      'arweave',
      process.env.ARWEAVE_WALLET_JWK,
      {
        providerUrl: 'https://devnet.arweave.net',
      }
    );

    // Connect to Bundlr
    await bundlr.ready();

    // Upload data to Arweave via Bundlr
    const tx = await bundlr.uploader.upload(userData.buffer, {
      tags: [
        { name: 'App-Name', value: 'DataGravity' },
        { name: 'User-ID', value: session.customer || session.customer_email },
        { name: 'Content-Type', value: userData.mimeType },
        { name: 'Timestamp', value: new Date().toISOString() },
        { name: 'Paid-Amount', value: `${paidAmount} USD` },
        { name: 'Data-Size', value: `${userData.buffer.length} bytes` },
        { name: 'Exchange-Rate-Timestamp', value: currentRates.timestamp }
      ]
    });

    // Save the permanent URL to your database
    const arweaveUrl = `https://arweave.net/${tx.id}`;
    await savePermanentUrl(session.id, arweaveUrl);

    // Record purchase in Supabase
    const userId = session.customer || session.customer_email;
    await recordPurchase(userId, paidAmount, userData.buffer.length, session.id);

    // Record storage usage in Supabase
    await recordStorageUsage(userId, userData.buffer.length, arweaveUrl, tx.id);

    // Send notification email to user
    await sendNotificationEmail(session.customer_email, arweaveUrl);

    console.log(`Successfully uploaded data for session ${session.id}: ${arweaveUrl}`);
  } catch (error) {
    console.error('Error handling checkout session:', error);
  }
}

// Placeholder functions - you'll need to implement these based on your database/email system
async function getUserDataBySessionId(sessionId) {
  // Implement your logic to retrieve user data based on session ID
  // This should return an object with { buffer, mimeType }
  return {
    buffer: Buffer.from('Sample data for testing'),
    mimeType: 'text/plain'
  };
}

async function savePermanentUrl(sessionId, url) {
  // Implement your logic to save the Arweave URL to your database
  console.log(`Saving URL for session ${sessionId}: ${url}`);
}

async function sendNotificationEmail(email, arweaveUrl) {
  // Implement your logic to send notification email
  console.log(`Sending notification to ${email}: ${arweaveUrl}`);
}
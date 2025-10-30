import { getCurrentExchangeRates, isRateAdjustmentNeeded } from '../../lib/pricing';

// In-memory cache for rates (in production, use Redis or database)
let cachedRates = null;
let lastUpdated = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    // Check if we have cached rates and they're still valid
    const now = Date.now();
    if (cachedRates && (now - lastUpdated) < CACHE_DURATION) {
      return res.status(200).json({
        success: true,
        cached: true,
        lastUpdated: new Date(lastUpdated).toISOString(),
        nextUpdate: new Date(lastUpdated + CACHE_DURATION).toISOString(),
        rates: cachedRates
      });
    }

    // Get fresh rates
    const rates = getCurrentExchangeRates();
    
    // Update cache
    cachedRates = rates;
    lastUpdated = now;

    res.status(200).json({
      success: true,
      cached: false,
      lastUpdated: new Date(lastUpdated).toISOString(),
      nextUpdate: new Date(lastUpdated + CACHE_DURATION).toISOString(),
      rates: rates
    });
  } catch (error) {
    console.error('Rates API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
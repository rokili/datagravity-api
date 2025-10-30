// Pricing and capacity management utilities
const BASE_ARWEAVE_PRICE_PER_MB = 0.01; // Base rate in USD per MB
const DEFAULT_PROFIT_MARGIN = 0.3; // 30% default profit margin

/**
 * Get current exchange rates for fiat to storage conversion
 * @returns {Object} - Current exchange rates
 */
export function getCurrentExchangeRates() {
  // In production, this would fetch real-time data from CoinGecko or similar APIs
  const currentARRate = getRealTimeARRate(); // Mock function for now
  
  return {
    timestamp: new Date().toISOString(),
    baseArweavePricePerMB: BASE_ARWEAVE_PRICE_PER_MB,
    profitMargin: DEFAULT_PROFIT_MARGIN,
    arToUSDRate: currentARRate,
    usdToStorageRatio: {
      // 1 USD = how many MB storage
      perUSD: (1 / (BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN))),
      perUSDCent: (0.01 / (BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN)))
    },
    storageToUSDRatio: {
      // How much USD for 1 MB storage
      perMB: BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN),
      perGB: BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN) * 1024
    },
    arAllocation: {
      // How much AR is allocated per MB
      arPerMB: (BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN)) / currentARRate,
      arPerGB: (BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN) * 1024) / currentARRate
    }
  };
}

/**
 * Calculate required payment for specific storage size
 * @param {number} bytes - Size in bytes
 * @returns {Object} - Payment calculation
 */
export function calculateRequiredPayment(bytes) {
  const rates = getCurrentExchangeRates();
  const mb = bytes / (1024 * 1024);
  const gb = mb / 1024;
  
  const usdAmount = mb * rates.storageToUSDRatio.perMB;
  
  return {
    bytes,
    megabytes: mb,
    gigabytes: gb,
    usdAmount: parseFloat(usdAmount.toFixed(2)),
    arAllocation: mb * rates.arAllocation.arPerMB,
    ratesAtCalculation: rates
  };
}

/**
 * Calculate storage capacity for specific payment
 * @param {number} usd - Amount in USD
 * @returns {Object} - Capacity calculation
 */
export function calculateStorageCapacity(usd) {
  const rates = getCurrentExchangeRates();
  const mb = usd * rates.usdToStorageRatio.perUSD;
  const gb = mb / 1024;
  const bytes = mb * 1024 * 1024;
  
  return {
    usd,
    bytes,
    megabytes: mb,
    gigabytes: gb,
    arAllocation: usd / rates.arToUSDRate * (1 + DEFAULT_PROFIT_MARGIN),
    ratesAtCalculation: rates
  };
}

/**
 * Mock function to simulate getting real-time AR rate
 * In production, this would integrate with CoinGecko or similar API
 * @returns {number} - AR to USD rate
 */
function getRealTimeARRate() {
  // This would normally fetch from an external API
  // For now, we'll return a fixed rate for demonstration
  // In reality, this could be updated periodically via a cron job
  return 10.0; // $10 per AR
}

/**
 * Check if rate adjustment is needed based on AR price volatility
 * @param {number} currentRate - Current AR rate
 * @param {number} lastAdjustedRate - Last adjusted rate
 * @returns {boolean} - Whether adjustment is needed
 */
export function isRateAdjustmentNeeded(currentRate, lastAdjustedRate) {
  if (!lastAdjustedRate) return true;
  
  const changePercent = Math.abs((currentRate - lastAdjustedRate) / lastAdjustedRate);
  // Adjust rates if AR price changes by more than 10%
  return changePercent > 0.1;
}
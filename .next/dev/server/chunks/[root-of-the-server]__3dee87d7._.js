module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/lib/pricing.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Pricing and capacity management utilities
__turbopack_context__.s([
    "calculateRequiredPayment",
    ()=>calculateRequiredPayment,
    "calculateStorageCapacity",
    ()=>calculateStorageCapacity,
    "getCurrentExchangeRates",
    ()=>getCurrentExchangeRates,
    "isRateAdjustmentNeeded",
    ()=>isRateAdjustmentNeeded
]);
const BASE_ARWEAVE_PRICE_PER_MB = 0.01; // Base rate in USD per MB
const DEFAULT_PROFIT_MARGIN = 0.3; // 30% default profit margin
function getCurrentExchangeRates() {
    // In production, this would fetch real-time data from CoinGecko or similar APIs
    const currentARRate = getRealTimeARRate(); // Mock function for now
    return {
        timestamp: new Date().toISOString(),
        baseArweavePricePerMB: BASE_ARWEAVE_PRICE_PER_MB,
        profitMargin: DEFAULT_PROFIT_MARGIN,
        arToUSDRate: currentARRate,
        usdToStorageRatio: {
            // 1 USD = how many MB storage
            perUSD: 1 / (BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN)),
            perUSDCent: 0.01 / (BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN))
        },
        storageToUSDRatio: {
            // How much USD for 1 MB storage
            perMB: BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN),
            perGB: BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN) * 1024
        },
        arAllocation: {
            // How much AR is allocated per MB
            arPerMB: BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN) / currentARRate,
            arPerGB: BASE_ARWEAVE_PRICE_PER_MB * (1 + DEFAULT_PROFIT_MARGIN) * 1024 / currentARRate
        }
    };
}
function calculateRequiredPayment(bytes) {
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
function calculateStorageCapacity(usd) {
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
 */ function getRealTimeARRate() {
    // This would normally fetch from an external API
    // For now, we'll return a fixed rate for demonstration
    // In reality, this could be updated periodically via a cron job
    return 10.0; // $10 per AR
}
function isRateAdjustmentNeeded(currentRate, lastAdjustedRate) {
    if (!lastAdjustedRate) return true;
    const changePercent = Math.abs((currentRate - lastAdjustedRate) / lastAdjustedRate);
    // Adjust rates if AR price changes by more than 10%
    return changePercent > 0.1;
}
}),
"[project]/pages/api/rates.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>handler
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$pricing$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/pricing.js [api] (ecmascript)");
;
// In-memory cache for rates (in production, use Redis or database)
let cachedRates = null;
let lastUpdated = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
async function handler(req, res) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).end('Method Not Allowed');
    }
    try {
        // Check if we have cached rates and they're still valid
        const now = Date.now();
        if (cachedRates && now - lastUpdated < CACHE_DURATION) {
            return res.status(200).json({
                success: true,
                cached: true,
                lastUpdated: new Date(lastUpdated).toISOString(),
                nextUpdate: new Date(lastUpdated + CACHE_DURATION).toISOString(),
                rates: cachedRates
            });
        }
        // Get fresh rates
        const rates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$pricing$2e$js__$5b$api$5d$__$28$ecmascript$29$__["getCurrentExchangeRates"])();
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
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__3dee87d7._.js.map
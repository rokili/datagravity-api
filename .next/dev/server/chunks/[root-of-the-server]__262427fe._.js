module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/@bundlr-network/client [external] (@bundlr-network/client, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("@bundlr-network/client", () => require("@bundlr-network/client"));

module.exports = mod;
}),
"[project]/pages/api/balance.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>handler
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$bundlr$2d$network$2f$client__$5b$external$5d$__$2840$bundlr$2d$network$2f$client$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/@bundlr-network/client [external] (@bundlr-network/client, cjs)");
;
async function handler(req, res) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).end('Method Not Allowed');
    }
    try {
        // Initialize Bundlr client for testnet
        const bundlr = new __TURBOPACK__imported__module__$5b$externals$5d2f40$bundlr$2d$network$2f$client__$5b$external$5d$__$2840$bundlr$2d$network$2f$client$2c$__cjs$29$__["WebBundlr"]('https://devnet.bundlr.network', 'arweave', process.env.ARWEAVE_WALLET_JWK, {
            providerUrl: 'https://devnet.arweave.net'
        });
        // Connect to Bundlr
        await bundlr.ready();
        // Get wallet balance
        const balance = await bundlr.getLoadedBalance();
        // Convert to AR units
        const arBalance = bundlr.utils.unitConverter(balance);
        res.status(200).json({
            success: true,
            balance: arBalance.toString(),
            rawBalance: balance.toString()
        });
    } catch (error) {
        console.error('Balance check error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__262427fe._.js.map
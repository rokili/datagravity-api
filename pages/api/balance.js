import { WebBundlr } from '@bundlr-network/client';
import { supabase, getUserStorageInfo } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    const { userId } = req.query;
    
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

    // Get wallet balance
    const balance = await bundlr.getLoadedBalance();

    // Convert to AR units
    const arBalance = bundlr.utils.unitConverter(balance);

    // Get user storage info if userId is provided
    let storageInfo = null;
    if (userId) {
      storageInfo = await getUserStorageInfo(userId);
    }

    res.status(200).json({
      success: true,
      balance: arBalance.toString(),
      rawBalance: balance.toString(),
      storageInfo
    });
  } catch (error) {
    console.error('Balance check error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
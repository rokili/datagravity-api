import { WebBundlr } from '@bundlr-network/client';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({
        success: false,
        error: 'Amount is required'
      });
    }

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

    // Fund the Bundlr node with AR
    const fundTx = await bundlr.fund(amount);

    res.status(200).json({
      success: true,
      txId: fundTx.id
    });
  } catch (error) {
    console.error('Funding error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
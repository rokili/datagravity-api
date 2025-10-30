import { WebBundlr } from '@bundlr-network/client';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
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

    // Get data from request
    const { data, tags } = req.body;

    // Convert data to buffer if it's a string
    const buffer = typeof data === 'string' ? Buffer.from(data) : Buffer.from(data.buffer);

    // Upload data to Arweave via Bundlr
    const tx = await bundlr.uploader.upload(buffer, {
      tags: [
        { name: 'App-Name', value: 'DataGravity' },
        ...(tags || [])
      ]
    });

    // Return the Arweave URL
    const arweaveUrl = `https://arweave.net/${tx.id}`;
    
    res.status(200).json({ 
      success: true,
      url: arweaveUrl,
      id: tx.id
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}
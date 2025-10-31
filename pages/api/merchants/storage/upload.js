import { WebBundlr } from '@bundlr-network/client';
import { recordStorageUsageSimple, validateMerchantApiKey } from '../../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    // 验证商户API Key
    const merchantApiKey = req.headers['x-merchant-api-key'];
    if (!merchantApiKey) {
      return res.status(401).json({ 
        success: false, 
        error: 'Missing merchant API key' 
      });
    }

    const merchantId = await validateMerchantApiKey(merchantApiKey);
    if (!merchantId) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid merchant API key' 
      });
    }

    // 获取请求数据
    const { data, customer_id, customer_identifier, filename } = req.body;

    if (!data) {
      return res.status(400).json({
        success: false,
        error: 'Data is required'
      });
    }

    // 检查商户是否提供了客户标识符
    if (!customer_id) {
      return res.status(400).json({
        success: false,
        error: 'Customer ID is required'
      });
    }

    // 将数据转换为缓冲区
    const buffer = typeof data === 'string' ? Buffer.from(data, 'base64') : Buffer.from(data.buffer);

    // 初始化Bundlr客户端
    const bundlr = new WebBundlr(
      'https://devnet.bundlr.network',
      'arweave',
      process.env.ARWEAVE_WALLET_JWK,
      {
        providerUrl: 'https://devnet.arweave.net',
      }
    );

    // 连接到Bundlr
    await bundlr.ready();

    // 上传数据到Arweave
    const tx = await bundlr.uploader.upload(buffer, {
      tags: [
        { name: 'App-Name', value: 'DataGravity' },
        { name: 'Merchant-ID', value: merchantId },
        { name: 'Customer-ID', value: customer_id },
        { name: 'Filename', value: filename || 'unnamed' }
      ]
    });

    // 返回Arweave URL
    const arweaveUrl = `https://arweave.net/${tx.id}`;
    
    // 记录存储使用量
    await recordStorageUsageSimple(
      merchantId, 
      customer_id, 
      customer_identifier || '', 
      buffer.length, 
      arweaveUrl, 
      tx.id, 
      filename || 'unnamed'
    );
    
    res.status(200).json({ 
      success: true,
      url: arweaveUrl,
      id: tx.id,
      bytes_used: buffer.length
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}
import { WebBundlr } from '@bundlr-network/client';
import { recordStorageUsage, validateUserToken, validateMerchantApiKey, getUserStorageInfo } from '../../../../lib/supabase';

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

    // 验证用户访问令牌
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        error: 'Missing or invalid authorization header' 
      });
    }

    const accessToken = authHeader.substring(7);
    const userId = await validateUserToken(accessToken);
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid or expired access token' 
      });
    }

    // 检查用户存储配额
    const storageInfo = await getUserStorageInfo(userId);
    const dataBuffer = typeof req.body.data === 'string' ? Buffer.from(req.body.data, 'base64') : Buffer.from(req.body.data.buffer);
    
    if (storageInfo.used_bytes + dataBuffer.length > storageInfo.allocated_bytes) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient storage capacity'
      });
    }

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

    // 获取请求中的数据
    const { data, filename, content_type } = req.body;

    // 将数据转换为缓冲区
    const buffer = typeof data === 'string' ? Buffer.from(data, 'base64') : Buffer.from(data.buffer);

    // 上传数据到Arweave
    const tx = await bundlr.uploader.upload(buffer, {
      tags: [
        { name: 'App-Name', value: 'DataGravity' },
        { name: 'User-ID', value: userId },
        { name: 'Filename', value: filename || 'unnamed' },
        { name: 'Content-Type', value: content_type || 'application/octet-stream' }
      ]
    });

    // 返回Arweave URL
    const arweaveUrl = `https://arweave.net/${tx.id}`;
    
    // 记录存储使用量
    await recordStorageUsage(userId, buffer.length, arweaveUrl, tx.id);
    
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
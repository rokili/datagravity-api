import { merchantPurchaseQuota, validateMerchantToken } from '../../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  // 验证访问令牌
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      success: false, 
      error: 'Missing or invalid authorization header' 
    });
  }

  const accessToken = authHeader.substring(7);
  const merchantId = await validateMerchantToken(accessToken);
  
  if (!merchantId) {
    return res.status(401).json({ 
      success: false, 
      error: 'Invalid or expired access token' 
    });
  }

  try {
    const { storage_gb, duration_months } = req.body;

    if (!storage_gb) {
      return res.status(400).json({ 
        success: false, 
        error: 'storage_gb is required' 
      });
    }

    // 转换为字节
    const storageBytes = storage_gb * 1024 * 1024 * 1024;

    // 商户购买配额
    await merchantPurchaseQuota(merchantId, storageBytes);

    res.status(200).json({ 
      success: true, 
      message: 'Quota purchased successfully' 
    });
  } catch (error) {
    console.error('Error purchasing quota:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
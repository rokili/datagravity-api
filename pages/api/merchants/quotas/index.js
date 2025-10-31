import { getMerchantQuota, validateMerchantToken } from '../../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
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
    // 获取商户配额信息
    const quota = await getMerchantQuota(merchantId);

    res.status(200).json({ 
      success: true, 
      data: quota 
    });
  } catch (error) {
    console.error('Error getting quota:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
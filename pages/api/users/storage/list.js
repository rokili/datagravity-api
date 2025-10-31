import { getUserStorageRecords, validateUserToken, validateMerchantApiKey } from '../../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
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

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // 获取用户存储记录
    const result = await getUserStorageRecords(userId, page, limit);

    res.status(200).json({ 
      success: true, 
      data: result 
    });
  } catch (error) {
    console.error('Error getting storage records:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}
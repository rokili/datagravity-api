import { supabase, validateUserToken, validateMerchantApiKey } from '../../../../lib/supabase';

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

    const recordId = req.query.id;

    // 获取特定存储记录
    const { data, error } = await supabase
      .from('usage')
      .select('*')
      .eq('user_id', userId)
      .eq('id', recordId)
      .single();

    if (error) {
      console.error('Error fetching storage record:', error);
      return res.status(404).json({ 
        success: false,
        error: 'Storage record not found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      data: data 
    });
  } catch (error) {
    console.error('Error getting storage record:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}
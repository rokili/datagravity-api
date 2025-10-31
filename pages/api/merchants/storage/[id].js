import { getStorageRecord, validateMerchantApiKey } from '../../../../lib/supabase';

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

    const recordId = req.query.id;

    // 获取特定存储记录
    const record = await getStorageRecord(merchantId, recordId);

    res.status(200).json({ 
      success: true, 
      data: record 
    });
  } catch (error) {
    console.error('Error getting storage record:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}
import { getMerchantProfile, updateMerchantProfile, validateMerchantToken } from '../../../lib/supabase';

export default async function handler(req, res) {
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

  if (req.method === 'GET') {
    // 获取商户信息
    return handleGetProfile(req, res, merchantId);
  } else if (req.method === 'PUT') {
    // 更新商户信息
    return handleUpdateProfile(req, res, merchantId);
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

async function handleGetProfile(req, res, merchantId) {
  try {
    const profile = await getMerchantProfile(merchantId);
    
    res.status(200).json({ 
      success: true, 
      data: profile 
    });
  } catch (error) {
    console.error('Error getting merchant profile:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function handleUpdateProfile(req, res, merchantId) {
  try {
    const updates = req.body;

    // 移除不允许更新的字段
    delete updates.id;
    delete updates.api_key;
    delete updates.total_storage_bytes;
    delete updates.used_storage_bytes;
    delete updates.created_at;

    const result = await updateMerchantProfile(merchantId, updates);

    res.status(200).json({ 
      success: true, 
      message: 'Profile updated successfully' 
    });
  } catch (error) {
    console.error('Error updating merchant profile:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
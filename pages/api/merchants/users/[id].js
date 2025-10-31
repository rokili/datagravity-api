import { getMerchantUser, updateMerchantUser, validateMerchantToken } from '../../../../lib/supabase';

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

  const userId = req.query.id;

  if (req.method === 'GET') {
    // 获取特定用户信息
    return handleGetUser(req, res, merchantId, userId);
  } else if (req.method === 'PUT') {
    // 更新用户信息
    return handleUpdateUser(req, res, merchantId, userId);
  } else {
    res.setHeader('Allow', ['GET', 'PUT']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

async function handleGetUser(req, res, merchantId, userId) {
  try {
    const user = await getMerchantUser(merchantId, userId);

    res.status(200).json({ 
      success: true, 
      data: user 
    });
  } catch (error) {
    console.error('Error getting user:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function handleUpdateUser(req, res, merchantId, userId) {
  try {
    const updates = req.body;

    // 移除不允许更新的字段
    delete updates.id;
    delete updates.merchant_id;
    delete updates.email;
    delete updates.created_at;

    // 如果更新分配的存储容量，需要转换为字节
    if (updates.allocated_gb !== undefined) {
      updates.allocated_bytes = updates.allocated_gb * 1024 * 1024 * 1024;
      delete updates.allocated_gb;
    }

    const result = await updateMerchantUser(merchantId, userId, updates);

    res.status(200).json({ 
      success: true, 
      message: 'User updated successfully' 
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
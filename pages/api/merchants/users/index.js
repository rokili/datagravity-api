import { getMerchantUsers, createMerchantUser, validateMerchantToken } from '../../../../lib/supabase';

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
    // 获取商户下的所有用户
    return handleGetUsers(req, res, merchantId);
  } else if (req.method === 'POST') {
    // 创建用户
    return handleCreateUser(req, res, merchantId);
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

async function handleGetUsers(req, res, merchantId) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await getMerchantUsers(merchantId, page, limit);

    res.status(200).json({ 
      success: true, 
      data: result 
    });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function handleCreateUser(req, res, merchantId) {
  try {
    const { email, username, allocated_gb } = req.body;

    if (!email || !username || allocated_gb === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email, username, and allocated_gb are required' 
      });
    }

    // 转换为字节
    const allocatedBytes = allocated_gb * 1024 * 1024 * 1024;

    // 创建用户
    const result = await createMerchantUser(merchantId, email, username, allocatedBytes);

    res.status(200).json({ 
      success: true, 
      data: result,
      message: 'User created successfully' 
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
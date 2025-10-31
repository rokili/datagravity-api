import { userLogin, validateMerchantApiKey } from '../../../../lib/supabase';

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

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and password are required' 
      });
    }

    // 用户登录
    const result = await userLogin(merchantId, email, password);

    res.status(200).json({ 
      success: true, 
      access_token: result.access_token,
      expires_in: result.expires_in,
      user_id: result.user_id
    });
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(401).json({ 
      success: false, 
      error: error.message || 'Invalid credentials' 
    });
  }
}
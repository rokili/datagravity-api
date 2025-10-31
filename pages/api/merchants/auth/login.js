import { merchantLogin } from '../../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and password are required' 
      });
    }

    // 商户登录
    const result = await merchantLogin(email, password);

    res.status(200).json({ 
      success: true, 
      access_token: result.access_token,
      expires_in: result.expires_in,
      merchant_id: result.merchant_id
    });
  } catch (error) {
    console.error('Error logging in merchant:', error);
    res.status(401).json({ 
      success: false, 
      error: error.message || 'Invalid credentials' 
    });
  }
}
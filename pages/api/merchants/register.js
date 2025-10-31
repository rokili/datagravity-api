import { registerMerchant } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    const { name, email, password, contact_info } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, email, and password are required' 
      });
    }

    // 注册商户
    const result = await registerMerchant(name, email, password, contact_info);

    res.status(200).json({ 
      success: true, 
      merchant_id: result.merchant_id,
      api_key: result.api_key,
      message: 'Merchant registered successfully' 
    });
  } catch (error) {
    console.error('Error registering merchant:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
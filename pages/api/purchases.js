import { supabase, recordPurchase, getUserPurchaseHistory } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // 记录购买
    return handleRecordPurchase(req, res);
  } else if (req.method === 'GET') {
    // 获取购买历史
    return handleGetPurchaseHistory(req, res);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

/**
 * 记录购买
 */
async function handleRecordPurchase(req, res) {
  try {
    const { userId, amount, storageAmount, transactionId } = req.body;

    if (!userId || !amount || !storageAmount || !transactionId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId, amount, storageAmount, and transactionId are required' 
      });
    }

    // 记录购买
    await recordPurchase(userId, amount, storageAmount, transactionId);

    res.status(200).json({ 
      success: true, 
      message: 'Purchase recorded successfully' 
    });
  } catch (error) {
    console.error('Error recording purchase:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

/**
 * 获取购买历史
 */
async function handleGetPurchaseHistory(req, res) {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId is required' 
      });
    }

    // 获取购买历史
    const purchases = await getUserPurchaseHistory(userId);

    res.status(200).json({ 
      success: true, 
      purchases 
    });
  } catch (error) {
    console.error('Error getting purchase history:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
import { supabase, getUserStorageInfo, recordStorageUsage, getUserStorageRecords } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // 记录用量
    return handleRecordUsage(req, res);
  } else if (req.method === 'GET') {
    // 获取用量信息
    return handleGetUsageInfo(req, res);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

/**
 * 记录用量
 */
async function handleRecordUsage(req, res) {
  try {
    const { userId, bytesUsed, arweaveUrl, transactionId } = req.body;

    if (!userId || !bytesUsed || !arweaveUrl || !transactionId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId, bytesUsed, arweaveUrl, and transactionId are required' 
      });
    }

    // 记录用量
    await recordStorageUsage(userId, bytesUsed, arweaveUrl, transactionId);

    res.status(200).json({ 
      success: true, 
      message: 'Usage recorded successfully' 
    });
  } catch (error) {
    console.error('Error recording usage:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

/**
 * 获取用量信息
 */
async function handleGetUsageInfo(req, res) {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId is required' 
      });
    }

    // 获取用户存储信息
    const storageInfo = await getUserStorageInfo(userId);

    res.status(200).json({ 
      success: true, 
      storageInfo 
    });
  } catch (error) {
    console.error('Error getting usage info:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

/**
 * 获取存储记录
 */
export async function storageRecords(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId is required' 
      });
    }

    // 获取存储记录
    const records = await getUserStorageRecords(userId);

    res.status(200).json({ 
      success: true, 
      records 
    });
  } catch (error) {
    console.error('Error getting storage records:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
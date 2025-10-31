import { supabase, initializeUserAccount } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // 创建用户账户
    return handleCreateUser(req, res);
  } else if (req.method === 'GET') {
    // 获取用户信息
    return handleGetUser(req, res);
  } else {
    res.setHeader('Allow', ['POST', 'GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

/**
 * 创建用户账户
 */
async function handleCreateUser(req, res) {
  try {
    const { userId, email } = req.body;

    if (!userId || !email) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId and email are required' 
      });
    }

    // 初始化用户账户
    await initializeUserAccount(userId, email);

    res.status(200).json({ 
      success: true, 
      message: 'User account created successfully' 
    });
  } catch (error) {
    console.error('Error creating user account:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

/**
 * 获取用户信息
 */
async function handleGetUser(req, res) {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        error: 'userId is required' 
      });
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching user:', error);
      return res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }

    if (!data) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    res.status(200).json({ 
      success: true, 
      user: data 
    });
  } catch (error) {
    console.error('Error getting user:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}
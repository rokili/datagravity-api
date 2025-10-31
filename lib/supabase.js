import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

// Supabase配置
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 创建Supabase客户端
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * 初始化商户账户
 * @param {string} name - 商户名称
 * @param {string} email - 商户邮箱
 * @param {string} password - 商户密码
 * @param {string} contactInfo - 联系信息
 * @returns {Promise} - 创建结果
 */
export async function registerMerchant(name, email, password, contactInfo) {
  // 创建商户记录
  const merchantId = uuidv4();
  const apiKey = 'm_' + uuidv4().replace(/-/g, '');
  
  const { data: merchantData, error: merchantError } = await supabase
    .from('merchants')
    .insert([
      {
        id: merchantId,
        name: name,
        email: email,
        api_key: apiKey,
        contact_info: contactInfo,
        status: 'active',
        total_storage_bytes: 0,
        used_storage_bytes: 0,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);

  if (merchantError) {
    console.error('Error registering merchant:', merchantError);
    throw merchantError;
  }

  // 创建认证记录
  const { data: authData, error: authError } = await supabase
    .from('merchant_auth')
    .insert([
      {
        merchant_id: merchantId,
        email: email,
        password: password, // 在实际应用中应该加密
        created_at: new Date()
      }
    ]);

  if (authError) {
    console.error('Error creating merchant auth:', authError);
    throw authError;
  }

  return {
    merchant_id: merchantId,
    api_key: apiKey
  };
}

/**
 * 商户登录
 * @param {string} email - 商户邮箱
 * @param {string} password - 商户密码
 * @returns {Promise} - 登录结果
 */
export async function merchantLogin(email, password) {
  const { data, error } = await supabase
    .from('merchant_auth')
    .select('merchant_id')
    .eq('email', email)
    .eq('password', password) // 在实际应用中应该验证加密密码
    .single();

  if (error || !data) {
    console.error('Merchant login failed:', error);
    throw new Error('Invalid credentials');
  }

  // 生成访问令牌（在实际应用中应使用JWT）
  const accessToken = 'mt_' + uuidv4().replace(/-/g, '');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24小时过期

  await supabase
    .from('merchant_tokens')
    .insert([
      {
        merchant_id: data.merchant_id,
        access_token: accessToken,
        expires_at: expiresAt,
        created_at: new Date()
      }
    ]);

  return {
    access_token: accessToken,
    expires_in: 24 * 60 * 60, // 24小时
    merchant_id: data.merchant_id
  };
}

/**
 * 验证商户API密钥
 * @param {string} apiKey - 商户API密钥
 * @returns {Promise} - 验证结果
 */
export async function validateMerchantApiKey(apiKey) {
  const { data, error } = await supabase
    .from('merchants')
    .select('id, status')
    .eq('api_key', apiKey)
    .single();

  if (error || !data) {
    console.error('API key validation failed:', error);
    return null;
  }

  if (data.status !== 'active') {
    throw new Error('Merchant account is not active');
  }

  return data.id;
}

/**
 * 验证商户访问令牌
 * @param {string} accessToken - 商户访问令牌
 * @returns {Promise} - 验证结果
 */
export async function validateMerchantToken(accessToken) {
  const { data, error } = await supabase
    .from('merchant_tokens')
    .select('merchant_id')
    .eq('access_token', accessToken)
    .gte('expires_at', new Date())
    .single();

  if (error || !data) {
    console.error('Token validation failed:', error);
    return null;
  }

  return data.merchant_id;
}

/**
 * 获取商户信息
 * @param {string} merchantId - 商户ID
 * @returns {Promise} - 商户信息
 */
export async function getMerchantProfile(merchantId) {
  const { data, error } = await supabase
    .from('merchants')
    .select('id, name, email, contact_info, status, total_storage_bytes, used_storage_bytes')
    .eq('id', merchantId)
    .single();

  if (error) {
    console.error('Error fetching merchant profile:', error);
    throw error;
  }

  return data;
}

/**
 * 更新商户信息
 * @param {string} merchantId - 商户ID
 * @param {Object} updates - 更新内容
 * @returns {Promise} - 更新结果
 */
export async function updateMerchantProfile(merchantId, updates) {
  const { data, error } = await supabase
    .from('merchants')
    .update({ 
      ...updates,
      updated_at: new Date()
    })
    .eq('id', merchantId);

  if (error) {
    console.error('Error updating merchant profile:', error);
    throw error;
  }

  return data;
}

/**
 * 商户购买存储配额
 * @param {string} merchantId - 商户ID
 * @param {number} storageBytes - 存储容量(字节)
 * @returns {Promise} - 购买结果
 */
export async function merchantPurchaseQuota(merchantId, storageBytes) {
  // 更新商户总存储容量
  const { data: merchantData, error: merchantError } = await supabase
    .from('merchants')
    .select('total_storage_bytes')
    .eq('id', merchantId)
    .single();

  if (merchantError) {
    console.error('Error fetching merchant data:', merchantError);
    throw merchantError;
  }

  const newTotalStorage = (merchantData.total_storage_bytes || 0) + storageBytes;
  
  const { data, error } = await supabase
    .from('merchants')
    .update({ 
      total_storage_bytes: newTotalStorage,
      updated_at: new Date()
    })
    .eq('id', merchantId);

  if (error) {
    console.error('Error updating merchant quota:', error);
    throw error;
  }

  // 记录购买记录
  await supabase
    .from('merchant_purchases')
    .insert([
      {
        merchant_id: merchantId,
        storage_bytes: storageBytes,
        transaction_id: 'tx_' + uuidv4().replace(/-/g, ''),
        created_at: new Date()
      }
    ]);

  return data;
}

/**
 * 获取商户配额信息
 * @param {string} merchantId - 商户ID
 * @returns {Promise} - 配额信息
 */
export async function getMerchantQuota(merchantId) {
  const { data, error } = await supabase
    .from('merchants')
    .select('total_storage_bytes, used_storage_bytes')
    .eq('id', merchantId)
    .single();

  if (error) {
    console.error('Error fetching merchant quota:', error);
    throw error;
  }

  return {
    total_storage_bytes: data.total_storage_bytes || 0,
    used_storage_bytes: data.used_storage_bytes || 0,
    remaining_bytes: (data.total_storage_bytes || 0) - (data.used_storage_bytes || 0)
  };
}

/**
 * 记录存储使用量（简化模式 - 商户直接上传，不创建用户）
 * @param {string} merchantId - 商户ID
 * @param {string} customerId - 客户标识符
 * @param {string} customerIdentifier - 客户额外标识信息
 * @param {number} bytesUsed - 使用的字节数
 * @param {string} arweaveUrl - Arweave URL
 * @param {string} transactionId - 交易ID
 * @param {string} filename - 文件名
 * @returns {Promise} - 记录结果
 */
export async function recordStorageUsageSimple(merchantId, customerId, customerIdentifier, bytesUsed, arweaveUrl, transactionId, filename) {
  // 检查商户配额
  const quota = await getMerchantQuota(merchantId);
  if (quota.remaining_bytes < bytesUsed) {
    throw new Error('Insufficient merchant quota');
  }

  // 记录存储使用量
  const { data: storageData, error: storageError } = await supabase
    .from('storage_records')
    .insert([
      {
        id: uuidv4(),
        merchant_id: merchantId,
        customer_id: customerId,
        customer_identifier: customerIdentifier,
        arweave_url: arweaveUrl,
        bytes: bytesUsed,
        transaction_id: transactionId,
        filename: filename,
        created_at: new Date()
      }
    ]);

  if (storageError) {
    console.error('Error recording storage usage:', storageError);
    throw storageError;
  }

  // 更新商户已使用存储量
  const newMerchantUsedBytes = quota.used_storage_bytes + bytesUsed;
  await supabase
    .from('merchants')
    .update({ 
      used_storage_bytes: newMerchantUsedBytes,
      updated_at: new Date()
    })
    .eq('id', merchantId);

  return storageData;
}

/**
 * 获取商户存储记录
 * @param {string} merchantId - 商户ID
 * @param {string} customerId - 客户标识符（可选）
 * @param {number} page - 页码
 * @param {number} limit - 每页数量
 * @returns {Promise} - 存储记录
 */
export async function getMerchantStorageRecords(merchantId, customerId = null, page = 1, limit = 10) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('storage_records')
    .select('*', { count: 'exact' })
    .eq('merchant_id', merchantId)
    .range(from, to)
    .order('created_at', { ascending: false });

  // 如果提供了客户ID，则按客户筛选
  if (customerId) {
    query = query.eq('customer_id', customerId);
  }

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching merchant storage records:', error);
    throw error;
  }

  return {
    records: data,
    total: count,
    page: page,
    limit: limit
  };
}

/**
 * 获取特定存储记录
 * @param {string} merchantId - 商户ID
 * @param {string} recordId - 记录ID
 * @returns {Promise} - 存储记录
 */
export async function getStorageRecord(merchantId, recordId) {
  const { data, error } = await supabase
    .from('storage_records')
    .select('*')
    .eq('merchant_id', merchantId)
    .eq('id', recordId)
    .single();

  if (error) {
    console.error('Error fetching storage record:', error);
    throw error;
  }

  return data;
}
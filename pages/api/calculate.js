import { calculateRequiredPayment, calculateStorageCapacity } from '../../lib/pricing';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  try {
    const { bytes, usd } = req.body;

    if (!bytes && !usd) {
      return res.status(400).json({
        success: false,
        error: 'Either bytes or usd must be provided'
      });
    }

    if (bytes && usd) {
      return res.status(400).json({
        success: false,
        error: 'Provide either bytes or usd, not both'
      });
    }

    if (bytes) {
      // Calculate required payment for storage size
      if (typeof bytes !== 'number' || bytes <= 0) {
        return res.status(400).json({
          success: false,
          error: 'bytes must be a positive number'
        });
      }

      const calculation = calculateRequiredPayment(bytes);
      
      res.status(200).json({
        success: true,
        type: 'payment_calculation',
        input: { bytes },
        result: calculation
      });
    } else if (usd) {
      // Calculate storage capacity for payment amount
      if (typeof usd !== 'number' || usd <= 0) {
        return res.status(400).json({
          success: false,
          error: 'usd must be a positive number'
        });
      }

      const calculation = calculateStorageCapacity(usd);
      
      res.status(200).json({
        success: true,
        type: 'capacity_calculation',
        input: { usd },
        result: calculation
      });
    }
  } catch (error) {
    console.error('Calculate API error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
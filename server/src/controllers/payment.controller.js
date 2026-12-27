import { initiatePayment, verifyPayment } from '@bivekkk/nepay';
import { Order } from '../models/Order.js';
import { catchAsync } from '../utils/catchAsync.js';
import { AppError } from '../utils/AppError.js';

// ============================================================
// 1. Initiate Payment
// POST /api/payments/initiate
// ============================================================
export const initiatePaymentHandler = catchAsync(async (req, res) => {
  const { orderId, gateway } = req.body; // gateway: 'esewa' | 'khalti'

  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);
  if (order.paymentStatus === 'Paid') throw new AppError('Order already paid', 400);

  // Convert NPR to Paisa (1 NPR = 100 Paisa)
  const totalAmountPaisa = Math.round(order.totalPrice * 100);

  // Common callback URLs
  const successUrl = `${process.env.CLIENT_URL}/payment/verify?gateway=${gateway}&orderId=${orderId}`;
  const failureUrl = `${process.env.CLIENT_URL}/checkout?payment=failed`;

  if (gateway === 'esewa') {
    const esewaConfig = {
      secretKey: process.env.ESEWA_SECRET_KEY,
      productCode: process.env.ESEWA_PRODUCT_CODE,
      environment: process.env.PAYMENT_ENV || 'sandbox',
      successUrl,
      failureUrl,
    };

    const result = await initiatePayment({
      method: 'esewa',
      config: esewaConfig,
      order: {
        orderId: orderId.toString(),
        amountPaisa: totalAmountPaisa,
      },
    });

    // eSewa returns { url, fields } — frontend needs to POST form
    return res.json({
      success: true,
      data: {
        gateway: 'esewa',
        url: result.url,
        fields: result.fields,
      },
    });
  }

  if (gateway === 'khalti') {
    const khaltiConfig = {
      secretKey: process.env.KHALTI_SECRET_KEY,
      environment: process.env.PAYMENT_ENV || 'sandbox',
    };

    const result = await initiatePayment({
      method: 'khalti',
      config: khaltiConfig,
      order: {
        purchaseOrderId: orderId.toString(),
        purchaseOrderName: `ElectroHub Order #${orderId.slice(-6).toUpperCase()}`,
        amountPaisa: totalAmountPaisa,
      },
      customerInfo: {
        name: order.shippingAddress.fullName,
        email: req.user.email,
        phone: order.shippingAddress.phone,
      },
      returnUrl: successUrl,
      websiteUrl: process.env.CLIENT_URL,
    });

    // Khalti returns { pidx, payment_url }
    return res.json({
      success: true,
      data: {
        gateway: 'khalti',
        pidx: result.pidx,
        payment_url: result.payment_url,
        url: result.payment_url,
      },
    });
  }

  throw new AppError('Invalid payment gateway', 400);
});

// ============================================================
// 2. Verify Payment (Server-to-Server)
// GET /api/payments/verify?gateway=esewa&orderId=xxx&data=xxx
// ============================================================
export const verifyPaymentHandler = catchAsync(async (req, res) => {
  const { gateway, orderId } = req.query;

  if (!orderId) throw new AppError('Order ID required', 400);

  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  // Already paid → idempotent success
  if (order.paymentStatus === 'Paid') {
    return res.json({ success: true, message: 'Order already paid' });
  }

  const totalAmountPaisa = Math.round(order.totalPrice * 100);

  try {
    if (gateway === 'esewa') {
      const data = req.query.data || req.body?.data;
      if (!data) throw new AppError('eSewa callback data missing', 400);

      const esewaConfig = {
        secretKey: process.env.ESEWA_SECRET_KEY,
        productCode: process.env.ESEWA_PRODUCT_CODE,
        environment: process.env.PAYMENT_ENV || 'sandbox',
        successUrl: `${process.env.CLIENT_URL}/payment/verify?gateway=esewa&orderId=${orderId}`,
        failureUrl: `${process.env.CLIENT_URL}/checkout?payment=failed`,
      };

      const result = await verifyPayment({
        method: 'esewa',
        config: esewaConfig,
        data,
        expectedOrderId: orderId.toString(),
        expectedAmountPaisa: totalAmountPaisa,
      });

      if (result.status === 'completed') {
        order.paymentStatus = 'Paid';
        order.paidAt = new Date();
        order.paymentMethod = 'ESEWA';
        order.paymentGateway = 'esewa';
        order.paymentReference = result.referenceId || result.refId || null;
        order.paymentDetails = result;
        await order.save();

        return res.json({ success: true, message: 'Payment verified successfully', data: { orderId: order._id, status: 'paid' } });
      }

      if (result.status === 'failed') {
        order.paymentStatus = 'Failed';
        await order.save();
      }

      return res.status(400).json({ success: false, message: `Payment ${result.status || 'failed'}`, data: result });
    }

    if (gateway === 'khalti') {
      const pidx = req.query.pidx || req.body?.pidx;
      if (!pidx) throw new AppError('Khalti pidx missing', 400);

      const khaltiConfig = {
        secretKey: process.env.KHALTI_SECRET_KEY,
        environment: process.env.PAYMENT_ENV || 'sandbox',
      };

      const result = await verifyPayment({
        method: 'khalti',
        config: khaltiConfig,
        pidx,
        expectedAmountPaisa: totalAmountPaisa,
      });

      if (result.status === 'completed') {
        order.paymentStatus = 'Paid';
        order.paidAt = new Date();
        order.paymentMethod = 'KHALTI';
        order.paymentGateway = 'khalti';
        order.paymentReference = result.referenceId || pidx;
        order.paymentDetails = result;
        await order.save();

        return res.json({ success: true, message: 'Payment verified successfully', data: { orderId: order._id, status: 'paid' } });
      }

      if (result.status === 'failed') {
        order.paymentStatus = 'Failed';
        await order.save();
      }

      return res.status(400).json({ success: false, message: `Payment ${result.status || 'failed'}`, data: result });
    }

    throw new AppError('Invalid gateway', 400);
  } catch (err) {
    console.error('Payment verification error:', err.message);

    if (order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Failed';
      await order.save();
    }

    return res.status(400).json({ success: false, message: err.message || 'Payment verification failed' });
  }
});
import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String },
}, { _id: false });

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderItems: [orderItemSchema],
    
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },

    itemsPrice: { type: Number, required: true },
    couponCode: { type: String, default: null },
    discountAmount: { type: Number, default: 0 },
    distanceKm: { type: Number, default: 0 },
    deliveryCharge: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },

    // Nepal Payment Methods
    paymentMethod: { 
      type: String, 
      enum: ['COD', 'ESEWA', 'KHALTI'], 
      default: 'COD' 
    },
    paymentStatus: { 
      type: String, 
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'], 
      default: 'Pending' 
    },
    
    // Gateway details (sirf online payment ke liye fill honge)
    paymentGateway: { type: String, enum: ['esewa', 'khalti', null], default: null },
    paymentReference: { type: String, default: null },
    paymentDetails: { type: mongoose.Schema.Types.Mixed, default: null },
    
    orderStatus: { 
      type: String, 
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], 
      default: 'Pending' 
    },
    
    orderStatusHistory: [statusHistorySchema],
    estimatedDeliveryDate: { type: Date, default: null },
    
    cancelReason: { type: String, default: null },
    cancelNote: { type: String, default: null },
    cancelledBy: { type: String, enum: ['customer', 'admin', null], default: null },
    cancelledAt: { type: Date, default: null },

    returnRequest: {
      requestType: { type: String, enum: ['return', 'replace', null], default: null },
      reason: { type: String, default: null },
      note: { type: String, default: null },
      evidenceImages: [{ type: String }],
      status: { type: String, enum: ['pending', 'approved', 'rejected', null], default: null },
      requestedAt: { type: Date, default: null },
      reviewedAt: { type: Date, default: null },
      adminNote: { type: String, default: null },
    },

    deliveryOtp: { type: String, default: null, select: false },
    deliveryOtpGeneratedAt: { type: Date, default: null },
    deliveryOtpVerifiedAt: { type: Date, default: null },

    addressChangeHistory: [{
      oldAddress: Object,
      newAddress: Object,
      changedAt: { type: Date, default: Date.now },
    }],
    
    paidAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
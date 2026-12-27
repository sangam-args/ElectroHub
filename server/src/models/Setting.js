import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    // Shop Details (For Invoice)
    shopName: { type: String, default: 'ElectroHub' },
    shopAddress: { type: String, default: '123 Electronics Market, New Delhi - 110001' },
    shopPhone: { type: String, default: '+977 9817433145' },
    shopEmail: { type: String, default: 'support@electrohub.com' },
    shopGstin: { type: String, default: '07AAAAA1111A1Z1' },

    // Delivery Settings
    storeLat: { type: Number, default: 28.6139 },
    storeLng: { type: Number, default: 77.2090 },
    maxFreeDistanceKm: { type: Number, default: 10 },
    deliveryChargePerKm: { type: Number, default: 15 },
    wholesaleFreeDeliveryThreshold: { type: Number, default: 10000 },

    // Access Control (NEW)
    forceLogin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);
import { HydratedDocument, InferSchemaType, Schema, model } from 'mongoose';
import { CURRENCIES } from '../../config/constants';
import { round2 } from '../../core/money';

const providerSchema = new Schema(
  {
    provider: { type: String, enum: ['google', 'github'], required: true },
    providerId: { type: String, required: true },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    emailVerified: { type: Boolean, default: false },
    password: { type: String, select: false }, // absent for OAuth-only users
    avatar: { type: String, maxlength: 500 },
    providers: { type: [providerSchema], default: [] },
    tokenVersion: { type: Number, default: 0, select: false },
    settings: {
      currency: { type: String, enum: CURRENCIES, default: 'INR' },
      monthlyBudget: {
        type: Number,
        min: 0,
        max: 100_000_000,
        default: 0,
        set: round2,
      }, // 0 means no budget
      budgetAlertMonth: { type: String, default: null }, // 'YYYY-MM' of the last alert email
    },
  },
  { timestamps: true },
);

userSchema.index({ 'providers.provider': 1, 'providers.providerId': 1 });

export type UserDoc = HydratedDocument<InferSchemaType<typeof userSchema>>;
export const User = model('User', userSchema);
import { HydratedDocument, InferSchemaType, Schema, model } from 'mongoose';
import { CATEGORIES, CURRENCIES, FREQUENCIES } from '../../config/constants';
import { round2 } from '../../core/money';

const subscriptionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 60 },
    price: {
      type: Number,
      required: true,
      min: 0,
      max: 10_000_000,
      set: round2,
    }, // price AFTER any trial
    currency: { type: String, enum: CURRENCIES, required: true },
    frequency: { type: String, enum: FREQUENCIES, required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    paymentMethod: { type: String, trim: true, maxlength: 40 },
    status: { type: String, enum: ['active', 'canceled'], default: 'active' },
    canceledAt: Date,
    isTrial: { type: Boolean, default: false },
    trialEndsAt: Date,
    startDate: { type: Date, required: true }, // the anchor all renewals are counted from
    renewalDate: { type: Date, required: true },
    presetKey: { type: String, maxlength: 40 },
    workflowRunId: String, // internal, never returned
  },
  { timestamps: true },
);

subscriptionSchema.index({ user: 1, status: 1, renewalDate: 1 });

// A last line of defence: the service validates first,
// the model refuses bad data anyway.
subscriptionSchema.pre('validate', function () {
  if (this.isTrial && !this.trialEndsAt) {
    this.invalidate('trialEndsAt', 'A trial needs an end date');
  }

  if (!this.isTrial && this.trialEndsAt) {
    this.invalidate('trialEndsAt', 'Only trials have an end date');
  }
});

export type SubscriptionDoc = HydratedDocument<InferSchemaType<typeof subscriptionSchema>>;
export const Subscription = model('Subscription', subscriptionSchema);
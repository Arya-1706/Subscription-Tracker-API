import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Subscription Name is required'],
        trim: true,
        minLength: 2,
        maxLength: 100,
    },

    price: {
        type: Number,
        required: [true, 'Subscription Price is required'],
        min: 0,
    },

    currency: {
        type: String,
        enum: ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'SEK', 'NZD', 'INR'],
        default: 'USD',
    },

    frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly'],
        required: true,
    },

    category: {
        type: String,
        enum: ['entertainment', 'productivity', 'education', 'health', 'other'],
        required: [true, 'Subscription Category is required'],
    },

    paymentMethod: {
        type: String,
        enum: ['credit card', 'debit card', 'paypal', 'bank transfer', 'other'],
        required: [true, 'Payment Method is required'],
        trim: true,
    },

    status: {
        type: String,
        enum: ['active', 'canceled', 'paused'],
        default: 'active',
    },

    startDate: {
        type: Date,
        required: [true, 'Subscription Start Date is required'],
    },

    renewalDate: {
        type: Date,
        validate: {
            validator: function(value) {
                return value > this.startDate;
            },
            message: 'Renewal Date must be after Start Date.',
        }
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Subscription must be associated with a User'],
        index: true,
    },

    workflowRunId: {
        type: String,
    },

}, { timestamps: true });

// Compound index for efficient subscription queries
subscriptionSchema.index({
    user: 1,
    status: 1,
    renewalDate: 1,
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;

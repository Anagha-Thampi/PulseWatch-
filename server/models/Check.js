
import mongoose from 'mongoose';

const checkSchema = new mongoose.Schema({
    website: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Website',
        required: true
    },

    status: {
        type: String,
        enum: ['UP', 'SLOW', 'DOWN'],
        required: true
    },

    responseTime: {
        type: Number,
        default: 0
    },

    statusCode: {
        type: Number,
        default: null
    },

    // Original error message or error code
    error: {
        type: String,
        default: null
    },

    // Categorized error: DNS, TIMEOUT, SSL, etc.
    errorType: {
        type: String,
        enum: [
            'DNS',
            'TIMEOUT',
            'CONNECTION_REFUSED',
            'SSL',
            'HTTP',
            'NETWORK',
            null
        ],
        default: null
    },

    // SSL certificate information (for HTTPS websites)
    sslValid: {
        type: Boolean,
        default: null
    },

    sslExpiresAt: {
        type: Date,
        default: null
    },

    sslDaysRemaining: {
        type: Number,
        default: null
    },

    checkedAt: {
        type: Date,
        default: Date.now
    }
});

// Speeds up retrieving the latest checks for a website
checkSchema.index({ website: 1, checkedAt: -1 });

const Check = mongoose.model('Check', checkSchema);

export default Check;

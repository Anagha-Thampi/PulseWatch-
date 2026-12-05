
import mongoose from 'mongoose';

const websiteSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    url: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    status: {
        type: String,
        enum: ['UP', 'SLOW', 'DOWN', 'PENDING'],
        default: 'PENDING'
    },

    uptime: {
        type: Number,
        default: 100
    },

    responseTime: {
        type: Number,
        default: 0
    },

    lastChecked: {
        type: Date,
        default: null
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Website = mongoose.model('Website', websiteSchema);

export default Website;

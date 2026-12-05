
import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema({
    website: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Website',
        required: true
    },

    startedAt: {
        type: Date,
        default: Date.now
    },

    recoveredAt: {
        type: Date,
        default: null
    },

    duration: {
        type: Number,
        default: null
    },

    status: {
        type: String,
        enum: ['ONGOING', 'RESOLVED'],
        default: 'ONGOING'
    },

    cause: {
        type: String,
        default: null
    }
});

incidentSchema.index({ website: 1, status: 1 });

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;

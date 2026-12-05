
import Website from '../models/Website.js';
import Check from '../models/Check.js';
import { generateDiagnosis } from '../services/aiService.js';

export const explainWebsiteProblem = async (req, res) => {
    try {
        const { id } = req.params;

        const website = await Website.findById(id);

        if (!website) {
            return res.status(404).json({
                message: 'Website not found'
            });
        }

        // Get the latest monitoring result
        const latestCheck = await Check.findOne({
            website: id
        }).sort({ checkedAt: -1 });

        if (!latestCheck) {
            return res.status(404).json({
                message: 'No monitoring results available yet'
            });
        }

        // Generate AI explanation
        const diagnosis = await generateDiagnosis(
            website,
            latestCheck
        );

        res.status(200).json({
            website: website.name,
            status: latestCheck.status,
            diagnosis
        });

    } catch (error) {
        console.error('AI diagnosis error:', error);

        res.status(500).json({
            message: 'Unable to generate AI diagnosis',
            error: error.message
        });
    }
};

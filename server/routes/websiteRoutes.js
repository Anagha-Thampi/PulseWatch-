
import express from 'express';

import {
    addWebsite,
    getWebsites,
    deleteWebsite,
    manualCheck,
    getWebsiteHistory
} from '../controllers/websiteController.js';

const router = express.Router();

router.post('/', addWebsite);
router.get('/', getWebsites);
router.delete('/:id', deleteWebsite);

router.post('/:id/check', manualCheck);
router.get('/:id/history', getWebsiteHistory);

export default router;

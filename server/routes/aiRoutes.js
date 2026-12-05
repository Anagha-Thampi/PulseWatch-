
import express from 'express';
import { explainWebsiteProblem } from '../controllers/aiController.js';

const router = express.Router();

router.post('/explain/:id', explainWebsiteProblem);

export default router;

import mongoose from 'mongoose';
import Website from '../models/Website.js';
import Check from '../models/Check.js';
import { checkWebsite } from '../services/monitorService.js';

// Add a website
export const addWebsite = async (req, res) => {
    try {
        const { name, url } = req.body;

        if (!name || !url) {
            return res.status(400).json({
                message: 'Name and URL are required'
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(url);
        } catch {
            return res.status(400).json({
                message: 'Invalid URL'
            });
        }

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                message: 'Only HTTP and HTTPS URLs are allowed'
            });
        }

        const existingWebsite = await Website.findOne({ url: parsedUrl.href });

        if (existingWebsite) {
            return res.status(409).json({
                message: 'Website is already being monitored'
            });
        }

        const website = await Website.create({
            name,
            url: parsedUrl.href
        });

        // Perform the first check immediately
        try {
            await checkWebsite(website);
        } catch (error) {
            console.error('Initial check failed:', error.message);
        }

        const updatedWebsite = await Website.findById(website._id);

        res.status(201).json({
            message: 'Website added successfully',
            website: updatedWebsite
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get all websites
export const getWebsites = async (req, res) => {
    try {
        const websites = await Website.find().sort({
            createdAt: -1
        });

        res.status(200).json(websites);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete a website
export const deleteWebsite = async (req, res) => {
    try {
        const { id } = req.params;

        const website = await Website.findById(id);

        if (!website) {
            return res.status(404).json({
                message: 'Website not found'
            });
        }

        await Check.deleteMany({ website: id });
        await Website.findByIdAndDelete(id);

        res.status(200).json({
            message: 'Website deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Manually check a website
export const manualCheck = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid website ID'
            });
        }

        const website = await Website.findById(id);

        if (!website) {
            return res.status(404).json({
                message: 'Website not found'
            });
        }

        const result = await checkWebsite(website);

        res.status(200).json({
            message: 'Website checked successfully',
            result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get monitoring history
export const getWebsiteHistory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid website ID'
            });
        }

        const history = await Check.find({
            website: id
        })
        .sort({ checkedAt: -1 })
        .limit(100);

        res.status(200).json(history.reverse());

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


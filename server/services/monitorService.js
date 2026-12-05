
import axios from 'axios';
import tls from 'tls';

import Website from '../models/Website.js';
import Check from '../models/Check.js';
import Incident from '../models/Incident.js';

const SLOW_THRESHOLD = 1000;
const TIMEOUT = 10000;
const UPTIME_CHECK_LIMIT = 100;

// Determine status based on response time and HTTP status
const determineStatus = (responseTime, statusCode) => {
    if (statusCode >= 500) {
        return 'DOWN';
    }

    if (responseTime > SLOW_THRESHOLD) {
        return 'SLOW';
    }

    return 'UP';
};

// Classify technical errors
const classifyError = (error) => {
    const code = error?.code || '';
    const message = error?.message || '';

    if (
        code === 'ENOTFOUND' ||
        code === 'EAI_AGAIN'
    ) {
        return 'DNS';
    }

    if (
        code === 'ETIMEDOUT' ||
        code === 'ECONNABORTED' ||
        code === 'ESOCKETTIMEDOUT'
    ) {
        return 'TIMEOUT';
    }

    if (code === 'ECONNREFUSED') {
        return 'CONNECTION_REFUSED';
    }

    if (
        code.startsWith('CERT_') ||
        code.startsWith('ERR_TLS_') ||
        code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
        code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
        message.toLowerCase().includes('certificate')
    ) {
        return 'SSL';
    }

    if (code.startsWith('ERR_SSL')) {
        return 'SSL';
    }

    if (code.startsWith('ERR_') || code.startsWith('E')) {
        return 'NETWORK';
    }

    return 'NETWORK';
};

// Inspect an HTTPS website's SSL certificate
const checkSSLCertificate = (url) => {
    return new Promise((resolve) => {
        let socket;
        let finished = false;

        const finish = (result) => {
            if (finished) return;

            finished = true;

            if (socket && !socket.destroyed) {
                socket.destroy();
            }

            resolve(result);
        };

        try {
            const parsedUrl = new URL(url);

            if (parsedUrl.protocol !== 'https:') {
                return finish(null);
            }

            const port = Number(parsedUrl.port) || 443;

            socket = tls.connect({
                host: parsedUrl.hostname,
                port,
                servername: parsedUrl.hostname,
                rejectUnauthorized: false,
                timeout: TIMEOUT
            });

            socket.setTimeout(TIMEOUT);

            socket.once('secureConnect', () => {
                try {
                    const certificate = socket.getPeerCertificate();

                    if (!certificate || !certificate.valid_to) {
                        return finish({
                            valid: false,
                            error: 'SSL certificate information unavailable'
                        });
                    }

                    const expiresAt = new Date(certificate.valid_to);
                    const startsAt = new Date(certificate.valid_from);
                    const now = new Date();

                    const daysRemaining = Math.floor(
                        (expiresAt.getTime() - now.getTime()) /
                        (1000 * 60 * 60 * 24)
                    );

                    const dateValid =
                        now >= startsAt &&
                        now < expiresAt;

                    const valid = socket.authorized && dateValid;

                    let error = null;

                    if (!dateValid && now >= expiresAt) {
                        error = 'SSL certificate has expired';
                    } else if (!dateValid && now < startsAt) {
                        error = 'SSL certificate is not valid yet';
                    } else if (!socket.authorized) {
                        error = socket.authorizationError ||
                            'SSL certificate verification failed';
                    }

                    finish({
                        valid,
                        expiresAt,
                        daysRemaining,
                        error
                    });
                } catch (error) {
                    finish({
                        valid: false,
                        error: error.message
                    });
                }
            });

            socket.once('error', (error) => {
                finish({
                    valid: false,
                    error: error.message,
                    code: error.code
                });
            });

            socket.once('timeout', () => {
                finish({
                    valid: false,
                    error: 'SSL connection timed out',
                    code: 'ETIMEDOUT'
                });
            });

        } catch (error) {
            finish({
                valid: false,
                error: error.message
            });
        }
    });
};

// Calculate uptime from the latest 100 checks
const calculateUptime = async (websiteId) => {
    const checks = await Check.find({
        website: websiteId
    })
        .sort({ checkedAt: -1 })
        .limit(UPTIME_CHECK_LIMIT)
        .select('status');

    if (checks.length === 0) {
        return 100;
    }

    const successfulChecks = checks.filter(
        check => check.status === 'UP' || check.status === 'SLOW'
    ).length;

    return Number(
        ((successfulChecks / checks.length) * 100).toFixed(2)
    );
};

// Create, maintain, or resolve an incident
const updateIncident = async (websiteId, status, errorMessage) => {
    const activeIncident = await Incident.findOne({
        website: websiteId,
        status: 'ONGOING'
    }).sort({ startedAt: -1 });

    if (status === 'DOWN') {
        if (!activeIncident) {
            await Incident.create({
                website: websiteId,
                startedAt: new Date(),
                status: 'ONGOING',
                cause: errorMessage
            });
        } else if (errorMessage) {
            activeIncident.cause = errorMessage;
            await activeIncident.save();
        }
    } else if (activeIncident) {
        const recoveredAt = new Date();

        activeIncident.recoveredAt = recoveredAt;
        activeIncident.duration =
            recoveredAt.getTime() -
            activeIncident.startedAt.getTime();

        activeIncident.status = 'RESOLVED';

        await activeIncident.save();
    }
};

// Check one website
export const checkWebsite = async (website) => {
    const startTime = Date.now();

    let status = 'DOWN';
    let responseTime = 0;
    let statusCode = null;
    let errorMessage = null;
    let errorType = null;

    let sslValid = null;
    let sslExpiresAt = null;
    let sslDaysRemaining = null;

    try {
        // First inspect SSL if the URL uses HTTPS
        if (website.url.startsWith('https://')) {
            const sslInfo = await checkSSLCertificate(website.url);

            if (sslInfo) {
                sslValid = sslInfo.valid;
                sslExpiresAt = sslInfo.expiresAt || null;
                sslDaysRemaining = sslInfo.daysRemaining ?? null;

                if (!sslInfo.valid) {
                    status = 'DOWN';
                    errorMessage = sslInfo.error ||
                        'SSL certificate validation failed';
                    errorType = 'SSL';
                }
            }
        }

        // Only send the HTTP request if SSL is valid
        // or the website does not use HTTPS
        if (status !== 'DOWN' || errorType !== 'SSL') {
            const response = await axios.get(website.url, {
                timeout: TIMEOUT,
                maxRedirects: 5,
                validateStatus: () => true
            });

            responseTime = Date.now() - startTime;
            statusCode = response.status;

            status = determineStatus(responseTime, statusCode);

            // Treat server errors as DOWN
            if (statusCode >= 500) {
                errorType = 'HTTP';
                errorMessage = `Server returned HTTP ${statusCode}`;
            }
        }

    } catch (error) {
        responseTime = Date.now() - startTime;

        errorMessage = error.code || error.message;
        errorType = classifyError(error);
        status = 'DOWN';

        if (errorType === 'SSL') {
            sslValid = false;
        }
    }

    // Save the monitoring result
    await Check.create({
        website: website._id,
        status,
        responseTime,
        statusCode,
        error: errorMessage,
        errorType,
        sslValid,
        sslExpiresAt,
        sslDaysRemaining,
        checkedAt: new Date()
    });

    // Update incident history
    await updateIncident(
        website._id,
        status,
        errorMessage
    );

    // Calculate uptime
    const uptime = await calculateUptime(website._id);

    // Update current website information
    await Website.findByIdAndUpdate(website._id, {
        status,
        responseTime,
        uptime,
        lastChecked: new Date()
    });

    return {
        status,
        responseTime,
        statusCode,
        error: errorMessage,
        errorType,
        sslValid,
        sslExpiresAt,
        sslDaysRemaining,
        uptime
    };
};

// Prevent overlapping monitoring cycles
let isMonitoring = false;

// Check all monitored websites
export const checkAllWebsites = async () => {
    if (isMonitoring) {
        console.log('A monitoring cycle is already running. Skipping.');
        return;
    }

    isMonitoring = true;

    try {
        const websites = await Website.find();

        for (const website of websites) {
            try {
                const result = await checkWebsite(website);

                console.log(
                    `Checked: ${website.url} | Status: ${result.status}`
                );
            } catch (error) {
                console.error(
                    `Monitoring failed for ${website.url}:`,
                    error.message
                );
            }
        }

    } catch (error) {
        console.error('Monitoring cycle failed:', error.message);
    } finally {
        isMonitoring = false;
    }
};

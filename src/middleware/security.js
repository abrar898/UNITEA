/**
 * Security Middleware
 * 
 * Two-Layer Security System:
 * Layer 1: Rate Limiting (prevent brute force/DDoS)
 * Layer 2: Authentication/Authorization (verify identity)
 */

const crypto = require('crypto');

// ============================================
// LAYER 1: RATE LIMITING
// ============================================

// In-memory store for rate limiting
const rateLimitStore = new Map();
const ipBlocklist = new Set();

/**
 * Clean up old rate limit entries every 5 minutes
 */
setInterval(() => {
    const now = Date.now();
    for (const [key, data] of rateLimitStore.entries()) {
        if (now - data.firstRequest > 60000) { // 1 minute window
            rateLimitStore.delete(key);
        }
    }
}, 300000);

/**
 * Rate limiting middleware
 * 
 * @param {Object} options - Rate limit configuration
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.maxRequests - Max requests per window
 * @param {string} options.message - Error message
 */
function rateLimit(options = {}) {
    const {
        windowMs = 60000, // 1 minute
        maxRequests = 60,  // 60 requests per minute
        message = 'Too many requests, please try again later.',
        blockDuration = 300000 // 5 minutes block
    } = options;

    return (req, res, next) => {
        const identifier = req.ip || req.connection.remoteAddress;

        // Check if IP is blocked
        if (ipBlocklist.has(identifier)) {
            return res.status(429).json({
                success: false,
                error: 'Your IP has been temporarily blocked due to suspicious activity',
                retryAfter: blockDuration / 1000
            });
        }

        // Get or create rate limit data
        if (!rateLimitStore.has(identifier)) {
            rateLimitStore.set(identifier, {
                count: 1,
                firstRequest: Date.now()
            });
            return next();
        }

        const data = rateLimitStore.get(identifier);
        const now = Date.now();

        // Reset if window expired
        if (now - data.firstRequest > windowMs) {
            data.count = 1;
            data.firstRequest = now;
            return next();
        }

        // Increment counter
        data.count++;

        // Check if limit exceeded
        if (data.count > maxRequests) {
            // Block IP for repeated violations
            if (data.count > maxRequests * 2) {
                ipBlocklist.add(identifier);
                setTimeout(() => ipBlocklist.delete(identifier), blockDuration);
            }

            return res.status(429).json({
                success: false,
                error: message,
                retryAfter: Math.ceil((windowMs - (now - data.firstRequest)) / 1000)
            });
        }

        next();
    };
}

// ============================================
// LAYER 2: AUTHENTICATION
// ============================================

/**
 * Admin secret key (should be in environment variables)
 * This is a simple admin authentication
 */
const ADMIN_SECRET = process.env.ADMIN_SECRET || generateAdminSecret();

function generateAdminSecret() {
    const secret = crypto.randomBytes(32).toString('hex');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║  ADMIN SECRET GENERATED (Save this!)                   ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log(`║  ${secret}  ║`);
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log('║  Set in .env as: ADMIN_SECRET=<secret>                 ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    return secret;
}

/**
 * Require admin authentication
 * Checks for X-Admin-Secret header
 */
function requireAdmin(req, res, next) {
    const providedSecret = req.headers['x-admin-secret'];

    if (!providedSecret) {
        return res.status(401).json({
            success: false,
            error: 'Admin authentication required',
            hint: 'Provide X-Admin-Secret header'
        });
    }

    if (providedSecret !== ADMIN_SECRET) {
        // Log failed attempt
        console.warn(`[SECURITY] Failed admin auth attempt from ${req.ip}`);

        return res.status(403).json({
            success: false,
            error: 'Invalid admin credentials'
        });
    }

    next();
}

/**
 * Require user authentication (token-based)
 * Checks for X-Token-ID and X-Signature headers
 */
function requireAuth(req, res, next) {
    const tokenId = req.headers['x-token-id'];
    const signature = req.headers['x-signature'];

    if (!tokenId || !signature) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required',
            hint: 'Provide X-Token-ID and X-Signature headers'
        });
    }

    // Verify signature
    const blindSignature = require('./blindSignature');
    const isValid = blindSignature.verifyTokenSignature(tokenId, signature);

    if (!isValid) {
        console.warn(`[SECURITY] Failed auth attempt with token ${tokenId.substring(0, 8)}...`);

        return res.status(401).json({
            success: false,
            error: 'Invalid token or signature'
        });
    }

    // Check if user exists
    const User = require('../models/User');
    const user = User.getUserByToken(tokenId);

    if (!user) {
        return res.status(401).json({
            success: false,
            error: 'Token not registered'
        });
    }

    // Attach user to request
    req.user = user;
    req.tokenId = tokenId;

    next();
}

/**
 * Optional authentication
 * Attaches user if authenticated, but doesn't require it
 */
function optionalAuth(req, res, next) {
    const tokenId = req.headers['x-token-id'];
    const signature = req.headers['x-signature'];

    if (!tokenId || !signature) {
        return next();
    }

    const blindSignature = require('./blindSignature');
    const isValid = blindSignature.verifyTokenSignature(tokenId, signature);

    if (isValid) {
        const User = require('../models/User');
        const user = User.getUserByToken(tokenId);

        if (user) {
            req.user = user;
            req.tokenId = tokenId;
        }
    }

    next();
}

// ============================================
// LAYER 3: REQUEST VALIDATION
// ============================================

/**
 * Validate request body against schema
 */
function validateBody(schema) {
    return (req, res, next) => {
        const errors = [];

        for (const [field, rules] of Object.entries(schema)) {
            const value = req.body[field];

            // Required check
            if (rules.required && (value === undefined || value === null || value === '')) {
                errors.push(`${field} is required`);
                continue;
            }

            // Skip validation if not required and not provided
            if (!rules.required && !value) continue;

            // Type check
            if (rules.type && typeof value !== rules.type) {
                errors.push(`${field} must be of type ${rules.type}`);
            }

            // Min length check
            if (rules.minLength && value.length < rules.minLength) {
                errors.push(`${field} must be at least ${rules.minLength} characters`);
            }

            // Max length check
            if (rules.maxLength && value.length > rules.maxLength) {
                errors.push(`${field} must be at most ${rules.maxLength} characters`);
            }

            // Enum check
            if (rules.enum && !rules.enum.includes(value)) {
                errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
            }

            // Custom validator
            if (rules.validate && !rules.validate(value)) {
                errors.push(rules.message || `${field} is invalid`);
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                errors
            });
        }

        next();
    };
}

// ============================================
// SECURITY HEADERS
// ============================================

/**
 * Add security headers to all responses
 */
function securityHeaders(req, res, next) {
    // Prevent clickjacking
    res.setHeader('X-Frame-Options', 'DENY');

    // Prevent MIME type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // XSS Protection
    res.setHeader('X-XSS-Protection', '1; mode=block');

    // Content Security Policy
    res.setHeader('Content-Security-Policy', "default-src 'self'");

    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    next();
}

// ============================================
// IP WHITELIST (for production)
// ============================================

/**
 * Allow only whitelisted IPs for admin routes
 * COMMENTED OUT BY DEFAULT - Enable for production
 */
function ipWhitelist(allowedIPs = []) {
    return (req, res, next) => {
        // Skip if no whitelist configured
        if (allowedIPs.length === 0) {
            return next();
        }

        const clientIP = req.ip || req.connection.remoteAddress;

        if (!allowedIPs.includes(clientIP)) {
            console.warn(`[SECURITY] Blocked admin access from ${clientIP}`);

            return res.status(403).json({
                success: false,
                error: 'Access denied from this IP address'
            });
        }

        next();
    };
}

module.exports = {
    // Rate limiting
    rateLimit,

    // Authentication
    requireAuth,
    requireAdmin,
    optionalAuth,

    // Validation
    validateBody,

    // Security headers
    securityHeaders,

    // IP control
    ipWhitelist,

    // Admin secret (for display)
    getAdminSecret: () => ADMIN_SECRET
};

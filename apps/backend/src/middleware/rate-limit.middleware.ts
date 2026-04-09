import rateLimit from 'express-rate-limit';

// Note: In an actual production setup with multiple PM2 instances, this should utilize 'rate-limit-redis'.
// Due to pure scaffolding context here, using memory store, but logically structured per request tier.

export const publicRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 100, // Limit each IP to 100 requests per `window` (here, per minute).
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests from this IP, please try again after a minute' },
});

export const authenticatedRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, slow down.' },
  keyGenerator: (req, res) => {
    // If user is authenticated, limit by JWT user id rather than IP
    return (req as any).user?.id || req.ip;
  }
});

export const governmentRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 1000, // Higher limits for gov dashboard dashboard aggregation APIs
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

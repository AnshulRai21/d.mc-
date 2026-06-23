// In-memory Rate Limiting Middleware
const rateLimits = {}; // format: { 'IP_or_USERID_ROUTE': { count, resetTime } }

/**
 * Creates a rate limiting middleware
 * @param {number} maxRequests Number of permitted requests
 * @param {number} windowMs Time window in milliseconds (e.g., 60000 for 1 minute)
 */
const rateLimiter = (maxRequests = 10, windowMs = 60000) => {
  return (req, res, next) => {
    // Determine unique identifier for rate limiting: User ID or IP address
    const identityKey = req.user ? req.user._id : req.ip;
    const routeKey = req.originalUrl || req.url;
    const limitKey = `${identityKey}_${routeKey}`;

    const now = Date.now();
    const rateData = rateLimits[limitKey];

    if (!rateData || now > rateData.resetTime) {
      // Initialize or reset limit
      rateLimits[limitKey] = {
        count: 1,
        resetTime: now + windowMs
      };
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', maxRequests - 1);
      res.setHeader('X-RateLimit-Reset', new Date(now + windowMs).toISOString());
      return next();
    }

    if (rateData.count >= maxRequests) {
      const waitSec = Math.ceil((rateData.resetTime - now) / 1000);
      res.setHeader('Retry-After', waitSec);
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', 0);
      res.setHeader('X-RateLimit-Reset', new Date(rateData.resetTime).toISOString());
      
      console.warn(`[RateLimiter] Blocked unauthorized or malicious high-frequency access from: ${identityKey} at path: ${routeKey}`);
      return res.status(429).json({
        success: false,
        message: `Too many checkout or payment actions. Please wait ${waitSec} seconds before retrying.`
      });
    }

    rateData.count++;
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - rateData.count));
    res.setHeader('X-RateLimit-Reset', new Date(rateData.resetTime).toISOString());
    next();
  };
};

module.exports = {
  orderPaymentLimiter: rateLimiter(10, 60000), // Max 10 order tasks per minute
  walletTopupLimiter: rateLimiter(5, 60000),    // Max 5 wallet top-ups per minute
  ticketLimiter: rateLimiter(5, 60000)          // Max 5 ticket requests per minute
};

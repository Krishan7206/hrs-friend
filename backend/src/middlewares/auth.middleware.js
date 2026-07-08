const { verifyAccessToken } = require('../utils/jwt.util');
const { User } = require('../models/User');
const { errorResponse } = require('../utils/apiResponse.util');
const logger = require('../config/logger');

const authenticate = async (req, res, next) => {
  try {
    let token;

    // Extract from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Or from cookie
    else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return errorResponse(res, { statusCode: 401, message: 'Authentication required. Please log in.' });
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Fetch fresh user data
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return errorResponse(res, { statusCode: 401, message: 'User no longer exists.' });
    }

    if (!user.isActive) {
      return errorResponse(res, { statusCode: 401, message: 'Your account has been deactivated.' });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn('JWT verification failed:', error.message);

    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, { statusCode: 401, message: 'Session expired. Please log in again.' });
    }
    if (error.name === 'JsonWebTokenError') {
      return errorResponse(res, { statusCode: 401, message: 'Invalid token. Please log in again.' });
    }
    return errorResponse(res, { statusCode: 401, message: 'Authentication failed.' });
  }
};

module.exports = { authenticate };

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');

            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            next(new ApiError(401, 'Not authorized, token failed'));
        }
    }

    if (!token) {
        next(new ApiError(401, 'Not authorized, no token'));
    }
});

module.exports = { protect };

const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const generateToken = require('../utils/generateToken');

exports.signup = asyncHandler(async (req, res, next) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return next(new ApiError(400, 'Please provide name, email and password'));
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
        return next(new ApiError(400, 'User already exists'));
    }

    const user = await User.create({
        name,
        email,
        password,
        role: role || 'member'
    });

    const token = generateToken(user._id);
    user.password = undefined;

    res.status(201).json(new ApiResponse(201, { user, token }, 'User registered successfully'));
});

exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new ApiError(400, 'Please provide email and password'));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
        return next(new ApiError(401, 'Invalid credentials'));
    }

    const token = generateToken(user._id);
    user.password = undefined;

    res.status(200).json(new ApiResponse(200, { user, token }, 'Login successful'));
});

exports.getMe = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'User details retrieved'));
});

const express = require('express');
const User = require('../models/User');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/search', asyncHandler(async (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(200).json(new ApiResponse(200, [], 'No query'));

    const users = await User.find({ 
        email: { $regex: email, $options: 'i' },
        role: 'member'
    }).select('name email _id');
    
    res.status(200).json(new ApiResponse(200, users, 'Users retrieved'));
}));

module.exports = router;

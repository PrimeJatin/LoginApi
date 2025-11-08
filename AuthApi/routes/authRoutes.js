const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = require('../middleware/auth'); 
const router = express.Router();

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.TOKEN_EXPIRY, 
    });
};

router.post('/signup', async (req, res) => {
    const { email, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    try {
        const user = await User.create({ email, password });

        if (user) {
            res.status(201).json({
                message: 'User registered successfully',
                _id: user._id,
                email: user.email,
            });
        }
    } catch (error) {
         res.status(500).json({ message: 'Server error during registration' });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            email: user.email,
            token: generateToken(user._id), 
            expiresIn: process.env.TOKEN_EXPIRY, 
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
});

router.get('/profile', protect, async (req, res) => {
    const user = await User.findById(req.userId).select('-password'); 

    if (user) {
        res.json({
            message: 'Access Granted: Your Protected Data',
            userData: user,
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

module.exports = router;
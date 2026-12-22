
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Verify logged-in user
const verifyUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authorization token is required'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decoded.userId || decoded.id || decoded._id;

    if (!req.userId) {
      return res.status(401).json({
        message: 'Invalid authentication token'
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    });
  }
};

// GET logged-in user's profile
router.get('/me', verifyUser, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to fetch profile',
      error: error.message
    });
  }
});

// UPDATE logged-in user's profile
router.put('/me', verifyUser, async (req, res) => {
  try {
    const name =
      typeof req.body.name === 'string'
        ? req.body.name.trim()
        : '';

    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({
        message: 'Name must be between 2 and 60 characters'
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    user.name = name;
    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');

    res.status(200).json({
      message: 'Profile updated successfully!',
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({
      message: 'Unable to update profile',
      error: error.message
    });
  }
});

module.exports = router;

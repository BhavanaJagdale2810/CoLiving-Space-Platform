
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');

const router = express.Router();

// Verify logged-in user
const verifyUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Please login first'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: 'User not found'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    });
  }
};

// Tenant role check
const verifyTenant = (req, res, next) => {
  if (req.user.role !== 'tenant') {
    return res.status(403).json({
      message: 'Only tenants can perform this action'
    });
  }

  next();
};

// Owner role check
const verifyOwner = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({
      message: 'Only owners can manage booking requests'
    });
  }

  next();
};

// Tenant sends booking request
router.post('/', verifyUser, verifyTenant, async (req, res) => {
  try {
    const { propertyId, message } = req.body;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({
        message: 'Invalid property ID'
      });
    }

    if (message && typeof message !== 'string') {
      return res.status(400).json({
        message: 'Invalid booking message'
      });
    }

    if (message && message.length > 500) {
      return res.status(400).json({
        message: 'Message cannot exceed 500 characters'
      });
    }

    const property = await Property.findOne({
      _id: propertyId,
      isAvailable: true,
      availableBeds: { $gte: 1 }
    });

    if (!property) {
      return res.status(404).json({
        message: 'Property is not available'
      });
    }

    if (property.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'You cannot book your own property'
      });
    }

    const existingBooking = await Booking.findOne({
      property: property._id,
      tenant: req.user._id,
      status: { $in: ['Pending', 'Accepted'] }
    });

    if (existingBooking) {
      return res.status(409).json({
        message: 'You already have an active request for this property'
      });
    }

    const booking = await Booking.create({
      property: property._id,
      tenant: req.user._id,
      owner: property.owner,
      message: message || ''
    });

    return res.status(201).json({
      message: 'Booking request sent successfully',
      booking
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to send booking request',
      error: error.message
    });
  }
});

// Tenant views own bookings
router.get('/my-bookings', verifyUser, verifyTenant, async (req, res) => {
  try {
    const bookings = await Booking.find({
      tenant: req.user._id
    })
      .populate('property')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch bookings'
    });
  }
});

// Owner views booking requests
router.get('/owner-requests', verifyUser, verifyOwner, async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.user._id
    })
      .populate('property')
      .populate('tenant', 'name email')
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch booking requests'
    });
  }
});

// Owner accepts or rejects a booking
router.patch('/:id/status', verifyUser, verifyOwner, async (req, res) => {
  const { status } = req.body;

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: 'Invalid booking ID'
    });
  }

  if (!['Accepted', 'Rejected'].includes(status)) {
    return res.status(400).json({
      message: 'Status must be Accepted or Rejected'
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedBooking = null;
    let failureMessage = null;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: req.params.id,
        owner: req.user._id
      }).session(session);

      if (!booking) {
        failureMessage = 'Booking request not found';
        return;
      }

      if (booking.status !== 'Pending') {
        failureMessage = 'This request has already been processed';
        return;
      }

      if (status === 'Accepted') {
        const property = await Property.findOne({
          _id: booking.property,
          owner: req.user._id,
          isAvailable: true,
          availableBeds: { $gte: 1 }
        }).session(session);

        if (!property) {
          failureMessage = 'No beds are currently available';
          return;
        }

        property.availableBeds -= 1;

        if (property.availableBeds === 0) {
          property.isAvailable = false;
        }

        await property.save({ session });
      }

      booking.status = status;
      await booking.save({ session });

      updatedBooking = booking;
    });

    if (failureMessage) {
      return res.status(400).json({
        message: failureMessage
      });
    }

    return res.json({
      message: `Booking request ${status.toLowerCase()} successfully`,
      booking: updatedBooking
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to update booking status',
      error: error.message
    });
  } finally {
    await session.endSession();
  }
});

// Tenant cancels a Pending booking
router.patch('/:id/cancel', verifyUser, verifyTenant, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid booking ID'
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        tenant: req.user._id,
        status: 'Pending'
      },
      {
        $set: { status: 'Cancelled' }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!booking) {
      return res.status(400).json({
        message: 'Booking not found or cannot be cancelled'
      });
    }

    return res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
});

module.exports = router;

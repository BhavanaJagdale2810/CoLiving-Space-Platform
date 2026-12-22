const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const Property = require('../models/Property');
const Booking = require('../models/Booking');
const User = require('../models/User');

const router = express.Router();

// ================= AUTHENTICATION =================

const verifyOwner = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Please login first' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user || user.role !== 'owner') {
      return res.status(403).json({
        message: 'Only property owners can perform this action'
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

// ================= VALIDATE PROPERTY DATA =================

const validateProperty = (data) => {
  const {
    propertyName,
    propertyType,
    location,
    monthlyRent,
    availableBeds,
    description,
    contactNumber
  } = data;

  const validTypes = ['Single Room', 'Shared Room', 'Flat'];

  if (
    !propertyName?.trim() ||
    !propertyType ||
    !location?.trim() ||
    monthlyRent === undefined ||
    availableBeds === undefined ||
    !description?.trim() ||
    !contactNumber?.trim()
  ) {
    return 'Please fill all required fields';
  }

  if (!validTypes.includes(propertyType)) {
    return 'Invalid property type';
  }

  if (!Number.isFinite(Number(monthlyRent)) || Number(monthlyRent) < 1) {
    return 'Monthly rent must be greater than zero';
  }

  if (
    !Number.isInteger(Number(availableBeds)) ||
    Number(availableBeds) < 1
  ) {
    return 'Available beds must be at least 1';
  }

  return null;
};

// ================= ADD PROPERTY =================

router.post('/', verifyOwner, async (req, res) => {
  try {
    const validationError = validateProperty(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const property = await Property.create({
      owner: req.user._id,
      propertyName: req.body.propertyName.trim(),
      propertyType: req.body.propertyType,
      location: req.body.location.trim(),
      monthlyRent: Number(req.body.monthlyRent),
      availableBeds: Number(req.body.availableBeds),
      description: req.body.description.trim(),
      contactNumber: req.body.contactNumber.trim(),
      image: req.body.image || '',
      isAvailable: Number(req.body.availableBeds) > 0
    });

    return res.status(201).json({
      message: 'Property added successfully',
      property
    });
  } catch (error) {
    console.error('Add property error:', error);

    return res.status(500).json({
      message: 'Failed to add property'
    });
  }
});

// ================= OWNER PROPERTIES =================

router.get('/my-properties', verifyOwner, async (req, res) => {
  try {
    const properties = await Property.find({
      owner: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({ properties });
  } catch (error) {
    console.error('Fetch owner properties error:', error);

    return res.status(500).json({
      message: 'Failed to fetch your properties'
    });
  }
});

// ================= ALL AVAILABLE PROPERTIES =================

router.get('/', async (req, res) => {
  try {
    const properties = await Property.find({
      isAvailable: true,
      availableBeds: { $gt: 0 }
    })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ properties });
  } catch (error) {
    console.error('Fetch properties error:', error);

    return res.status(500).json({
      message: 'Failed to fetch properties'
    });
  }
});

// ================= EDIT PROPERTY =================

router.put('/:id', verifyOwner, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid property ID'
      });
    }

    const validationError = validateProperty(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const property = await Property.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!property) {
      return res.status(404).json({
        message: 'Property not found'
      });
    }

    // Update only the submitted editable fields.
    property.propertyName = req.body.propertyName.trim();
    property.propertyType = req.body.propertyType;
    property.location = req.body.location.trim();
    property.monthlyRent = Number(req.body.monthlyRent);
    property.availableBeds = Number(req.body.availableBeds);
    property.description = req.body.description.trim();
    property.contactNumber = req.body.contactNumber.trim();

    if (req.body.image !== undefined) {
      property.image = req.body.image || '';
    }

    property.isAvailable = property.availableBeds > 0;

    await property.save();

    return res.status(200).json({
      message: 'Property updated successfully',
      property
    });
  } catch (error) {
    console.error('Update property error:', error);

    return res.status(500).json({
      message: 'Failed to update property'
    });
  }
});

// ================= DELETE PROPERTY =================

router.delete('/:id', verifyOwner, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid property ID'
      });
    }

    const property = await Property.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!property) {
      return res.status(404).json({
        message: 'Property not found'
      });
    }

    // Protect properties with active booking requests.
    const activeBooking = await Booking.findOne({
      property: id,
      status: { $in: ['Pending', 'Accepted'] }
    });

    if (activeBooking) {
      return res.status(400).json({
        message: 'This property has an active booking. You cannot delete it.'
      });
    }

    await Property.findOneAndDelete({
      _id: id,
      owner: req.user._id
    });

    return res.status(200).json({
      message: 'Property deleted successfully'
    });
  } catch (error) {
    console.error('Delete property error:', error);

    return res.status(500).json({
      message: 'Failed to delete property'
    });
  }
});

module.exports = router;
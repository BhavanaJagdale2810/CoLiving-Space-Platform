
const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    propertyName: {
      type: String,
      required: true,
      trim: true
    },

    propertyType: {
      type: String,
      enum: ['Single Room', 'Shared Room', 'Flat'],
      required: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    monthlyRent: {
      type: Number,
      required: true,
      min: 1
    },

    availableBeds: {
      type: Number,
      required: true,
      min: 1
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    contactNumber: {
      type: String,
      required: true,
      trim: true
    },

    image: {
      type: String,
      default: ''
    },

    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Property', propertySchema);

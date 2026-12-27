
const mongoose = require("mongoose");

const bookAcquisitionRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    authors: [{
      type: String,
      trim: true
    }],

    isbn: {
      type: String,
      trim: true,
      default: ""
    },

    publisher: {
      type: String,
      default: ""
    },

    publishedYear: {
      type: Number,
      default: null
    },

    openLibraryWorkId: {
      type: String,
      default: ""
    },

    coverId: {
      type: Number,
      default: null
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    },

    remarks: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "BookAcquisitionRequest",
  bookAcquisitionRequestSchema
);

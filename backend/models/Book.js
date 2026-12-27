
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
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
      trim: true
    },

    openLibraryWorkId: {
      type: String,
      trim: true
    },

    openLibraryEditionId: {
      type: String,
      trim: true
    },

    coverId: {
      type: Number
    },

    publisher: {
      type: String,
      trim: true
    },

    publishedYear: {
      type: Number
    },

    category: {
      type: String,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    language: {
      type: String,
      default: "English"
    },

    pages: {
      type: Number
    },

    accessionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    shelf: {
      type: String,
      trim: true
    },

    rack: {
      type: String,
      trim: true
    },

    replacementPrice: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: [
        "available",
        "issued",
        "reserved",
        "lost",
        "damaged",
        "ordered"
      ],
      default: "available"
    },

    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Book", bookSchema);

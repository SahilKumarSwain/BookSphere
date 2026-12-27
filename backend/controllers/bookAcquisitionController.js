
const BookAcquisitionRequest = require("../models/BookAcquisitionRequest");
const Student = require("../models/Student");

// Student submits a request to add a book to the college library
const createAcquisitionRequest = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Active student profile not found."
      });
    }

    const {
      title,
      authors,
      isbn,
      publisher,
      publishedYear,
      openLibraryWorkId,
      coverId
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Book title is required."
      });
    }

    // Prevent duplicate pending requests for the same book
    const duplicateConditions = [];

    if (openLibraryWorkId) {
      duplicateConditions.push({ openLibraryWorkId });
    }

    if (isbn && isbn.trim()) {
      duplicateConditions.push({ isbn: isbn.trim() });
    }

    if (duplicateConditions.length === 0) {
      duplicateConditions.push({
        title: { $regex: `^${title.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
      });
    }

    const existingRequest = await BookAcquisitionRequest.findOne({
      student: student._id,
      status: "pending",
      $or: duplicateConditions
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "You have already requested this book."
      });
    }

    const request = await BookAcquisitionRequest.create({
      student: student._id,
      title: title.trim(),
      authors: Array.isArray(authors) ? authors : [],
      isbn: isbn || "",
      publisher: publisher || "",
      publishedYear: publishedYear || null,
      openLibraryWorkId: openLibraryWorkId || "",
      coverId: coverId || null
    });

    res.status(201).json({
      success: true,
      message: "Book addition request submitted successfully.",
      request
    });
  } catch (error) {
    console.error("Create acquisition request error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to submit book addition request."
    });
  }
};

// Student views their own book addition requests
const getMyAcquisitionRequests = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Active student profile not found."
      });
    }

    const requests = await BookAcquisitionRequest.find({
      student: student._id
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error("Get my acquisition requests error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch your book addition requests."
    });
  }
};

// Admin and librarian view all book addition requests
const getAllAcquisitionRequests = async (req, res) => {
  try {
    const requests = await BookAcquisitionRequest.find()
      .populate({
        path: "student",
        select: "studentId department course year",
        populate: {
          path: "user",
          select: "name email"
        }
      })
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    console.error("Get all acquisition requests error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch book addition requests."
    });
  }
};

// Admin or librarian approves/rejects a book addition request
const reviewAcquisitionRequest = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected."
      });
    }

    const request = await BookAcquisitionRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Book addition request not found."
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been reviewed."
      });
    }

    request.status = status;
    request.remarks = remarks || "";
    request.reviewedBy = req.user.id;
    request.reviewedAt = new Date();

    await request.save();

    res.json({
      success: true,
      message: `Book addition request ${status} successfully.`,
      request
    });
  } catch (error) {
    console.error("Review acquisition request error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to review book addition request."
    });
  }
};

module.exports = {
  createAcquisitionRequest,
  getMyAcquisitionRequests,
  getAllAcquisitionRequests,
  reviewAcquisitionRequest
};

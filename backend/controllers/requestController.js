
const Request = require("../models/Request");
const Student = require("../models/Student");
const Book = require("../models/Book");
const { sendEmail } = require("../utils/emailService");

// Student: Create a book request
const createRequest = async (req, res) => {
  try {
    const { bookId } = req.body;

    if (!bookId) {
      return res.status(400).json({
        message: "Book ID is required."
      });
    }

    const student = await Student.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found."
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found."
      });
    }

    if (book.status !== "available") {
      return res.status(400).json({
        message: "This book is currently unavailable."
      });
    }

    const existingRequest = await Request.findOne({
      student: student._id,
      book: bookId,
      status: "pending"
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "You already have a pending request for this book."
      });
    }

    const request = await Request.create({
      student: student._id,
      book: bookId
    });

    return res.status(201).json({
      message: "Book request submitted successfully.",
      request
    });

  } catch (error) {
    console.error("Create request error:", error);

    return res.status(500).json({
      message: "Server error while creating book request."
    });
  }
};

// Student: View own requests
const getMyRequests = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!student) {
      return res.status(404).json({
        message: "Student profile not found."
      });
    }

    const requests = await Request.find({
      student: student._id
    })
      .populate("book", "title authors isbn coverId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Get student requests error:", error);

    return res.status(500).json({
      message: "Unable to load your book requests."
    });
  }
};

// Admin/Librarian: View all requests
const getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("student")
      .populate("book", "title authors isbn")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    console.error("Get all requests error:", error);

    return res.status(500).json({
      message: "Unable to load book requests."
    });
  }
};

// Admin/Librarian: Approve or reject a request
const reviewRequest = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected."
      });
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found."
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        message: "Only pending requests can be reviewed."
      });
    }

    if (status === "approved") {
      const updatedBook = await Book.findOneAndUpdate(
        {
          _id: request.book,
          status: "available"
        },
        {
          status: "reserved"
        },
        {
          new: true
        }
      );

      if (!updatedBook) {
        return res.status(400).json({
          message: "This book is no longer available."
        });
      }
    }

    request.status = status;
    request.remarks = remarks || "";
    request.reviewedBy = req.user.id;
    request.reviewedAt = new Date();

    await request.save();

    // Send email notification to the student
    try {
      const notificationRequest = await Request.findById(request._id)
        .populate({
          path: "student",
          populate: {
            path: "user",
            select: "name email"
          }
        })
        .populate("book", "title");

      const studentUser = notificationRequest?.student?.user;
      const bookTitle = notificationRequest?.book?.title || "Requested Book";

      if (studentUser?.email) {
        const studentName = studentUser.name || "Student";
        const decision = status === "approved" ? "Approved" : "Rejected";

        await sendEmail({
          to: studentUser.email,
          subject: `BookSphere - Your Book Request ${decision}`,
          text: `
Hello ${studentName},

Your request for "${bookTitle}" has been ${status}.

Remarks: ${remarks || "No additional remarks."}

${status === "approved"
  ? "You can collect your reserved book from the library."
  : "You may contact the library for more information."}

Thank you,
BookSphere Library
          `,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2 style="color: #2563eb;">BookSphere Library</h2>
              <p>Hello ${studentName},</p>
              <p>
                Your request for
                <strong>${bookTitle}</strong>
                has been <strong>${status}</strong>.
              </p>
              <p>
                <strong>Remarks:</strong>
                ${remarks || "No additional remarks."}
              </p>
              <p>
                ${status === "approved"
                  ? "You can collect your reserved book from the library."
                  : "You may contact the library for more information."}
              </p>
              <p>Thank you,<br />BookSphere Library</p>
            </div>
          `
        });
      } else {
        console.warn("Student email not found. Notification skipped.");
      }

    } catch (emailError) {
      console.error(
        "Request notification email failed:",
        emailError.message
      );
    }

    return res.status(200).json({
      message: `Request ${status} successfully.`,
      request
    });

  } catch (error) {
    console.error("Review request error:", error);

    return res.status(500).json({
      message: "Unable to review book request."
    });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  reviewRequest
};

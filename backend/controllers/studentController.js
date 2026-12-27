
const Student = require("../models/Student");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

// Add a student - Admin and Librarian
const addStudent = async (req, res) => {
  try {
    const {
      user,
      studentId,
      department,
      course,
      year,
      phone,
      address
    } = req.body;

    if (!user || !studentId) {
      return res.status(400).json({
        success: false,
        message: "User ID and Student ID are required."
      });
    }

    const existingUser = await User.findById(user);

    if (!existingUser || existingUser.role !== "student") {
      return res.status(404).json({
        success: false,
        message: "Student user account not found."
      });
    }

    const existingStudent = await Student.findOne({
      $or: [{ user }, { studentId }]
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Student record or Student ID already exists."
      });
    }

    const student = await Student.create({
      user,
      studentId,
      department,
      course,
      year,
      phone,
      address
    });

    return res.status(201).json({
      success: true,
      message: "Student added successfully.",
      student
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all students - Admin and Librarian
const getStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get one student - Admin and Librarian
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("user", "name email");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    return res.status(200).json({
      success: true,
      student
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get profile of the logged-in student only
const getMyProfile = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user.id
    }).populate("user", "name email");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found. Please contact the librarian."
      });
    }

    return res.status(200).json({
      success: true,
      student
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Upload profile picture - Logged-in student only
const uploadMyProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload."
      });
    }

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

    const imageBase64 = req.file.buffer.toString("base64");
    const imageData = `data:${req.file.mimetype};base64,${imageBase64}`;

    const result = await cloudinary.uploader.upload(imageData, {
      folder: "booksphere/student-profiles",
      resource_type: "image"
    });

    student.profilePicture = result.secure_url;
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Profile picture uploaded successfully.",
      profilePicture: student.profilePicture
    });
  } catch (error) {
    console.error("Profile picture upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to upload profile picture."
    });
  }
};

// Update student - Admin and Librarian
const updateStudent = async (req, res) => {
  try {
    const allowedFields = [
      "studentId",
      "department",
      "course",
      "year",
      "phone",
      "address",
      "isActive"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      student
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  addStudent,
  getStudents,
  getStudentById,
  getMyProfile,
  uploadMyProfilePicture,
  updateStudent
};

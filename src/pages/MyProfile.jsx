
import { useState, useEffect } from "react";
import {
  UserRound, RefreshCw, Mail, GraduationCap,
  IdCard, Phone, MapPin, BookOpen, CalendarDays,
  Camera
} from "lucide-react";
import "./MyProfile.css";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api/students/my-profile";

function MyProfile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load profile.");
      }

      setStudent(data.student);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("profilePicture", file);

      const response = await fetch(
        `${API_URL}/picture`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Photo upload failed.");
      }

      setStudent((previous) => ({
        ...previous,
        profilePicture: data.profilePicture
      }));

      setMessage("Profile picture updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading your profile...</div>;
  }

  if (error && !student) {
    return <div className="profile-loading">{error}</div>;
  }

  if (!student) {
    return <div className="profile-loading">Student profile not found.</div>;
  }

  const name = student.user?.name || "Student";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const personalDetails = [
    { label: "Email Address", value: student.user?.email, icon: Mail },
    { label: "Phone Number", value: student.phone, icon: Phone },
    { label: "Address", value: student.address, icon: MapPin }
  ];

  const academicDetails = [
    { label: "Student ID", value: student.studentId, icon: IdCard },
    { label: "Department", value: student.department, icon: GraduationCap },
    { label: "Course", value: student.course, icon: BookOpen },
    { label: "Academic Year", value: student.year, icon: CalendarDays }
  ];

  const renderDetails = (details) => (
    <div className="profile-details-grid">
      {details.map(({ label, value, icon: Icon }) => (
        <div className="profile-detail-item" key={label}>
          <div className="profile-detail-icon">
            <Icon size={19} />
          </div>
          <div>
            <span>{label}</span>
            <strong>{value || "Not provided"}</strong>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="student-profile-page">
      <div className="profile-page-heading">
        <div>
          <h2>My Profile</h2>
          <p>Manage and view your student information.</p>
        </div>

        <button className="profile-refresh" onClick={fetchProfile}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && <div className="profile-success">{message}</div>}
      {error && <div className="profile-error">{error}</div>}

      <section className="profile-hero">
        <div className="profile-avatar-wrapper">
          <div className="profile-avatar">
            {student.profilePicture ? (
              <img
                src={student.profilePicture}
                alt={`${name}'s profile`}
              />
            ) : (
              initials || <UserRound />
            )}
          </div>

          <label className="profile-camera-button">
            <Camera size={18} />
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploading}
            />
          </label>
        </div>

        <div className="profile-hero-info">
          <span className="profile-role">STUDENT ACCOUNT</span>
          <h1>{name}</h1>
          <p><Mail size={16} /> {student.user?.email}</p>
          <small>
            {uploading
              ? "Uploading photo..."
              : "Click the camera icon to upload or change your photo."}
          </small>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-heading">
          <div className="profile-section-symbol">
            <UserRound size={20} />
          </div>
          <div>
            <h3>Personal Information</h3>
            <p>Your registered contact details</p>
          </div>
        </div>

        {renderDetails(personalDetails)}
      </section>

      <section className="profile-section">
        <div className="profile-section-heading">
          <div className="profile-section-symbol">
            <GraduationCap size={20} />
          </div>
          <div>
            <h3>Academic Information</h3>
            <p>Your college and course details</p>
          </div>
        </div>

        {renderDetails(academicDetails)}
      </section>
    </div>
  );
}

export default MyProfile;

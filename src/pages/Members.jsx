import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api";

function Members() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    email: "",
    password: "",
    studentId: "",
    department: "",
    course: "",
    year: "",
    phone: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);

  // Authentication headers
  const getHeaders = () => ({
    Authorization: "Bearer " + localStorage.getItem("token"),
    "Content-Type": "application/json"
  });

  // Load all students
  const loadStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL + "/students", {
        method: "GET",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load students.");
      }

      setStudents(data.students || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Open Add Member modal
  const openAddModal = () => {
    setEditingStudent(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open Edit Member modal
  const openEditModal = (student) => {
    setEditingStudent(student);

    setForm({
      name: student.user?.name || "",
      email: student.user?.email || "",
      password: "",
      studentId: student.studentId || "",
      department: student.department || "",
      course: student.course || "",
      year: student.year || "",
      phone: student.phone || "",
      address: student.address || ""
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setError("");
  };

  // Submit Add or Edit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      if (editingStudent) {
        // Update existing student
        const response = await fetch(
          API_URL + "/students/" + editingStudent._id,
          {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify({
              studentId: form.studentId,
              department: form.department,
              course: form.course,
              year: form.year ? Number(form.year) : undefined,
              phone: form.phone,
              address: form.address
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to update student."
          );
        }

        setSuccess("Student updated successfully!");

      } else {
        // Validate password
        if (form.password.length < 8) {
          throw new Error(
            "Password must contain at least 8 characters."
          );
        }

        // Step 1: Register student account
        const registerResponse = await fetch(
          API_URL + "/auth/register",
          {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({
              name: form.name,
              email: form.email,
              password: form.password
            })
          }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          throw new Error(
            registerData.message || "Student registration failed."
          );
        }

        if (!registerData.user || !registerData.user.id) {
          throw new Error("Student user ID was not returned.");
        }

        // Step 2: Create student profile
        const studentResponse = await fetch(
          API_URL + "/students",
          {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({
              user: registerData.user.id,
              studentId: form.studentId,
              department: form.department,
              course: form.course,
              year: form.year ? Number(form.year) : undefined,
              phone: form.phone,
              address: form.address
            })
          }
        );

        const studentData = await studentResponse.json();

        if (!studentResponse.ok) {
          throw new Error(
            studentData.message ||
            "Account created, but student profile creation failed."
          );
        }

        setSuccess("Student added successfully!");
      }

      setShowModal(false);
      setForm({ ...emptyForm });

      await loadStudents();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Search students
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      (student.user?.name || "").toLowerCase().includes(searchText) ||
      (student.user?.email || "").toLowerCase().includes(searchText) ||
      (student.studentId || "").toLowerCase().includes(searchText) ||
      (student.department || "").toLowerCase().includes(searchText) ||
      (student.course || "").toLowerCase().includes(searchText)
    );
  });

  // Styles
  const styles = {
    container: {
      padding: "25px",
      color: "#263238"
    },

    top: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "15px",
      marginBottom: "25px"
    },

    button: {
      background: "#2563eb",
      color: "white",
      border: "none",
      padding: "11px 18px",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "600"
    },

    input: {
      width: "100%",
      padding: "11px",
      border: "1px solid #d1d5db",
      borderRadius: "6px",
      boxSizing: "border-box",
      marginTop: "5px",
      marginBottom: "12px"
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      background: "white"
    },

    cell: {
      padding: "13px",
      borderBottom: "1px solid #e5e7eb",
      textAlign: "left",
      fontSize: "14px"
    },

    modal: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.55)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "15px",
      zIndex: 99999
    },

    modalContent: {
      background: "white",
      padding: "25px",
      borderRadius: "12px",
      width: "100%",
      maxWidth: "600px",
      maxHeight: "90vh",
      overflowY: "auto",
      boxSizing: "border-box"
    },

    label: {
      display: "block",
      fontWeight: "600",
      fontSize: "14px",
      marginTop: "8px"
    }
  };

  return (
    <div style={styles.container}>

      {/* Heading */}
      <div style={styles.top}>
        <div>
          <h2 style={{ margin: 0 }}>Manage Members</h2>

          <p style={{ color: "#64748b" }}>
            Add, view, search and update student records.
          </p>
        </div>

        <button
          type="button"
          style={styles.button}
          onClick={openAddModal}
        >
          + Add Member
        </button>
      </div>

      {/* Search */}
      <input
        style={{
          ...styles.input,
          maxWidth: "350px"
        }}
        type="text"
        placeholder="Search by name, email, student ID..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Error and success messages */}
      {error && !showModal && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      {success && (
        <p style={{ color: "green" }}>{success}</p>
      )}

      {/* Students table */}
      {loading ? (
        <p>Loading students...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: "#f1f5f9" }}>
                {[
                  "Name",
                  "Student ID",
                  "Email",
                  "Department",
                  "Course",
                  "Year",
                  "Status",
                  "Action"
                ].map((heading) => (
                  <th key={heading} style={styles.cell}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student._id}>
                    <td style={styles.cell}>
                      {student.user?.name || "N/A"}
                    </td>

                    <td style={styles.cell}>
                      {student.studentId}
                    </td>

                    <td style={styles.cell}>
                      {student.user?.email || "N/A"}
                    </td>

                    <td style={styles.cell}>
                      {student.department || "-"}
                    </td>

                    <td style={styles.cell}>
                      {student.course || "-"}
                    </td>

                    <td style={styles.cell}>
                      {student.year || "-"}
                    </td>

                    <td style={styles.cell}>
                      {student.isActive ? "Active" : "Inactive"}
                    </td>

                    <td style={styles.cell}>
                      <button
                        type="button"
                        style={{
                          ...styles.button,
                          padding: "7px 12px"
                        }}
                        onClick={() => openEditModal(student)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={styles.cell} colSpan="8">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Member Modal */}
      {showModal &&
        createPortal(
          <div
            style={styles.modal}
            onClick={closeModal}
          >
            <div
              style={styles.modalContent}
              onClick={(event) => event.stopPropagation()}
            >
              <h2>
                {editingStudent ? "Edit Member" : "Add New Member"}
              </h2>

              {error && (
                <p style={{ color: "red" }}>{error}</p>
              )}

              <form onSubmit={handleSubmit}>

                {!editingStudent && (
                  <>
                    <label style={styles.label}>
                      Full Name
                    </label>

                    <input
                      style={styles.input}
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />

                    <label style={styles.label}>
                      Email
                    </label>

                    <input
                      style={styles.input}
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />

                    <label style={styles.label}>
                      Password
                    </label>

                    <input
                      style={styles.input}
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      minLength="8"
                      required
                    />
                  </>
                )}

                <label style={styles.label}>
                  Student ID
                </label>

                <input
                  style={styles.input}
                  name="studentId"
                  value={form.studentId}
                  onChange={handleChange}
                  required
                />

                <label style={styles.label}>
                  Department
                </label>

                <input
                  style={styles.input}
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                />

                <label style={styles.label}>
                  Course
                </label>

                <input
                  style={styles.input}
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                />

                <label style={styles.label}>
                  Year
                </label>

                <input
                  style={styles.input}
                  type="number"
                  name="year"
                  min="1"
                  max="10"
                  value={form.year}
                  onChange={handleChange}
                />

                <label style={styles.label}>
                  Phone
                </label>

                <input
                  style={styles.input}
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                />

                <label style={styles.label}>
                  Address
                </label>

                <textarea
                  style={styles.input}
                  name="address"
                  rows="3"
                  value={form.address}
                  onChange={handleChange}
                />

                {/* Buttons */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "10px",
                    marginTop: "15px"
                  }}
                >
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    style={{
                      ...styles.button,
                      background: "#64748b"
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      ...styles.button,
                      opacity: saving ? 0.7 : 1
                    }}
                  >
                    {saving
                      ? "Please wait..."
                      : editingStudent
                      ? "Update Member"
                      : "Add Member"}
                  </button>
                </div>

              </form>
            </div>
          </div>,
          document.body
        )}

    </div>
  );
}

export default Members;